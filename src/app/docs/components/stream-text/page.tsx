import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'StreamText',
  description: 'StreamText: LLM token-by-token streaming output simulation from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function StreamTextPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">StreamText</h1>
      <p className="mb-10 text-base text-muted-foreground">Simulates LLM token-by-token streaming output with character or word-by-word display.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { StreamText } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<StreamText text="Building the future of AI..." mode="char" speed={40} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string', default: '—', description: 'Full text to stream (required)' },
          { prop: 'mode', type: "'char' | 'word'", default: "'char'", description: 'Streaming mode: character or word' },
          { prop: 'speed', type: 'number', default: '40', description: 'Speed of appearance in milliseconds per char or word' },
          { prop: 'holdMs', type: 'number', default: '1500', description: 'Time cursor blinks after text is complete in ms' },
          { prop: 'cursorChar', type: 'string', default: "'▋'", description: 'Character to use as cursor' },
          { prop: 'cursorColor', type: 'string', default: "'#00ff00'", description: 'Color of cursor' },
          { prop: 'fontSize', type: 'string', default: "'clamp(1rem, 2vw, 1.25rem)'", description: 'Font size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Whether to loop the animation' },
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
