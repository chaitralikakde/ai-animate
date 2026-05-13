import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'TextTicker',
  description: 'TextTicker: scroll-velocity marquee for single or multiple text rows from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function TextTickerPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">TextTicker</h1>
      <p className="mb-10 text-base text-muted-foreground">Scroll-velocity marquee for single or multiple text rows with optional frame-driven mode for Remotion.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { TextTicker } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<TextTicker text="Streaming · Agents · AI ·" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: 'undefined', description: 'Single text string (single-row mode)' },
          { prop: 'texts', type: 'string[]', default: 'undefined', description: 'Array of text strings (multi-row mode)' },
          { prop: 'direction', type: "'left' | 'right'", default: 'left', description: 'Scroll direction for single-row mode' },
          { prop: 'velocity', type: 'number', default: '100', description: 'Base scroll speed in px/s' },
          { prop: 'damping', type: 'number', default: '50', description: 'Spring damping — higher = less oscillation' },
          { prop: 'stiffness', type: 'number', default: '400', description: 'Spring stiffness — higher = snappier' },
          { prop: 'numCopies', type: 'number', default: '8', description: 'Number of text copies to fill the strip' },
          { prop: 'frame', type: 'number', default: 'undefined', description: 'Current Remotion frame for frame-driven mode' },
          { prop: 'fps', type: 'number', default: 'undefined', description: 'Frames per second for frame-driven mode' },
          { prop: 'wrapperClassName', type: 'string', default: "''", description: 'className on the outer overflow-hidden wrapper' },
          { prop: 'className', type: 'string', default: "''", description: 'className on each text span copy' },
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
