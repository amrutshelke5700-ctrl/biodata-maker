import React from 'react';
import { Calculator, Image as ImageIcon, QrCode } from 'lucide-react';

export const HeroCubeVisual: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="relative w-full h-[160px] sm:h-[235px] lg:h-[275px] mx-auto flex items-center justify-center select-none"
    >
      {/* Ambient Radial Glow */}
      <div className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full bg-gradient-to-tr from-cyan-400/35 via-blue-500/35 to-fuchsia-500/40 blur-2xl" />

      {/* Concentric Neon Orbital Rings Beneath Logo */}
      <svg
        viewBox="0 0 240 100"
        className="absolute bottom-1 sm:bottom-3 w-[155px] sm:w-[220px] lg:w-[250px] h-auto pointer-events-none"
        fill="none"
      >
        <defs>
          <linearGradient id="orbitRing1" x1="20" y1="50" x2="220" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <ellipse
          cx="120"
          cy="56"
          rx="102"
          ry="28"
          stroke="url(#orbitRing1)"
          strokeWidth="2.2"
          strokeOpacity="0.8"
        />
        <ellipse
          cx="120"
          cy="54"
          rx="78"
          ry="20"
          stroke="#60A5FA"
          strokeWidth="1.6"
          strokeOpacity="0.65"
        />
        <ellipse
          cx="120"
          cy="52"
          rx="54"
          ry="13"
          fill="#6366F1"
          fillOpacity="0.28"
        />
      </svg>

      {/* Center Official SadhanBox Logo */}
      <div className="relative z-10 -mt-2 sm:-mt-3 flex items-center justify-center">
        <img
          src="/sadhanbox-logo.svg"
          alt=""
          width={128}
          height={128}
          className="w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl sm:rounded-3xl drop-shadow-[0_14px_28px_rgba(37,99,235,0.65)] ring-2 ring-cyan-300/60"
        />
      </div>

      {/* Floating Tilted App Tiles Around Logo: PDF, Image, Text, Calculator, QR */}
      <div className="absolute top-3 left-1 sm:left-4 z-20 -rotate-12 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 p-1.5 sm:p-2 shadow-lg border border-white/40 flex flex-col items-center justify-center w-8 h-8 sm:w-11 sm:h-11">
        <span className="text-[8px] sm:text-[10px] font-black text-white tracking-tight leading-none">
          PDF
        </span>
      </div>

      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 -rotate-6 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 p-1.5 sm:p-2 shadow-lg border border-white/40 flex items-center justify-center w-8 h-8 sm:w-11 sm:h-11">
        <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>

      <div className="absolute top-3 right-1 sm:right-4 z-20 rotate-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-1.5 sm:p-2 shadow-lg border border-white/40 flex items-center justify-center w-8 h-8 sm:w-11 sm:h-11">
        <span className="text-xs sm:text-base font-black text-white leading-none">T</span>
      </div>

      <div className="absolute bottom-7 left-0 sm:left-3 z-20 -rotate-12 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 p-1.5 sm:p-2 shadow-lg border border-white/40 flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10">
        <QrCode className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>

      <div className="absolute bottom-7 right-0 sm:right-3 z-20 rotate-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 p-1.5 sm:p-2 shadow-lg border border-white/40 flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10">
        <Calculator className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>
    </div>
  );
};
