import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';
import { ToolRoute } from '../../utils/routes';
import { PartialUiMap, UiLang, getSiteStrings, pickLocalized } from '../../utils/siteI18n';

interface WhatsAppShareBarProps {
  uiLang: UiLang;
  route: ToolRoute | '/';
  toolTitle?: string;
  compact?: boolean;
}

interface WhatsAppShareButtonProps {
  uiLang: UiLang;
  route: ToolRoute | '/';
  toolTitle?: string;
  size?: 'sm' | 'md';
}

const SHARE_COPY: PartialUiMap<{
  prompt: string;
  whatsappBtn: string;
  copyBtn: string;
  copiedBtn: string;
  messagePrefix: string;
  messageSuffix: string;
  homeMessage: string;
}> = {
  en: {
    prompt: 'Found this helpful? Share this free browser tool with friends & family:',
    whatsappBtn: 'Share on WhatsApp',
    copyBtn: 'Copy Link',
    copiedBtn: 'Copied!',
    messagePrefix: 'Check out this free & private online tool on SadhanBox',
    messageSuffix: '100% browser-based, no sign-up needed:',
    homeMessage:
      'Check out SadhanBox — 20 free & private online utility tools (Marathi & English Biodata, Resume, GST Invoice, PDF Merge/Split/Compress, Background Remover, Image Compressor, QR Code & Calculators):',
  },
  mr: {
    prompt: 'हे टूल उपयुक्त वाटले का? मित्र व कुटुंबियांसोबत WhatsApp वर शेअर करा:',
    whatsappBtn: 'WhatsApp वर शेअर करा',
    copyBtn: 'लिंक कॉपी करा',
    copiedBtn: 'कॉपी झाले!',
    messagePrefix: 'SadhanBox वरील हे मोफत व सुरक्षित ऑनलाइन टूल नक्की वापरून पहा',
    messageSuffix: '१००% ब्राउझर-आधारित, लॉगिनची गरज नाही:',
    homeMessage:
      'SadhanBox (साधनबॉक्स) पहा — मराठी बायोडाटा, रेझ्युमे, GST बिल, व्हिजिटिंग कार्ड, पासपोर्ट फोटो, PDF टूल्स, बॅकग्राउंड रिमूव्हर, इमेज कॉम्प्रेसर आणि २० मोफत साधने एकाच ठिकाणी:',
  },
  hi: {
    prompt: 'यह टूल उपयोगी लगा? दोस्तों और परिवार के साथ WhatsApp पर शेयर करें:',
    whatsappBtn: 'WhatsApp पर शेयर करें',
    copyBtn: 'लिंक कॉपी करें',
    copiedBtn: 'कॉपी हुआ!',
    messagePrefix: 'SadhanBox पर यह मुफ्त और सुरक्षित ऑनलाइन टूल जरूर आजमाएं',
    messageSuffix: '१००% ब्राउज़र-आधारित, बिना साइन-अप के:',
    homeMessage:
      'SadhanBox (साधनबॉक्स) देखें — बायोडाटा, रिज्यूमे, GST बिल, विजिटिंग कार्ड, पासपोर्ट फोटो, PDF टूल्स, बैकग्राउंड रिमूवर, इमेज कंप्रेसर और २० मुफ्त ऑनलाइन टूल्स एक ही जगह:',
  },
};

export function getSharePageUrl(route: ToolRoute | '/'): string {
  if (typeof window !== 'undefined' && window.location.origin) {
    return `${window.location.origin}${route === '/' ? '' : route}`;
  }
  return `https://sadhanbox.in${route === '/' ? '' : route}`;
}

export function buildWhatsAppShareHref(
  uiLang: UiLang,
  route: ToolRoute | '/',
  toolTitle?: string
): string {
  const c = pickLocalized(SHARE_COPY, uiLang);
  const shareUrl = getSharePageUrl(route);
  if (route === '/') {
    return `https://wa.me/?text=${encodeURIComponent(`${c.homeMessage} ${shareUrl}`)}`;
  }
  const titlePart = toolTitle ? ` — ${toolTitle}` : '';
  const shareText = `${c.messagePrefix}${titlePart}. ${c.messageSuffix} ${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(shareText)}`;
}

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  uiLang,
  route,
  toolTitle,
  size = 'sm',
}) => {
  const c = pickLocalized(SHARE_COPY, uiLang);
  const whatsappHref = buildWhatsAppShareHref(uiLang, route, toolTitle);

  return (
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-1.5 font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-xl transition-colors whitespace-nowrap shrink-0 max-w-full shadow-xs ${
        size === 'md' ? 'px-4 py-2.5 text-xs sm:text-sm' : 'px-3 py-1.5 text-xs'
      }`}
    >
      <MessageCircle className={size === 'md' ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden="true" />
      <span>{c.whatsappBtn}</span>
    </a>
  );
};

export const WhatsAppShareBar: React.FC<WhatsAppShareBarProps> = ({
  uiLang,
  route,
  toolTitle,
  compact = false,
}) => {
  const c = pickLocalized(SHARE_COPY, uiLang);
  const s = getSiteStrings(uiLang);
  const [copied, setCopied] = useState(false);

  const shareUrl = getSharePageUrl(route);
  const whatsappHref = buildWhatsAppShareHref(uiLang, route, toolTitle);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      lang={uiLang}
      dir="ltr"
      className={`w-full max-w-full box-border rounded-2xl border border-emerald-200/80 dark:border-white/10 bg-white dark:bg-[#151B2E]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs ${
        compact ? 'px-3 py-2.5' : 'px-3.5 sm:px-4 py-3'
      }`}
    >
      <div className="flex items-start sm:items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 min-w-0">
        <Share2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <span className="leading-snug break-words">{c.prompt}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 max-w-full shrink-0">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#15803D] hover:bg-[#166534] rounded-full transition-colors whitespace-nowrap shrink-0 shadow-2xs"
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{c.whatsappBtn}</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-indigo-50/60 dark:bg-white/10 border border-indigo-200/80 dark:border-white/15 hover:bg-indigo-100/70 dark:hover:bg-white/15 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>{s.supportCopiedBtn}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{c.copyBtn === 'Copy Link' ? s.supportCopyBtn : c.copyBtn}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
