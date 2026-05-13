import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BreatheText',
  description: 'BreatheText: variable-font weight breathing animation cycling through fonts from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function BreatheTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">BreatheText</h1>
      <p className="mb-10 text-base text-muted-foreground">Variable-font weight breathing animation cycling through multiple fonts.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { BreatheText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<BreatheText`}</p>
        <p className="pl-4 text-foreground">{`word="beauty"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'word', type: 'string', default: "'beauty'", description: 'The word to display throughout the animation' },
          { prop: 'breatheDuration', type: 'number', default: '3', description: 'Duration of one full breath (thin → bold → thin) per font in seconds' },
          { prop: 'fontSize', type: 'string', default: "'clamp(6vw, 13vw, 12rem)'", description: 'CSS font-size' },
          { prop: 'background', type: 'string', default: "'#000000'", description: 'Background color of the container' },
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
