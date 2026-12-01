'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Download, Printer, ArrowLeft, Phone, MapPin, Calendar, Award, ShieldCheck, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { StudentScholarshipResult, SubjectResult } from '@/lib/services/scholarshipResultsService';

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
          setStudent(data.students[0]);
        } else {
          setError(data.message || 'Result record not found.');
        }
      } catch (err: any) {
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
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-700 font-bold text-sm">Generating Official ETHEX Visual Diagnostic Report...</p>
        <p className="text-slate-400 text-xs mt-1">Roll Number: {rollNumber}</p>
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
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2"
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

  const hasSubjects = Array.isArray(student.subjects) && student.subjects.length > 0;
  const totalPages = hasSubjects ? '3' : '1';
  const uniformMaxMarks =
    hasSubjects && student.subjects.every((s) => s.maxMarks === student.subjects[0].maxMarks);

  // Calculate error stats
  const totalErrors = student.total_incorrect;
  const sortedByErrors = [...(student.subjects || [])].sort((a, b) => b.incorrect - a.incorrect);
  const topErrorSubjects = sortedByErrors.filter((s) => s.incorrect > 0);
  const top2ErrorsSum = topErrorSubjects.slice(0, 2).reduce((sum, s) => sum + s.incorrect, 0);
  const top2ErrorNames = topErrorSubjects.slice(0, 2).map((s) => s.name).join(' and ');
  const top2ErrorPercent = totalErrors > 0 ? ((top2ErrorsSum / totalErrors) * 100).toFixed(1) : '0';
  const otherErrorsCount = Math.max(0, totalErrors - top2ErrorsSum);

  // Reusable Header Component
  const ReportHeader = ({ pageNumber, pageTitle }: { pageNumber: string; pageTitle: string }) => (
    <div className="border-b border-slate-300 pb-3 mb-5">
      <div className="flex items-start justify-between gap-4">
        {/* Left: Shield & Sanskrit Motto */}
        <div className="flex items-center gap-3">
          <img
            src="/branding/euro_campus_shield.png"
            alt="EURO CAMPUS"
            className="w-14 h-16 object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div>
            <div className="text-[13px] font-black tracking-tight text-[#0F172A] uppercase">EURO CAMPUS</div>
            <div className="text-[10px] text-indigo-900 font-semibold tracking-wide">मूल्यनिष्ठाः अनुशासनेन उत्कर्षाय !</div>
          </div>
        </div>

        {/* Right: Institution Details */}
        <div className="text-right">
          <div className="text-xl sm:text-2xl font-black text-[#0B1A30] tracking-tight">EURO JEE-NEET CAMPUS</div>
          <div className="text-[10px] sm:text-[11px] font-bold text-slate-600 tracking-wider uppercase">
            {student.campus || 'PCMC'} | {student.exam_name || 'ETHEX 2026'} | ACADEMIC YEAR {student.academic_year || '2027-28'}
          </div>
          <div className="text-[9px] font-bold text-indigo-600 tracking-widest uppercase mt-0.5">
            ETHEX VISUAL DIAGNOSTIC REPORT
          </div>
          <div className="text-[11px] font-black text-[#0B1A30] uppercase mt-1">
            {pageNumber} / {pageTitle}
          </div>
          <div className="text-[10px] text-indigo-900 font-bold">मूल्यनिष्ठा: अनुशासनेन उत्कर्षाय !</div>
        </div>
      </div>
    </div>
  );

  // Reusable Footer Component
  const ReportFooter = ({ pageIndex }: { pageIndex: string }) => (
    <div className="mt-6 pt-3 border-t border-slate-200 text-[10px] text-slate-500 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
      <div>
        <div className="font-bold text-slate-800 uppercase tracking-wide">
          COUNSELLING: {student.counsellor}
        </div>
        <div className="font-extrabold text-indigo-700">
          EURO Campus helpdesk: {student.helpdesk}
        </div>
        <div className="text-slate-500 max-w-md leading-relaxed mt-0.5">
          {student.centre_address}
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-black text-slate-900">{pageIndex} / {totalPages}</div>
        <div className="text-[9px] text-slate-400 uppercase tracking-wider mt-1">
          PRIVATE STUDENT REPORT | ETHEX-{student.roll_number} | {student.is_stage_2 ? 'Prepared 01 December 2026' : 'Prepared 29 November 2026'}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#E5E9F0] py-6 sm:py-10 px-2 sm:px-4 print:p-0 print:m-0 print:bg-white font-sans text-slate-900 print-page-container">
      {/* Global strict print styles for exact 3 A4 pages */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 8mm 10mm;
          }
          html, body {
            background: #ffffff !important;
            color: #0F172A !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Strip all outer header, nav, footer, announcement bars */
          header, nav, footer, .announcement-bar, [data-announcement-bar], .print-hidden {
            display: none !important;
          }
          .print-page-container {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          .report-page-card {
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            margin: 0 !important;
            padding: 2mm 0 6mm 0 !important;
            border: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            min-height: 275mm !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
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
            Student: <strong className="text-indigo-700">{student.student_name}</strong> (Roll: {student.roll_number})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#4338CA] hover:bg-[#3730A3] text-white rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#0B1A30] hover:bg-slate-800 text-white rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* PAGE 1: 01 / YOUR RESULT AT A GLANCE */}
      {/* ======================================================== */}
      <div className="report-page-card max-w-[850px] mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-2xl mb-8 border border-slate-200">
        <div>
          <ReportHeader pageNumber="01" pageTitle="YOUR RESULT AT A GLANCE" />

          {/* Candidate Badge & Name */}
          <div className="space-y-1 mb-6">
            <div className="text-[11px] font-black tracking-wider text-indigo-700 uppercase">
              {student.batch_group} | {student.admission_bracket}
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#0B1A30] tracking-tight uppercase">
              {student.student_name}
            </h1>
            <div className="text-xs text-slate-500 font-medium">
              Roll No. {student.roll_number} |{' '}
              {student.rank === 1
                ? `Highest recorded score in the ${student.batch_group} group`
                : `Rank ${student.rank || 'Merit'} in ${student.batch_group}`}
            </div>
          </div>

          {/* 3 KPI Score Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            {/* Tile 1: Total Score */}
            <div className="bg-[#F0F2FA] rounded-2xl p-4 sm:p-5 border border-indigo-100 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">TOTAL SCORE</span>
              <div className="text-3xl font-black text-[#0B1A30]">
                {student.total_score} / {student.max_marks}
              </div>
              <div className="text-xs font-bold text-slate-500">
                {student.score_percentage}% of maximum marks
              </div>
            </div>

            {/* Tile 2: Answer Accuracy (or Merit Rank for summary-only records) */}
            {hasSubjects ? (
              <div className="bg-[#F0F2FA] rounded-2xl p-4 sm:p-5 border border-indigo-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">ANSWER ACCURACY</span>
                <div className="text-3xl font-black text-[#0B1A30]">
                  {student.answer_accuracy}%
                </div>
                <div className="text-xs font-bold text-slate-500">
                  {student.total_correct} correct out of {student.total_correct + student.total_incorrect} attempted
                </div>
              </div>
            ) : (
              <div className="bg-[#F0F2FA] rounded-2xl p-4 sm:p-5 border border-indigo-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">MERIT RANK</span>
                <div className="text-3xl font-black text-[#0B1A30]">
                  {student.rank ? `#${student.rank}` : 'Recorded'}
                </div>
                <div className="text-xs font-bold text-slate-500">
                  {student.admission_bracket}
                </div>
              </div>
            )}

            {/* Tile 3: Recorded Scholarship */}
            <div className="bg-[#F0F2FA] rounded-2xl p-4 sm:p-5 border border-indigo-100 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                {student.scholarship_subtext ? 'STAGE-2 STATUS' : 'RECORDED SCHOLARSHIP'}
              </span>
              <div className={`${student.recorded_scholarship.length > 6 ? 'text-xl sm:text-2xl leading-tight' : 'text-3xl'} font-black text-[#4338CA]`}>
                {student.recorded_scholarship}
              </div>
              <div className="text-xs font-bold text-slate-500">
                {student.scholarship_subtext || 'Subject to programme verification'}
              </div>
            </div>
          </div>

          {/* Question Count Reconciliation */}
          <div className="text-xs text-slate-500 font-medium mb-5">
            {hasSubjects ? (
              <>
                {student.total_questions} questions | {student.total_correct} correct | {student.total_incorrect} recorded incorrect | {student.total_unclassified} unclassified{student.is_stage_2 ? ' | Marking: +4 / -1' : ''}
              </>
            ) : (
              <>
                {student.admission_bracket} | Total Score: {student.total_score} / {student.max_marks}{student.rank ? ` | Rank: ${student.rank}` : ''}
              </>
            )}
          </div>

          {/* Section 01: Subject Performance Profile */}
          <div className="space-y-3 mb-5">
            <div>
              <h2 className="text-lg font-black text-[#0B1A30] flex items-center gap-2">
                <span className="text-indigo-600">01</span>
                <span>{hasSubjects ? 'Subject performance profile' : 'Stage-2 Examination Summary'}</span>
              </h2>
              {hasSubjects && (
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {uniformMaxMarks
                    ? `Marks out of ${student.subjects[0]?.maxMarks || 40} in each subject | Each section contains ${student.subjects[0]?.totalQuestions || 10} questions`
                    : `Total ${student.total_questions} questions across ${student.subjects.length} subjects | Marking scheme: +4 correct, -1 incorrect`}
                </p>
              )}
            </div>

            {hasSubjects ? (
              <div className="space-y-2.5 pt-1">
                {student.subjects.map((sub, idx) => {
                  const isWarning = sub.accuracy < 70;
                  const barColor = isWarning ? 'bg-[#B45309]' : 'bg-[#4338CA]';

                  return (
                    <div key={idx} className="flex items-center gap-4 text-xs">
                      <div className="w-28 font-bold text-slate-800 truncate">{sub.name}</div>
                      <div className="flex-1 bg-[#F0F2FA] rounded-full h-3 overflow-hidden flex">
                        <div
                          className={`${barColor} h-full rounded-full transition-all`}
                          style={{ width: `${Math.min(100, Math.max(0, sub.accuracy))}%` }}
                        ></div>
                      </div>
                      <div className="w-16 text-right font-black text-slate-900">
                        {sub.marks}/{sub.maxMarks}
                      </div>
                      <div className="w-12 text-right font-medium text-slate-500">
                        {sub.accuracy}%
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-xs text-slate-700 leading-relaxed space-y-2">
                <div className="font-black text-[#0B1A30] uppercase tracking-wide">
                  Seat Number: {student.roll_number} • Score &amp; Rank Verified
                </div>
                <p>
                  Subject-wise OMR question breakdown is not included in the current 9th CBSE Stage-2 summary sheet. Please visit or call the EURO Campus Counselling Desk ({student.helpdesk}) with your Seat Number <strong>{student.roll_number}</strong> for subject paper review and scholarship counselling.
                </p>
              </div>
            )}
          </div>

          {/* Parent & Student Summary Dark Blue Box */}
          <div className="bg-[#0A192F] text-white rounded-2xl p-5 shadow-sm space-y-1.5 mb-2">
            <h3 className="font-bold text-sm text-white tracking-tight">Parent &amp; student summary</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-normal">
              {student.parent_summary}
            </p>
          </div>
        </div>

        <ReportFooter pageIndex="1" />
      </div>

      {hasSubjects && (
        <>
          {/* ======================================================== */}
          {/* PAGE 2: 02 / SUBJECT & RESPONSE ANALYSIS */}
          {/* ======================================================== */}
          <div className="report-page-card max-w-[850px] mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-2xl mb-8 border border-slate-200">
            <div>
              <ReportHeader pageNumber="02" pageTitle="SUBJECT & RESPONSE ANALYSIS" />

              {/* Candidate Identifier Banner */}
              <div className="text-xs font-black tracking-wider text-slate-700 uppercase mb-3">
                {student.student_name} | ROLL NO. {student.roll_number}
              </div>

              {/* Section Title */}
              <div className="space-y-1 mb-4">
                <h2 className="text-2xl font-black text-[#0B1A30]">Understand your performance</h2>
                <p className="text-xs text-slate-500 font-medium">
                  Response counts reconcile: {student.total_correct} correct + {student.total_incorrect} recorded incorrect{student.total_unclassified > 0 ? ` + ${student.total_unclassified} blank` : ''} = {student.total_questions} questions.
                </p>
              </div>

              {/* Detailed Matrix Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 mb-2">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#4338CA] text-white font-black">
                      <th className="py-2.5 px-4">Subject</th>
                      <th className="py-2.5 px-4 text-center">Marks</th>
                      <th className="py-2.5 px-4 text-center">Correct</th>
                      <th className="py-2.5 px-4 text-center">Incorrect</th>
                      <th className="py-2.5 px-4 text-center">Unclass.*</th>
                      <th className="py-2.5 px-4 text-center">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {student.subjects.map((sub, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                        <td className="py-2 px-4 font-bold text-slate-900">{sub.name}</td>
                        <td className="py-2 px-4 text-center font-bold text-slate-900">
                          {sub.marks}/{sub.maxMarks}
                        </td>
                        <td className="py-2 px-4 text-center">{sub.correct}</td>
                        <td className="py-2 px-4 text-center text-red-600 font-semibold">{sub.incorrect}</td>
                        <td className="py-2 px-4 text-center text-slate-400">{sub.unclassified ?? 0}</td>
                        <td className="py-2 px-4 text-center font-bold text-indigo-700">{sub.accuracy}%</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-100/80 font-black text-slate-900 border-t-2 border-slate-300">
                      <td className="py-2.5 px-4 uppercase tracking-wider">TOTAL</td>
                      <td className="py-2.5 px-4 text-center">
                        {student.total_score}/{student.max_marks}
                      </td>
                      <td className="py-2.5 px-4 text-center">{student.total_correct}</td>
                      <td className="py-2.5 px-4 text-center text-red-600">{student.total_incorrect}</td>
                      <td className="py-2.5 px-4 text-center">{student.total_unclassified}</td>
                      <td className="py-2.5 px-4 text-center text-indigo-800">{student.answer_accuracy}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-[10px] text-slate-400 leading-normal mb-5">
                {student.is_stage_2
                  ? '*Unclass. = blank / unattempted questions. Accuracy = correct / (correct + recorded incorrect). Marks follow +4 for correct and -1 for incorrect.'
                  : '*Unclassified = 10 - correct - recorded incorrect. Accuracy = correct / (correct + recorded incorrect). All sections reconcile to 10 responses; marks equal 4 x correct.'}
              </p>

              {/* Section 02: Error concentration: where to begin */}
              <div className="space-y-3 mb-5">
                <div>
                  <h3 className="text-lg font-black text-[#0B1A30] flex items-center gap-2">
                    <span className="text-indigo-600">02</span>
                    <span>Error concentration: where to begin</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Recorded incorrect answers | Right-hand % = share of all {totalErrors} errors
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {sortedByErrors.map((sub, idx) => {
                    const errCount = sub.incorrect;
                    const errShare = totalErrors > 0 ? ((errCount / totalErrors) * 100).toFixed(1) : '0.0';
                    const isHighError = idx < 2 && errCount > 0;
                    const barColor = isHighError ? 'bg-[#B45309]' : 'bg-[#4338CA]';

                    return (
                      <div key={idx} className="flex items-center gap-4 text-xs">
                        <div className="w-28 font-bold text-slate-800 truncate">{sub.name}</div>
                        <div className="flex-1 bg-[#F0F2FA] rounded-full h-3 overflow-hidden flex">
                          <div
                            className={`${barColor} h-full rounded-full transition-all`}
                            style={{ width: `${Math.min(100, Math.max(0, parseFloat(errShare)))}%` }}
                          ></div>
                        </div>
                        <div className="w-20 text-right font-black text-slate-900">
                          {errCount} error{errCount !== 1 ? 's' : ''}
                        </div>
                        <div className="w-12 text-right font-medium text-slate-500">
                          {errShare}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* First review priority callout */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 leading-relaxed font-medium mb-2">
                <strong className="text-slate-900 font-black">First review priority:</strong>{' '}
                {topErrorSubjects.length >= 2 ? (
                  <>
                    {top2ErrorNames} account for <strong>{top2ErrorsSum} of {totalErrors} errors ({top2ErrorPercent}%)</strong>. The other {sortedByErrors.length - 2} sections account for {otherErrorsCount}. Review the answers before attributing errors to concepts, calculations, recall or reading.
                  </>
                ) : (
                  <>
                    Concentrate on resolving the recorded incorrect responses systematically. Review the marked answers before attributing errors to concepts or calculations.
                  </>
                )}
              </div>
            </div>

            <ReportFooter pageIndex="2" />
          </div>

          {/* ======================================================== */}
          {/* PAGE 3: 03 / PERSONAL LEARNING ROADMAP */}
          {/* ======================================================== */}
          <div className="report-page-card max-w-[850px] mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-2xl mb-8 border border-slate-200">
            <div>
              <ReportHeader pageNumber="03" pageTitle="PERSONAL LEARNING ROADMAP" />

              {/* Candidate Identifier Banner */}
              <div className="text-xs font-black tracking-wider text-slate-700 uppercase mb-2.5">
                {student.student_name} | ROLL NO. {student.roll_number}
              </div>

              {/* Section Title */}
              <div className="space-y-1 mb-4">
                <h2 className="text-2xl font-black text-[#0B1A30]">Turn insight into progress</h2>
                <p className="text-xs text-slate-500 font-medium">
                  A focused review plan for the transition from {student.class_category || 'Class 10'} to the next academic stage.
                </p>
              </div>

              {/* Chapter-Level Diagnosis Notice Box */}
              <div className="bg-[#EEF2F6] border border-slate-200/80 rounded-2xl p-3.5 mb-4 space-y-1">
                <div className="text-xs font-black text-[#0B1A30] uppercase tracking-wide">
                  Chapter-level diagnosis: awaiting question-wise evidence
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The available result contains subject totals, without question IDs or student responses. Specific weak chapters cannot yet be identified. The actions below are review tasks, not a claim that any named chapter is weak.
                </p>
              </div>

              {/* Section 03: Subject-wise Improvement Actions Table */}
              <div className="space-y-3 mb-4">
                <div>
                  <h3 className="text-lg font-black text-[#0B1A30] flex items-center gap-2">
                    <span className="text-indigo-600">03</span>
                    <span>Subject-wise improvement actions</span>
                  </h3>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#4338CA] text-white font-black">
                        <th className="py-2 px-3.5 w-44">Subject / evidence</th>
                        <th className="py-2 px-3.5">Recommended review action</th>
                        <th className="py-2 px-3.5 w-24 text-center">Priority</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {student.subjects.map((sub, idx) => {
                        const subTotalQ = sub.totalQuestions || 10;
                        let priority = 'Maintain';
                        let priorityClass = 'bg-slate-100 text-slate-700 border-slate-200';
                        let action = 'Review the missed concept against text; practice maintenance questions.';

                        if (sub.incorrect >= 4 || sub.accuracy < 60) {
                          priority = 'First';
                          priorityClass = 'bg-red-50 text-red-700 border-red-200 font-black';
                          action = `Re-solve all ${sub.incorrect} missed questions. Check the concept, diagram, units and calculation steps thoroughly.`;
                        } else if (sub.incorrect >= 2) {
                          priority = 'Next';
                          priorityClass = 'bg-blue-50 text-blue-700 border-blue-200 font-bold';
                          action = `Write full solutions to all ${sub.incorrect} errors; distinguish a conceptual gap from a calculation slip.`;
                        } else if (sub.incorrect === 1) {
                          priority = 'Maintain';
                          priorityClass = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold';
                          action = `Trace the single error to its source chapter. Practise five fresh questions on that concept.`;
                        } else {
                          priority = 'Maintain';
                          priorityClass = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-bold';
                          action = `Perfect score. Continue regular timed problem solving to sustain speed and accuracy.`;
                        }

                        return (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                            <td className="py-2 px-3.5 align-top">
                              <div className="font-bold text-slate-900">{sub.name}</div>
                              <div className="text-[10px] text-slate-500 font-normal">
                                {sub.incorrect} recorded errors / {subTotalQ}
                              </div>
                            </td>
                            <td className="py-2 px-3.5 align-top leading-snug text-slate-700">
                              {action}
                            </td>
                            <td className="py-2 px-3.5 align-top text-center">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] border ${priorityClass}`}>
                                {priority}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Reassessment Baseline Callout */}
              <div className="text-xs text-slate-600 leading-relaxed mb-4 font-medium">
                <strong>Reassessment baseline:</strong> {student.total_correct}/{student.total_questions} correct overall;{' '}
                {student.subjects.slice(0, 2).map((s) => `${s.name} ${s.correct}/${s.totalQuestions || 10}`).join(' and ')}. Compare the next equivalent test against these baselines. Set a score target after the mentor reviews the actual errors.
              </div>

              {/* 14-day Review Cycle Box */}
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3.5 mb-4 space-y-1">
                <div className="text-xs font-black text-slate-900 uppercase tracking-wide">14-day review cycle</div>
                <div className="text-xs text-slate-700 space-y-1 leading-relaxed">
                  <p>
                    <strong>Days 1–2:</strong> With a mentor, map each missed question to its chapter and tag the root cause.
                  </p>
                  <p>
                    <strong>Days 3–10:</strong> Give priority subjects first focus; complete short maintenance sets in other subjects.
                  </p>
                  <p>
                    <strong>Days 11–14:</strong> Take a comparable timed paper; compare subject accuracy and verify whether errors recur.
                  </p>
                </div>
              </div>

              {/* Mentor Session Note */}
              <p className="text-[10px] text-slate-500 leading-relaxed mb-1">
                <strong>Bring to the mentor session:</strong> the exact paper/set, marked answer sheet or question-wise responses, and answer key. These enable a verified chapter-by-chapter diagnosis. ISRO selection follows merit across the complete cycle and final arrangements.
              </p>
            </div>

            <ReportFooter pageIndex="3" />
          </div>
        </>
      )}
    </div>
  );
}
