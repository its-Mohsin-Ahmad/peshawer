import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Home, MapPin } from 'lucide-react';

interface IslamabadComingSoonProps {
  onNotifyClick?: () => void;
}

export const IslamabadComingSoon: React.FC<IslamabadComingSoonProps> = ({
  onNotifyClick,
}) => {
  return (
    <section
      className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden flex flex-col items-center justify-center px-4 pb-16 pt-32 sm:pt-36 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 24%, #3B5F39 0%, #2B492A 40%, #1C351E 75%, #122615 100%)',
      }}
    >
      {/* Inline keyframes for smooth physics-like pendulum swing & warm glow */}
      <style>{`
        @keyframes pendulumSwing {
          0%, 100% { transform: rotate(-11deg); }
          50% { transform: rotate(11deg); }
        }
        @keyframes bulbPulse {
          0%, 100% { opacity: 0.85; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.06); }
        }
        .animate-pendulum {
          transform-origin: top center;
          animation: pendulumSwing 3.4s ease-in-out infinite;
          will-change: transform;
        }
        .animate-bulb-glow {
          animation: bulbPulse 3.4s ease-in-out infinite;
        }
      `}</style>

      {/* Hanging Swinging Light Bulb (Pendulum) from top center */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <div className="animate-pendulum flex flex-col items-center">
          {/* Black Cord */}
          <div className="w-[4px] h-28 sm:h-36 bg-gradient-to-b from-[#0A0A0A] to-[#1A1A1A] shadow-md" />

          {/* Black Bulb Socket */}
          <div className="w-7 h-3 bg-[#151515] rounded-t-sm border-b border-black/80" />
          <div className="w-9 h-7 bg-gradient-to-b from-[#262626] to-[#0D0D0D] rounded-t-md shadow-lg flex flex-col justify-evenly items-center px-1">
            <div className="w-full h-[1px] bg-white/15" />
            <div className="w-full h-[1px] bg-white/10" />
          </div>

          {/* Glowing Light Bulb + Soft Radial Halo + Light Cone */}
          <div className="relative flex flex-col items-center -mt-1">
            {/* Wide soft light cone illuminating Coming Soon */}
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 w-[320px] sm:w-[460px] h-[340px] sm:h-[420px] pointer-events-none opacity-45"
              style={{
                background:
                  'conic-gradient(from 160deg at 50% 0%, transparent 0deg, rgba(255,255,240,0.22) 20deg, rgba(255,255,255,0.06) 40deg, transparent 45deg)',
                filter: 'blur(22px)',
              }}
            />

            {/* Outer warm white halo */}
            <div
              className="animate-bulb-glow absolute -inset-7 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(255,250,220,0.45) 38%, rgba(255,255,255,0) 72%)',
                filter: 'blur(8px)',
              }}
            />

            {/* Bulb Neck + Glass Globe */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-7 h-3 bg-white/95 rounded-t-sm" />
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 -mt-1 rounded-full bg-white"
                style={{
                  boxShadow:
                    '0 0 28px 10px rgba(255, 255, 255, 0.9), 0 0 70px 24px rgba(255, 250, 225, 0.45)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 text-center max-w-2xl mx-auto mt-36 sm:mt-44">
        {/* Islamabad Location Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/25 border border-[#FFC83D]/40 text-[#FFC83D] text-xs font-bold uppercase tracking-[0.2em] mb-6 backdrop-blur-sm">
          <MapPin className="w-3.5 h-3.5" />
          <span>Islamabad • New Launch</span>
        </div>

        {/* Bold Stacked COMING SOON */}
        <h1
          className="font-heading font-black uppercase text-white tracking-tight leading-[0.86]"
          style={{
            fontSize: 'clamp(3.25rem, 10vw, 6.5rem)',
            textShadow: '0 8px 22px rgba(0, 0, 0, 0.42)',
          }}
        >
          <span className="block">COMING</span>
          <span className="block">SOON</span>
        </h1>

        {/* Spaced Subtitle */}
        <p
          className="mt-5 text-white/95 font-heading font-medium uppercase text-sm sm:text-lg tracking-[0.42em]"
          style={{ textShadow: '0 2px 10px rgba(0,0,0,0.35)' }}
        >
          STAY TUNED
        </p>

        <p className="mt-5 text-xs sm:text-sm text-[#E8F3EC]/80 max-w-md mx-auto leading-relaxed">
          PESHAWER REAL ESTATE is expanding to <strong className="text-white">Islamabad</strong>.
          Verified residential &amp; commercial investment opportunities will be unveiled soon.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onNotifyClick && (
            <button
              type="button"
              onClick={onNotifyClick}
              className="px-6 py-3 rounded-full bg-[#FFC83D] hover:bg-[#E6AA27] text-[#002D1C] font-heading font-black text-xs uppercase tracking-wider shadow-lg transition-transform hover:scale-105 flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              <span>Notify Me on Launch</span>
            </button>
          )}
          <Link
            to="/"
            className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/25 font-heading font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-2 backdrop-blur-sm"
          >
            <Home className="w-4 h-4 text-[#FFC83D]" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
