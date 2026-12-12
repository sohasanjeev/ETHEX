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

  return (
    <div className="min-h-screen bg-[#E5E9F0] py-5 sm:py-8 px-2 sm:px-4 print:p-0 print:m-0 print:bg-white font-sans text-slate-900">
      <style jsx global>{`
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
            width: 291mm !important;
            height: 204mm !important;
            max-width: 100% !important;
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

      {/* High-Resolution Official Vector Certificate of Excellence */}
      <div className="cert-wrapper max-w-[1060px] mx-auto">
        <div
          className="cert-sheet relative w-full shadow-2xl overflow-hidden select-none"
          style={{
            aspectRatio: '297 / 210',
            containerType: 'inline-size',
            background:
              'radial-gradient(ellipse at center, #FFFFFF 0%, #FDFBF5 65%, #F6F0DF 100%)',
            fontFamily: 'Georgia, "Times New Roman", serif',
          }}
        >
          {/* Decorative Corner Ribbons & Crisp Vector Borders */}
          <svg
            viewBox="0 0 1122 793"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="certGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#B88924" />
                <stop offset="35%" stopColor="#F3D98B" />
                <stop offset="65%" stopColor="#C99A32" />
                <stop offset="100%" stopColor="#9E7116" />
              </linearGradient>
              <linearGradient id="certGoldH" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#B88924" />
                <stop offset="50%" stopColor="#E6C260" />
                <stop offset="100%" stopColor="#B88924" />
              </linearGradient>
              <linearGradient id="certNavy" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#081C3E" />
                <stop offset="50%" stopColor="#0D2C5E" />
                <stop offset="100%" stopColor="#071733" />
              </linearGradient>
            </defs>

            {/* Outer Gold Edge Border */}
            <rect x="6" y="6" width="1110" height="781" fill="none" stroke="url(#certGold)" strokeWidth="4" />

            {/* Inner Navy Ornamental Frame */}
            <path
              d="M 52,22 L 1070,22 Q 1070,52 1100,52 L 1100,741 Q 1070,741 1070,771 L 52,771 Q 52,741 22,741 L 22,52 Q 52,52 52,22 Z"
              fill="none"
              stroke="#0D2C5E"
              strokeWidth="2.5"
            />
            <path
              d="M 58,29 L 1064,29 Q 1064,58 1093,58 L 1093,735 Q 1064,735 1064,764 L 58,764 Q 58,735 29,735 L 29,58 Q 58,58 58,29 Z"
              fill="none"
              stroke="url(#certGold)"
              strokeWidth="1.2"
            />

            {/* Top-Left Diagonal Navy & Gold Ribbons */}
            <polygon points="0,0 135,0 0,135" fill="url(#certNavy)" />
            <polygon points="0,128 128,0 144,0 0,144" fill="url(#certGold)" />
            <polygon points="0,152 152,0 185,0 0,185" fill="url(#certNavy)" />
            <polygon points="0,182 182,0 192,0 0,192" fill="url(#certGold)" />
            <polygon points="0,0 45,0 0,45" fill="#0D2C5E" opacity="0.6" />

            {/* Bottom-Right Diagonal Navy & Gold Ribbons */}
            <polygon points="1122,793 987,793 1122,658" fill="url(#certNavy)" />
            <polygon points="1122,665 994,793 978,793 1122,649" fill="url(#certGold)" />
            <polygon points="1122,641 970,793 937,793 1122,608" fill="url(#certNavy)" />
            <polygon points="1122,611 940,793 930,793 1122,601" fill="url(#certGold)" />

            {/* Subtle Watermark Laurel Arcs */}
            <g opacity="0.09" fill="#B59B62">
              <ellipse cx="145" cy="480" rx="18" ry="8" transform="rotate(-35 145 480)" />
              <ellipse cx="128" cy="445" rx="18" ry="8" transform="rotate(-25 128 445)" />
              <ellipse cx="118" cy="408" rx="18" ry="8" transform="rotate(-10 118 408)" />
              <ellipse cx="116" cy="370" rx="18" ry="8" transform="rotate(5 116 370)" />
              <ellipse cx="124" cy="332" rx="18" ry="8" transform="rotate(20 124 332)" />
              <ellipse cx="140" cy="296" rx="18" ry="8" transform="rotate(35 140 296)" />
              <ellipse cx="164" cy="264" rx="18" ry="8" transform="rotate(48 164 264)" />

              <ellipse cx="977" cy="480" rx="18" ry="8" transform="rotate(35 977 480)" />
              <ellipse cx="994" cy="445" rx="18" ry="8" transform="rotate(25 994 445)" />
              <ellipse cx="1004" cy="408" rx="18" ry="8" transform="rotate(10 1004 408)" />
              <ellipse cx="1006" cy="370" rx="18" ry="8" transform="rotate(-5 1006 370)" />
              <ellipse cx="998" cy="332" rx="18" ry="8" transform="rotate(-20 998 332)" />
              <ellipse cx="982" cy="296" rx="18" ry="8" transform="rotate(-35 982 296)" />
              <ellipse cx="958" cy="264" rx="18" ry="8" transform="rotate(-48 958 264)" />
            </g>

            {/* Subtle Watermark Graduation Caps */}
            <g opacity="0.06" fill="#0D2C5E">
              <polygon points="270,295 320,275 370,295 320,315" />
              <rect x="297" y="310" width="46" height="16" rx="3" />
              <polygon points="752,295 802,275 852,295 802,315" />
              <rect x="779" y="310" width="46" height="16" rx="3" />
            </g>
          </svg>

          {/* Main Certificate Content Layer (Strictly Flex-Aligned, Zero Drift) */}
          <div
            className="relative z-10 w-full h-full flex flex-col items-center justify-between"
            style={{
              padding: '4.6cqw 8cqw 3.8cqw 8cqw',
            }}
          >
            {/* 1. Top Logos Row — Crisp High-Resolution Official Assets */}
            <div className="w-full flex items-center justify-center" style={{ gap: '3.4cqw', marginTop: '0.2cqw' }}>
              <img
                src="/branding/euro_campus_official_logo.png"
                alt="EURO CAMPUS"
                loading="eager"
                decoding="sync"
                className="object-contain"
                style={{ height: '9.8cqw', width: 'auto', maxWidth: '34cqw' }}
              />
              <div
                style={{
                  width: '0.18cqw',
                  height: '7.5cqw',
                  background: 'linear-gradient(180deg, #E6C260 0%, #B88924 50%, #E6C260 100%)',
                }}
              />
              <img
                src="/branding/ethex_logo_official_transparent.png"
                alt="ETHEX 2026 - Euro Talent Hunt Exam"
                loading="eager"
                decoding="sync"
                className="object-contain"
                style={{ height: '10.2cqw', width: 'auto', maxWidth: '30cqw' }}
              />
            </div>

            {/* 2. Certificate Title Banner */}
            <div className="w-full flex flex-col items-center">
              <div
                className="relative flex items-center justify-center"
                style={{
                  background: 'linear-gradient(180deg, #0E2F66 0%, #071A3A 100%)',
                  border: '0.28cqw solid #D6AD4B',
                  borderRadius: '0.9cqw',
                  padding: '1.1cqw 5.5cqw',
                  boxShadow: '0 0.35cqw 1cqw rgba(7, 26, 58, 0.28)',
                }}
              >
                <span
                  style={{
                    color: '#E7C15A',
                    fontSize: '2.1cqw',
                    marginRight: '2.2cqw',
                    lineHeight: 1,
                  }}
                >
                  ★
                </span>
                <span
                  className="font-bold text-white uppercase tracking-[0.14em] leading-none"
                  style={{
                    fontSize: '4.1cqw',
                  }}
                >
                  Certificate
                </span>
                <span
                  style={{
                    color: '#E7C15A',
                    fontSize: '2.1cqw',
                    marginLeft: '2.2cqw',
                    lineHeight: 1,
                  }}
                >
                  ★
                </span>
              </div>

              <div className="flex items-center justify-center w-full" style={{ marginTop: '0.9cqw', gap: '1.4cqw' }}>
                <div style={{ flex: 1, maxWidth: '21cqw', height: '0.16cqw', background: '#C99A32' }} />
                <span
                  className="font-bold uppercase tracking-[0.18em] leading-none"
                  style={{ color: '#0B2249', fontSize: '2.2cqw' }}
                >
                  Of Excellence
                </span>
                <div style={{ flex: 1, maxWidth: '21cqw', height: '0.16cqw', background: '#C99A32' }} />
              </div>

              <div
                className="italic text-center"
                style={{
                  color: '#0B2249',
                  fontSize: '2.15cqw',
                  marginTop: '1.3cqw',
                  lineHeight: 1.2,
                }}
              >
                This Certificate is Awarded to
              </div>
            </div>

            {/* 3. Student Name — Mathematically Centered RIGHT ABOVE the Line */}
            <div className="w-full flex flex-col items-center" style={{ marginTop: '0.6cqw' }}>
              <div
                className="w-[78%] text-center font-bold uppercase tracking-[0.06em] whitespace-nowrap overflow-hidden text-ellipsis"
                style={{
                  color: '#0B2249',
                  fontSize: '3.15cqw',
                  lineHeight: 1.15,
                  paddingBottom: '0.55cqw',
                }}
              >
                {student.student_name}
              </div>
              <div className="w-[82%] flex items-center">
                <div
                  style={{
                    width: '0.85cqw',
                    height: '0.85cqw',
                    background: '#C99A32',
                    transform: 'rotate(45deg)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, height: '0.18cqw', background: '#0B2249' }} />
                <div
                  style={{
                    width: '0.85cqw',
                    height: '0.85cqw',
                    background: '#C99A32',
                    transform: 'rotate(45deg)',
                    flexShrink: 0,
                  }}
                />
              </div>
            </div>

            {/* 4. Recognition Text */}
            <div className="w-full flex flex-col items-center text-center" style={{ marginTop: '0.4cqw' }}>
              <div
                className="italic"
                style={{
                  color: '#0B2249',
                  fontSize: '1.95cqw',
                  lineHeight: 1.25,
                }}
              >
                For securing rank in
              </div>
              <div
                className="font-bold"
                style={{
                  color: '#0B2249',
                  fontSize: '3.1cqw',
                  lineHeight: 1.2,
                  marginTop: '0.2cqw',
                }}
              >
                Euro Talent Hunt Exam 2026
              </div>

              <div className="flex items-center justify-center w-[58%]" style={{ margin: '0.6cqw 0', gap: '1.2cqw' }}>
                <div style={{ flex: 1, height: '0.13cqw', background: '#C99A32' }} />
                <span style={{ color: '#C99A32', fontSize: '1.5cqw', lineHeight: 1 }}>★</span>
                <div style={{ flex: 1, height: '0.13cqw', background: '#C99A32' }} />
              </div>

              <div
                className="italic"
                style={{
                  color: '#0B2249',
                  fontSize: '1.85cqw',
                  lineHeight: 1.32,
                  maxWidth: '72%',
                }}
              >
                In recognition of your exceptional talent, dedication, and outstanding performance. Congratulations!
              </div>
            </div>

            {/* 5. Directors Signatures Row */}
            <div className="w-full flex items-end justify-between" style={{ padding: '0 2.5cqw' }}>
              {/* Left Director */}
              <div className="flex flex-col items-center" style={{ width: '28cqw' }}>
                <div
                  className="relative overflow-hidden"
                  style={{
                    width: '12cqw',
                    height: '8.8cqw',
                    marginBottom: '-0.8cqw',
                  }}
                >
                  <img
                    src="/branding/ethex_certificate_template.jpg"
                    alt="Signature of Mrs. Anushree Dhumal"
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: '833%',
                      height: 'auto',
                      left: '-125%',
                      top: '-568%',
                      mixBlendMode: 'multiply',
                      filter: 'contrast(1.4) brightness(1.08)',
                    }}
                  />
                </div>
                <div style={{ width: '100%', height: '0.15cqw', background: '#0B2249' }} />
                <div
                  className="font-bold text-center"
                  style={{ color: '#0B2249', fontSize: '1.68cqw', marginTop: '0.45cqw', lineHeight: 1.2 }}
                >
                  Mrs. Anushree Dhumal
                </div>
                <div
                  className="text-center"
                  style={{ color: '#0B2249', fontSize: '1.45cqw', lineHeight: 1.2 }}
                >
                  Director
                </div>
              </div>

              {/* Center Certificate Number Badge — Mathematically Baseline-Aligned */}
              <div className="flex items-center justify-center" style={{ marginBottom: '-0.4cqw' }}>
                <div
                  className="flex items-baseline justify-center whitespace-nowrap"
                  style={{
                    border: '0.2cqw solid #C99A32',
                    background: 'linear-gradient(180deg, #FFFDF7 0%, #F9F0D6 100%)',
                    borderRadius: '0.7cqw',
                    padding: '0.6cqw 1.8cqw',
                    gap: '0.55cqw',
                    boxShadow: 'inset 0 0 0 0.1cqw rgba(201, 154, 50, 0.35)',
                  }}
                >
                  <span
                    className="font-semibold"
                    style={{ color: '#0B2249', fontSize: '1.35cqw', lineHeight: 1 }}
                  >
                    Certificate No. :
                  </span>
                  <span
                    className="font-bold tracking-[0.04em]"
                    style={{
                      color: '#0B2249',
                      fontSize: '1.4cqw',
                      lineHeight: 1.15,
                      borderBottom: '0.13cqw solid #B88924',
                      padding: '0 0.4cqw 0.12cqw 0.4cqw',
                    }}
                  >
                    {student.roll_number}
                  </span>
                </div>
              </div>

              {/* Right Director */}
              <div className="flex flex-col items-center" style={{ width: '28cqw' }}>
                <div
                  className="relative overflow-hidden"
                  style={{
                    width: '18cqw',
                    height: '6.05cqw',
                    marginBottom: '-0.5cqw',
                  }}
                >
                  <img
                    src="/branding/ethex_certificate_template.jpg"
                    alt="Signature of Mr. Balasaheb Dhumal"
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: '500%',
                      height: 'auto',
                      left: '-360%',
                      top: '-779%',
                      mixBlendMode: 'multiply',
                      filter: 'contrast(1.4) brightness(1.08)',
                    }}
                  />
                </div>
                <div style={{ width: '100%', height: '0.15cqw', background: '#0B2249' }} />
                <div
                  className="font-bold text-center"
                  style={{ color: '#0B2249', fontSize: '1.68cqw', marginTop: '0.45cqw', lineHeight: 1.2 }}
                >
                  Mr. Balasaheb Dhumal
                </div>
                <div
                  className="text-center"
                  style={{ color: '#0B2249', fontSize: '1.45cqw', lineHeight: 1.2 }}
                >
                  Director
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
