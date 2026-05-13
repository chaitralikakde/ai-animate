'use client';

import { useEffect, useRef, ReactNode } from 'react';

/**
 * ScrollRevealCard
 *
 * Wraps a single showcase grid cell.
 * - Starts dead: blurred, grayscale, dim, shifted down slightly.
 * - As the element enters the viewport while scrolling DOWN → comes alive.
 * - As the element leaves the viewport while scrolling UP → dies again.
 *
 * The alive/dead state is driven entirely by how much of the element
 * is currently visible — no one-way locks. Scroll back up and it un-renders.
 */
export function ScrollRevealCard({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const aliveRef = useRef(-1); // -1 = unset, 0–1 = current alive value

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Initial dead state — no transition so it's instant on mount
    el.style.transition = 'none';
    el.style.filter = 'blur(8px) grayscale(1) brightness(0.4)';
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.willChange = 'filter, opacity, transform';

    // Force a frame before enabling transitions
    requestAnimationFrame(() => {
      if (!el) return;
      el.style.transition =
        'filter 0.55s cubic-bezier(0.16,1,0.3,1), opacity 0.45s ease-out, transform 0.55s cubic-bezier(0.16,1,0.3,1)';
    });

    function apply(alive: number) {
      if (!el) return;
      // Round to 3dp to avoid thrashing
      const a = Math.round(alive * 1000) / 1000;
      if (Math.abs(a - aliveRef.current) < 0.005) return;
      aliveRef.current = a;

      const dead = 1 - a;
      const blur = dead * 8;
      const grayscale = dead;
      const brightness = 0.4 + a * 0.6;
      const opacity = 0.15 + a * 0.85;
      const ty = dead * 24;

      el.style.filter = `blur(${blur.toFixed(2)}px) grayscale(${grayscale.toFixed(2)}) brightness(${brightness.toFixed(2)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translateY(${ty.toFixed(1)}px)`;
    }

    function compute() {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // How much of the element is visible (0 = none, 1 = fully visible)
      const visibleTop = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
      const visibleRatio = visibleTop / rect.height;

      // alive ramps from 0 → 1 as visible ratio goes from 0 → 0.35
      // This means: as soon as 35% of the card is visible → fully alive
      const alive = Math.min(1, visibleRatio / 0.35);
      apply(alive);
    }

    function onScroll() {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        compute();
      });
    }

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', compute, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', compute);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
