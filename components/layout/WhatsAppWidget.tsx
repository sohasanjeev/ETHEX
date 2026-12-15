'use client';

import React, { useEffect, useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

interface WhatsAppWidgetProps {
  pcmcPhone?: string;
  shikrapurPhone?: string;
}

function toWaNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export const WhatsAppWidget: React.FC<WhatsAppWidgetProps> = ({
  pcmcPhone = '9112223354',
  shikrapurPhone = '9112233995',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasAisensyWidget, setHasAisensyWidget] = useState(false);

  // If AiSensy's own floating button (#df-btn-cont) is rendered and visible, avoid duplicate buttons
  useEffect(() => {
    const checkAisensy = () => {
      const el = document.getElementById('df-btn-cont');
      const visible = Boolean(el && el.offsetParent !== null && el.children.length > 0);
      setHasAisensyWidget(visible);
    };

    checkAisensy();
    const observer = new MutationObserver(checkAisensy);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  if (hasAisensyWidget) {
    return null;
  }

  const openWhatsApp = (phone: string, campus: string) => {
    const waNum = toWaNumber(phone);
    const text = encodeURIComponent(
      `Hello EURO Campus (${campus}), I need assistance regarding ETHEX 2026.`
    );
    const w = window as unknown as { Aisensy?: { track?: (event: string, data?: Record<string, string>) => void } };
    try {
      w.Aisensy?.track?.('whatsapp_chat_click', { campus, phone: waNum });
    } catch {
      // Ignore tracking errors
    }
    window.open(`https://wa.me/${waNum}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 print:hidden font-sans">
      {isOpen && (
        <div className="mb-3 w-[290px] sm:w-[320px] rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
          {/* Header */}
          <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/branding/ethex_whatsapp_dp.jpg"
                alt="EURO JEE-NEET"
                className="w-9 h-9 rounded-full object-cover bg-white flex-shrink-0 border border-white/30"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold tracking-wide uppercase truncate">
                  EURO JEE-NEET
                </div>
                <div className="text-[10.5px] text-emerald-100 truncate">
                  Typically replies within minutes
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp chat"
              className="p-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Bubble Body */}
          <div
            className="p-3.5 bg-[#ECE5DD] space-y-2.5"
            style={{
              backgroundImage:
                'radial-gradient(rgba(7, 94, 84, 0.06) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          >
            <div className="bg-white rounded-xl rounded-tl-none p-3 shadow-sm text-xs text-slate-800 leading-relaxed max-w-[92%]">
              <div className="text-[10.5px] font-bold text-[#075E54] uppercase mb-1">
                EURO JEE-NEET
              </div>
              Hello! 👋 Need help with <strong>ETHEX 2026 Results</strong>,{' '}
              <strong>Certificates</strong>, or <strong>Admissions</strong>? Select a campus below to chat on WhatsApp:
            </div>
          </div>

          {/* Campus Chat Buttons */}
          <div className="p-3 bg-white border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={() => openWhatsApp(pcmcPhone, 'PCMC')}
              className="w-full py-2.5 px-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Chat with PCMC Campus ({pcmcPhone})</span>
            </button>
            <button
              type="button"
              onClick={() => openWhatsApp(shikrapurPhone, 'Shikrapur')}
              className="w-full py-2.5 px-3 bg-[#128C7E] hover:bg-[#0E7468] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Chat with Shikrapur Campus ({shikrapurPhone})</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open WhatsApp Chat"
        className="ml-auto flex items-center gap-2 px-4 py-3 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-full shadow-xl hover:shadow-2xl transition-all font-bold text-xs sm:text-sm cursor-pointer border-2 border-white"
      >
        <MessageCircle className="w-5 h-5 fill-white text-white" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </button>
    </div>
  );
};

export default WhatsAppWidget;
