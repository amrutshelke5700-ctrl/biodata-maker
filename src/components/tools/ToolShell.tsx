import React from 'react';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { useProStatus } from '../../context/ProContext';
import { TOOL_CATALOG, ToolRoute } from '../../utils/routes';
import { UiLang, getSiteStrings } from '../../utils/siteI18n';
import { SampleResultPreview } from './SampleResultPreview';
import { ToolSeoSection } from './ToolSeoSection';
import { WhatsAppShareButton } from './WhatsAppShareBar';

interface ToolShellProps {
  route: ToolRoute;
  title: string;
  subtitle: string;
  uiLang: UiLang;
  isPro?: boolean;
  darkSurface?: boolean;
  onBackHome: () => void;
  onOpenProModal: () => void;
  onTrySample?: () => void;
  children: React.ReactNode;
}

export const ToolShell: React.FC<ToolShellProps> = ({
  route,
  title,
  subtitle,
  uiLang,
  darkSurface = false,
  onBackHome,
  onOpenProModal,
  onTrySample,
  children,
}) => {
  const { isPro } = useProStatus();
  const s = getSiteStrings(uiLang);
  const toolMeta = TOOL_CATALOG.find((item) => item.route === route);
  const seoH1 = toolMeta?.h1Title?.[uiLang] || title;
  const metaBadge = toolMeta?.metaLabel?.[uiLang];

  return (
    <div
      lang={uiLang}
      dir="ltr"
      className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 sm:space-y-6 box-border"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 w-full max-w-full">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1E40AF] dark:text-cyan-300 bg-white dark:bg-[#151B2E]/90 hover:bg-indigo-50 dark:hover:bg-[#1E293B] border border-indigo-200/80 dark:border-white/10 hover:border-indigo-300 dark:hover:border-violet-500/50 rounded-full transition-colors cursor-pointer max-w-full shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{s.backToHome}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-400/30 px-3 py-1.5 text-xs font-bold text-[#15803D] dark:text-emerald-300 min-w-0 max-w-full shadow-2xs">
          <ShieldCheck className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="break-words">{s.privacyBadge}</span>
        </div>
      </div>

      <section
        className={`w-full max-w-full box-border rounded-3xl border overflow-hidden ${
          darkSurface
            ? 'bg-[#151B2E]/95 border-white/10 text-slate-100 shadow-[0_24px_60px_rgba(9,13,22,0.65)]'
            : 'bg-white dark:bg-[#151B2E]/90 border-indigo-200/80 dark:border-white/10 dark:text-slate-100 shadow-[0_12px_32px_rgba(30,64,175,0.08)] dark:shadow-[0_24px_60px_rgba(9,13,22,0.6)]'
        }`}
      >
        {darkSurface ? (
          <div className="p-4 sm:p-6 pb-4 border-b border-white/10 bg-gradient-to-r from-[#090D16] via-[#171C3A] to-[#261B4D] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white text-balance break-words">
                {seoH1}
              </h1>
              <p className="text-xs sm:text-sm mt-1 text-slate-300 break-words">{subtitle}</p>
            </div>
            <WhatsAppShareButton uiLang={uiLang} route={route} toolTitle={title} />
          </div>
        ) : (
          <div className="relative overflow-hidden bg-gradient-to-r from-[#090D16] via-[#171C3A] to-[#261B4D] border-b border-white/10 text-white px-4 py-4 sm:px-6 sm:py-5">
            <div
              aria-hidden="true"
              className="pointer-events-none -top-12 -right-8 absolute w-48 h-48 rounded-full bg-violet-500/25 blur-2xl"
            />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 backdrop-blur-md border border-cyan-400/30 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-cyan-200">
                    <Sparkles className="w-3 h-3 shrink-0 text-cyan-300" aria-hidden="true" />
                    <span>100% Free &amp; Private</span>
                  </span>
                  {metaBadge && (
                    <span className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-slate-200">
                      {metaBadge}
                    </span>
                  )}
                </div>
                <h1 className="text-lg sm:text-2xl font-extrabold text-white text-balance break-words leading-snug">
                  {seoH1}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 break-words leading-relaxed">
                  {subtitle}
                </p>
              </div>
              <div className="shrink-0 self-start sm:self-center">
                <WhatsAppShareButton uiLang={uiLang} route={route} toolTitle={title} />
              </div>
            </div>
          </div>
        )}

        <div className={`min-w-0 w-full max-w-full ${darkSurface ? 'p-4 sm:p-6' : 'p-4 sm:p-6'}`}>
          {children}
        </div>
      </section>

      <SampleResultPreview
        route={route}
        uiLang={uiLang}
        darkSurface={darkSurface}
        onTrySample={onTrySample}
      />

      <ToolSeoSection
        route={route}
        uiLang={uiLang}
        isPro={isPro}
        onOpenProModal={onOpenProModal}
      />
    </div>
  );
};
