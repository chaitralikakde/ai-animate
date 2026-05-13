import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'StampText',
  description: 'StampText: text slams in from large scale with percussive impact from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function StampTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">StampText</h1>
      <p className="mb-10 text-base text-muted-foreground">Text slams in from large scale with percussive impact.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { StampText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<StampText text="MISSION ACCOMPLISHED" mode="word" stagger={0.04} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Text to animate (required)' },
          { prop: 'mode', type: "'all' | 'word'", default: 'all', description: 'Atomic impact or staggered word punch' },
          { prop: 'stagger', type: 'number', default: '0.04', description: 'Delay between word stamps in seconds' },
          { prop: 'duration', type: 'number', default: '0.3', description: 'Duration of each stamp in seconds' },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'When looping, hold time before replaying in ms' },
          { prop: 'fontSize', type: 'string | number', default: '24', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'fontWeight', type: 'number | string', default: '900', description: 'Font weight' },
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
