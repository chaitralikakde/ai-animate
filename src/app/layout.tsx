import type { Metadata } from 'next';
import Script from 'next/script';
import { ThemeProvider } from 'next-themes';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'ai-animate: Animated UI components for AI apps',
    template: '%s | ai-animate',
  },
  description:
    'Animated frontend components for AI applications. Drop-in text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
  metadataBase: new URL('https://ai-animate.in'),
  keywords: [
    'animated components for AI apps',
    'react animation components AI',
    'remotion animation components',
    'AI app UI animations',
    'text animation react components',
    '@ai-animate/core',
    'animated streaming text react',
    'typewriter effect react AI',
    'motion primitives AI',
    'animated UI library',
  ],
  openGraph: {
    title: 'ai-animate: Animated UI components for AI apps',
    description:
      'Animated frontend components for AI applications. Drop-in text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
    url: 'https://ai-animate.in',
    siteName: 'ai-animate',
    type: 'website',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'ai-animate — Animated UI components for AI apps',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ai-animate: Animated UI components for AI apps',
    description:
      'Animated frontend components for AI applications. Drop-in text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
    images: ['/og.png'],
  },
  icons: {
    icon: '/favicon-32.png',
    apple: '/apple-touch-icon.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'ai-animate',
      url: 'https://ai-animate.in',
      sameAs: [
        'https://github.com/chaitralikakde/ai-animate',
        'https://twitter.com/agentsui',
        'https://www.npmjs.com/package/@ai-animate/core',
      ],
    },
    {
      '@type': 'SoftwareApplication',
      name: 'ai-animate',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description:
        'Animated frontend components for AI applications. Drop-in text animations, image reveals, and motion primitives for React, Next.js, and Remotion.',
      url: 'https://ai-animate.in',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      softwareVersion: '0.1.0',
      license: 'https://opensource.org/licenses/MIT',
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-NGM8CMF8G4"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-NGM8CMF8G4');
        `}
      </Script>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <Header />
          <main>{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
