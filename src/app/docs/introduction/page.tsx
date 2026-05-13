import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Getting Started with ai-animate',
  description:
    'Get started with @ai-animate/core. Install the package and add animated text, image, and AI state components to your React, Next.js, or Remotion project in minutes.',
};

const howToJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to install and use @ai-animate/core',
  description: 'Add animated UI components to your React, Next.js, or Remotion project using @ai-animate/core.',
  step: [
    {
      '@type': 'HowToStep',
      name: 'Install the package',
      text: 'Run npm install @ai-animate/core in your project directory.',
      position: 1,
    },
    {
      '@type': 'HowToStep',
      name: 'Import a component',
      text: 'Import any component from @ai-animate/core, for example: import { TextType } from "@ai-animate/core"',
      position: 2,
    },
    {
      '@type': 'HowToStep',
      name: 'Use it in your JSX',
      text: 'Add the component to your JSX: <TextType text={["Generating...", "Thinking...", "Done."]} loop />',
      position: 3,
    },
  ],
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is @ai-animate/core?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '@ai-animate/core is an open-source npm package of animated UI components built for AI applications. It includes text animations, cinematic reveals, image transitions, and AI state components for React, Next.js, and Remotion.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I install @ai-animate/core?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Run: npm install @ai-animate/core. Requires React 18 or later.',
      },
    },
    {
      '@type': 'Question',
      name: 'What frameworks does ai-animate support?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'ai-animate (@ai-animate/core) supports React 18+, Next.js (App Router and Pages Router), and Remotion for programmatic video production.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is @ai-animate/core tree-shakeable?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. @ai-animate/core is fully tree-shakeable. Only the components you import are included in your bundle.',
      },
    },
  ],
};

export default function IntroductionPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <h1 className="mb-4 text-3xl font-medium tracking-tight text-foreground">Introduction</h1>
      <p className="mb-8 text-base text-muted-foreground">
        <strong className="text-foreground">ai-animate</strong> is an open-source library of animated
        UI components built specifically for AI applications. Drop-in text animations, image reveals,
        and motion primitives that work in React, Next.js, and Remotion. Build anywhere.
      </p>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">Installation</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        npm install @ai-animate/core
      </div>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">Quick start</h2>
      <div className="mb-8 rounded-lg border border-border bg-muted/30 px-4 py-3 font-mono text-sm text-foreground">
        <p className="text-muted-foreground">{`import { TextType } from '@ai-animate/core'`}</p>
        <br />
        <p>{`<TextType text="Hello, world." typingSpeed={50} />`}</p>
      </div>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">Use cases</h2>
      <ul className="mb-8 space-y-2 text-sm text-muted-foreground">
        <li>→ <strong className="text-foreground">AI chat frontends</strong>: streaming text, thinking indicators, tool-call states</li>
        <li>→ <strong className="text-foreground">Remotion video production</strong>: cinematic text reveals, image transitions, lower thirds</li>
        <li>→ <strong className="text-foreground">AI product landing pages</strong>: animated hero text, image reveals, motion primitives</li>
        <li>→ <strong className="text-foreground">Next.js apps</strong>: drop-in components, zero config, tree-shakeable</li>
      </ul>

      <h2 className="mb-3 text-xl font-medium tracking-tight text-foreground">What's included</h2>
      <ul className="space-y-2 text-sm text-muted-foreground">
        <li>→ Text animations (typewriter, blur reveal, cinematic, scramble, ticker)</li>
        <li>→ Image components (reveal, float, parallax)</li>
        <li>→ AI state indicators (streaming, thinking, tool call, success)</li>
        <li>→ Voice & waveform UI</li>
        <li>→ Terminal streaming components</li>
        <li>→ Video-ready components for Remotion</li>
      </ul>
    </div>
  );
}
