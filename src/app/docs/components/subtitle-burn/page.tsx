import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SubtitleBurn',
  description: 'SubtitleBurn: Netflix-style subtitle burn-in with hard cuts between lines from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function SubtitleBurnPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">SubtitleBurn</h1>
      <p className="mb-10 text-base text-muted-foreground">Hardcoded Netflix-style subtitle burn-in with hard cuts between lines.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { SubtitleBurn } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<SubtitleBurn lines={['In a world driven by data...', 'One framework changed everything.']} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'lines', type: 'string[]', default: "['In a world driven by data...', 'One framework changed everything.', 'agents-ui']", description: 'Lines to display in sequence' },
          { prop: 'lineDuration', type: 'number', default: '2200', description: 'How long each line shows in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1.1rem, 2.2vw, 1.8rem)', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'strokeColor', type: 'string', default: '#000000', description: 'Stroke/outline color for readability' },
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
