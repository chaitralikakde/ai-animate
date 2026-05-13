'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'motion/react';

// ── Inline TextType ──────────────────────────────────────────────────────────
function TextType({
  text,
  typingSpeed = 50,
  deletingSpeed = 30,
  pauseDuration = 2000,
  loop = true,
  showCursor = true,
  cursorCharacter = '|',
  cursorBlinkDuration = 0.5,
  className = '',
}: {
  text: string | string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  loop?: boolean;
  showCursor?: boolean;
  cursorCharacter?: string;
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
      gsap.to(cursorRef.current, { opacity: 0, duration: cursorBlinkDuration, repeat: -1, yoyo: true, ease: 'power2.inOut' });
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
      {showCursor && <span ref={cursorRef} className="ml-0.5 inline-block">|</span>}
    </span>
  );
}

// ── Inline useElementWidth ───────────────────────────────────────────────────
function useElementWidth<T extends HTMLElement>(ref: React.RefObject<T | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    function update() { if (ref.current) setWidth(ref.current.offsetWidth); }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [ref]);
  return width;
}

// ── Inline TextTicker ────────────────────────────────────────────────────────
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

  const x = useTransform(baseX, (v) => copyWidth === 0 ? '0px' : `${wrap(-copyWidth, 0, v)}px`);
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
          <span key={i} ref={i === 0 ? copyRef : null} className={`flex-shrink-0 font-bold tracking-tight ${className}`}>
            {text}&nbsp;
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ── Inline TargetCursor + TargetCursorBox ────────────────────────────────────
function TargetCursor({ spinDuration = 2, cursorColor = '#fff' }: { spinDuration?: number; cursorColor?: string }) {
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

    gsap.set(cursor, { xPercent: -50, yPercent: -50, x: window.innerWidth / 2, y: window.innerHeight / 2 });

    spinTl.current = gsap.timeline({ repeat: -1 }).to(cursor, { rotation: '+=360', duration: spinDuration, ease: 'none' });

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
        gsap.to(corner, { x: curX + (tx - curX) * s, y: curY + (ty - curY) * s, duration: 0.05, overwrite: 'auto' });
      });
    };
    tickerFnRef.current = tickerFn;

    const moveHandler = (e: MouseEvent) => gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1, ease: 'power3.out' });
    const downHandler = () => { gsap.to(dotRef.current, { scale: 0.7, duration: 0.2 }); gsap.to(cursor, { scale: 0.9, duration: 0.2 }); };
    const upHandler = () => { gsap.to(dotRef.current, { scale: 1, duration: 0.2 }); gsap.to(cursor, { scale: 1, duration: 0.2 }); };

    let activeTarget: Element | null = null;
    let leaveCleanup: (() => void) | null = null;

    const overHandler = (e: MouseEvent) => {
      let el: Element | null = e.target as Element;
      let target: Element | null = null;
      while (el && el !== document.body) {
        if (el.matches('.cursor-target')) { target = el; break; }
        el = el.parentElement;
      }
      if (!target || activeTarget === target) return;
      if (activeTarget && leaveCleanup) { leaveCleanup(); }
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
      corners.forEach((c, i) => gsap.to(c, { x: targetCornerPositionsRef.current![i].x - cx, y: targetCornerPositionsRef.current![i].y - cy, duration: 0.2, ease: 'power2.out' }));

      const leave = () => {
        gsap.ticker.remove(tickerFnRef.current!);
        targetCornerPositionsRef.current = null;
        gsap.set(activeStrengthRef.current, { current: 0, overwrite: true });
        activeTarget = null;
        const cs = cornerSize;
        const tl = gsap.timeline();
        Array.from(cornersRef.current!).forEach((c, i) => {
          const pos = [{ x: -cs * 1.5, y: -cs * 1.5 }, { x: cs * 0.5, y: -cs * 1.5 }, { x: cs * 0.5, y: cs * 0.5 }, { x: -cs * 1.5, y: cs * 0.5 }][i];
          tl.to(c, { ...pos, duration: 0.3, ease: 'power3.out' }, 0);
        });
        setTimeout(() => { if (!activeTarget) { spinTl.current?.kill(); spinTl.current = gsap.timeline({ repeat: -1 }).to(cursor, { rotation: '+=360', duration: spinDuration, ease: 'none' }); } }, 50);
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
    <div ref={cursorRef} className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999]" style={{ willChange: 'transform' }}>
      <div ref={dotRef} className="absolute top-1/2 left-1/2 w-1 h-1 rounded-full -translate-x-1/2 -translate-y-1/2" style={{ background: cursorColor, willChange: 'transform' }} />
      {[
        '-translate-x-[150%] -translate-y-[150%] border-r-0 border-b-0',
        'translate-x-1/2 -translate-y-[150%] border-l-0 border-b-0',
        'translate-x-1/2 translate-y-1/2 border-l-0 border-t-0',
        '-translate-x-[150%] translate-y-1/2 border-r-0 border-t-0',
      ].map((cls, i) => (
        <div key={i} className={`tc-corner absolute top-1/2 left-1/2 w-3 h-3 ${cls}`} style={{ border: `3px solid ${cursorColor}`, willChange: 'transform' }} />
      ))}
    </div>
  );
}

