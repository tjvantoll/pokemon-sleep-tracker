import type { Metadata, Viewport } from 'next';
import { siteDescription, siteName, siteThemeColor, siteUrl } from './lib/site';
import './globals.css';

const title = siteName;
const shareImage = { url: '/brand/share.png', width: 1200, height: 630, alt: 'Pokémon Sleep Tracker – track your Pokémon and sleep styles, and find missing discoveries by research island.' };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: siteDescription,
  applicationName: siteName,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName,
    title,
    description: siteDescription,
    locale: 'en_US',
    images: [shareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: siteDescription,
    images: [shareImage],
  },
  appleWebApp: {
    capable: true,
    title: siteName,
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  themeColor: siteThemeColor,
  colorScheme: 'light',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Browser extensions such as LastPass can inject attributes before hydration.
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
