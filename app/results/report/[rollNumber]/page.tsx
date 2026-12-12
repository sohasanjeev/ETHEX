'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Download, Printer, ArrowLeft, Phone, AlertCircle, Award } from 'lucide-react';
import { StudentScholarshipResult } from '@/lib/services/scholarshipResultsService';

function toTitleCaseName(name: string): string {
  return name
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function StudentReportPage() {
  const params = useParams();
  const router = useRouter();
  const rawRoll = params.rollNumber as string;
  const rollNumber = rawRoll ? decodeURIComponent(rawRoll) : '';

  const [student, setStudent] = useState<StudentScholarshipResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReport() {
      try {
        setLoading(true);
        const res = await fetch(`/api/results/lookup?rollNumber=${encodeURIComponent(rollNumber)}`);
        const data = await res.json();
        if (data.success && data.students && data.students.length > 0) {
          const rec: StudentScholarshipResult = data.students[0];
          setStudent(rec);
          const safeName = (rec.student_name || rec.roll_number).replace(/[^a-zA-Z0-9]+/g, '_');
          document.title = `ETHEX-${rec.roll_number}-${safeName}_Statement_of_Performance`;
        } else {
          setError(data.message || 'Result record not found.');
        }
      } catch {
        setError('Failed to load examination result.');
      } finally {
        setLoading(false);
      }
    }

    if (rollNumber) {
      loadReport();
    }
  }, [rollNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-[#53418D] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-700 font-bold text-sm">Generating Official ETHEX Statement of Performance...</p>
        <p className="text-slate-400 text-xs mt-1">Seat / Roll Number: {rollNumber}</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-md w-full text-center space-y-4">
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Record Not Found</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{error || 'Unable to locate student examination record.'}</p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
            <button
              onClick={() => router.push('/scholarship-result')}
              className="px-5 py-2.5 bg-[#53418D] hover:bg-[#413272] text-white rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Search</span>
            </button>
            <a
              href="tel:9112223354"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Helpdesk: 9112223354</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const subjects = student.subjects || [];
  const hasSubjects = subjects.length > 0;
  const totalPages = hasSubjects ? '3' : '1';
  const isStage2 = Boolean(student.is_stage_2);
  const reportDate = isStage2 ? '02 December 2026' : '29 November 2026';
  const campusCode = (student.campus || 'PCMC').toUpperCase();
  const isShikrapur = campusCode === 'SHIKRAPUR';
  const shikrapurSchoolName = isShikrapur
    ? ((student as StudentScholarshipResult & { school_name?: string }).school_name || '').trim()
    : '';
  const academicYearDisplay = student.academic_year === '2027-28' ? '2027-2028' : student.academic_year || '2027-2028';
  const stageTag = isStage2 ? 'STAGE 2' : 'STAGE 1';

  // Bracket display matching screenshot: "CLASS 10 MOVING TO CLASS 11 | CBSE"
  let eyebrowText = `${student.admission_bracket} | ${student.batch_group}`.toUpperCase();
  if (isShikrapur) {
    eyebrowText = student.admission_bracket.toUpperCase();
  } else if (student.admission_bracket === 'Class 10 CBSE (Stage-2)') {
    eyebrowText = 'CLASS 10 MOVING TO CLASS 11 | CBSE';
  } else if (student.admission_bracket === 'Class 9 CBSE (Stage-2)') {
    eyebrowText = 'CLASS 9 MOVING TO CLASS 10 | CBSE';
  }

  // Exact overall score percentage (2 decimals, e.g. 87.25%)
  const overallPct = student.max_marks > 0 ? (student.total_score / student.max_marks) * 100 : 0;
  const overallPctStr = overallPct.toFixed(2);

  // Exact attempted response accuracy (1 decimal, e.g. 92.7%)
  const attemptedTotal = student.total_correct + student.total_incorrect;
  const attemptAcc = attemptedTotal > 0 ? (student.total_correct / attemptedTotal) * 100 : 0;
  const attemptAccStr = attemptAcc.toFixed(1);

  // Blank vs Unclassified counts
  const blankTotal = isStage2 ? student.total_unclassified : 0;
  const unclassTotal = isStage2 ? 0 : student.total_unclassified;

  // Per-subject derived metrics (scorePct = marks / maxMarks * 100, attemptAccuracy = correct / (correct + incorrect) * 100)
  const benchmarkMap = new Map((student.benchmarks || []).map((b) => [b.name, b]));
  const subjectStats = subjects.map((sub) => {
    const scorePct = sub.maxMarks > 0 ? (sub.marks / sub.maxMarks) * 100 : 0;
    const subAttempted = sub.correct + sub.incorrect;
    const subAccuracy = subAttempted > 0 ? (sub.correct / subAttempted) * 100 : 0;
    const bench = benchmarkMap.get(sub.name);
    const classAvgPct = bench ? bench.classAvgPct : Number(scorePct.toFixed(1));
    const classHighPct = bench ? bench.classHighPct : Number(scorePct.toFixed(1));
    return {
      ...sub,
      displayChartName: sub.name === 'SST' ? 'Social Studies' : sub.name,
      scorePct,
      scorePctStr: scorePct.toFixed(1),
      subAccuracy,
      subAccuracyStr: subAccuracy.toFixed(1),
      blankCount: isStage2 ? (sub.unclassified ?? 0) : 0,
      unclassCount: isStage2 ? 0 : (sub.unclassified ?? 0),
      classMin: bench ? bench.min : sub.marks,
      classAvg: bench ? bench.avg : sub.marks,
      classHigh: bench ? bench.high : sub.marks,
      classAvgPct,
      classHighPct,
      subjectRank: bench ? bench.rank : 1,
    };
  });

  // Highest subject percentage(s) for "Your strengths on this paper" & "Maintain"
  const maxSubPct = subjectStats.length > 0 ? Math.max(...subjectStats.map((s) => s.scorePct)) : 0;
  const maxSubPctStr = maxSubPct.toFixed(1);
  const topSubjectsByPct = subjectStats.filter((s) => Math.abs(s.scorePct - maxSubPct) < 0.05);
  const topSubjectNames = topSubjectsByPct.map((s) => s.name).join(', ');

  // Lowest subject percentage for "Develop"
  const sortedAscPct = [...subjectStats].sort((a, b) => a.scorePct - b.scorePct);
  const lowestSub = sortedAscPct[0];

  // Top 2 error subjects for "Review first"
  const sortedByErrors = [...subjectStats].filter((s) => s.incorrect > 0).sort((a, b) => b.incorrect - a.incorrect);
  const top2Err = sortedByErrors.slice(0, 2);
  const top2ErrNames = top2Err.map((s) => s.name).join(', ');
  const top2ErrSum = top2Err.reduce((acc, s) => acc + s.incorrect, 0);

  // Donut chart geometry (SVG r=36, C=226.195)
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const totalQ = Math.max(1, student.total_questions || 100);
  const correctLen = (student.total_correct / totalQ) * circumference;
  const incorrectLen = (student.total_incorrect / totalQ) * circumference;
  const blankLen = (blankTotal / totalQ) * circumference;
  const unclassLen = (unclassTotal / totalQ) * circumference;

  const campusFriendly = campusCode === 'SHIKRAPUR' ? 'Shikrapur' : 'PCMC';
  const counsellorHeading = toTitleCaseName(student.counsellor || 'Anand Ganjle Sir');
  const nextStageProgramme =
    student.class_category === '10th'
      ? 'Class 11 JEE/NEET (EUROSE) programmes'
      : student.class_category === '11th'
        ? 'Class 12 JEE/NEET target programmes'
        : 'Foundation JEE/NEET programmes';

  const ReportHeader = ({ pageNumber, pageTitle }: { pageNumber: string; pageTitle: string }) => (
    <div className="border-b border-slate-300 pb-2.5 mb-4">
      <div className="flex items-start gap-4">
        {/* Left: Shield + EURO CAMPUS */}
        <div className="w-24 flex-shrink-0 flex flex-col items-center text-center pt-0.5">
          <img
            src="/branding/euro_campus_shield.png"
            alt="EURO CAMPUS"
            className="w-14 h-14 object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div className="text-[10.5px] font-bold text-[#16233B] tracking-tight leading-tight mt-1 uppercase">
            EURO CAMPUS
          </div>
          <div className="text-[7px] text-[#53418D] font-bold leading-tight mt-0.5">
            मूल्यनिष्ठाः अनुशासनेन उत्कर्षाय !
          </div>
        </div>

        {/* Right: Title & Section Metadata */}
        <div className="flex-1 min-w-0">
          <div className="text-[20px] sm:text-[23px] font-black text-[#16233B] tracking-tight leading-tight uppercase">
            EURO JEE-NEET CAMPUS
          </div>
          <div className="text-[10.5px] font-extrabold text-[#53418D] tracking-wide uppercase mt-0.5">
            {campusCode} | ACADEMIC YEAR {academicYearDisplay}
          </div>
          <div className="text-[10px] font-medium text-slate-500 mt-0.5">
            ETHEX 2026 - EURO Talent Hunt Exam | {stageTag}
          </div>
          <div className="border-t border-slate-200 my-2"></div>
          <div className="text-[10.5px] font-extrabold text-[#3B2C6E] tracking-wide uppercase">
            {pageNumber} / {pageTitle}
          </div>
          <div className="text-[10.5px] font-bold text-[#53418D] mt-0.5">
            मूल्यनिष्ठा: अनुशासनेन उत्कर्षाय !
          </div>
        </div>
      </div>
    </div>
  );

  const ReportFooter = ({ pageIndex }: { pageIndex: string }) => (
    <div className="pt-2.5 mt-4 border-t border-slate-300 flex items-start justify-between gap-4 text-[10px]">
      <div className="space-y-0.5">
        <div className="font-extrabold text-[#16233B] uppercase tracking-wide">
          COUNSELLING HEAD: {student.counsellor}
        </div>
        <div className="font-black text-[#16233B] text-[10.5px]">
          EURO Campus helpdesk: {student.helpdesk}
        </div>
        <div className="text-slate-600">{student.centre_address}</div>
        <div className="text-[9px] text-slate-500 pt-0.5">
          ETHEX-{student.roll_number} | Prepared: {reportDate}
        </div>
      </div>
      <div className="text-xs font-extrabold text-[#3B2C6E] flex-shrink-0 pt-2">
        {pageIndex}/{totalPages}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#E5E9F0] py-6 sm:py-10 px-2 sm:px-4 print:p-0 print:m-0 print:bg-white font-sans text-slate-900 print-page-container">
      {/* Strict 3-Page A4 Print Styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 6mm 8mm;
          }
          html,
          body {
            background: #ffffff !important;
            color: #16233b !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            overflow-x: visible !important;
            overflow-y: visible !important;
            display: block !important;
          }
          header,
          nav,
          footer,
          .announcement-bar,
          [data-announcement-bar],
          .print-hidden,
          #df-btn-cont {
            display: none !important;
          }
          .print-page-container {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: 0 !important;
            height: auto !important;
            display: block !important;
            overflow: visible !important;
          }
          .report-page-card {
            box-sizing: border-box !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            min-height: 0 !important;
            height: auto !important;
            display: block !important;
            overflow: visible !important;
          }
          .report-page-card:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }
        }
      `}</style>

      {/* Top Floating Action Bar (Hidden when printing) */}
      <div className="max-w-[850px] mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl shadow-md border border-slate-200 print:hidden print-hidden">
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push('/scholarship-result')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Search Another</span>
          </button>
          <span className="text-xs text-slate-400 font-medium hidden sm:inline-block">|</span>
          <span className="text-xs font-bold text-slate-700 hidden sm:inline-block">
            Student: <strong className="text-[#53418D]">{student.student_name}</strong> ({student.roll_number})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {campusCode === 'SHIKRAPUR' && (
            <button
              onClick={() => router.push(`/results/certificate/${encodeURIComponent(student.roll_number)}`)}
              className="px-4 py-2 bg-[#0B1A30] hover:bg-slate-800 text-amber-300 border border-amber-400/40 rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Download Certificate</span>
            </button>
          )}
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#53418D] hover:bg-[#413272] text-white rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#16233B] hover:bg-slate-800 text-white rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* PAGE 1: 01 / STATEMENT OF PERFORMANCE */}
      {/* ======================================================== */}
      <div className="report-page-card max-w-[850px] mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-2xl mb-8 border border-slate-200">
        <div>
          <ReportHeader pageNumber="01" pageTitle="STATEMENT OF PERFORMANCE" />

          {/* Candidate Identification */}
          <div className="mb-4">
            <div className="text-[10.5px] font-extrabold tracking-wider text-[#53418D] uppercase">
              {eyebrowText}
            </div>
            <h1 className="text-2xl sm:text-[30px] font-black text-[#16233B] tracking-tight uppercase leading-tight mt-0.5">
              {student.student_name}
            </h1>
            <div className="text-[11px] text-slate-500 font-medium mt-0.5">
              Seat / Roll No. {student.roll_number} | Report date: {reportDate}
            </div>
            <div className="text-[11px] font-extrabold text-[#53418D] uppercase tracking-wide mt-0.5">
              {isShikrapur && shikrapurSchoolName ? shikrapurSchoolName : student.batch_group}
            </div>
          </div>

          {/* 3 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-3.5 mb-5">
            <div className="bg-[#F3F2F8] rounded-xl p-4 border border-[#E6E3F1]">
              <span className="text-[9.5px] font-bold text-[#53418D] uppercase tracking-wider block">
                {isStage2 ? 'NET SCORE' : 'TOTAL SCORE'}
              </span>
              <div className="text-2xl sm:text-[26px] font-black text-[#16233B] mt-1 leading-none">
                {student.total_score} / {student.max_marks}
              </div>
              <div className="text-[10.5px] font-medium text-slate-600 mt-1.5">
                Overall score: {overallPctStr}%
              </div>
            </div>

            <div className="bg-[#F3F2F8] rounded-xl p-4 border border-[#E6E3F1]">
              <span className="text-[9.5px] font-bold text-[#53418D] uppercase tracking-wider block">
                RESPONSE ACCURACY
              </span>
              <div className="text-2xl sm:text-[26px] font-black text-[#16233B] mt-1 leading-none">
                {attemptAccStr}%
              </div>
              <div className="text-[10.5px] font-medium text-slate-600 mt-1.5">
                Correct / classified attempted responses
              </div>
            </div>

            <div className="bg-[#F3F2F8] rounded-xl p-4 border border-[#E6E3F1]">
              <span className="text-[9.5px] font-bold text-[#53418D] uppercase tracking-wider block">
                RECORDED SCHOLARSHIP
              </span>
              <div className="text-2xl sm:text-[26px] font-black text-[#16233B] mt-1 leading-none">
                {isStage2 ? 'Pending' : student.recorded_scholarship}
              </div>
              <div className="text-[10.5px] font-medium text-slate-600 mt-1.5">
                {isStage2 ? 'To be confirmed during counselling' : 'Subject to programme verification'}
              </div>
            </div>
          </div>

          {/* Section: Your individual performance */}
          {hasSubjects && (
            <>
              <div className="mb-3">
                <h2 className="text-[16px] font-black text-[#16233B] mb-2">Your individual performance</h2>
                <div className="overflow-x-auto border border-slate-200">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="bg-[#53418D] text-white font-bold">
                        <th className="py-2 px-3">Subject / max</th>
                        <th className="py-2 px-3">Your marks</th>
                        <th className="py-2 px-3">Correct</th>
                        <th className="py-2 px-3">Incorrect</th>
                        <th className="py-2 px-3">Blank</th>
                        <th className="py-2 px-3">Unclass.</th>
                        <th className="py-2 px-3">Accuracy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-800">
                      {subjectStats.map((sub, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F6F5FA]'}>
                          <td className="py-1.5 px-3 font-medium">
                            {sub.name} / {sub.maxMarks}
                          </td>
                          <td className="py-1.5 px-3 font-semibold">{sub.marks}</td>
                          <td className="py-1.5 px-3">{sub.correct}</td>
                          <td className="py-1.5 px-3">{sub.incorrect}</td>
                          <td className="py-1.5 px-3">{sub.blankCount}</td>
                          <td className="py-1.5 px-3">{sub.unclassCount}</td>
                          <td className="py-1.5 px-3 font-medium">{sub.subAccuracyStr}%</td>
                        </tr>
                      ))}
                      <tr className="bg-[#F6F5FA] font-bold text-[#16233B] border-t border-slate-300">
                        <td className="py-2 px-3">TOTAL / {student.max_marks}</td>
                        <td className="py-2 px-3">{student.total_score}</td>
                        <td className="py-2 px-3">{student.total_correct}</td>
                        <td className="py-2 px-3">{student.total_incorrect}</td>
                        <td className="py-2 px-3">{blankTotal}</td>
                        <td className="py-2 px-3">{unclassTotal}</td>
                        <td className="py-2 px-3">{attemptAccStr}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Calculation Formula Paragraph */}
              <p className="text-[10.5px] text-slate-700 leading-relaxed mb-4">
                <strong className="text-[#16233B]">How your score is calculated:</strong>{' '}
                {isStage2
                  ? `+4 per correct answer, -1 per incorrect answer and 0 for explicitly recorded blanks. ${student.total_correct * 4} positive marks - ${student.total_incorrect} penalty marks = ${student.total_score} net marks. Overall percentage: ${overallPctStr}%. Accuracy excludes blanks and unclassified responses.`
                  : `+4 per correct answer with no negative marking. ${student.total_correct} correct answers x 4 = ${student.total_score} marks. Overall percentage: ${overallPctStr}%. Accuracy excludes unclassified responses.`}
              </p>

              {/* Response Composition Donut Card */}
              <div className="bg-[#F3F2F8] rounded-xl p-4 border border-[#E6E3F1] flex items-center gap-5 mb-4">
                <div className="w-20 h-20 flex-shrink-0 relative">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r={radius} fill="none" stroke="#E2E0EE" strokeWidth="14" />
                    {student.total_correct > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="#53418D"
                        strokeWidth="14"
                        strokeDasharray={`${correctLen} ${circumference}`}
                        strokeDashoffset={0}
                      />
                    )}
                    {student.total_incorrect > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="#DFC19E"
                        strokeWidth="14"
                        strokeDasharray={`${incorrectLen} ${circumference}`}
                        strokeDashoffset={-correctLen}
                      />
                    )}
                    {blankTotal > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="#8A7DBA"
                        strokeWidth="14"
                        strokeDasharray={`${blankLen} ${circumference}`}
                        strokeDashoffset={-(correctLen + incorrectLen)}
                      />
                    )}
                    {unclassTotal > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="14"
                        strokeDasharray={`${unclassLen} ${circumference}`}
                        strokeDashoffset={-(correctLen + incorrectLen + blankLen)}
                      />
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
                    <span className="text-[15px] font-black text-[#16233B]">{student.total_questions}</span>
                    <span className="text-[8.5px] text-slate-600 mt-0.5">questions</span>
                  </div>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="font-extrabold text-[#16233B] text-[12.5px]">Your response composition</div>
                  <div className="text-slate-700">
                    <strong className="text-[#16233B]">{student.total_correct} correct</strong> | {student.total_incorrect} incorrect | {blankTotal} blank | {unclassTotal} unclassified
                  </div>
                  <div className="text-slate-600 text-[10.5px]">
                    The circle represents all questions. Your attempted-response accuracy is {attemptAccStr}%.
                  </div>
                </div>
              </div>

              {/* Strengths Note */}
              <p className="text-[10.5px] text-slate-700 leading-relaxed">
                <strong className="text-[#16233B]">Your strengths on this paper:</strong> {topSubjectNames} recorded your highest subject score percentage ({maxSubPctStr}%). Review your own marks and responses first; the next page compares your subject performance with class benchmarks.
              </p>
            </>
          )}
        </div>

        <ReportFooter pageIndex="1" />
      </div>

      {hasSubjects && (
        <>
          {/* ======================================================== */}
          {/* PAGE 2: 02 / SUBJECT BENCHMARKS AND RELATIVE COMPARISON */}
          {/* ======================================================== */}
          <div className="report-page-card max-w-[850px] mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-2xl mb-8 border border-slate-200">
            <div>
              <ReportHeader pageNumber="02" pageTitle="SUBJECT BENCHMARKS AND RELATIVE COMPARISON" />

              {/* Candidate Line */}
              <div className="text-[11px] font-extrabold tracking-wide text-[#53418D] uppercase mb-2">
                {student.student_name} | {student.roll_number}
              </div>

              {/* Page 2 Heading */}
              <div className="mb-3">
                <h2 className="text-2xl sm:text-[26px] font-black text-[#16233B] tracking-tight leading-tight">
                  Your class comparison
                </h2>
                <p className="text-[11px] text-slate-600 mt-0.5">Subject score versus class benchmarks</p>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-6 mb-3 text-[10px] font-extrabold text-[#3B2C6E] uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-[2px] bg-[#53418D] inline-block"></span>
                  <span>YOUR SCORE</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-[2px] bg-[#B5ABD1] inline-block"></span>
                  <span>CLASS AVERAGE</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-[2px] bg-[#DFC19E] inline-block"></span>
                  <span>CLASS HIGHEST</span>
                </div>
              </div>

              {/* 4-Column Subject Benchmark Charts Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 print:grid-cols-4 gap-2.5 mb-2">
                {subjectStats.map((sub, idx) => {
                  const yourH = Math.min(100, Math.max(0, sub.scorePct));
                  const avgH = Math.min(100, Math.max(0, sub.classAvgPct));
                  const highH = Math.min(100, Math.max(0, sub.classHighPct));

                  return (
                    <div key={idx} className="bg-[#F6F5FA] rounded-xl p-2.5 border border-[#ECEAF4] flex flex-col justify-between">
                      <div className="text-[11px] font-extrabold text-[#16233B] mb-1.5 truncate">
                        {sub.displayChartName}
                      </div>

                      {/* 3-Bar Chart (0-100% scale) */}
                      <div className="grid grid-cols-3 gap-1.5 items-end pt-3">
                        {/* Your score */}
                        <div className="flex flex-col items-center">
                          <span className="text-[8.5px] font-bold text-[#16233B] mb-0.5">{sub.scorePctStr}%</span>
                          <div className="w-full h-14 flex items-end justify-center border-b border-slate-300">
                            <div
                              className="w-6 bg-[#53418D] rounded-t-[2px]"
                              style={{ height: `${Math.max(2, yourH)}%` }}
                            ></div>
                          </div>
                          <span className="text-[8px] text-slate-600 text-center leading-tight mt-1">
                            Your<br />score
                          </span>
                        </div>

                        {/* Class average */}
                        <div className="flex flex-col items-center">
                          <span className="text-[8.5px] font-bold text-slate-700 mb-0.5">
                            {sub.classAvgPct.toFixed(1)}%
                          </span>
                          <div className="w-full h-14 flex items-end justify-center border-b border-slate-300">
                            <div
                              className="w-6 bg-[#B5ABD1] rounded-t-[2px]"
                              style={{ height: `${Math.max(2, avgH)}%` }}
                            ></div>
                          </div>
                          <span className="text-[8px] text-slate-600 text-center leading-tight mt-1">
                            Class<br />average
                          </span>
                        </div>

                        {/* Class highest */}
                        <div className="flex flex-col items-center">
                          <span className="text-[8.5px] font-bold text-slate-700 mb-0.5">
                            {sub.classHighPct.toFixed(1)}%
                          </span>
                          <div className="w-full h-14 flex items-end justify-center border-b border-slate-300">
                            <div
                              className="w-6 bg-[#DFC19E] rounded-t-[2px]"
                              style={{ height: `${Math.max(2, highH)}%` }}
                            ></div>
                          </div>
                          <span className="text-[8px] text-slate-600 text-center leading-tight mt-1">
                            Class<br />highest
                          </span>
                        </div>
                      </div>

                      <div className="text-[9.5px] font-extrabold text-[#3B2C6E] mt-1.5">
                        Subject rank: {sub.subjectRank}
                      </div>
                    </div>
                  );
                })}

                {/* How to Read Info Card */}
                <div className="bg-[#F6F5FA] rounded-xl p-3 border border-[#ECEAF4] flex flex-col justify-between text-[9.5px] text-slate-700">
                  <div>
                    <div className="text-[11px] font-extrabold text-[#16233B] mb-1.5">How to read</div>
                    <div className="space-y-0.5 leading-snug">
                      <div>Your score: your result.</div>
                      <div>Class average: mean score.</div>
                      <div>Class highest: best score.</div>
                    </div>
                  </div>
                  <div className="text-slate-600 leading-snug mt-2">
                    Every chart uses the same 0-100% scale.
                  </div>
                </div>
              </div>

              <p className="text-[9.5px] text-slate-600 mb-3">
                All bars show percentage of the subject maximum. Exact marks are given below.
              </p>

              {/* Subject marks, class benchmarks and subject ranks Table */}
              <div className="mb-3">
                <h3 className="text-[14px] font-black text-[#16233B] mb-1.5">
                  Subject marks, class benchmarks and subject ranks
                </h3>
                <div className="overflow-x-auto border border-slate-200">
                  <table className="w-full text-left text-[10.5px]">
                    <thead>
                      <tr className="bg-[#53418D] text-white font-bold">
                        <th className="py-1.5 px-3">Subject / max</th>
                        <th className="py-1.5 px-3">Your marks</th>
                        <th className="py-1.5 px-3">Class min.</th>
                        <th className="py-1.5 px-3">Class avg.</th>
                        <th className="py-1.5 px-3">Class high</th>
                        <th className="py-1.5 px-3">Subject rank</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-800">
                      {subjectStats.map((sub, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F6F5FA]'}>
                          <td className="py-1.5 px-3 font-medium">
                            {sub.name} / {sub.maxMarks}
                          </td>
                          <td className="py-1.5 px-3 font-semibold">{sub.marks}</td>
                          <td className="py-1.5 px-3">{sub.classMin}</td>
                          <td className="py-1.5 px-3">{sub.classAvg.toFixed(2)}</td>
                          <td className="py-1.5 px-3">{sub.classHigh}</td>
                          <td className="py-1.5 px-3 font-semibold">{sub.subjectRank}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Explanatory Footnotes */}
              <div className="space-y-1.5 text-[10px] text-slate-700 leading-snug">
                <p>
                  <strong className="text-[#16233B]">Reading this comparison:</strong> All benchmarks and subject ranks refer to {student.cohort_label || student.admission_bracket}. Equal marks share rank; the next distinct score receives the next consecutive dense rank. Minimum, mean and highest are descriptive benchmarks, not qualifying cutoffs.
                </p>
                <p>
                  <strong className="text-[#16233B]">Personal result versus relative standing:</strong> Use your own score percentage to review this paper and the average/highest bars to understand relative performance. Subject rank provides a separate comparison; it does not define permanent ability.
                </p>
              </div>
            </div>

            <ReportFooter pageIndex="2" />
          </div>

          {/* ======================================================== */}
          {/* PAGE 3: 03 / PERSONAL IMPROVEMENT AND PARENT GUIDANCE */}
          {/* ======================================================== */}
          <div className="report-page-card max-w-[850px] mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-2xl mb-8 border border-slate-200">
            <div>
              <ReportHeader pageNumber="03" pageTitle="PERSONAL IMPROVEMENT AND PARENT GUIDANCE" />

              {/* Candidate Line */}
              <div className="text-[11px] font-extrabold tracking-wide text-[#53418D] uppercase mb-2">
                {student.student_name} | {student.roll_number}
              </div>

              {/* Heading */}
              <div className="mb-4">
                <h2 className="text-2xl sm:text-[26px] font-black text-[#16233B] tracking-tight leading-tight">
                  Review, practise, progress
                </h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Suggested 14-day plan | Complete with your subject mentor
                </p>
              </div>

              {/* Your academic priorities */}
              <div className="mb-4">
                <h3 className="text-[15px] font-black text-[#16233B] mb-1.5">Your academic priorities</h3>
                <p className="text-[11px] text-slate-800 leading-relaxed">
                  <strong className="text-[#16233B]">Maintain:</strong> {topSubjectNames} lead your personal subject percentages ({maxSubPctStr}%).{' '}
                  {lowestSub && (
                    <>
                      <strong className="text-[#16233B]">Develop:</strong> {lowestSub.name} has the lowest personal net-score percentage ({lowestSub.scorePctStr}%), compared with class average {lowestSub.classAvgPct.toFixed(1)}%.{' '}
                    </>
                  )}
                  <strong className="text-[#16233B]">Review first:</strong>{' '}
                  {top2Err.length > 0
                    ? `${top2ErrNames} account for ${top2ErrSum} of ${student.total_incorrect} errors.`
                    : 'No recorded errors on this paper; continue timed problem solving to preserve accuracy.'}
                </p>
              </div>

              {/* 14-Day Plan Table */}
              <div className="overflow-x-auto border border-slate-200 mb-4">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="bg-[#53418D] text-white font-bold">
                      <th className="py-2 px-3 w-24">Stage</th>
                      <th className="py-2 px-3">Personalised action</th>
                      <th className="py-2 px-3 w-64">Evidence of completion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    <tr className="bg-white">
                      <td className="py-3 px-3 align-top font-semibold text-[#16233B]">Days 1-2</td>
                      <td className="py-3 px-3 align-top leading-relaxed">
                        {top2Err.length > 0
                          ? `Review ${top2ErrNames} errors first; then other errors and blanks with the matching paper and answer key. Identify the actual concepts.`
                          : `Review any blank or skipped responses with the matching paper and answer key to verify conceptual readiness.`}
                      </td>
                      <td className="py-3 px-3 align-top leading-relaxed">
                        {student.total_incorrect} corrected explanations and {blankTotal} reviewed blank-question notes.
                      </td>
                    </tr>
                    <tr className="bg-[#F6F5FA]">
                      <td className="py-3 px-3 align-top font-semibold text-[#16233B]">Days 3-10</td>
                      <td className="py-3 px-3 align-top leading-relaxed">
                        Practise concepts identified in {lowestSub?.name || 'focus areas'}; maintain {topSubjectNames} with short mixed sets. Retest after at least 48 hours.
                      </td>
                      <td className="py-3 px-3 align-top leading-relaxed">
                        Error log: question, verified concept, corrected method and interval retest.
                      </td>
                    </tr>
                    <tr className="bg-white">
                      <td className="py-3 px-3 align-top font-semibold text-[#16233B]">Days 11-14</td>
                      <td className="py-3 px-3 align-top leading-relaxed">
                        Attempt a comparable test using the same pattern. Compare subject percentages and accuracy; review recurring errors.
                      </td>
                      <td className="py-3 px-3 align-top leading-relaxed">
                        Baseline: {student.total_score}/{student.max_marks}; {student.total_correct} correct, {student.total_incorrect} incorrect, {blankTotal} blank; accuracy {attemptAccStr}%. No future score guaranteed.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Guidance Paragraphs */}
              <div className="space-y-3 text-[10.5px] text-slate-700 leading-relaxed">
                <p>
                  <strong className="text-[#16233B]">Chapter analysis:</strong> Specific chapter-level improvement areas will be identified during the mentor review using the question paper and student responses. Matching paper/key and verified chapter/difficulty mappings are required before assigning weak chapters or difficulty labels.
                </p>
                <p>
                  Students and parents are warmly invited to <strong className="text-[#16233B]">EURO Campus {campusFriendly}</strong> for a detailed result review. Meet <strong className="text-[#16233B]">{counsellorHeading}, Counselling Head</strong>, to discuss the improvement plan, {nextStageProgramme} and applicable scholarship benefits.
                </p>
                <p>
                  We thank <strong className="text-[#16233B]">{isShikrapur && shikrapurSchoolName ? shikrapurSchoolName : student.batch_group}</strong> for supporting participation. <strong className="text-[#16233B]">Scholarship:</strong>{' '}
                  {isStage2
                    ? 'To be confirmed during counselling; no verified percentage is supplied in this result tab.'
                    : `${student.recorded_scholarship} recorded scholarship tier as verified in the official master marksheet.`}
                </p>
                <p>
                  ISRO educational visit selection follows merit across the complete examination cycle, final arrangements and parent consent.
                </p>
              </div>
            </div>

            <ReportFooter pageIndex="3" />
          </div>
        </>
      )}
    </div>
  );
}
