import fs from 'fs';
import path from 'path';
import type {
  StudentScholarshipResult,
  SubjectBenchmark,
  SubjectResult,
} from './scholarshipResultsService';

type RawShikrapurRow = Record<string, unknown>;
type RawShikrapurWorkbook = Record<string, RawShikrapurRow[]>;

interface SubjectCohortAgg {
  min: number;
  avg: number;
  high: number;
  distinctDesc: number[];
}

let cachedShikrapurResults: StudentScholarshipResult[] | null = null;
let cachedShikrapurStats: Map<string, Map<string, SubjectCohortAgg>> | null = null;

function normalizeMobile(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  let clean = String(raw).replace(/\D/g, '').trim();
  if (clean.length === 11 && clean.startsWith('0')) clean = clean.substring(1);
  if (clean.length === 12 && clean.startsWith('91')) clean = clean.substring(2);
  return clean;
}

function toNum(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = Number(val.trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function formatSheetBracket(sheetName: string): {
  classCategory: string;
  admissionBracket: string;
  batchGroup: string;
  cohortLabel: string;
} {
  const upper = sheetName.toUpperCase().trim();
  const classMatch = upper.match(/(\d+)/);
  const classNum = classMatch ? Number(classMatch[1]) : 10;
  const classCategory = `${classNum}th`;

  let board = 'CBSE';
  if (upper.includes('STATE MAR')) board = 'State Board (Marathi)';
  else if (upper.includes('STATE')) board = 'State Board';
  else if (upper.includes('ICSE')) board = 'ICSE';
  else if (upper.includes('JEE')) board = 'JEE';
  else if (upper.includes('NEET')) board = 'NEET';

  const nextClass = classNum + 1;
  const admissionBracket = `Class ${classNum} Moving to Class ${nextClass} | ${board}`;
  const cohortLabel = `Class ${classNum} ${board}, ETHEX Stage 2`;

  return {
    classCategory,
    admissionBracket,
    batchGroup: board,
    cohortLabel,
  };
}

function buildParentSummary(
  subjects: SubjectResult[],
  schoolName: string
): string {
  if (subjects.length === 0) {
    return 'Bring the marked answer sheet to a mentor session at EURO Campus Shikrapur for a detailed subject-wise review.';
  }

  const withPct = subjects.map((s) => ({
    ...s,
    pct: s.maxMarks > 0 ? (s.marks / s.maxMarks) * 100 : 0,
  }));
  const maxPct = Math.max(...withPct.map((s) => s.pct));
  const strongest = withPct
    .filter((s) => Math.abs(s.pct - maxPct) < 0.05)
    .map((s) => s.name)
    .join(', ');

  const topErrors = [...withPct]
    .filter((s) => s.incorrect > 0)
    .sort((a, b) => b.incorrect - a.incorrect)
    .slice(0, 2);

  const errorText =
    topErrors.length > 0
      ? `Prioritise addressing ${topErrors.map((e) => `${e.incorrect} errors in ${e.name}`).join(' and ')}, while maintaining performance in other subjects.`
      : 'Excellent accuracy across all subjects.';

  const schoolSuffix = schoolName ? ` (${schoolName})` : '';
  return `${strongest} recorded your highest subject score percentage (${maxPct.toFixed(1)}%). ${errorText}${schoolSuffix}`;
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

const CSV_SUBJECTS: Array<{
  name: string;
  marksCol: string;
  maxMarks: number;
  correctCol: string;
  incorrectCol: string;
  blankCol: string;
}> = [
  { name: 'Physics', marksCol: 'Physics /60', maxMarks: 60, correctCol: 'Physics correct', incorrectCol: 'Physics incorrect', blankCol: 'Physics blank' },
  { name: 'Chemistry', marksCol: 'Chemistry /60', maxMarks: 60, correctCol: 'Chemistry correct', incorrectCol: 'Chemistry incorrect', blankCol: 'Chemistry blank' },
  { name: 'Biology', marksCol: 'Biology /60', maxMarks: 60, correctCol: 'Biology correct', incorrectCol: 'Biology incorrect', blankCol: 'Biology blank' },
  { name: 'Mathematics', marksCol: 'Maths /80', maxMarks: 80, correctCol: 'Maths correct', incorrectCol: 'Maths incorrect', blankCol: 'Maths blank' },
  { name: 'English', marksCol: 'English /40', maxMarks: 40, correctCol: 'English correct', incorrectCol: 'English incorrect', blankCol: 'English blank' },
  { name: 'SST', marksCol: 'SST /60', maxMarks: 60, correctCol: 'SST correct', incorrectCol: 'SST incorrect', blankCol: 'SST blank' },
  { name: 'Mental Ability', marksCol: 'Mental Ability /40', maxMarks: 40, correctCol: 'Mental Ability correct', incorrectCol: 'Mental Ability incorrect', blankCol: 'Mental Ability blank' },
];

function parseShikrapurCsv(rawCsv: string): StudentScholarshipResult[] {
  const lines = rawCsv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.replace(/^\uFEFF/, '').trim());
  const idx = new Map<string, number>();
  headers.forEach((h, i) => idx.set(h, i));

  const get = (cols: string[], key: string): string => {
    const i = idx.get(key);
    return i !== undefined && i < cols.length ? cols[i] : '';
  };

  const results: StudentScholarshipResult[] = [];

  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r]);
    const roll = get(cols, 'Seat number').trim();
    const name = get(cols, 'Student name').trim();
    if (!roll || !name) continue;

    const group = get(cols, 'Ranking group').trim() || '10TH CBSE';
    const mobile = normalizeMobile(get(cols, 'Mobile number'));
    const mobiles = mobile ? [mobile] : [];
    const schoolName = get(cols, 'School').trim();
    const medium = get(cols, 'Medium').trim();

    const subjects: SubjectResult[] = [];
    for (const sub of CSV_SUBJECTS) {
      if (!idx.has(sub.marksCol)) continue;
      const marks = toNum(get(cols, sub.marksCol), 0);
      const correct = toNum(get(cols, sub.correctCol), 0);
      const incorrect = toNum(get(cols, sub.incorrectCol), 0);
      const blank = toNum(get(cols, sub.blankCol), 0);
      const totalQuestions = correct + incorrect + blank;
      const attempted = correct + incorrect;
      const accuracy = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0;

      subjects.push({
        name: sub.name,
        marks,
        maxMarks: sub.maxMarks,
        totalQuestions,
        correct,
        incorrect,
        unclassified: blank,
        accuracy,
      });
    }

    const totalCorrect = toNum(get(cols, 'Total correct'), 0);
    const totalIncorrect = toNum(get(cols, 'Total incorrect'), 0);
    const totalBlank = toNum(get(cols, 'Total blank'), 0);
    const totalQuestions = totalCorrect + totalIncorrect + totalBlank || 100;
    const maxMarks = 400;
    const totalScore = toNum(get(cols, 'Total /400'), 0);
    const scorePct = maxMarks > 0 ? Number(((totalScore / maxMarks) * 100).toFixed(2)) : 0;
    const attempted = totalCorrect + totalIncorrect;
    const answerAccuracy = attempted > 0 ? Number(((totalCorrect / attempted) * 100).toFixed(1)) : 0;

    const { classCategory, admissionBracket, batchGroup, cohortLabel } =
      formatSheetBracket(group);

    results.push({
      roll_number: roll,
      student_name: name,
      mobiles,
      class_category: classCategory,
      admission_bracket: admissionBracket,
      batch_group: medium || batchGroup,
      rank: null, // Rank intentionally omitted for Shikrapur
      total_score: totalScore,
      max_marks: maxMarks,
      score_percentage: scorePct,
      answer_accuracy: answerAccuracy,
      total_questions: totalQuestions,
      total_correct: totalCorrect,
      total_incorrect: totalIncorrect,
      total_unclassified: totalBlank,
      recorded_scholarship: 'Pending',
      scholarship_subtext: 'To be confirmed during counselling',
      scholarship_percentage: 0,
      is_stage_2: true,
      subjects,
      cohort_label: cohortLabel,
      parent_summary: buildParentSummary(subjects, schoolName),
      exam_name: 'ETHEX 2026',
      academic_year: '2027-2028',
      campus: 'SHIKRAPUR',
      counsellor: 'ANAND GANJLE SIR',
      helpdesk: '7774079100',
      centre_address: 'Hivare Pimple Road, Kalamkar Vasti, Shikrapur',
      school_name: schoolName,
    } as StudentScholarshipResult & { school_name?: string });
  }

  return results;
}

