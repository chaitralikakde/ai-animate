import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GlitchText',
  description: 'GlitchText: RGB channel split with random flicker and glitch bursts from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function GlitchTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">GlitchText</h1>
      <p className="mb-10 text-base text-muted-foreground">RGB channel split with random flicker and glitch bursts for a chaotic distortion effect.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { GlitchText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<GlitchText text="SIGNAL CORRUPTED" fontSize={32} color="#ff0000" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'The text to display (required)' },
          { prop: 'fontSize', type: 'string | number', default: '24', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'background', type: 'string', default: 'transparent', description: 'Background color' },
          { prop: 'fontWeight', type: 'number | string', default: '800', description: 'Font weight' },
          { prop: 'glitchInterval', type: 'number', default: '3000', description: 'Quiet time between glitches in ms' },
          { prop: 'glitchDuration', type: 'number', default: '600', description: 'Glitch burst length in ms' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Whether to loop' },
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
