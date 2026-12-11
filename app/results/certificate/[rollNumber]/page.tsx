'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Download, FileText, Phone, Printer } from 'lucide-react';
import EuroCampusLogo from '@/components/branding/EuroCampusLogo';
import EthexLogo from '@/components/branding/EthexLogo';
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

  return (
    <div className="min-h-screen bg-[#E5E9F0] py-6 sm:py-10 px-2 sm:px-4 print:p-0 print:m-0 print:bg-white font-sans text-slate-900">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 6mm;
          }
          html,
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          header,
          nav,
          footer,
          .print-hidden {
            display: none !important;
          }
          .cert-sheet {
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            margin: 0 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Action Bar */}
      <div className="max-w-[1040px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 sm:p-4 rounded-2xl shadow-md border border-slate-200 print:hidden print-hidden">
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

      {/* Landscape Certificate Sheet */}
      <div className="max-w-[1040px] mx-auto">
        <div
          className="cert-sheet relative bg-[#FCFBF6] shadow-2xl overflow-hidden border-[3px] border-[#0B1A30] p-2 sm:p-3"
          style={{ aspectRatio: '1.414 / 1' }}
        >
          {/* Inner Gold Border */}
          <div className="relative w-full h-full border-[2px] border-[#C69C46] px-6 sm:px-14 py-6 sm:py-10 flex flex-col justify-between overflow-hidden">
            {/* Top-Left Navy & Gold Diagonal Ribbon */}
            <svg
              className="absolute top-0 left-0 w-24 h-24 sm:w-36 sm:h-36 pointer-events-none"
              viewBox="0 0 140 140"
              aria-hidden="true"
            >
              <polygon points="0,0 110,0 0,110" fill="#0B2249" />
              <polygon points="0,92 92,0 108,0 0,108" fill="#D4A84F" />
              <polygon points="0,108 108,0 118,0 0,118" fill="#0B2249" />
            </svg>

            {/* Bottom-Right Navy & Gold Diagonal Ribbon */}
            <svg
              className="absolute bottom-0 right-0 w-24 h-24 sm:w-36 sm:h-36 pointer-events-none"
              viewBox="0 0 140 140"
              aria-hidden="true"
            >
              <polygon points="140,140 30,140 140,30" fill="#0B2249" />
              <polygon points="140,48 48,140 32,140 140,32" fill="#D4A84F" />
              <polygon points="140,32 32,140 22,140 140,22" fill="#0B2249" />
            </svg>

            {/* Subtle Watermark Laurel */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.06]"
              aria-hidden="true"
            >
              <div className="w-[72%] h-[72%] rounded-full border-[18px] border-dashed border-[#8B7344]" />
            </div>

            {/* Header Logos */}
            <div className="relative z-10 flex items-center justify-between gap-4 pt-1">
              <div className="pl-4 sm:pl-6">
                <EuroCampusLogo size="md" showMotto={true} theme="light" />
              </div>
              <div className="hidden sm:block h-12 w-[1.5px] bg-[#C69C46]/70" />
              <div className="pr-2 sm:pr-4">
                <EthexLogo size="md" year="2026" theme="light" />
              </div>
            </div>

            {/* Center Body */}
            <div className="relative z-10 flex flex-col items-center text-center my-auto py-2 sm:py-4 space-y-2.5 sm:space-y-4">
              {/* Ribbon Title */}
              <div className="inline-flex items-center gap-3 sm:gap-5 px-6 sm:px-10 py-2 sm:py-2.5 rounded-full bg-[#0B2249] border-2 border-[#D4A84F] shadow-md">
                <span className="text-[#F5C65D] text-sm sm:text-lg">★</span>
                <span className="text-white font-serif font-bold tracking-[0.14em] text-lg sm:text-3xl uppercase">
                  CERTIFICATE
                </span>
                <span className="text-[#F5C65D] text-sm sm:text-lg">★</span>
              </div>

              <div className="flex items-center justify-center gap-3 w-full max-w-md">
                <div className="h-[1.5px] flex-1 bg-[#C69C46]" />
                <span className="text-[#0B2249] font-serif font-bold tracking-[0.22em] text-xs sm:text-lg uppercase">
                  OF EXCELLENCE
                </span>
                <div className="h-[1.5px] flex-1 bg-[#C69C46]" />
              </div>

              <p className="font-serif italic text-slate-800 text-sm sm:text-xl pt-1">
                This Certificate is Awarded to
              </p>

              {/* Student Name */}
              <div className="w-full max-w-2xl px-4">
                <div className="text-lg sm:text-3xl font-serif font-bold text-[#0B2249] tracking-wide uppercase pb-1.5">
                  {student.student_name}
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 rotate-45 bg-[#C69C46] flex-shrink-0" />
                  <div className="h-[1.5px] flex-1 bg-[#0B2249]" />
                  <span className="w-2 h-2 rotate-45 bg-[#C69C46] flex-shrink-0" />
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-serif italic text-slate-800 text-xs sm:text-lg">
                  {student.rank ? `For securing Rank #${student.rank} in` : 'For securing rank in'}
                </p>
                <h2 className="font-serif font-extrabold text-[#0B2249] text-base sm:text-2xl tracking-tight">
                  Euro Talent Hunt Exam 2026
                </h2>
                <p className="text-[11px] sm:text-xs font-bold text-slate-600 uppercase tracking-wider">
                  {student.admission_bracket} • Shikrapur Centre
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 w-full max-w-xs">
                <div className="h-[1px] flex-1 bg-[#C69C46]" />
                <span className="text-[#C69C46] text-xs">★</span>
                <div className="h-[1px] flex-1 bg-[#C69C46]" />
              </div>

              <p className="font-serif italic text-slate-700 text-xs sm:text-base max-w-xl leading-relaxed">
                In recognition of your exceptional talent, dedication, and outstanding performance. Congratulations!
              </p>
            </div>

            {/* Footer Signatures & Certificate No */}
            <div className="relative z-10 grid grid-cols-3 items-end gap-2 sm:gap-6 pt-2">
              {/* Left Director */}
              <div className="text-center">
                <div className="h-7 sm:h-10 flex items-end justify-center pb-0.5">
                  <span className="font-serif italic text-blue-700 text-sm sm:text-lg tracking-wide">
                    A. Dhumal
                  </span>
                </div>
                <div className="border-t border-[#0B2249] pt-1">
                  <div className="font-serif font-bold text-[#0B2249] text-[10px] sm:text-sm">
                    Mrs. Anushree Dhumal
                  </div>
                  <div className="font-serif text-slate-700 text-[9px] sm:text-xs">Director</div>
                </div>
              </div>

              {/* Center Certificate Number */}
              <div className="flex justify-center pb-1">
                <div className="px-3 sm:px-5 py-1 sm:py-1.5 rounded-lg bg-[#FDF8E8] border border-[#C69C46] text-[9px] sm:text-xs font-serif text-[#0B2249] shadow-2xs whitespace-nowrap">
                  Certificate No. : <strong>{student.roll_number}</strong>
                </div>
              </div>

              {/* Right Director */}
              <div className="text-center">
                <div className="h-7 sm:h-10 flex items-end justify-center pb-0.5">
                  <span className="font-serif italic text-blue-700 text-sm sm:text-lg tracking-wide">
                    B. Dhumal
                  </span>
                </div>
                <div className="border-t border-[#0B2249] pt-1">
                  <div className="font-serif font-bold text-[#0B2249] text-[10px] sm:text-sm">
                    Mr. Balasaheb Dhumal
                  </div>
                  <div className="font-serif text-slate-700 text-[9px] sm:text-xs">Director</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
