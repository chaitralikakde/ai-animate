import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ImageReveal',
  description: 'ImageReveal: cinematic image and text reveal with slide animation from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function ImageRevealPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Media</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">ImageReveal</h1>
      <p className="mb-10 text-base text-muted-foreground">Cinematic image and text reveal with image sliding from bottom-right and text from right.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { ImageReveal } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<ImageReveal imageSrc="/screenshot.png" lines={[{ text: 'The most ', highlight: 'expressive' }]} />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'imageSrc', type: 'string', default: '—', description: 'Path or URL to the image (required)' },
          { prop: 'imageAlt', type: 'string', default: "''", description: 'Alt text for the image' },
          { prop: 'lines', type: 'ImageRevealLine[]', default: '—', description: 'Text lines to reveal. Each line can have an optional highlight segment. (required)' },
          { prop: 'highlightColor', type: 'string', default: '#f97316', description: 'Color of highlighted text' },
          { prop: 'imageWidth', type: 'number', default: '480', description: 'Width of the image in px' },
          { prop: 'revealDuration', type: 'number', default: '900', description: 'Duration of the reveal-in animation in ms' },
          { prop: 'holdDuration', type: 'number', default: '2200', description: 'How long to hold the fully revealed state in ms' },
          { prop: 'exitDuration', type: 'number', default: '580', description: 'Duration of the fade-out animation in ms' },
          { prop: 'loop', type: 'boolean', default: 'true', description: 'Whether to loop the animation' },
          { prop: 'onCycleComplete', type: '() => void', default: 'undefined', description: 'Called when one full cycle completes' },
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
