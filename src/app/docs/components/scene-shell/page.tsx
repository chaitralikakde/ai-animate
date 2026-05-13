import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SceneShell',
  description: 'SceneShell: outermost wrapper for video scenes with theme-driven background and layout from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function SceneShellPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Scene</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">SceneShell</h1>
      <p className="mb-10 text-base text-muted-foreground">Outermost wrapper for every scene in a video composition with theme-driven background and layout.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { SceneShell } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<SceneShell layout="split-60-40">`}</p>
        <p className="text-foreground">{`  <CinematicWord text="Ship faster." />`}</p>
        <p className="text-foreground">{`</SceneShell>`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'children', type: 'React.ReactNode', default: 'undefined', description: 'Scene content' },
          { prop: 'layout', type: 'SceneLayout', default: 'undefined', description: "Override the theme's defaultLayout for this specific scene" },
          { prop: 'backgroundConfig', type: 'BackgroundConfig', default: 'undefined', description: "Override the theme's background config for this scene" },
          { prop: 'overlayConfig', type: 'OverlayConfig', default: 'undefined', description: "Override the theme's overlay for this scene" },
          { prop: 'className', type: 'string', default: "''", description: 'Extra CSS class on the content container' },
          { prop: 'noPadding', type: 'boolean', default: 'false', description: 'Disable the default scene padding' },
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
