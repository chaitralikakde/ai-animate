import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'TextType',
  description:
    'TextType: typewriter animation component from @ai-animate/core. Supports cycling strings, variable speed, cursor blinking, and reverse mode for React, Next.js, and Remotion.',
};

export default function TextTypePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">TextType</h1>
      <p className="mb-10 text-base text-muted-foreground">
        A typewriter animation component for AI workflows. Supports cycling multiple strings,
        variable speed, cursor blinking, reverse mode, and start-on-visible.
      </p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { TextType } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<TextType`}</p>
        <p className="pl-4 text-foreground">{`text={["Generating...", "Searching...", "Done."]}`}</p>
        <p className="pl-4 text-foreground">{`typingSpeed={50}`}</p>
        <p className="pl-4 text-foreground">{`loop`}</p>
        <p className="text-foreground">{`/>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'text', type: 'string | string[]', default: '—', description: 'Text or array of strings to type' },
          { prop: 'typingSpeed', type: 'number', default: '50', description: 'Milliseconds per character' },
          { prop: 'deletingSpeed', type: 'number', default: '30', description: 'Milliseconds per deleted character' },
          { prop: 'pauseDuration', type: 'number', default: '2000', description: 'Pause before deleting (ms)' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Loop through text array' },
          { prop: 'showCursor', type: 'boolean', default: 'true', description: 'Show blinking cursor' },
          { prop: 'cursorCharacter', type: 'string | ReactNode', default: '|', description: 'Cursor character' },
          { prop: 'cursorBlinkDuration', type: 'number', default: '0.5', description: 'Cursor blink speed (seconds)' },
          { prop: 'hideCursorWhileTyping', type: 'boolean', default: 'false', description: 'Hide cursor during typing' },
          { prop: 'variableSpeed', type: '{ min, max }', default: 'undefined', description: 'Random speed range (ms)' },
          { prop: 'textColors', type: 'string[]', default: '[]', description: 'Color per string in array' },
          { prop: 'reverseMode', type: 'boolean', default: 'false', description: 'Type text right to left' },
          { prop: 'startOnVisible', type: 'boolean', default: 'false', description: 'Start when scrolled into view' },
          { prop: 'initialDelay', type: 'number', default: '0', description: 'Delay before first character (ms)' },
          { prop: 'onSentenceComplete', type: 'function', default: 'undefined', description: 'Callback per completed string' },
          { prop: 'as', type: 'ElementType', default: 'div', description: 'HTML element to render as' },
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