function extractSubjectsFromJson(row: RawShikrapurRow): SubjectResult[] {
  const subjects: SubjectResult[] = [];
  const keys = Object.keys(row);

  for (const key of keys) {
    if (
      key.endsWith(' Correct') ||
      key.endsWith(' Incorrect') ||
      key.endsWith(' Blank') ||
      key.endsWith(' Per') ||
      key.endsWith(' Rank')
    ) {
      continue;
    }

    const correctKey = `${key} Correct`;
    if (!(correctKey in row)) continue;

    const marks = toNum(row[key], 0);
    const correct = toNum(row[correctKey], 0);
    const incorrect = toNum(row[`${key} Incorrect`], 0);
    const blank = toNum(row[`${key} Blank`], 0);
    const totalQuestions = correct + incorrect + blank;
    const maxMarks = totalQuestions * 4;
    const attempted = correct + incorrect;
    const accuracy = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0;

    subjects.push({
      name: key,
      marks,
      maxMarks,
      totalQuestions,
      correct,
      incorrect,
      unclassified: blank,
      accuracy,
    });
  }

  return subjects;
}

function mapShikrapurJsonRow(
  row: RawShikrapurRow,
  sheetName: string
): StudentScholarshipResult | null {
  const roll = String(row['Seat Number'] ?? '').trim();
  const name = String(row['Name'] ?? '').trim();
  if (!roll || !name) return null;

  const mobile = normalizeMobile(row['Contact Number']);
  const mobiles = mobile ? [mobile] : [];
  const schoolName = String(row['SCHOOL NAME'] ?? '').trim();
  const subjects = extractSubjectsFromJson(row);

  const totalCorrect = toNum(row['Right'], subjects.reduce((a, s) => a + s.correct, 0));
  const totalIncorrect = toNum(row['Wrong'], subjects.reduce((a, s) => a + s.incorrect, 0));
  const totalBlank = toNum(row['Blank'], subjects.reduce((a, s) => a + (s.unclassified ?? 0), 0));
  const totalQuestions =
    subjects.reduce((a, s) => a + (s.totalQuestions ?? 0), 0) ||
    totalCorrect + totalIncorrect + totalBlank ||
    100;
  const maxMarks =
    subjects.reduce((a, s) => a + s.maxMarks, 0) || totalQuestions * 4;
  const totalScore = toNum(row['Score'], 0);

  const scorePct = maxMarks > 0 ? Number(((totalScore / maxMarks) * 100).toFixed(2)) : 0;
  const attempted = totalCorrect + totalIncorrect;
  const answerAccuracy = attempted > 0 ? Number(((totalCorrect / attempted) * 100).toFixed(1)) : 0;

  const { classCategory, admissionBracket, batchGroup, cohortLabel } =
    formatSheetBracket(sheetName);

  return {
    roll_number: roll,
    student_name: name,
    mobiles,
    class_category: classCategory,
    admission_bracket: admissionBracket,
    batch_group: batchGroup,
    rank: null, // Rank intentionally omitted for Shikrapur
    total_score: totalScore,
    max_marks: maxMarks,
    score_percentage: scorePct,
    answer_accuracy: answerAccuracy,
    total_questions: totalQuestions,
    total_correct: totalCorrect,
    total_incorrect: totalIncorrect,
    total_unclassified: totalBlank,
    recorded_scholarship: 'Pending',
    scholarship_subtext: 'To be confirmed during counselling',
    scholarship_percentage: 0,
    is_stage_2: true,
    subjects,
    cohort_label: cohortLabel,
    parent_summary: buildParentSummary(subjects, schoolName),
    exam_name: 'ETHEX 2026',
    academic_year: '2027-2028',
    campus: 'SHIKRAPUR',
    counsellor: 'ANAND GANJLE SIR',
    helpdesk: '7774079100',
    centre_address: 'Hivare Pimple Road, Kalamkar Vasti, Shikrapur',
    school_name: schoolName,
  } as StudentScholarshipResult & { school_name?: string };
}

