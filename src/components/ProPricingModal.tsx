import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  CreditCard,
  Crown,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useProStatus } from '../context/ProContext';
import { trackEvent } from '../utils/gtm';
import { ProState } from '../utils/proState';
import { UiLang, getSiteStrings } from '../utils/siteI18n';

export type SelectedCheckoutPlan = 'monthly' | 'yearly';

interface ProPricingModalProps {
  isOpen: boolean;
  uiLang: UiLang;
  proState?: ProState;
  initialPlan?: SelectedCheckoutPlan;
  onClose: () => void;
  onProStateChange?: (next: ProState) => void;
  onPaymentActivated?: (next: ProState) => void;
}

const RAZORPAY_LIVE_KEY_ID = 'rzp_live_U5s3746D4uzybv';
const SUPPORT_EMAIL = 'sadhanboxtool@gmail.com';

const MODAL_RAZORPAY_COPY: Record<
  UiLang,
  {
    pass30Audience: string;
    pass30Title: string;
    pass30Price: string;
    pass30Duration: string;
    pass30Btn: string;
    pass30Features: string[];
    passYearAudience: string;
    passYearTitle: string;
    passYearPrice: string;
    passYearDuration: string;
    passYearBadge: string;
    passYearBtn: string;
    passYearFeatures: string[];
    openingCheckout: string;
    loadError: string;
    securityNote: string;
    recoverySectionTitle: string;
    recoverySectionHint: string;
    copyKeyBtn: string;
    copiedKeyBtn: string;
    validUntilLabel: string;
    doneContinueBtn: string;
    unlockBoxTitle: string;
    recoveryRestoredMsg: string;
  }
