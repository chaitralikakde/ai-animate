import Link from 'next/link';

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.184 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.2 22 16.447 22 12.021 22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="flex flex-col items-center justify-center border-b border-border px-5 py-24 text-center md:py-32">
      {/* Badge */}
      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        @ai-animate/core · Open source · MIT
      </div>

      {/* Headline */}
      <h1 className="max-w-2xl text-balance text-5xl font-medium tracking-tighter text-foreground md:text-6xl">
        Animated components{' '}
        <span className="text-muted-foreground">for AI apps.</span>
      </h1>

      {/* Subheadline */}
      <p className="mt-5 max-w-lg text-balance text-base text-muted-foreground">
        Animated text, image, and media components for React, Next.js, and Remotion.
        Built for AI products: streaming, generating, thinking, done.
      </p>

      {/* CTA */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-2.5 font-mono text-sm text-muted-foreground">
          <span className="text-muted-foreground/50">$</span>
          <span className="text-foreground">npm install @ai-animate/core</span>
        </div>
        <Link
          href="https://github.com/chaitralikakde/ai-animate"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <GitHubIcon className="h-4 w-4" />
          <span>GitHub</span>
        </Link>
      </div>

      {/* Use-case tags */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {['React', 'Next.js', 'Remotion', 'AI frontends', 'Video production'].map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground/60"
          >
            {tag}
          </span>
        ))}
      </div>
    </section>
  );
}
