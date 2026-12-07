import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useProStatus } from '../../context/ProContext';
import { TOOL_CATALOG, ToolRoute } from '../../utils/routes';
import { UiLang, getSiteStrings } from '../../utils/siteI18n';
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
  children,
}) => {
  const { isPro } = useProStatus();
  const s = getSiteStrings(uiLang);
  const toolMeta = TOOL_CATALOG.find((item) => item.route === route);
  const seoH1 = toolMeta?.h1Title?.[uiLang] || title;

  return (
    <div
      lang={uiLang}
      dir="ltr"
      className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6 box-border"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 w-full max-w-full">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl transition-colors cursor-pointer max-w-full"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{s.backToHome}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D] min-w-0 max-w-full">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
          <span className="break-words">{s.privacyBadge}</span>
        </div>
      </div>

      <section
        className={`w-full max-w-full box-border rounded-2xl border p-4 sm:p-6 overflow-hidden ${
          darkSurface
            ? 'bg-[#0B0F19] border-slate-800 text-slate-100 shadow-2xl'
            : 'bg-[#FFFFFF] border-[#E2E8F0]'
        }`}
      >
        <div
          className={`pb-4 border-b flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
            darkSurface ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h1
              className={`text-xl sm:text-2xl font-bold text-balance break-words ${
                darkSurface ? 'text-white' : 'text-[#1E40AF]'
              }`}
            >
              {seoH1}
            </h1>
            <p
              className={`text-xs sm:text-sm mt-1 break-words ${
                darkSurface ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {subtitle}
            </p>
          </div>
          <WhatsAppShareButton uiLang={uiLang} route={route} toolTitle={title} />
        </div>

        <div className="mt-5 min-w-0 w-full max-w-full">{children}</div>
      </section>

      <ToolSeoSection
        route={route}
        uiLang={uiLang}
        isPro={isPro}
        onOpenProModal={onOpenProModal}
      />
    </div>
  );
};
