import React from 'react';
import { BookOpen, ChevronDown, HelpCircle } from 'lucide-react';
import { useProStatus } from '../../context/ProContext';
import { ToolRoute } from '../../utils/routes';
import { UiLang, pickLocalized } from '../../utils/siteI18n';
import { TOOL_SEO_CONTENT } from '../../utils/toolSeoContent';
import { TOOL_SEO_OVERVIEW } from '../../utils/toolSeoOverview';
import { AdSlot } from '../AdSlot';

interface ToolSeoSectionProps {
  route: ToolRoute;
  uiLang: UiLang;
  isPro?: boolean;
  onOpenProModal: () => void;
}

export const ToolSeoSection: React.FC<ToolSeoSectionProps> = ({
  route,
  uiLang,
  onOpenProModal,
}) => {
  const { isPro } = useProStatus();
  const seoBlock = pickLocalized(TOOL_SEO_CONTENT[route], uiLang);
  const overviewBlock = TOOL_SEO_OVERVIEW[route]
    ? pickLocalized(TOOL_SEO_OVERVIEW[route], uiLang)
    : undefined;
  if (!seoBlock) return null;

  return (
    <div lang={uiLang} dir="ltr" className="w-full max-w-full box-border space-y-6 mt-6">
      {/* AdSense Slot (Automatically hidden for Pro users) */}
      <AdSlot
        slotId={`sadhanbox-${route.replace('/', '')}`}
        isPro={isPro}
        uiLang={uiLang}
        onOpenProModal={onOpenProModal}
      />

      {/* Compact On-Page SEO Tool Guide Overview */}
      {overviewBlock && (
        <section className="w-full max-w-full box-border bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[#1E40AF] shrink-0" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 break-words">
              {overviewBlock.heading}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words">
            {overviewBlock.body}
          </p>
        </section>
      )}

      {/* How to Use + FAQs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full max-w-full">
        <div className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 box-border">
          <h2 className="text-base font-bold text-slate-900 break-words">{seoBlock.howToTitle}</h2>
          <ol className="space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed list-decimal list-inside break-words">
            {seoBlock.steps.map((step, idx) => (
              <li key={idx} className="break-words">{step}</li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 box-border">
          <div className="flex items-center gap-2 min-w-0">
            <HelpCircle className="w-4 h-4 text-slate-500 shrink-0" />
            <h2 className="text-base font-bold text-slate-900 break-words">{seoBlock.faqTitle}</h2>
          </div>

          <div className="space-y-2">
            {seoBlock.faqs.map((item, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5"
              >
                <summary className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer list-none break-words">
                  <span className="min-w-0 break-words">{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed break-words">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
