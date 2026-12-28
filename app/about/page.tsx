import type { Metadata } from 'next';
import Link from 'next/link';
import { catalog } from '../lib/catalog';
import { siteName, siteShareImage, siteSubtitle } from '../lib/site';

const title = `About ${siteName} – Pokémon Sleep Tracker & FAQ`;
const description = 'Learn how to use MoonDex to complete your Pokémon Sleep collection, track missing sleep styles, choose a research island, and save your progress.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'website',
    url: '/about',
    siteName,
    title,
    description,
    locale: 'en_US',
    images: [siteShareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [siteShareImage],
  },
};

export default function About() {
  return <main className="app-shell about-page">
    <Link href="/" className="back-link">← Back to tracker</Link>
    <header className="app-header">
      <div className="brand-icon" aria-hidden="true">☾</div>
      <div className="brand-copy"><h1>About MoonDex</h1><p>{siteSubtitle}</p></div>
    </header>
    <div className="about-content">
      <section>
        <h2>What is MoonDex?</h2>
        <p>MoonDex is an unofficial companion app for Pokémon Sleep. It helps you track which Pokémon you have obtained, complete your Sleep Style Dex, and decide which research island to visit next. No account is required.</p>
      </section>

      <section id="faq">
        <h2>Frequently asked questions</h2>
        <h3>How do I track Pokémon I have caught?</h3>
        <p>Open <Link href="/?tab=dex">Dex</Link> and check off each Pokémon you have obtained. You can search by name, filter by sleep type, and see which Pokémon you still need to catch.</p>
        <h3>How do I track missing sleep styles in Pokémon Sleep?</h3>
        <p>Open <Link href="/?tab=sleepdex">SleepDex</Link> and check off each sleep style you have discovered in the game. Switch to <Link href="/?tab=missingdex">MissingDex</Link> to see which styles are still missing on each research island. Discoveries automatically update in every area where that sleep style appears.</p>
        <h3>How do I choose my next research island?</h3>
        <p>MissingDex compares missing sleep styles across all research areas by Dozing, Snoozing, and Slumbering. Select an area to see its missing styles, sort by Snorlax rank or Drowsy Power, and prioritize encounters you are most likely to unlock.</p>
        <h3>How is Area Dex completion calculated?</h3>
        <p>MoonDex divides your discovered regular sleep styles by the total number of regular sleep styles in a research area, excludes event-only encounters, and rounds down to match the in-game percentage display.</p>
        <h3>Where does MoonDex save my progress?</h3>
        <p>Progress and preferences are saved locally in your browser. Use Export progress to download a JSON backup, or Import progress to restore a backup or transfer your collection to another device.</p>
        <h3>Can I install MoonDex on my phone?</h3>
        <p>Yes. On iPhone, open MoonDex in Safari, tap Share, and choose Add to Home Screen. On Android, open MoonDex in Chrome and use the browser menu to install the app or add it to your home screen. MoonDex requires an internet connection to load reliably.</p>
      </section>

      <section id="sources">
        <h2>Data sources and credits</h2>
        <p>MoonDex was inspired by BANANATANKS&apos; <a href={catalog.sourceUrl}>Sleep Style Dex Plus+</a>. Drowsy power data comes from the <a href="https://pks.raenonx.cc/en/sleepdex/lookup">RaenonX Pokémon Sleep Wiki</a>.</p>
        <p>Approximate Drowsy Power requirements are marked with ≈ in MissingDex. A dash indicates an unverified requirement. Encounter data may lag behind new game releases.</p>
      </section>
    </div>
  </main>;
}