> = {
  en: {
    pass30Audience: 'For urgent projects & 30-day access',
    pass30Title: '30 Days Pro Pass',
    pass30Price: '₹49',
    pass30Duration: 'Valid for 30 days · One-time payment',
    pass30Btn: 'Pay ₹49 via Razorpay',
    pass30Features: [
      'Unlock all 19 SadhanBox tools simultaneously',
      'All Royal & Golden Biodata + Resume templates unlocked',
      'Watermark-free A4 PDFs + Pro Watermark Adder',
      '100% Ad-Free + HD Background Removal & Batch Tools',
    ],
    passYearAudience: 'Best value for families & businesses',
    passYearTitle: '1 Year Pro Pass',
    passYearPrice: '₹299',
    passYearDuration: 'Valid for 365 days · Save 50% vs monthly',
    passYearBadge: 'Best Value',
    passYearBtn: 'Pay ₹299 via Razorpay',
    passYearFeatures: [
      'Full 1-year access across all 19 SadhanBox tools',
      'All Royal & Golden Biodata + Resume templates unlocked',
      'Unlimited watermark-free HD exports & Batch Processing',
      '100% Ad-Free workspace + No auto-renewal',
    ],
    openingCheckout: 'Opening Razorpay...',
    loadError: 'Unable to open Razorpay Checkout right now. Please check your internet connection and try again.',
    securityNote: 'Secured by Razorpay Live Checkout · Instant Pro activation across all 19 tools · No auto-renewal',
    recoverySectionTitle: 'Save Your Pro Pass Recovery Key',
    recoverySectionHint:
      'Keep this recovery key safe to restore your active Pro Pass on another browser or device until its expiry date.',
    copyKeyBtn: 'Copy',
    copiedKeyBtn: 'Copied!',
    validUntilLabel: 'Valid until',
    doneContinueBtn: 'Done — Start Using Pro Tools',
    unlockBoxTitle: 'Have a Promo or Recovery Code?',
    recoveryRestoredMsg: 'Pro Pass restored from recovery key until',
  },
  mr: {
    pass30Audience: 'तातडीच्या कामांसाठी ३० दिवसांचा पास',
    pass30Title: '३० दिवस Pro पास',
    pass30Price: '₹49',
    pass30Duration: '३० दिवसांची वैधता · एक-वेळ पेमेंट',
    pass30Btn: 'Razorpay ने ₹49 भरा',
    pass30Features: [
      'सर्व १९ SadhanBox साधने एकाच वेळी अनलॉक',
      'सर्व रॉयल व गोल्डन बायोडाटा व रेझ्युमे टेम्प्लेट्स',
      'वॉटरमार्कशिवाय A4 PDF + Pro वॉटरमार्क ॲडर',
      '१००% जाहिरातमुक्त + HD बॅकग्राउंड रिमूव्हल व बॅच मोड',
    ],
    passYearAudience: 'कुटुंब व व्यवसायासाठी सर्वोत्तम बचत',
    passYearTitle: '१ वर्ष Pro पास',
    passYearPrice: '₹299',
    passYearDuration: '३६५ दिवसांची वैधता · वार्षिक बचत प्लॅन',
    passYearBadge: 'सर्वोत्तम मूल्य',
    passYearBtn: 'Razorpay ने ₹299 भरा',
    passYearFeatures: [
      'संपूर्ण १ वर्षासाठी सर्व १९ SadhanBox साधने अनलॉक',
      'सर्व रॉयल व गोल्डन बायोडाटा व रेझ्युमे टेम्प्लेट्स',
      'अमर्यादित वॉटरमार्कशिवाय HD PDF व बॅच प्रोसेसिंग',
      '१००% जाहिरातमुक्त अनुभव · कोणतेही ऑटो-रिन्यूअल नाही',
    ],
    openingCheckout: 'Razorpay उघडत आहे...',
    loadError: 'Razorpay पेमेंट गेटवे लोड होऊ शकला नाही. कृपया इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.',
    securityNote: 'Razorpay Live Checkout द्वारे सुरक्षित · सर्व १९ टूल्स त्वरित अनलॉक · ऑटो-रिन्यूअल नाही',
    recoverySectionTitle: 'तुमची Pro Pass रिकव्हरी की (Recovery Key) जतन करा',
    recoverySectionHint:
      'दुसऱ्या ब्राउझर किंवा डिव्हाइसवर तुमचा Pro पास मुदत संपेपर्यंत पुन्हा सुरू करण्यासाठी ही की जतन करून ठेवा.',
    copyKeyBtn: 'कॉपी करा',
    copiedKeyBtn: 'कॉपी झाली!',
    validUntilLabel: 'वैधता तारीख',
    doneContinueBtn: 'पूर्ण झाले — Pro टूल्स वापरा',
    unlockBoxTitle: 'प्रोमो किंवा रिकव्हरी कोड आहे का?',
    recoveryRestoredMsg: 'रिकव्हरी की द्वारे Pro पास पुनर्स्थापित झाला. वैधता:',
  },
  hi: {
    pass30Audience: 'तुरंत उपयोग के लिए ३० दिनों का पास',
    pass30Title: '३० दिन Pro पास',
    pass30Price: '₹49',
    pass30Duration: '३० दिनों की वैधता · एक बार भुगतान',
    pass30Btn: 'Razorpay से ₹49 भुगतान करें',
    pass30Features: [
      'सभी १९ SadhanBox टूल्स एक साथ अनलॉक',
      'सभी रॉयल व गोल्डन बायोडाटा और रिज्यूमे टेम्प्लेट्स',
      'बिना वॉटरमार्क A4 PDF + Pro वॉटरमार्क ऐडर',
      '१००% विज्ञापन-मुक्त + HD बैकग्राउंड रिमूवल व बैच मोड',
    ],
    passYearAudience: 'परिवारों व व्यापार के लिए सबसे किफायती',
    passYearTitle: '१ वर्ष Pro पास',
    passYearPrice: '₹299',
    passYearDuration: '३६५ दिनों की वैधता · वार्षिक बचत प्लान',
    passYearBadge: 'सबसे किफायती',
    passYearBtn: 'Razorpay से ₹299 भुगतान करें',
    passYearFeatures: [
      'पूरे १ साल के लिए सभी १९ SadhanBox टूल्स अनलॉक',
      'सभी रॉयल व गोल्डन बायोडाटा और रिज्यूमे टेम्प्लेट्स',
      'असीमित बिना वॉटरमार्क HD PDF व बैच प्रोसेसिंग',
      '१००% विज्ञापन-मुक्त अनुभव · कोई ऑटो-रिन्यूअल नहीं',
    ],
    openingCheckout: 'Razorpay खुल रहा है...',
    loadError: 'अभी Razorpay Checkout लोड नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचकर पुनः प्रयास करें।',
    securityNote: 'Razorpay Live Checkout द्वारा सुरक्षित · सभी १९ टूल्स तुरंत अनलॉक · कोई ऑटो-रिन्यूअल नहीं',
    recoverySectionTitle: 'अपनी Pro Pass रिकवरी की (Recovery Key) सहेजें',
    recoverySectionHint:
      'दूसरे ब्राउज़र या डिवाइस पर अपने सक्रिय Pro पास को वैधता समाप्त होने तक बहाल करने के लिए यह की सहेजकर रखें।',
    copyKeyBtn: 'कॉपी करें',
    copiedKeyBtn: 'कॉपी हो गया!',
    validUntilLabel: 'वैधता तिथि',
    doneContinueBtn: 'हो गया — Pro टूल्स उपयोग करें',
    unlockBoxTitle: 'क्या आपके पास प्रोमो या रिकवरी कोड है?',
    recoveryRestoredMsg: 'रिकवरी की से Pro पास बहाल हो गया। वैधता:',
  },
};

