import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicGlare',
  description: 'CinematicGlare: lens-flare streak across text blooming to white from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicGlarePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicGlare</h1>
      <p className="mb-10 text-base text-muted-foreground">Lens-flare streak across text that blooms to white at peak glare.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicGlare } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicGlare`}</p>
        <p className="pl-4 text-foreground">{`text="OBSIDIAN"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'OBSIDIAN'", description: 'The text to display' },
          { prop: 'holdBeforeMs', type: 'number', default: '1000', description: 'Hold time before glare fires in ms' },
          { prop: 'glareDuration', type: 'number', default: '0.6', description: 'Duration of glare sweep in seconds' },
          { prop: 'holdAfterMs', type: 'number', default: '2000', description: 'Hold time after glare in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'glareColor', type: 'string', default: "'#ffffff'", description: 'Glare/flare color' },
          { prop: 'fontSize', type: 'string', default: "'clamp(3rem, 7vw, 6rem)'", description: 'CSS font-size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'fontWeight', type: 'number | string', default: '800', description: 'font-weight' },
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
