import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  FileCheck2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { AppRoute } from '../utils/routes';

interface HeroCubeVisualProps {
  onNavigate?: (route: AppRoute) => void;
}

type StudioTabKey = 'video' | 'photo' | 'docs';

interface StudioPreviewMode {
  key: StudioTabKey;
  tabLabel: string;
  title: string;
  badge: string;
  route: AppRoute;
  ctaLabel: string;
}

const STUDIO_MODES: StudioPreviewMode[] = [
  {
    key: 'video',
    tabLabel: 'AI Video',
    title: '9:16 Reel & Scene Studio',
    badge: '2 Free Demo Credits',
    route: '/ai-video-studio',
    ctaLabel: 'Open Video Studio',
  },
  {
    key: 'photo',
    tabLabel: 'Photo AI',
    title: 'HD Cutout & Studio Headshot',
    badge: '100% Browser Private',
    route: '/background-remover',
    ctaLabel: 'Open Photo AI',
  },
  {
    key: 'docs',
    tabLabel: 'ATS & PDF',
    title: 'ATS Resume & A4 Biodata',
    badge: 'Zero Watermark PDF',
    route: '/ai-ats-resume-tailor',
    ctaLabel: 'Open ATS Studio',
  },
];

const WAVE_BARS = [38, 62, 48, 86, 68, 94, 56, 78, 44, 88, 60, 74, 50, 82, 42];

