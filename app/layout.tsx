import type { Metadata } from 'next';
import './globals.css';
import AppWrapper from '@/components/layout/AppWrapper';

export const metadata: Metadata = {
  title: 'ETHEX 2026 — EURO TALENT HUNT EXAM | EURO Campus',
  description:
    'Official Scholarship Examination & Student Management Platform by EURO Campus for Academic Year 2027–2028. Classes 5–12, Foundation, JEE, NEET & MHT-CET aspirants. ₹2.5 Crores scholarship pool, ₹10 Lacs cash prizes, and fully sponsored ISRO Educational Tour.',
  keywords: [
    'ETHEX 2026',
    'EURO Talent Hunt Exam',
    'EURO Campus',
    'Scholarship Exam Pune',
    'JEE Coaching Scholarship',
    'NEET Scholarship Exam',
    'Foundation Classes 5 to 10',
    'ISRO Educational Tour',
    'EURO Campus PCMC',
    'EURO Campus Shikrapur',
  ],
  authors: [{ name: 'EURO Campus Academic Board' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'ETHEX 2026 — EURO TALENT HUNT EXAM | EURO Campus',
    description:
      'Participate in ETHEX 2026 by EURO Campus. Top performers earn an ISRO Educational Tour, cash prizes, and up to 90% admission fee scholarships.',
    url: '/',
    siteName: 'ETHEX 2026',
    images: [
      {
        url: '/branding/ethex_official_poster.jpg',
        width: 1080,
        height: 1080,
        alt: 'ETHEX 2026 EURO Talent Hunt Exam Official Poster',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth overflow-x-hidden w-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        {/* AiSensy WhatsApp Chat Widget */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
  var url = 'https://d2mpatx37cqexb.cloudfront.net/delightchat-whatsapp-widget/embeds/embed.min.js';
  var s = document.createElement('script');
  s.type = 'text/javascript';
  s.async = true;
  s.src = url;
  function initWidget() {
    if (typeof window.CreateWhatsAppButtonAndWidget !== 'function') return;
    var origin = window.location.origin || '';
    var wa_btnSetting = {
      btnColor: '#16BE45',
      ctaText: 'WhatsApp Us',
      cornerRadius: 40,
      marginBottom: 20,
      marginLeft: 20,
      marginRight: 20,
      btnPosition: 'right',
      whatsAppNumber: '919112223354',
      welcomeMessage: 'Hello! I need help regarding ETHEX 2026.',
      zIndex: 999999,
      btnColorScheme: 'light'
    };
    var wa_widgetSetting = {
      title: 'EURO JEE-NEET',
      subTitle: 'Typically replies within minutes',
      headerBackgroundColor: '#075E54',
      headerColorScheme: 'light',
      greetingText: 'Hi there! How can we help you with ETHEX 2026?',
      ctaText: 'Start Chat',
      btnColor: '#16BE45',
      cornerRadius: 40,
      welcomeMessage: 'Hello! I need help regarding ETHEX 2026.',
      btnColorScheme: 'light',
      brandImage: origin + '/branding/ethex_whatsapp_dp.jpg',
      brandImgUrl: origin + '/branding/ethex_whatsapp_dp.jpg',
      brandName: 'EURO JEE-NEET',
      darkHeaderColorScheme: { title: '#333333', subTitle: '#4F4F4F' }
    };
    window.CreateWhatsAppButtonAndWidget(wa_btnSetting, wa_widgetSetting);
  }
  s.onload = function() {
    if (document.body) {
      initWidget();
    } else {
      window.addEventListener('DOMContentLoaded', initWidget);
    }
  };
  var x = document.getElementsByTagName('script')[0];
  x.parentNode.insertBefore(s, x);
})();`,
          }}
        />
        {/* Website tracking */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.AisensyConfig = { baseUrl: 'https://backend.aisensy.com' };
!function(a,i,s,e){a.Aisensy=a.Aisensy||{q:[],init:function(){this.q.push(['init'].concat([].slice.call(arguments)))},track:function(){this.q.push(['track'].concat([].slice.call(arguments)))}};
var d=i.createElement(s);d.async=1;d.src=e;var f=i.getElementsByTagName(s)[0];f.parentNode.insertBefore(d,f);
}(window,document,'script','https://d1fviw7lxswn81.cloudfront.net/system/aisensy.min.js');
Aisensy.init('SIG-C2Zt1Uwgdq');`,
          }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col font-sans text-slate-900 bg-slate-50 overflow-x-hidden w-full max-w-full">
        <AppWrapper>{children}</AppWrapper>
      </body>
    </html>
  );
}
