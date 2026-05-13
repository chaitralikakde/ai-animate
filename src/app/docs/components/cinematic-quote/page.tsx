import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicQuote',
  description: 'CinematicQuote: prestige documentary pull-quote reveal with attribution from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicQuotePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicQuote</h1>
      <p className="mb-10 text-base text-muted-foreground">Prestige documentary pull-quote reveal with opening marks, word appearance, and attribution.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicQuote } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicQuote quote="Intelligence is the ability to adapt to change" attribution="— Stephen Hawking" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'quote', type: 'string', default: 'Intelligence is the ability to adapt to change', description: 'The main quote text' },
          { prop: 'attribution', type: 'string', default: '— Stephen Hawking', description: 'Optional attribution text below the quote' },
          { prop: 'wordDelay', type: 'number', default: '180', description: 'Delay between word appearances in ms' },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'Hold time in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1.4rem, 2.8vw, 2.4rem)', description: 'Font size for quote' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Quote text color' },
          { prop: 'background', type: 'string', default: '#000', description: 'Background color' },
          { prop: 'onCycleComplete', type: '() => void', default: 'undefined', description: 'Called when cycle completes' },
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
