'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Download, FileText, Phone, Printer } from 'lucide-react';
import type { StudentScholarshipResult } from '@/lib/services/scholarshipResultsService';

export default function StudentCertificatePage() {
  const params = useParams();
  const router = useRouter();
  const rawRoll = params.rollNumber as string;
  const rollNumber = rawRoll ? decodeURIComponent(rawRoll) : '';

  const [student, setStudent] = useState<StudentScholarshipResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCertificate() {
      try {
        setLoading(true);
        const res = await fetch(`/api/results/lookup?rollNumber=${encodeURIComponent(rollNumber)}`);
        const data = await res.json();
        if (data.success && data.students && data.students.length > 0) {
          const rec: StudentScholarshipResult = data.students[0];
          setStudent(rec);
          const safeName = (rec.student_name || rec.roll_number).replace(/[^a-zA-Z0-9]+/g, '_');
          document.title = `ETHEX-${rec.roll_number}-${safeName}_Certificate`;
        } else {
          setError(data.message || 'Certificate record not found.');
        }
      } catch {
        setError('Failed to load certificate details.');
      } finally {
        setLoading(false);
      }
    }

    if (rollNumber) {
      loadCertificate();
    }
  }, [rollNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-[#0B1A30] border-t-amber-500 rounded-full animate-spin mb-4" />
        <p className="text-slate-700 font-bold text-sm">Preparing Official ETHEX Certificate of Excellence...</p>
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
          <h2 className="text-xl font-black text-slate-900">Certificate Not Found</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {error || 'Unable to locate student certificate record.'}
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
            <button
              onClick={() => router.push('/scholarship-result')}
              className="px-5 py-2.5 bg-[#0B1A30] hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Search</span>
            </button>
            <a
              href="tel:7774079100"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Helpdesk: 7774079100</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const displayName = (student.student_name || '').trim().toUpperCase();
  const displayCertNo = (student.roll_number || '').trim();
  const nameFontSize =
    displayName.length > 34
      ? 23
      : displayName.length > 28
        ? 27
        : displayName.length > 22
          ? 31
          : 36;

  return (
    <div className="min-h-screen bg-[#E5E9F0] py-5 sm:py-8 px-2 sm:px-4 print:p-0 print:m-0 print:bg-white font-sans text-slate-900">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&display=swap');
        @media print {
          @page {
            size: A4 landscape;
            margin: 3mm;
          }
          html,
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            display: block !important;
          }
          header,
          nav,
          footer,
          .print-hidden,
          #df-btn-cont {
            display: none !important;
          }
          .cert-wrapper {
            max-width: 100% !important;
            width: 100% !important;
            margin: 0 auto !important;
            padding: 0 !important;
          }
          .cert-sheet {
            width: 100% !important;
            max-width: 291mm !important;
            box-shadow: none !important;
            margin: 0 auto !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
        }
      `}</style>

      {/* Top Action Bar (Hidden in Print) */}
      <div className="max-w-[1060px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl shadow-md border border-slate-200 print:hidden print-hidden">
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push('/scholarship-result')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-bold text-slate-700 hidden sm:inline-block">
            Certificate: <strong className="text-[#0B1A30]">{student.student_name}</strong> ({student.roll_number})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => router.push(`/results/report/${encodeURIComponent(student.roll_number)}`)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>View Result Report</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#0B1A30] hover:bg-slate-800 text-amber-300 rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-[#0066FF] hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Certificate (PDF)</span>
          </button>
        </div>
      </div>

      {/* Precision SVG Certificate Canvas — 100% Locked Alignment on Phone, Desktop & A4 Print */}
      <div className="cert-wrapper max-w-[1060px] mx-auto">
        <div className="cert-sheet w-full bg-white shadow-2xl overflow-hidden select-none">
          <svg
            viewBox="0 0 1000 707"
            className="w-full h-auto block"
            role="img"
            aria-label={`ETHEX 2026 Certificate of Excellence for ${displayName}`}
          >
            {/* Official Certificate Template (cache-busted v2) */}
            <image
              href="/branding/ethex_certificate_template_v2.jpg"
              x="0"
              y="0"
              width="1000"
              height="707"
              preserveAspectRatio="xMidYMid meet"
            />

            {/* Clean white background gap so the dark-blue line frames the student name cleanly */}
            <rect
              x="255"
              y="335"
              width="490"
              height="44"
              fill="#FFFFFF"
            />

            {/* Student Name — Exact reference style: bold navy serif centered between diamond lines */}
            <text
              x="500"
              y="369"
              textAnchor="middle"
              dominantBaseline="alphabetic"
              fill="#0B2249"
              fontFamily='Georgia, "Times New Roman", serif'
              fontWeight="700"
              fontSize={nameFontSize}
              letterSpacing="1.0"
            >
              {displayName}
            </text>

            {/* Clean cream mask over the blank underline so Certificate No. prints seamlessly */}
            <rect
              x="501"
              y="629"
              width="106"
              height="24"
              fill="#FAF6E8"
            />

            {/* Certificate Number — Exact reference style, baseline-aligned with "Certificate No. :" */}
            <text
              x="554"
              y="646"
              textAnchor="middle"
              dominantBaseline="alphabetic"
              fill="#0B2249"
              fontFamily='Georgia, "Times New Roman", serif'
              fontWeight="700"
              fontSize="15.5"
              letterSpacing="0.5"
            >
              {displayCertNo}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
