import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicDrift',
  description: 'CinematicDrift: prestige TV slow push reveal with subtle drift and fade from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicDriftPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicDrift</h1>
      <p className="mb-10 text-base text-muted-foreground">Prestige TV slow push reveal with subtle text drift and fade animation.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicDrift } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicDrift`}</p>
        <p className="pl-4 text-foreground">{`text="The silence before"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'The silence before'", description: 'The text to animate' },
          { prop: 'driftDistance', type: 'number', default: '24', description: 'How far the text drifts in px' },
          { prop: 'direction', type: "'left' | 'right' | 'up' | 'down'", default: "'left'", description: 'Drift direction' },
          { prop: 'duration', type: 'number', default: '3.0', description: 'Duration of fade-in drift in seconds' },
          { prop: 'holdMs', type: 'number', default: '3000', description: 'Hold time at full opacity in ms' },
          { prop: 'exitDuration', type: 'number', default: '2.5', description: 'Duration of fade-out drift in seconds' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: "'clamp(1.8rem, 4vw, 3.5rem)'", description: 'CSS font-size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'grain', type: 'boolean', default: 'true', description: 'Add a subtle film-grain texture overlay' },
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
