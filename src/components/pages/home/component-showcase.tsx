'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { ScrollRevealCard } from './scroll-degrade';
import { gsap } from 'gsap';
import {
  motion,
  animate,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'motion/react';

// ── Inline TextType ───────────────────────────────────────────────────────────
function TextType({
  text,
  typingSpeed = 50,
  deletingSpeed = 30,
  pauseDuration = 2000,
  loop = true,
  showCursor = true,
  cursorBlinkDuration = 0.5,
  className = '',
}: {
  text: string | string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  loop?: boolean;
  showCursor?: boolean;
  cursorBlinkDuration?: number;
  className?: string;
}) {
  const textArray = Array.isArray(text) ? text : [text];
  const [displayed, setDisplayed] = useState('');
  const [charIdx, setCharIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [textIdx, setTextIdx] = useState(0);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (cursorRef.current) {
      gsap.to(cursorRef.current, {
        opacity: 0,
        duration: cursorBlinkDuration,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut',
      });
    }
  }, [cursorBlinkDuration]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const current = textArray[textIdx];

    if (isDeleting) {
      if (displayed === '') {
        setIsDeleting(false);
        if (!loop && textIdx === textArray.length - 1) return;
        setTextIdx((p) => (p + 1) % textArray.length);
        setCharIdx(0);
      } else {
        timeout = setTimeout(() => setDisplayed((p) => p.slice(0, -1)), deletingSpeed);
      }
    } else {
      if (charIdx < current.length) {
        timeout = setTimeout(() => {
          setDisplayed((p) => p + current[charIdx]);
          setCharIdx((p) => p + 1);
        }, typingSpeed);
      } else {
        if (!loop && textIdx === textArray.length - 1) return;
        timeout = setTimeout(() => setIsDeleting(true), pauseDuration);
      }
    }
    return () => clearTimeout(timeout);
  }, [charIdx, displayed, isDeleting, textIdx, textArray, typingSpeed, deletingSpeed, pauseDuration, loop]);

  return (
    <span className={`inline-block whitespace-pre-wrap ${className}`}>
      {displayed}
      {showCursor && (
        <span ref={cursorRef} className="ml-0.5 inline-block">
          |
        </span>
      )}
    </span>
  );
}

// ── Inline useElementWidth ────────────────────────────────────────────────────
function useElementWidth<T extends HTMLElement>(ref: React.RefObject<T | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    function update() {
      if (ref.current) setWidth(ref.current.offsetWidth);
    }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref]);
  return width;
}

// ── Inline TextTicker ─────────────────────────────────────────────────────────
function TextTicker({
  text,
  direction = 'left',
  velocity = 80,
  className = '',
  numCopies = 8,
}: {
  text: string;
  direction?: 'left' | 'right';
  velocity?: number;
  className?: string;
  numCopies?: number;
}) {
  const baseVelocity = direction === 'left' ? velocity : -velocity;
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], { clamp: false });
  const copyRef = useRef<HTMLSpanElement>(null);
  const copyWidth = useElementWidth(copyRef);

  function wrap(min: number, max: number, v: number) {
    const range = max - min;
    return (((v - min) % range) + range) % range + min;
  }

  const x = useTransform(baseX, (v) =>
    copyWidth === 0 ? '0px' : `${wrap(-copyWidth, 0, v)}px`
  );
  const dir = useRef(1);

  useAnimationFrame((_t, delta) => {
    let move = dir.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) dir.current = -1;
    else if (vf > 0) dir.current = 1;
    move += dir.current * move * vf;
    baseX.set(baseX.get() + move);
  });

  return (
    <div className="relative overflow-hidden">
      <motion.div className="flex whitespace-nowrap" style={{ x }}>
        {Array.from({ length: numCopies }).map((_, i) => (
          <span
            key={i}
            ref={i === 0 ? copyRef : null}
            className={`flex-shrink-0 font-bold tracking-tight ${className}`}
          >
            {text}&nbsp;
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ── Inline TargetCursor ───────────────────────────────────────────────────────
function TargetCursor({
  spinDuration = 2,
  cursorColor = '#fff',
}: {
  spinDuration?: number;
  cursorColor?: string;
}) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<NodeListOf<HTMLDivElement> | null>(null);
  const spinTl = useRef<gsap.core.Timeline | null>(null);
  const tickerFnRef = useRef<(() => void) | null>(null);
  const targetCornerPositionsRef = useRef<{ x: number; y: number }[] | null>(null);
  const activeStrengthRef = useRef({ current: 0 });
  const constants = { borderWidth: 3, cornerSize: 12 };

  useEffect(() => {
    if (!cursorRef.current) return;
    const cursor = cursorRef.current;
    cornersRef.current = cursor.querySelectorAll<HTMLDivElement>('.tc-corner');
    document.body.style.cursor = 'none';

    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });

    spinTl.current = gsap.timeline({ repeat: -1 }).to(cursor, {
      rotation: '+=360',
      duration: spinDuration,
      ease: 'none',
    });

    const tickerFn = () => {
      if (!targetCornerPositionsRef.current || !cursorRef.current || !cornersRef.current) return;
      const s = activeStrengthRef.current.current;
      if (s === 0) return;
      const cx = gsap.getProperty(cursorRef.current, 'x') as number;
      const cy = gsap.getProperty(cursorRef.current, 'y') as number;
      Array.from(cornersRef.current).forEach((corner, i) => {
        const curX = gsap.getProperty(corner, 'x') as number;
        const curY = gsap.getProperty(corner, 'y') as number;
        const tx = targetCornerPositionsRef.current![i].x - cx;
        const ty = targetCornerPositionsRef.current![i].y - cy;
        gsap.to(corner, {
          x: curX + (tx - curX) * s,
          y: curY + (ty - curY) * s,
          duration: 0.05,
          overwrite: 'auto',
        });
      });
    };
    tickerFnRef.current = tickerFn;

    const moveHandler = (e: MouseEvent) =>
      gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1, ease: 'power3.out' });
    const downHandler = () => {
      gsap.to(dotRef.current, { scale: 0.7, duration: 0.2 });
      gsap.to(cursor, { scale: 0.9, duration: 0.2 });
    };
    const upHandler = () => {
      gsap.to(dotRef.current, { scale: 1, duration: 0.2 });
      gsap.to(cursor, { scale: 1, duration: 0.2 });
    };

    let activeTarget: Element | null = null;
    let leaveCleanup: (() => void) | null = null;

    const overHandler = (e: MouseEvent) => {
      let el: Element | null = e.target as Element;
      let target: Element | null = null;
      while (el && el !== document.body) {
        if (el.matches('.cursor-target')) {
          target = el;
          break;
        }
        el = el.parentElement;
      }
      if (!target || activeTarget === target) return;
      if (activeTarget && leaveCleanup) leaveCleanup();
      activeTarget = target;

      const corners = Array.from(cornersRef.current!);
      corners.forEach((c) => gsap.killTweensOf(c));
      spinTl.current?.pause();
      gsap.set(cursor, { rotation: 0 });

      const rect = target.getBoundingClientRect();
      const { borderWidth, cornerSize } = constants;
      const cx = gsap.getProperty(cursor, 'x') as number;
      const cy = gsap.getProperty(cursor, 'y') as number;
      targetCornerPositionsRef.current = [
        { x: rect.left - borderWidth, y: rect.top - borderWidth },
        { x: rect.right + borderWidth - cornerSize, y: rect.top - borderWidth },
        { x: rect.right + borderWidth - cornerSize, y: rect.bottom + borderWidth - cornerSize },
        { x: rect.left - borderWidth, y: rect.bottom + borderWidth - cornerSize },
      ];
      gsap.ticker.add(tickerFnRef.current!);
      gsap.to(activeStrengthRef.current, { current: 1, duration: 0.2, ease: 'power2.out' });
      corners.forEach((c, i) =>
        gsap.to(c, {
          x: targetCornerPositionsRef.current![i].x - cx,
          y: targetCornerPositionsRef.current![i].y - cy,
          duration: 0.2,
          ease: 'power2.out',
        })
      );

      const leave = () => {
        gsap.ticker.remove(tickerFnRef.current!);
        targetCornerPositionsRef.current = null;
        gsap.set(activeStrengthRef.current, { current: 0, overwrite: true });
        activeTarget = null;
        const cs = cornerSize;
        const tl = gsap.timeline();
        Array.from(cornersRef.current!).forEach((c, i) => {
          const pos = [
            { x: -cs * 1.5, y: -cs * 1.5 },
            { x: cs * 0.5, y: -cs * 1.5 },
            { x: cs * 0.5, y: cs * 0.5 },
            { x: -cs * 1.5, y: cs * 0.5 },
          ][i];
          tl.to(c, { ...pos, duration: 0.3, ease: 'power3.out' }, 0);
        });
        setTimeout(() => {
          if (!activeTarget) {
            spinTl.current?.kill();
            spinTl.current = gsap.timeline({ repeat: -1 }).to(cursor, {
              rotation: '+=360',
              duration: spinDuration,
              ease: 'none',
            });
          }
        }, 50);
        target!.removeEventListener('mouseleave', leave);
        leaveCleanup = null;
      };
      leaveCleanup = leave;
      target.addEventListener('mouseleave', leave);
    };

    window.addEventListener('mousemove', moveHandler);
    window.addEventListener('mousedown', downHandler);
    window.addEventListener('mouseup', upHandler);
    window.addEventListener('mouseover', overHandler as EventListener);

    return () => {
      if (tickerFnRef.current) gsap.ticker.remove(tickerFnRef.current);
      window.removeEventListener('mousemove', moveHandler);
      window.removeEventListener('mousedown', downHandler);
      window.removeEventListener('mouseup', upHandler);
      window.removeEventListener('mouseover', overHandler as EventListener);
      spinTl.current?.kill();
      document.body.style.cursor = '';
    };
  }, [spinDuration]);

  return (
    <div
      ref={cursorRef}
      className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999]"
      style={{ willChange: 'transform' }}
    >
      <div
        ref={dotRef}
        className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full -translate-x-1/2 -translate-y-1/2"
        style={{ background: cursorColor, willChange: 'transform' }}
      />
      {[
        '-translate-x-[150%] -translate-y-[150%] border-r-0 border-b-0',
        'translate-x-1/2 -translate-y-[150%] border-l-0 border-b-0',
        'translate-x-1/2 translate-y-1/2 border-l-0 border-t-0',
        '-translate-x-[150%] translate-y-1/2 border-r-0 border-t-0',
      ].map((cls, i) => (
        <div
          key={i}
          className={`tc-corner absolute top-1/2 left-1/2 w-3 h-3 ${cls}`}
          style={{ border: `3px solid ${cursorColor}`, willChange: 'transform' }}
        />
      ))}
    </div>
  );
}

// ── Inline TargetCursorBox ────────────────────────────────────────────────────
function TargetCursorBox({
  label,
  src,
  alt = '',
  className = '',
}: {
  label?: string;
  src?: string;
  alt?: string;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const zoomIn = () => {
    if (!boxRef.current || !overlayRef.current || isZoomed) return;
    const rect = boxRef.current.getBoundingClientRect();
    gsap.set(overlayRef.current, {
      display: 'block',
      position: 'fixed',
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: 12,
      zIndex: 9998,
      opacity: 1,
    });
    gsap.to(overlayRef.current, {
      left: 0,
      top: 0,
      width: '100vw',
      height: '100vh',
      borderRadius: 0,
      duration: 0.65,
      ease: 'expo.inOut',
      onComplete: () => setIsZoomed(true),
    });
  };

  const zoomOut = () => {
    if (!boxRef.current || !overlayRef.current || !isZoomed) return;
    const rect = boxRef.current.getBoundingClientRect();
    gsap.to(overlayRef.current, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: 12,
      duration: 0.55,
      ease: 'expo.inOut',
      onComplete: () => {
        gsap.set(overlayRef.current, { display: 'none' });
        setIsZoomed(false);
      },
    });
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isZoomed) zoomOut();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isZoomed]);

  return (
    <>
      <div
        ref={boxRef}
        className={`cursor-target relative flex items-center justify-center overflow-hidden rounded-xl cursor-none select-none ${className}`}
        onClick={isZoomed ? zoomOut : zoomIn}
        style={{ minHeight: 100 }}
      >
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" draggable={false} />
        ) : (
          <span className="text-center p-4 text-sm font-semibold">{label}</span>
        )}
      </div>
      <div
        ref={overlayRef}
        style={{ display: 'none', overflow: 'hidden', cursor: 'none' }}
        onClick={zoomOut}
      >
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" draggable={false} />
        ) : (
          <div className={`w-full h-full flex items-center justify-center ${className}`}>
            <span>{label}</span>
          </div>
        )}
        <div className="absolute bottom-6 right-6 text-xs text-white/30">click or esc to close</div>
      </div>
    </>
  );
}

