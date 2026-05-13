import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'VideoTimestamp',
  description: 'VideoTimestamp: live timecode display counting up in HH:MM:SS:FF format from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function VideoTimestampPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">VideoTimestamp</h1>
      <p className="mb-10 text-base text-muted-foreground">Live timecode display counting up in HH:MM:SS:FF format.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { VideoTimestamp } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<VideoTimestamp fps={24} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'startSeconds', type: 'number', default: '0', description: 'Starting seconds offset' },
          { prop: 'fps', type: 'number', default: '24', description: 'Frames per second' },
          { prop: 'flicker', type: 'boolean', default: 'true', description: 'Enable film-burn flicker effect' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1rem, 2vw, 1.6rem)', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'fontFamily', type: 'string', default: 'monospace', description: 'Font family' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to reset after resetAfter seconds' },
          { prop: 'resetAfter', type: 'number', default: '30', description: 'Reset after this many seconds in loop mode' },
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
