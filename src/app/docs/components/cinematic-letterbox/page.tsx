import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CinematicLetterbox',
  description: 'CinematicLetterbox: cinema widescreen framing reveal with sliding black bars from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CinematicLetterboxPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CinematicLetterbox</h1>
      <p className="mb-10 text-base text-muted-foreground">Cinema widescreen framing reveal with black bars sliding in from top and bottom.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CinematicLetterbox } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CinematicLetterbox`}</p>
        <p className="pl-4 text-foreground">{`text="A New Era Begins"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'A New Era Begins'", description: 'The main text to display' },
          { prop: 'subtitle', type: 'string', default: 'undefined', description: 'Optional subtitle below the main text' },
          { prop: 'barHeight', type: 'string', default: "'20%'", description: 'Height of each bar as CSS value' },
          { prop: 'barColor', type: 'string', default: "'#000000'", description: 'Bar color' },
          { prop: 'duration', type: 'number', default: '1.0', description: 'Duration of bar slide in seconds' },
          { prop: 'pauseDuration', type: 'number', default: '2200', description: 'Hold time in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: "'clamp(1.8rem, 4vw, 3.2rem)'", description: 'CSS font-size for main text' },
          { prop: 'subtitleSize', type: 'string', default: "'clamp(0.7rem, 1.5vw, 1rem)'", description: 'CSS font-size for subtitle' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'background', type: 'string', default: "'#0a0a0a'", description: 'Background color' },
          { prop: 'fontWeight', type: 'number | string', default: '300', description: 'font-weight' },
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
