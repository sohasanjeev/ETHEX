'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import AnnouncementBar from './AnnouncementBar';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppWidget from './WhatsAppWidget';
import { SiteSettings } from '@/lib/types';

interface AppWrapperProps {
  children: React.ReactNode;
}

export const AppWrapper: React.FC<AppWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch('/api/site-settings')
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          setSettings(data);
        }
      })
      .catch((err) => console.warn('Could not fetch dynamic site settings:', err));
  }, [pathname]);

  const isExamRoom = pathname.startsWith('/student/exam/');
  const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isReport = pathname.startsWith('/results/report') || pathname.startsWith('/results/certificate');

  // Customize AiSensy WhatsApp widget DP & uppercase title without touching tracking script
  useEffect(() => {
    const customDpPath = '/branding/ethex_whatsapp_dp.jpg';

    const applyWidgetCustomizations = () => {
      const container = document.getElementById('df-btn-cont');
      if (!container) return;

      // Hide widget on clean printable report or exam room
      if (isReport || isExamRoom) {
        container.style.display = 'none';
        return;
      } else {
        container.style.display = '';
      }

      const brandImg = container.querySelector('.df-brand-img img') as HTMLImageElement | null;
      if (brandImg && !brandImg.src.endsWith(customDpPath)) {
        brandImg.src = customDpPath;
        brandImg.alt = 'EURO JEE-NEET';
      }

      container.querySelectorAll('.df-brand-name, .df-window-msg-cont-brandname').forEach((el) => {
        const current = (el.textContent || '').trim();
        if (current && current !== current.toUpperCase()) {
          el.textContent = current.toUpperCase();
        }
      });
    };

    const wrapCreator = () => {
      const w = window as unknown as {
        CreateWhatsAppButtonAndWidget?: ((opts: Record<string, unknown>) => void) & { __ethexWrapped?: boolean };
      };
      if (typeof w.CreateWhatsAppButtonAndWidget === 'function' && !w.CreateWhatsAppButtonAndWidget.__ethexWrapped) {
        const orig = w.CreateWhatsAppButtonAndWidget;
        const wrapped = function (opts: Record<string, unknown>) {
          const nextOpts = {
            ...opts,
            brandImgUrl: `${window.location.origin}${customDpPath}`,
            brandName: typeof opts?.brandName === 'string' ? opts.brandName.toUpperCase() : 'EURO JEE-NEET',
          };
          orig(nextOpts);
          applyWidgetCustomizations();
        };
        wrapped.__ethexWrapped = true;
        w.CreateWhatsAppButtonAndWidget = wrapped;
      }
    };

    wrapCreator();
    applyWidgetCustomizations();

    const observer = new MutationObserver(() => {
      wrapCreator();
      applyWidgetCustomizations();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [pathname, isReport, isExamRoom]);

  // Dedicated clean report view: no navbar, announcement bar, or footer (so downloaded PDF is 100% clean)
  if (isReport) {
    return <main className="min-h-screen bg-slate-100">{children}</main>;
  }

  // In full-screen exam mode, strip headers and footers to ensure security & focus
  if (isExamRoom) {
    return <main className="min-h-screen bg-slate-900 text-white">{children}</main>;
  }

  // Admin dashboard has its own specialized shell
  if (isAdminRoute) {
    return <div className="min-h-screen bg-slate-100 flex flex-col">{children}</div>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar examYear={settings?.exam_edition || '2026'} />
      <AnnouncementBar
        text={settings?.announcement_bar_text}
        isActive={settings?.announcement_bar_active ?? true}
      />
      <main className="flex-grow">{children}</main>
      <Footer
        officialEuroWebsiteUrl={settings?.euro_official_website_url}
        pcmcPhone={settings?.helpline_pcmc}
        shikrapurPhone={settings?.helpline_shikrapur}
        officialEmail={settings?.official_email}
      />
      <WhatsAppWidget
        pcmcPhone={settings?.helpline_pcmc}
        shikrapurPhone={settings?.helpline_shikrapur}
      />
    </div>
  );
};
export default AppWrapper;