// ── Inline ShinyText ──────────────────────────────────────────────────────────
// Smooth approach: animate background-position via CSS custom property on the
// container element directly — zero React state updates per frame, fully GPU-driven.
function ShinyText({
  text,
  speed = 2.4,
  className = '',
  color = '#444',
  shineColor = '#ffffff',
  bulge = false,
  bulgeScale = 1.3,
  bulgeWidth = 0.16,
}: {
  text: string;
  speed?: number;
  className?: string;
  color?: string;
  shineColor?: string;
  bulge?: boolean;
  bulgeScale?: number;
  bulgeWidth?: number;
}) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [letterScales, setLetterScales] = useState<number[]>(text.split('').map(() => 1));
  const progressRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const animDuration = speed * 1000;

    function tick(time: number) {
      if (lastTimeRef.current === null) lastTimeRef.current = time;
      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;
      progressRef.current = (progressRef.current + (delta / animDuration) * 100) % 100;
      const p = progressRef.current;

      // Update background-position directly on DOM — no React re-render
      if (containerRef.current) {
        const pos = `${150 - p * 2}% center`;
        const spans = containerRef.current.querySelectorAll<HTMLSpanElement>('.shiny-letter');
        spans.forEach((el) => { el.style.backgroundPosition = pos; });

        // Bulge: scale letters near the shine peak
        if (bulge) {
          const cRect = containerRef.current.getBoundingClientRect();
          if (cRect.width > 0) {
            const shineX = cRect.width * (1 - p / 100);
            const zone = cRect.width * bulgeWidth;
            spans.forEach((el) => {
              const r = el.getBoundingClientRect();
              const center = r.left - cRect.left + r.width / 2;
              const dist = Math.abs(center - shineX);
              const scale = dist > zone ? 1 : 1 + (bulgeScale - 1) * Math.pow(1 - dist / zone, 2);
              el.style.transform = `scale(${scale})`;
            });
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [speed, bulge, bulgeScale, bulgeWidth]);

  const letters = text.split('');

  const baseLetterStyle: React.CSSProperties = {
    display: 'inline-block',
    backgroundImage: `linear-gradient(90deg, ${color} 0%, ${color} 25%, #888 38%, ${shineColor} 48%, ${shineColor} 52%, #888 62%, ${color} 75%, ${color} 100%)`,
    backgroundSize: '200% auto',
    backgroundPosition: '150% center',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
    transformOrigin: 'center bottom',
    willChange: 'transform, background-position',
  };

  return (
    <span
      ref={containerRef}
      className={`inline-flex items-baseline ${className}`}
    >
      {letters.map((letter, i) => (
        <span
          key={i}
          ref={(el) => { letterRefs.current[i] = el; }}
          className="shiny-letter"
          style={baseLetterStyle}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}

// ── Inline CinematicWord ──────────────────────────────────────────────────────
function CinematicWord({
  text,
  duration = 2,
  pauseDuration = 800,
  loop = true,
  className = '',
  wrapperClassName = '',
  wrapperStyle,
}: {
  text: string;
  duration?: number;
  pauseDuration?: number;
  loop?: boolean;
  className?: string;
  wrapperClassName?: string;
  wrapperStyle?: React.CSSProperties;
}) {
  const scale = useMotionValue(2.4);
  const opacity = useMotionValue(0);
  const blur = useMotionValue(14);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  useEffect(() => {
    mountedRef.current = true;
    const halfIn = duration * 0.4;
    const halfOut = duration * 0.4;

    async function cycle() {
      if (!mountedRef.current) return;
      // Reset
      scale.set(2.4);
      opacity.set(0);
      blur.set(14);

      // Zoom in: scale 2.4 → 1.0, blur 14 → 0 (crystal clear), fade in
      await Promise.all([
        animate(scale, 1.0, { duration: halfIn, ease: [0.16, 1, 0.3, 1] }),
        animate(blur, 0, { duration: halfIn, ease: [0.16, 1, 0.3, 1] }),
        animate(opacity, 1, { duration: halfIn * 0.6, ease: 'easeOut' }),
      ]);
      if (!mountedRef.current) return;

      // Hold — fully sharp and visible
      await new Promise((r) => setTimeout(r, pauseDuration));
      if (!mountedRef.current) return;

      // Exit: scale 1.0 → 0.88, fade out (no need to re-blur, already invisible)
      await Promise.all([
        animate(scale, 0.88, { duration: halfOut, ease: [0.7, 0, 0.84, 0] }),
        animate(opacity, 0, { duration: halfOut * 0.6, ease: 'easeIn' }),
      ]);
      if (!mountedRef.current) return;

      if (loopRef.current) {
        await new Promise((r) => setTimeout(r, 200));
        cycle();
      }
    }

    cycle();
    return () => { mountedRef.current = false; };
  }, [text, duration, pauseDuration]);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${wrapperClassName}`}
      style={wrapperStyle}
    >
      <motion.span
        className={`font-black tracking-tighter leading-none select-none ${className}`}
        style={{
          scale,
          opacity,
          filter: useTransform(blur, (b) => `blur(${b}px)`),
          display: 'block',
          willChange: 'transform, opacity, filter',
        }}
      >
        {text}
      </motion.span>
    </div>
  );
}

// ── Inline BlurText ───────────────────────────────────────────────────────────
function buildKeyframes(
  from: Record<string, string | number>,
  steps: Array<Record<string, string | number>>
): Record<string, Array<string | number>> {
  const keys = new Set<string>([...Object.keys(from), ...steps.flatMap((s) => Object.keys(s))]);
  const keyframes: Record<string, Array<string | number>> = {};
  keys.forEach((k) => {
    keyframes[k] = [from[k], ...steps.map((s) => s[k])];
  });
  return keyframes;
}

function BlurText({
  text = '',
  delay = 200,
  className = '',
  animateBy = 'words',
  direction = 'top',
  stepDuration = 0.35,
  loop = false,
  forceInView = false,
  onAnimationComplete,
}: {
  text?: string;
  delay?: number;
  className?: string;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  stepDuration?: number;
  /** Repeat the reveal animation infinitely. Default: false */
  loop?: boolean;
  /** Bypass IntersectionObserver and animate immediately. Default: false */
  forceInView?: boolean;
  onAnimationComplete?: () => void;
}) {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('');
  const [inView, setInView] = useState(forceInView);
  const [loopKey, setLoopKey] = useState(0);
  const ref = useRef<HTMLParagraphElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (forceInView) { setInView(true); return; }
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (!loop) observer.unobserve(ref.current as Element);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [forceInView, loop]);

  const fromSnapshot = useMemo(
    () =>
      direction === 'top'
        ? { filter: 'blur(10px)', opacity: 0, y: -50 }
        : { filter: 'blur(10px)', opacity: 0, y: 50 },
    [direction]
  );

  const toSnapshots = useMemo(
    () => [
      { filter: 'blur(5px)', opacity: 0.5, y: direction === 'top' ? 5 : -5 },
      { filter: 'blur(0px)', opacity: 1, y: 0 },
    ],
    [direction]
  );

  const stepCount = toSnapshots.length + 1;
  const totalDuration = stepDuration * (stepCount - 1);
  const times = Array.from({ length: stepCount }, (_, i) =>
    stepCount === 1 ? 0 : i / (stepCount - 1)
  );

  const handleLastComplete = () => {
    onAnimationComplete?.();
    if (!loop || !mountedRef.current) return;
    setTimeout(() => {
      if (!mountedRef.current) return;
      setInView(false);
      setTimeout(() => {
        if (!mountedRef.current) return;
        setLoopKey((k) => k + 1);
        setInView(true);
      }, 80);
    }, 700);
  };

  return (
    <p ref={ref} className={`flex flex-wrap ${className}`}>
      {elements.map((segment, index) => {
        const animateKeyframes = buildKeyframes(fromSnapshot, toSnapshots);
        return (
          <motion.span
            key={`${loopKey}-${index}`}
            initial={fromSnapshot}
            animate={inView ? animateKeyframes : fromSnapshot}
            transition={{ duration: totalDuration, times, delay: (index * delay) / 1000, ease: 'easeOut' }}
            onAnimationComplete={index === elements.length - 1 ? handleLastComplete : undefined}
            style={{ display: 'inline-block', willChange: 'transform, filter, opacity' }}
          >
            {segment === ' ' ? ' ' : segment}
            {animateBy === 'words' && index < elements.length - 1 && ' '}
          </motion.span>
        );
      })}
    </p>
  );
}

// ── Inline ScrollStack ────────────────────────────────────────────────────────
// True card stack: all cards overlap at the same position.
// The "top" card is always index=total-1. As progress advances,
// each card gets revealed on top while the ones below scale down.
// Auto-plays on a RAF loop — no scroll needed.
function ScrollStack({
  cards,
  autoPlaySpeed = 0.55,
}: {
  cards: { label: string; title: string; sub: string; accent: string }[];
  autoPlaySpeed?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tRef = useRef(0);

  useEffect(() => {
    const total = cards.length;
    let lastTime: number | null = null;

    // Ease: fast in, slow settle — expo out
    const ease = (x: number) => x === 1 ? 1 : 1 - Math.pow(2, -10 * x);

    // Each "slot" = 1 unit of t. Within that slot:
    // 0→0.35 = transition animates in (eased)
    // 0.35→1 = card holds, fully visible (no movement)
    const TRANSITION = 0.38;

    function tick(time: number) {
      if (lastTime === null) lastTime = time;
      const delta = time - lastTime;
      lastTime = time;

      tRef.current = (tRef.current + (delta / 1000) * autoPlaySpeed) % total;
      const t = tRef.current;
      const arrived = Math.floor(t);
      const rawFrac = t - arrived;                       // 0→1 linear within slot
      const frac = ease(Math.min(rawFrac / TRANSITION, 1)); // eased 0→1, holds at 1

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        let scale = 1, ty = 0, opacity = 1;

        if (i < arrived) {
          // Buried — depth increases as more cards arrive
          const depth = arrived - i;
          scale = Math.max(0.80, 1 - depth * 0.055);
          ty = -(depth * 7);
        } else if (i === arrived) {
          // Arriving card: eased slide-in from below + scale settle
          scale = 1 + (1 - frac) * 0.04;
          ty = (1 - frac) * 26;
          // Also push the card below it as this one arrives
        } else {
          // Not yet — hidden below
          opacity = 0;
          ty = 26;
        }

        el.style.transform = `translateY(${ty}px) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.zIndex = String(i + 1);
      });

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [cards.length, autoPlaySpeed]);

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center">
      {/* Stack container — all cards sit here absolutely */}
      <div className="relative w-full" style={{ height: 140 }}>
        {cards.map((card, i) => (
          <div
            key={i}
            ref={el => { cardRefs.current[i] = el; }}
            className="absolute inset-x-0 mx-4 rounded-2xl border border-white/[0.06] px-5 py-4"
            style={{
              background: 'rgba(18,18,18,0.95)',
              backdropFilter: 'blur(12px)',
              transformOrigin: 'top center',
              willChange: 'transform, opacity',
              top: 0,
              opacity: 0,
              height: 120,
            }}
          >
            {/* Accent line */}
            <div className="absolute top-0 left-6 right-6 h-px" style={{ background: card.accent, opacity: 0.5 }} />
            <p className="text-[9px] uppercase tracking-widest mb-2" style={{ color: card.accent, opacity: 0.7 }}>
              {card.label}
            </p>
            <p className="text-sm font-semibold text-white/90 leading-snug mb-3">{card.title}</p>
            <div className="flex gap-1.5">
              {[70, 45, 60].map((w, j) => (
                <div
                  key={j}
                  className="h-1 rounded-full"
                  style={{ width: `${w}%`, background: card.accent, opacity: 0.15 + j * 0.06 }}
                />
              ))}
            </div>
            <p className="text-[10px] text-white/25 mt-2">{card.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}


// ── Inline ElevenMusicScene ───────────────────────────────────────────────────
// Full 4-scene Apple/ElevenLabs-style motion design sequence
// Scene 1: Breathing intro with staggered reveal
// Scene 2: Interactive playhead with live progress & color warp
// Scene 3: Geometric card explosion into 3x3 grid
// Scene 4: Typographic landing with typewriter URL

const ELEVEN_TRACKS = [
  { name: 'Midnight Protocol', artist: 'Neon Arca', duration: '4:32', color: '#E11D48', accent: '#ff6b8a', img: '' },
  { name: 'Poison Ivory',      artist: 'Stefano',   duration: '3:58', color: '#2563EB', accent: '#60a5fa', img: '' },
  { name: 'Dusk Circuit',      artist: 'Sol Collective', duration: '5:14', color: '#FACC15', accent: '#fde68a', img: '' },
  { name: 'Obsidian Loop',     artist: 'Void Static', duration: '3:27', color: '#7C3AED', accent: '#a78bfa', img: '' },
  { name: 'Tide Signal',       artist: 'Marea',     duration: '4:01', color: '#059669', accent: '#34d399', img: '' },
];

function ElevenMusicScene({
  autoAdvanceMs = 3000,
  loop = true,
  containerFontSize = 13,
}: {
  autoAdvanceMs?: number;
  loop?: boolean;
  containerFontSize?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafGrainRef = useRef<number>(0);
  const rafOrbitRef = useRef<number>(0);
  const rafProgressRef = useRef<number>(0);
  const startTsRef = useRef<number>(0);
  const mountedRef = useRef(true);

  // Scene state: 'intro' | 'player' | 'grid' | 'end'
  const [scene, setScene] = useState<'intro' | 'player' | 'grid' | 'end'>('intro');
  const [introPhase, setIntroPhase] = useState(0); // 0=hidden,1=icon,2=text
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [gridVisible, setGridVisible] = useState(false);
  const [typeUrl, setTypeUrl] = useState('');
  const [cursorOn, setCursorOn] = useState(true);

  // Orbit state for mesh gradient
  const orbsRef = useRef([
    { x: 30, y: 30, vx: 0.12, vy: 0.08, color: '#E11D48' },
    { x: 70, y: 20, vx: -0.09, vy: 0.14, color: '#2DD4BF' },
    { x: 50, y: 70, vx: 0.07, vy: -0.11, color: '#FACC15' },
    { x: 20, y: 60, vx: 0.15, vy: 0.06, color: '#6366F1' },
    { x: 80, y: 80, vx: -0.10, vy: -0.09, color: '#E11D48' },
  ]);
  const timeRef = useRef(0);

  const active = ELEVEN_TRACKS[activeIdx]!;

  // ── Canvas mesh gradient + grain ─────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function resize() {
      if (!canvas || !canvas.parentElement) return;
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
    }
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    function hexToRgb(hex: string) {
      const r = parseInt(hex.slice(1,3),16);
      const g = parseInt(hex.slice(3,5),16);
      const b = parseInt(hex.slice(5,7),16);
      return `${r},${g},${b}`;
    }

    function drawFrame() {
      if (!mountedRef.current || !canvas || !ctx) return;
      timeRef.current += 0.003;
      const t = timeRef.current;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Dark base
      ctx.fillStyle = '#06070d';
      ctx.fillRect(0, 0, W, H);

      // Orbit orbs with Perlin-like motion (sin+cos combo)
      const orbs = orbsRef.current;
      orbs.forEach((o, i) => {
        const px = (Math.sin(t * o.vx * 4 + i * 1.7) * 0.5 + 0.5) * 100;
        const py = (Math.cos(t * o.vy * 4 + i * 2.3) * 0.5 + 0.5) * 100;
        const x = (px / 100) * W;
        const y = (py / 100) * H;
        const r = Math.min(W, H) * 0.55;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, `rgba(${hexToRgb(o.color)},0.35)`);
        grad.addColorStop(1, `rgba(${hexToRgb(o.color)},0)`);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      });
      ctx.globalCompositeOperation = 'source-over';

      // Grain overlay
      const imgData = ctx.createImageData(W, H);
      const buf = imgData.data;
      for (let i = 0; i < buf.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        buf[i] = buf[i+1] = buf[i+2] = v;
        buf[i+3] = 18; // ~7% opacity
      }
      ctx.globalCompositeOperation = 'overlay';
      ctx.putImageData(imgData, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      // Vignette
      const vig = ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.min(W,H)*0.8);
      vig.addColorStop(0,'rgba(0,0,0,0)');
      vig.addColorStop(1,'rgba(0,0,0,0.55)');
      ctx.fillStyle = vig;
      ctx.fillRect(0,0,W,H);

      rafOrbitRef.current = requestAnimationFrame(drawFrame);
    }
    drawFrame();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafOrbitRef.current);
    };
  }, []);

  // ── Scene sequencing ──────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    let t3: ReturnType<typeof setTimeout>;
    let t4: ReturnType<typeof setTimeout>;
    let t5: ReturnType<typeof setTimeout>;

    // Scene 1: intro
    setScene('intro');
    setIntroPhase(1);
    t1 = setTimeout(() => { if (mountedRef.current) setIntroPhase(2); }, 600);
    // Transition to scene 2 at 2.2s
    t2 = setTimeout(() => { if (mountedRef.current) { setScene('player'); startTsRef.current = performance.now(); } }, 2200);
    // Scene 3: grid at 10s
    t3 = setTimeout(() => { if (mountedRef.current) { setScene('grid'); setGridVisible(true); } }, 10200);
    // Scene 4: end at 17s
    t4 = setTimeout(() => { if (mountedRef.current) { setScene('end'); setGridVisible(false); setTypeUrl(''); } }, 17200);
    // Loop or stop
    t5 = setTimeout(() => {
      if (mountedRef.current && loop) {
        setIntroPhase(0);
        setActiveIdx(0);
        setProgress(0);
        setTypeUrl('');
      }
    }, 20500);

    return () => {
      [t1,t2,t3,t4,t5].forEach(clearTimeout);
      mountedRef.current = false;
    };
  }, [loop]);

  // ── Progress bar + auto advance (scene 2) ────────────────────────────────
  useEffect(() => {
    if (scene !== 'player') return;
    cancelAnimationFrame(rafProgressRef.current);
    let trackStart = performance.now();
    let currentTrack = 0;

    function tick() {
      if (!mountedRef.current || scene !== 'player') return;
      const elapsed = performance.now() - trackStart;
      const p = Math.min(elapsed / autoAdvanceMs, 1);
      setProgress(p);
      if (p >= 1) {
        currentTrack = (currentTrack + 1) % ELEVEN_TRACKS.length;
        setActiveIdx(currentTrack);
        trackStart = performance.now();
      }
      rafProgressRef.current = requestAnimationFrame(tick);
    }
    rafProgressRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafProgressRef.current);
  }, [scene, autoAdvanceMs]);

  // ── Typewriter (scene 4) ──────────────────────────────────────────────────
  useEffect(() => {
    if (scene !== 'end') return;
    const url = 'elevenmusic.io';
    // Irregular intervals for human typing feel
    const intervals = [90,110,60,130,80,100,70,120,85,95,65,115,75,105];
    let i = 0;
    let acc = 0;
    const tids: ReturnType<typeof setTimeout>[] = [];
    for (let c = 0; c < url.length; c++) {
      acc += intervals[c % intervals.length]!;
      const ci = c;
      tids.push(setTimeout(() => {
        if (mountedRef.current) setTypeUrl(url.slice(0, ci+1));
      }, acc));
    }
    return () => tids.forEach(clearTimeout);
  }, [scene]);

  // ── Cursor blink (scene 4) ────────────────────────────────────────────────
  useEffect(() => {
    if (scene !== 'end') return;
    const id = setInterval(() => setCursorOn(v => !v), 500);
    return () => clearInterval(id);
  }, [scene]);

  // ── Formatters ────────────────────────────────────────────────────────────
  function fmtTime(secs: number) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2,'0')}`;
  }

  const totalSecs = autoAdvanceMs / 1000;
  const currentSec = progress * totalSecs;

  // ── Styles ────────────────────────────────────────────────────────────────
  const em = containerFontSize;

  return (
    <div
      ref={rootRef}
      style={{
        position: 'relative',
        aspectRatio: '16 / 9',
        width: '100%',
        fontSize: em,
        overflow: 'hidden',
        background: '#06070d',
        fontFamily: "'Inter', 'Geist', system-ui, sans-serif",
        letterSpacing: '-0.02em',
      }}
    >
      {/* Canvas: mesh gradient + grain */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 10 }}
      />

      {/* Vignette corners */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 40,
        background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)',
        pointerEvents: 'none',
      }} />

      {/* ── SCENE 1: INTRO ─────────────────────────────────────────────────── */}
      <motion.div
        style={{ position: 'absolute', inset: 0, zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        animate={{ opacity: scene === 'intro' ? 1 : 0, scale: scene === 'intro' ? 1 : 0.7 }}
        transition={{ duration: 0.55, ease: [0.65,0,0.35,1] }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.9em' }}>
          {/* Pause icon */}
          <motion.div
            animate={{
              scale: introPhase >= 1 ? [1, 1.08, 1] : 0.8,
              opacity: introPhase >= 1 ? 1 : 0,
            }}
            transition={{
              scale: { duration: 2, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' },
              opacity: { duration: 0.4 },
            }}
            style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.4))' }}
          >
            <svg width="2.8em" height="2.8em" viewBox="0 0 28 28" fill="none">
              <rect x="6" y="5" width="5" height="18" rx="2.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="17" y="5" width="5" height="18" rx="2.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </motion.div>
          {/* Staggered brand text */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5em' }}>
            <motion.span
              animate={{ opacity: introPhase >= 1 ? 1 : 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              style={{ color: '#fff', fontSize: '1.3em', fontWeight: 700 }}
            >II</motion.span>
            <motion.span
              animate={{ opacity: introPhase >= 2 ? 1 : 0, y: introPhase >= 2 ? 0 : 10 }}
              transition={{ duration: 0.45, ease: [0.65,0,0.35,1] }}
              style={{ color: '#fff', fontSize: '1.3em', fontWeight: 600 }}
            >ElevenMusic</motion.span>
          </div>
        </div>
      </motion.div>

      {/* ── SCENE 2: PLAYER ────────────────────────────────────────────────── */}
      <motion.div
        style={{ position: 'absolute', inset: 0, zIndex: 30, pointerEvents: scene === 'player' ? 'auto' : 'none' }}
        animate={{ opacity: scene === 'player' ? 1 : 0 }}
        transition={{ duration: 0.5, ease: [0.65,0,0.35,1] }}
      >
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '2em', padding: '2em',
        }}>
          {/* Album card */}
          <motion.div
            key={activeIdx}
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20, mass: 1 }}
            style={{
              flex: '0 0 auto',
              width: '10em', height: '10em',
              borderRadius: '0.8em',
              background: `linear-gradient(135deg, ${active.color}99, ${active.accent}44)`,
              border: '1px solid rgba(255,255,255,0.15)',
              boxShadow: `inset 0 0 20px rgba(0,0,0,0.2), 0 0 40px ${active.color}44`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Rim light */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 50%)',
              borderRadius: 'inherit',
            }} />
            <svg width="2.5em" height="2.5em" viewBox="0 0 28 28" fill="none" style={{ opacity: 0.7 }}>
              <rect x="6" y="5" width="5" height="18" rx="2.5" stroke="white" strokeWidth="2.5" />
              <rect x="17" y="5" width="5" height="18" rx="2.5" stroke="white" strokeWidth="2.5" />
            </svg>
          </motion.div>

          {/* Right panel: info + progress + list */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.2em' }}>
            {/* Active track info */}
            <div>
              <motion.div
                key={`name-${activeIdx}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.65,0,0.35,1] }}
                style={{ color: '#fff', fontSize: '1.1em', fontWeight: 700, lineHeight: 1.2 }}
              >{active.name}</motion.div>
              <motion.div
                key={`artist-${activeIdx}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78em', marginTop: '0.2em' }}
              >{active.artist}</motion.div>
            </div>

            {/* Progress bar */}
            <div>
              <div style={{
                position: 'relative', height: '2px',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: '999px', overflow: 'visible',
              }}>
                <div style={{
                  position: 'absolute', left: 0, top: 0, height: '100%',
                  width: `${progress * 100}%`,
                  background: '#fff',
                  borderRadius: '999px',
                  transition: 'width 0.05s linear',
                  boxShadow: '2px 0 8px rgba(255,255,255,0.6)',
                }} />
              </div>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                color: 'rgba(255,255,255,0.3)', fontSize: '0.65em', marginTop: '0.4em',
              }}>
                <span>{fmtTime(currentSec)}</span>
                <span>{active.duration}</span>
              </div>
            </div>

            {/* Track list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15em', position: 'relative' }}>
              {/* Sliding indicator */}
              <motion.div
                animate={{ y: `${activeIdx * 2.6}em` }}
                transition={{ duration: 0.5, ease: [0.8,0,0.2,1] }}
                style={{
                  position: 'absolute', left: '-0.8em', top: '0.35em',
                  width: '0', height: '0',
                  borderTop: '0.3em solid transparent',
                  borderBottom: '0.3em solid transparent',
                  borderLeft: `0.45em solid ${active.color}`,
                  transition: 'border-left-color 0.4s',
                }}
              />
              {ELEVEN_TRACKS.map((t, i) => (
                <motion.div
                  key={t.name}
                  onClick={() => { setActiveIdx(i); startTsRef.current = performance.now(); setProgress(0); }}
                  animate={{
                    color: i === activeIdx ? '#ffffff' : '#9ca3af',
                    scale: i === activeIdx ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.35, ease: [0.65,0,0.35,1] }}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    cursor: 'pointer', height: '2.6em', paddingLeft: '0.3em',
                    fontSize: '0.78em', fontWeight: i === activeIdx ? 600 : 400,
                  }}
                >
                  <span>{t.name}</span>
                  <span style={{ opacity: 0.5 }}>{t.duration}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── SCENE 3: GRID EXPLOSION ─────────────────────────────────────────── */}
      <motion.div
        style={{ position: 'absolute', inset: 0, zIndex: 30, pointerEvents: scene === 'grid' ? 'auto' : 'none' }}
        animate={{ opacity: scene === 'grid' ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <div style={{
          position: 'absolute', inset: 0,
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(2, 1fr)',
          gap: '0.5em', padding: '1.5em',
        }}>
          {ELEVEN_TRACKS.map((t, i) => {
            // Spatial stagger: top-left cards enter first
            const row = Math.floor(i / 3);
            const col = i % 3;
            const staggerDelay = (row + col) * 0.05;
            return (
              <motion.div
                key={t.name}
                initial={{ scale: 0.6, opacity: 0, y: 20 }}
                animate={gridVisible ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.6, opacity: 0, y: 20 }}
                transition={{ type: 'spring', stiffness: 150, damping: 20, mass: 1, delay: staggerDelay }}
                style={{
                  borderRadius: '0.7em',
                  background: `linear-gradient(135deg, ${t.color}55, ${t.accent}22)`,
                  border: '1px solid rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(25px)',
                  boxShadow: `inset 0 0 20px rgba(0,0,0,0.2), 0 0 25px ${t.color}33`,
                  display: 'flex', flexDirection: 'column',
                  justifyContent: 'flex-end', padding: '0.8em',
                  overflow: 'hidden', position: 'relative',
                }}
              >
                {/* Rim light */}
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.3), rgba(255,255,255,0.05))',
                }} />
                <div style={{
                  position: 'absolute', top: 0, left: 0, bottom: 0, width: '1px',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.2), rgba(255,255,255,0.02))',
                }} />
                {/* Color swatch */}
                <div style={{
                  position: 'absolute', top: '0.8em', right: '0.8em',
                  width: '1.8em', height: '1.8em', borderRadius: '50%',
                  background: t.color, opacity: 0.8,
                  boxShadow: `0 0 15px ${t.color}88`,
                }} />
                <div style={{ color: '#fff', fontSize: '0.75em', fontWeight: 700, lineHeight: 1.2 }}>{t.name}</div>
                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.62em', marginTop: '0.15em' }}>{t.artist}</div>
              </motion.div>
            );
          })}
          {/* 6th card: ElevenMusic branding */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 20 }}
            animate={gridVisible ? { scale: 1, opacity: 1, y: 0 } : { scale: 0.6, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 150, damping: 20, mass: 1, delay: 0.25 }}
            style={{
              borderRadius: '0.7em',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              backdropFilter: 'blur(25px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              position: 'relative', overflow: 'hidden',
            }}
          >
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
              background: 'linear-gradient(90deg, rgba(255,255,255,0.2), rgba(255,255,255,0.03))',
            }} />
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7em', fontWeight: 600 }}>+{(ELEVEN_TRACKS.length - 5)} more</div>
          </motion.div>
        </div>
      </motion.div>

      {/* ── SCENE 4: TYPOGRAPHIC END ────────────────────────────────────────── */}
      <motion.div
        style={{ position: 'absolute', inset: 0, zIndex: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.8em' }}
        animate={{ opacity: scene === 'end' ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo */}
        <motion.div
          animate={{ opacity: scene === 'end' ? 1 : 0, scale: scene === 'end' ? 1 : 0.85 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.65,0,0.35,1] }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.4em' }}
        >
          <svg width="2em" height="2em" viewBox="0 0 28 28" fill="none" style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.35))' }}>
            <rect x="6" y="5" width="5" height="18" rx="2.5" stroke="white" strokeWidth="2.5" />
            <rect x="17" y="5" width="5" height="18" rx="2.5" stroke="white" strokeWidth="2.5" />
          </svg>
          <span style={{ color: '#fff', fontSize: '1.4em', fontWeight: 700 }}>ElevenMusic</span>
        </motion.div>
        {/* Typewriter URL */}
        <motion.div
          animate={{ opacity: scene === 'end' ? 1 : 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85em', fontWeight: 400, fontFamily: 'monospace', letterSpacing: '0.02em' }}
        >
          {typeUrl}<span style={{ opacity: cursorOn ? 1 : 0 }}>|</span>
        </motion.div>
      </motion.div>

      {/* Scene label */}
      <div style={{
        position: 'absolute', bottom: '0.8em', right: '1em', zIndex: 50,
        color: 'rgba(255,255,255,0.12)', fontSize: '0.55em', letterSpacing: '0.1em', textTransform: 'uppercase',
        pointerEvents: 'none',
      }}>
        {scene === 'intro' && 'Scene 1 · Intro'}
        {scene === 'player' && 'Scene 2 · Player'}
        {scene === 'grid' && 'Scene 3 · Grid'}
        {scene === 'end' && 'Scene 4 · End'}
      </div>
    </div>
  );
}

// ── Inline MusicPlayerScene ───────────────────────────────────────────────────
// Scene 2 from the Apple-style motion design spec:
// - Organic mesh gradient bg that shifts color per active artist
// - Glassmorphism album art card (center) with live progress bar
// - Vertical artist list (right) with sliding active indicator
// - Film grain overlay for premium texture
// - All transitions use cubic-bezier(0.65, 0, 0.35, 1) — weighted, fluid
// - 16:9 aspect ratio, containerFontSize-based for Remotion compatibility
function MusicPlayerScene({
  artists = [
    { name: 'Neon Arca',     genre: 'Ambient / Electronic', duration: '4:32', color: '#E11D48', accent: '#ff6b8a' },
    { name: 'Yoru Waves',    genre: 'Dream Pop / Shoegaze',  duration: '3:58', color: '#2563EB', accent: '#60a5fa' },
    { name: 'Sol Collective', genre: 'Jazz / Lo-fi',         duration: '5:14', color: '#FACC15', accent: '#fde68a' },
    { name: 'Void Static',   genre: 'Industrial / Dark',     duration: '3:27', color: '#7C3AED', accent: '#a78bfa' },
    { name: 'Marea',         genre: 'Latin / Indie',         duration: '4:01', color: '#059669', accent: '#34d399' },
  ],
  autoAdvanceMs = 3200,
  loop = true,
  containerFontSize = 13,
}: {
  artists?: { name: string; genre: string; duration: string; color: string; accent: string }[];
  autoAdvanceMs?: number;
  loop?: boolean;
  containerFontSize?: number;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const progressRef = useRef(0);
  const rafRef = useRef<number>(0);
  const startRef = useRef(Date.now());

  // Progress bar drives from 0→1 over autoAdvanceMs, then resets
  useEffect(() => {
    mountedRef.current = true;
    startRef.current = Date.now();
    progressRef.current = 0;

    function tick() {
      if (!mountedRef.current) return;
      const elapsed = Date.now() - startRef.current;
      const p = Math.min(elapsed / autoAdvanceMs, 1);
      progressRef.current = p;
      setProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Advance to next artist
        setActiveIdx(prev => {
          const next = (prev + 1) % artists.length;
          if (!loopRef.current && next === 0) return prev;
          return next;
        });
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => { mountedRef.current = false; cancelAnimationFrame(rafRef.current); };
  }, [activeIdx, autoAdvanceMs, artists.length]);

  const active = artists[activeIdx];
  const easing = 'cubic-bezier(0.65, 0, 0.35, 1)';

  // Film grain keyframes uid
  const uid = useRef(`mps-${Math.random().toString(36).slice(2,7)}`).current;

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      aspectRatio: '16 / 9',
      overflow: 'hidden',
      fontSize: containerFontSize,
      fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
      background: '#08080f',
    }}>
      {/* ── Subtle mesh gradient orbs ── */}
      <div style={{
        position: 'absolute',
        top: '-20%', left: '-10%',
        width: '60%', height: '70%',
        borderRadius: '50%',
        background: active.color,
        filter: 'blur(100px)',
        opacity: 0.12,
        transition: `background 1.8s ${easing}`,
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-20%', right: '-5%',
        width: '50%', height: '65%',
        borderRadius: '50%',
        background: active.accent,
        filter: 'blur(120px)',
        opacity: 0.10,
        transition: `background 2s ${easing}`,
      }} />

      {/* ── Film grain ── */}
      <style>{`
        @keyframes ${uid}-grain {
          0%,100%{transform:translate(0,0)}
          20%{transform:translate(-2%,-2%)}
          40%{transform:translate(2%,1%)}
          60%{transform:translate(-1%,3%)}
          80%{transform:translate(1%,-2%)}
        }
      `}</style>
      <div style={{
        position: 'absolute', inset: '-50%',
        width: '200%', height: '200%',
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
        opacity: 0.03,
        animation: `${uid}-grain 0.5s steps(1) infinite`,
        pointerEvents: 'none', zIndex: 50,
      }} />

      {/* ── Main layout: card left, list right, both centered vertically ── */}
      <div style={{
        position: 'relative', zIndex: 10,
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '0 6%', gap: '5%',
        boxSizing: 'border-box',
      }}>

        {/* ── Album card — no key remount, only inner content transitions ── */}
        <div style={{
          flex: '0 0 auto',
          width: '13em', height: '13em',
          borderRadius: '1em',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.10)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: `0 1.5em 4em rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)`,
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {/* Inner color wash — soft, transitions only */}
          <div style={{
            position: 'absolute', inset: 0,
            background: `radial-gradient(ellipse at 40% 30%, ${active.color}30 0%, transparent 70%)`,
            transition: `background 1.6s ${easing}`,
          }} />

          {/* Waveform bars — stable keys so no remount */}
          <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', width: '100%', padding: '0 1em' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '0.18em', height: '3.5em', marginBottom: '0.8em' }}>
              {Array.from({ length: 14 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: ['25%', `${35 + Math.sin(i * 1.1) * 35}%`, '25%'] }}
                  transition={{ duration: 1.2 + (i % 3) * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }}
                  style={{
                    width: '0.2em',
                    background: `linear-gradient(to top, ${active.color}, ${active.accent})`,
                    borderRadius: '0.1em',
                    minHeight: '10%',
                    transition: `background 1.2s ${easing}`,
                  }}
                />
              ))}
            </div>

            {/* Track name — fades on change */}
            <motion.div
              key={`name-${activeIdx}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.65,0,0.35,1] }}
              style={{ fontSize: '0.9em', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2 }}
            >{active.name}</motion.div>
            <motion.div
              key={`genre-${activeIdx}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.65,0,0.35,1] }}
              style={{ fontSize: '0.62em', color: 'rgba(255,255,255,0.4)', marginTop: '0.25em', letterSpacing: '0.03em' }}
            >{active.genre}</motion.div>
          </div>

          {/* Progress bar at bottom */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0 1em 0.8em' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3em' }}>
              <span style={{ fontSize: '0.55em', color: 'rgba(255,255,255,0.35)', fontVariantNumeric: 'tabular-nums' }}>
                {(() => {
                  const [m, s] = active.duration.split(':').map(Number);
                  const total = (m ?? 0) * 60 + (s ?? 0);
                  const cur = Math.floor(total * progress);
                  return `${Math.floor(cur/60)}:${String(cur%60).padStart(2,'0')}`;
                })()}
              </span>
              <span style={{ fontSize: '0.55em', color: 'rgba(255,255,255,0.35)' }}>{active.duration}</span>
            </div>
            <div style={{ height: '0.18em', background: 'rgba(255,255,255,0.10)', borderRadius: '0.09em', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${progress * 100}%`,
                background: `linear-gradient(90deg, ${active.color}, ${active.accent})`,
                borderRadius: '0.09em',
                transition: `background 1s ${easing}`,
              }} />
            </div>
          </div>
        </div>

        {/* ── Artist list — right side, vertically centered ── */}
        <div style={{
          flex: 1, minWidth: 0,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          gap: 0, position: 'relative',
        }}>
          {/* Sliding highlight pill */}
          <motion.div
            animate={{ y: `${activeIdx * 3.6}em` }}
            transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
            style={{
              position: 'absolute',
              left: 0, top: 0,
              width: '100%',
              height: '3.2em',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderLeft: `2px solid ${active.color}`,
              borderRadius: '0.5em',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              zIndex: 0,
              transition: `border-left-color 0.6s ${easing}`,
              pointerEvents: 'none',
            }}
          />
          {artists.map((artist, i) => {
            const isActive = i === activeIdx;
            return (
              <div
                key={i}
                onClick={() => setActiveIdx(i)}
                style={{
                  position: 'relative', zIndex: 1,
                  height: '3.6em',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0 0.8em',
                  cursor: 'pointer',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{
                    fontSize: '0.85em',
                    fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#fff' : 'rgba(255,255,255,0.35)',
                    letterSpacing: '-0.02em',
                    transition: `color 0.5s ${easing}, font-weight 0.3s`,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>{artist.name}</div>
                  <div style={{
                    fontSize: '0.58em',
                    color: isActive ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.18)',
                    marginTop: '0.15em',
                    transition: `color 0.5s ${easing}`,
                    whiteSpace: 'nowrap',
                  }}>{artist.genre}</div>
                </div>
                <div style={{
                  fontSize: '0.6em',
                  color: isActive ? active.accent : 'rgba(255,255,255,0.18)',
                  fontVariantNumeric: 'tabular-nums',
                  flexShrink: 0, paddingLeft: '0.5em',
                  transition: `color 0.5s ${easing}`,
                }}>{artist.duration}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Inline ImageFloat ─────────────────────────────────────────────────────────
// Image rises from center scale 0.7 → 1, then gently bobs up/down in a loop.
// Soft elliptical shadow beneath scales inversely — shrinks as image rises, grows as it dips.
// No text. Pure floating image. 16:9 aspect ratio for Remotion compatibility.
function ImageFloat({
  imageSrc,
  imageAlt = '',
  floatDistance = 14,
  floatDuration = 3.2,
  containerFontSize = 32,
  frame,
  durationInFrames,
}: {
  imageSrc: string;
  imageAlt?: string;
  floatDistance?: number;
  floatDuration?: number;
  containerFontSize?: number;
  frame?: number;
  durationInFrames?: number;
}) {
  const imgRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const el = imgRef.current;
    const sh = shadowRef.current;
    if (!el || !sh) return;

    // Rise in from center
    gsap.fromTo(el,
      { y: 40, scale: 0.78, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 1.1, ease: 'power3.out',
        onComplete: () => {
          if (!mountedRef.current) return;
          // Continuous float loop
          gsap.to(el, {
            y: -floatDistance,
            duration: floatDuration / 2,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
          // Shadow: inversely scales — smaller when image is up, larger when down
          gsap.to(sh, {
            scaleX: 0.72,
            opacity: 0.3,
            duration: floatDuration / 2,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          });
        }
      }
    );
    // Shadow rises with the image
    gsap.fromTo(sh,
      { scaleX: 0.5, opacity: 0 },
      { scaleX: 1, opacity: 0.5, duration: 1.1, ease: 'power3.out' }
    );

    return () => {
      mountedRef.current = false;
      gsap.killTweensOf(el);
      gsap.killTweensOf(sh);
    };
  }, [imageSrc, floatDistance, floatDuration]);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      aspectRatio: '16 / 9',
      background: '#000',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: containerFontSize,
    }}>
      {/* Subtle radial bg glow */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'radial-gradient(ellipse 60% 50% at 50% 55%, rgba(99,102,241,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', width: '62%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Floating image */}
        <div ref={imgRef} style={{
          width: '100%',
          borderRadius: '0.28em',
          overflow: 'hidden',
          boxShadow: '0 1.2em 3em rgba(0,0,0,0.75), 0 0.4em 1em rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.07)',
          willChange: 'transform, opacity',
          opacity: 0,
        }}>
          <img
            src={imageSrc}
            alt={imageAlt}
            draggable={false}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {/* Ground shadow — ellipse that breathes inversely */}
        <div ref={shadowRef} style={{
          width: '70%',
          height: '0.32em',
          marginTop: '0.6em',
          background: 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(255,255,255,0.12) 0%, transparent 100%)',
          borderRadius: '50%',
          willChange: 'transform, opacity',
          transformOrigin: 'center',
        }} />
      </div>
    </div>
  );
}

// ── Inline ImageReveal ────────────────────────────────────────────────────────
// Redesigned for video-accurate rendering:
// - Uses aspect-ratio: 16/9 so proportions are IDENTICAL in browser + Remotion
// - Font sizes are em/rem relative to a container fontSize, NOT clamp(vw)
//   → set containerFontSize prop to match Remotion scene's base size
// - Supports both timer-loop (web) and frame-driven (Remotion) modes
// - image fills right 58% via object-fit:cover, zero gap at edges
// - text fills left 42%, font size scales from containerFontSize

function ImageReveal({
  imageSrc,
  imageAlt = '',
  items,
  highlightColor = '#f97316',
  // 'right' = image enters from bottom-right, text from left (default)
  // 'left'  = image enters from bottom-left, text from right
  imageSide = 'right',
  frame,
  durationInFrames,
  fps = 30,
  containerFontSize = 32,
}: {
  imageSrc: string;
  imageAlt?: string;
  items: { text: string; highlight?: string }[];
  highlightColor?: string;
  imageSide?: 'right' | 'left';
  frame?: number;
  durationInFrames?: number;
  fps?: number;
  containerFontSize?: number;
}) {
  const remotionMode = frame !== undefined && durationInFrames !== undefined;

  // ── Remotion: derive phase from frame ──────────────────────────────────────
  const getRemotionPhase = (): 'hidden' | 'in' | 'hold' | 'out' => {
    if (!remotionMode) return 'hidden';
    const p = (frame as number) / (durationInFrames as number);
    if (p < 0.05) return 'hidden';
    if (p < 0.45) return 'in';
    if (p < 0.75) return 'hold';
    return 'out';
  };

  const getRemotionVisibleCount = (): number => {
    if (!remotionMode) return 0;
    const p = (frame as number) / (durationInFrames as number);
    if (p < 0.08) return 0;
    // Stagger lines across 0.08→0.42
    const lineP = (p - 0.08) / 0.34;
    return Math.min(items.length, Math.ceil(lineP * items.length));
  };

  // ── Timer-driven (web loop) ────────────────────────────────────────────────
  const [visibleCount, setVisibleCount] = useState(remotionMode ? 0 : 0);
  const [imgPhase, setImgPhase] = useState<'hidden' | 'in' | 'hold' | 'out'>('hidden');
  const [textPhase, setTextPhase] = useState<'hidden' | 'visible' | 'exit'>('hidden');
  const mountedRef = useRef(true);

  const IMG_IN  = 1.0;
  const TEXT_IN = 0.72;
  const STAGGER = 340;
  const HOLD    = 2400;
  const EXIT    = 0.5;

  useEffect(() => {
    if (remotionMode) return;
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      setImgPhase('hidden'); setTextPhase('hidden'); setVisibleCount(0);
      await new Promise(r => setTimeout(r, 60));
      if (!mountedRef.current) return;
      setImgPhase('in');
      await new Promise(r => setTimeout(r, IMG_IN * 450));
      if (!mountedRef.current) return;
      setTextPhase('visible');
      for (let i = 0; i < items.length; i++) {
        if (!mountedRef.current) return;
        setVisibleCount(i + 1);
        if (i < items.length - 1) await new Promise(r => setTimeout(r, STAGGER));
      }
      if (!mountedRef.current) return;
      setImgPhase('hold');
      await new Promise(r => setTimeout(r, HOLD));
      if (!mountedRef.current) return;
      setImgPhase('out'); setTextPhase('exit');
      await new Promise(r => setTimeout(r, EXIT * 1000 + 150));
      if (!mountedRef.current) return;
      await new Promise(r => setTimeout(r, 200));
      cycle();
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [imageSrc, items.length, remotionMode]);

  // ── Resolve active values ──────────────────────────────────────────────────
  const activeImgPhase  = remotionMode ? getRemotionPhase() : imgPhase;
  const activeVisible   = remotionMode ? getRemotionVisibleCount() : visibleCount;
  const activeTextPhase = remotionMode
    ? (activeImgPhase === 'out' ? 'exit' : activeImgPhase === 'hidden' ? 'hidden' : 'visible')
    : textPhase;

  const easeIn:  [number,number,number,number] = [0.16, 1, 0.3, 1];
  const easeOut: [number,number,number,number] = [0.7, 0, 0.84, 0];
  const imgVisible = activeImgPhase === 'in' || activeImgPhase === 'hold';
  const imgExiting = activeImgPhase === 'out';

  const isLeft = imageSide === 'left';

  // Text: if image is right → text enters from right side (x: 140% → 0)
  //       if image is left  → text enters from left side  (x: -140% → 0)
  const textInitX  = isLeft ? '-140%' : '140%';
  const textExitX  = isLeft ? '8%'    : '-8%';

  // Image: if right → enters from bottom-right corner
  //        if left  → enters from bottom-left corner
  const imgInitX   = isLeft ? '-30%' : '30%';
  const imgExitX   = isLeft ? '-25%' : '25%';
  const imgRotate  = isLeft ? -3     : 3;
  const imgExitRot = isLeft ? -1.5   : 1.5;

  return (
    // aspect-ratio 16/9 — same proportion in browser + Remotion
    <div style={{
      position: 'relative',
      width: '100%',
      aspectRatio: '16 / 9',
      background: '#000',
      overflow: 'hidden',
      fontSize: containerFontSize,
    }}>
      {/* ── Text block — opposite side from image, z:2 (behind image) ── */}
      <div style={{
        position: 'absolute',
        top: 0, bottom: 0,
        // if image is right: text is left 0→42%
        // if image is left:  text is right 0→42%
        ...(isLeft
          ? { right: 0, width: '42%', paddingRight: '0.42em', paddingLeft: '0.2em', alignItems: 'flex-end' }
          : { left: 0,  width: '42%', paddingLeft: '0.42em',  paddingRight: '0.2em', alignItems: 'flex-start' }
        ),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        zIndex: 2,
      }}>
        {items.map((item, i) => {
          const arrived = i < activeVisible;
          const exiting = activeTextPhase === 'exit';
          return (
            <motion.div
              key={i}
              initial={{ x: textInitX, opacity: 0 }}
              animate={
                exiting
                  ? { x: textExitX, opacity: 0, transition: { duration: EXIT * 0.7, ease: easeOut, delay: i * 0.03 } }
                  : arrived
                  ? { x: 0, opacity: 1, transition: { duration: TEXT_IN, ease: easeIn } }
                  : { x: textInitX, opacity: 0, transition: { duration: 0 } }
              }
              style={{ willChange: 'transform, opacity', lineHeight: 1.06, marginBottom: '0.04em' }}
            >
              <span style={{ fontSize: '0.52em', fontWeight: 900, letterSpacing: '-0.03em', color: '#fff' }}>
                {item.text}
              </span>
              {item.highlight && (
                <span style={{ fontSize: '0.52em', fontWeight: 900, letterSpacing: '-0.03em', color: highlightColor }}>
                  {item.highlight}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* ── Image — z:10 so text slides from behind it ── */}
      <motion.div
        initial={{ x: imgInitX, y: '35%', scale: 0.82, opacity: 0, rotate: imgRotate }}
        animate={
          imgExiting
            ? { x: imgExitX, y: '28%', scale: 0.88, opacity: 0, rotate: imgExitRot,
                transition: { duration: EXIT, ease: easeOut } }
            : imgVisible
            ? { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0,
                transition: { duration: IMG_IN, ease: easeIn } }
            : { x: imgInitX, y: '35%', scale: 0.82, opacity: 0, rotate: imgRotate, transition: { duration: 0 } }
        }
        style={{
          position: 'absolute',
          // image right → anchored right side; image left → anchored left side
          ...(isLeft
            ? { right: '40%', left: '-6%', top: '4%', bottom: '-12%', transformOrigin: 'bottom left' }
            : { left: '40%',  right: '-6%', top: '4%', bottom: '-12%', transformOrigin: 'bottom right' }
          ),
          zIndex: 10,
          borderRadius: '0.22em',
          overflow: 'hidden',
          willChange: 'transform, opacity',
          boxShadow: '0 0.5em 2em rgba(0,0,0,0.85)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          draggable={false}
          style={{
            width: '100%', height: '100%', display: 'block',
            objectFit: 'cover',
            // left-side image shows right portion of image, right-side shows left
            objectPosition: isLeft ? 'right top' : 'left top',
          }}
        />
      </motion.div>
    </div>
  );
}

// ── Inline FontMorph ─────────────────────────────────────────────────────────
// Animation sequence (replicating the Framer/design-tool morph reveal):
//   Phase 1 — text appears on cream bg, cursor moves to highlight a word
//   Phase 2 — highlight box appears (lavender, with corner handles)
//             word morphs through 3 font styles, box grows with each morph
//   Phase 3 — highlight box zooms out to fill the screen (lavender flood)
//   Phase 4 — brand word appears from the lavender bg, zooming in (reverse cinematic)

const FONT_STAGES = [
  { fontFamily: 'inherit',                  fontStyle: 'normal',  fontWeight: 400, fontSize: 1.0, label: 'regular'  },
  { fontFamily: 'Georgia, serif',           fontStyle: 'italic',  fontWeight: 400, fontSize: 1.1, label: 'italic'   },
  { fontFamily: 'Impact, sans-serif',       fontStyle: 'normal',  fontWeight: 900, fontSize: 1.3, label: 'bold'     },
  { fontFamily: 'Georgia, serif',           fontStyle: 'normal',  fontWeight: 400, fontSize: 1.6, label: 'large'    },
];

function FontMorph({ brandWord = 'agents-ui' }: { brandWord?: string }) {
  // phase: 'text' | 'cursor' | 'highlight' | 'morph' | 'zoom' | 'brand' | 'exit'
  const [phase,       setPhase]       = useState<string>('text');
  const [fontStage,   setFontStage]   = useState(0);   // 0–3 index into FONT_STAGES
  const [showBrand,   setShowBrand]   = useState(false);
  const mountedRef = useRef(true);

  // Cursor: slides in from far left to rest below the word "new"
  const cursorX = useMotionValue(-180);

  // Highlight box scale for the zoom-out flood
  const hlScale  = useMotionValue(1);
  const hlOpacity = useMotionValue(0);

  // Brand word: CinematicWord style — starts large+blurry, zooms INTO focus
  // scale 1.8 → 1.0, blur 16 → 0, opacity 0 → 1  (identical to CinematicWord zoom-in phase)
  const brandScale   = useMotionValue(1.8);
  const brandBlur    = useMotionValue(16);
  const brandOpacity = useMotionValue(0);
  const brandFilter  = useTransform(brandBlur, b => `blur(${b}px)`);

  const easeSmooth: [number,number,number,number] = [0.25, 1, 0.5, 1];
  const easeFast:   [number,number,number,number] = [0.16, 1, 0.3, 1];

  useEffect(() => {
    mountedRef.current = true;

    async function run() {
      if (!mountedRef.current) return;

      // ── Reset ──
      setPhase('text');
      setFontStage(0);
      setShowBrand(false);
      cursorX.set(-180);
      hlScale.set(1); hlOpacity.set(0);
      brandScale.set(1.8); brandBlur.set(16); brandOpacity.set(0);
      await new Promise(r => setTimeout(r, 500));
      if (!mountedRef.current) return;

      // ── Phase 1: cursor moves onto the target word ──
      setPhase('cursor');
      // Move cursor from left to sit just under the word "new"
      // Land slightly right of centre — "new" is the 2nd word in the centred line
      await animate(cursorX, 20, { duration: 0.7, ease: easeSmooth });
      if (!mountedRef.current) return;
      await new Promise(r => setTimeout(r, 200));

      // ── Phase 2: highlight box appears ──
      setPhase('highlight');
      await animate(hlOpacity, 1, { duration: 0.25, ease: 'easeOut' });
      if (!mountedRef.current) return;
      await new Promise(r => setTimeout(r, 300));

      // ── Phase 3: morph through font stages ──
      setPhase('morph');
      for (let s = 1; s < FONT_STAGES.length; s++) {
        if (!mountedRef.current) return;
        setFontStage(s);
        await new Promise(r => setTimeout(r, 480));
      }
      if (!mountedRef.current) return;
      await new Promise(r => setTimeout(r, 300));

      // ── Phase 4: highlight floods the screen ──
      setPhase('zoom');
      await animate(hlScale, 28, { duration: 0.65, ease: [0.4, 0, 0.2, 1] });
      if (!mountedRef.current) return;

      // ── Phase 5: brand word — cinematic zoom in (large+blurry → sharp) ──
      setPhase('brand');
      setShowBrand(true);
      // Reset brand values before animating in
      brandScale.set(1.8); brandBlur.set(16); brandOpacity.set(0);
      await Promise.all([
        animate(brandScale,   1.0, { duration: 0.75, ease: [0.16, 1, 0.3, 1] }),
        animate(brandBlur,    0,   { duration: 0.75, ease: [0.16, 1, 0.3, 1] }),
        animate(brandOpacity, 1,   { duration: 0.35, ease: 'easeOut' }),
      ]);
      if (!mountedRef.current) return;
      await new Promise(r => setTimeout(r, 1600));

      // ── Phase 6: exit — brand zooms out slightly + fades, lavender recedes ──
      setPhase('exit');
      await Promise.all([
        animate(brandScale,   0.88, { duration: 0.38, ease: [0.7, 0, 0.84, 0] }),
        animate(brandOpacity, 0,    { duration: 0.3,  ease: 'easeIn' }),
        animate(hlScale,      1,    { duration: 0.5,  ease: [0.4, 0, 0.6, 1], delay: 0.05 }),
      ]);
      setShowBrand(false);
      if (!mountedRef.current) return;
      await new Promise(r => setTimeout(r, 200));
      run();
    }

    run();
    return () => { mountedRef.current = false; };
  }, [brandWord]);

  const stage         = FONT_STAGES[fontStage];
  const showCursor    = phase !== 'text' && phase !== 'exit' && phase !== 'zoom';
  const showHighlight = phase === 'highlight' || phase === 'morph' || phase === 'zoom' || phase === 'brand' || phase === 'exit';
  const isBrandPhase  = phase === 'brand' || phase === 'exit';

  return (
    <div
      className="relative w-full h-full overflow-hidden flex items-center justify-center"
      style={{ minHeight: 420, background: '#f5f0eb' }}
    >
      {/* ── Main text line — hidden during brand phase so no overlap ── */}
      <div
        className="relative flex items-baseline gap-[0.3em] select-none"
        style={{
          fontSize: 'clamp(1.4rem, 2.4vw, 2rem)',
          fontWeight: 400,
          color: '#3d1f1f',
          letterSpacing: '-0.01em',
          lineHeight: 1,
          zIndex: 2,
          opacity: isBrandPhase ? 0 : 1,
          transition: 'opacity 0.15s ease',
        }}
      >
        <span>Our</span>

        {/* Highlighted word + box */}
        <span className="relative inline-flex items-center">
          {/* Lavender highlight box — zooms out to fill screen */}
          {showHighlight && (
            <motion.span
              style={{
                position: 'absolute',
                inset: '-0.12em -0.18em',
                background: '#c4b5fd',
                borderRadius: 4,
                zIndex: 0,
                scale: hlScale,
                opacity: hlOpacity,
                transformOrigin: 'center center',
              }}
            />
          )}

          {/* Corner handles (design-tool selection feel) */}
          {(phase === 'highlight' || phase === 'morph') && (
            <>
              {[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx, sy], i) => (
                <span key={i} style={{
                  position: 'absolute',
                  width: 7, height: 7,
                  borderRadius: '50%',
                  background: '#f97316',
                  zIndex: 4,
                  left:  sx === -1 ? '-0.22em' : undefined,
                  right: sx ===  1 ? '-0.22em' : undefined,
                  top:   sy === -1 ? '-0.16em' : undefined,
                  bottom:sy ===  1 ? '-0.16em' : undefined,
                  pointerEvents: 'none',
                }} />
              ))}
            </>
          )}

          {/* The morphing word — CSS transition on font properties */}
          <span
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-block',
              color: '#3d1f1f',
              lineHeight: 1,
              padding: '0 0.05em',
              fontFamily:  stage.fontFamily,
              fontStyle:   stage.fontStyle,
              fontWeight:  stage.fontWeight,
              fontSize:    `${stage.fontSize}em`,
              transition:  'font-size 0.36s cubic-bezier(0.25,1,0.5,1), font-weight 0.36s cubic-bezier(0.25,1,0.5,1)',
            }}
          >
            new
          </span>
        </span>

        <span>identity</span>
      </div>

      {/* ── Custom cursor — slides in from left, lands below "new" ── */}
      {showCursor && !isBrandPhase && (
        <motion.div
          style={{
            position: 'absolute',
            // Left-aligned text: "Our" + space + "new" ≈ sits around 28–36% from left
            left: '50%',
            top: '60%',
            x: cursorX,
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          <svg width="20" height="26" viewBox="0 0 22 28" fill="none">
            <path d="M2 2L2 22L7.5 16.5L11.5 25L14.5 23.5L10.5 15L18 15L2 2Z" fill="#111" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        </motion.div>
      )}

      {/* ── Brand word on lavender bg — CinematicWord style, left-aligned ── */}
      {showBrand && (
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 20,
            scale: brandScale,
            opacity: brandOpacity,
            filter: brandFilter,
            transformOrigin: 'center center',
          }}
        >
          <span style={{
            fontSize: 'clamp(1.6rem, 2.8vw, 2.4rem)',
            fontWeight: 900,
            color: '#3d1f1f',
            letterSpacing: '-0.03em',
            fontFamily: 'inherit',
            lineHeight: 1,
          }}>
            {brandWord}
          </span>
        </motion.div>
      )}
    </div>
  );
}

// ── Inline RotateText ─────────────────────────────────────────────────────────
// A 3D rotating cylinder of repeating text strips.
// Each strip is rotated around the X-axis at evenly spaced angles,
// forming a barrel / drum that continuously spins end-over-end.
// Pure CSS animation — zero JS after mount, GPU-composited.
function RotateText({
  words = ['GENERATE', 'STREAM', 'DEPLOY'],
  wordColors = [] as string[],
  copies = 16,
  duration = 7,
  perspective = 500,
  radius = 110,
  tilt = 5,
  fontSize = '3.5em',
  textColor = '#ffffff',
  stripBackground = 'linear-gradient(90deg, rgba(0,0,0,0.1), rgba(0,0,0,0.5) 90%, transparent)',
  className = '',
  style,
}: {
  words?: string[];
  wordColors?: string[];
  copies?: number;
  duration?: number;
  perspective?: number;
  radius?: number;
  tilt?: number;
  fontSize?: string;
  textColor?: string;
  stripBackground?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const angleStep = 360 / copies;
  const animId = React.useRef(`rtx-${Math.random().toString(36).slice(2, 7)}`).current;

  return (
    <div
      className={className}
      style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', ...style }}
    >
      <style>{`
        @keyframes ${animId} {
          0%   { transform: perspective(${perspective}px) rotateX(0deg)   rotate(${tilt}deg); }
          100% { transform: perspective(${Math.round(perspective * 0.1)}px) rotateX(360deg) rotate(${tilt}deg); }
        }
        .${animId}-box {
          transform-style: preserve-3d;
          animation: ${animId} ${duration}s ease-in-out infinite alternate;
          position: relative;
          width: 0;
          height: 0;
        }
        .${animId}-strip {
          background: ${stripBackground};
          text-transform: uppercase;
          line-height: 0.76em;
          position: absolute;
          color: ${textColor};
          font-size: ${fontSize};
          white-space: nowrap;
          font-weight: 800;
          padding: 0 10px;
          transform-style: preserve-3d;
          text-shadow: 0 10px 15px rgba(0,0,0,0.3);
          left: 50%;
          top: 50%;
          letter-spacing: 0.04em;
        }
      `}</style>
      <div className={`${animId}-box`}>
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            className={`${animId}-strip`}
            style={{
              transform: `translate(-50%, -50%) rotateX(${i * angleStep}deg) translateZ(${radius}px)`,
            }}
          >
            {words.map((word, wi) => (
              <span
                key={wi}
                style={{
                  color: wordColors[wi] ?? textColor,
                  marginRight: wi < words.length - 1 ? '0.35em' : 0,
                }}
              >
                {word}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Inline DroppingText ───────────────────────────────────────────────────────
// Smooth word-cycling. Words slide up from below into view (in-phase),
// hold steady (hold-phase), then slide up and out (out-phase).
// The key trick: remounting the inner span with key={idx} forces the browser
// to paint it at the "from" position (translateY 28px, opacity 0) before
// the CSS transition fires — giving a true enter-from-below effect.
// onWordChange lets the parent crossfade its own background independently.
function DroppingText({
  words = ['Developers', 'Designers', 'AI Teams', 'Everyone'],
  wordColors = [] as string[],
  holdMs = 900,
  inMs = 300,
  outMs = 220,
  onWordChange,
  className = '',
  style,
}: {
  words?: string[];
  wordColors?: string[];
  holdMs?: number;
  inMs?: number;
  outMs?: number;
  onWordChange?: (index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [idx, setIdx]     = useState(0);
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');
  const mounted = useRef(true);

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    if (phase === 'in')        t = setTimeout(() => { if (mounted.current) setPhase('hold'); }, inMs);
    else if (phase === 'hold') t = setTimeout(() => { if (mounted.current) setPhase('out');  }, holdMs);
    else t = setTimeout(() => {
      if (!mounted.current) return;
      const next = (idx + 1) % words.length;
      setIdx(next);
      onWordChange?.(next);
      setPhase('in');
    }, outMs);
    return () => clearTimeout(t);
  }, [phase, idx, holdMs, inMs, outMs, words.length, onWordChange]);

  const word  = words[idx];
  const color = wordColors[idx] ?? '#ffffff';

  // Each phase drives specific transform + opacity
  // "in"  : 28px→0px, 0→1  (enter from below)
  // "hold": stays at 0px, 1  (no transition)
  // "out" : 0px→-28px, 1→0  (exit upward)
  const transforms: Record<string, string> = {
    in:   'translateY(0px)',
    hold: 'translateY(0px)',
    out:  'translateY(-28px)',
  };
  const opacities: Record<string, number> = { in: 1, hold: 1, out: 0 };

  return (
    <span
      className={className}
      style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'middle', lineHeight: 1, ...style }}
    >
      {/* key={idx} remounts this span on each new word so CSS transition
          always starts from the initial style (translateY 28px, opacity 0) */}
      <span
        key={idx}
        style={{
          display: 'inline-block',
          color,
          fontWeight: 700,
          // Initial paint state — browser renders this first frame before transition
          transform: 'translateY(28px)',
          opacity: 0,
          animation: 'none',
          transition: phase === 'hold'
            ? 'none'
            : phase === 'in'
            ? `transform ${inMs}ms cubic-bezier(0.16,1,0.3,1), opacity ${Math.round(inMs * 0.65)}ms ease`
            : `transform ${outMs}ms cubic-bezier(0.55,0,1,1), opacity ${Math.round(outMs * 0.6)}ms ease`,
          willChange: 'transform, opacity',
        }}
        ref={(el) => {
          if (!el) return;
          // Force a reflow so the browser paints the "from" state,
          // then immediately apply the "to" state to trigger the transition.
          el.getBoundingClientRect();
          el.style.transform = transforms[phase];
          el.style.opacity   = String(opacities[phase]);
        }}
      >
        {word}
      </span>
    </span>
  );
}

// ── DroppingTextShowcase ── wraps DroppingText + handles bg crossfade in cell
function DroppingTextShowcase() {
  const WORDS  = ['Developers', 'Designers', 'AI Teams', 'Everyone'];
  const COLORS = ['#a78bfa', '#60a5fa', '#34d399', '#f97316'];
  const BGS    = ['#1a0a2e', '#0a1a2e', '#0a2018', '#1e0e00'];

  const [bgIdx, setBgIdx] = useState(0);

  return (
    <div
      className="relative flex flex-col items-center justify-center min-h-[320px] overflow-hidden px-8"
      style={{
        background: BGS[bgIdx],
        transition: 'background 500ms cubic-bezier(0.4,0,0.2,1)',
      }}
    >
      {/* Label */}
      <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/30 z-10" style={{ letterSpacing: '0.15em' }}>
        Text · DroppingText
      </p>

      {/* Subtle radial glow that also transitions */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 70% 60% at 50% 60%, ${COLORS[bgIdx]}22 0%, transparent 75%)`,
          transition: 'background 500ms ease',
          pointerEvents: 'none',
        }}
      />

      {/* Main text */}
      <p
        style={{
          position: 'relative',
          zIndex: 1,
          fontFamily: "'Poppins', 'Inter', sans-serif",
          fontSize: 'clamp(1.6rem, 3.5vw, 2.5rem)',
          fontWeight: 200,
          color: '#fff',
          lineHeight: 1,
          textAlign: 'center',
          letterSpacing: '-0.01em',
          display: 'flex',
          alignItems: 'center',
          gap: '0.3em',
          flexWrap: 'nowrap',
          whiteSpace: 'nowrap',
        }}
      >
        Built for
        <DroppingText
          words={WORDS}
          wordColors={COLORS}
          holdMs={900}
          inMs={300}
          outMs={220}
          onWordChange={setBgIdx}
          style={{ minWidth: 'clamp(140px, 16vw, 230px)' }}
        />
      </p>
    </div>
  );
}

// ── Inline AuroraText ─────────────────────────────────────────────────────────
// Four luminous color blobs drift behind bold text using mix-blend-mode: overlay
// on a dark mask — only the text area reveals the aurora colors.
// Pure CSS keyframes, scoped per-instance via unique ID.
function AuroraText({
  text = 'agents-ui',
  colors = ['#00c2ff', '#ffc640', '#33ff8c', '#e54cff'] as [string,string,string,string],
  background = '#000000',
  blur = '1rem',
  fontSize = 'clamp(3rem, 8vw, 7rem)',
  letterSpacing = 'clamp(-1.75px, -0.25vw, -3.5px)',
  speed = 1,
  className = '',
  style,
}: {
  text?: string;
  colors?: [string, string, string, string];
  background?: string;
  blur?: string;
  fontSize?: string;
  letterSpacing?: string;
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const uid = React.useRef(`au-${Math.random().toString(36).slice(2, 7)}`).current;
  const d = (s: number) => `${(s / speed).toFixed(2)}s`;

  return (
    <div className={className} style={{ textAlign: 'center', ...style }}>
      <style>{`
        @keyframes ${uid}-border {
          0%   { border-radius: 37% 29% 27% 27% / 28% 25% 41% 37%; }
          25%  { border-radius: 47% 29% 39% 49% / 61% 19% 66% 26%; }
          50%  { border-radius: 57% 23% 47% 72% / 63% 17% 66% 33%; }
          75%  { border-radius: 28% 49% 29% 100% / 93% 20% 64% 25%; }
          100% { border-radius: 37% 29% 27% 27% / 28% 25% 41% 37%; }
        }
        @keyframes ${uid}-1 {
          0%   { top: 0;     right: 0;   }
          50%  { top: 100%;  right: 75%; }
          75%  { top: 100%;  right: 25%; }
          100% { top: 0;     right: 0;   }
        }
        @keyframes ${uid}-2 {
          0%   { top: -50%;  left: 0%;  }
          60%  { top: 100%;  left: 75%; }
          85%  { top: 100%;  left: 25%; }
          100% { top: -50%;  left: 0%;  }
        }
        @keyframes ${uid}-3 {
          0%   { bottom: 0;    left: 0;   }
          40%  { bottom: 100%; left: 75%; }
          65%  { bottom: 40%;  left: 50%; }
          100% { bottom: 0;    left: 0;   }
        }
        @keyframes ${uid}-4 {
          0%   { bottom: -50%; right: 0;   }
          50%  { bottom: 0%;   right: 40%; }
          90%  { bottom: 50%;  right: 25%; }
          100% { bottom: -50%; right: 0;   }
        }
        .${uid}-title {
          font-size: ${fontSize};
          font-weight: 800;
          letter-spacing: ${letterSpacing};
          position: relative;
          overflow: hidden;
          background: ${background};
          margin: 0;
          color: #fff;
          line-height: 1.05;
          padding: 0.05em 0.15em;
          user-select: none;
        }
        .${uid}-aurora {
          position: absolute;
          top: 0; left: 0;
          width: 100%; height: 100%;
          z-index: 2;
          mix-blend-mode: darken;
          pointer-events: none;
        }
        .${uid}-blob {
          overflow: hidden;
          position: absolute;
          width: 60vw; height: 60vw;
          border-radius: 37% 29% 27% 27% / 28% 25% 41% 37%;
          filter: blur(${blur});
          mix-blend-mode: overlay;
          will-change: transform, border-radius;
        }
        .${uid}-blob:nth-of-type(1) {
          background-color: ${colors[0]};
          top: -50%;
          animation: ${uid}-border ${d(6)} ease-in-out infinite, ${uid}-1 ${d(12)} ease-in-out infinite alternate;
        }
        .${uid}-blob:nth-of-type(2) {
          background-color: ${colors[1]};
          right: 0; top: 0;
          animation: ${uid}-border ${d(6)} ease-in-out infinite, ${uid}-2 ${d(12)} ease-in-out infinite alternate;
        }
        .${uid}-blob:nth-of-type(3) {
          background-color: ${colors[2]};
          left: 0; bottom: 0;
          animation: ${uid}-border ${d(6)} ease-in-out infinite, ${uid}-3 ${d(8)} ease-in-out infinite alternate;
        }
        .${uid}-blob:nth-of-type(4) {
          background-color: ${colors[3]};
          right: 0; bottom: -50%;
          animation: ${uid}-border ${d(6)} ease-in-out infinite, ${uid}-4 ${d(24)} ease-in-out infinite alternate;
        }
      `}</style>
      <h2 className={`${uid}-title`}>
        {text}
        <div className={`${uid}-aurora`}>
          <div className={`${uid}-blob`} />
          <div className={`${uid}-blob`} />
          <div className={`${uid}-blob`} />
          <div className={`${uid}-blob`} />
        </div>
      </h2>
    </div>
  );
}

// ── Inline BreatheText ────────────────────────────────────────────────────────
// Variable-font weight breathing. Each word pulses wght 100→900→100 via CSS
// font-variation-settings. onAnimationIteration fires at cycle start — that's
// when the word + font swap (always at the lightest/thinnest moment).
// Google Fonts are injected into <head> once per family via loadGoogleFont().

function loadGoogleFont(family: string) {
  if (typeof document === 'undefined') return;
  const id = `gf-${family.replace(/\s+/g, '-').toLowerCase()}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id   = id;
  link.rel  = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@100..900&display=swap`;
  document.head.appendChild(link);
}

function BreatheText({
  word = 'beauty',
  fonts = [
    { family: 'Cormorant Garamond', color: '#f0e6d3' },
    { family: 'Bodoni Moda',        color: '#c4b5fd' },
    { family: 'Fraunces',           color: '#6ee7f7' },
    { family: 'DM Serif Display',   color: '#fda4af' },
  ] as { family: string; color?: string }[],
  breatheDuration = 3,
  fontSize = 'clamp(6vw, 13vw, 12rem)',
  background = '#000000',
  className = '',
  style,
}: {
  word?: string;
  fonts?: { family: string; color?: string }[];
  breatheDuration?: number;
  fontSize?: string;
  background?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const uid = React.useRef(`bt-${Math.random().toString(36).slice(2, 7)}`).current;
  const ITALIC = new Set(['Cormorant Garamond','Bodoni Moda','Fraunces','Playfair Display','Crimson Pro','DM Serif Display']);

  useEffect(() => {
    fonts.forEach((f) => loadGoogleFont(f.family));
  }, [fonts]);

  // Each font gets one breath cycle (breatheDuration seconds).
  // Total cycle = breatheDuration * fonts.length
  const total = breatheDuration * fonts.length;
  const step  = 100 / fonts.length; // % of total cycle each font occupies
  const fade  = (0.3 / total) * 100; // fade takes 0.3s expressed as % of total

  // Build per-font keyframes:
  // Each font is visible only during its window, fading in/out at edges.
  // The breathe (wght) animation runs at breatheDuration period continuously —
  // all spans share the same breathe keyframe so they stay in sync.
  const opacityKeyframes = fonts.map((_, i) => {
    const start = i * step;
    const end   = start + step;
    // visible window with small fade in/out
    const fadeIn  = start + fade;
    const fadeOut = end - fade;
    return `
      @keyframes ${uid}-opacity-${i} {
        0%              { opacity: 0; }
        ${start.toFixed(2)}%   { opacity: 0; }
        ${fadeIn.toFixed(2)}%  { opacity: 1; }
        ${fadeOut.toFixed(2)}% { opacity: 1; }
        ${end.toFixed(2)}%     { opacity: 0; }
        100%            { opacity: 0; }
      }
    `;
  }).join('\n');

  return (
    <div
      className={className}
      style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background, width: '100%', height: '100%', ...style }}
    >
      <style>{`
        @keyframes ${uid}-breathe {
          0%   { font-variation-settings: 'wght' 100; }
          50%  { font-variation-settings: 'wght' 900; }
          100% { font-variation-settings: 'wght' 100; }
        }
        ${opacityKeyframes}
        .${uid}-word {
          position: absolute;
          font-size: ${fontSize};
          text-align: center;
          line-height: 1;
          user-select: none;
          letter-spacing: -0.03em;
          will-change: font-variation-settings, opacity;
        }
      `}</style>

      {fonts.map((f, i) => (
        <span
          key={i}
          className={`${uid}-word`}
          style={{
            fontFamily: `'${f.family}', serif`,
            color: f.color ?? '#fff',
            fontStyle: ITALIC.has(f.family) ? 'italic' : 'normal',
            // Each span: breathe loops at breatheDuration, opacity loops at total
            // Breathe delay = -i*breatheDuration so each font starts at wght 100
            // (all breathe animations are in phase — same wght at any given moment)
            animation: [
              `${uid}-breathe ${breatheDuration}s cubic-bezier(0.45,0,0.55,1) infinite`,
              `${uid}-opacity-${i} ${total}s linear infinite`,
            ].join(', '),
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
}

// ── AscendText ────────────────────────────────────────────────────────────────
function AscendText({
  text = 'Build something beautiful today',
  wordDelay = 0.12,
  duration = 0.7,
  holdMs = 1800,
  fontSize = 'clamp(1.8rem, 4vw, 3.5rem)',
  color = '#ffffff',
  background = 'transparent',
  className = '',
  style,
  loop = false,
}: {
  text?: string;
  wordDelay?: number;
  duration?: number;
  holdMs?: number;
  fontSize?: string;
  color?: string;
  background?: string;
  className?: string;
  style?: React.CSSProperties;
  loop?: boolean;
}) {
  const words = text.split(' ');
  const [key, setKey] = useState(0);
  const mounted = useRef(true);

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  // Total animation duration: last word finishes at (words.length - 1) * wordDelay + duration
  const totalAnimMs = ((words.length - 1) * wordDelay + duration) * 1000;

  useEffect(() => {
    if (!loop) return;
    const restart = () => {
      if (!mounted.current) return;
      setTimeout(() => {
        if (!mounted.current) return;
        setKey(k => k + 1);
      }, holdMs);
    };
    const t = setTimeout(restart, totalAnimMs + holdMs);
    return () => clearTimeout(t);
  }, [key, loop, totalAnimMs, holdMs]);

  const uid = React.useRef(`asc-${Math.random().toString(36).slice(2, 7)}`).current;

  return (
    <div
      className={className}
      style={{ background, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', ...style }}
    >
      <style>{`
        @keyframes ${uid}-ascend {
          from {
            opacity: 0;
            transform: translateY(44px);
            filter: blur(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0px);
            filter: blur(0px);
          }
        }
      `}</style>
      <p
        key={key}
        style={{
          fontSize,
          color,
          fontWeight: 600,
          lineHeight: 1.35,
          textAlign: 'center',
          margin: 0,
          padding: '0 1.5rem',
          letterSpacing: '-0.02em',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.28em',
          justifyContent: 'center',
          alignItems: 'flex-end',
        }}
      >
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: 0,
              animation: `${uid}-ascend ${duration}s cubic-bezier(0.16, 1, 0.3, 1) forwards`,
              animationDelay: `${i * wordDelay}s`,
            }}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}

// ── BurstText ─────────────────────────────────────────────────────────────────
function BurstText({
  text = 'Ship it. Now.',
  stagger = 0.09,
  duration = 0.55,
  holdMs = 2000,
  fontSize = 'clamp(2rem, 5vw, 4.5rem)',
  color = '#ffffff',
  background = 'transparent',
  fontWeight = 800,
  loop = false,
  className = '',
  style,
}: {
  text?: string;
  stagger?: number;
  duration?: number;
  holdMs?: number;
  fontSize?: string;
  color?: string;
  background?: string;
  fontWeight?: number | string;
  loop?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const words = text.split(' ');
  const [key, setKey] = useState(0);
  const mounted = useRef(true);
  const uid = React.useRef(`burst-${Math.random().toString(36).slice(2, 7)}`).current;

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const totalAnimMs = ((words.length - 1) * stagger + duration) * 1000;

  useEffect(() => {
    if (!loop) return;
    const t = setTimeout(() => {
      if (!mounted.current) return;
      setKey(k => k + 1);
    }, totalAnimMs + holdMs);
    return () => clearTimeout(t);
  }, [key, loop, totalAnimMs, holdMs]);

  return (
    <div
      className={className}
      style={{ background, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', ...style }}
    >
      <style>{`
        @keyframes ${uid}-burst {
          0%   { opacity: 0; transform: scale(0.55); filter: blur(12px); }
          60%  { opacity: 1; transform: scale(1.06); filter: blur(0px); }
          80%  { transform: scale(0.97); }
          100% { opacity: 1; transform: scale(1);    filter: blur(0px); }
        }
      `}</style>
      <p
        key={key}
        style={{
          fontSize, color, fontWeight,
          lineHeight: 1.2, textAlign: 'center',
          margin: 0, padding: '0 1.5rem',
          letterSpacing: '-0.03em',
          display: 'flex', flexWrap: 'wrap',
          gap: '0.3em', justifyContent: 'center', alignItems: 'center',
        }}
      >
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: 0,
              animation: `${uid}-burst ${duration}s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              animationDelay: `${(i * stagger).toFixed(3)}s`,
            }}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}

// ── WipeText ──────────────────────────────────────────────────────────────────
function WipeText({
  text = 'Intelligence in every word',
  direction = 'left' as 'left' | 'right' | 'up' | 'down',
  stagger = 0.08,
  duration = 0.6,
  holdMs = 1800,
  fontSize = 'clamp(1.8rem, 4vw, 3.5rem)',
  color = '#ffffff',
  background = 'transparent',
  fontWeight = 700,
  loop = false,
  className = '',
  style,
}: {
  text?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
  stagger?: number;
  duration?: number;
  holdMs?: number;
  fontSize?: string;
  color?: string;
  background?: string;
  fontWeight?: number | string;
  loop?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const words = text.split(' ');
  const [key, setKey] = useState(0);
  const mounted = useRef(true);
  const uid = React.useRef(`wipe-${Math.random().toString(36).slice(2, 7)}`).current;

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const totalAnimMs = ((words.length - 1) * stagger + duration) * 1000;

  useEffect(() => {
    if (!loop) return;
    const t = setTimeout(() => {
      if (!mounted.current) return;
      setKey(k => k + 1);
    }, totalAnimMs + holdMs);
    return () => clearTimeout(t);
  }, [key, loop, totalAnimMs, holdMs]);

  // clip-path wipe: start fully clipped, end fully revealed
  const clipStart: Record<string, string> = {
    left:  'inset(0 100% 0 0)',
    right: 'inset(0 0 0 100%)',
    up:    'inset(100% 0 0 0)',
    down:  'inset(0 0 100% 0)',
  };

  return (
    <div
      className={className}
      style={{ background, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', ...style }}
    >
      <style>{`
        @keyframes ${uid}-wipe {
          from { clip-path: ${clipStart[direction]}; }
          to   { clip-path: inset(0 0 0 0); }
        }
      `}</style>
      <p
        key={key}
        style={{
          fontSize, color, fontWeight,
          lineHeight: 1.3, textAlign: 'center',
          margin: 0, padding: '0 1.5rem',
          letterSpacing: '-0.02em',
          display: 'flex', flexWrap: 'wrap',
          gap: '0.28em', justifyContent: 'center', alignItems: 'center',
        }}
      >
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              clipPath: clipStart[direction],
              animation: `${uid}-wipe ${duration}s cubic-bezier(0.76, 0, 0.24, 1) forwards`,
              animationDelay: `${(i * stagger).toFixed(3)}s`,
            }}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}

// ── RollText ──────────────────────────────────────────────────────────────────
function RollText({
  text = 'Roll into the future now',
  stagger = 0.1,
  duration = 0.65,
  holdMs = 1800,
  fontSize = 'clamp(1.8rem, 4vw, 3.5rem)',
  color = '#ffffff',
  background = 'transparent',
  fontWeight = 700,
  loop = false,
  className = '',
  style,
}: {
  text?: string;
  stagger?: number;
  duration?: number;
  holdMs?: number;
  fontSize?: string;
  color?: string;
  background?: string;
  fontWeight?: number | string;
  loop?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const words = text.split(' ');
  const [key, setKey] = useState(0);
  const mounted = useRef(true);
  const uid = React.useRef(`roll-${Math.random().toString(36).slice(2, 7)}`).current;

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const totalAnimMs = ((words.length - 1) * stagger + duration) * 1000;

  useEffect(() => {
    if (!loop) return;
    const t = setTimeout(() => {
      if (!mounted.current) return;
      setKey(k => k + 1);
    }, totalAnimMs + holdMs);
    return () => clearTimeout(t);
  }, [key, loop, totalAnimMs, holdMs]);

  return (
    <div
      className={className}
      style={{ background, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', perspective: '800px', ...style }}
    >
      <style>{`
        @keyframes ${uid}-roll {
          0% {
            opacity: 0;
            transform: translateY(60%) rotateX(-90deg);
          }
          60% {
            opacity: 1;
            transform: translateY(-4%) rotateX(8deg);
          }
          80% {
            transform: translateY(2%) rotateX(-3deg);
          }
          100% {
            opacity: 1;
            transform: translateY(0%) rotateX(0deg);
          }
        }
      `}</style>
      <p
        key={key}
        style={{
          fontSize, color, fontWeight,
          lineHeight: 1.3, textAlign: 'center',
          margin: 0, padding: '0 1.5rem',
          letterSpacing: '-0.02em',
          display: 'flex', flexWrap: 'wrap',
          gap: '0.28em', justifyContent: 'center', alignItems: 'center',
          transformStyle: 'preserve-3d',
        }}
      >
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: 0,
              transformOrigin: 'center bottom',
              transformStyle: 'preserve-3d',
              animation: `${uid}-roll ${duration}s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
              animationDelay: `${(i * stagger).toFixed(3)}s`,
            }}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  );
}

// ── 18. PanText ─────────────────────────────────────────────────────────────────
function PanText({ text, direction = 'left', stagger = 0.09, duration = 0.6, holdMs = 1800, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 700, loop = false, className = '', style }: { text: string; direction?: 'left' | 'right'; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`pan-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  const isRTL = direction === 'right';
  const startX = isRTL ? '120px' : '-120px';

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            transform: translateX(${startX});
            opacity: 0;
          }
          100% {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
              animationDelay: `${i * stagger}s`,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 19. PopText ─────────────────────────────────────────────────────────────────
function PopText({ text, stagger = 0.08, duration = 0.5, holdMs = 1800, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 800, loop = false, className = '', style }: { text: string; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`pop-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          70% {
            transform: scale(1.15);
            opacity: 1;
          }
          85% {
            transform: scale(0.95);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
              animationDelay: `${i * stagger}s`,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 20. FadeText ────────────────────────────────────────────────────────────────
function FadeText({ text, stagger = 0.1, duration = 0.7, holdMs = 2000, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 600, loop = false, className = '', style }: { text: string; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`fade-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s ease-out forwards`,
              animationDelay: `${i * stagger}s`,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 21. RiseText ────────────────────────────────────────────────────────────────
function RiseText({ text, stagger = 0.1, duration = 0.8, holdMs = 1800, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 600, loop = false, className = '', style }: { text: string; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`rise-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            transform: translateY(30px);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
              animationDelay: `${i * stagger}s`,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 22. SplitText ───────────────────────────────────────────────────────────────
function SplitText({ text, stagger = 0.12, duration = 0.6, holdMs = 1800, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 700, loop = false, className = '', style }: { text: string; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`split-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            transform: scaleX(0);
            opacity: 0;
          }
          100% {
            transform: scaleX(1);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
              animationDelay: `${i * stagger}s`,
              display: 'inline-block',
              transformOrigin: 'center',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 23. ScrambleText ────────────────────────────────────────────────────────────
function ScrambleText({ text, charDelay = 40, staggerMs = 30, scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%', holdMs = 2000, fontSize = 24, color = '#00ff88', background = 'transparent', fontWeight = 700, loop = false, className, style }: { text: string; charDelay?: number; staggerMs?: number; scrambleChars?: string; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [displayText, setDisplayText] = useState(text.split('').map(() => ''));
  const [key, setKey] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const cleanupTimers = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    timeoutsRef.current.forEach((t) => clearTimeout(t));
    timeoutsRef.current = [];
  };

  useEffect(() => {
    cleanupTimers();
    setDisplayText(text.split('').map(() => ''));

    const chars = text.split('');
    const numFrames = 8;

    chars.forEach((realChar, charIndex) => {
      const startTime = charIndex * staggerMs;

      const timeout = setTimeout(() => {
        let frame = 0;

        const interval = setInterval(() => {
          if (frame < numFrames) {
            setDisplayText((prev) => {
              const updated = [...prev];
              updated[charIndex] = scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
              return updated;
            });
            frame++;
          } else {
            setDisplayText((prev) => {
              const updated = [...prev];
              updated[charIndex] = realChar;
              return updated;
            });
            clearInterval(interval);
          }
        }, charDelay);

        timeoutsRef.current.push(interval as unknown as NodeJS.Timeout);
      }, startTime);

      timeoutsRef.current.push(timeout);
    });

    if (loop) {
      const totalTime = chars.length * staggerMs + numFrames * charDelay + holdMs;
      const resetTimeout = setTimeout(() => {
        setKey((k) => k + 1);
      }, totalTime);
      timeoutsRef.current.push(resetTimeout);
    }

    return cleanupTimers;
  }, [key, text, charDelay, staggerMs, scrambleChars, holdMs, loop]);

  return (
    <div
      key={key}
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        background,
      }}
    >
      <span style={{
        fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
        fontWeight,
        color,
        fontFamily: 'monospace',
      }}>{displayText.join('')}</span>
    </div>
  );
}

// ── 24. StampText ───────────────────────────────────────────────────────────────
function StampText({ text, mode = 'all', stagger = 0.04, duration = 0.3, holdMs = 2000, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 900, loop = false, className = '', style }: { text: string; mode?: 'all' | 'word'; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`stamp-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = mode === 'all' ? duration : words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            transform: scale(2.5);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {mode === 'all' ? (
          <span
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
              display: 'inline-block',
            }}
          >
            {text}
          </span>
        ) : (
          words.map((word, i) => (
            <span
              key={i}
              style={{
                fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
                fontWeight,
                color,
                animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                animationDelay: `${i * stagger}s`,
                display: 'inline-block',
              }}
            >
              {word}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

// ── 25. GlitchText ──────────────────────────────────────────────────────────────
function GlitchText({ text, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 800, glitchInterval = 3000, glitchDuration = 600, loop = false, className, style }: { text: string; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; glitchInterval?: number; glitchDuration?: number; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [isGlitching, setIsGlitching] = useState(false);
  const [glitchOffset, setGlitchOffset] = useState({ x: 0, y: 0 });
  const [displayText, setDisplayText] = useState(text);
  const uid = useRef(`glitch-${Math.random().toString(36).slice(2, 7)}`).current;
  const intervalsRef = useRef<NodeJS.Timeout[]>([]);

  const cleanupTimers = () => {
    intervalsRef.current.forEach((t) => clearTimeout(t));
    intervalsRef.current = [];
  };

  useEffect(() => {
    cleanupTimers();
    const chars = text.split('');

    const startGlitch = () => {
      setIsGlitching(true);
      setDisplayText(text);

      let glitchFrame = 0;
      const glitchTimer = setInterval(() => {
        if (glitchFrame % 2 === 0) {
          const randomChars = chars.map(() =>
            Math.random() > 0.3 ? String.fromCharCode(33 + Math.floor(Math.random() * 93)) : ''
          );
          setDisplayText(randomChars.join(''));
          setGlitchOffset({
            x: (Math.random() - 0.5) * 8,
            y: (Math.random() - 0.5) * 4,
          });
        } else {
          setDisplayText(text);
          setGlitchOffset({ x: 0, y: 0 });
        }
        glitchFrame++;

        if (glitchFrame * 50 > glitchDuration) {
          clearInterval(glitchTimer);
          setIsGlitching(false);
          setDisplayText(text);
          setGlitchOffset({ x: 0, y: 0 });
        }
      }, 50);

      intervalsRef.current.push(glitchTimer as unknown as NodeJS.Timeout);
    };

    if (loop) {
      const mainLoop = setInterval(startGlitch, glitchInterval);
      intervalsRef.current.push(mainLoop as unknown as NodeJS.Timeout);
      startGlitch();
    }

    return cleanupTimers;
  }, [text, glitchInterval, glitchDuration, loop]);

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        background,
      }}
    >
      <div style={{
        fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
        fontWeight,
        fontFamily: 'monospace',
        position: 'relative',
      }}>
      <style>{`
        @keyframes ${uid}-red {
          0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% {
            text-shadow: -3px 0 #ff0055, 3px 0 #0088ff;
          }
          20%, 24%, 55% {
            text-shadow: 3px 0 #ff0055, -3px 0 #0088ff;
          }
        }
        .glitch-active {
          animation: ${uid}-red 0.08s infinite;
        }
      `}</style>
      <span
        style={{
          color,
          transform: `translate(${glitchOffset.x}px, ${glitchOffset.y}px)`,
          transition: 'transform 0.05s',
          display: 'inline-block',
        }}
        className={isGlitching ? 'glitch-active' : ''}
      >
        {displayText}
      </span>
      </div>
    </div>
  );
}

// ── 26. RevealText ──────────────────────────────────────────────────────────────
function RevealText({ text, barColor = '#ffffff', stagger = 0.12, duration = 0.55, holdMs = 1800, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 700, loop = false, className = '', style }: { text: string; barColor?: string; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`reveal-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <div
            key={i}
            style={{
              position: 'relative',
              overflow: 'hidden',
              display: 'inline-block',
            }}
          >
            <span
              style={{
                fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
                fontWeight,
                color,
                display: 'inline-block',
              }}
            >
              {word}
            </span>
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: barColor,
                animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
                animationDelay: `${i * stagger}s`,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 27. FocusText ───────────────────────────────────────────────────────────────
function FocusText({ text, stagger = 0.12, duration = 0.8, holdMs = 1800, fontSize = 24, color = '#ffffff', background = 'transparent', fontWeight = 600, loop = false, className = '', style }: { text: string; stagger?: number; duration?: number; holdMs?: number; fontSize?: string | number; color?: string; background?: string; fontWeight?: number | string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [key, setKey] = useState(0);
  const uid = useRef(`focus-${Math.random().toString(36).slice(2, 7)}`).current;

  const words = text.split(' ');
  const totalDuration = words.length * stagger + duration;

  useEffect(() => {
    if (!loop) return;
    const timer = setTimeout(() => setKey((k) => k + 1), (totalDuration + holdMs / 1000) * 1000);
    return () => clearTimeout(timer);
  }, [key, loop, totalDuration, holdMs]);

  return (
    <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background, ...style }}>
      <style>{`
        @keyframes ${uid} {
          0% {
            filter: blur(12px);
            opacity: 0;
          }
          100% {
            filter: blur(0);
            opacity: 1;
          }
        }
      `}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25em' }}>
        {words.map((word, i) => (
          <span
            key={i}
            style={{
              fontSize: typeof fontSize === 'number' ? `${fontSize}px` : fontSize,
              fontWeight,
              color,
              animation: `${uid} ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) forwards`,
              animationDelay: `${i * stagger}s`,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 28. KineticText ────────────────────────────────────────────────────────────
function KineticText({ words = ['Build', 'Fast', 'Ship', 'Now'], sizes = ['clamp(1rem,2vw,1.5rem)', 'clamp(3rem,7vw,6rem)', 'clamp(1.5rem,3vw,2.5rem)', 'clamp(4rem,9vw,8rem)'], weights = [300, 900, 400, 800], colors = ['#ffffff44', '#ffffff', '#ffffff66', '#ffffff'], stagger = 0.15, duration = 0.7, holdMs = 2000, background = '#000', loop = false, className, style }: { words?: string[]; sizes?: string[]; weights?: number[]; colors?: string[]; stagger?: number; duration?: number; holdMs?: number; background?: string; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const uid = useRef(`kinetic-${Math.random().toString(36).slice(2, 7)}`).current;
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!loop) return;

    const totalDuration = words.length * stagger * 1000 + duration * 1000 + holdMs;
    const timer = setTimeout(() => setKey((k) => k + 1), totalDuration);
    return () => clearTimeout(timer);
  }, [words.length, stagger, duration, holdMs, loop]);

  const keyframeStyles = `
    @keyframes ${uid}-fadeRise {
      0% {
        opacity: 0;
        transform: translateY(24px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;

  return (
    <div
      key={key}
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.5em',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}>
      <style>{keyframeStyles}</style>
      {words.map((word, i) => {
        const sizeIdx = i % sizes.length;
        const weightIdx = i % weights.length;
        const colorIdx = i % colors.length;
        const delayMs = i * stagger * 1000;

        return (
          <div
            key={`${i}-${key}`}
            style={{
              fontSize: sizes[sizeIdx],
              fontWeight: weights[weightIdx],
              color: colors[colorIdx],
              lineHeight: 1.1,
              animation: `${uid}-fadeRise ${duration}s cubic-bezier(0.34, 1.56, 0.64, 1) ${delayMs}ms forwards`,
              opacity: 0,
              marginTop: `${(i % 3) * 0.5}em`,
              whiteSpace: 'nowrap',
            }}
          >
            {word}
          </div>
        );
      })}
      </div>
    </div>
  );
}

// ── 29. MorphText ───────────────────────────────────────────────────────────────
function MorphText({ words = ['Generate', 'Stream', 'Deploy', 'Scale'], holdMs = 2000, transitionMs = 600, fontSize, color = '#ffffff', background = 'transparent', fontWeight = 700, loop = true, className, style }: { words?: string[]; holdMs?: number; transitionMs?: number; fontSize?: string; color?: string; background?: string; fontWeight?: number; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [index, setIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (!loop && index >= words.length) return;

    const timer = setTimeout(() => {
      setIsTransitioning(true);
      const nextTimer = setTimeout(() => {
        setIndex((prev) => (loop ? (prev + 1) % words.length : prev + 1));
        setIsTransitioning(false);
      }, transitionMs);
      return () => clearTimeout(nextTimer);
    }, holdMs);

    return () => clearTimeout(timer);
  }, [index, holdMs, transitionMs, loop, words.length]);

  const currentWord = words[index % words.length];
  const nextWord = words[(index + 1) % words.length];

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <div style={{
        position: 'relative',
        minHeight: '1.5em',
        minWidth: '200px',
        textAlign: 'center',
      }}>
      {/* Current word fading out */}
      <span
        style={{
          position: 'absolute',
          fontSize,
          fontWeight,
          color,
          lineHeight: 1.4,
          transition: `opacity ${transitionMs}ms ease-out, filter ${transitionMs}ms ease-out`,
          opacity: isTransitioning ? 0 : 1,
          filter: isTransitioning ? 'blur(6px)' : 'blur(0px)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        {currentWord}
      </span>

      {/* Next word fading in */}
      <span
        style={{
          position: 'absolute',
          fontSize,
          fontWeight,
          color,
          lineHeight: 1.4,
          transition: `opacity ${transitionMs}ms ease-in, filter ${transitionMs}ms ease-in`,
          opacity: isTransitioning ? 1 : 0,
          filter: isTransitioning ? 'blur(0px)' : 'blur(6px)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        {nextWord}
      </span>

      {/* Invisible placeholder for layout stability */}
      <span
        style={{
          fontSize,
          fontWeight,
          color: 'transparent',
          lineHeight: 1.4,
          whiteSpace: 'nowrap',
          visibility: 'hidden',
        }}
      >
        {currentWord}
      </span>
      </div>
    </div>
  );
}

// ── 30. PulseText ───────────────────────────────────────────────────────────────
function PulseText({ text, fontSize = 'clamp(1.5rem, 3vw, 2.5rem)', color = '#ffffff', background = 'transparent', fontWeight = 700, pulseDuration = 2, pulseScale = 1.05, className, style }: { text: string; fontSize?: string; color?: string; background?: string; fontWeight?: number; pulseDuration?: number; pulseScale?: number; className?: string; style?: React.CSSProperties }) {
  const uid = useRef(`pulse-${Math.random().toString(36).slice(2, 7)}`).current;

  const keyframeStyles = `
    @keyframes ${uid}-heartbeat {
      0% {
        transform: scale(1);
      }
      25% {
        transform: scale(${pulseScale});
      }
      50% {
        transform: scale(1);
      }
      75% {
        transform: scale(${pulseScale});
      }
      100% {
        transform: scale(1);
      }
    }
  `;

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <style>{keyframeStyles}</style>
      <span style={{
        fontSize,
        fontWeight,
        color,
        animation: `${uid}-heartbeat ${pulseDuration}s ease-in-out infinite`,
        transformOrigin: 'center',
        display: 'inline-block',
      }}>{text}</span>
    </div>
  );
}

// ── 31. NeonText ────────────────────────────────────────────────────────────────
function NeonText({ text, neonColor = '#ff00ff', fontSize = 'clamp(2rem, 5vw, 4rem)', fontWeight = 700, background = '#000', flicker = true, className, style }: { text: string; neonColor?: string; fontSize?: string; fontWeight?: number; background?: string; flicker?: boolean; className?: string; style?: React.CSSProperties }) {
  const uid = useRef(`neon-${Math.random().toString(36).slice(2, 7)}`).current;
  const [isPoweringOn, setIsPoweringOn] = useState(true);

  useEffect(() => {
    if (!isPoweringOn) return;
    const timer = setTimeout(() => setIsPoweringOn(false), 2000);
    return () => clearTimeout(timer);
  }, [isPoweringOn]);

  const keyframeStyles = `
    @keyframes ${uid}-powerOn {
      0%, 5%, 10%, 15% {
        text-shadow: none;
        opacity: 0;
      }
      20%, 25%, 30%, 35% {
        text-shadow:
          0 0 4px ${neonColor},
          0 0 8px ${neonColor},
          0 0 16px ${neonColor};
        opacity: 0.8;
      }
      40%, 45%, 50%, 55% {
        text-shadow: none;
        opacity: 0;
      }
      60%, 65%, 70% {
        text-shadow:
          0 0 4px ${neonColor},
          0 0 8px ${neonColor},
          0 0 16px ${neonColor},
          0 0 32px ${neonColor};
        opacity: 1;
      }
      75%, 80%, 85%, 90%, 95%, 100% {
        text-shadow:
          0 0 4px ${neonColor},
          0 0 8px ${neonColor},
          0 0 16px ${neonColor},
          0 0 32px ${neonColor},
          0 0 64px ${neonColor};
        opacity: 1;
      }
    }

    @keyframes ${uid}-flicker {
      0%, 1%, 3%, 5%, 7%, 12%, 15%, 18%, 20%, 25% {
        text-shadow:
          0 0 4px ${neonColor},
          0 0 8px ${neonColor},
          0 0 16px ${neonColor},
          0 0 32px ${neonColor},
          0 0 64px ${neonColor};
        opacity: 1;
      }
      2%, 4%, 6%, 8%, 10%, 13%, 16%, 19%, 21%, 24% {
        text-shadow:
          0 0 4px ${neonColor},
          0 0 8px ${neonColor},
          0 0 16px ${neonColor},
          0 0 32px ${neonColor},
          0 0 48px ${neonColor};
        opacity: 0.85;
      }
      11%, 14%, 17%, 22%, 23% {
        text-shadow:
          0 0 2px ${neonColor},
          0 0 4px ${neonColor},
          0 0 8px ${neonColor};
        opacity: 0.3;
      }
    }
  `;

  const animationName = isPoweringOn ? `${uid}-powerOn` : flicker ? `${uid}-flicker` : 'none';
  const animationDuration = isPoweringOn ? '2.5s' : flicker ? '4s' : 'auto';

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <div style={{
        fontSize,
        fontWeight,
        color: neonColor,
        animation: `${animationName} ${animationDuration} ${isPoweringOn ? 'ease-in-out' : 'linear'} ${flicker && !isPoweringOn ? 'infinite' : 'forwards'}`,
        textShadow: isPoweringOn
          ? 'none'
          : `
            0 0 4px ${neonColor},
            0 0 8px ${neonColor},
            0 0 16px ${neonColor},
            0 0 32px ${neonColor},
            0 0 64px ${neonColor}
          `,
        letterSpacing: '0.05em',
      }}
    >
      <style>{keyframeStyles}</style>
      {text}
      </div>
    </div>
  );
}

// ── 32. WaveText ────────────────────────────────────────────────────────────────
function WaveText({ text, charDelay = 0.05, waveDuration = 1.2, waveHeight = 12, fontSize = 'clamp(1.5rem, 3vw, 2.5rem)', color = '#ffffff', background = 'transparent', fontWeight = 600, className, style }: { text: string; charDelay?: number; waveDuration?: number; waveHeight?: number; fontSize?: string; color?: string; background?: string; fontWeight?: number; className?: string; style?: React.CSSProperties }) {
  const uid = useRef(`wave-${Math.random().toString(36).slice(2, 7)}`).current;

  const keyframeStyles = `
    @keyframes ${uid}-wave {
      0% {
        transform: translateY(0);
      }
      25% {
        transform: translateY(-${waveHeight}px);
      }
      50% {
        transform: translateY(0);
      }
      75% {
        transform: translateY(${waveHeight}px);
      }
      100% {
        transform: translateY(0);
      }
    }
  `;

  const chars = text.split('');

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <style>{keyframeStyles}</style>
      <span style={{ fontSize, fontWeight, color, lineHeight: 1.4 }}>
      {chars.map((char, i) => (
        <span
          key={`${i}-${char}`}
          style={{
            display: 'inline-block',
            animation: `${uid}-wave ${waveDuration}s ease-in-out infinite`,
            animationDelay: `${i * charDelay}s`,
            transformOrigin: 'center bottom',
          }}
        >
          {char === ' ' ? ' ' : char}
        </span>
      ))}
      </span>
    </div>
  );
}

// ── 33. GradientCycleText ───────────────────────────────────────────────────────
function GradientCycleText({ text, colors = ['#ff0080', '#7928ca', '#0070f3', '#00dfd8', '#ff0080'], duration = 4, fontSize = 'clamp(2rem, 5vw, 4rem)', fontWeight = 800, background = '#000', className, style }: { text: string; colors?: string[]; duration?: number; fontSize?: string; fontWeight?: number; background?: string; className?: string; style?: React.CSSProperties }) {
  const uid = useRef(`gradient-${Math.random().toString(36).slice(2, 7)}`).current;

  const gradientString = `linear-gradient(90deg, ${colors.join(', ')})`;

  const keyframeStyles = `
    @keyframes ${uid}-gradientShift {
      0% {
        background-position: 0% center;
      }
      100% {
        background-position: 200% center;
      }
    }
  `;

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <style>{keyframeStyles}</style>
      <span
        style={{
          fontSize,
          fontWeight,
          background: gradientString,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          backgroundSize: '200% auto',
          animation: `${uid}-gradientShift ${duration}s linear infinite`,
          display: 'inline-block',
          lineHeight: 1.2,
        }}
      >
        {text}
      </span>
    </div>
  );
}

// ── 34. ThinkingText ────────────────────────────────────────────────────────────
function ThinkingText({ phrases = ['Thinking', 'Processing', 'Almost there', 'One moment'], dotCount = 3, dotSpeed = 400, phraseHoldMs = 2000, fontSize = 'clamp(1rem, 2vw, 1.25rem)', color = '#ffffff99', background = 'transparent', fontWeight = 500, className, style }: { phrases?: string[]; dotCount?: number; dotSpeed?: number; phraseHoldMs?: number; fontSize?: string; color?: string; background?: string; fontWeight?: number; className?: string; style?: React.CSSProperties }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [visibleDots, setVisibleDots] = useState(0);

  useEffect(() => {
    if (visibleDots >= dotCount) {
      const timer = setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
        setVisibleDots(0);
      }, phraseHoldMs - (dotCount * dotSpeed));
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setVisibleDots((prev) => prev + 1);
    }, dotSpeed);
    return () => clearTimeout(timer);
  }, [visibleDots, dotCount, dotSpeed, phraseHoldMs, phrases.length]);

  const currentPhrase = phrases[phraseIndex];
  const dots = '.'.repeat(visibleDots);

  return (
    <div
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <div style={{ fontSize, fontWeight, color, minWidth: '180px', textAlign: 'center' }}>
      <span
        style={{
          transition: 'opacity 0.3s ease-in-out',
          opacity: visibleDots === 0 ? 0.7 : 1,
        }}
      >
        {currentPhrase}
        <span style={{ fontWeight: 600, letterSpacing: '0.1em' }}>
          {dots}
        </span>
      </span>
      </div>
    </div>
  );
}

// ── 35. StreamText ──────────────────────────────────────────────────────────────
function StreamText({ text, mode = 'char', speed = 40, holdMs = 1500, cursorChar = '▋', cursorColor = '#00ff00', fontSize = 'clamp(1rem, 2vw, 1.25rem)', color = '#ffffff', background = 'transparent', fontWeight = 400, loop = false, className, style }: { text: string; mode?: 'char' | 'word'; speed?: number; holdMs?: number; cursorChar?: string; cursorColor?: string; fontSize?: string; color?: string; background?: string; fontWeight?: number; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [displayCount, setDisplayCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [key, setKey] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const chunks = mode === 'char' ? text.split('') : text.split(/\s+/);
  const isFullyDisplayed = displayCount >= chunks.length;

  useEffect(() => {
    if (isFullyDisplayed && !isComplete) {
      setIsComplete(true);
      return;
    }

    if (isComplete && !loop) return;

    if (isComplete && loop) {
      const resetTimer = setTimeout(() => {
        setDisplayCount(0);
        setIsComplete(false);
        setKey((k) => k + 1);
      }, holdMs);
      return () => clearTimeout(resetTimer);
    }

    intervalRef.current = setInterval(() => {
      setDisplayCount((prev) => prev + 1);
    }, speed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [displayCount, chunks.length, isComplete, holdMs, loop, speed]);

  const displayedText = chunks.slice(0, displayCount).join(mode === 'char' ? '' : ' ');
  const showCursor = !isComplete || (isComplete && Math.floor(Date.now() / 530) % 2 === 0);

  return (
    <div
      key={key}
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <span style={{
        fontSize,
        fontWeight,
        color,
        fontFamily: mode === 'char' ? 'monospace' : 'inherit',
        lineHeight: 1.6,
      }}>
        {displayedText}
        {showCursor && (
          <span style={{ color: cursorColor, marginLeft: '2px', fontWeight: 'bold' }}>
            {cursorChar}
          </span>
        )}
      </span>
    </div>
  );
}

// ── 36. CountUp ─────────────────────────────────────────────────────────────────
function CountUp({ to, from = 0, duration = 2000, prefix = '', suffix = '', separator = ',', decimals = 0, easing = 'ease-out', fontSize = 'clamp(2rem, 4vw, 3.5rem)', color = '#ffffff', fontWeight = 800, loop = false, holdMs = 1500, className, style }: { to: number; from?: number; duration?: number; prefix?: string; suffix?: string; separator?: string; decimals?: number; easing?: 'linear' | 'ease-out' | 'spring'; fontSize?: string; color?: string; fontWeight?: number; loop?: boolean; holdMs?: number; className?: string; style?: React.CSSProperties }) {
  const [displayValue, setDisplayValue] = useState(from);
  const [isComplete, setIsComplete] = useState(false);
  const [key, setKey] = useState(0);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const easingFunctions = {
    linear: (t: number) => t,
    'ease-out': (t: number) => 1 - Math.pow(1 - t, 3),
    spring: (t: number) => {
      const s = 1.70158;
      const c3 = s + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
    },
  };

  const formatNumber = (num: number): string => {
    const fixed = num.toFixed(decimals);
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    const formatted = decimals > 0 ? parts.join('.') : parts[0];
    return `${prefix}${formatted}${suffix}`;
  };

  useEffect(() => {
    if (isComplete && !loop) return;

    if (isComplete && loop) {
      const resetTimer = setTimeout(() => {
        setDisplayValue(from);
        setIsComplete(false);
        startTimeRef.current = null;
        setKey((k) => k + 1);
      }, holdMs);
      return () => clearTimeout(resetTimer);
    }

    const easeFn = easingFunctions[easing];

    const animate = (now: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = now;
      }

      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = easeFn(progress);

      const currentValue = from + (to - from) * easeProgress;
      setDisplayValue(currentValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(to);
        setIsComplete(true);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [from, to, duration, easing, loop, holdMs, isComplete]);

  const formattedValue = formatNumber(displayValue);

  return (
    <div
      key={key}
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        ...style,
      }}
    >
      <span style={{ fontSize, fontWeight, color }}>{formattedValue}</span>
    </div>
  );
}

// ── 37. CursorText ──────────────────────────────────────────────────────────────
interface TextChunk {
  type: 'char' | 'pause';
  value: string;
  duration: number;
}

const parseText = (text: string, baseSpeed: number, pauseMs: number): TextChunk[] => {
  const chunks: TextChunk[] = [];
  const parts = text.split(/(\[pause\])/);

  for (const part of parts) {
    if (part === '[pause]') {
      chunks.push({ type: 'pause', value: '', duration: pauseMs });
    } else {
      for (const char of part) {
        const randomVar = (Math.random() - 0.5) * 40;
        chunks.push({
          type: 'char',
          value: char,
          duration: baseSpeed + randomVar,
        });
      }
    }
  }

  return chunks;
};

function CursorText({ text, baseSpeed = 65, pauseMs = 600, cursorChar = '|', blinkSpeed = 530, holdMs = 1500, fontSize = 'clamp(1rem, 2vw, 1.25rem)', color = '#ffffff', background = 'transparent', fontWeight = 500, loop = false, className, style }: { text: string; baseSpeed?: number; pauseMs?: number; cursorChar?: string; blinkSpeed?: number; holdMs?: number; fontSize?: string; color?: string; background?: string; fontWeight?: number; loop?: boolean; className?: string; style?: React.CSSProperties }) {
  const [displayedText, setDisplayedText] = useState('');
  const [chunkIndex, setChunkIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [key, setKey] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const blinkRef = useRef<NodeJS.Timeout | null>(null);
  const chunksRef = useRef<TextChunk[]>([]);

  useEffect(() => {
    chunksRef.current = parseText(text, baseSpeed, pauseMs);
  }, [text, baseSpeed, pauseMs]);

  useEffect(() => {
    if (isComplete && !loop) return;

    if (isComplete && loop) {
      const resetTimer = setTimeout(() => {
        setDisplayedText('');
        setChunkIndex(0);
        setIsComplete(false);
        setCursorVisible(true);
        setKey((k) => k + 1);
      }, holdMs);
      return () => clearTimeout(resetTimer);
    }

    if (chunkIndex >= chunksRef.current.length) {
      setIsComplete(true);
      return;
    }

    const chunk = chunksRef.current[chunkIndex];
    timeoutRef.current = setTimeout(() => {
      if (chunk.type === 'char') {
        setDisplayedText((prev) => prev + chunk.value);
      }
      setChunkIndex((prev) => prev + 1);
    }, chunk.duration);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [chunkIndex, isComplete, loop, holdMs, text]);

  useEffect(() => {
    blinkRef.current = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, blinkSpeed);

    return () => {
      if (blinkRef.current) clearInterval(blinkRef.current);
    };
  }, [blinkSpeed]);

  return (
    <div
      key={key}
      className={className}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        minHeight: 360,
        backgroundColor: background,
        }}
    >
      <span style={{
        fontSize,
        fontWeight,
        color,
        fontFamily: 'monospace',
        lineHeight: 1.6,
      }}>
        {displayedText}
      {cursorVisible && (
        <span style={{ opacity: 1, fontWeight: 'bold', marginLeft: '2px' }}>
          {cursorChar}
        </span>
      )}
      </span>
    </div>
  );
}


// ── 38. CinematicReveal ──────────────────────────────────────────────────────────
function CinematicReveal({ text = 'The Future Arrives', duration = 1.6, pauseDuration = 2000, loop = true, beamColor = '#ffffff', trailColor = 'rgba(255,255,255,0.08)', fontSize = 'clamp(2rem, 4vw, 3.5rem)', color = '#ffffff', fontWeight = 700, background = '#000', className = '', wrapperClassName = '', wrapperStyle, onCycleComplete }: { text?: string; duration?: number; pauseDuration?: number; loop?: boolean; beamColor?: string; trailColor?: string; fontSize?: string; color?: string; fontWeight?: number | string; background?: string; className?: string; wrapperClassName?: string; wrapperStyle?: React.CSSProperties; onCycleComplete?: () => void }) {
  const uid = useRef(`cr-${Math.random().toString(36).slice(2, 7)}`).current;
  const mountedRef = useRef(true);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  const beamX = useMotionValue(-0.1);
  const beamOpacity = useMotionValue(0);
  const textOpacity = useMotionValue(0);
  const clipPath = useTransform(beamX, (x: number) => {
    const pct = Math.max(0, Math.min(1, x)) * 100;
    return `inset(0 ${100 - pct}% 0 0)`;
  });
  const beamLeft = useTransform(beamX, (x: number) => `${Math.max(-5, Math.min(105, x * 100))}%`);

  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      beamX.set(-0.1); beamOpacity.set(0); textOpacity.set(0);
      await new Promise((r) => setTimeout(r, 200));
      if (!mountedRef.current) return;
      await animate(beamOpacity, 1, { duration: 0.15, ease: 'easeOut' });
      if (!mountedRef.current) return;
      await animate(beamX, 1.05, { duration, ease: [0.25, 0.1, 0.25, 1] });
      if (!mountedRef.current) return;
      animate(beamOpacity, 0, { duration: 0.4, ease: 'easeIn' });
      await animate(textOpacity, 1, { duration: 0.5, ease: 'easeOut' });
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, pauseDuration));
      if (!mountedRef.current) return;
      await animate(textOpacity, 0, { duration: 0.8, ease: 'easeIn' });
      if (!mountedRef.current) return;
      onCycleComplete?.();
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, duration, pauseDuration]);

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${wrapperClassName}`} style={{ background, minHeight: 360, ...wrapperStyle }}>
      <motion.div style={{ position: 'relative', clipPath }} className={className}>
        <span style={{ fontSize, fontWeight, color, letterSpacing: '-0.02em', lineHeight: 1.1, display: 'block', whiteSpace: 'nowrap' }}>{text}</span>
      </motion.div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <span style={{ fontSize, fontWeight, color: `${color}18`, letterSpacing: '-0.02em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{text}</span>
      </div>
      <motion.div style={{ position: 'absolute', top: 0, bottom: 0, left: beamLeft, width: '8%', opacity: beamOpacity, background: `linear-gradient(90deg, ${trailColor} 0%, ${beamColor}cc 40%, ${beamColor} 50%, ${beamColor}cc 60%, transparent 100%)`, pointerEvents: 'none', mixBlendMode: 'screen', willChange: 'transform, opacity' }} />
    </div>
  );
}

// ── 39. CinematicLetterbox ───────────────────────────────────────────────────────
function CinematicLetterbox({ text = 'A New Era Begins', subtitle, barHeight = '20%', barColor = '#000000', duration = 1.0, pauseDuration = 2200, loop = true, fontSize = 'clamp(1.5rem, 3vw, 2.5rem)', subtitleSize = 'clamp(0.6rem, 1.2vw, 0.85rem)', color = '#ffffff', background = '#0a0a0a', fontWeight = 300, className = '', wrapperClassName = '', wrapperStyle, onCycleComplete }: { text?: string; subtitle?: string; barHeight?: string; barColor?: string; duration?: number; pauseDuration?: number; loop?: boolean; fontSize?: string; subtitleSize?: string; color?: string; background?: string; fontWeight?: number | string; className?: string; wrapperClassName?: string; wrapperStyle?: React.CSSProperties; onCycleComplete?: () => void }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  const topBarY = useMotionValue(-100);
  const bottomBarY = useMotionValue(100);
  const textOpacity = useMotionValue(0);
  const textY = useMotionValue(12);

  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      topBarY.set(-100); bottomBarY.set(100); textOpacity.set(0); textY.set(12);
      await new Promise((r) => setTimeout(r, 150));
      if (!mountedRef.current) return;
      await Promise.all([
        animate(topBarY, 0, { duration, ease: [0.76, 0, 0.24, 1] }),
        animate(bottomBarY, 0, { duration, ease: [0.76, 0, 0.24, 1] }),
      ]);
      if (!mountedRef.current) return;
      await Promise.all([
        animate(textOpacity, 1, { duration: 0.7, ease: 'easeOut' }),
        animate(textY, 0, { duration: 0.7, ease: [0.16, 1, 0.3, 1] }),
      ]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, pauseDuration));
      if (!mountedRef.current) return;
      await Promise.all([
        animate(textOpacity, 0, { duration: 0.5, ease: 'easeIn' }),
        animate(textY, -8, { duration: 0.5, ease: 'easeIn' }),
      ]);
      if (!mountedRef.current) return;
      await Promise.all([
        animate(topBarY, -100, { duration: duration * 0.85, ease: [0.76, 0, 0.24, 1] }),
        animate(bottomBarY, 100, { duration: duration * 0.85, ease: [0.76, 0, 0.24, 1] }),
      ]);
      if (!mountedRef.current) return;
      onCycleComplete?.();
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 400)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, duration, pauseDuration]);

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${wrapperClassName}`} style={{ background, minHeight: 360, ...wrapperStyle }}>
      <motion.div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: barHeight, background: barColor, translateY: topBarY, zIndex: 10, willChange: 'transform' }} />
      <motion.div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: barHeight, background: barColor, translateY: bottomBarY, zIndex: 10, willChange: 'transform' }} />
      <motion.div className={className} style={{ opacity: textOpacity, y: textY, textAlign: 'center', zIndex: 5, willChange: 'transform, opacity' }}>
        <div style={{ fontSize, fontWeight, color, letterSpacing: '0.15em', textTransform: 'uppercase', lineHeight: 1.2 }}>{text}</div>
        {subtitle && <div style={{ fontSize: subtitleSize, color: `${color}88`, letterSpacing: '0.3em', textTransform: 'uppercase', marginTop: '0.6em', fontWeight: 400 }}>{subtitle}</div>}
      </motion.div>
    </div>
  );
}

// ── 40. CinematicGlare ───────────────────────────────────────────────────────────
function CinematicGlare({ text = 'OBSIDIAN', holdBeforeMs = 1000, glareDuration = 0.6, holdAfterMs = 2000, loop = true, glareColor = '#ffffff', fontSize = 'clamp(3rem, 7vw, 6rem)', color = '#ffffff', fontWeight = 800, background = '#000', letterSpacing = '0.08em', className = '', wrapperClassName = '', wrapperStyle, onCycleComplete }: { text?: string; holdBeforeMs?: number; glareDuration?: number; holdAfterMs?: number; loop?: boolean; glareColor?: string; fontSize?: string; color?: string; fontWeight?: number | string; background?: string; letterSpacing?: string; className?: string; wrapperClassName?: string; wrapperStyle?: React.CSSProperties; onCycleComplete?: () => void }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  const glareX = useMotionValue(-0.15);
  const glareOpacity = useMotionValue(0);
  const textBloom = useMotionValue(0);
  const glareLeft = useTransform(glareX, (x: number) => `${x * 100}%`);
  const textFilter = useTransform(textBloom, [0, 1], ['brightness(1)', 'brightness(2.5)']);

  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      glareX.set(-0.15); glareOpacity.set(0); textBloom.set(0);
      await new Promise((r) => setTimeout(r, holdBeforeMs));
      if (!mountedRef.current) return;
      glareOpacity.set(1);
      await Promise.all([
        animate(glareX, 1.15, { duration: glareDuration, ease: [0.4, 0, 0.6, 1] }),
        (async () => {
          await animate(textBloom, 1, { duration: glareDuration * 0.35, ease: 'easeOut' });
          if (!mountedRef.current) return;
          await animate(textBloom, 0, { duration: glareDuration * 0.65, ease: 'easeIn' });
        })(),
      ]);
      if (!mountedRef.current) return;
      glareOpacity.set(0);
      await new Promise((r) => setTimeout(r, holdAfterMs));
      if (!mountedRef.current) return;
      onCycleComplete?.();
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, holdBeforeMs, glareDuration, holdAfterMs]);

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${wrapperClassName}`} style={{ background, minHeight: 360, ...wrapperStyle }}>
      <motion.span className={className} style={{ fontSize, fontWeight, color, letterSpacing, lineHeight: 1, display: 'block', filter: textFilter, willChange: 'filter', position: 'relative', zIndex: 2 }}>{text}</motion.span>
      <motion.div style={{ position: 'absolute', top: '-20%', bottom: '-20%', left: glareLeft, width: '30%', transform: 'translateX(-50%) rotate(-15deg)', opacity: glareOpacity, background: `linear-gradient(90deg, transparent 0%, ${glareColor}08 15%, ${glareColor}40 30%, ${glareColor}cc 45%, ${glareColor} 50%, ${glareColor}cc 55%, ${glareColor}40 70%, ${glareColor}08 85%, transparent 100%)`, pointerEvents: 'none', mixBlendMode: 'screen', zIndex: 10, willChange: 'transform, opacity' }} />
      <motion.div style={{ position: 'absolute', top: 0, bottom: 0, left: glareLeft, width: '6%', transform: 'translateX(-50%)', opacity: glareOpacity, background: `linear-gradient(90deg, transparent, ${glareColor}88, ${glareColor}, ${glareColor}88, transparent)`, pointerEvents: 'none', mixBlendMode: 'screen', zIndex: 11, willChange: 'transform, opacity' }} />
    </div>
  );
}

// ── 41. CinematicSplit ───────────────────────────────────────────────────────────
function CinematicSplit({ text = 'ACTION', splitDistance = 80, slamDuration = 0.4, holdMs = 2000, loop = true, impactColor = 'rgba(255,255,255,0.85)', fontSize = 'clamp(3rem, 8vw, 7rem)', color = '#ffffff', fontWeight = 900, background = '#000', letterSpacing = '0.04em', className = '', wrapperClassName = '', wrapperStyle, onCycleComplete }: { text?: string; splitDistance?: number; slamDuration?: number; holdMs?: number; loop?: boolean; impactColor?: string; fontSize?: string; color?: string; fontWeight?: number | string; background?: string; letterSpacing?: string; className?: string; wrapperClassName?: string; wrapperStyle?: React.CSSProperties; onCycleComplete?: () => void }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  const topY = useMotionValue(-splitDistance);
  const bottomY = useMotionValue(splitDistance);
  const flashOpacity = useMotionValue(0);
  const containerOpacity = useMotionValue(0);
  const blurTop = useMotionValue(0);
  const blurBottom = useMotionValue(0);
  const filterTop = useTransform(blurTop, (b: number) => `blur(${b * 0.3}px)`);
  const filterBottom = useTransform(blurBottom, (b: number) => `blur(${b * 0.3}px)`);

  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      topY.set(-splitDistance); bottomY.set(splitDistance);
      flashOpacity.set(0); containerOpacity.set(0);
      blurTop.set(0); blurBottom.set(0);
      await new Promise((r) => setTimeout(r, 200));
      if (!mountedRef.current) return;
      await animate(containerOpacity, 1, { duration: 0.3, ease: 'easeOut' });
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, 300));
      if (!mountedRef.current) return;
      animate(blurTop, 8, { duration: slamDuration * 0.7, ease: 'easeIn' });
      animate(blurBottom, 8, { duration: slamDuration * 0.7, ease: 'easeIn' });
      await Promise.all([
        animate(topY, 0, { duration: slamDuration, ease: [0.55, 0, 1, 0.45] }),
        animate(bottomY, 0, { duration: slamDuration, ease: [0.55, 0, 1, 0.45] }),
      ]);
      if (!mountedRef.current) return;
      blurTop.set(0); blurBottom.set(0);
      flashOpacity.set(1);
      await animate(flashOpacity, 0, { duration: 0.25, ease: 'easeOut' });
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([
        animate(topY, -splitDistance * 0.6, { duration: 0.5, ease: [0.7, 0, 0.84, 0] }),
        animate(bottomY, splitDistance * 0.6, { duration: 0.5, ease: [0.7, 0, 0.84, 0] }),
        animate(containerOpacity, 0, { duration: 0.4, ease: 'easeIn', delay: 0.15 }),
      ]);
      if (!mountedRef.current) return;
      onCycleComplete?.();
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 350)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, splitDistance, slamDuration, holdMs]);

  const textStyle: React.CSSProperties = { fontSize, fontWeight, color, letterSpacing, lineHeight: 1, display: 'block', whiteSpace: 'nowrap', userSelect: 'none', position: 'absolute', top: 0, left: 0 };

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${wrapperClassName}`} style={{ background, minHeight: 360, ...wrapperStyle }}>
      <motion.div className={className} style={{ position: 'relative', opacity: containerOpacity, willChange: 'opacity' }}>
        {/* Measure span — invisible, establishes container size */}
        <span style={{ ...textStyle, position: 'relative', visibility: 'hidden' }}>{text}</span>
        {/* Top half — clip-path hides bottom 50% */}
        <motion.div style={{ position: 'absolute', inset: 0, translateY: topY, clipPath: 'inset(0 0 50% 0)', filter: filterTop, willChange: 'transform, filter' }}>
          <span style={textStyle}>{text}</span>
        </motion.div>
        {/* Bottom half — clip-path hides top 50% */}
        <motion.div style={{ position: 'absolute', inset: 0, translateY: bottomY, clipPath: 'inset(50% 0 0 0)', filter: filterBottom, willChange: 'transform, filter' }}>
          <span style={textStyle}>{text}</span>
        </motion.div>
      </motion.div>
      <motion.div style={{ position: 'absolute', inset: 0, background: impactColor, opacity: flashOpacity, pointerEvents: 'none', zIndex: 20, willChange: 'opacity' }} />
    </div>
  );
}

// ── 42. CinematicDrift ───────────────────────────────────────────────────────────
function CinematicDrift({ text = 'The silence before', driftDistance = 24, direction = 'left' as 'left' | 'right' | 'up' | 'down', duration = 3.0, holdMs = 3000, exitDuration = 2.5, loop = true, fontSize = 'clamp(1.8rem, 4vw, 3rem)', color = '#ffffff', fontWeight = 300, letterSpacing = '0.12em', background = 'transparent', grain = true, className = '', wrapperClassName = '', wrapperStyle, onCycleComplete }: { text?: string; driftDistance?: number; direction?: 'left' | 'right' | 'up' | 'down'; duration?: number; holdMs?: number; exitDuration?: number; loop?: boolean; fontSize?: string; color?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; grain?: boolean; className?: string; wrapperClassName?: string; wrapperStyle?: React.CSSProperties; onCycleComplete?: () => void }) {
  const uid = useRef(`cdr-${Math.random().toString(36).slice(2, 7)}`).current;
  const mountedRef = useRef(true);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  const opacity = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const startX = direction === 'left' ? driftDistance : direction === 'right' ? -driftDistance : 0;
  const startY = direction === 'up' ? driftDistance : direction === 'down' ? -driftDistance : 0;
  const exitX = direction === 'left' ? -driftDistance * 0.5 : direction === 'right' ? driftDistance * 0.5 : 0;
  const exitY = direction === 'up' ? -driftDistance * 0.5 : direction === 'down' ? driftDistance * 0.5 : 0;

  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      opacity.set(0); x.set(startX); y.set(startY);
      await Promise.all([
        animate(opacity, 1, { duration, ease: [0.25, 0, 0.5, 1] }),
        animate(x, 0, { duration, ease: [0.25, 0, 0.5, 1] }),
        animate(y, 0, { duration, ease: [0.25, 0, 0.5, 1] }),
      ]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([
        animate(opacity, 0, { duration: exitDuration, ease: [0.5, 0, 0.75, 0] }),
        animate(x, exitX, { duration: exitDuration, ease: [0.25, 0, 0.5, 1] }),
        animate(y, exitY, { duration: exitDuration, ease: [0.25, 0, 0.5, 1] }),
      ]);
      if (!mountedRef.current) return;
      onCycleComplete?.();
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 500)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, driftDistance, direction, duration, holdMs, exitDuration]);

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${wrapperClassName}`} style={{ background, minHeight: 360, ...wrapperStyle }}>
      {grain && (
        <style>{`
          @keyframes ${uid}-grain { 0%,100%{transform:translate(0,0)} 10%{transform:translate(-1%,-1%)} 30%{transform:translate(0,1%)} 50%{transform:translate(1%,1%)} 70%{transform:translate(-1%,1%)} 90%{transform:translate(0,0)} }
        `}</style>
      )}
      <motion.div className={className} style={{ x, y, opacity, willChange: 'transform, opacity', textAlign: 'center' }}>
        <span style={{ fontSize, fontWeight, color, letterSpacing, lineHeight: 1.3, display: 'block', textTransform: 'uppercase' }}>{text}</span>
      </motion.div>
      {grain && (
        <div style={{ position: 'absolute', inset: '-10%', backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E")`, backgroundSize: '128px 128px', opacity: 0.045, pointerEvents: 'none', animation: `${uid}-grain 0.5s steps(1) infinite`, zIndex: 10 }} />
      )}
    </div>
  );
}


// ── 43. SpeakerCaption ───────────────────────────────────────────────────────────
function SpeakerCaption({ text = 'The future of AI is already here', speaker = 'Host', speakerColor = '#6366f1', wordDelay = 320, holdMs = 1200, loop = true, fontSize = 'clamp(1.1rem, 2.2vw, 1.5rem)', color = '#ffffff', highlightColor = '#ffffff', dimColor = 'rgba(255,255,255,0.32)', background = 'rgba(0,0,0,0.82)', wrapperStyle }: { text?: string; speaker?: string; speakerColor?: string; wordDelay?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; highlightColor?: string; dimColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [visible, setVisible] = useState(false);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const barY = useMotionValue(40);
  const barOpacity = useMotionValue(0);
  const words = text.split(' ');
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      setActiveIndex(-1); setVisible(true);
      await Promise.all([animate(barY, 0, { duration: 0.55, ease: [0.16, 1, 0.3, 1] }), animate(barOpacity, 1, { duration: 0.4, ease: 'easeOut' })]);
      for (let i = 0; i < words.length; i++) {
        if (!mountedRef.current) return;
        setActiveIndex(i);
        await new Promise((r) => setTimeout(r, wordDelay));
      }
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([animate(barY, 40, { duration: 0.45, ease: [0.7, 0, 0.84, 0] }), animate(barOpacity, 0, { duration: 0.35, ease: 'easeIn' })]);
      setVisible(false);
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 600)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, wordDelay, holdMs]);
  return (
    <div style={{ position: 'relative', width: '100%', minHeight: 360, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '8%', ...wrapperStyle }}>
      {visible && (
        <motion.div style={{ y: barY, opacity: barOpacity, width: '88%', maxWidth: 700, background, backdropFilter: 'blur(12px)', borderRadius: 10, padding: '0.9em 1.2em', willChange: 'transform, opacity' }}>
          <div style={{ marginBottom: '0.4em' }}>
            <span style={{ background: speakerColor, color: '#fff', fontSize: '0.6em', fontWeight: 700, letterSpacing: '0.08em', padding: '0.2em 0.7em', borderRadius: 999, textTransform: 'uppercase' }}>{speaker}</span>
          </div>
          <div style={{ fontSize, lineHeight: 1.5, display: 'flex', flexWrap: 'wrap', gap: '0.3em' }}>
            {words.map((word, i) => (
              <span key={i} style={{ color: i === activeIndex ? highlightColor : dimColor, fontWeight: i === activeIndex ? 700 : 400, transition: 'color 0.12s, font-weight 0.12s', textShadow: i === activeIndex ? `0 0 16px ${highlightColor}66` : 'none' }}>{word}</span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ── 44. ChapterMarker ────────────────────────────────────────────────────────────
function ChapterMarker({ chapterNumber = 'I', title = 'The Beginning', lineColor = '#ffffff', duration = 1.0, holdMs = 2500, loop = true, fontSize = 'clamp(1.4rem, 3vw, 2.5rem)', color = '#ffffff', background = '#000', wrapperStyle }: { chapterNumber?: string; title?: string; lineColor?: string; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const lineProgress = useMotionValue(0);
  const numOpacity = useMotionValue(0); const numX = useMotionValue(-20);
  const titleOpacity = useMotionValue(0); const titleX = useMotionValue(20);
  const containerOpacity = useMotionValue(0);
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      lineProgress.set(0); numOpacity.set(0); numX.set(-20); titleOpacity.set(0); titleX.set(20); containerOpacity.set(0);
      await animate(containerOpacity, 1, { duration: 0.2 });
      if (!mountedRef.current) return;
      await animate(lineProgress, 1, { duration, ease: [0.76, 0, 0.24, 1] });
      if (!mountedRef.current) return;
      await Promise.all([animate(numOpacity, 1, { duration: 0.5 }), animate(numX, 0, { duration: 0.5, ease: [0.16, 1, 0.3, 1] }), animate(titleOpacity, 1, { duration: 0.5 }), animate(titleX, 0, { duration: 0.5, ease: [0.16, 1, 0.3, 1] })]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([animate(numOpacity, 0, { duration: 0.4 }), animate(titleOpacity, 0, { duration: 0.4 })]);
      await animate(lineProgress, 0, { duration: duration * 0.7, ease: [0.76, 0, 0.24, 1] });
      await animate(containerOpacity, 0, { duration: 0.2 });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 400)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [title, chapterNumber, duration, holdMs]);
  return (
    <motion.div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, opacity: containerOpacity, ...wrapperStyle }}>
      <div style={{ width: '78%', maxWidth: 680 }}>
        <motion.div style={{ height: 1, background: lineColor, scaleX: lineProgress, transformOrigin: 'left', opacity: 0.5, willChange: 'transform' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.2em', gap: '2em' }}>
          <motion.div style={{ opacity: numOpacity, x: numX, willChange: 'transform, opacity' }}>
            <span style={{ fontSize: '0.65rem', letterSpacing: '0.25em', color: `${color}55`, textTransform: 'uppercase', display: 'block', marginBottom: '0.3em' }}>Chapter</span>
            <span style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', fontWeight: 200, color, lineHeight: 1 }}>{chapterNumber}</span>
          </motion.div>
          <motion.div style={{ opacity: titleOpacity, x: titleX, textAlign: 'right', willChange: 'transform, opacity' }}>
            <span style={{ fontSize, fontWeight: 300, color, letterSpacing: '0.05em' }}>{title}</span>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

// ── 45. LowerThird ───────────────────────────────────────────────────────────────
function LowerThird({ name = 'Dr. Sarah Chen', title = 'AI Research Lead', accentColor = '#6366f1', holdMs = 3000, loop = true, nameSize = 'clamp(1.2rem, 2.5vw, 2rem)', titleSize = 'clamp(0.7rem, 1.4vw, 1rem)', color = '#ffffff', background = '#111', wrapperStyle }: { name?: string; title?: string; accentColor?: string; holdMs?: number; loop?: boolean; nameSize?: string; titleSize?: string; color?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const cardX = useMotionValue(-140); const cardOpacity = useMotionValue(0); const barScaleY = useMotionValue(0);
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      cardX.set(-140); cardOpacity.set(0); barScaleY.set(0);
      await Promise.all([animate(cardX, 0, { duration: 0.6, ease: [0.16, 1, 0.3, 1] }), animate(cardOpacity, 1, { duration: 0.4 }), animate(barScaleY, 1, { duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 })]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([animate(cardX, -140, { duration: 0.45, ease: [0.7, 0, 0.84, 0] }), animate(cardOpacity, 0, { duration: 0.35 })]);
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 600)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [name, title, holdMs]);
  return (
    <div style={{ width: '100%', minHeight: 360, display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start', paddingBottom: '12%', paddingLeft: '6%', background, ...wrapperStyle }}>
      <motion.div style={{ x: cardX, opacity: cardOpacity, display: 'flex', alignItems: 'stretch', willChange: 'transform, opacity' }}>
        <motion.div style={{ width: 4, background: accentColor, borderRadius: 2, scaleY: barScaleY, transformOrigin: 'bottom', marginRight: '0.8em', minHeight: '2.5em', willChange: 'transform' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2em' }}>
          <span style={{ fontSize: nameSize, fontWeight: 700, color, letterSpacing: '-0.01em', lineHeight: 1.1 }}>{name}</span>
          <span style={{ fontSize: titleSize, fontWeight: 400, color: `${color}99`, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{title}</span>
        </div>
      </motion.div>
    </div>
  );
}

// ── 46. KaraokeText ──────────────────────────────────────────────────────────────
function KaraokeText({ words = ['The', 'future', 'of', 'AI', 'is', 'already', 'here'], wordDuration = 400, holdMs = 1000, loop = true, fontSize = 'clamp(1.8rem, 3.5vw, 3rem)', activeColor = '#ffffff', spokenColor = 'rgba(255,255,255,0.4)', upcomingColor = 'rgba(255,255,255,0.15)', fontWeight = 700, background = 'transparent', wrapperStyle }: { words?: string[]; wordDuration?: number; holdMs?: number; loop?: boolean; fontSize?: string; activeColor?: string; spokenColor?: string; upcomingColor?: string; fontWeight?: number | string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const uid = useRef(`kar-${Math.random().toString(36).slice(2, 7)}`).current;
  const [activeIndex, setActiveIndex] = useState(-1);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      setActiveIndex(-1);
      await new Promise((r) => setTimeout(r, 400));
      for (let i = 0; i < words.length; i++) {
        if (!mountedRef.current) return;
        setActiveIndex(i);
        await new Promise((r) => setTimeout(r, wordDuration));
      }
      await new Promise((r) => setTimeout(r, holdMs));
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [words.join(' '), wordDuration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <style>{`@keyframes ${uid}-pulse { 0%,100%{text-shadow:none} 50%{text-shadow:0 0 24px rgba(255,255,255,0.55)} }`}</style>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35em', justifyContent: 'center', maxWidth: '80%' }}>
        {words.map((word, i) => (
          <span key={i} style={{ fontSize, fontWeight, color: i === activeIndex ? activeColor : i < activeIndex ? spokenColor : upcomingColor, transition: 'color 0.1s ease', animation: i === activeIndex ? `${uid}-pulse 0.55s ease-in-out` : 'none', display: 'inline-block', letterSpacing: '-0.02em' }}>{word}</span>
        ))}
      </div>
    </div>
  );
}

// ── 47. CountdownTimer ───────────────────────────────────────────────────────────
function CountdownTimer({ from = 5, numberHoldMs = 800, loop = true, fontSize = 'clamp(5rem, 14vw, 11rem)', color = '#ffffff', background = '#000', flashColor = 'rgba(255,255,255,0.88)', wrapperStyle }: { from?: number; numberHoldMs?: number; loop?: boolean; fontSize?: string; color?: string; background?: string; flashColor?: string; wrapperStyle?: React.CSSProperties }) {
  const [current, setCurrent] = useState<number | null>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const topY = useMotionValue(-80); const bottomY = useMotionValue(80); const flashOpacity = useMotionValue(0);
  const filterTop = useTransform(topY, (v: number) => `blur(${Math.abs(v) * 0.12}px)`);
  const filterBottom = useTransform(bottomY, (v: number) => `blur(${Math.abs(v) * 0.12}px)`);
  const slamIn = async () => {
    topY.set(-80); bottomY.set(80);
    await Promise.all([animate(topY, 0, { duration: 0.2, ease: [0.55, 0, 1, 0.45] }), animate(bottomY, 0, { duration: 0.2, ease: [0.55, 0, 1, 0.45] })]);
    flashOpacity.set(1);
    await animate(flashOpacity, 0, { duration: 0.18, ease: 'easeOut' });
  };
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      setCurrent(null);
      await new Promise((r) => setTimeout(r, 300));
      for (let n = from; n >= 1; n--) {
        if (!mountedRef.current) return;
        setCurrent(n);
        await slamIn();
        await new Promise((r) => setTimeout(r, numberHoldMs));
      }
      if (!mountedRef.current) return;
      setCurrent(null);
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 600)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [from, numberHoldMs]);
  const textStyle: React.CSSProperties = { fontSize, fontWeight: 900, color, lineHeight: 1, display: 'block', userSelect: 'none', position: 'absolute', top: 0, left: 0, right: 0, textAlign: 'center' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, position: 'relative', ...wrapperStyle }}>
      {current !== null && (
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <span style={{ ...textStyle, position: 'relative', visibility: 'hidden' }}>{current}</span>
          <motion.div style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 0 50% 0)', translateY: topY, filter: filterTop, willChange: 'transform, filter' }}><span style={textStyle}>{current}</span></motion.div>
          <motion.div style={{ position: 'absolute', inset: 0, clipPath: 'inset(50% 0 0 0)', translateY: bottomY, filter: filterBottom, willChange: 'transform, filter' }}><span style={textStyle}>{current}</span></motion.div>
        </div>
      )}
      <motion.div style={{ position: 'absolute', inset: 0, background: flashColor, opacity: flashOpacity, pointerEvents: 'none', zIndex: 20 }} />
    </div>
  );
}

// ── 48. SubtitleBurn ─────────────────────────────────────────────────────────────
function SubtitleBurn({ lines = ['In a world driven by data...', 'One framework changed everything.', 'agents-ui'], lineDuration = 2200, loop = true, fontSize = 'clamp(1.1rem, 2.2vw, 1.7rem)', color = '#ffffff', background = 'transparent', wrapperStyle }: { lines?: string[]; lineDuration?: number; loop?: boolean; fontSize?: string; color?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [showing, setShowing] = useState(true);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    let idx = 0; setLineIndex(0); setShowing(true);
    async function advance() {
      while (mountedRef.current) {
        await new Promise((r) => setTimeout(r, lineDuration));
        if (!mountedRef.current) return;
        idx++;
        if (idx >= lines.length) {
          setShowing(false);
          if (!loopRef.current) return;
          await new Promise((r) => setTimeout(r, 600));
          if (!mountedRef.current) return;
          idx = 0; setLineIndex(0); setShowing(true);
        } else { setLineIndex(idx); }
      }
    }
    advance();
    return () => { mountedRef.current = false; };
  }, [lines.join('|'), lineDuration]);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', width: '100%', minHeight: 360, paddingBottom: '8%', background, ...wrapperStyle }}>
      {showing && <p style={{ fontSize, fontWeight: 400, color, textAlign: 'center', lineHeight: 1.4, maxWidth: '80%', textShadow: '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 2px 6px rgba(0,0,0,0.9)', margin: 0 }}>{lines[lineIndex]}</p>}
    </div>
  );
}

// ── 49. VideoTimestamp ───────────────────────────────────────────────────────────
function VideoTimestamp({ startSeconds = 0, fps = 24, flicker = true, fontSize = 'clamp(1rem, 2vw, 1.6rem)', color = '#ffffff', background = 'transparent', resetAfter = 30, loop = true, wrapperStyle }: { startSeconds?: number; fps?: number; flicker?: boolean; fontSize?: string; color?: string; background?: string; resetAfter?: number; loop?: boolean; wrapperStyle?: React.CSSProperties }) {
  const uid = useRef(`ts-${Math.random().toString(36).slice(2, 7)}`).current;
  const [time, setTime] = useState(startSeconds * fps);
  const startRef = useRef(Date.now() - startSeconds * 1000);
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      if (loop && elapsed > resetAfter) { startRef.current = Date.now(); setTime(0); }
      else setTime(Math.floor(elapsed * fps));
    }, 1000 / fps);
    return () => clearInterval(interval);
  }, [fps, loop, resetAfter]);
  const totalSec = Math.floor(time / fps);
  const frames = time % fps;
  const pad = (n: number) => String(n).padStart(2, '0');
  const tc = `${pad(Math.floor(totalSec / 3600))}:${pad(Math.floor((totalSec % 3600) / 60))}:${pad(totalSec % 60)}:${pad(frames)}`;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      {flicker && <style>{`@keyframes ${uid}-flicker{0%,100%{opacity:1}92%{opacity:1}93%{opacity:0.82}94%{opacity:1}97%{opacity:0.9}98%{opacity:1}}`}</style>}
      <span style={{ fontFamily: 'monospace', fontSize, fontWeight: 400, color, letterSpacing: '0.1em', animation: flicker ? `${uid}-flicker 3.5s infinite` : 'none', userSelect: 'none' }}>{tc}</span>
    </div>
  );
}

// ── 50. CinematicQuote ───────────────────────────────────────────────────────────
function CinematicQuote({ quote = 'Intelligence is the ability to adapt to change', attribution = '— Stephen Hawking', wordDelay = 180, holdMs = 2000, loop = true, fontSize = 'clamp(1.3rem, 2.5vw, 2.2rem)', attributionSize = 'clamp(0.7rem, 1.3vw, 0.95rem)', color = '#ffffff', quoteMarkColor = 'rgba(255,255,255,0.12)', attributionColor = 'rgba(255,255,255,0.45)', background = '#000', wrapperStyle }: { quote?: string; attribution?: string; wordDelay?: number; holdMs?: number; loop?: boolean; fontSize?: string; attributionSize?: string; color?: string; quoteMarkColor?: string; attributionColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const qmOpacity = useMotionValue(0); const qmScale = useMotionValue(0.8);
  const attrOpacity = useMotionValue(0); const attrY = useMotionValue(10);
  const containerOpacity = useMotionValue(0);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const words = quote.split(' ');
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      qmOpacity.set(0); qmScale.set(0.8); attrOpacity.set(0); attrY.set(10); containerOpacity.set(0);
      wordRefs.current.forEach((el) => { if (el) { el.style.opacity = '0'; el.style.filter = 'blur(4px)'; } });
      await animate(containerOpacity, 1, { duration: 0.2 });
      if (!mountedRef.current) return;
      await Promise.all([animate(qmOpacity, 1, { duration: 0.5 }), animate(qmScale, 1, { duration: 0.5, ease: [0.16, 1, 0.3, 1] })]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, 200));
      for (let i = 0; i < words.length; i++) {
        if (!mountedRef.current) return;
        const el = wordRefs.current[i];
        if (el) { el.style.transition = 'opacity 0.28s ease, filter 0.28s ease'; el.style.opacity = '1'; el.style.filter = 'blur(0px)'; }
        await new Promise((r) => setTimeout(r, wordDelay));
      }
      if (!mountedRef.current) return;
      await Promise.all([animate(attrOpacity, 1, { duration: 0.6 }), animate(attrY, 0, { duration: 0.6, ease: [0.16, 1, 0.3, 1] })]);
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await animate(containerOpacity, 0, { duration: 0.55, ease: 'easeIn' });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 400)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [quote, attribution, wordDelay, holdMs]);
  return (
    <motion.div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, opacity: containerOpacity, ...wrapperStyle }}>
      <div style={{ maxWidth: '72%', textAlign: 'center' }}>
        <motion.div style={{ opacity: qmOpacity, scale: qmScale, transformOrigin: 'center', marginBottom: '0.3em', willChange: 'transform, opacity' }}>
          <span style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', color: quoteMarkColor, fontFamily: 'Georgia, serif', lineHeight: 0.8, display: 'block' }}>"</span>
        </motion.div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.28em', marginBottom: '1em' }}>
          {words.map((word, i) => (
            <span key={i} ref={(el) => { wordRefs.current[i] = el; }} style={{ fontSize, fontWeight: 300, color, letterSpacing: '0.02em', lineHeight: 1.5, opacity: 0, filter: 'blur(4px)', display: 'inline-block', fontStyle: 'italic' }}>{word}</span>
          ))}
        </div>
        {attribution && (
          <motion.div style={{ opacity: attrOpacity, y: attrY, willChange: 'transform, opacity' }}>
            <span style={{ fontSize: attributionSize, color: attributionColor, letterSpacing: '0.1em', fontWeight: 400, textTransform: 'uppercase', fontStyle: 'normal' }}>{attribution}</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// ── 51. TranscriptHighlight ──────────────────────────────────────────────────────
// Word-by-word transcript reveal. Active word gets a yellow bg pill highlight.
// Uses mountedRef + async cycle. No React state per animation frame.
function TranscriptHighlight({ sentence = 'The model analyzed the entire codebase overnight and surfaced three critical issues that would have taken the team weeks to find manually.', wordDuration = 340, holdMs = 1400, loop = true, fontSize = '0.9rem', color = 'rgba(255,255,255,0.82)', dimColor = 'rgba(255,255,255,0.22)', highlightBg = 'rgba(250,204,21,0.16)', highlightBorder = 'rgba(250,204,21,0.5)', highlightColor = '#fde047', fontWeight = 400, background = 'transparent', wrapperStyle }: { sentence?: string; wordDuration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; dimColor?: string; highlightBg?: string; highlightBorder?: string; highlightColor?: string; fontWeight?: number | string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const wordList = sentence.trim().split(/\s+/);
  const [activeIndex, setActiveIndex] = useState(-1);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      setActiveIndex(-1);
      await new Promise((r) => setTimeout(r, 600));
      for (let i = 0; i < wordList.length; i++) {
        if (!mountedRef.current) return;
        setActiveIndex(i);
        await new Promise((r) => setTimeout(r, wordDuration));
      }
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 400)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [sentence, wordDuration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ maxWidth: 360, padding: '0 24px' }}>
        {/* Live transcript badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 16 }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 6px 2px rgba(239,68,68,0.45)', flexShrink: 0 }} />
          <span style={{ fontSize: '0.58rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)', fontWeight: 500 }}>Live transcript</span>
        </div>
        {/* Paragraph */}
        <p style={{ margin: 0, lineHeight: 1.9, display: 'flex', flexWrap: 'wrap', gap: '0.2em', alignItems: 'baseline' }}>
          {wordList.map((word, i) => {
            const isActive = i === activeIndex;
            const isPast = i < activeIndex;
            return (
              <span
                key={i}
                style={{
                  fontSize,
                  fontWeight: isActive ? 500 : fontWeight,
                  color: isActive ? highlightColor : isPast ? color : dimColor,
                  background: isActive ? highlightBg : 'transparent',
                  border: `1px solid ${isActive ? highlightBorder : 'transparent'}`,
                  borderRadius: '0.25em',
                  padding: '0.06em 0.25em',
                  display: 'inline-block',
                  transition: 'color 0.1s ease, background 0.1s ease, border-color 0.1s ease',
                  lineHeight: 1.5,
                }}
              >{word}</span>
            );
          })}
          {/* blinking cursor */}
          <span style={{ display: 'inline-block', width: 1.5, height: '0.78rem', background: 'rgba(255,255,255,0.3)', borderRadius: 1, marginLeft: 2, verticalAlign: 'middle', animation: 'th-blink 1.1s step-end infinite' }} />
        </p>
        <style>{`@keyframes th-blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
      </div>
    </div>
  );
}

// ── 52. SceneTitle ───────────────────────────────────────────────────────────────
function SceneTitle({ overline = 'PART ONE', title = 'The New Intelligence', duration = 0.7, holdMs = 2500, loop = true, titleSize = 'clamp(2rem, 5vw, 4rem)', overlineSize = 'clamp(0.65rem, 1.2vw, 0.88rem)', color = '#ffffff', overlineColor = 'rgba(255,255,255,0.45)', accentColor = '#6366f1', background = '#000', wrapperStyle }: { overline?: string; title?: string; duration?: number; holdMs?: number; loop?: boolean; titleSize?: string; overlineSize?: string; color?: string; overlineColor?: string; accentColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const accentW = useMotionValue(0);
  const overlineOpacity = useMotionValue(0); const overlineClip = useMotionValue(100);
  const titleY = useMotionValue(36); const titleOpacity = useMotionValue(0);
  const containerOpacity = useMotionValue(0);
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      accentW.set(0); overlineOpacity.set(0); overlineClip.set(100); titleY.set(36); titleOpacity.set(0); containerOpacity.set(0);
      await animate(containerOpacity, 1, { duration: 0.2 });
      if (!mountedRef.current) return;
      animate(accentW, 100, { duration: duration * 0.65, ease: [0.76, 0, 0.24, 1] });
      await new Promise((r) => setTimeout(r, 80));
      await Promise.all([animate(overlineClip, 0, { duration, ease: [0.76, 0, 0.24, 1] }), animate(overlineOpacity, 1, { duration: duration * 0.6 })]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, 100));
      await Promise.all([animate(titleY, 0, { duration: duration * 1.2, ease: [0.16, 1, 0.3, 1] }), animate(titleOpacity, 1, { duration: duration * 0.8 })]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([animate(titleOpacity, 0, { duration: 0.4 }), animate(overlineOpacity, 0, { duration: 0.3 })]);
      await animate(containerOpacity, 0, { duration: 0.2 });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 400)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [overline, title, duration, holdMs]);
  return (
    <motion.div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, opacity: containerOpacity, ...wrapperStyle }}>
      <div style={{ textAlign: 'left', maxWidth: '72%' }}>
        <motion.div style={{ height: 1, background: accentColor, scaleX: accentW, transformOrigin: 'left', opacity: 0.75, marginBottom: '0.8em', willChange: 'transform' }} />
        {overline && (
          <motion.div style={{ overflow: 'hidden', marginBottom: '0.5em' }}>
            <motion.span style={{ fontSize: overlineSize, color: overlineColor, fontWeight: 500, letterSpacing: '0.25em', textTransform: 'uppercase', display: 'block', opacity: overlineOpacity, clipPath: useTransform(overlineClip, (v: number) => `inset(0 ${v}% 0 0)`), willChange: 'opacity, clip-path' }}>{overline}</motion.span>
          </motion.div>
        )}
        <div style={{ overflow: 'hidden' }}>
          <motion.h2 style={{ fontSize: titleSize, fontWeight: 700, color, letterSpacing: '-0.02em', lineHeight: 1.1, margin: 0, y: titleY, opacity: titleOpacity, willChange: 'transform, opacity' }}>{title}</motion.h2>
        </div>
      </div>
    </motion.div>
  );
}


// ── 53. TextExplosion ─────────────────────────────────────────────────────────────
// Each character flies from a random position, converges to form the word, holds, then scatters.
// Uses DOM refs + imperative animate(element, ...) — no hooks-in-loops.
function TextExplosion({ text = 'IGNITE', duration = 0.6, holdMs = 1800, loop = true, fontSize = 'clamp(3rem, 8vw, 6rem)', color = '#ffffff', fontWeight = 900, letterSpacing = '-0.04em', background = 'transparent', wrapperStyle }: { text?: string; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const chars = text.split('');
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  // Stable random offsets — generated once per mount
  const offsets = useRef(Array.from({ length: 20 }, () => ({
    x: (Math.random() - 0.5) * 340,
    y: (Math.random() - 0.5) * 220,
  })));
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      // Scatter to random positions instantly
      chars.forEach((_, i) => {
        const el = spanRefs.current[i];
        if (!el) return;
        const { x, y } = offsets.current[i];
        el.style.transform = `translate(${x}px, ${y}px)`;
        el.style.opacity = '0';
      });
      await new Promise((r) => setTimeout(r, 80));
      if (!mountedRef.current) return;
      // Converge: each char animates to transform: none
      await Promise.all(chars.map((_, i) => {
        const el = spanRefs.current[i];
        if (!el) return Promise.resolve();
        return animate(el, { transform: 'translate(0px, 0px)', opacity: 1 }, { duration, ease: [0.16, 1, 0.3, 1], delay: i * 0.025 });
      }));
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      // Explode outward
      await Promise.all(chars.map((_, i) => {
        const el = spanRefs.current[i];
        if (!el) return Promise.resolve();
        const { x, y } = offsets.current[i];
        return animate(el, { transform: `translate(${x * 1.4}px, ${y * 1.4}px)`, opacity: 0 }, { duration: duration * 0.7, ease: [0.7, 0, 1, 1] });
      }));
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 200)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, duration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ position: 'relative', display: 'flex' }}>
        {chars.map((char, i) => (
          <span
            key={i}
            ref={(el) => { spanRefs.current[i] = el; }}
            style={{ fontSize, fontWeight, color, letterSpacing, lineHeight: 1, display: 'inline-block', whiteSpace: 'pre', opacity: 0, willChange: 'transform, opacity' }}
          >{char}</span>
        ))}
      </div>
    </div>
  );
}

// ── 54. CharacterStagger ──────────────────────────────────────────────────────────
// Each character drops in from above with a spring, one by one. Then all fade out together.
// Uses DOM refs + imperative animate(element, ...) — no hooks-in-loops.
function CharacterStagger({ text = 'MOMENTUM', staggerMs = 55, duration = 0.55, holdMs = 2200, loop = true, fontSize = 'clamp(2.5rem, 7vw, 5.5rem)', color = '#ffffff', fontWeight = 900, letterSpacing = '0.06em', background = 'transparent', wrapperStyle }: { text?: string; staggerMs?: number; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const chars = text.split('');
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      if (wrapRef.current) wrapRef.current.style.opacity = '1';
      // Reset all chars above + invisible
      chars.forEach((_, i) => {
        const el = spanRefs.current[i];
        if (!el) return;
        el.style.transform = 'translateY(-60px)';
        el.style.opacity = '0';
      });
      // Drop in staggered
      const drops = chars.map((_, i) =>
        new Promise<void>((res) => setTimeout(async () => {
          if (!mountedRef.current) { res(); return; }
          const el = spanRefs.current[i];
          if (!el) { res(); return; }
          await animate(el, { transform: 'translateY(0px)', opacity: 1 }, { duration, ease: [0.16, 1, 0.3, 1] });
          res();
        }, i * staggerMs))
      );
      await Promise.all(drops);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      // Fade container out
      if (wrapRef.current) await animate(wrapRef.current, { opacity: 0 }, { duration: 0.4, ease: 'easeIn' });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 200)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, staggerMs, duration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, overflow: 'hidden', background, ...wrapperStyle }}>
      <div ref={wrapRef} style={{ display: 'flex' }}>
        {chars.map((char, i) => (
          <span
            key={i}
            ref={(el) => { spanRefs.current[i] = el; }}
            style={{ fontSize, fontWeight, color, letterSpacing, lineHeight: 1, display: 'inline-block', whiteSpace: 'pre', opacity: 0, transform: 'translateY(-60px)', willChange: 'transform, opacity' }}
          >{char}</span>
        ))}
      </div>
    </div>
  );
}

// ── 55. TextFlip ──────────────────────────────────────────────────────────────────
// Cycles through an array of words. Each word flips in on the Y axis (rotateX 90→0),
// then flips out (0→-90) before the next arrives. Like a departure board or slot flip.
function TextFlip({ words = ['Imagine', 'Create', 'Deploy', 'Scale', 'Ship'], flipDuration = 0.38, holdMs = 1400, loop = true, fontSize = 'clamp(2.5rem, 6vw, 5rem)', color = '#ffffff', accentColor = '#6366f1', fontWeight = 900, letterSpacing = '-0.03em', background = 'transparent', wrapperStyle }: { words?: string[]; flipDuration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; accentColor?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const [idx, setIdx] = useState(0);
  const rotX = useMotionValue(90);
  const op = useMotionValue(0);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle(i: number) {
      if (!mountedRef.current) return;
      setIdx(i);
      rotX.set(90);
      op.set(0);
      await Promise.all([
        animate(rotX, 0, { duration: flipDuration, ease: [0.16, 1, 0.3, 1] }),
        animate(op, 1, { duration: flipDuration * 0.6, ease: 'easeOut' }),
      ]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([
        animate(rotX, -90, { duration: flipDuration, ease: [0.7, 0, 0.84, 0] }),
        animate(op, 0, { duration: flipDuration * 0.6, ease: 'easeIn' }),
      ]);
      if (!mountedRef.current) return;
      if (loopRef.current || i < words.length - 1) {
        await new Promise((r) => setTimeout(r, 80));
        cycle((i + 1) % words.length);
      }
    }
    cycle(0);
    return () => { mountedRef.current = false; };
  }, [words.join('|'), flipDuration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ perspective: '600px', display: 'inline-block' }}>
        <motion.span
          style={{ rotateX: rotX, opacity: op, fontSize, fontWeight, color: words[idx] === words[0] ? accentColor : color, letterSpacing, lineHeight: 1, display: 'inline-block', willChange: 'transform, opacity', transformOrigin: 'center center' }}
        >{words[idx]}</motion.span>
      </div>
    </div>
  );
}

// ── 56. PixelReveal ───────────────────────────────────────────────────────────────
// Text is revealed left-to-right by a moving "decode" cursor. Characters to the left
// are stable; characters at/near the cursor rapidly flicker through random chars;
// characters to the right are invisible. Uses DOM refs — no re-render per tick.
function PixelReveal({ text = 'DECODING...', revealDuration = 1800, holdMs = 2000, scrambleDuration = 80, loop = true, fontSize = 'clamp(2rem, 5vw, 4rem)', color = '#6366f1', scrambleColor = 'rgba(99,102,241,0.55)', dimColor = 'rgba(99,102,241,0.08)', fontWeight = 700, fontFamily = 'monospace', background = 'transparent', wrapperStyle }: { text?: string; revealDuration?: number; holdMs?: number; scrambleDuration?: number; loop?: boolean; fontSize?: string; color?: string; scrambleColor?: string; dimColor?: string; fontWeight?: number | string; fontFamily?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const chars = text.split('');
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';
  useEffect(() => {
    mountedRef.current = true;
    // Reset DOM
    function reset() {
      chars.forEach((_, i) => {
        const el = spanRefs.current[i];
        if (!el) return;
        el.textContent = chars[i];
        el.style.color = dimColor;
      });
    }
    async function cycle() {
      if (!mountedRef.current) return;
      reset();
      await new Promise((r) => setTimeout(r, 300));
      if (!mountedRef.current) return;
      const msPerChar = revealDuration / chars.length;
      for (let i = 0; i < chars.length; i++) {
        if (!mountedRef.current) return;
        // Scramble this char for a bit
        const end = Date.now() + scrambleDuration;
        while (Date.now() < end) {
          if (!mountedRef.current) return;
          const el = spanRefs.current[i];
          if (el) { el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; el.style.color = scrambleColor; }
          await new Promise((r) => setTimeout(r, 30));
        }
        // Lock it in
        const el = spanRefs.current[i];
        if (el && mountedRef.current) { el.textContent = chars[i]; el.style.color = color; }
        await new Promise((r) => setTimeout(r, msPerChar - scrambleDuration));
      }
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      // Fade all out via DOM
      for (let i = 0; i < chars.length; i++) {
        const el = spanRefs.current[i];
        if (el) el.style.color = dimColor;
      }
      await new Promise((r) => setTimeout(r, 300));
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 200)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, revealDuration, holdMs, scrambleDuration]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ fontFamily, display: 'flex', letterSpacing: '0.12em' }}>
        {chars.map((char, i) => (
          <span key={i} ref={(el) => { spanRefs.current[i] = el; }} style={{ fontSize, fontWeight, color: dimColor, display: 'inline-block', whiteSpace: 'pre', transition: 'color 0.1s ease' }}>{char}</span>
        ))}
      </div>
    </div>
  );
}

// ── 57. PullApart ─────────────────────────────────────────────────────────────────
// Word splits into two halves that pull apart vertically (or horizontally), revealing
// a thin glowing line in between, then snaps back together.
// Uses clip-path on two positioned copies over an invisible sizer.
function PullApart({ text = 'FRACTURE', direction = 'vertical' as 'vertical' | 'horizontal', splitDistance = 28, duration = 0.6, holdMs = 1600, loop = true, fontSize = 'clamp(2.8rem, 7vw, 5.5rem)', color = '#ffffff', glowColor = '#6366f1', fontWeight = 900, letterSpacing = '-0.03em', background = 'transparent', wrapperStyle }: { text?: string; direction?: 'vertical' | 'horizontal'; splitDistance?: number; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; glowColor?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const offset1 = useMotionValue(0);
  const offset2 = useMotionValue(0);
  const lineOp = useMotionValue(0);
  const containerOp = useMotionValue(1);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const isV = direction === 'vertical';
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      containerOp.set(1);
      offset1.set(0); offset2.set(0); lineOp.set(0);
      await new Promise((r) => setTimeout(r, 400));
      // Pull apart
      await Promise.all([
        animate(offset1, -splitDistance, { duration, ease: [0.16, 1, 0.3, 1] }),
        animate(offset2, splitDistance, { duration, ease: [0.16, 1, 0.3, 1] }),
        animate(lineOp, 1, { duration: duration * 0.5, ease: 'easeOut', delay: duration * 0.3 }),
      ]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      // Snap back
      await Promise.all([
        animate(offset1, 0, { duration: duration * 0.6, ease: [0.7, 0, 0.84, 0] }),
        animate(offset2, 0, { duration: duration * 0.6, ease: [0.7, 0, 0.84, 0] }),
        animate(lineOp, 0, { duration: duration * 0.2, ease: 'easeIn' }),
      ]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, 500));
      await animate(containerOp, 0, { duration: 0.35, ease: 'easeIn' });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, direction, splitDistance, duration, holdMs]);
  const textStyle: React.CSSProperties = { fontSize, fontWeight, color, letterSpacing, lineHeight: 1, display: 'block', whiteSpace: 'nowrap', userSelect: 'none', position: 'absolute', top: 0, left: 0 };
  const lineStyle: React.CSSProperties = isV
    ? { position: 'absolute', left: 0, right: 0, top: '50%', height: 1.5, background: glowColor, boxShadow: `0 0 12px 2px ${glowColor}`, transform: 'translateY(-50%)' }
    : { position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1.5, background: glowColor, boxShadow: `0 0 12px 2px ${glowColor}`, transform: 'translateX(-50%)' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <motion.div style={{ opacity: containerOp, position: 'relative' }}>
        {/* Invisible sizer */}
        <span style={{ ...textStyle, position: 'relative', visibility: 'hidden' }}>{text}</span>
        {/* Top / left half */}
        <motion.div style={{ position: 'absolute', inset: 0, clipPath: isV ? 'inset(0 0 50% 0)' : 'inset(0 50% 0 0)', [isV ? 'translateY' : 'translateX']: offset1 }}>
          <span style={textStyle}>{text}</span>
        </motion.div>
        {/* Bottom / right half */}
        <motion.div style={{ position: 'absolute', inset: 0, clipPath: isV ? 'inset(50% 0 0 0)' : 'inset(0 0 0 50%)', [isV ? 'translateY' : 'translateX']: offset2 }}>
          <span style={textStyle}>{text}</span>
        </motion.div>
        {/* Glow line */}
        <motion.div style={{ ...lineStyle, opacity: lineOp }} />
      </motion.div>
    </div>
  );
}


// ── 58. LoopingQuotes ────────────────────────────────────────────────────────────
// Cross-fades through an array of quotes. Each fades in from below, holds, fades out upward.
// Attribution slides in beneath each quote. Uses motion values + async cycle.
function LoopingQuotes({ quotes = [{ text: 'The best way to predict the future is to invent it.', attr: '— Alan Kay' }, { text: 'Simplicity is the ultimate sophistication.', attr: '— Leonardo da Vinci' }, { text: 'Move fast and build things that last.', attr: '— Unknown' }], duration = 0.55, holdMs = 2800, loop = true, fontSize = 'clamp(1rem, 2vw, 1.4rem)', attrSize = 'clamp(0.65rem, 1.2vw, 0.8rem)', color = '#ffffff', attrColor = 'rgba(255,255,255,0.38)', accentColor = '#6366f1', background = 'transparent', wrapperStyle }: { quotes?: { text: string; attr: string }[]; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; attrSize?: string; color?: string; attrColor?: string; accentColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const [idx, setIdx] = useState(0);
  const textOp = useMotionValue(0);
  const textY = useMotionValue(16);
  const attrOp = useMotionValue(0);
  const attrY = useMotionValue(8);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle(i: number) {
      if (!mountedRef.current) return;
      setIdx(i);
      textOp.set(0); textY.set(16); attrOp.set(0); attrY.set(8);
      await Promise.all([
        animate(textOp, 1, { duration, ease: 'easeOut' }),
        animate(textY, 0, { duration, ease: [0.16, 1, 0.3, 1] }),
      ]);
      await new Promise((r) => setTimeout(r, 300));
      await Promise.all([
        animate(attrOp, 1, { duration: duration * 0.7, ease: 'easeOut' }),
        animate(attrY, 0, { duration: duration * 0.7, ease: [0.16, 1, 0.3, 1] }),
      ]);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all([
        animate(textOp, 0, { duration: duration * 0.6, ease: 'easeIn' }),
        animate(textY, -12, { duration: duration * 0.6, ease: 'easeIn' }),
        animate(attrOp, 0, { duration: duration * 0.4, ease: 'easeIn' }),
      ]);
      if (!mountedRef.current) return;
      if (loopRef.current || i < quotes.length - 1) {
        await new Promise((r) => setTimeout(r, 120));
        cycle((i + 1) % quotes.length);
      }
    }
    cycle(0);
    return () => { mountedRef.current = false; };
  }, [quotes.map(q => q.text).join('|'), duration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ maxWidth: 380, padding: '0 28px', textAlign: 'center' }}>
        <div style={{ width: 28, height: 2, background: accentColor, margin: '0 auto 20px', borderRadius: 2 }} />
        <motion.p style={{ opacity: textOp, y: textY, margin: '0 0 14px', fontSize, color, fontWeight: 400, lineHeight: 1.65, fontStyle: 'italic' }}>
          "{quotes[idx].text}"
        </motion.p>
        <motion.span style={{ opacity: attrOp, y: attrY, display: 'block', fontSize: attrSize, color: attrColor, letterSpacing: '0.06em' }}>
          {quotes[idx].attr}
        </motion.span>
      </div>
    </div>
  );
}

// ── 59. RedactedReveal ───────────────────────────────────────────────────────────
// Words start as solid redacted bars. Bars lift off one by one revealing the real word.
// Uses DOM refs for bar opacity + word visibility — no per-frame React state.
function RedactedReveal({ words = ['CLASSIFIED', 'INTELLIGENCE', 'PROTOCOL', 'SIGMA'], revealDelay = 480, holdMs = 2200, loop = true, fontSize = 'clamp(1.8rem, 4vw, 3rem)', color = '#ffffff', barColor = '#ffffff', fontWeight = 800, letterSpacing = '0.08em', background = 'transparent', wrapperStyle }: { words?: string[]; revealDelay?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; barColor?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      // Reset: bars visible, words hidden
      words.forEach((_, i) => {
        const bar = barRefs.current[i]; const word = wordRefs.current[i];
        if (bar) { bar.style.opacity = '1'; bar.style.transform = 'scaleY(1)'; }
        if (word) word.style.opacity = '0';
      });
      await new Promise((r) => setTimeout(r, 500));
      // Reveal one by one
      for (let i = 0; i < words.length; i++) {
        if (!mountedRef.current) return;
        const bar = barRefs.current[i]; const word = wordRefs.current[i];
        if (word) await animate(word, { opacity: [0, 1] }, { duration: 0.08 });
        if (bar) await animate(bar, { opacity: 0, scaleY: 0 }, { duration: 0.22, ease: [0.7, 0, 1, 1] });
        await new Promise((r) => setTimeout(r, revealDelay));
      }
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      // Re-redact
      await Promise.all(words.map((_, i) => {
        const bar = barRefs.current[i]; const word = wordRefs.current[i];
        const p: Promise<unknown>[] = [];
        if (bar) p.push(animate(bar, { opacity: 1, scaleY: 1 }, { duration: 0.18 }));
        if (word) p.push(animate(word, { opacity: 0 }, { duration: 0.1 }));
        return Promise.all(p);
      }));
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 400)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [words.join('|'), revealDelay, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7em', alignItems: 'flex-start' }}>
        {words.map((word, i) => (
          <div key={i} style={{ position: 'relative', display: 'inline-block' }}>
            <span ref={(el) => { wordRefs.current[i] = el; }} style={{ fontSize, fontWeight, color, letterSpacing, opacity: 0, display: 'block', lineHeight: 1, userSelect: 'none' }}>{word}</span>
            <div ref={(el) => { barRefs.current[i] = el; }} style={{ position: 'absolute', inset: '-0.08em -0.18em', background: barColor, borderRadius: '0.12em', transformOrigin: 'center' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 60. WordWeight ───────────────────────────────────────────────────────────────
// Words in a sentence each carry a different font-weight. The "heaviest" word pulses
// and shifts position each cycle. Purely CSS-driven weight cycling.
function WordWeight({ sentence = 'build fast ship clean scale smart', duration = 0.6, holdMs = 1800, loop = true, fontSize = 'clamp(1.6rem, 3.5vw, 2.8rem)', color = '#ffffff', accentColor = '#fde047', background = 'transparent', wrapperStyle }: { sentence?: string; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; accentColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const words = sentence.trim().split(/\s+/);
  const weights = [200, 300, 400, 500, 600, 700, 800, 900];
  const [heavyIdx, setHeavyIdx] = useState(0);
  const pulseScale = useMotionValue(1);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    let current = 0;
    async function cycle() {
      if (!mountedRef.current) return;
      current = (current + 1) % words.length;
      setHeavyIdx(current);
      await animate(pulseScale, [1, 1.12, 1], { duration: 0.5, ease: 'easeInOut', times: [0, 0.4, 1] });
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      if (loopRef.current) cycle();
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [sentence, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4em', justifyContent: 'center', maxWidth: '80%' }}>
        {words.map((word, i) => {
          const w = weights[i % weights.length];
          const isHeavy = i === heavyIdx;
          return isHeavy ? (
            <motion.span key={i} style={{ scale: pulseScale, fontSize, fontWeight: 900, color: accentColor, lineHeight: 1, display: 'inline-block', transition: 'color 0.3s ease' }}>{word}</motion.span>
          ) : (
            <span key={i} style={{ fontSize, fontWeight: w, color: i < heavyIdx ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.22)', lineHeight: 1, display: 'inline-block', transition: 'color 0.3s ease' }}>{word}</span>
          );
        })}
      </div>
    </div>
  );
}

// ── 61. SignalNoise ──────────────────────────────────────────────────────────────
// Text renders cleanly, then random characters drop into static/noise glyphs and restore.
// Simulates a bad transmission. Uses DOM refs — no React re-render per tick.
function SignalNoise({ text = 'SIGNAL LOST', noiseRate = 0.18, interval = 80, holdMs = 2400, loop = true, fontSize = 'clamp(2rem, 5vw, 4rem)', color = '#ffffff', noiseColor = 'rgba(255,255,255,0.35)', fontWeight = 700, fontFamily = 'monospace', letterSpacing = '0.1em', background = 'transparent', wrapperStyle }: { text?: string; noiseRate?: number; interval?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; noiseColor?: string; fontWeight?: number | string; fontFamily?: string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const chars = text.split('');
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const GLYPHS = '!@#$%^&*<>?/\|[]{}~`';
  useEffect(() => {
    mountedRef.current = true;
    let tickId: ReturnType<typeof setInterval>;
    async function cycle() {
      if (!mountedRef.current) return;
      // Show clean text first
      chars.forEach((c, i) => {
        const el = spanRefs.current[i];
        if (el) { el.textContent = c; el.style.color = color; }
      });
      await new Promise((r) => setTimeout(r, holdMs * 0.4));
      if (!mountedRef.current) return;
      // Start noise
      tickId = setInterval(() => {
        if (!mountedRef.current) { clearInterval(tickId); return; }
        chars.forEach((c, i) => {
          const el = spanRefs.current[i];
          if (!el || c === ' ') return;
          if (Math.random() < noiseRate) {
            el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            el.style.color = noiseColor;
          } else {
            el.textContent = c;
            el.style.color = color;
          }
        });
      }, interval);
      await new Promise((r) => setTimeout(r, holdMs));
      clearInterval(tickId);
      if (!mountedRef.current) return;
      // Restore clean
      chars.forEach((c, i) => {
        const el = spanRefs.current[i];
        if (el) { el.textContent = c; el.style.color = color; }
      });
      await new Promise((r) => setTimeout(r, 600));
      if (!mountedRef.current) return;
      if (loopRef.current) cycle();
    }
    cycle();
    return () => { mountedRef.current = false; clearInterval(tickId); };
  }, [text, noiseRate, interval, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ fontFamily, display: 'flex', letterSpacing }}>
        {chars.map((char, i) => (
          <span key={i} ref={(el) => { spanRefs.current[i] = el; }} style={{ fontSize, fontWeight, color, display: 'inline-block', whiteSpace: 'pre' }}>{char}</span>
        ))}
      </div>
    </div>
  );
}

// ── 62. EchoPrint ───────────────────────────────────────────────────────────────
// A word stamps in cleanly, then ghost echo copies trail behind it with decreasing
// opacity and slight x/y offset — like an ink stamp with bleed. Echoes fade, word stays.
function EchoPrint({ text = 'ECHO', echoCount = 4, echoOffsetX = 6, echoOffsetY = 3, duration = 0.45, holdMs = 2000, loop = true, fontSize = 'clamp(3.5rem, 9vw, 7rem)', color = '#ffffff', fontWeight = 900, letterSpacing = '-0.04em', background = 'transparent', wrapperStyle }: { text?: string; echoCount?: number; echoOffsetX?: number; echoOffsetY?: number; duration?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const mainRef = useRef<HTMLSpanElement>(null);
  const echoRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      // Reset
      if (mainRef.current) { mainRef.current.style.opacity = '0'; mainRef.current.style.transform = 'scale(1.08)'; }
      echoRefs.current.forEach(el => { if (el) el.style.opacity = '0'; });
      // Stamp main word in
      if (mainRef.current) {
        await animate(mainRef.current, { opacity: 1, transform: 'scale(1)' }, { duration: 0.18, ease: [0.7, 0, 0.84, 0] });
      }
      if (!mountedRef.current) return;
      // Fire echoes sequentially
      for (let e = 0; e < Math.min(echoCount, 8); e++) {
        if (!mountedRef.current) return;
        const el = echoRefs.current[e];
        if (!el) continue;
        el.style.opacity = String(0.42 - e * 0.08);
        await new Promise((r) => setTimeout(r, 55));
        animate(el, { opacity: 0 }, { duration: duration + e * 0.15, ease: 'easeOut' });
      }
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      if (mainRef.current) await animate(mainRef.current, { opacity: 0 }, { duration: 0.35, ease: 'easeIn' });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, echoCount, duration, holdMs]);
  const textStyle: React.CSSProperties = { fontSize, fontWeight, color, letterSpacing, lineHeight: 1, userSelect: 'none', whiteSpace: 'nowrap', display: 'block' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        {Array.from({ length: Math.min(echoCount, 8) }).map((_, e) => (
          <span key={e} ref={(el) => { echoRefs.current[e] = el; }}
            style={{ ...textStyle, position: 'absolute', top: (e + 1) * echoOffsetY, left: (e + 1) * echoOffsetX, opacity: 0, pointerEvents: 'none' }}
          >{text}</span>
        ))}
        <span ref={mainRef} style={{ ...textStyle, position: 'relative', opacity: 0, willChange: 'transform, opacity' }}>{text}</span>
      </div>
    </div>
  );
}

// ── 63. TypewriterDelete ─────────────────────────────────────────────────────────
// Types a phrase character by character, then the cursor selects backward and deletes,
// then types the next phrase. Cycles through phrases. Feels like live editing.
function TypewriterDelete({ phrases = ['Build with AI', 'Ship faster', 'Scale infinitely', 'Start today'], typeSpeed = 68, deleteSpeed = 38, holdMs = 1400, loop = true, fontSize = 'clamp(1.8rem, 4vw, 3.2rem)', color = '#ffffff', cursorColor = '#6366f1', fontWeight = 700, background = 'transparent', wrapperStyle }: { phrases?: string[]; typeSpeed?: number; deleteSpeed?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; cursorColor?: string; fontWeight?: number | string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const displayRef = useRef<HTMLSpanElement>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle(pi: number) {
      if (!mountedRef.current) return;
      const phrase = phrases[pi];
      // Type in
      for (let i = 0; i <= phrase.length; i++) {
        if (!mountedRef.current) return;
        if (displayRef.current) displayRef.current.textContent = phrase.slice(0, i);
        await new Promise((r) => setTimeout(r, typeSpeed));
      }
      await new Promise((r) => setTimeout(r, holdMs));
      // Delete backward
      for (let i = phrase.length; i >= 0; i--) {
        if (!mountedRef.current) return;
        if (displayRef.current) displayRef.current.textContent = phrase.slice(0, i);
        await new Promise((r) => setTimeout(r, deleteSpeed));
      }
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, 260));
      if (loopRef.current || pi < phrases.length - 1) cycle((pi + 1) % phrases.length);
    }
    cycle(0);
    return () => { mountedRef.current = false; };
  }, [phrases.join('|'), typeSpeed, deleteSpeed, holdMs]);
  const uid = useRef(`twd-${Math.random().toString(36).slice(2,7)}`).current;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <style>{`@keyframes ${uid}-blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.08em' }}>
        <span ref={displayRef} style={{ fontSize, fontWeight, color, lineHeight: 1, letterSpacing: '-0.02em' }} />
        <span style={{ display: 'inline-block', width: '0.06em', height: '1.1em', background: cursorColor, borderRadius: 2, animation: `${uid}-blink 0.9s step-end infinite`, flexShrink: 0, verticalAlign: 'middle' }} />
      </div>
    </div>
  );
}

// ── 64. SentenceBuilder ──────────────────────────────────────────────────────────
// Words drop into position from above one at a time, each landing with a bounce settle.
// Per-word, not per-character. Clean and impactful for short phrases.
function SentenceBuilder({ words = ['Agents', 'that', 'think,', 'build,', 'and', 'ship.'], dropDuration = 0.5, staggerMs = 180, holdMs = 2400, loop = true, fontSize = 'clamp(1.8rem, 4vw, 3rem)', color = '#ffffff', accentColor = '#6366f1', fontWeight = 700, letterSpacing = '-0.02em', background = 'transparent', wrapperStyle }: { words?: string[]; dropDuration?: number; staggerMs?: number; holdMs?: number; loop?: boolean; fontSize?: string; color?: string; accentColor?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      words.forEach((_, i) => {
        const el = wordRefs.current[i];
        if (el) { el.style.transform = 'translateY(-48px)'; el.style.opacity = '0'; }
      });
      await new Promise((r) => setTimeout(r, 200));
      const drops = words.map((_, i) =>
        new Promise<void>((res) => setTimeout(async () => {
          if (!mountedRef.current) { res(); return; }
          const el = wordRefs.current[i];
          if (!el) { res(); return; }
          await animate(el, { transform: ['translateY(-48px)', 'translateY(6px)', 'translateY(0px)'], opacity: [0, 1, 1] }, { duration: dropDuration, ease: [0.16, 1, 0.3, 1], times: [0, 0.75, 1] });
          res();
        }, i * staggerMs))
      );
      await Promise.all(drops);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await Promise.all(words.map((_, i) => {
        const el = wordRefs.current[i];
        return el ? animate(el, { opacity: 0, transform: 'translateY(12px)' }, { duration: 0.3, ease: 'easeIn', delay: i * 0.03 }) : Promise.resolve();
      }));
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 250)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [words.join(' '), dropDuration, staggerMs, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, overflow: 'hidden', background, ...wrapperStyle }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35em', justifyContent: 'center', maxWidth: '82%' }}>
        {words.map((word, i) => (
          <span key={i} ref={(el) => { wordRefs.current[i] = el; }}
            style={{ fontSize, fontWeight, color: word.endsWith(',') || word.endsWith('.') ? color : i % 3 === 0 ? accentColor : color, letterSpacing, lineHeight: 1.1, display: 'inline-block', opacity: 0, willChange: 'transform, opacity' }}
          >{word}</span>
        ))}
      </div>
    </div>
  );
}

// ── 65. HeatMapText ──────────────────────────────────────────────────────────────
// Each character is colored on a shifting heat spectrum — blue → violet → orange → yellow.
// The heat band slowly sweeps across the text continuously.
function HeatMapText({ text = 'OVERHEAT', speed = 0.6, fontSize = 'clamp(2.5rem, 6vw, 5rem)', fontWeight = 900, letterSpacing = '0.1em', background = 'transparent', wrapperStyle }: { text?: string; speed?: number; fontSize?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const chars = text.split('');
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const frameRef = useRef<number>(0);
  const startRef = useRef(Date.now());
  const mountedRef = useRef(true);
  // Heat color: 0=cold blue, 0.5=violet/orange, 1=hot yellow
  function heatColor(t: number): string {
    const tc = Math.max(0, Math.min(1, t));
    if (tc < 0.25) {
      const f = tc / 0.25;
      return `rgb(${Math.round(f * 99)},${Math.round(f * 102)},${Math.round(147 + f * (241 - 147))})`;
    } else if (tc < 0.5) {
      const f = (tc - 0.25) / 0.25;
      return `rgb(${Math.round(99 + f * (249 - 99))},${Math.round(102 - f * 40)},${Math.round(241 - f * 180)})`;
    } else if (tc < 0.75) {
      const f = (tc - 0.5) / 0.25;
      return `rgb(${Math.round(249 + f * 2)},${Math.round(62 + f * 88)},${Math.round(61 - f * 40)})`;
    } else {
      const f = (tc - 0.75) / 0.25;
      return `rgb(${Math.round(251)},${Math.round(150 + f * 54)},${Math.round(21 + f * 0)})`;
    }
  }
  useEffect(() => {
    mountedRef.current = true;
    function tick() {
      if (!mountedRef.current) return;
      const t = (Date.now() - startRef.current) / 1000 * speed;
      chars.forEach((_, i) => {
        const el = spanRefs.current[i];
        if (!el) return;
        const pos = (i / Math.max(chars.length - 1, 1) + t) % 1;
        el.style.color = heatColor(pos);
      });
      frameRef.current = requestAnimationFrame(tick);
    }
    frameRef.current = requestAnimationFrame(tick);
    return () => { mountedRef.current = false; cancelAnimationFrame(frameRef.current); };
  }, [text, speed]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ display: 'flex', letterSpacing }}>
        {chars.map((char, i) => (
          <span key={i} ref={(el) => { spanRefs.current[i] = el; }} style={{ fontSize, fontWeight, display: 'inline-block', whiteSpace: 'pre', willChange: 'color' }}>{char}</span>
        ))}
      </div>
    </div>
  );
}

// ── 66. MirrorText ───────────────────────────────────────────────────────────────
// A word renders normally with a flipped reflection below — like a floor/water reflection.
// Reflection fades via gradient mask. Both breathe slightly out of sync via motion values.
function MirrorText({ text = 'REFLECT', duration = 3.2, fontSize = 'clamp(2.5rem, 6vw, 5rem)', color = '#ffffff', reflectionColor = 'rgba(255,255,255,0.18)', fontWeight = 900, letterSpacing = '-0.03em', background = 'transparent', wrapperStyle }: { text?: string; duration?: number; fontSize?: string; color?: string; reflectionColor?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const uid = useRef(`mir-${Math.random().toString(36).slice(2,7)}`).current;
  const mainY = useMotionValue(0);
  const reflY = useMotionValue(0);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    // Main breathes up/down gently
    async function breatheMain() {
      if (!mountedRef.current) return;
      await animate(mainY, -5, { duration: duration / 2, ease: 'easeInOut' });
      if (!mountedRef.current) return;
      await animate(mainY, 0, { duration: duration / 2, ease: 'easeInOut' });
      if (mountedRef.current) breatheMain();
    }
    // Reflection breathes opposite, slightly delayed
    async function breatheRefl() {
      await new Promise((r) => setTimeout(r, (duration / 4) * 1000));
      async function loop() {
        if (!mountedRef.current) return;
        await animate(reflY, 5, { duration: duration / 2, ease: 'easeInOut' });
        if (!mountedRef.current) return;
        await animate(reflY, 0, { duration: duration / 2, ease: 'easeInOut' });
        if (mountedRef.current) loop();
      }
      loop();
    }
    breatheMain(); breatheRefl();
    return () => { mountedRef.current = false; };
  }, [duration]);
  const textStyle: React.CSSProperties = { fontSize, fontWeight, letterSpacing, lineHeight: 1, userSelect: 'none', whiteSpace: 'nowrap', display: 'block' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
        <motion.span style={{ ...textStyle, color, y: mainY }}>{text}</motion.span>
        <div style={{ position: 'relative', overflow: 'hidden', height: '1.1em' }}>
          <motion.span style={{ ...textStyle, color: reflectionColor, transform: 'scaleY(-1)', y: reflY, transformOrigin: 'top', display: 'block' }}>{text}</motion.span>
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, transparent 0%, ${background || '#000'} 85%)` }} />
        </div>
      </div>
    </div>
  );
}

