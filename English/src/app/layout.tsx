import type { Metadata } from 'next';
import './globals.css';

/** Shared SEO and icon metadata applied across all statically exported routes. */
export const metadata: Metadata = {
  title: { default: 'AurVeZly Cloud — VPS, Hosting & AI Gateway', template: '%s | AurVeZly Cloud' },
  description: 'VPS, shared hosting, Minecraft hosting, VDS, and an AI Token Gateway in one platform.',
  icons: { icon: '/favicon.svg' },
};

/**
 * Root App Router layout.
 *
 * Loads external display/mono typography and enforces English (`lang="en"`)
 * at the document root to match the storefront and legal copy.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
