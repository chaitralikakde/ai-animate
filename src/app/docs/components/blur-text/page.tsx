import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BlurText',
  description: 'BlurText: scroll-triggered word and letter reveal with blur and slide animation from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function BlurTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">BlurText</h1>
      <p className="mb-10 text-base text-muted-foreground">Scroll-triggered word or letter reveal with blur and slide animation.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { BlurText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<BlurText`}</p>
        <p className="pl-4 text-foreground">{`text="Built for AI workflows."`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'The text to animate' },
          { prop: 'delay', type: 'number', default: '200', description: 'Stagger delay between each word or letter in milliseconds' },
          { prop: 'animateBy', type: "'words' | 'letters'", default: "'words'", description: 'Whether to split by words or individual letters' },
          { prop: 'direction', type: "'top' | 'bottom'", default: "'top'", description: 'Direction text slides from' },
          { prop: 'threshold', type: 'number', default: '0.1', description: 'IntersectionObserver visibility threshold' },
          { prop: 'rootMargin', type: 'string', default: "'0px'", description: 'IntersectionObserver root margin' },
          { prop: 'stepDuration', type: 'number', default: '0.35', description: 'Duration of each animation step in seconds' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Repeat the reveal animation infinitely' },
          { prop: 'inView', type: 'boolean', default: 'undefined', description: 'Bypass IntersectionObserver and start immediately when true' },
          { prop: 'onAnimationComplete', type: '() => void', default: 'undefined', description: 'Called when last element finishes animating' },
          { prop: 'className', type: 'string', default: "''", description: 'className on the outer element' },
        ].map((row) => (
          <div key={row.prop} className="grid grid-cols-4 gap-2 px-4 py-3 text-sm">
            <span className="font-mono text-foreground">{row.prop}</span>
            <span className="font-mono text-xs text-muted-foreground">{row.type}</span>
            <span className="font-mono text-xs text-muted-foreground">{row.default}</span>
            <span className="text-xs text-muted-foreground">{row.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
