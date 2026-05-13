import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CountUp',
  description: 'CountUp: number animation from start to target value with easing and formatting from @ai-animate/core. Works with React, Next.js, and Remotion.',
};

export default function CountUpPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Text</p>
      <h1 className="mb-3 text-3xl font-medium tracking-tight text-foreground">CountUp</h1>
      <p className="mb-10 text-base text-muted-foreground">Number animates smoothly from a start value to a target value with easing and formatting.</p>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-lg font-medium tracking-tight text-foreground">Usage</h2>
      <div className="mb-8 space-y-1 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm">
        <p className="text-muted-foreground">{`import { CountUp } from '@ai-animate/core'`}</p>
        <br />
        <p className="text-foreground">{`<CountUp to={1000000} from={0} duration={2500} prefix="$" />`}</p>
      </div>

      <h2 className="mb-4 text-lg font-medium tracking-tight text-foreground">Props</h2>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {[
          { prop: 'to', type: 'number', default: '—', description: 'Final number value (required)' },
          { prop: 'from', type: 'number', default: '0', description: 'Starting number value' },
          { prop: 'duration', type: 'number', default: '2000', description: 'Animation duration in milliseconds' },
          { prop: 'prefix', type: 'string', default: "''", description: "String prefix (e.g. '$')" },
          { prop: 'suffix', type: 'string', default: "''", description: "String suffix (e.g. '%')" },
          { prop: 'separator', type: 'string', default: "','", description: 'Thousands separator character' },
          { prop: 'decimals', type: 'number', default: '0', description: 'Decimal places to show' },
          { prop: 'easing', type: "'linear' | 'ease-out' | 'spring'", default: "'ease-out'", description: 'Easing function' },
          { prop: 'fontSize', type: 'string', default: "'clamp(2rem, 4vw, 3.5rem)'", description: 'Font size' },
          { prop: 'color', type: 'string', default: "'#ffffff'", description: 'Text color' },
          { prop: 'fontWeight', type: 'number', default: '800', description: 'Font weight' },
          { prop: 'loop', type: 'boolean', default: 'false', description: 'Whether to loop the animation' },
          { prop: 'holdMs', type: 'number', default: '1500', description: 'Time to hold at final value before looping in ms' },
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
