import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Components',
  description:
    'Browse all animated UI components in @ai-animate/core. Text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
};

const components = [
  // Text - stable
  { category: 'Text', name: 'TextType', href: '/docs/components/text-type', status: 'stable', description: 'Typewriter animation with cycling strings and cursor' },
  { category: 'Text', name: 'BlurText', href: '/docs/components/blur-text', status: 'stable', description: 'Words or letters blur-reveal into view' },
  { category: 'Text', name: 'ShinyText', href: '/docs/components/shiny-text', status: 'stable', description: 'GPU-driven shine sweep across text' },
  { category: 'Text', name: 'CinematicWord', href: '/docs/components/cinematic-word', status: 'stable', description: 'Zoom-in / zoom-out cinematic word reveal' },
  { category: 'Text', name: 'CinematicSplit', href: '/docs/components/cinematic-split', status: 'stable', description: 'Clapperboard slam reveal with top and bottom halves' },
  { category: 'Text', name: 'CinematicReveal', href: '/docs/components/cinematic-reveal', status: 'stable', description: 'Projector-beam sweep that reveals text' },
  { category: 'Text', name: 'CinematicDrift', href: '/docs/components/cinematic-drift', status: 'stable', description: 'Prestige TV slow push reveal with subtle drift' },
  { category: 'Text', name: 'CinematicGlare', href: '/docs/components/cinematic-glare', status: 'stable', description: 'Lens-flare streak that blooms across text' },
  { category: 'Text', name: 'CinematicLetterbox', href: '/docs/components/cinematic-letterbox', status: 'stable', description: 'Cinema widescreen framing reveal with black bars' },
  { category: 'Text', name: 'CinematicQuote', href: '/docs/components/cinematic-quote', status: 'stable', description: 'Prestige documentary pull-quote reveal' },
  { category: 'Text', name: 'TextTicker', href: '/docs/components/text-ticker', status: 'stable', description: 'Scroll-velocity marquee for single or multiple rows' },
  { category: 'Text', name: 'ScrollVelocity', href: '/docs/components/scroll-velocity', status: 'stable', description: 'Marquee that speeds up based on scroll velocity' },
  { category: 'Text', name: 'AuroraText', href: '/docs/components/aurora-text', status: 'stable', description: 'Animated aurora gradient orbs behind display text' },
  { category: 'Text', name: 'NeonText', href: '/docs/components/neon-text', status: 'stable', description: 'Flickering neon sign with layered glow' },
  { category: 'Text', name: 'GradientCycleText', href: '/docs/components/gradient-cycle-text', status: 'stable', description: 'Smoothly cycling gradient colours across text' },
  { category: 'Text', name: 'GlitchText', href: '/docs/components/glitch-text', status: 'stable', description: 'RGB channel split with random flicker and glitch bursts' },
  { category: 'Text', name: 'MorphText', href: '/docs/components/morph-text', status: 'stable', description: 'Cross-fade morph between strings with blur' },
  { category: 'Text', name: 'StreamText', href: '/docs/components/stream-text', status: 'stable', description: 'LLM token-by-token streaming output simulation' },
  { category: 'Text', name: 'ThinkingText', href: '/docs/components/thinking-text', status: 'stable', description: 'AI thinking indicator with animated dot progression' },
  { category: 'Text', name: 'DroppingText', href: '/docs/components/dropping-text', status: 'stable', description: 'Inline word-cycling with departures-board slide-up' },
  { category: 'Text', name: 'RotateText', href: '/docs/components/rotate-text', status: 'stable', description: '3D rotating cylinder of repeating text strips' },
  { category: 'Text', name: 'BurstText', href: '/docs/components/burst-text', status: 'stable', description: 'Word-by-word explosive burst entrance' },
  { category: 'Text', name: 'WipeText', href: '/docs/components/wipe-text', status: 'stable', description: 'Clip-path wipe reveal with directional sweep' },
  { category: 'Text', name: 'RollText', href: '/docs/components/roll-text', status: 'stable', description: 'Word-by-word 3D barrel roll entrance' },
  { category: 'Text', name: 'AscendText', href: '/docs/components/ascend-text', status: 'stable', description: 'Words rise upward while fading in' },
  { category: 'Text', name: 'BreatheText', href: '/docs/components/breathe-text', status: 'stable', description: 'Variable-font weight breathing animation' },
  { category: 'Text', name: 'WaveText', href: '/docs/components/wave-text', status: 'stable', description: 'Characters bob in a continuous sine wave' },
  { category: 'Text', name: 'SplitText', href: '/docs/components/split-text', status: 'stable', description: 'Words reveal as curtains slide open from centre' },
  { category: 'Text', name: 'FocusText', href: '/docs/components/focus-text', status: 'stable', description: 'Words sharpen as blur fades — cinematic focus pull' },
  { category: 'Text', name: 'FadeText', href: '/docs/components/fade-text', status: 'stable', description: 'Pure opacity fade — ultra clean word revelation' },
  { category: 'Text', name: 'RiseText', href: '/docs/components/rise-text', status: 'stable', description: 'Words float up gently with fade' },
  { category: 'Text', name: 'PopText', href: '/docs/components/pop-text', status: 'stable', description: 'Words pop in with spring overshoot' },
  { category: 'Text', name: 'PanText', href: '/docs/components/pan-text', status: 'stable', description: 'Words slide in horizontally like a camera pan' },
  { category: 'Text', name: 'RevealText', href: '/docs/components/reveal-text', status: 'stable', description: 'Solid bar slides away for magazine-style reveal' },
  { category: 'Text', name: 'StampText', href: '/docs/components/stamp-text', status: 'stable', description: 'Text slams in from large scale with percussive impact' },
  { category: 'Text', name: 'CursorText', href: '/docs/components/cursor-text', status: 'stable', description: 'Typewriter with realistic variable-speed typing' },
  { category: 'Text', name: 'KaraokeText', href: '/docs/components/karaoke-text', status: 'stable', description: 'Word-by-word highlight sync for lyrics and transcripts' },
  { category: 'Text', name: 'KineticText', href: '/docs/components/kinetic-text', status: 'stable', description: 'Poster-style layout with words at varying sizes' },
  { category: 'Text', name: 'SceneTitle', href: '/docs/components/scene-title', status: 'stable', description: 'Two-line chapter card with overline wipe and title rise' },
  { category: 'Text', name: 'ChapterMarker', href: '/docs/components/chapter-marker', status: 'stable', description: 'Documentary chapter transition with line draw' },
  { category: 'Text', name: 'CountUp', href: '/docs/components/count-up', status: 'stable', description: 'Number animates smoothly with easing and formatting' },
  { category: 'Text', name: 'CountdownTimer', href: '/docs/components/countdown-timer', status: 'stable', description: 'Cinematic slam countdown with impact flash' },
  { category: 'Text', name: 'PulseText', href: '/docs/components/pulse-text', status: 'stable', description: 'Gentle heartbeat-style double-pulse scaling' },
  { category: 'Text', name: 'AudioWaveform', href: '/docs/components/audio-waveform', status: 'stable', description: 'Animated waveform that reacts to audio level' },
  { category: 'Text', name: 'TargetCursor', href: '/docs/components/target-cursor', status: 'stable', description: 'Crosshair cursor that locks onto target elements' },
  // Captions & subtitles
  { category: 'Captions', name: 'SpeakerCaption', href: '/docs/components/speaker-caption', status: 'stable', description: 'Subtitle bar with speaker badge and word sync' },
  { category: 'Captions', name: 'SubtitleBurn', href: '/docs/components/subtitle-burn', status: 'stable', description: 'Netflix-style subtitle burn-in with hard cuts' },
  { category: 'Captions', name: 'LowerThird', href: '/docs/components/lower-third', status: 'stable', description: 'Broadcast TV lower-third name card' },
  { category: 'Captions', name: 'VideoTimestamp', href: '/docs/components/video-timestamp', status: 'stable', description: 'Live timecode display in HH:MM:SS:FF format' },
  // Cards
  { category: 'Cards', name: 'ScrollStack', href: '/docs/components/scroll-stack', status: 'stable', description: 'Cards that stack like a deck, revealing on scroll' },
  // Media
  { category: 'Media', name: 'ImageReveal', href: '/docs/components/image-reveal', status: 'stable', description: 'Cinematic image + text reveal with slide animation' },
  // Scene
  { category: 'Scene', name: 'SceneShell', href: '/docs/components/scene-shell', status: 'stable', description: 'Outermost wrapper for video scenes with theme system' },
  // Coming soon
  { category: 'Streaming', name: 'StreamingText', href: '/docs/components/streaming-text', status: 'soon', description: 'Real-time token-by-token streaming text' },
  { category: 'Loading', name: 'ThinkingIndicator', href: '/docs/components/thinking-indicator', status: 'soon', description: 'Animated thinking / loading state for AI' },
  { category: 'Voice', name: 'VoiceWave', href: '/docs/components/voice-wave', status: 'soon', description: 'Animated audio waveform for voice AI' },
  { category: 'Terminal', name: 'TerminalStream', href: '/docs/components/terminal-stream', status: 'soon', description: 'Terminal-style streaming output' },
  { category: 'AI States', name: 'ToolCall', href: '/docs/components/tool-call', status: 'soon', description: 'Animated tool-calling state indicator' },
];

