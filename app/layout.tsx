import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pokémon Sleep Tracker',
  description: 'Track Pokémon, sleep styles, and missing research discoveries.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Browser extensions such as LastPass can inject attributes before hydration.
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
