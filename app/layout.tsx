import type { Metadata, Viewport } from 'next';
import { siteDescription, siteName, siteShareImage, siteThemeColor, siteTitle, siteUrl } from './lib/site';
import SiteFooter from './components/SiteFooter';
import './globals.css';

const title = siteTitle;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: siteDescription,
  applicationName: siteName,
  verification: { google: 'fn32mIaDxGCvThFxA0szZBW5NL3LdDEDoV-QdFbI8iI' },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName,
    title,
    description: siteDescription,
    locale: 'en_US',
    images: [siteShareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: siteDescription,
    images: [siteShareImage],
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
  return <html lang="en" suppressHydrationWarning><body>{children}<SiteFooter /></body></html>;
}
