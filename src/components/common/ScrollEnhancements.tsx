import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export const ScrollEnhancements: React.FC = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressCircleRef = useRef<SVGCircleElement | null>(null);

  const radius = 18;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    let ticking = false;
    let lastVisible = false;

    const updateScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      const progress = totalHeight > 0 ? Math.min(1, Math.max(0, currentScroll / totalHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progressCircleRef.current) {
        progressCircleRef.current.style.strokeDashoffset = `${circumference * (1 - progress)}`;
      }

      const shouldShow = currentScroll > 320;
      if (shouldShow !== lastVisible) {
        lastVisible = shouldShow;
        setShowScrollTop(shouldShow);
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [circumference]);

  const handleScrollToTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (target: number, opts?: { duration?: number }) => void } }).__lenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* 1. Scroll Progress Beam (zero-rerender ref-driven) */}
      <div
        className="fixed top-0 left-0 right-0 z-[9999999] h-[3px] pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-[#003D25] via-[#FFC83D] to-[#FFF6D6] origin-left will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* 2. Floating Emerald & Gold Scroll-to-Top Capsule */}
      <div
        className={`fixed bottom-6 right-6 z-[9999] transition-all duration-300 transform ${
          showScrollTop
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 translate-y-6 scale-90 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={handleScrollToTop}
          aria-label="Scroll smoothly to top"
          className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-[#002D1C]/90 hover:bg-[#003D25] text-[#FFC83D] hover:text-white backdrop-blur-md border border-[#FFC83D]/40 hover:border-[#FFC83D] shadow-[0_8px_25px_rgba(0,45,28,0.6)] transition-transform duration-200 hover:scale-110 active:scale-95"
        >
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 44 44">
            <circle
              cx="22"
              cy="22"
              r={radius}
              className="text-[#004B2E]/60"
              strokeWidth="2.5"
              stroke="currentColor"
              fill="transparent"
            />
            <circle
              ref={progressCircleRef}
              cx="22"
              cy="22"
              r={radius}
              stroke="url(#goldProgressGrad)"
              strokeWidth="2.5"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="goldProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E6AA27" />
                <stop offset="50%" stopColor="#FFC83D" />
                <stop offset="100%" stopColor="#FFF8DB" />
              </linearGradient>
            </defs>
          </svg>
          <ArrowUp className="w-4 h-4 relative z-10 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </>
  );
};