interface RazorpayInstance {
  open: () => void;
  on?: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

function formatExpiryDate(expiresAt: number | null): string {
  if (!expiresAt) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(expiresAt));
  } catch {
    return new Date(expiresAt).toLocaleDateString();
  }
}

async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (window.Razorpay) return true;

  return await new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_URL}"]`
    );

    if (existing) {
      if (existing.dataset.rzpStatus === 'error') {
        existing.remove();
      } else {
        const onLoad = () => {
          existing.dataset.rzpStatus = 'loaded';
          finish(Boolean(window.Razorpay));
        };
        const onError = () => {
          existing.dataset.rzpStatus = 'error';
          finish(false);
        };
        existing.addEventListener('load', onLoad, { once: true });
        existing.addEventListener('error', onError, { once: true });

        const pollId = window.setInterval(() => {
          if (window.Razorpay) {
            window.clearInterval(pollId);
            finish(true);
          }
        }, 120);
        window.setTimeout(() => {
          window.clearInterval(pollId);
          finish(Boolean(window.Razorpay));
        }, 8000);
        return;
      }
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.dataset.rzpStatus = 'loading';
    script.onload = () => {
      script.dataset.rzpStatus = 'loaded';
      finish(Boolean(window.Razorpay));
    };
    script.onerror = () => {
      script.dataset.rzpStatus = 'error';
      finish(false);
    };
    window.setTimeout(() => finish(Boolean(window.Razorpay)), 10000);
    document.head.appendChild(script);
  });
}