function getShikrapurCohortStats(): Map<string, Map<string, SubjectCohortAgg>> {
  if (cachedShikrapurStats) return cachedShikrapurStats;

  const all = getShikrapurResults();
  const byCohort = new Map<string, StudentScholarshipResult[]>();

  for (const s of all) {
    const key = s.cohort_label || s.admission_bracket || 'General';
    if (!byCohort.has(key)) byCohort.set(key, []);
    byCohort.get(key)!.push(s);
  }

  const statsMap = new Map<string, Map<string, SubjectCohortAgg>>();

  byCohort.forEach((students, cohortKey) => {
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

    statsMap.set(cohortKey, subStats);
  });

  cachedShikrapurStats = statsMap;
  return statsMap;
}

function withShikrapurBenchmarks(
  student: StudentScholarshipResult
): StudentScholarshipResult {
  const cohortKey = student.cohort_label || student.admission_bracket || 'General';
  const bracketStats = getShikrapurCohortStats().get(cohortKey);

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
  };
}

export function getShikrapurResults(): StudentScholarshipResult[] {
  if (cachedShikrapurResults) return cachedShikrapurResults;

  try {
    const csvPath = path.join(process.cwd(), 'data', 'shikrapur_stage2_results_2026.csv');
    if (fs.existsSync(csvPath)) {
      const rawCsv = fs.readFileSync(csvPath, 'utf-8');
      const parsedCsv = parseShikrapurCsv(rawCsv);
      if (parsedCsv.length > 0) {
        cachedShikrapurResults = parsedCsv;
        return parsedCsv;
      }
    }

    const jsonPath = path.join(process.cwd(), 'data', 'shikrapur_stage2_results_2026.json');
    if (fs.existsSync(jsonPath)) {
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      const workbook: RawShikrapurWorkbook = JSON.parse(raw);
      const parsed: StudentScholarshipResult[] = [];

      for (const [sheetName, rows] of Object.entries(workbook)) {
        if (!Array.isArray(rows)) continue;
        for (const row of rows) {
          const mapped = mapShikrapurJsonRow(row, sheetName);
          if (mapped) parsed.push(mapped);
        }
      }

      cachedShikrapurResults = parsed;
      return parsed;
    }
  } catch (err) {
    console.error('Error loading Shikrapur results:', err);
  }
  return [];
}

export function lookupShikrapurByMobile(
  mobile: string
): StudentScholarshipResult[] {
  const clean = normalizeMobile(mobile);
  if (!clean) return [];

  const all = getShikrapurResults();
  return all
    .filter((s) => s.mobiles && s.mobiles.includes(clean))
    .map(withShikrapurBenchmarks);
}

export function getShikrapurByRollNumber(
  rollNumber: string
): StudentScholarshipResult | null {
  if (!rollNumber) return null;
  const clean = String(rollNumber).replace(/\s+/g, ' ').trim();
  const upper = clean.toUpperCase();

  const all = getShikrapurResults();
  const found =
    all.find((s) => s.roll_number === clean) ||
    all.find(
      (s) =>
        String(s.roll_number).replace(/\s+/g, ' ').trim().toUpperCase() === upper
    ) ||
    null;

  return found ? withShikrapurBenchmarks(found) : null;
}
