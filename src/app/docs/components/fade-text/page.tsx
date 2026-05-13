import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FadeText',
  description: 'FadeText: ultra clean word-by-word opacity fade revelation from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function FadeTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">FadeText</h1>
      <p className="mb-10 text-base text-muted-foreground">Pure opacity fade — ultra clean word-by-word revelation.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { FadeText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<FadeText text="This is the moment of clarity" stagger={0.1} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Text to animate (required)' },
          { prop: 'stagger', type: 'number', default: '0.1', description: 'Delay between word animations in seconds' },
          { prop: 'duration', type: 'number', default: '0.7', description: "Duration of each word's fade in seconds" },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'When looping, hold time before replaying in ms' },
          { prop: 'fontSize', type: 'string | number', default: '24', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'background', type: 'string', default: 'transparent', description: 'Background color' },
          { prop: 'fontWeight', type: 'number | string', default: '600', description: 'Font weight' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Whether to loop' },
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
