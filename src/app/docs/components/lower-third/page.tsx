import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'LowerThird',
  description: 'LowerThird: broadcast TV lower-third name card with accent bar from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function LowerThirdPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">LowerThird</h1>
      <p className="mb-10 text-base text-muted-foreground">Broadcast TV lower-third name card with name, title, and accent bar.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { LowerThird } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<LowerThird name="Dr. Sarah Chen" title="AI Research Lead" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'name', type: 'string', default: 'Dr. Sarah Chen', description: 'Name to display' },
          { prop: 'title', type: 'string', default: 'AI Research Lead', description: 'Optional title below the name' },
          { prop: 'accentColor', type: 'string', default: '#6366f1', description: 'Color of the accent bar' },
          { prop: 'holdMs', type: 'number', default: '3000', description: 'Hold time in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'nameSize', type: 'string', default: 'clamp(1.2rem, 2.5vw, 2rem)', description: 'Font size for name' },
          { prop: 'titleSize', type: 'string', default: 'clamp(0.7rem, 1.4vw, 1rem)', description: 'Font size for title' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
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
