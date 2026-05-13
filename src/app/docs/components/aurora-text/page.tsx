import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AuroraText',
  description: 'AuroraText: large display text with animated aurora gradient orbs from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function AuroraTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">AuroraText</h1>
      <p className="mb-10 text-base text-muted-foreground">Large display text with animated aurora gradient orbs floating behind it.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { AuroraText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<AuroraText`}</p>
        <p className="pl-4 text-foreground">{`text="agents-ui"`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: "'agents-ui'", description: 'The text to display' },
          { prop: 'colors', type: '[string, string, string, string]', default: "['#00c2ff', '#ffc640', '#33ff8c', '#e54cff']", description: 'Four colors for the aurora blobs' },
          { prop: 'background', type: 'string', default: "'#000000'", description: 'Dark background color shown outside the text mask' },
          { prop: 'blur', type: 'string', default: "'1rem'", description: 'CSS blur amount applied to each blob' },
          { prop: 'fontSize', type: 'string', default: "'clamp(3rem, 8vw, 7rem)'", description: 'CSS font-size for the headline' },
          { prop: 'speed', type: 'number', default: '1', description: 'Speed multiplier for the aurora animation' },
          { prop: 'className', type: 'string', default: "''", description: 'className on the outer wrapper div' },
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
