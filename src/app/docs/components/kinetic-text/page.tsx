import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'KineticText',
  description: 'KineticText: dynamic poster-style layout with words at varying sizes from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function KineticTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">KineticText</h1>
      <p className="mb-10 text-base text-muted-foreground">Dynamic poster-style layout with words at varying sizes and positions rising in.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { KineticText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<KineticText words={['Build', 'Fast', 'Ship', 'Now']} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'words', type: 'string[]', default: "['Build', 'Fast', 'Ship', 'Now']", description: 'Array of words to animate' },
          { prop: 'stagger', type: 'number', default: '0.15', description: 'Delay between word animations in seconds' },
          { prop: 'duration', type: 'number', default: '0.7', description: 'Duration of fade-in and rise animation in seconds' },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'Time to hold before looping in ms' },
          { prop: 'background', type: 'string', default: '#000', description: 'Background color' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Whether to loop' },
          { prop: 'className', type: 'string', default: 'undefined', description: 'Additional CSS class' },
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
