'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Award,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Phone,
  ArrowRight,
  Sparkles,
  FileText,
  User,
  GraduationCap,
  Calendar,
  Layers,
  HelpCircle,
} from 'lucide-react';
import CombinedBrandLogo from '@/components/branding/CombinedBrandLogo';
import { StudentScholarshipResult } from '@/lib/services/scholarshipResultsService';

export default function ScholarshipResultPortalPage() {
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchedStudents, setMatchedStudents] = useState<StudentScholarshipResult[]>([]);
  const [matchedCentre, setMatchedCentre] = useState<'PCMC' | 'SHIKRAPUR' | null>(null);
  const [openedRoll, setOpenedRoll] = useState<string | null>(null);

  const handleLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setMatchedStudents([]);
    setMatchedCentre(null);
    setOpenedRoll(null);

    const cleanMobile = mobile.replace(/\D/g, '').trim();
    if (cleanMobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/results/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: cleanMobile }),
      });

      const data = await res.json();

      if (data.success && data.students && data.students.length > 0) {
        const centre: 'PCMC' | 'SHIKRAPUR' =
          data.centre === 'SHIKRAPUR' || data.students[0]?.campus === 'SHIKRAPUR'
            ? 'SHIKRAPUR'
            : 'PCMC';
        setMatchedCentre(centre);
        setMatchedStudents(data.students);

        if (centre === 'PCMC' && data.students.length === 1) {
          const single = data.students[0];
          setOpenedRoll(single.roll_number);
          // Open in a new tab
          window.open(`/results/report/${encodeURIComponent(single.roll_number)}`, '_blank');
        }
      } else {
        setError(
          data.message ||
            'No examination record found for this mobile number. Please check the contact number or reach out to EURO Campus Helpdesk.'
        );
      }
    } catch (err: any) {
      setError('Network or server error while fetching result. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openStudentTab = (roll: string) => {
    setOpenedRoll(roll);
    window.open(`/results/report/${encodeURIComponent(roll)}`, '_blank');
  };

  const openCertificateTab = (roll: string) => {
    window.open(`/results/certificate/${encodeURIComponent(roll)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#EEF2F6] flex flex-col font-sans text-slate-900">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <CombinedBrandLogo size="sm" />
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors hidden sm:inline-block"
            >
              ← Back to Homepage
            </Link>
            <a
              href="tel:9112223354"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-all border border-indigo-200/60"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Helpdesk: 9112223354</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl w-full space-y-6">
          {/* Header Banner */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black uppercase tracking-wider shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>OFFICIAL SCHOLARSHIP PORTAL</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0B1A30] tracking-tight">
              Scholarship Examination Results
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed font-medium">
              ETHEX 2026 Academic Year 2027–28 • Enter your registered mobile number to view and download your verified 3-page Visual Diagnostic Report.
            </p>
          </div>

          {/* Search Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 space-y-6">
            <form onSubmit={handleLookup} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center justify-between">
                  <span>Registered Mobile Number</span>
                  <span className="text-[11px] font-medium text-slate-400 lowercase">10 digits</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <span className="text-xs font-bold text-slate-400 mr-1.5">+91</span>
                    <Phone className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setMobile(val);
                      if (error) setError(null);
                    }}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full pl-16 pr-4 py-3.5 bg-slate-50 border border-slate-300 rounded-2xl text-slate-900 font-bold text-sm tracking-wide focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-all shadow-inner"
                    autoFocus
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-3 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-600" />
                  <div className="leading-relaxed font-medium">{error}</div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || mobile.length < 10}
                className="w-full py-4 bg-[#0066FF] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-sm tracking-wide rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Searching Examination Records...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Check Result (Opens in New Tab)</span>
                    <ExternalLink className="w-4 h-4 ml-0.5 opacity-80" />
                  </>
                )}
              </button>
            </form>

            {/* Shikharpur Pune Centre: two separate download options (Result + Certificate) */}
            {matchedCentre === 'SHIKRAPUR' && matchedStudents.length > 0 && (
              <div className="space-y-4 pt-2 border-t border-slate-100 animate-in fade-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black uppercase tracking-wide">
                    <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Shikrapur Pune Centre • Stage 2</span>
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {matchedStudents.length} {matchedStudents.length === 1 ? 'record' : 'records'} found
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {matchedStudents.map((st) => (
                    <div
                      key={st.roll_number}
                      className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                    >
                      <div className="space-y-1">
                        <div className="text-base font-black text-[#0B1A30]">{st.student_name}</div>
                        <div className="text-xs text-slate-600 font-medium">
                          Seat / Roll No: <strong className="text-slate-800">{st.roll_number}</strong> • {st.admission_bracket}
                        </div>
                        <div className="text-xs font-bold text-indigo-700">
                          Score: {st.total_score}/{st.max_marks} ({st.score_percentage.toFixed(2)}%)
                          {st.rank ? ` • Rank: #${st.rank}` : ''}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => openStudentTab(st.roll_number)}
                          className="w-full py-3 px-4 bg-[#0066FF] hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-sm transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FileText className="w-4 h-4" />
                          <span>Download Your Result</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openCertificateTab(st.roll_number)}
                          className="w-full py-3 px-4 bg-[#0B1A30] hover:bg-slate-800 text-amber-300 border border-amber-400/40 rounded-xl text-xs font-black shadow-sm transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Award className="w-4 h-4" />
                          <span>Download Your Certificate</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Success Action Notification for single PCMC student */}
            {matchedCentre !== 'SHIKRAPUR' && openedRoll && matchedStudents.length === 1 && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2 animate-in fade-in">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Result opened in a new tab!</span>
                </div>
                <p className="text-[11px] text-emerald-700 leading-relaxed font-medium">
                  If your browser blocked the popup window, click the button below to view candidate <strong>{matchedStudents[0].student_name}</strong>&apos;s report directly:
                </p>
                <div>
                  <button
                    onClick={() => openStudentTab(openedRoll)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                  >
                    <span>Open Report for {matchedStudents[0].student_name}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Multiple candidates found for same PCMC phone number */}
            {matchedCentre !== 'SHIKRAPUR' && matchedStudents.length > 1 && (
              <div className="space-y-3 pt-2 border-t border-slate-100 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wide">
                    {matchedStudents.length} Students Registered with this Number
                  </span>
                  <span className="text-[10px] text-slate-400">Click to open individual report</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {matchedStudents.map((st) => (
                    <div
                      key={st.roll_number}
                      onClick={() => openStudentTab(st.roll_number)}
                      className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-400 transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="space-y-0.5">
                        <div className="text-sm font-black text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {st.student_name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          Roll No: <strong className="text-slate-700">{st.roll_number}</strong> • {st.admission_bracket}
                        </div>
                        <div className="text-[10px] font-bold text-indigo-600">
                          Scholarship: {st.recorded_scholarship} • Score: {st.total_score}/{st.max_marks}
                        </div>
                      </div>
                      <div className="px-3 py-1.5 bg-white group-hover:bg-indigo-600 text-slate-700 group-hover:text-white rounded-xl text-xs font-bold border border-slate-200 group-hover:border-transparent transition-all inline-flex items-center gap-1 shadow-2xs">
                        <span>Open</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Verified Examination Policy Info */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500">
              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Scholarship Award:</strong> Exact percentage recorded from master offline exam sheet.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Official PDF:</strong> 3-page Diagnostic Report printable &amp; downloadable in 1 click.
                </span>
              </div>
            </div>
          </div>

          {/* Helpdesk Footer Card */}
          <div className="bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-slate-200 text-center text-xs text-slate-600 space-y-1">
            <div>Need assistance or question paper review?</div>
            <div className="font-bold text-slate-900">
              EURO Campus PCMC &amp; Shikrapur Centres • Helpdesk: <a href="tel:9112223354" className="text-indigo-600 hover:underline">9112223354</a> / <a href="tel:9112233995" className="text-indigo-600 hover:underline">9112233995</a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
