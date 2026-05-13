import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'DroppingText',
  description: 'DroppingText: smooth inline word-cycling with departures-board slide-up from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function DroppingTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">DroppingText</h1>
      <p className="mb-10 text-base text-muted-foreground">Smooth inline word-cycling with slide-up animation for a departures board effect.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { DroppingText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<p>Built for <DroppingText words={['Developers', 'Designers', 'AI Teams']} /></p>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'words', type: 'string[]', default: "['Developers', 'Designers', 'AI Teams', 'Everyone']", description: 'Words to cycle through' },
          { prop: 'wordColors', type: 'string[]', default: '[]', description: 'Per-word text color overrides' },
          { prop: 'holdMs', type: 'number', default: '2000', description: 'How long each word holds visible in ms' },
          { prop: 'inMs', type: 'number', default: '520', description: 'Slide-in transition duration in ms' },
          { prop: 'outMs', type: 'number', default: '380', description: 'Slide-out transition duration in ms' },
          { prop: 'onWordChange', type: '(index: number) => void', default: 'undefined', description: 'Called when active word index changes' },
          { prop: 'className', type: 'string', default: "''", description: 'className on the outer wrapper span' },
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
