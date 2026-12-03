import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Crown,
  KeyRound,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useProStatus } from '../context/ProContext';
import { PartialUiMap, UiLang, getSiteStrings, pickLocalized } from '../utils/siteI18n';

export type ProStatusModalMode = 'activated' | 'status';

interface ProStatusModalProps {
  isOpen: boolean;
  mode: ProStatusModalMode;
  uiLang: UiLang;
  onClose: () => void;
}

const SUPPORT_EMAIL = 'sadhanboxtool@gmail.com';

const STATUS_MODAL_COPY: PartialUiMap<{
  activatedTitle: string;
  activatedSubtitle: string;
  statusTitle: string;
  statusSubtitle: string;
  planYearly: string;
  planMonthly: string;
  planPromo: string;
  expiryLabel: string;
  daysLeftSuffix: string;
  recoveryKeyLabel: string;
  recoveryNote: string;
  promoNoKeyNote: string;
  copyBtn: string;
  copiedBtn: string;
  doneBtn: string;
}> = {
  en: {
    activatedTitle: 'Pro Pass Activated!',
    activatedSubtitle: 'All 20 SadhanBox tools, Royal templates, and watermark-free HD exports are now unlocked.',
    statusTitle: 'Pro Pass Active',
    statusSubtitle: 'Your All-Tools Pro Pass is active across all 20 tools on this browser.',
    planYearly: '1 Year Pro Pass (₹299)',
    planMonthly: '30 Days Pro Pass (₹49)',
    planPromo: '30 Days Pro Pass',
    expiryLabel: 'Plan Expiry Date',
    daysLeftSuffix: 'days left',
    recoveryKeyLabel: 'Your Recovery Key',
    recoveryNote: 'Save this key to restore your Pro Pass on another browser or device.',
    promoNoKeyNote: 'Unlocked via promo code for 30 days on this browser.',
    copyBtn: 'Copy',
    copiedBtn: 'Copied!',
    doneBtn: 'Start Using Pro Tools',
  },
  mr: {
    activatedTitle: 'Pro Pass Activated!',
    activatedSubtitle: 'सर्व २० SadhanBox साधने, रॉयल टेम्प्लेट्स आणि वॉटरमार्कशिवाय HD PDF अनलॉक झाले आहेत.',
    statusTitle: 'Pro Pass Active',
    statusSubtitle: 'या ब्राउझरमध्ये सर्व २० साधनांसाठी तुमचा Pro पास सक्रिय आहे.',
    planYearly: '१ वर्ष Pro पास (₹299)',
    planMonthly: '३० दिवस Pro पास (₹49)',
    planPromo: '३० दिवस Pro पास',
    expiryLabel: 'प्लॅन वैधता तारीख',
    daysLeftSuffix: 'दिवस शिल्लक',
    recoveryKeyLabel: 'तुमची रिकव्हरी की (Recovery Key)',
    recoveryNote: 'Save this key to restore your Pro Pass on another browser or device.',
    promoNoKeyNote: 'प्रोमो कोडद्वारे ३० दिवसांसाठी या ब्राउझरवर अनलॉक.',
    copyBtn: 'Copy',
    copiedBtn: 'Copied!',
    doneBtn: 'Pro टूल्स वापरा',
  },
  hi: {
    activatedTitle: 'Pro Pass Activated!',
    activatedSubtitle: 'सभी २० SadhanBox टूल्स, रॉयल टेम्प्लेट्स और बिना वॉटरमार्क HD PDF अनलॉक हो गए हैं।',
    statusTitle: 'Pro Pass Active',
    statusSubtitle: 'इस ब्राउज़र पर सभी २० टूल्स के लिए आपका Pro पास सक्रिय है।',
    planYearly: '१ वर्ष Pro पास (₹299)',
    planMonthly: '३० दिन Pro पास (₹49)',
    planPromo: '३० दिन Pro पास',
    expiryLabel: 'प्लान समाप्ति तिथि',
    daysLeftSuffix: 'दिन शेष',
    recoveryKeyLabel: 'आपकी रिकवरी की (Recovery Key)',
    recoveryNote: 'Save this key to restore your Pro Pass on another browser or device.',
    promoNoKeyNote: 'प्रोमो कोड द्वारा ३० दिनों के लिए इस ब्राउज़र पर अनलॉक।',
    copyBtn: 'Copy',
    copiedBtn: 'Copied!',
    doneBtn: 'Pro टूल्स उपयोग करें',
  },
};

function formatDateDisplay(ts: number | null): string {
  if (!ts) return '—';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}

export const ProStatusModal: React.FC<ProStatusModalProps> = ({
  isOpen,
  mode,
  uiLang,
  onClose,
}) => {
  const s = getSiteStrings(uiLang);
  const copy = pickLocalized(STATUS_MODAL_COPY, uiLang);
  const { isPro, plan, expiresAt, recoveryKey } = useProStatus();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      return;
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !isPro) return null;

  const remainingDays =
    typeof expiresAt === 'number'
      ? Math.max(1, Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000)))
      : 0;

  const planLabel =
    plan === '299'
      ? copy.planYearly
      : plan === 'coupon'
        ? copy.planPromo
        : copy.planMonthly;

  const handleCopy = async () => {
    if (!recoveryKey) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(recoveryKey);
      } else {
        const el = document.createElement('textarea');
        el.value = recoveryKey;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-status-modal-title"
      onClick={onClose}
    >
      <div
        lang={uiLang}
        dir="ltr"
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto box-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-emerald-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-emerald-700" />
            </div>
            <div className="min-w-0">
              <h2
                id="pro-status-modal-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 break-words"
              >
                {mode === 'activated' ? copy.activatedTitle : copy.statusTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 break-words">
                {mode === 'activated' ? copy.activatedSubtitle : copy.statusSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-emerald-900 break-words">
                {planLabel}
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-white border border-emerald-200 px-2 py-0.5 rounded-md shrink-0 tabular-nums">
              {remainingDays} {copy.daysLeftSuffix}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Calendar className="w-4 h-4 text-[#1E40AF] shrink-0" />
              <span>{copy.expiryLabel}</span>
            </div>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums">
              {formatDateDisplay(expiresAt)}
            </span>
          </div>

          {recoveryKey ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E40AF]">
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>{copy.recoveryKeyLabel}</span>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <code className="flex-1 px-3 py-2.5 rounded-xl bg-white border border-blue-200 font-mono text-xs sm:text-sm font-bold text-slate-900 tracking-wide break-all select-all">
                  {recoveryKey}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E40AF] hover:bg-[#2563EB] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{s.supportCopiedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{s.supportCopyBtn}</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs font-medium text-slate-700 leading-relaxed break-words">
                {copy.recoveryNote}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 break-words">
              {copy.promoNoKeyNote}
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            {copy.doneBtn}
          </button>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-center text-xs text-slate-600 break-words">
            <Mail className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <span>
              Need help with Pro Pass? Contact:{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-semibold text-[#1E40AF] hover:underline"
              >
                {SUPPORT_EMAIL}
              </a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
