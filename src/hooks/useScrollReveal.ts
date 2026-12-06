import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export type RevealVariant = 'fadeUp' | 'fadeIn' | 'fadeLeft' | 'fadeRight' | 'scaleIn';

interface UseScrollRevealOptions {
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  stagger?: number;
  threshold?: number; // 0-1, default 0.12
  once?: boolean;
}

/**
 * Lightweight scroll-reveal hook using native IntersectionObserver + GPU-only GSAP transforms.
 * Avoids ScrollTrigger layout recalculation overhead for silky-smooth scrolling.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseScrollRevealOptions = {}
) {
  const {
    variant = 'fadeUp',
    delay = 0,
    duration = 0.5,
    stagger = 0,
    threshold = 0.08,
    once = true,
  } = options;

  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') return;

    const targets = stagger > 0 ? (Array.from(el.children) as HTMLElement[]) : [el];
    if (targets.length === 0) return;

    const fromVars: gsap.TweenVars = { opacity: 0 };
    const toVars: gsap.TweenVars = {
      opacity: 1,
      duration: Math.min(duration, 0.55),
      delay,
      ease: 'power2.out',
      stagger: stagger ? Math.min(stagger, 0.08) : 0,
      clearProps: 'transform,opacity',
    };

    switch (variant) {
      case 'fadeUp':
        fromVars.y = 18;
        toVars.y = 0;
        break;
      case 'fadeLeft':
        fromVars.x = -20;
        toVars.x = 0;
        break;
      case 'fadeRight':
        fromVars.x = 20;
        toVars.x = 0;
        break;
      case 'scaleIn':
        fromVars.scale = 0.96;
        toVars.scale = 1;
        break;
      case 'fadeIn':
      default:
        break;
    }

    // Set initial hidden state cleanly
    gsap.set(targets, fromVars);

    let hasAnimated = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && (!hasAnimated || !once)) {
            hasAnimated = true;
            gsap.to(targets, toVars);
            if (once) observer.unobserve(el);
          }
        }
      },
      { threshold: Math.min(threshold, 0.12), rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(targets);
    };
  }, [variant, delay, duration, stagger, threshold, once]);

  return ref;
}
