import fs from 'fs';
import path from 'path';

export interface SubjectResult {
  name: string;
  marks: number;
  maxMarks: number;
  totalQuestions?: number;
  correct: number;
  incorrect: number;
  unclassified?: number;
  accuracy: number;
}

export interface SubjectBenchmark {
  name: string;
  min: number;
  avg: number;
  high: number;
  classAvgPct: number;
  classHighPct: number;
  rank: number;
}

export interface StudentScholarshipResult {
  roll_number: string;
  student_name: string;
  mobiles: string[];
  class_category: string;
  admission_bracket: string;
  batch_group: string;
  rank: number | null;
  total_score: number;
  max_marks: number;
  score_percentage: number;
  answer_accuracy: number;
  total_questions: number;
  total_correct: number;
  total_incorrect: number;
  total_unclassified: number;
  recorded_scholarship: string;
  scholarship_subtext?: string;
  scholarship_percentage: number;
  is_stage_2?: boolean;
  subjects: SubjectResult[];
  benchmarks?: SubjectBenchmark[];
  cohort_label?: string;
  parent_summary: string;
  exam_name: string;
  academic_year: string;
  campus?: string;
  counsellor: string;
  helpdesk: string;
  centre_address: string;
}

interface SubjectCohortAgg {
  min: number;
  avg: number;
  high: number;
  distinctDesc: number[];
}

let cachedResults: StudentScholarshipResult[] | null = null;
let cachedCohortStats: Map<string, Map<string, SubjectCohortAgg>> | null = null;

function getCohortStats(): Map<string, Map<string, SubjectCohortAgg>> {
  if (cachedCohortStats) return cachedCohortStats;

  const all = getScholarshipResults();
  const byBracket = new Map<string, StudentScholarshipResult[]>();

  for (const s of all) {
    const key = s.admission_bracket || 'General';
    if (!byBracket.has(key)) byBracket.set(key, []);
    byBracket.get(key)!.push(s);
  }

  const statsMap = new Map<string, Map<string, SubjectCohortAgg>>();

  byBracket.forEach((students, bracket) => {
    const bySub = new Map<string, number[]>();
    for (const st of students) {
      for (const sub of st.subjects || []) {
        if (!bySub.has(sub.name)) bySub.set(sub.name, []);
        bySub.get(sub.name)!.push(sub.marks);
      }
    }

    const subStats = new Map<string, SubjectCohortAgg>();
    bySub.forEach((vals, subName) => {
      if (vals.length === 0) return;
      let min = vals[0];
      let high = vals[0];
      let sum = 0;
      for (const v of vals) {
        if (v < min) min = v;
        if (v > high) high = v;
        sum += v;
      }
      const avg = Number((sum / vals.length).toFixed(2));
      const distinctDesc = Array.from(new Set(vals)).sort((a, b) => b - a);
      subStats.set(subName, { min, avg, high, distinctDesc });
    });

    statsMap.set(bracket, subStats);
  });

  cachedCohortStats = statsMap;
  return statsMap;
}

function getCohortLabel(student: StudentScholarshipResult): string {
  if (student.admission_bracket === 'Class 10 CBSE (Stage-2)') {
    return 'Class 10 CBSE, ETHEX Stage 2';
  }
  if (student.admission_bracket === 'Class 9 CBSE (Stage-2)') {
    return 'Class 9 CBSE, ETHEX Stage 2';
  }
  return `${student.admission_bracket}, ETHEX 2026`;
}

function withBenchmarks(student: StudentScholarshipResult): StudentScholarshipResult {
  const bracketStats = getCohortStats().get(student.admission_bracket || 'General');
  const benchmarks: SubjectBenchmark[] = (student.subjects || []).map((sub) => {
    const agg = bracketStats?.get(sub.name);
    if (!agg) {
      const pct = sub.maxMarks > 0 ? Number(((sub.marks / sub.maxMarks) * 100).toFixed(1)) : 0;
      return {
        name: sub.name,
        min: sub.marks,
        avg: sub.marks,
        high: sub.marks,
        classAvgPct: pct,
        classHighPct: pct,
        rank: 1,
      };
    }
    const rankIdx = agg.distinctDesc.indexOf(sub.marks);
    const rank = rankIdx >= 0 ? rankIdx + 1 : 1;
    return {
      name: sub.name,
      min: agg.min,
      avg: agg.avg,
      high: agg.high,
      classAvgPct: sub.maxMarks > 0 ? Number(((agg.avg / sub.maxMarks) * 100).toFixed(1)) : 0,
      classHighPct: sub.maxMarks > 0 ? Number(((agg.high / sub.maxMarks) * 100).toFixed(1)) : 0,
      rank,
    };
  });

  return {
    ...student,
    benchmarks,
    cohort_label: getCohortLabel(student),
  };
}

export function getScholarshipResults(): StudentScholarshipResult[] {
  if (cachedResults) return cachedResults;
  try {
    const filePath = path.join(process.cwd(), 'data', 'scholarship_results_2026.json');
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      cachedResults = JSON.parse(raw);
      return cachedResults || [];
    }
  } catch (err) {
    console.error('Error loading scholarship results:', err);
  }
  return [];
}

export function lookupStudentByMobile(mobile: string): StudentScholarshipResult[] {
  if (!mobile) return [];
  // Normalize mobile: strip non-digits, leading 0 or 91
  let clean = String(mobile).replace(/\D/g, '').trim();
  if (clean.length === 11 && clean.startsWith('0')) clean = clean.substring(1);
  if (clean.length === 12 && clean.startsWith('91')) clean = clean.substring(2);

  const all = getScholarshipResults();
  return all.filter((s) => s.mobiles && s.mobiles.includes(clean)).map(withBenchmarks);
}

export function getStudentByRollNumber(rollNumber: string): StudentScholarshipResult | null {
  if (!rollNumber) return null;
  const clean = String(rollNumber).replace(/\s+/g, ' ').trim();
  const upper = clean.toUpperCase();
  const all = getScholarshipResults();
  const found =
    all.find((s) => s.roll_number === clean) ||
    all.find((s) => String(s.roll_number).replace(/\s+/g, ' ').trim().toUpperCase() === upper) ||
    null;
  return found ? withBenchmarks(found) : null;
}
