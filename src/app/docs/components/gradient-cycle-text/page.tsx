import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GradientCycleText',
  description: 'GradientCycleText: rotating gradient that continuously sweeps through colours from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function GradientCycleTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">GradientCycleText</h1>
      <p className="mb-10 text-base text-muted-foreground">Text with a rotating gradient that sweeps through colours continuously via background-position.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { GradientCycleText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<GradientCycleText text="Infinite Possibility" colors={['#ff0080', '#7928ca', '#0070f3', '#00dfd8', '#ff0080']} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Text to display (required)' },
          { prop: 'colors', type: 'string[]', default: "['#ff0080', '#7928ca', '#0070f3', '#00dfd8', '#ff0080']", description: 'Array of gradient colors. Repeat first color at end for smooth loop.' },
          { prop: 'duration', type: 'number', default: '4', description: 'Duration of gradient cycle in seconds' },
          { prop: 'fontSize', type: 'string', default: 'clamp(2rem, 5vw, 4rem)', description: 'Font size' },
          { prop: 'fontWeight', type: 'number', default: '800', description: 'Font weight' },
          { prop: 'background', type: 'string', default: '#000', description: 'Background color' },
          { prop: 'className', type: 'string', default: 'undefined', description: 'Additional CSS class' },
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