// ── 67. StackedTitles ────────────────────────────────────────────────────────────
// Three lines (label → subtitle → title) reveal via clip-path wipes from left,
// staggered 150ms apart. Then all fade out together. Editorial title card feel.
function StackedTitles({ label = 'INTRODUCING', subtitle = 'The next generation of', title = 'AI Interfaces', duration = 0.55, staggerMs = 160, holdMs = 2600, loop = true, titleSize = 'clamp(2rem, 5vw, 4rem)', subtitleSize = 'clamp(0.9rem, 1.8vw, 1.3rem)', labelSize = 'clamp(0.55rem, 1vw, 0.72rem)', titleColor = '#ffffff', subtitleColor = 'rgba(255,255,255,0.65)', labelColor = 'rgba(255,255,255,0.35)', accentColor = '#6366f1', background = 'transparent', wrapperStyle }: { label?: string; subtitle?: string; title?: string; duration?: number; staggerMs?: number; holdMs?: number; loop?: boolean; titleSize?: string; subtitleSize?: string; labelSize?: string; titleColor?: string; subtitleColor?: string; labelColor?: string; accentColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const labelRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  const lines = [labelRef, subtitleRef, titleRef];
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      if (wrapRef.current) wrapRef.current.style.opacity = '1';
      lines.forEach(ref => { if (ref.current) ref.current.style.clipPath = 'inset(0 100% 0 0)'; });
      await new Promise((r) => setTimeout(r, 200));
      const reveals = lines.map((ref, i) =>
        new Promise<void>((res) => setTimeout(async () => {
          if (!mountedRef.current) { res(); return; }
          const el = ref.current;
          if (!el) { res(); return; }
          await animate(el, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration, ease: [0.16, 1, 0.3, 1] });
          res();
        }, i * staggerMs))
      );
      await Promise.all(reveals);
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      if (wrapRef.current) await animate(wrapRef.current, { opacity: 0 }, { duration: 0.4, ease: 'easeIn' });
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [label, subtitle, title, duration, staggerMs, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div ref={wrapRef} style={{ textAlign: 'left', maxWidth: '75%' }}>
        <div ref={labelRef} style={{ fontSize: labelSize, fontWeight: 600, color: labelColor, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '0.8em', clipPath: 'inset(0 100% 0 0)' }}>{label}</div>
        <div style={{ width: 24, height: 2, background: accentColor, marginBottom: '0.6em', borderRadius: 2 }} />
        <div ref={subtitleRef} style={{ fontSize: subtitleSize, fontWeight: 400, color: subtitleColor, marginBottom: '0.3em', clipPath: 'inset(0 100% 0 0)', lineHeight: 1.3 }}>{subtitle}</div>
        <div ref={titleRef} style={{ fontSize: titleSize, fontWeight: 800, color: titleColor, letterSpacing: '-0.03em', lineHeight: 1.1, clipPath: 'inset(0 100% 0 0)' }}>{title}</div>
      </div>
    </div>
  );
}


