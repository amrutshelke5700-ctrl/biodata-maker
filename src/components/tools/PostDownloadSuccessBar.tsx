import React from 'react';
import { TOOL_CATALOG, ToolRoute } from '../../utils/routes';
import { PartialUiMap, UiLang, pickLocalized } from '../../utils/siteI18n';
import { requestOpenFeedbackModal } from '../../utils/userReviews';
import { buildWhatsAppShareHref } from './WhatsAppShareBar';

export interface PostDownloadSuccessBarProps {
  uiLang: UiLang;
  route: ToolRoute;
  toolTitle?: string;
  fileSizeBytes?: number | null;
  detailText?: string;
  onRate?: () => void;
  className?: string;
}

const POST_DOWNLOAD_COPY: PartialUiMap<{
  downloadedLabel: string;
  shareLabel: string;
  rateLabel: string;
}> = {
  en: {
    downloadedLabel: '✅ Downloaded!',
    shareLabel: '📲 Share',
    rateLabel: '⭐ Rate',
  },
  mr: {
    downloadedLabel: '✅ डाउनलोड झाले!',
    shareLabel: '📲 शेअर करा',
    rateLabel: '⭐ रेट करा',
  },
  hi: {
    downloadedLabel: '✅ डाउनलोड हो गया!',
    shareLabel: '📲 शेयर करें',
    rateLabel: '⭐ रेट करें',
  },
  gu: {
    downloadedLabel: '✅ ડાઉનલોડ થયું!',
    shareLabel: '📲 શેર કરો',
    rateLabel: '⭐ રેટ કરો',
  },
  bn: {
    downloadedLabel: '✅ ডাউনলোড সম্পন্ন!',
    shareLabel: '📲 শেয়ার করুন',
    rateLabel: '⭐ রেট দিন',
  },
  ta: {
    downloadedLabel: '✅ பதிவிறக்கப்பட்டது!',
    shareLabel: '📲 பகிர்',
    rateLabel: '⭐ மதிப்பிடு',
  },
  te: {
    downloadedLabel: '✅ డౌన్‌లోడ్ అయింది!',
    shareLabel: '📲 షేర్',
    rateLabel: '⭐ రేట్',
  },
  kn: {
    downloadedLabel: '✅ ಡೌನ್‌ಲೋಡ್ ಆಯಿತು!',
    shareLabel: '📲 ಹಂಚಿಕೊಳ್ಳಿ',
    rateLabel: '⭐ ರೇಟ್ ಮಾಡಿ',
  },
  ml: {
    downloadedLabel: '✅ ഡൗൺലോഡ് ചെയ്തു!',
    shareLabel: '📲 ഷെയർ',
    rateLabel: '⭐ റേറ്റ്',
  },
  pa: {
    downloadedLabel: '✅ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!',
    shareLabel: '📲 ਸ਼ੇਅਰ',
    rateLabel: '⭐ ਰੇਟ ਕਰੋ',
  },
  or: {
    downloadedLabel: '✅ ଡାଉନଲୋଡ୍ ହେଲା!',
    shareLabel: '📲 ସେୟାର',
    rateLabel: '⭐ ରେଟ୍',
  },
};

export function formatDownloadedBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export const PostDownloadSuccessBar: React.FC<PostDownloadSuccessBarProps> = ({
  uiLang,
  route,
  toolTitle,
  fileSizeBytes,
  detailText,
  onRate,
  className = '',
}) => {
  const copy = pickLocalized(POST_DOWNLOAD_COPY, uiLang);
  const whatsappHref = buildWhatsAppShareHref(uiLang, route, toolTitle);
  const matchedTool = TOOL_CATALOG.find((t) => t.route === route);
  const formattedSize =
    typeof fileSizeBytes === 'number' && fileSizeBytes > 0
      ? formatDownloadedBytes(fileSizeBytes)
      : '';

  const handleRateClick = () => {
    if (onRate) {
      onRate();
      return;
    }
    requestOpenFeedbackModal(matchedTool?.id);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      lang={uiLang}
      dir="ltr"
      className={`w-full max-w-full box-border rounded-2xl border border-emerald-200/80 dark:border-emerald-400/30 bg-emerald-50 dark:bg-emerald-500/15 px-3.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${className}`}
    >
      <div className="flex flex-wrap items-center gap-1.5 min-w-0 font-bold text-[#15803D] dark:text-emerald-300">
        <span className="break-words">{copy.downloadedLabel}</span>
        {formattedSize && (
          <span className="font-semibold text-emerald-800 dark:text-emerald-200 tabular-nums">({formattedSize})</span>
        )}
        {detailText && (
          <span className="font-medium text-emerald-800/90 dark:text-emerald-200/90 break-words">· {detailText}</span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 text-[11px] sm:text-xs font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-full transition-colors whitespace-nowrap"
        >
          <span>{copy.shareLabel}</span>
        </a>

        <button
          type="button"
          onClick={handleRateClick}
          className="inline-flex items-center justify-center gap-1 min-h-[32px] px-3 py-1 text-[11px] sm:text-xs font-bold text-[#0F172A] dark:text-white bg-white dark:bg-[#151B2E] hover:bg-amber-50 dark:hover:bg-white/15 border border-emerald-200 dark:border-white/15 hover:border-amber-300 rounded-full transition-colors whitespace-nowrap cursor-pointer"
        >
          <span>{copy.rateLabel}</span>
        </button>
      </div>
    </div>
  );
};
