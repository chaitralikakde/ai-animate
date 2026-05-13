import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ThinkingText',
  description: 'ThinkingText: AI thinking indicator with animated dot progression from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function ThinkingTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">ThinkingText</h1>
      <p className="mb-10 text-base text-muted-foreground">AI thinking and processing indicator with animated dot progression cycling through phrases.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { ThinkingText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<ThinkingText phrases={['Thinking', 'Processing', 'Almost there']} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'phrases', type: 'string[]', default: "['Thinking', 'Processing', 'Almost there', 'One moment']", description: 'Array of phrases to cycle through' },
          { prop: 'dotCount', type: 'number', default: '3', description: 'Number of dots to animate in sequence' },
          { prop: 'dotSpeed', type: 'number', default: '400', description: 'Time between dot appearances in milliseconds' },
          { prop: 'phraseHoldMs', type: 'number', default: '2000', description: 'Time each phrase displays in milliseconds' },
          { prop: 'fontSize', type: 'string', default: 'clamp(1rem, 2vw, 1.25rem)', description: 'Font size' },
          { prop: 'color', type: 'string', default: '#ffffff99', description: 'Text color' },
          { prop: 'fontWeight', type: 'number', default: '500', description: 'Font weight' },
          { prop: 'className', type: 'string', default: 'undefined', description: 'Additional CSS class' },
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
