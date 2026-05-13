import type { MetadataRoute } from 'next';

const BASE_URL = 'https://ai-animate.in';

const componentSlugs = [
  'text-type',
  'blur-text',
  'shiny-text',
  'cinematic-word',
  'cinematic-split',
  'cinematic-reveal',
  'cinematic-drift',
  'cinematic-glare',
  'cinematic-letterbox',
  'cinematic-quote',
  'text-ticker',
  'scroll-velocity',
  'aurora-text',
  'neon-text',
  'gradient-cycle-text',
  'glitch-text',
  'morph-text',
  'stream-text',
  'thinking-text',
  'dropping-text',
  'rotate-text',
  'burst-text',
  'wipe-text',
  'roll-text',
  'ascend-text',
  'breathe-text',
  'wave-text',
  'split-text',
  'focus-text',
  'fade-text',
  'rise-text',
  'pop-text',
  'pan-text',
  'reveal-text',
  'stamp-text',
  'cursor-text',
  'karaoke-text',
  'kinetic-text',
  'scene-title',
  'chapter-marker',
  'count-up',
  'countdown-timer',
  'pulse-text',
  'audio-waveform',
  'target-cursor',
  'speaker-caption',
  'subtitle-burn',
  'lower-third',
  'video-timestamp',
  'scroll-stack',
  'image-reveal',
  'scene-shell',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const componentEntries: MetadataRoute.Sitemap = componentSlugs.map((slug) => ({
    url: `${BASE_URL}/docs/components/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/docs/introduction`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/docs/components`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...componentEntries,
  ];
}
