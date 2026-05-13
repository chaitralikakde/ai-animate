import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'TargetCursor',
  description: 'TargetCursor: crosshair cursor that locks onto target elements with spinning corners from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function TargetCursorPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">TargetCursor</h1>
      <p className="mb-10 text-base text-muted-foreground">Crosshair cursor that locks onto target elements with spinning corners.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { TargetCursor } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<TargetCursor />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'targetSelector', type: 'string', default: '.cursor-target', description: 'CSS selector for elements the cursor should target' },
          { prop: 'spinDuration', type: 'number', default: '2', description: 'Seconds per full cursor rotation' },
          { prop: 'hideDefaultCursor', type: 'boolean', default: 'true', description: 'Hide the system cursor' },
          { prop: 'hoverDuration', type: 'number', default: '0.2', description: 'Duration of corner snap animation on hover in seconds' },
          { prop: 'parallaxOn', type: 'boolean', default: 'true', description: 'Corners follow mouse parallax while hovering target' },
          { prop: 'cursorColor', type: 'string', default: '#ffffff', description: 'Cursor color (border and dot)' },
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
