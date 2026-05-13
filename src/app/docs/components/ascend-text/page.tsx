import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AscendText',
  description: 'AscendText: word-by-word ascend entrance with words rising while fading in from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function AscendTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">AscendText</h1>
      <p className="mb-10 text-base text-muted-foreground">Word-by-word ascend entrance animation with words rising upward while fading in.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { AscendText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<AscendText`}</p>
        <p className="pl-4 text-foreground">{`text="Build something beautiful today"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'Build something beautiful today'", description: 'The sentence or phrase to animate' },
          { prop: 'wordDelay', type: 'number', default: '0.12', description: "Delay between each word's animation start in seconds" },
          { prop: 'duration', type: 'number', default: '0.7', description: "Duration of each word's ascend animation in seconds" },
          { prop: 'holdMs', type: 'number', default: '1800', description: 'When looping, hold time before replaying in ms' },
          { prop: 'fontSize', type: 'string', default: "'clamp(1.8rem, 4vw, 3.5rem)'", description: 'CSS font-size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'If true, replays automatically after holdMs' },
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
