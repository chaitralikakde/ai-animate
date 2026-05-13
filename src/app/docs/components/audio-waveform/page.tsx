import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AudioWaveform',
  description: 'AudioWaveform: animated speaking waveform that reacts to audio level from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function AudioWaveformPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">AudioWaveform</h1>
      <p className="mb-10 text-base text-muted-foreground">Animated speaking indicator waveform that reacts to audio level or self-animates.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { AudioWaveform } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<AudioWaveform barCount={32} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'level', type: 'number', default: 'undefined', description: '0–1 audio level. If undefined, self-animates.' },
          { prop: 'barCount', type: 'number', default: '32', description: 'Number of bars in the waveform' },
          { prop: 'color', type: 'string', default: 'rgba(255,255,255,0.25)', description: 'Inactive bar color' },
          { prop: 'activeColor', type: 'string', default: '#ffffff', description: 'Active bar color' },
          { prop: 'barWidth', type: 'number', default: '3', description: 'Width of each bar in pixels' },
          { prop: 'barGap', type: 'number', default: '3', description: 'Gap between bars in pixels' },
          { prop: 'maxHeight', type: 'number', default: '48', description: 'Maximum bar height in pixels' },
          { prop: 'minHeight', type: 'number', default: '4', description: 'Minimum bar height in pixels' },
          { prop: 'speed', type: 'number', default: '1', description: 'Self-animation speed multiplier' },
          { prop: 'rounded', type: 'boolean', default: 'true', description: 'Whether bars are rounded' },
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
