import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ShinyText',
  description: 'ShinyText: GPU-driven shine sweep with gradient glaze effect from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function ShinyTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">ShinyText</h1>
      <p className="mb-10 text-base text-muted-foreground">Animated shine and mirror-glaze effect with gradient sweep and optional letter bulge.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { ShinyText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<ShinyText text="agents-ui" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Text to display (required)' },
          { prop: 'speed', type: 'number', default: '2.4', description: 'Duration of one full shine cycle in seconds' },
          { prop: 'color', type: 'string', default: "'#666'", description: 'Base text color (non-shining parts)' },
          { prop: 'shineColor', type: 'string', default: "'#ffffff'", description: 'Color at the shine peak' },
          { prop: 'bulge', type: 'boolean', default: 'false', description: 'Whether letters scale up as the shine passes over them' },
          { prop: 'bulgeScale', type: 'number', default: '1.28', description: 'Max scale at the shine peak' },
          { prop: 'bulgeWidth', type: 'number', default: '0.15', description: 'Shine zone width as fraction of total text width' },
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
