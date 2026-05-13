import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicReveal',
  description: 'CinematicReveal: projector-beam sweep that reveals text from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicRevealPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicReveal</h1>
      <p className="mb-10 text-base text-muted-foreground">Projector-beam text reveal where a bright diagonal beam sweeps across text.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicReveal } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicReveal`}</p>
        <p className="pl-4 text-foreground">{`text="The Future Arrives"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'The Future Arrives'", description: 'The text to reveal' },
          { prop: 'duration', type: 'number', default: '1.6', description: 'Duration of the beam sweep in seconds' },
          { prop: 'pauseDuration', type: 'number', default: '2000', description: 'Hold time after full reveal in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'beamColor', type: 'string', default: "'#ffffff'", description: 'Beam color' },
          { prop: 'trailColor', type: 'string', default: "'rgba(255,255,255,0.08)'", description: 'Glow trail color behind the beam' },
          { prop: 'fontSize', type: 'string', default: "'clamp(2.5rem, 6vw, 5rem)'", description: 'CSS font-size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'fontWeight', type: 'number | string', default: '700', description: 'font-weight' },
          { prop: 'background', type: 'string', default: "'#000'", description: 'Background color' },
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
