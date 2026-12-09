import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Pause,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ToolRoute } from '../../utils/routes';
import { UiLang } from '../../utils/siteI18n';
import { dispatchToolSample } from '../../utils/sampleInputGenerator';
import {
  DocumentPreviewVariant,
  ImageCompareVariant,
  SamplePreviewSpec,
  getSamplePreviewSpec,
  getSampleUiStrings,
} from '../../utils/samplePreviewCatalog';

interface SampleResultPreviewProps {
  route: ToolRoute;
  uiLang: UiLang;
  darkSurface?: boolean;
  onTrySample?: () => void;
}

const ImageCompareVisual: React.FC<{
  variant: ImageCompareVariant;
  side: 'before' | 'after';
}> = ({ variant, side }) => {
  const isAfter = side === 'after';

  if (variant === 'signature-crop') {
    return (
      <svg viewBox="0 0 260 110" className="w-full h-24 rounded-lg" aria-hidden="true">
        <rect
          width="260"
          height="110"
          rx="8"
          fill={isAfter ? '#FFFFFF' : '#E7DEC8'}
        />
        {!isAfter && (
          <>
            <polygon points="0,0 90,0 0,70" fill="rgba(71,56,34,0.16)" />
            <line x1="18" y1="78" x2="242" y2="78" stroke="#CBD5E1" strokeWidth="1.5" />
          </>
        )}
        <path
          d={
            isAfter
              ? 'M34 68 C52 24, 78 24, 68 72 C64 82, 88 42, 106 60 C118 72, 134 38, 152 62 C170 76, 188 32, 212 58'
              : 'M42 74 C58 34, 82 34, 74 76 C70 84, 92 48, 108 64 C118 74, 134 44, 150 66 C166 78, 182 38, 204 62'
          }
          fill="none"
          stroke={isAfter ? '#1E3A8A' : '#475569'}
          strokeWidth={isAfter ? '3.5' : '2.6'}
          strokeLinecap="round"
        />
        <path
          d="M44 82 Q130 72 214 82"
          fill="none"
          stroke={isAfter ? '#1E3A8A' : '#64748B'}
          strokeWidth={isAfter ? '2' : '1.4'}
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === 'passport-grid') {
    if (!isAfter) {
      return (
        <svg viewBox="0 0 260 110" className="w-full h-24 rounded-lg" aria-hidden="true">
          <rect width="260" height="110" rx="8" fill="#CBD5E1" />
          <circle cx="130" cy="40" r="16" fill="#D99B72" />
          <path d="M96 106 Q130 64 164 106 Z" fill="#1E293B" />
          <rect
            x="92"
            y="14"
            width="76"
            height="86"
            rx="4"
            fill="none"
            stroke="#EF4444"
            strokeDasharray="4 3"
            strokeWidth="1.5"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 260 110" className="w-full h-24 rounded-lg" aria-hidden="true">
        <rect width="260" height="110" rx="8" fill="#FFFFFF" />
        {[0, 1, 2, 3].map((col) =>
          [0, 1].map((row) => (
            <g key={`${col}-${row}`} transform={`translate(${18 + col * 58}, ${10 + row * 46})`}>
              <rect width="46" height="40" rx="3" fill="#EFF6FF" stroke="#CBD5E1" strokeWidth="1" />
              <circle cx="23" cy="15" r="7" fill="#D99B72" />
              <path d="M10 39 Q23 24 36 39 Z" fill="#1E3A8A" />
            </g>
          ))
        )}
      </svg>
    );
  }

  if (variant === 'kb-compress' || variant === 'format-webp' || variant === 'watermark-stamp') {
    return (
      <svg viewBox="0 0 260 110" className="w-full h-24 rounded-lg" aria-hidden="true">
        <defs>
          <linearGradient id={`scenic-${side}-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isAfter ? '#1D4ED8' : '#334155'} />
            <stop offset="100%" stopColor={isAfter ? '#F59E0B' : '#94A3B8'} />
          </linearGradient>
        </defs>
        <rect
          width="260"
          height="110"
          rx="8"
          fill={`url(#scenic-${side}-${variant})`}
        />
        <circle cx="195" cy="30" r="14" fill="#FDE68A" opacity={isAfter ? 0.95 : 0.65} />
        <polygon points="0,110 55,48 115,88 175,38 260,92 260,110" fill="#1E293B" />
        {variant === 'watermark-stamp' && isAfter && (
          <g transform="rotate(-14 130 55)" opacity="0.72">
            <text
              x="130"
              y="60"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="bold"
              letterSpacing="2"
            >
              SADHANBOX STUDIO
            </text>
          </g>
        )}
        {variant === 'format-webp' && isAfter && (
          <rect x="192" y="10" width="56" height="20" rx="4" fill="#15803D" />
        )}
        {variant === 'format-webp' && isAfter && (
          <text x="220" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
            WEBP
          </text>
        )}
      </svg>
    );
  }

  // Portrait variants: portrait-cutout, avatar-stylize, headshot-studio, cloth-tryon
  return (
    <svg viewBox="0 0 260 110" className="w-full h-24 rounded-lg" aria-hidden="true">
      {isAfter && variant === 'portrait-cutout' ? (
        <pattern id="checker-bg" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#E2E8F0" />
          <rect x="6" width="6" height="6" fill="#FFFFFF" />
          <rect y="6" width="6" height="6" fill="#FFFFFF" />
          <rect x="6" y="6" width="6" height="6" fill="#E2E8F0" />
        </pattern>
      ) : null}
      <rect
        width="260"
        height="110"
        rx="8"
        fill={
          !isAfter
            ? '#CBD5E1'
            : variant === 'portrait-cutout'
            ? 'url(#checker-bg)'
            : variant === 'headshot-studio'
            ? '#0F172A'
            : variant === 'avatar-stylize'
            ? '#312E81'
            : '#F8FAFC'
        }
      />
      {!isAfter && (
        <>
          <rect x="16" y="16" width="38" height="58" rx="4" fill="#94A3B8" opacity="0.65" />
          <rect x="202" y="22" width="42" height="52" rx="4" fill="#94A3B8" opacity="0.55" />
        </>
      )}
      {isAfter && variant === 'avatar-stylize' && (
        <circle cx="130" cy="55" r="46" fill="#4F46E5" stroke="#FACC15" strokeWidth="3" />
      )}
      {variant === 'cloth-tryon' && !isAfter ? (
        <path
          d="M95 26 L112 20 Q130 28 148 20 L165 26 L180 48 L164 56 L158 44 L158 94 L102 94 L102 44 L96 56 L80 48 Z"
          fill="#2563EB"
        />
      ) : (
        <>
          <path
            d="M84 110 Q94 68 130 68 Q166 68 176 110 Z"
            fill={
              isAfter && variant === 'cloth-tryon'
                ? '#2563EB'
                : isAfter && variant === 'headshot-studio'
                ? '#1E293B'
                : '#334155'
            }
          />
          <circle
            cx="130"
            cy="42"
            r="17"
            fill={isAfter && variant === 'avatar-stylize' ? '#FBBF24' : '#E2A378'}
          />
          <path d="M113 38 Q130 16 147 38 Z" fill="#1E1B18" />
        </>
      )}
    </svg>
  );
};

const DocumentPreviewVisual: React.FC<{
  variant: DocumentPreviewVariant;
  uiLang: UiLang;
  darkSurface: boolean;
}> = ({ variant, uiLang, darkSurface }) => {
  const cardBg = darkSurface
    ? 'bg-[#0B0F19]/90 border-white/10 text-slate-100'
    : 'bg-slate-50/90 dark:bg-[#0B0F19]/80 border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100';
  const mutedText = darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400';

  switch (variant) {
    case 'biodata': {
      const header =
        uiLang === 'mr'
          ? '|| श्री गणेशाय नमः || · विवाह परिचय पत्र'
          : uiLang === 'hi'
          ? '|| श्री गणेशाय नमः || · विवाह बायोडाटा'
          : '|| Shree Ganeshay Namah || · Marriage Biodata';
      const rows =
        uiLang === 'mr'
          ? [
              ['नाव', 'आरव विलास जोशी'],
              ['जन्मतारीख', '१४ ऑगस्ट १९९७ · ५ फूट १० इंच'],
              ['शिक्षण / नोकरी', 'B.E. Computer · Senior Engineer (पुणे)'],
              ['कौटुंबिक', 'वडील: व्यवसाय · १ बहीण (विवाहित)'],
            ]
          : uiLang === 'hi'
          ? [
              ['नाम', 'आरव विलास जोशी'],
              ['जन्म तिथि', '१४ अगस्त १९९७ · ५ फीट १० इंच'],
              ['शिक्षा / कार्य', 'B.E. Computer · Senior Engineer (पुणे)'],
              ['परिवार', 'पिता: व्यवसाय · १ बहन (विवाहित)'],
            ]
          : [
              ['Full Name', 'Aarav Vilas Joshi'],
              ['Birth / Height', '14 Aug 1997 · 5 ft 10 in'],
              ['Career', 'B.E. Computer · Senior Engineer (Pune)'],
              ['Family', 'Father: Business · 1 Sister (Married)'],
            ];
      return (
        <div
          data-preserve-light="true"
          className="rounded-xl border-2 border-amber-300/80 bg-[#FFFBEB] p-3.5 text-slate-900 space-y-2"
        >
          <div className="flex items-center justify-between border-b border-amber-200 pb-1.5">
            <span className="text-[11px] font-extrabold text-rose-800">{header}</span>
            <span className="text-[10px] font-mono text-amber-700 tabular-nums">A4 · 300 DPI</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-1.5 min-w-0">
                <span className="font-bold text-slate-700 shrink-0">{k}:</span>
                <span className="text-slate-600 truncate">{v}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'ats-tailor':
      return (
        <div className={`rounded-xl border p-3.5 space-y-2.5 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-1.5">
            <span className="text-xs font-extrabold">
              {uiLang === 'mr'
                ? 'ATS रेझ्युमे सुधारणा व मॅच स्कोअर'
                : uiLang === 'hi'
                ? 'ATS रिज्यूमे बुलेट सुधार व मैच स्कोर'
                : 'ATS Bullet Upgrade & Match Breakdown'}
            </span>
            <span className="text-xs font-mono font-bold text-emerald-600 tabular-nums">
              92% Keyword Match · Letter PDF
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
            <div className="rounded-lg bg-rose-50/70 dark:bg-rose-500/15 border border-rose-200/70 dark:border-rose-400/25 p-2 text-slate-700 dark:text-slate-200">
              <div className="font-bold text-rose-700 dark:text-rose-300 mb-0.5">Original Bullet</div>
              <p>“Worked on payments API and helped team ship features faster.”</p>
            </div>
            <div className="rounded-lg bg-emerald-50/80 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-400/25 p-2 text-slate-800 dark:text-slate-100">
              <div className="font-bold text-emerald-700 dark:text-emerald-300 mb-0.5">ATS Rewritten Output</div>
              <p>
                “Architected Stripe webhook retries reducing checkout failures by{' '}
                <strong className="tabular-nums">34%</strong> across 2.1M monthly users.”
              </p>
            </div>
          </div>
        </div>
      );

    case 'video-summary':
      return (
        <div className={`rounded-xl border p-3.5 space-y-2 ${cardBg}`}>
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5 text-xs">
            <span className="font-extrabold">
              {uiLang === 'mr'
                ? '३-भाषिक व्हिडिओ नोट्स (मराठी / हिंदी / EN)'
                : uiLang === 'hi'
                ? '३-भाषा वीडियो समरी नोट्स'
                : 'Structured Multilingual Study Notes'}
            </span>
            <span className={`font-mono text-[11px] tabular-nums ${mutedText}`}>
              08:24 Video · 3 Chapters
            </span>
          </div>
          <ul className="space-y-1 text-xs">
            <li className="flex items-start gap-2">
              <span className="font-mono text-[11px] text-indigo-600 tabular-nums shrink-0">[00:45]</span>
              <span>
                {uiLang === 'mr'
                  ? 'मुख्य नियम: रोज सकाळी २० मिनिटे कोणतीही स्क्रीन न पाहता नियोजन करा.'
                  : uiLang === 'hi'
                  ? 'मुख्य बिंदु: सुबह २० मिनट बिना स्क्रीन के दिन की प्राथमिकता तय करें।'
                  : 'Key Insight: Plan top 3 deep-work priorities during the first 20 distraction-free minutes.'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-[11px] text-indigo-600 tabular-nums shrink-0">[03:18]</span>
              <span>
                {uiLang === 'mr'
                  ? 'निष्कर्ष व Actionable Checklist (.MD / .TXT डाउनलोडसाठी तयार).'
                  : uiLang === 'hi'
                  ? 'सारांश व तुरंत उपयोग करने योग्य चेकलिस्ट (.MD / .TXT डाउनलोड के लिए तैयार)।'
                  : 'Actionable 5-step takeaway checklist ready to copy or export as Markdown.'}
              </span>
            </li>
          </ul>
        </div>
      );

    case 'resume':
      return (
        <div className={`rounded-xl border p-3.5 space-y-2 ${cardBg}`}>
          <div className="flex items-baseline justify-between border-b border-slate-200/70 pb-1.5">
            <div>
              <p className="text-xs font-extrabold">Priya Deshmukh · Product Engineer</p>
              <p className={`text-[11px] ${mutedText}`}>Pune, IN · React · TypeScript · Node.js</p>
            </div>
            <span className="text-[10px] font-mono text-indigo-600 tabular-nums">A4 Print PDF</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div>
              <p className="font-bold">Experience</p>
              <p className={mutedText}>Lead Frontend · FinServe Tech (2022–2026)</p>
            </div>
            <div>
              <p className="font-bold">Core Skills</p>
              <p className={mutedText}>Design Systems, Accessibility, Web Performance</p>
            </div>
          </div>
        </div>
      );

    case 'gst-invoice':
      return (
        <div className={`rounded-xl border p-3.5 space-y-2 ${cardBg}`}>
          <div className="flex items-center justify-between text-xs border-b border-slate-200/70 pb-1.5">
            <span className="font-extrabold">TAX INVOICE · #INV-2026-104</span>
            <span className="font-mono font-bold text-emerald-600 tabular-nums">Total ₹14,160.00</span>
          </div>
          <div className="grid grid-cols-4 text-[11px] gap-2 font-mono tabular-nums">
            <span className="col-span-2 font-sans font-semibold">Web Development Retainer (HSN 9983)</span>
            <span className="text-right">₹12,000</span>
            <span className="text-right text-emerald-600">+18% GST</span>
          </div>
        </div>
      );

    case 'rent-receipt':
      return (
        <div className={`rounded-xl border p-3.5 space-y-1.5 ${cardBg}`}>
          <div className="flex items-center justify-between text-xs border-b border-slate-200/70 pb-1.5">
            <span className="font-extrabold">HRA RENT RECEIPT · Q4 2026</span>
            <span className="font-mono font-bold text-indigo-600 tabular-nums">₹18,000 / mo</span>
          </div>
          <p className={`text-[11px] ${mutedText}`}>
            Paid via UPI to Landlord (PAN: ABCDE1234F) · Revenue Stamp Verified · Instant A4 PDF
          </p>
        </div>
      );

    case 'subtitle-srt':
      return (
        <div className={`rounded-xl border p-3.5 font-mono text-[11px] space-y-1.5 ${cardBg}`}>
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-1">
            <span className="font-sans font-extrabold text-xs">Timed .SRT + Burned Caption Preview</span>
            <span className="text-indigo-500 tabular-nums">24 FPS · UTF-8</span>
          </div>
          <p className={mutedText}>
            1 · <span className="tabular-nums">00:00:01,200 --&gt; 00:00:04,500</span> — “Welcome back to a faster workflow.”
          </p>
          <p className={mutedText}>
            2 · <span className="tabular-nums">00:00:04,700 --&gt; 00:00:08,100</span> — “मराठी आणि हिंदी सबटायटल्स एका क्लिकवर.”
          </p>
        </div>
      );

    default: {
      const genericDetails: Record<
        Exclude<
          DocumentPreviewVariant,
          'biodata' | 'ats-tailor' | 'video-summary' | 'resume' | 'gst-invoice' | 'rent-receipt' | 'subtitle-srt'
        >,
        { title: string; metric: string; body: string }
      > = {
        'visiting-card': {
          title: 'Clickable Business Card Preview',
          metric: '1004×650 PNG + PDF',
          body: 'Studio Apex · Tap-to-Call, WhatsApp Deep Link, Auto vCard QR & Optional UPI Payment QR',
        },
        'invitation-card': {
          title: 'Royal Invitation Poster Sheet',
          metric: '1080×1920 HD · A4 PDF',
          body: 'Shahi Mandap Frame · Couple / Family Details, Venue Map Time & WhatsApp Ready Export',
        },
        'gst-emi': {
          title: 'Loan Amortization & GST Split',
          metric: '₹21,936 / mo EMI · 8.5%',
          body: 'Principal: ₹10,00,000 · Total Interest: ₹1,15,440 · Full Year-by-Year Schedule Table',
        },
        'age-calc': {
          title: 'Exact Chronological Breakdown',
          metric: '27 Yrs · 4 Mos · 12 Days',
          body: '9,995 Total Days Lived · Next Birthday in 248 Days (Tuesday) · Printable Birth Summary',
        },
        'qr-card': {
          title: 'High-Contrast Scannable QR Frame',
          metric: '1024×1024 PNG · 30% ECC',
          body: 'Custom Brand Color, Centered Badge Icon, Instant URL / UPI / WiFi Camera Scan Verified',
        },
        'word-typing': {
          title: 'Live Typing & Devanagari Transliteration',
          metric: '142 Words · 1 min Read',
          body: 'Type "majhe gaav" -> "माझे गाव" automatically · Copy Clean Text or Export .TXT',
        },
        'pdf-merge': {
          title: 'Multi-PDF Combined Output Sheet',
          metric: '4 Files -> 1 Clean PDF',
          body: 'Page Order Re-arranged · Zero Quality Loss · Instant Client-Side Assembly',
        },
        'pdf-compress': {
          title: 'Portal-Ready PDF Weight Reduction',
          metric: '4.8 MB -> 185 KB Crisp',
          body: '96% Smaller · Meets Strict 200 KB Govt/Exam Upload Limits with Readable Text',
        },
        'id-card-a4': {
          title: 'Duplex CR80 ID Sheet on A4 Page',
          metric: '85.6×54mm Front + Back',
          body: 'Precision Crop Marks · Auto Bleed Spacing · Ready for Color Printer & Lamination',
        },
        'pdf-scanner': {
          title: 'Shadow-Removed White Document Scan',
          metric: 'Contrast +85% · A4 JPG/PDF',
          body: 'Transforms dim phone desk snapshots into crisp black-on-white printable sheets',
        },
      };
      const item = genericDetails[variant];
      return (
        <div className={`rounded-xl border p-3.5 space-y-1.5 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-1.5 text-xs">
            <span className="font-extrabold">{item.title}</span>
            <span className="font-mono font-bold text-indigo-600 tabular-nums">{item.metric}</span>
          </div>
          <p className={`text-xs leading-relaxed ${mutedText}`}>{item.body}</p>
        </div>
      );
    }
  }
};

const InteractiveStoryboardVisual: React.FC<{
  spec: SamplePreviewSpec;
  uiLang: UiLang;
  darkSurface: boolean;
}> = ({ spec, uiLang, darkSurface }) => {
  const beats = spec.beats || [];
  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const strings = getSampleUiStrings(uiLang);
  const activeBeat = beats[activeBeatIdx] || beats[0];

  const isVertical =
    spec.mediaVariant === 'video-studio' ||
    spec.mediaVariant === 'faceless-reel' ||
    spec.mediaVariant === 'social-ad' ||
    spec.mediaVariant === 'shorts-clip' ||
    spec.mediaVariant === 'viral-extractor';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
      {/* Mini Visual Output Frame */}
      <div
        className={`sm:col-span-5 rounded-xl border overflow-hidden p-3 flex flex-col justify-between min-h-[126px] ${
          darkSurface
            ? 'bg-slate-900 border-slate-700 text-white'
            : 'bg-slate-900 border-slate-800 text-white'
        }`}
        style={{
          backgroundImage: `radial-gradient(circle at 80% 20%, ${activeBeat?.accentHex || '#4F46E5'}55, transparent 65%)`,
        }}
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 tabular-nums">
          <span>{isVertical ? '9:16 VERTICAL' : '16:9 WIDESCREEN'}</span>
          <span>{activeBeat?.timecode || '00:00'}</span>
        </div>
        <div className="my-2 text-center space-y-1">
          <div
            className="inline-block px-2.5 py-1 rounded-md text-xs font-extrabold tracking-tight text-white shadow-xs"
            style={{ backgroundColor: activeBeat?.accentHex || '#4F46E5' }}
          >
            {activeBeat?.caption || 'Scene Output Frame'}
          </div>
          <p className="text-[11px] text-slate-300">{activeBeat?.label}</p>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${((activeBeatIdx + 1) / Math.max(1, beats.length)) * 100}%`,
              backgroundColor: activeBeat?.accentHex || '#6366F1',
            }}
          />
        </div>
      </div>

      {/* Interactive Timeline Scrubber */}
      <div className="sm:col-span-7 space-y-2">
        <div
          className={`text-[11px] font-bold ${
            darkSurface ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {strings.timelinePreviewLabel}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {beats.map((beat, idx) => {
            const selected = idx === activeBeatIdx;
            return (
              <button
                key={`${beat.timecode}-${beat.label}`}
                type="button"
                onClick={() => setActiveBeatIdx(idx)}
                className={`min-h-[44px] w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  selected
                    ? darkSurface
                      ? 'bg-violet-950/70 border-violet-400 text-white'
                      : 'bg-indigo-50 dark:bg-violet-950/70 border-indigo-400 dark:border-violet-400 text-indigo-950 dark:text-white'
                    : darkSurface
                    ? 'bg-[#0B0F19]/80 border-white/10 text-slate-300 hover:border-violet-500/40'
                    : 'bg-slate-50 dark:bg-[#0B0F19]/75 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-violet-500/40'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: beat.accentHex }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold truncate">{beat.label}</span>
                  <span
                    className={`text-[11px] truncate hidden sm:inline ${
                      darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    · {beat.caption}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold tabular-nums shrink-0 opacity-80">
                  {beat.timecode}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const WAVE_BARS = [
  24, 42, 65, 38, 78, 92, 54, 84, 48, 70, 96, 62, 40, 74, 88, 52, 68, 90, 44, 60, 80, 36, 56, 30,
];

const AudioWaveformPlayerVisual: React.FC<{
  spec: SamplePreviewSpec;
  uiLang: UiLang;
  darkSurface: boolean;
}> = ({ spec, uiLang, darkSurface }) => {
  const strings = getSampleUiStrings(uiLang);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBar, setActiveBar] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopSynth = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setIsPlaying(false);
    setActiveBar(0);
  };

  useEffect(() => {
    return () => stopSynth();
  }, []);

  const togglePlay = () => {
    if (isPlaying) {
      stopSynth();
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    setIsPlaying(true);

    const scale =
      spec.audioVariant === 'music-score'
        ? [261.63, 329.63, 392.0, 493.88, 349.23, 440.0, 523.25, 392.0]
        : [220.0, 246.94, 293.66, 246.94, 329.63, 293.66, 261.63, 220.0];

    let step = 0;
    const playStep = () => {
      if (ctx.state === 'closed') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = spec.audioVariant === 'music-score' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(scale[step % scale.length], now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);

      setActiveBar((step * 3) % WAVE_BARS.length);
      step += 1;
      if (step >= 16) {
        stopSynth();
      }
    };

    playStep();
    timerRef.current = window.setInterval(playStep, 340);
  };

  return (
    <div
      className={`rounded-xl border p-3.5 space-y-3 ${
        darkSurface
          ? 'bg-[#0B0F19]/90 border-white/10 text-white'
          : 'bg-slate-50 dark:bg-[#0B0F19]/80 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? strings.pauseSampleAudio : strings.playSampleAudio}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-white inline-flex items-center justify-center shrink-0 transition-all cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
            )}
          </button>
          <div className="min-w-0">
            <p className="text-xs font-extrabold truncate">{spec.audioTitle}</p>
            <p
              className={`text-[11px] font-mono tabular-nums ${
                darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {spec.audioMeta}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
            darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
          <span className="font-mono tabular-nums">00:05 Synth Demo</span>
        </span>
      </div>

      {/* Waveform Bars */}
      <div className="flex items-end gap-1 h-11 px-1" aria-hidden="true">
        {WAVE_BARS.map((heightPct, i) => {
          const highlighted = isPlaying && i <= activeBar;
          return (
            <div
              key={i}
              className={`flex-1 rounded-xs transition-colors duration-150 ${
                highlighted
                  ? 'bg-gradient-to-t from-violet-500 to-cyan-400'
                  : darkSurface
                  ? 'bg-slate-700'
                  : 'bg-indigo-200 dark:bg-slate-700'
              }`}
              style={{ height: `${heightPct}%` }}
            />
          );
        })}
      </div>
    </div>
  );
};

export const SampleResultPreview: React.FC<SampleResultPreviewProps> = ({
  route,
  uiLang,
  darkSurface = false,
  onTrySample,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [justLoadedSample, setJustLoadedSample] = useState(false);

  const spec = getSamplePreviewSpec(route, uiLang);
  const strings = getSampleUiStrings(uiLang);

  const handleTrySampleClick = () => {
    if (onTrySample) {
      onTrySample();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      dispatchToolSample(route);
    }
    setJustLoadedSample(true);
    window.setTimeout(() => setJustLoadedSample(false), 3500);
  };

  return (
    <section
      aria-label={strings.seeSampleTitle}
      className={`w-full max-w-full box-border rounded-2xl border overflow-hidden transition-colors ${
        darkSurface
          ? 'bg-[#151B2E]/95 border-white/10 text-slate-100'
          : 'bg-white dark:bg-[#151B2E]/90 border-indigo-200/80 dark:border-white/10 text-slate-900 dark:text-slate-100 shadow-[0_6px_20px_rgba(30,64,175,0.05)]'
      }`}
    >
      {/* Header & Collapsible Toggle */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${
          isExpanded
            ? darkSurface
              ? 'border-b border-white/10'
              : 'border-b border-slate-200/80 dark:border-white/10'
            : ''
        }`}
      >
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((prev) => !prev)}
          className="min-h-[44px] flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg"
        >
          <Eye
            className={`w-4 h-4 shrink-0 ${
              darkSurface ? 'text-cyan-400' : 'text-indigo-600 dark:text-cyan-400'
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h2 className="text-xs sm:text-sm font-extrabold truncate">
                {strings.seeSampleTitle}
              </h2>
              <span
                className={`text-[11px] font-medium ${
                  darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                · {strings.exampleOutputBadge}
              </span>
            </div>
            <p
              className={`text-[11px] sm:text-xs truncate ${
                darkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {spec.outputSummary}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 px-2.5 py-1.5 rounded-lg ${
              darkSurface
                ? 'bg-white/10 text-slate-200'
                : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            <span className="hidden sm:inline">
              {isExpanded ? strings.hideLabel : strings.showLabel}
            </span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {/* Compact Quick CTA when collapsed on mobile */}
        {!isExpanded && (
          <button
            type="button"
            onClick={handleTrySampleClick}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{strings.tryWithSampleBtn}</span>
          </button>
        )}
      </div>

      {/* Expandable Category Preview Body */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-4">
          {spec.category === 'image-compare' && spec.imageVariant && (
            <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
              {/* Before Card */}
              <div
                className={`sm:col-span-5 rounded-xl border p-3 space-y-2 ${
                  darkSurface
                    ? 'bg-[#0B0F19]/80 border-white/10'
                    : 'bg-slate-50 dark:bg-[#0B0F19]/80 border-slate-200 dark:border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-500 dark:text-slate-400">
                    {strings.beforeLabel}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      darkSurface ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {spec.beforeMeta}
                  </span>
                </div>
                <ImageCompareVisual variant={spec.imageVariant} side="before" />
              </div>

              {/* Arrow Separator */}
              <div className="sm:col-span-1 flex items-center justify-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    darkSurface
                      ? 'bg-white/10 text-cyan-300'
                      : 'bg-indigo-50 dark:bg-white/10 text-indigo-600 dark:text-cyan-300'
                  }`}
                >
                  <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" aria-hidden="true" />
                </div>
              </div>

              {/* After Card */}
              <div
                className={`sm:col-span-5 rounded-xl border p-3 space-y-2 ${
                  darkSurface
                    ? 'bg-emerald-950/30 border-emerald-500/35'
                    : 'bg-emerald-50/40 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-500/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    {strings.afterLabel}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                    {spec.afterMeta}
                  </span>
                </div>
                <ImageCompareVisual variant={spec.imageVariant} side="after" />
              </div>
            </div>
          )}

          {spec.category === 'document-preview' && spec.documentVariant && (
            <DocumentPreviewVisual
              variant={spec.documentVariant}
              uiLang={uiLang}
              darkSurface={darkSurface}
            />
          )}

          {spec.category === 'media-storyboard' && (
            <InteractiveStoryboardVisual
              spec={spec}
              uiLang={uiLang}
              darkSurface={darkSurface}
            />
          )}

          {spec.category === 'audio-waveform' && (
            <AudioWaveformPlayerVisual
              spec={spec}
              uiLang={uiLang}
              darkSurface={darkSurface}
            />
          )}

          {/* Footer Action Row */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 pt-3 border-t ${
              darkSurface ? 'border-white/10' : 'border-slate-200/80 dark:border-white/10'
            }`}
          >
            <p
              className={`text-xs ${
                darkSurface ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {spec.trySampleHint}
            </p>
            <div className="flex items-center gap-2.5">
              {justLoadedSample && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{strings.sampleLoadedToast}</span>
                </span>
              )}
              <button
                type="button"
                onClick={handleTrySampleClick}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shadow-xs"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{strings.tryWithSampleBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
