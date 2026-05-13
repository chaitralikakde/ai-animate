import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Introduction',
  description:
    'Get started with @ai-animate/core. Animated frontend components for AI applications built for React, Next.js, and Remotion.',
};

export default function IntroductionPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <h1 className="mb-4 text-3xl font-medium tracking-tight text-foreground">Introduction</h1>
      <p className="mb-8 text-base text-muted-foreground">
        <strong className="text-foreground">ai-animate</strong> is an open-source library of animated
        UI components built specifically for AI applications. Drop-in text animations, image reveals,
        and motion primitives that work in React, Next.js, and Remotion. Build anywhere.
      </p>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">Quick start</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        <p className="text-muted-foreground">{`import { TextType } from '@ai-animate/core'`}</p>
        <br />
        <p>{`<TextType text="Hello, world." typingSpeed={50} />`}</p>
      </div>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">Use cases</h2>
      <ul className="mb-8 space-y-2 text-sm text-muted-foreground">
        <li>→ <strong className="text-foreground">AI chat frontends</strong>: streaming text, thinking indicators, tool-call states</li>
        <li>→ <strong className="text-foreground">Remotion video production</strong>: cinematic text reveals, image transitions, lower thirds</li>
        <li>→ <strong className="text-foreground">AI product landing pages</strong>: animated hero text, image reveals, motion primitives</li>
        <li>→ <strong className="text-foreground">Next.js apps</strong>: drop-in components, zero config, tree-shakeable</li>
      </ul>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">What's included</h2>
      <ul className="space-y-2 text-sm text-muted-foreground">
        <li>→ Text animations (typewriter, blur reveal, cinematic, scramble, ticker)</li>
        <li>→ Image components (reveal, float, parallax)</li>
        <li>→ AI state indicators (streaming, thinking, tool call, success)</li>
        <li>→ Voice & waveform UI</li>
        <li>→ Terminal streaming components</li>
        <li>→ Video-ready components for Remotion</li>
      </ul>
    </div>
  );
}
