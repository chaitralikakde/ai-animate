import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'KaraokeText',
  description: 'KaraokeText: word-by-word highlight sync for lyrics and transcripts from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function KaraokeTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">KaraokeText</h1>
      <p className="mb-10 text-base text-muted-foreground">Word-by-word highlight sync for lyrics and transcripts with active word glow.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { KaraokeText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<KaraokeText words={['The', 'future', 'of', 'AI']} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'words', type: 'string[]', default: "['The', 'future', 'of', 'AI', 'is', 'already', 'here']", description: 'Words to display and sync' },
          { prop: 'wordDuration', type: 'number', default: '420', description: 'Duration each word is active in ms' },
          { prop: 'holdMs', type: 'number', default: '1000', description: 'Hold time at end in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1.8rem, 3.5vw, 3rem)', description: 'Font size' },
          { prop: 'activeColor', type: 'string', default: '#ffffff', description: 'Active word colour' },
          { prop: 'spokenColor', type: 'string', default: 'rgba(255,255,255,0.45)', description: 'Spoken word colour' },
          { prop: 'upcomingColor', type: 'string', default: 'rgba(255,255,255,0.18)', description: 'Upcoming word colour' },
          { prop: 'fontWeight', type: 'number | string', default: '700', description: 'Font weight' },
          { prop: 'background', type: 'string', default: 'transparent', description: 'Background colour' },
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