// ── 68. WordSlam ─────────────────────────────────────────────────────────────────
// Words slam in one at a time at scale 3→1, hard stop. SVG shockwave ring expands on impact.
// GSAP for the SVG ring, motion values for the word scale/opacity.
function WordSlam({ words = ['FAST.', 'BOLD.', 'NOW.', 'YOURS.'], holdMs = 900, slamDuration = 0.18, loop = true, fontSize = 'clamp(3rem, 8vw, 6.5rem)', color = '#ffffff', ringColor = 'rgba(255,255,255,0.22)', fontWeight = 900, letterSpacing = '-0.04em', background = 'transparent', wrapperStyle }: { words?: string[]; holdMs?: number; slamDuration?: number; loop?: boolean; fontSize?: string; color?: string; ringColor?: string; fontWeight?: number | string; letterSpacing?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const [idx, setIdx] = useState(0);
  const wordOp = useMotionValue(0);
  const wordScale = useMotionValue(3);
  const ringRef = useRef<SVGEllipseElement>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle(i: number) {
      if (!mountedRef.current) return;
      setIdx(i);
      wordOp.set(0); wordScale.set(3);
      // Slam in — fast, hard stop
      await Promise.all([
        animate(wordScale, 1, { duration: slamDuration, ease: [0.7, 0, 0.84, 0] }),
        animate(wordOp, 1, { duration: slamDuration * 0.6, ease: 'easeOut' }),
      ]);
      // Shockwave ring via GSAP
      if (ringRef.current) {
        gsap.fromTo(ringRef.current,
          { attr: { rx: 20, ry: 8 }, opacity: 0.7, strokeWidth: 2.5 },
          { attr: { rx: 220, ry: 55 }, opacity: 0, strokeWidth: 0.5, duration: 0.7, ease: 'power2.out' }
        );
      }
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      await animate(wordOp, 0, { duration: 0.18, ease: 'easeIn' });
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, 80));
      if (loopRef.current || i < words.length - 1) cycle((i + 1) % words.length);
    }
    cycle(0);
    return () => { mountedRef.current = false; };
  }, [words.join('|'), holdMs, slamDuration]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, position: 'relative', overflow: 'hidden', ...wrapperStyle }}>
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet">
        <ellipse ref={ringRef} cx="300" cy="180" rx="20" ry="8" fill="none" stroke={ringColor} strokeWidth="2.5" opacity="0" />
      </svg>
      <motion.span style={{ opacity: wordOp, scale: wordScale, fontSize, fontWeight, color, letterSpacing, lineHeight: 1, display: 'block', userSelect: 'none', willChange: 'transform, opacity', zIndex: 1 }}>
        {words[idx]}
      </motion.span>
    </div>
  );
}

