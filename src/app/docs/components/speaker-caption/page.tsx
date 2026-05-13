import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SpeakerCaption',
  description: 'SpeakerCaption: subtitle bar with speaker badge and word-by-word sync from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function SpeakerCaptionPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">SpeakerCaption</h1>
      <p className="mb-10 text-base text-muted-foreground">Animated subtitle bar with speaker badge and word-by-word highlight sync.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { SpeakerCaption } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<SpeakerCaption text="The future of AI is here" speaker="Host" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: 'The future of AI is already here and it is incredible', description: 'Text to display' },
          { prop: 'speaker', type: 'string', default: 'Host', description: 'Speaker name for the badge' },
          { prop: 'speakerColor', type: 'string', default: '#6366f1', description: 'Speaker badge background color' },
          { prop: 'wordDelay', type: 'number', default: '320', description: 'Delay between word syncs in ms' },
          { prop: 'holdMs', type: 'number', default: '1200', description: 'Hold time at end in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1.1rem, 2.2vw, 1.6rem)', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff', description: 'Text color' },
          { prop: 'highlightColor', type: 'string', default: '#ffffff', description: 'Active word highlight color' },
          { prop: 'dimColor', type: 'string', default: 'rgba(255,255,255,0.35)', description: 'Dim word color' },
          { prop: 'background', type: 'string', default: 'rgba(0,0,0,0.82)', description: 'Background color' },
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
