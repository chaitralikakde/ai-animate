import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BurstText',
  description: 'BurstText: word-by-word explosive burst entrance animation from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function BurstTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">BurstText</h1>
      <p className="mb-10 text-base text-muted-foreground">Word-by-word explosive entrance with scale and blur burst animation.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { BurstText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<BurstText`}</p>
        <p className="pl-4 text-foreground">{`text="Ship it. Now."`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'Ship it. Now.'", description: 'The sentence to animate word by word' },
          { prop: 'stagger', type: 'number', default: '0.09', description: "Delay between each word's burst start in seconds" },
          { prop: 'duration', type: 'number', default: '0.55', description: "Duration of each word's burst animation in seconds" },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'When looping, how long to hold fully-revealed text in ms' },
          { prop: 'fontSize', type: 'string', default: "'clamp(2rem, 5vw, 4.5rem)'", description: 'CSS font-size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'background', type: 'string', default: "'transparent'", description: 'Background color' },
          { prop: 'fontWeight', type: 'number | string', default: '800', description: 'font-weight' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'If true, replays after holdMs' },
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
