import Link from 'next/link';
import { siteName } from '../lib/site';

export default function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-content">
      <div className="footer-brand"><span aria-hidden="true">☾</span>{siteName}</div>
      <p className="footer-note">An unofficial companion for Pokémon Sleep. Progress saved in this browser.</p>
      <nav aria-label="Footer navigation"><Link href="/about">About</Link></nav>
    </div>
  </footer>;
}
