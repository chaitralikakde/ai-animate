import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'MorphText',
  description: 'MorphText: smooth crossfade morph between words with blur in and out from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function MorphTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">MorphText</h1>
      <p className="mb-10 text-base text-muted-foreground">Smoothly crossfade between words with blur in and out effect.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { MorphText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<MorphText words={['Generate', 'Stream', 'Deploy', 'Scale']} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'words', type: 'string[]', default: "['Generate', 'Stream', 'Deploy', 'Scale']", description: 'Array of words to cycle through' },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'Time each word displays in milliseconds' },
          { prop: 'transitionMs', type: 'number', default: '600', description: 'Duration of crossfade and blur transition in milliseconds' },
          { prop: 'fontSize', type: 'string', default: 'undefined', description: 'Font size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'fontWeight', type: 'number', default: '700', description: 'Font weight' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop continuously' },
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
