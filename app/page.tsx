import Tracker from './components/Tracker';
import { siteDescription, siteName, siteShareImage, siteUrl } from './lib/site';

const homepage = `${siteUrl}/`;
const applicationId = `${homepage}#application`;
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${homepage}#website`,
      name: siteName,
      url: homepage,
      description: siteDescription,
      inLanguage: 'en',
      mainEntity: { '@id': applicationId },
    },
    {
      '@type': 'WebApplication',
      '@id': applicationId,
      name: siteName,
      url: homepage,
      description: siteDescription,
      inLanguage: 'en',
      applicationCategory: 'UtilitiesApplication',
      browserRequirements: 'Requires a browser with JavaScript enabled.',
      image: new URL(siteShareImage.url, homepage).href,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0 },
      featureList: [
        'Pokémon collection checklist',
        'Sleep Style Dex progress tracking',
        'Missing sleep style comparison by research island, sleep type, Snorlax rank, and drowsy power',
        'Local progress storage with JSON backup and restore',
        'Installable web app',
      ],
    },
  ],
};

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <Tracker />
  </>;
}
