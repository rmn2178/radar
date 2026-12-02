import type { Metadata } from 'next';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'RADAR Centre | Rajalakshmi Institute of Technology', template: '%s | RADAR Centre' },
  description: 'Engineering a healthier tomorrow through interdisciplinary healthcare research.',
  applicationName: 'RADAR Centre',
  icons: { icon: '/brand/radar-logo.png' },
  // Preload critical fonts to improve LCP
  formatDetection: { telephone: false, email: false, address: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/* Preload critical fonts */}
        <link rel="preload" href="/@fontsource/manrope/files/manrope-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/@fontsource/manrope/files/manrope-latin-700-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* DNS prefetch for external services */}
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_SUPABASE_URL?.split('https://')[1]} />
        {/* Preconnect to Supabase */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL || ''} crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