export default function ComponentsPage() {
  const stable = components.filter((c) => c.status === 'stable');
  const soon = components.filter((c) => c.status === 'soon');

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <h1 className="mb-2 text-3xl font-medium tracking-tight text-foreground">Components</h1>
      <p className="mb-10 text-base text-muted-foreground">
        All components are built for AI applications and work in React, Next.js, and Remotion.
        Install with{' '}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
          npm install @ai-animate/core
        </code>
      </p>

      {/* Stable */}
      <h2 className="mb-4 text-sm font-medium uppercase tracking-widest text-muted-foreground">Available now</h2>
      <div className="mb-10 divide-y divide-border border border-border rounded-lg overflow-hidden">
        {stable.map((c) => (
          <Link
            key={c.name}
            href={c.href}
            className="flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors group"
          >
            <div>
              <p className="mb-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">{c.category}</p>
              <p className="font-mono text-sm text-foreground">{c.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground/70">{c.description}</p>
            </div>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">
              stable
            </span>
          </Link>
        ))}
      </div>

      {/* Soon */}
      <h2 className="mb-4 text-sm font-medium uppercase tracking-widest text-muted-foreground">Coming soon</h2>
      <div className="divide-y divide-border border border-border rounded-lg overflow-hidden">
        {soon.map((c) => (
          <div key={c.name} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="mb-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">{c.category}</p>
              <p className="font-mono text-sm text-foreground">{c.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground/70">{c.description}</p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
              soon
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