function TargetCursorBox({ label, src, alt = '', className = '' }: { label?: string; src?: string; alt?: string; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const zoomIn = () => {
    if (!boxRef.current || !overlayRef.current || isZoomed) return;
    const rect = boxRef.current.getBoundingClientRect();
    gsap.set(overlayRef.current, { display: 'block', position: 'fixed', left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: 12, zIndex: 9998, opacity: 1 });
    gsap.to(overlayRef.current, { left: 0, top: 0, width: '100vw', height: '100vh', borderRadius: 0, duration: 0.65, ease: 'expo.inOut', onComplete: () => setIsZoomed(true) });
  };

  const zoomOut = () => {
    if (!boxRef.current || !overlayRef.current || !isZoomed) return;
    const rect = boxRef.current.getBoundingClientRect();
    gsap.to(overlayRef.current, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: 12, duration: 0.55, ease: 'expo.inOut', onComplete: () => { gsap.set(overlayRef.current, { display: 'none' }); setIsZoomed(false); } });
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape' && isZoomed) zoomOut(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isZoomed]);

  return (
    <>
      <div ref={boxRef} className={`cursor-target relative flex items-center justify-center overflow-hidden rounded-xl cursor-none select-none ${className}`} onClick={isZoomed ? zoomOut : zoomIn} style={{ minHeight: 180 }}>
        {src ? <img src={src} alt={alt} className="w-full h-full object-cover" draggable={false} /> : <span className="text-center p-6">{label}</span>}
      </div>
      <div ref={overlayRef} style={{ display: 'none', overflow: 'hidden', cursor: 'none' }} onClick={zoomOut}>
        {src ? <img src={src} alt={alt} className="w-full h-full object-cover" draggable={false} /> : <div className={`w-full h-full flex items-center justify-center ${className}`}><span>{label}</span></div>}
        <div className="absolute bottom-6 right-6 text-xs text-white/30">click or esc to close</div>
      </div>
    </>
  );
}

// ── Preview Page ─────────────────────────────────────────────────────────────
export default function PreviewClient() {
  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <TargetCursor cursorColor="#a78bfa" />

      {/* ── 1. TextType ── */}
      <section className="border-b border-white/5 px-8 py-20">
        <p className="mb-3 text-xs uppercase tracking-widest text-white/30">Text · TextType</p>
        <div className="text-5xl font-medium tracking-tight">
          <TextType
            text={['Generating your response...', 'Searching the web...', 'Almost done.', 'Done ✓']}
            typingSpeed={45}
            pauseDuration={1800}
            loop
          />
        </div>
      </section>

      {/* ── 2. TextTicker ── */}
      <section className="border-b border-white/5 py-20">
        <p className="mb-6 px-8 text-xs uppercase tracking-widest text-white/30">Text · TextTicker</p>
        <TextTicker text="Introducing ·" direction="left" velocity={70} className="text-7xl text-white/80" />
        <div className="mt-4" />
        <TextTicker text="agents-ui ·" direction="right" velocity={50} className="text-7xl text-white/20" />
      </section>

      {/* ── 3. TargetCursor + TargetCursorBox ── */}
      <section className="px-8 py-20">
        <p className="mb-8 text-xs uppercase tracking-widest text-white/30">Cursor · TargetCursor + TargetCursorBox</p>
        <p className="mb-8 text-sm text-white/30">Hover over cards to see the crosshair lock on. Click to zoom.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TargetCursorBox
            label="Streaming"
            className="bg-zinc-900 text-white text-2xl font-bold"
          />
          <TargetCursorBox
            label="Skeletons"
            className="bg-violet-950 text-violet-200 text-2xl font-bold"
          />
          <TargetCursorBox
            label="Voice UI"
            className="bg-zinc-950 border border-white/10 text-white/60 text-2xl font-bold"
          />
          <TargetCursorBox
            src="https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80"
            alt="AI abstract"
          />
          <TargetCursorBox
            label="agents-ui"
            className="bg-gradient-to-br from-violet-900 to-zinc-900 text-white text-3xl font-black"
          />
          <TargetCursorBox
            src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80"
            alt="AI robot"
          />
        </div>
      </section>
    </div>
  );
}
