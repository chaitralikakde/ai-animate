import type { Metadata } from 'next';
import { Hero } from '@/components/pages/home/hero';
import { ComponentShowcase } from '@/components/pages/home/component-showcase';

export const metadata: Metadata = {
  title: 'ai-animate: Animated UI components for AI apps',
  description:
    'Animated frontend components for AI applications. Drop-in text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
  alternates: {
    canonical: 'https://ai-animate.in',
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What is ai-animate?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'ai-animate (@ai-animate/core) is an open-source library of animated UI components built specifically for AI applications. It includes text animations, image reveals, and motion primitives that work in React, Next.js, and Remotion.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I install ai-animate?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Install via npm: npm install @ai-animate/core. Then import components: import { TextType } from "@ai-animate/core"',
      },
    },
    {
      '@type': 'Question',
      name: 'Does ai-animate work with Remotion?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. ai-animate components are designed to work in both browser (React, Next.js) and video production (Remotion) environments. Components like ImageReveal, CinematicWord, and TextType are built with video-accurate rendering in mind.',
      },
    },
    {
      '@type': 'Question',
      name: 'What kind of animations does ai-animate include?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'ai-animate includes typewriter effects, blur text reveals, cinematic word animations, shiny text sweeps, aurora gradient text, scrolling tickers, image reveals, and more. All optimized for AI application interfaces.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is ai-animate free to use?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. ai-animate is fully open source under the MIT license. Free to use in personal and commercial projects.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the npm package name for ai-animate?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The npm package is @ai-animate/core. Install it with: npm install @ai-animate/core',
      },
    },
    {
      '@type': 'Question',
      name: 'Does ai-animate work with Next.js?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. All @ai-animate/core components are compatible with Next.js App Router and Pages Router. They are client components and work with server-side rendering.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is TextType in ai-animate?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'TextType is a typewriter animation component from @ai-animate/core. It supports cycling multiple strings, variable typing speed, cursor blinking, reverse mode, and starting on scroll into view.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I add a streaming text animation in React?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Use StreamText from @ai-animate/core: import { StreamText } from "@ai-animate/core" then <StreamText text="Building the future..." mode="char" speed={40} />. It simulates LLM token-by-token streaming output.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the difference between TextType and StreamText?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'TextType is a typewriter component that types and deletes cycling strings with a blinking cursor. StreamText simulates real LLM streaming output, revealing characters or words progressively without deletion — ideal for AI chat interfaces.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I use ai-animate components in Remotion video projects?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Components like CinematicWord, CinematicSplit, TextTicker, ImageReveal, and SceneShell are built with Remotion in mind and support frame-driven animation via a progress prop.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I add a blur reveal text animation in React?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Use BlurText from @ai-animate/core: import { BlurText } from "@ai-animate/core" then <BlurText text="Built for AI workflows." animateBy="words" />. It triggers on scroll into view by default.',
      },
    },
    {
      '@type': 'Question',
      name: 'What peer dependencies does @ai-animate/core require?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '@ai-animate/core requires React 18 or later and react-dom 18 or later as peer dependencies. The motion library is bundled as a direct dependency.',
      },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Hero />
      <ComponentShowcase />
    </>
  );
}