// ── 69. OutlineToFill ────────────────────────────────────────────────────────────
// SVG text: starts as stroke outlines only, fill floods in bottom-to-top via clipPath.
// Smooth, satisfying — stroke shrinks as fill takes over.
function OutlineToFill({ text = 'FILLED', duration = 1.6, holdMs = 2000, loop = true, fontSize = 120, color = '#ffffff', strokeColor = 'rgba(255,255,255,0.55)', strokeWidth = 1.2, fontWeight = 900, background = 'transparent', wrapperStyle }: { text?: string; duration?: number; holdMs?: number; loop?: boolean; fontSize?: number; color?: string; strokeColor?: string; strokeWidth?: number; fontWeight?: number | string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const uid = useRef(`otf-${Math.random().toString(36).slice(2,7)}`).current;
  const clipRectRef = useRef<SVGRectElement>(null);
  const strokeRef = useRef<SVGTextElement>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    async function cycle() {
      if (!mountedRef.current) return;
      // Reset: no fill, full stroke
      if (clipRectRef.current) gsap.set(clipRectRef.current, { attr: { y: '100%', height: '0%' } });
      if (strokeRef.current) gsap.set(strokeRef.current, { strokeWidth, opacity: 1 });
      await new Promise((r) => setTimeout(r, 400));
      if (!mountedRef.current) return;
      // Flood fill upward + shrink stroke
      const tl = gsap.timeline();
      if (clipRectRef.current) tl.to(clipRectRef.current, { attr: { y: '0%', height: '100%' }, duration, ease: 'power2.inOut' }, 0);
      if (strokeRef.current) tl.to(strokeRef.current, { strokeWidth: 0, duration: duration * 0.85, ease: 'power2.in' }, 0);
      await new Promise<void>((r) => tl.eventCallback('onComplete', r));
      if (!mountedRef.current) return;
      await new Promise((r) => setTimeout(r, holdMs));
      if (!mountedRef.current) return;
      // Fade out
      if (strokeRef.current) await new Promise<void>((r) => gsap.to(strokeRef.current!, { opacity: 0, duration: 0.4, ease: 'power1.in', onComplete: r }));
      if (!mountedRef.current) return;
      if (loopRef.current) { await new Promise((r) => setTimeout(r, 300)); cycle(); }
    }
    cycle();
    return () => { mountedRef.current = false; };
  }, [text, duration, holdMs]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <svg viewBox="0 0 600 200" style={{ width: '100%', maxWidth: 600, overflow: 'visible' }}>
        <defs>
          <clipPath id={`${uid}-clip`}>
            <rect ref={clipRectRef} x="0" y="100%" width="100%" height="0%" />
          </clipPath>
        </defs>
        {/* Stroke-only outline */}
        <text ref={strokeRef} x="50%" y="68%" textAnchor="middle" dominantBaseline="middle"
          fontSize={fontSize} fontWeight={fontWeight} fill="none" stroke={strokeColor} strokeWidth={strokeWidth}
          style={{ fontFamily: 'inherit' }}>{text}</text>
        {/* Fill layer revealed by clip */}
        <text x="50%" y="68%" textAnchor="middle" dominantBaseline="middle"
          fontSize={fontSize} fontWeight={fontWeight} fill={color} stroke="none"
          clipPath={`url(#${uid}-clip)`} style={{ fontFamily: 'inherit' }}>{text}</text>
      </svg>
    </div>
  );
}

