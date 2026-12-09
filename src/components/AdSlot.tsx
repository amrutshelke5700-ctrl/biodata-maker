import React from 'react';
import { Crown } from 'lucide-react';
import { useProStatus } from '../context/ProContext';
import { IS_FREE_PROMO_ACTIVE } from '../utils/proState';
import { UiLang, getSiteStrings } from '../utils/siteI18n';

interface AdSlotProps {
  slotId: string;
  isPro?: boolean;
  uiLang: UiLang;
  onOpenProModal: () => void;
  className?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({
  slotId,
  uiLang,
  onOpenProModal,
  className = '',
}) => {
  const { isPro } = useProStatus();
  // Automatically hide all ads during free promo or for Pro Pass users
  if (IS_FREE_PROMO_ACTIVE || isPro) return null;

  const s = getSiteStrings(uiLang);

  return (
    <aside
      aria-label={s.adLabel}
      data-ad-slot={slotId}
      className={`w-full max-w-full box-border bg-indigo-50/45 border border-dashed border-indigo-200/80 rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left ${className}`}
    >
      <div className="space-y-0.5 min-w-0 max-w-full">
        <div className="text-[10px] font-bold tracking-wider uppercase text-slate-600">
          {s.adLabel}
        </div>
        <p className="text-xs font-medium text-slate-600 break-words">{s.adPlaceholderTitle}</p>
      </div>
      <button
        type="button"
        onClick={onOpenProModal}
        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200/80 border border-amber-300 rounded-lg transition-colors max-w-full sm:whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Crown className="w-3.5 h-3.5 text-amber-700 shrink-0" />
        <span className="break-words">{s.adRemoveAdsLink}</span>
      </button>
    </aside>
  );
};
