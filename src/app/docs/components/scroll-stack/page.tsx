import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ScrollStack',
  description: 'ScrollStack: cards that stack like a deck revealing one at a time on scroll from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function ScrollStackPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Cards</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">ScrollStack</h1>
      <p className="mb-10 text-base text-muted-foreground">Cards that stack on top of each other like a deck, revealing one at a time as you scroll.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { ScrollStack, ScrollStackItem } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<ScrollStack autoPlay>`}</p>
        <p className="text-foreground">{`  <ScrollStackItem>Step 1</ScrollStackItem>`}</p>
        <p className="text-foreground">{`  <ScrollStackItem>Step 2</ScrollStackItem>`}</p>
        <p className="text-foreground">{`</ScrollStack>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'children', type: 'ReactNode', default: '—', description: 'Card items (ScrollStackItem components) (required)' },
          { prop: 'itemScale', type: 'number', default: '0.06', description: 'Scale reduction per depth level' },
          { prop: 'itemStackDistance', type: 'number', default: '8', description: 'Y offset per depth level in px' },
          { prop: 'autoPlay', type: 'boolean', default: 'false', description: 'Auto-animate on a loop — no scroll required' },
          { prop: 'autoPlaySpeed', type: 'number', default: '0.55', description: 'Speed of auto-play in cards per second' },
          { prop: 'scrollProgress', type: 'number', default: 'undefined', description: 'External progress control (0–1)' },
          { prop: 'stackHeight', type: 'number', default: '200', description: 'Height of the card stack container in px' },
          { prop: 'onStackComplete', type: '() => void', default: 'undefined', description: 'Called when all cards have been revealed' },
          { prop: 'className', type: 'string', default: "''", description: 'className on the outer container' },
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