// ── 73. OrbitTag ──────────────────────────────────────────────────────────────────
// A center word with small SVG label tags orbiting in an elliptical path.
// Tags slow near top, speed at bottom (Kepler-style). Center word pulses on closest pass.
// Pure GSAP MotionPath-free approach: parametric sin/cos on rAF.
function OrbitTag({ centerWord = 'AI', tags = ['fast', 'scalable', 'open', 'reliable', 'smart'], orbitRx = 170, orbitRy = 60, speed = 0.28, loop = true, centerSize = 'clamp(2.5rem, 6vw, 4.5rem)', tagSize = '0.7rem', centerColor = '#ffffff', tagColor = 'rgba(255,255,255,0.6)', tagBg = 'rgba(255,255,255,0.06)', tagBorder = 'rgba(255,255,255,0.12)', accentColor = '#6366f1', background = 'transparent', wrapperStyle }: { centerWord?: string; tags?: string[]; orbitRx?: number; orbitRy?: number; speed?: number; loop?: boolean; centerSize?: string; tagSize?: string; centerColor?: string; tagColor?: string; tagBg?: string; tagBorder?: string; accentColor?: string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tagEls = useRef<(HTMLDivElement | null)[]>([]);
  const centerRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number>(0);
  const startRef = useRef(Date.now());
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    const cx = 0; const cy = 0;
    const n = tags.length;
    function tick() {
      if (!mountedRef.current) return;
      const t = (Date.now() - startRef.current) / 1000 * speed;
      let minDist = Infinity;
      tags.forEach((_, i) => {
        const el = tagEls.current[i];
        if (!el) return;
        // Offset each tag evenly around the ellipse
        const angle = t * Math.PI * 2 + (i / n) * Math.PI * 2;
        const x = cx + orbitRx * Math.cos(angle);
        const y = cy + orbitRy * Math.sin(angle);
        el.style.transform = `translate(${x}px, ${y}px)`;
        // Opacity: brighter when near bottom (closest to viewer)
        const brightness = (Math.sin(angle) + 1) / 2;
        el.style.opacity = String(0.35 + brightness * 0.65);
        el.style.scale = String(0.82 + brightness * 0.22);
        // Track closest tag
        const dist = Math.abs(y - orbitRy);
        if (dist < minDist) minDist = dist;
      });
      // Pulse center when any tag is at closest point (bottom)
      if (centerRef.current) {
        const pulse = 1 + (1 - Math.min(minDist, orbitRy) / orbitRy) * 0.06;
        centerRef.current.style.transform = `scale(${pulse})`;
      }
      frameRef.current = requestAnimationFrame(tick);
    }
    frameRef.current = requestAnimationFrame(tick);
    return () => { mountedRef.current = false; cancelAnimationFrame(frameRef.current); };
  }, [tags.join('|'), orbitRx, orbitRy, speed]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div ref={containerRef} style={{ position: 'relative', width: orbitRx * 2 + 80, height: orbitRy * 2 + 80, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Orbit ellipse guide */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} viewBox={`0 0 ${orbitRx * 2 + 80} ${orbitRy * 2 + 80}`}>
          <ellipse cx={(orbitRx * 2 + 80) / 2} cy={(orbitRy * 2 + 80) / 2} rx={orbitRx} ry={orbitRy} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="4 6" />
        </svg>
        {/* Center word */}
        <span ref={centerRef} style={{ fontSize: centerSize, fontWeight: 800, color: centerColor, letterSpacing: '-0.04em', userSelect: 'none', zIndex: 2, display: 'block', transition: 'transform 0.1s ease', position: 'relative' }}>{centerWord}</span>
        {/* Tags — positioned relative to center via transform */}
        {tags.map((tag, i) => (
          <div key={i} ref={(el) => { tagEls.current[i] = el; }}
            style={{ position: 'absolute', top: '50%', left: '50%', marginTop: -12, marginLeft: -24,
              fontSize: tagSize, color: tagColor, background: tagBg, border: `1px solid ${tagBorder}`,
              borderRadius: '0.3em', padding: '0.25em 0.5em', whiteSpace: 'nowrap', userSelect: 'none',
              pointerEvents: 'none', willChange: 'transform, opacity' }}
          >{tag}</div>
        ))}
      </div>
    </div>
  );
}

