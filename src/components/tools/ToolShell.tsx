import React, { useRef, useState } from 'react';
import { ArrowLeft, Download, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useProStatus } from '../../context/ProContext';
import { TOOL_CATALOG, ToolRoute } from '../../utils/routes';
import { UiLang, getSiteStrings } from '../../utils/siteI18n';
import { SampleResultPreview } from './SampleResultPreview';
import { ToolSeoSection } from './ToolSeoSection';
import { WhatsAppShareButton } from './WhatsAppShareBar';

const DOWNLOAD_TAB_COPY: Record<
  string,
  { workspaceTab: string; downloadTab: string; prepareHint: string }
> = {
  en: {
    workspaceTab: 'Tool Workspace',
    downloadTab: 'Download',
    prepareHint: 'Upload or prepare your file below, then click the red Download button.',
  },
  mr: {
    workspaceTab: 'साधन विभाग',
    downloadTab: 'डाउनलोड',
    prepareHint: 'खाली तुमची फाईल अपलोड किंवा तयार करा आणि लाल डाउनलोड बटणावर क्लिक करा.',
  },
  hi: {
    workspaceTab: 'टूल वर्कस्पेस',
    downloadTab: 'डाउनलोड',
    prepareHint: 'नीचे अपनी फ़ाइल अपलोड या तैयार करें, फिर लाल डाउनलोड बटन पर क्लिक करें।',
  },
};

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
  const tabCopy = DOWNLOAD_TAB_COPY[uiLang] || DOWNLOAD_TAB_COPY.en;

  const contentRef = useRef<HTMLDivElement | null>(null);
  const [downloadHintVisible, setDownloadHintVisible] = useState(false);

  const handleDownloadTabClick = () => {
    const container = contentRef.current;
    if (!container) return;

    const candidates = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[data-tool-download="true"]')
    );
    const enabledBtn = candidates.find((btn) => !btn.disabled && btn.offsetParent !== null);
    const anyVisibleBtn = candidates.find((btn) => btn.offsetParent !== null);
    const targetBtn = enabledBtn || anyVisibleBtn;

    if (targetBtn) {
      setDownloadHintVisible(!enabledBtn);
      targetBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetBtn.focus({ preventScroll: true });
      targetBtn.classList.add('ring-4', 'ring-red-400/75', 'ring-offset-2');
      window.setTimeout(() => {
        targetBtn.classList.remove('ring-4', 'ring-red-400/75', 'ring-offset-2');
      }, 1400);
      return;
    }

    setDownloadHintVisible(true);
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleWorkspaceTabClick = () => {
    setDownloadHintVisible(false);
    contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
        className={`w-full max-w-full box-border rounded-3xl border overflow-hidden shadow-sm ${
          darkSurface
            ? 'bg-[#151B2E] border-white/10 text-slate-100'
            : 'bg-white dark:bg-[#151B2E] border-indigo-200/80 dark:border-white/10 dark:text-slate-100'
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
          <div className="overflow-hidden bg-gradient-to-r from-[#090D16] via-[#171C3A] to-[#261B4D] border-b border-white/10 text-white px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 border border-cyan-400/30 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-cyan-200">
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

        {/* Clear Tool Tab Strip with Red Download Tab */}
        <div
          role="tablist"
          aria-label="Tool sections"
          className={`px-4 sm:px-6 py-2.5 border-b flex items-center justify-between gap-2.5 flex-wrap ${
            darkSurface
              ? 'bg-[#0F1526] border-white/10'
              : 'bg-slate-50 dark:bg-[#0F1526] border-slate-200 dark:border-white/10'
          }`}
        >
          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <button
              type="button"
              role="tab"
              aria-selected={!downloadHintVisible}
              onClick={handleWorkspaceTabClick}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl border transition-colors cursor-pointer ${
                darkSurface
                  ? 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                  : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#263248]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0 text-indigo-600 dark:text-cyan-300" aria-hidden="true" />
              <span>{tabCopy.workspaceTab}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={downloadHintVisible}
              onClick={handleDownloadTabClick}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 border border-red-700/40 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tabCopy.downloadTab}</span>
            </button>
          </div>
        </div>

        {downloadHintVisible && (
          <div className="mx-4 sm:mx-6 mt-4 flex items-center justify-between gap-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-red-700 dark:text-red-200">
            <div className="flex items-center gap-2 min-w-0">
              <Download className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
              <span>{tabCopy.prepareHint}</span>
            </div>
            <button
              type="button"
              onClick={() => setDownloadHintVisible(false)}
              className="text-xs font-bold text-red-700 dark:text-red-300 hover:underline shrink-0 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        <div ref={contentRef} className={`min-w-0 w-full max-w-full ${darkSurface ? 'p-4 sm:p-6' : 'p-4 sm:p-6'}`}>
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
