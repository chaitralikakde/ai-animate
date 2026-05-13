import type { Metadata } from 'next';
import { Hero } from '@/components/pages/home/hero';
import { ComponentShowcase } from '@/components/pages/home/component-showcase';

export const metadata: Metadata = {
  title: 'ai-animate: Animated UI components for AI apps',
  description:
    'Animated frontend components for AI applications. Drop-in text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
  alternates: {
    canonical: 'https://agents-ui.in',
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
