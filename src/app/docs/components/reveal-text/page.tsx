import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RevealText',
  description: 'RevealText: solid bar slides away for magazine-style text reveal from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function RevealTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">RevealText</h1>
      <p className="mb-10 text-base text-muted-foreground">Text revealed as a solid bar slides away, magazine-style reveal.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { RevealText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<RevealText text="The future is now" barColor="#ffffff" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Text to reveal (required)' },
          { prop: 'barColor', type: 'string', default: '#ffffff', description: 'Color of the sliding bar' },
          { prop: 'stagger', type: 'number', default: '0.12', description: 'Delay between word reveals in seconds' },
          { prop: 'duration', type: 'number', default: '0.55', description: 'Duration of each word\'s reveal in seconds' },
          { prop: 'holdMs', type: 'number', default: '1800', description: 'When looping, hold time before replaying in ms' },
          { prop: 'fontSize', type: 'string | number', default: '24', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'fontWeight', type: 'number | string', default: '700', description: 'Font weight' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Whether to loop' },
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
