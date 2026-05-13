import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ChapterMarker',
  description: 'ChapterMarker: documentary chapter transition with line draw and title reveal from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function ChapterMarkerPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">ChapterMarker</h1>
      <p className="mb-10 text-base text-muted-foreground">Documentary chapter transition card with line draw, chapter number, and title reveal.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { ChapterMarker } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<ChapterMarker chapterNumber="I" title="The Beginning" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'chapterNumber', type: 'string', default: 'I', description: 'Chapter number or identifier' },
          { prop: 'title', type: 'string', default: 'The Beginning', description: 'Chapter title' },
          { prop: 'lineColor', type: 'string', default: '#ffffff', description: 'Color of the drawing line' },
          { prop: 'duration', type: 'number', default: '1.0', description: 'Duration of line draw in seconds' },
          { prop: 'holdMs', type: 'number', default: '2500', description: 'Hold time in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1.4rem, 3vw, 2.5rem)', description: 'Font size for title' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'background', type: 'string', default: '#000', description: 'Background color' },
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
