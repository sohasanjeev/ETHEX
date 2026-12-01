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
  parent_summary: string;
  exam_name: string;
  academic_year: string;
  campus?: string;
  counsellor: string;
  helpdesk: string;
  centre_address: string;
}

let cachedResults: StudentScholarshipResult[] | null = null;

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
  return all.filter((s) => s.mobiles && s.mobiles.includes(clean));
}

export function getStudentByRollNumber(rollNumber: string): StudentScholarshipResult | null {
  if (!rollNumber) return null;
  const clean = String(rollNumber).replace(/\s+/g, ' ').trim();
  const upper = clean.toUpperCase();
  const all = getScholarshipResults();
  return (
    all.find((s) => s.roll_number === clean) ||
    all.find((s) => String(s.roll_number).replace(/\s+/g, ' ').trim().toUpperCase() === upper) ||
    null
  );
}