// ── 75. LetterSpacingPulse ───────────────────────────────────────────────────────
// A word breathes through its letter-spacing — tight → wide → tight.
// An SVG baseline rule stretches and contracts in sync below. Hypnotic, ambient.
function LetterSpacingPulse({ text = 'BREATHE', minSpacing = '-0.04em', maxSpacing = '0.45em', duration = 2.2, loop = true, fontSize = 'clamp(2rem, 5vw, 4rem)', color = '#ffffff', lineColor = 'rgba(255,255,255,0.2)', fontWeight = 800, background = 'transparent', wrapperStyle }: { text?: string; minSpacing?: string; maxSpacing?: string; duration?: number; loop?: boolean; fontSize?: string; color?: string; lineColor?: string; fontWeight?: number | string; background?: string; wrapperStyle?: React.CSSProperties }) {
  const textRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const mountedRef = useRef(true);
  const loopRef = useRef(loop); loopRef.current = loop;
  useEffect(() => {
    mountedRef.current = true;
    if (textRef.current) gsap.set(textRef.current, { letterSpacing: minSpacing, opacity: 1 });
    if (lineRef.current) gsap.set(lineRef.current, { attr: { x1: '35%', x2: '65%' }, opacity: 0.2 });
    function breathe() {
      if (!mountedRef.current) return;
      const tl = gsap.timeline({ onComplete: () => { if (loopRef.current && mountedRef.current) breathe(); } });
      // Expand
      tl.to(textRef.current, { letterSpacing: maxSpacing, duration, ease: 'sine.inOut' }, 0);
      tl.to(lineRef.current, { attr: { x1: '12%', x2: '88%' }, opacity: 0.45, duration, ease: 'sine.inOut' }, 0);
      // Contract
      tl.to(textRef.current, { letterSpacing: minSpacing, duration, ease: 'sine.inOut' });
      tl.to(lineRef.current, { attr: { x1: '35%', x2: '65%' }, opacity: 0.2, duration, ease: 'sine.inOut' }, `-=${duration}`);
    }
    breathe();
    return () => { mountedRef.current = false; gsap.killTweensOf([textRef.current, lineRef.current]); };
  }, [text, minSpacing, maxSpacing, duration]);
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, background, ...wrapperStyle }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <span ref={textRef} style={{ fontSize, fontWeight, color, lineHeight: 1, display: 'block', userSelect: 'none' }}>{text}</span>
        <svg viewBox="0 0 400 4" style={{ width: 400, overflow: 'visible' }}>
          <line ref={lineRef} x1="35%" y1="2" x2="65%" y2="2" stroke={lineColor} strokeWidth="1" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

