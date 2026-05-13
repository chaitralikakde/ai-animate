'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { MENUS } from '@/constants/menus';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!triggerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { root: null, threshold: 0 }
    );
    observer.observe(triggerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="pointer-events-none -mt-px h-px w-full" ref={triggerRef} aria-hidden />
      <header
        className={cn(
          'sticky top-0 z-50 flex min-h-[3.3125rem] items-center border-b border-transparent bg-background/90 py-3 backdrop-blur transition-colors',
          scrolled && 'border-border'
        )}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 md:px-8">
          {/* Logo */}
          <Link href="/" className="text-sm font-medium tracking-tight text-foreground">
            ai-animate
          </Link>

          {/* Nav */}
          <nav className="hidden items-center gap-6 lg:flex">
            {MENUS.header.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-3">
            <Link
              href="https://github.com/chaitralikakde/ai-animate"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              GitHub ↗
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