export const ProPricingModal: React.FC<ProPricingModalProps> = ({
  isOpen,
  uiLang,
  initialPlan = 'monthly',
  onClose,
  onProStateChange,
  onPaymentActivated,
}) => {
  const s = getSiteStrings(uiLang);
  const copy = MODAL_RAZORPAY_COPY[uiLang] || MODAL_RAZORPAY_COPY.en;
  const {
    isPro: proActive,
    expiresAt: activeExpiresAt,
    recoveryKey: activeRecoveryKey,
    unlockProPass,
    applyCouponCode,
  } = useProStatus();
  const [highlightedPlan, setHighlightedPlan] = useState<'49' | '299'>(
    initialPlan === 'yearly' ? '299' : '49'
  );
  const [loadingPlan, setLoadingPlan] = useState<'49' | '299' | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [justPurchased, setJustPurchased] = useState<{
    recoveryKey: string;
    expiresAt: number;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setHighlightedPlan(initialPlan === 'yearly' ? '299' : '49');
      setLoadingPlan(null);
      setFeedbackMsg('');
      setErrorMsg('');
      setJustPurchased(null);
      setCopiedKey(false);
      setCodeInput('');
      setCodeError('');
    }
  }, [isOpen, initialPlan]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loadingPlan) onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, loadingPlan, onClose]);

  if (!isOpen) return null;

  const displayedRecoveryKey = justPurchased?.recoveryKey || (proActive ? activeRecoveryKey : undefined);
  const displayedExpiresAt = justPurchased?.expiresAt ?? (proActive ? activeExpiresAt : null);

  const handleCopyRecoveryKey = async (keyToCopy: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(keyToCopy);
      } else {
        const el = document.createElement('textarea');
        el.value = keyToCopy;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedKey(true);
      window.setTimeout(() => setCopiedKey(false), 2200);
    } catch {
      setCopiedKey(false);
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loadingPlan) return;
    const result = applyCouponCode(codeInput, 'all_tools_pro_pass');
    if (!result.ok) {
      setFeedbackMsg('');
      setCodeError(
        result.reason === 'expired' && result.message ? result.message : s.proCodeError
      );
      return;
    }

    setCodeError('');
    setErrorMsg('');
    setCodeInput('');
    onProStateChange?.(result.status);
    if (result.kind === 'recovery' && result.status.expiresAt) {
      setFeedbackMsg(
        `${copy.recoveryRestoredMsg} ${formatExpiryDate(result.status.expiresAt)}.`
      );
    } else {
      setFeedbackMsg(s.proSuccessUnlocked);
    }
  };

  const handleRazorpayCheckout = async (plan: '49' | '299') => {
    if (loadingPlan) return;
    setHighlightedPlan(plan);
    setErrorMsg('');
    setCodeError('');
    setFeedbackMsg('');
    setLoadingPlan(plan);

    const loaded = await loadRazorpayScript();
    setLoadingPlan(null);

    if (!loaded || !window.Razorpay) {
      setErrorMsg(copy.loadError);
      return;
    }

    const amountPaise = plan === '299' ? 29900 : 4900;
    const description =
      plan === '299'
        ? 'SadhanBox All-Tools Pro Pass (1 Year)'
        : 'SadhanBox All-Tools Pro Pass (30 Days)';

    try {
      const rzp = new window.Razorpay({
        key: RAZORPAY_LIVE_KEY_ID,
        amount: amountPaise,
        currency: 'INR',
        name: 'SadhanBox',
        description,
        notes: {
          plan: plan === '299' ? 'pro_pass_1_year' : 'pro_pass_30_days',
        },
        handler: (response: { razorpay_payment_id?: string }) => {
          const paymentId = response?.razorpay_payment_id || `rzp_${plan}_${Date.now()}`;
          const selectedPlan = plan === '299' ? 'pro_pass_1_year' : 'pro_pass_30_days';
          const planAmount = plan === '299' ? 299 : 49;
          const nextState = unlockProPass(plan, paymentId);
          trackEvent('premium_purchase', {
            plan_selected: selectedPlan,
            amount: planAmount,
            currency: 'INR',
            payment_id: response?.razorpay_payment_id || paymentId,
          });
          onProStateChange?.(nextState);
          setErrorMsg('');
          setCodeError('');
          setFeedbackMsg(s.proSuccessUnlocked);
          if (onPaymentActivated) {
            onPaymentActivated(nextState);
          } else if (nextState.recoveryKey && nextState.expiresAt) {
            setJustPurchased({
              recoveryKey: nextState.recoveryKey,
              expiresAt: nextState.expiresAt,
            });
          }
        },
        modal: {
          ondismiss: () => {
            setLoadingPlan(null);
          },
        },
        theme: {
          color: '#1E40AF',
        },
      });
      rzp.on?.('payment.failed', (resp) => {
        setErrorMsg(resp?.error?.description || copy.loadError);
      });
      rzp.open();
    } catch {
      setErrorMsg(copy.loadError);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-pricing-modal-title"
      onClick={() => {
        if (!loadingPlan) onClose();
      }}
    >
      <div
        lang={uiLang}
        dir="ltr"
        className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-auto box-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-700" />
            </div>
            <div className="min-w-0">
              <h2
                id="pro-pricing-modal-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 break-words"
              >
                {s.proModalTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 break-words">{s.proModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(loadingPlan)}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto">
          {proActive && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-800">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="break-words">{s.proActiveBanner}</span>
              </div>
              {displayedExpiresAt && (
                <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                  {copy.validUntilLabel}: {formatExpiryDate(displayedExpiresAt)}
                </span>
              )}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="break-words">{errorMsg}</span>
            </div>
          )}

          {feedbackMsg && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="break-words">{feedbackMsg}</span>
            </div>
          )}

          {/* Recovery Key Display (shown immediately after payment or whenever active pass has a key) */}
          {displayedRecoveryKey && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <KeyRound className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-900 break-words">
                    {copy.recoverySectionTitle}
                  </div>
                  <p className="text-[11px] text-emerald-800/90 mt-0.5 break-words">
                    {copy.recoverySectionHint}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <code className="flex-1 px-3 py-2.5 rounded-xl bg-white border border-emerald-200 font-mono text-xs sm:text-sm font-bold text-slate-900 tracking-wide break-all select-all">
                  {displayedRecoveryKey}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyRecoveryKey(displayedRecoveryKey)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  {copiedKey ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{copy.copiedKeyBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copy.copyKeyBtn}</span>
                    </>
                  )}
                </button>
              </div>

              {justPurchased && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{copy.doneContinueBtn}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3-Column Plan Cards: Free | 30 Days Pro Pass (₹49) | 1 Year Pro Pass (₹299) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* Tier 1: Free Plan */}
            <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-semibold text-slate-500">{s.proFreeAudience}</div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{s.proFreeName}</h3>
                </div>
                <div className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {s.proFreePrice}
                </div>
                <ul className="space-y-2 text-xs text-slate-600">
                  {s.proFreeFeatures.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                {s.proFreeCurrentBtn}
              </button>
            </div>

            {/* Tier 2: 30 Days Pro Pass (₹49) — Razorpay Live Checkout */}
            <div
              className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4 border transition-all ${
                highlightedPlan === '49'
                  ? 'border-[#1E40AF] bg-blue-50/35 ring-2 ring-[#1E40AF]/15'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-semibold text-[#1E40AF]">{copy.pass30Audience}</div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                    {copy.pass30Title}
                  </h3>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {copy.pass30Price}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                    {copy.pass30Duration}
                  </div>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {copy.pass30Features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#1E40AF] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled={Boolean(loadingPlan)}
                onClick={() => void handleRazorpayCheckout('49')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs sm:text-sm font-bold text-white bg-[#1E40AF] hover:bg-[#2563EB] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingPlan === '49' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>{copy.openingCheckout}</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>{copy.pass30Btn}</span>
                  </>
                )}
              </button>
            </div>

            {/* Tier 3: 1 Year Pro Pass (₹299) — Razorpay Live Checkout */}
            <div
              className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4 border transition-all ${
                highlightedPlan === '299'
                  ? 'border-amber-500 bg-amber-50/45 ring-2 ring-amber-500/20'
                  : 'border-amber-300 bg-amber-50/20'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-amber-800">
                      {copy.passYearAudience}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                      {copy.passYearTitle}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-amber-900 bg-amber-200 px-2 py-0.5 rounded-md shrink-0">
                    {copy.passYearBadge}
                  </span>
                </div>
                <div>
                  <div className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {copy.passYearPrice}
                  </div>
                  <div className="text-[11px] font-medium text-slate-600 mt-0.5">
                    {copy.passYearDuration}
                  </div>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {copy.passYearFeatures.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                disabled={Boolean(loadingPlan)}
                onClick={() => void handleRazorpayCheckout('299')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs sm:text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingPlan === '299' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>{copy.openingCheckout}</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>{copy.passYearBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Promo / Recovery Key Unlock Form */}
          <form
            onSubmit={handleCodeSubmit}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
          >
            <label
              htmlFor="pro-modal-recovery-input"
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
              <span>{copy.unlockBoxTitle}</span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="pro-modal-recovery-input"
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (codeError) setCodeError('');
                }}
                placeholder={s.proCodePlaceholder}
                autoComplete="off"
                autoCapitalize="characters"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-[#1E40AF] focus:ring-2 focus:ring-[#1E40AF]/15"
              />
              <button
                type="submit"
                disabled={!codeInput.trim() || Boolean(loadingPlan)}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                {s.proCodeVerifyBtn}
              </button>
            </div>
            {codeError && (
              <div
                role="alert"
                className="flex items-start gap-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="break-words">{codeError}</span>
              </div>
            )}
          </form>

          <div className="space-y-1.5 pt-1 text-center">
            <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span className="break-words">{copy.securityNote}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 break-words">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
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
    </div>
  );
};
