import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RotateText',
  description: 'RotateText: 3D rotating cylinder of text strips from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function RotateTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">RotateText</h1>
      <p className="mb-10 text-base text-muted-foreground">3D rotating cylinder of repeating text strips that continuously rotates.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { RotateText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<RotateText`}</p>
        <p className="pl-4 text-foreground">{`words={['GENERATE', 'STREAM', 'DEPLOY']}`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'words', type: 'string[]', default: "['GENERATE', 'STREAM', 'DEPLOY']", description: 'Words to display on each strip of the cylinder' },
          { prop: 'wordColors', type: 'string[]', default: '[]', description: 'Per-word color overrides' },
          { prop: 'copies', type: 'number', default: '16', description: 'Number of strips wrapped around the cylinder' },
          { prop: 'duration', type: 'number', default: '7', description: 'Duration of one full rotation in seconds' },
          { prop: 'perspective', type: 'number', default: '500', description: 'CSS perspective depth in px' },
          { prop: 'radius', type: 'number', default: '110', description: 'Cylinder radius in px' },
          { prop: 'fontSize', type: 'string', default: "'3.5em'", description: 'Font size for the text strips' },
          { prop: 'textColor', type: 'string', default: "'#ffffff'", description: 'Base text color' },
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
