import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'WaveText',
  description: 'WaveText: characters bob in a continuous sine wave pattern from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function WaveTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">WaveText</h1>
      <p className="mb-10 text-base text-muted-foreground">Each character bobs up and down in a continuous sine wave pattern.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { WaveText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<WaveText text="Flowing Motion" charDelay={0.05} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Text to animate (required)' },
          { prop: 'charDelay', type: 'number', default: '0.05', description: 'Delay between character wave start in seconds' },
          { prop: 'waveDuration', type: 'number', default: '1.2', description: 'Duration of full wave cycle in seconds' },
          { prop: 'waveHeight', type: 'number', default: '12', description: 'Height of wave motion in pixels' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1.5rem, 3vw, 2.5rem)', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'fontWeight', type: 'number', default: '600', description: 'Font weight' },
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
