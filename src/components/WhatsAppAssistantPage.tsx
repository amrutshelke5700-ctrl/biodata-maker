import React from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Languages,
  MessageSquareText,
  Sparkles,
  Zap,
} from 'lucide-react';
import { UiLang } from '../utils/siteI18n';

interface WhatsAppAssistantPageProps {
  uiLang: UiLang;
  onBackHome: () => void;
}

export const WHATSAPP_PACK_TOPMATE_URL = 'https://topmate.io/sadhanbox.in/2458798';
export const WHATSAPP_PACK_IMAGE_ALT =
  '24/7 WhatsApp AI Sales and Appointment Assistant automating customer replies and Google Sheets lead capture';

export const WHATSAPP_ASSISTANT_FAQS = [
  {
    q: 'Do I need the paid WhatsApp Business API or a monthly subscription?',
    a: 'No. This digital pack works without official paid WhatsApp API fees or monthly SaaS charges, using free Gemini / AI Studio setup and a ready Google Sheet template.',
  },
  {
    q: 'Which languages does the WhatsApp AI Assistant reply in?',
    a: 'It replies naturally in Marathi, Hindi, and English within seconds based on the customer message.',
  },
  {
    q: 'How are customer leads and appointments saved automatically?',
    a: 'Every inquiry automatically captures the customer name, phone number, requirement, and preferred appointment time directly into your Google Sheets Leads Tracker.',
  },
  {
    q: 'What is included in the Complete Digital Product Pack?',
    a: 'You get step-by-step setup guides in Marathi, Hindi & English, ready-to-use system prompts, and the Google Sheet Leads Tracker template for 2-minute setup.',
  },
];

export const WhatsAppAssistantPage: React.FC<WhatsAppAssistantPageProps> = ({
  uiLang,
  onBackHome,
}) => {
  return (
    <div lang={uiLang} dir="ltr" className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-6 box-border">
      {/* Top Breadcrumb / Back Action */}
      <div>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#151B2E] border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to All Tools</span>
        </button>
      </div>

      {/* Hero Product Card */}
      <section className="rounded-3xl bg-[#0B1722] border border-emerald-400/30 text-white p-5 sm:p-8 lg:p-10 space-y-6 opacity-100">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300">
            <Zap className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>Zero Coding · No Official API Needed · No Monthly Fee</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
            24/7 WhatsApp AI Sales &amp; Appointment Assistant
          </h1>

          <p className="text-xs sm:text-base text-slate-300 leading-relaxed">
            Reply to WhatsApp leads in 3 seconds in Marathi, Hindi &amp; English. Auto-save leads to Google Sheets &amp; book appointments without official API fees.
          </p>
        </div>

        {/* Clickable Product Poster */}
        <a
          href={WHATSAPP_PACK_TOPMATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full max-w-[680px] mx-auto rounded-[16px] overflow-hidden border border-emerald-400/40 hover:border-emerald-400/80"
        >
          <picture>
            <source
              srcSet="/whatsapp-ai-pack-mobile.webp"
              media="(max-width: 767px)"
              type="image/webp"
            />
            <source
              srcSet="/whatsapp-ai-pack.webp"
              media="(min-width: 768px)"
              type="image/webp"
            />
            <img
              src="/whatsapp-ai-pack.jpg"
              alt={WHATSAPP_PACK_IMAGE_ALT}
              width={1360}
              height={829}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="block w-full h-auto"
            />
          </picture>
        </a>

        {/* Primary CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <a
            href={WHATSAPP_PACK_TOPMATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 text-sm font-extrabold transition-all shadow-lg"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Get Complete Digital Pack on Topmate</span>
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Key Capabilities Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 p-4 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <Languages className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            3-Second Replies in 3 Languages
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Respond instantly 24/7 in natural Marathi, Hindi, and English without manual typing.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 p-4 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Google Sheets Auto Lead Capture
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Automatically log Timestamp, Name, Phone, Requirement &amp; Preferred Time to Google Sheets.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 p-4 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Automated Appointment Booking
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Qualify inquiries and collect preferred appointment slots automatically day and night.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 p-4 space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <MessageSquareText className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            2-Minute Zero-Coding Setup
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Includes step-by-step setup guides, ready-to-use system prompts, and Google Sheet template.
          </p>
        </div>
      </section>

      {/* What's Inside the Pack */}
      <section className="rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 p-5 sm:p-6 space-y-4">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          What You Get Inside the Complete Digital Pack
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Step-by-Step Setup Guides in Marathi, Hindi &amp; English</span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Ready-to-Use AI Sales &amp; Appointment System Prompts</span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>WhatsApp AI Leads Tracker Google Sheet Template</span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Works Free on Gemini / AI Studio with No Monthly API Fee</span>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="rounded-2xl bg-white dark:bg-[#151B2E]/90 border border-slate-200 dark:border-white/10 p-5 sm:p-6 space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {WHATSAPP_ASSISTANT_FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-xl bg-slate-50 dark:bg-[#0B0F19]/70 border border-slate-200 dark:border-white/10 p-4 space-y-1.5"
            >
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {faq.q}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