// ── Coming Soon Shimmer Card ──────────────────────────────────────────────────
function ComingSoonCard({ category, name }: { category: string; name: string }) {
  return (
    <div className="flex flex-col gap-3 p-6">
      <div>
        <p className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          {category}
        </p>
        <p className="font-mono text-sm text-foreground">{name}</p>
      </div>
      {/* Shimmer lines */}
      <div className="flex flex-col gap-2 mt-1">
        {[80, 60, 70].map((w, i) => (
          <div
            key={i}
            className="h-2 rounded-full relative overflow-hidden bg-border/60"
            style={{ width: `${w}%` }}
          >
            <div
              className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          </div>
        ))}
      </div>
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground/40 mt-1">
        Coming soon
      </p>
    </div>
  );
}

// ── Filter tabs ───────────────────────────────────────────────────────────────
type FilterTab = 'all' | 'text' | 'image';

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all',   label: 'All'   },
  { id: 'text',  label: 'Text'  },
  { id: 'image', label: 'Image' },
];

// ── Component Showcase ────────────────────────────────────────────────────────
export function ComponentShowcase() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const show = (type: FilterTab) => activeFilter === 'all' || activeFilter === type;

  return (
    <section className="py-20">

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <p className="mb-6 text-center text-xs uppercase tracking-widest text-muted-foreground">
          Components
        </p>

        {/* ── Filter tabs ── */}
        <div className="flex items-center justify-center gap-1 mb-10">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={[
                  'relative px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50',
                  active
                    ? 'bg-foreground text-background shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-border/60',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-bleed grid — image tab uses 2-col, text tab uses 3-col */}
      <div className={`grid grid-cols-1 divide-y divide-border border-y border-border ${activeFilter === 'image' ? 'md:grid-cols-2 md:divide-x' : 'md:grid-cols-2 md:divide-x lg:grid-cols-3'}`}>

        {/* ── 1. TextType — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · TextType
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360 }}>
              <div style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.02em' }}>
                <TextType
                  text={[
                    'Generating...',
                    'Searching...',
                    'Almost done.',
                    'Done ✓',
                  ]}
                  typingSpeed={45}
                  pauseDuration={1800}
                  loop
                />
              </div>
            </div>
          </ScrollRevealCard>
        )}

        {/* ── 2. TextTicker — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="flex flex-col justify-center py-12 min-h-[220px] overflow-hidden">
            <p className="mb-5 px-8 text-[10px] uppercase tracking-widest text-muted-foreground">
              Text · TextTicker
            </p>
            <TextTicker
              text="Introducing ·"
              direction="left"
              velocity={60}
              className="text-8xl text-foreground/80"
            />
            <div className="mt-3" />
            <TextTicker
              text="agents-ui ·"
              direction="right"
              velocity={45}
              className="text-8xl text-foreground/20"
            />
          </ScrollRevealCard>
        )}

        {/* ── 4. WaveText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · WaveText
            </p>
            <WaveText
              text="Wave Motion"
              charDelay={0.05}
              waveDuration={1.2}
              waveHeight={14}
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#ffffff"
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 5. CinematicWord — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative flex flex-col min-h-[360px] overflow-hidden bg-[#060606]">
            <p className="absolute top-6 left-8 text-[10px] uppercase tracking-widest text-white/20 z-10">
              Text · CinematicWord
            </p>
            <CinematicWord
              text="Introducing"
              duration={2}
              pauseDuration={900}
              loop
              className="text-[clamp(2.8rem,7vw,6rem)] text-white"
              wrapperClassName="flex-1 w-full"
            />
          </ScrollRevealCard>
        )}

        {/* ── 6. BlurText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#060606' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · BlurText
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 360, gap: '1.2rem' }}>
              <div style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', fontWeight: 600, letterSpacing: '-0.02em', color: '#ffffff' }}>
                <BlurText
                  text="Built for agents."
                  animateBy="words"
                  direction="top"
                  delay={160}
                  stepDuration={0.4}
                  loop
                  forceInView
                />
              </div>
              <div style={{ fontSize: 'clamp(0.75rem, 1.5vw, 1rem)', fontWeight: 400, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.35)', fontFamily: 'monospace' }}>
                <BlurText
                  text="Generate · Stream · Think · Ship"
                  animateBy="letters"
                  direction="bottom"
                  delay={40}
                  stepDuration={0.3}
                  loop
                  forceInView
                />
              </div>
            </div>
          </ScrollRevealCard>
        )}

        {/* ── 8a. CinematicSplit — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CinematicSplit</p>
            <CinematicSplit
              text="ACTION"
              splitDistance={70}
              slamDuration={0.38}
              holdMs={2000}
              loop={true}
              fontSize="clamp(3rem, 8vw, 6.5rem)"
            />
          </ScrollRevealCard>
        )}

        {/* ── 8b. BurstText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#080808' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · BurstText
            </p>
            <BurstText
              text="Build. Ship. Now."
              stagger={0.09}
              duration={0.55}
              holdMs={1800}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              background="#080808"
              fontWeight={800}
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 8c. PanText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#080808' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · PanText
            </p>
            <PanText
              text="Pan into view"
              direction="left"
              stagger={0.09}
              duration={0.6}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 9. FontMorph — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[420px]">
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-foreground/20 z-30" style={{ letterSpacing: '0.15em' }}>
              Text · FontMorph
            </p>
            <FontMorph brandWord="agents-ui" />
          </ScrollRevealCard>
        )}

        {/* ── 10. RotateText — type: text ──
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[420px] flex items-center justify-center"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · RotateText
            </p>
            <RotateText
              words={['GENERATE', 'STREAM', 'DEPLOY']}
              wordColors={['#a78bfa', '#ffffff', '#60a5fa']}
              copies={16}
              duration={7}
              radius={110}
              tilt={5}
              fontSize="3rem"
              style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
            />
          </ScrollRevealCard>
        )} */}

        {/* ── 11. DroppingText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard>
            <DroppingTextShowcase />
          </ScrollRevealCard>
        )}

        {/* ── 12. AuroraText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative flex items-center justify-center min-h-[360px] overflow-hidden"
            style={{ background: '#000' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · AuroraText
            </p>
            <AuroraText
              text="agents-ui"
              colors={['#00c2ff', '#ffc640', '#33ff8c', '#e54cff']}
              background="#000000"
              blur="1rem"
              fontSize="clamp(2rem, 4vw, 3.2rem)"
              speed={1}
            />
          </ScrollRevealCard>
        )}

        {/* ── 13. BreatheText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#000' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · BreatheText
            </p>
            <BreatheText
              word="typeface"
              fonts={[
                { family: 'Cormorant Garamond', color: '#f0e6d3' },
                { family: 'Bodoni Moda',        color: '#c4b5fd' },
                { family: 'Fraunces',           color: '#6ee7f7' },
                { family: 'DM Serif Display',   color: '#fda4af' },
              ]}
              breatheDuration={3}
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              background="#000"
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 14. AscendText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · AscendText
            </p>
            <AscendText
              text="The future arrives"
              wordDelay={0.1}
              duration={0.75}
              holdMs={1600}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              background="#0a0a0a"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 15. ImageFloat — image rises from center, floats in air ── */}
        {show('image') && (
          <ScrollRevealCard className="relative" style={{ background: '#000' }}>
            <p className="absolute top-4 left-5 text-[10px] uppercase tracking-widest text-white/15 z-20" style={{ letterSpacing: '0.15em', pointerEvents: 'none' }}>
              Media · ImageFloat
            </p>
            <ImageFloat
              imageSrc="/main.py%20(2).png"
              imageAlt="Code screenshot"
            />
          </ScrollRevealCard>
        )}

        {/* ── 16. WipeText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#060606' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · WipeText
            </p>
            <WipeText
              text="Wipe. Clean. Reveal."
              direction="left"
              stagger={0.08}
              duration={0.6}
              holdMs={1600}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              background="#060606"
              fontWeight={700}
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 17. RollText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#050505' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · RollText
            </p>
            <RollText
              text="Roll into view"
              stagger={0.1}
              duration={0.65}
              holdMs={1600}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              background="#050505"
              fontWeight={700}
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 18. MusicPlayerScene — type: image ── */}
        {show('image') && (
          <ScrollRevealCard className="relative" style={{ background: '#0a0a0f' }}>
            <p className="absolute top-4 left-5 text-[10px] uppercase tracking-widest text-white/15 z-20" style={{ letterSpacing: '0.15em', pointerEvents: 'none' }}>
              Media · MusicPlayerScene
            </p>
            <MusicPlayerScene
              autoAdvanceMs={3200}
              containerFontSize={13}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 19. PopText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · PopText
            </p>
            <PopText
              text="Pop. In. Now."
              stagger={0.08}
              duration={0.5}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 20. FadeText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#050505' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · FadeText
            </p>
            <FadeText
              text="Fade into view"
              stagger={0.1}
              duration={0.7}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 21. RiseText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#060606' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · RiseText
            </p>
            <RiseText
              text="Rise above noise"
              stagger={0.1}
              duration={0.8}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 22. SplitText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · SplitText
            </p>
            <SplitText
              text="Split the frame"
              stagger={0.12}
              duration={0.6}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 23. ScrambleText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#080808' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · ScrambleText
            </p>
            <ScrambleText
              text="agents-ui"
              charDelay={40}
              staggerMs={30}
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#00ff88"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 24. StampText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#050505' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · StampText
            </p>
            <StampText
              text="SHIP IT"
              mode="word"
              stagger={0.08}
              duration={0.3}
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#ffffff"
              fontWeight={900}
              loop={true}
              holdMs={1800}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 25. GlitchText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#000' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · GlitchText
            </p>
            <GlitchText
              text="GLITCH"
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#ff3366"
              glitchInterval={2000}
              glitchDuration={500}
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 26. RevealText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · RevealText
            </p>
            <RevealText
              text="Reveal the truth"
              barColor="#ffffff"
              stagger={0.12}
              duration={0.55}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 27. FocusText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#060606' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · FocusText
            </p>
            <FocusText
              text="Clarity in focus"
              stagger={0.12}
              duration={0.8}
              fontSize="clamp(2rem, 3.5vw, 3rem)"
              color="#ffffff"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 28. KineticText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#000' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · KineticText
            </p>
            <KineticText
              words={['Build', 'Fast', 'Ship']}
              stagger={0.15}
              duration={0.7}
              background="#000"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 29. MorphText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#080808' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · MorphText
            </p>
            <MorphText
              words={['Generate', 'Stream', 'Deploy', 'Scale']}
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#ffffff"
              holdMs={1800}
              transitionMs={600}
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 30. PulseText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#050505' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · PulseText
            </p>
            <PulseText
              text="LIVE"
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#ffffff"
              pulseDuration={1.8}
              pulseScale={1.06}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 31. NeonText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#000' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · NeonText
            </p>
            <NeonText
              text="NEON"
              neonColor="#ff00ff"
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              background="#000"
              flicker={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 32. ShinyText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="flex flex-col items-center justify-center py-12 px-8 min-h-[360px] overflow-hidden relative"
            style={{ background: '#080808' }}
          >
            <p className="absolute top-6 left-8 text-[10px] uppercase tracking-widest text-white/20">
              Text · ShinyText
            </p>
            <ShinyText
              text="agents-ui"
              color="#666"
              shineColor="#fff"
              speed={2.6}
              bulge={false}
              className="text-6xl font-black tracking-tighter"
            />
          </ScrollRevealCard>
        )}

        {/* ── 33. GradientCycleText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#000' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · GradientCycleText
            </p>
            <GradientCycleText
              text="Gradient Flow"
              colors={['#ff0080', '#7928ca', '#0070f3', '#00dfd8', '#ff0080']}
              duration={4}
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              fontWeight={800}
              background="#000"
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 34. ThinkingText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#060606' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · ThinkingText
            </p>
            <ThinkingText
              phrases={['Thinking', 'Processing', 'Almost there', 'One moment']}
              dotCount={3}
              dotSpeed={400}
              phraseHoldMs={1800}
              fontSize="clamp(1.4rem, 2.5vw, 1.8rem)"
              color="#ffffff"
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 35. StreamText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#080808' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · StreamText
            </p>
            <StreamText
              text="Streaming token by token."
              mode="char"
              speed={35}
              fontSize="clamp(1.4rem, 2.5vw, 1.8rem)"
              color="#00ff88"
              background="#080808"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 36. CountUp — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#050505' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · CountUp
            </p>
            <CountUp
              to={1000000}
              from={0}
              duration={2500}
              prefix="$"
              suffix=""
              separator=","
              decimals={0}
              easing="ease-out"
              fontSize="clamp(3rem, 5.5vw, 4.5rem)"
              color="#00ff88"
              fontWeight={800}
              loop={true}
              holdMs={1500}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}

        {/* ── 37. CursorText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard
            className="relative overflow-hidden min-h-[360px]"
            style={{ background: '#0a0a0a' }}
          >
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>
              Text · CursorText
            </p>
            <CursorText
              text="agents-ui[pause]is here[pause]ship now"
              baseSpeed={55}
              pauseMs={700}
              cursorChar="|"
              fontSize="clamp(1.4rem, 2.5vw, 1.8rem)"
              color="#ffffff"
              background="#0a0a0a"
              loop={true}
              style={{ minHeight: 360 }}
            />
          </ScrollRevealCard>
        )}


        {/* ── 38. CinematicReveal — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CinematicReveal</p>
            <CinematicReveal
              text="Light Reveals All"
              duration={1.6}
              pauseDuration={2000}
              loop={true}
              fontSize="clamp(2rem, 4vw, 3.5rem)"
            />
          </ScrollRevealCard>
        )}

        {/* ── 39. CinematicLetterbox — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#0a0a0a' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CinematicLetterbox</p>
            <CinematicLetterbox
              text="A New Era Begins"
              subtitle="Chapter One"
              barHeight="22%"
              duration={1.0}
              pauseDuration={2200}
              loop={true}
              fontSize="clamp(1.4rem, 2.8vw, 2.2rem)"
            />
          </ScrollRevealCard>
        )}

        {/* ── 40. CinematicGlare — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CinematicGlare</p>
            <CinematicGlare
              text="OBSIDIAN"
              holdBeforeMs={1000}
              glareDuration={0.6}
              holdAfterMs={2000}
              loop={true}
              fontSize="clamp(3rem, 7vw, 5.5rem)"
            />
          </ScrollRevealCard>
        )}

        {/* ── 41. ImageReveal right — image from bottom-right, text from left ── */}
        {show('image') && (
          <ScrollRevealCard className="relative" style={{ background: '#000' }}>
            <p className="absolute top-4 left-5 text-[10px] uppercase tracking-widest text-white/15 z-20" style={{ letterSpacing: '0.15em', pointerEvents: 'none' }}>
              Media · ImageReveal
            </p>
            <ImageReveal
              imageSrc="/main.py%20(2).png"
              imageAlt="Code screenshot"
              highlightColor="#f97316"
              containerFontSize={32}
              imageSide="right"
              items={[
                { text: 'The most ', highlight: 'expressive' },
                { text: 'Text to Speech' },
                { text: 'Built for ', highlight: 'AI agents' },
              ]}
            />
          </ScrollRevealCard>
        )}

        {/* ── 42. CinematicDrift — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#060606' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CinematicDrift</p>
            <CinematicDrift
              text="The silence before"
              driftDistance={24}
              direction="left"
              duration={3.0}
              holdMs={2500}
              exitDuration={2.0}
              loop={true}
              fontSize="clamp(1.4rem, 3vw, 2.5rem)"
              letterSpacing="0.18em"
              grain={true}
            />
          </ScrollRevealCard>
        )}


        {/* ── 43. SpeakerCaption — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · SpeakerCaption</p>
            <SpeakerCaption
              text="The future of AI is already here"
              speaker="Host"
              speakerColor="#6366f1"
              wordDelay={320}
              holdMs={1200}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 44. ChapterMarker — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · ChapterMarker</p>
            <ChapterMarker
              chapterNumber="I"
              title="The Beginning"
              lineColor="#6366f1"
              duration={1.0}
              holdMs={2500}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 45. LowerThird — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#0a0a14' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · LowerThird</p>
            <LowerThird
              name="Alex Chen"
              title="AI Research Lead"
              accentColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 46. KaraokeText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · KaraokeText</p>
            <KaraokeText
              words={['Building', 'the', 'next', 'generation', 'of', 'AI', 'tools']}
              wordDuration={480}
              highlightColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 47. CountdownTimer — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CountdownTimer</p>
            <CountdownTimer
              from={5}
              numberHoldMs={800}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 48. SubtitleBurn — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · SubtitleBurn</p>
            <SubtitleBurn
              lines={['In a world driven by data,', 'intelligence is the new currency.', 'Build what matters.']}
              lineDuration={2400}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 49. VideoTimestamp — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · VideoTimestamp</p>
            <VideoTimestamp
              running={true}
              color="#ffffff"
              dimColor="rgba(255,255,255,0.35)"
            />
          </ScrollRevealCard>
        )}

        {/* ── 50. CinematicQuote — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CinematicQuote</p>
            <CinematicQuote
              quote="The best way to predict the future is to invent it."
              attribution="Alan Kay"
              wordDelay={90}
              holdMs={2000}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 51. TranscriptHighlight — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · TranscriptHighlight</p>
            <TranscriptHighlight
              sentence="The model analyzed the entire codebase overnight and surfaced three critical issues that would have taken the team weeks to find manually."
              wordDuration={340}
              holdMs={1400}
              highlightBg="rgba(250,204,21,0.16)"
              highlightBorder="rgba(250,204,21,0.5)"
              highlightColor="#fde047"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 52. SceneTitle — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · SceneTitle</p>
            <SceneTitle
              overline="PART ONE"
              title="The New Intelligence"
              accentColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}


        {/* ── 53. TextExplosion — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · TextExplosion</p>
            <TextExplosion
              text="IGNITE"
              duration={0.6}
              holdMs={1800}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 54. CharacterStagger — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · CharacterStagger</p>
            <CharacterStagger
              text="MOMENTUM"
              staggerMs={55}
              duration={0.55}
              holdMs={2200}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 55. TextFlip — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · TextFlip</p>
            <TextFlip
              words={['Imagine', 'Create', 'Deploy', 'Scale', 'Ship']}
              flipDuration={0.38}
              holdMs={1400}
              accentColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 56. PixelReveal — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#030308' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · PixelReveal</p>
            <PixelReveal
              text="DECODING..."
              revealDuration={1800}
              holdMs={2000}
              color="#6366f1"
              scrambleColor="rgba(99,102,241,0.55)"
              dimColor="rgba(99,102,241,0.08)"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 57. PullApart — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · PullApart</p>
            <PullApart
              text="FRACTURE"
              direction="vertical"
              splitDistance={28}
              glowColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}


        {/* ── 58. LoopingQuotes — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · LoopingQuotes</p>
            <LoopingQuotes
              quotes={[
                { text: 'The best way to predict the future is to invent it.', attr: '— Alan Kay' },
                { text: 'Simplicity is the ultimate sophistication.', attr: '— Leonardo da Vinci' },
                { text: 'Move fast and build things that last.', attr: '— Unknown' },
              ]}
              holdMs={2800}
              accentColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 59. RedactedReveal — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · RedactedReveal</p>
            <RedactedReveal
              words={['CLASSIFIED', 'INTELLIGENCE', 'PROTOCOL', 'SIGMA']}
              revealDelay={480}
              holdMs={2200}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 60. WordWeight — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · WordWeight</p>
            <WordWeight
              sentence="build fast ship clean scale smart"
              accentColor="#fde047"
              holdMs={1800}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 61. SignalNoise — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · SignalNoise</p>
            <SignalNoise
              text="SIGNAL LOST"
              noiseRate={0.18}
              holdMs={2400}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 62. EchoPrint — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · EchoPrint</p>
            <EchoPrint
              text="ECHO"
              echoCount={4}
              echoOffsetX={6}
              echoOffsetY={3}
              holdMs={2000}
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 63. TypewriterDelete — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · TypewriterDelete</p>
            <TypewriterDelete
              phrases={['Build with AI', 'Ship faster', 'Scale infinitely', 'Start today']}
              typeSpeed={68}
              deleteSpeed={38}
              holdMs={1400}
              cursorColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 64. SentenceBuilder — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · SentenceBuilder</p>
            <SentenceBuilder
              words={['Agents', 'that', 'think,', 'build,', 'and', 'ship.']}
              staggerMs={180}
              holdMs={2400}
              accentColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 65. HeatMapText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · HeatMapText</p>
            <HeatMapText
              text="OVERHEAT"
              speed={0.6}
              letterSpacing="0.1em"
            />
          </ScrollRevealCard>
        )}

        {/* ── 66. MirrorText — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · MirrorText</p>
            <MirrorText
              text="REFLECT"
              duration={3.2}
              background="#000"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 67. StackedTitles — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · StackedTitles</p>
            <StackedTitles
              label="INTRODUCING"
              subtitle="The next generation of"
              title="AI Interfaces"
              accentColor="#6366f1"
              holdMs={2600}
              loop={true}
            />
          </ScrollRevealCard>
        )}


        {/* ── 68. WordSlam — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · WordSlam</p>
            <WordSlam
              words={['FAST.', 'BOLD.', 'NOW.', 'YOURS.']}
              holdMs={900}
              slamDuration={0.18}
              ringColor="rgba(255,255,255,0.18)"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 69. OutlineToFill — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · OutlineToFill</p>
            <OutlineToFill
              text="FILLED"
              duration={1.6}
              holdMs={2000}
              fontSize={110}
              color="#ffffff"
              strokeColor="rgba(255,255,255,0.45)"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 73. OrbitTag — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#000' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · OrbitTag</p>
            <OrbitTag
              centerWord="AI"
              tags={['fast', 'scalable', 'open', 'reliable', 'smart']}
              orbitRx={160}
              orbitRy={55}
              speed={0.28}
              accentColor="#6366f1"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── 75. LetterSpacingPulse — type: text ── */}
        {show('text') && (
          <ScrollRevealCard className="relative overflow-hidden min-h-[360px]" style={{ background: '#080808' }}>
            <p className="absolute top-5 left-6 text-[10px] uppercase tracking-widest text-white/20 z-10" style={{ letterSpacing: '0.15em' }}>Text · LetterSpacingPulse</p>
            <LetterSpacingPulse
              text="BREATHE"
              minSpacing="-0.04em"
              maxSpacing="0.45em"
              duration={2.2}
              lineColor="rgba(255,255,255,0.18)"
              loop={true}
            />
          </ScrollRevealCard>
        )}

        {/* ── Empty state when no components match ── */}
        {!show('text') && !show('image') && (
          <ScrollRevealCard className="col-span-full flex flex-col items-center justify-center py-24 text-muted-foreground/40">
            <p className="text-sm">No components</p>
          </ScrollRevealCard>
        )}
      </div>

      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(200%); }
        }
      `}</style>
    </section>
  );
}
