import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicWord',
  description: 'CinematicWord: single-word cinematic zoom reveal scaling from blur into focus from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicWordPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicWord</h1>
      <p className="mb-10 text-base text-muted-foreground">
        Single-word cinematic zoom reveal that scales down and fades from blur into focus.
        Ideal for dramatic intros, product titles, and chapter reveals.
      </p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicWord } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicWord`}</p>
        <p className="pl-4 text-foreground">{`text="Introducing"`}</p>
        <p className="pl-4 text-foreground">{`duration={2}`}</p>
        <p className="pl-4 text-foreground">{`loop`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'The word or short phrase to reveal (required)' },
          { prop: 'duration', type: 'number', default: '2', description: 'Total duration of one in → hold → out cycle in seconds' },
          { prop: 'pauseDuration', type: 'number', default: '800', description: 'Pause at full visibility in milliseconds' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop continuously' },
          { prop: 'className', type: 'string', default: "''", description: 'className for the text element' },
          { prop: 'wrapperClassName', type: 'string', default: "''", description: 'className on the outer wrapper' },
          { prop: 'wrapperStyle', type: 'React.CSSProperties', default: 'undefined', description: 'Inline style on the outer wrapper' },
          { prop: 'onCycleComplete', type: '() => void', default: 'undefined', description: 'Called when one cycle completes' },
          { prop: 'progress', type: 'number', default: 'undefined', description: 'External progress control (0→1) for Remotion' },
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