export const HeroCubeVisual: React.FC<HeroCubeVisualProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<StudioTabKey>('video');
  const activeMode = STUDIO_MODES.find((m) => m.key === activeTab) || STUDIO_MODES[0];

  const handleOpenMode = () => {
    if (onNavigate) {
      onNavigate(activeMode.route);
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto lg:max-w-none select-none">
      {/* Subtle Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none -inset-4 absolute rounded-3xl bg-gradient-to-tr from-violet-600/25 via-indigo-500/15 to-cyan-500/25 blur-2xl"
      />

      {/* Interactive Dark Glass Studio Preview Card */}
      <div className="relative z-10 rounded-2xl bg-[#0F1629]/90 backdrop-blur-xl border border-white/15 shadow-[0_24px_60px_rgba(9,13,22,0.7)] overflow-hidden">
        {/* Top Studio Window Bar + Mode Switcher */}
        <div className="px-3.5 py-2.5 border-b border-white/10 bg-[#0B0F19]/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>

          <div
            role="tablist"
            aria-label="Preview SadhanBox AI Studio capabilities"
            className="flex items-center gap-1 rounded-xl bg-white/5 p-1 border border-white/10"
          >
            {STUDIO_MODES.map((mode) => {
              const selected = mode.key === activeTab;
              return (
                <button
                  key={mode.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(mode.key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {mode.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Canvas Area */}
        <div className="p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/25 to-cyan-500/25 border border-cyan-400/30 flex items-center justify-center shrink-0">
                {activeTab === 'video' ? (
                  <Clapperboard className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                ) : activeTab === 'photo' ? (
                  <Wand2 className="w-3.5 h-3.5 text-violet-300" aria-hidden="true" />
                ) : (
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                )}
              </div>
              <span className="text-xs font-extrabold text-white truncate">{activeMode.title}</span>
            </div>

            <span className="text-[10px] font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-400/25 px-2 py-0.5 rounded-md shrink-0 whitespace-nowrap">
              {activeMode.badge}
            </span>
          </div>

          {activeTab === 'video' && (
            <div className="rounded-xl bg-[#090D16] border border-white/10 p-3 space-y-2.5">
              <div className="grid grid-cols-12 gap-2.5 items-center">
                <div className="col-span-5 rounded-lg bg-gradient-to-br from-violet-600/35 via-indigo-900/60 to-cyan-600/30 border border-white/15 p-2.5 flex flex-col justify-between h-24">
                  <div className="flex items-center justify-between text-[9px] font-mono text-cyan-200 tabular-nums">
                    <span>9:16 REEL</span>
                    <span>1080p</span>
                  </div>
                  <div className="text-center">
                    <span className="inline-block px-2 py-0.5 rounded bg-violet-600/90 text-[10px] font-extrabold text-white">
                      Scene 02 · Hook
                    </span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-2/3 bg-gradient-to-r from-violet-500 to-cyan-400 rounded-full" />
                  </div>
                </div>

                <div className="col-span-7 space-y-2">
                  <div className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5 flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-slate-200 truncate">AI Script &amp; Captions</span>
                    <span className="font-mono text-emerald-400 font-bold shrink-0">SYNCED</span>
                  </div>
                  <div className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 space-y-1">
                    <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono">
                      <span>VOICEOVER + MUSIC</span>
                      <span>00:18</span>
                    </div>
                    <div className="flex items-end gap-1 h-5" aria-hidden="true">
                      {WAVE_BARS.map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-xs ${
                            i < 9 ? 'bg-gradient-to-t from-violet-500 to-cyan-400' : 'bg-white/15'
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'photo' && (
            <div className="rounded-xl bg-[#090D16] border border-white/10 p-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-white/10 bg-slate-800/70 p-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-400">
                    <span>ORIGINAL</span>
                    <span>1.8 MB</span>
                  </div>
                  <svg viewBox="0 0 140 68" className="w-full h-16 rounded" aria-hidden="true">
                    <rect width="140" height="68" rx="6" fill="#334155" />
                    <rect x="10" y="10" width="22" height="36" rx="3" fill="#475569" />
                    <rect x="106" y="12" width="24" height="32" rx="3" fill="#475569" />
                    <circle cx="70" cy="24" r="11" fill="#E2A378" />
                    <path d="M44 68 Q52 40 70 40 Q88 40 96 68 Z" fill="#1E293B" />
                  </svg>
                </div>

                <div className="rounded-lg border border-cyan-400/35 bg-cyan-950/20 p-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-cyan-300 font-bold">
                    <span>STUDIO AI</span>
                    <span>ALPHA PNG</span>
                  </div>
                  <svg viewBox="0 0 140 68" className="w-full h-16 rounded" aria-hidden="true">
                    <defs>
                      <linearGradient id="heroStudioCut" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#1E1B4B" />
                        <stop offset="100%" stopColor="#0891B2" />
                      </linearGradient>
                    </defs>
                    <rect width="140" height="68" rx="6" fill="url(#heroStudioCut)" />
                    <circle cx="70" cy="24" r="11" fill="#E2A378" />
                    <path d="M44 68 Q52 40 70 40 Q88 40 96 68 Z" fill="#0F172A" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="rounded-xl bg-[#090D16] border border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-white">ATS Resume &amp; A4 Biodata</span>
                <span className="font-mono font-bold text-emerald-400 tabular-nums">94% ATS Match</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="rounded-lg bg-white/5 border border-white/10 p-2 space-y-1">
                  <div className="flex items-center gap-1 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>Keywords Verified</span>
                  </div>
                  <p className="text-slate-400 leading-snug">Clean Letter &amp; A4 print-ready export.</p>
                </div>
                <div className="rounded-lg bg-white/5 border border-white/10 p-2 space-y-1">
                  <div className="flex items-center gap-1 text-cyan-300 font-bold">
                    <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>110+ Templates</span>
                  </div>
                  <p className="text-slate-400 leading-snug">Zero sign-up, instant local PDF.</p>
                </div>
              </div>
            </div>
          )}

          {/* Footer CTA inside studio visual */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-medium text-slate-400 truncate">
              Instant local &amp; AI studio output
            </span>
            <button
              type="button"
              onClick={handleOpenMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-gradient-to-r hover:from-violet-600 hover:to-cyan-500 border border-white/15 hover:border-transparent text-[11px] font-bold text-white transition-all cursor-pointer shrink-0"
            >
              <span>{activeMode.ctaLabel}</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
