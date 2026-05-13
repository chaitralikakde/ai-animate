import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicSplit',
  description: 'CinematicSplit: clapperboard slam reveal with converging top and bottom halves from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicSplitPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicSplit</h1>
      <p className="mb-10 text-base text-muted-foreground">Clapperboard slam reveal with top and bottom halves converging on impact.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicSplit } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicSplit`}</p>
        <p className="pl-4 text-foreground">{`text="ACTION"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'ACTION'", description: 'The text to animate' },
          { prop: 'splitDistance', type: 'number', default: '80', description: 'Distance each half travels from center in px' },
          { prop: 'slamDuration', type: 'number', default: '0.4', description: 'Duration of the slam-together move in seconds' },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'Hold time after slam in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'impactColor', type: 'string', default: "'rgba(255,255,255,0.85)'", description: 'Flash color on impact' },
          { prop: 'fontSize', type: 'string', default: "'clamp(3rem, 8vw, 7rem)'", description: 'CSS font-size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'fontWeight', type: 'number | string', default: '900', description: 'font-weight' },
          { prop: 'background', type: 'string', default: "'#000'", description: 'Background color' },
          { prop: 'letterSpacing', type: 'string', default: "'0.04em'", description: 'Letter spacing' },
          { prop: 'className', type: 'string', default: "''", description: 'className on the text element' },
          { prop: 'wrapperClassName', type: 'string', default: "''", description: 'className on the wrapper' },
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
