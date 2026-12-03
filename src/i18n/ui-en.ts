import { CONTRIBUTING_URL, CORRECTION_URL, EXPERIENCE_URL, NEW_PROVIDER_URL } from '../lib/site-links';
import type { UiStrings } from './ui-types';

export const UI_EN: UiStrings = {
  languageName: 'English',
  soon: 'Soon',
  header: {
    homeLabel: 'Paymap, home',
    mainNavLabel: 'Main navigation',
    skipLabel: 'Skip to content',
    searchLabel: 'Search',
    searchPlaceholder: 'A provider, a country, Orange Money…',
    searchShortcut: '⌘K',
    menuLabel: 'Menu',
    providers: 'Providers',
    compare: 'Compare',
    method: 'Our method',
    contribute: 'Contribute',
    languageLabel: 'Language',
    closeLabel: 'Close',
  },
  search: {
    dialogLabel: 'Search the directory',
    escape: 'esc',
    providers: 'Providers',
    countries: (count) => (count === 1 ? '1 country' : `${count} countries`),
    idle: 'Type a provider name, a country or a payment method.',
    found: { one: '1 provider found', other: '{count} providers found' },
    noResult: 'No results for “{query}”',
    noResultHint: 'Try another spelling or a broader term.',
    suggest: 'Suggest a provider',
    keys: '↑↓ navigate · ↵ open · esc close',
  },
  contribute: {
    guided: {
      eyebrow: 'For everyone',
      title: 'No account, step by step',
      text: 'A guided form: a fact, a fee or a review. 2 minutes.',
    },
    github: {
      eyebrow: 'Developers',
      title: 'On GitHub',
      text: 'Issue or pull request on the open data.',
    },
    start: 'Start',
  },
  footer: {
    tagline: 'Payment methods in Africa, in one place.',
    mapLabel: 'Map of Africa',
    explore: {
      title: 'Explore',
      links: [
        { label: 'All providers', href: '/providers' },
        { label: 'Compare providers', href: '/compare' },
      ],
    },
    method: {
      title: 'Method',
      links: [
        { label: 'Our method', href: '/method' },
        { label: 'Transparency index', href: '/method#transparency-index', highlight: true },
        { label: 'Sources and updates', href: '/method#sources' },
        { label: 'Glossary', href: '/glossary' },
      ],
    },
    contribute: {
      title: 'Contribute',
      links: [
        { label: 'Suggest a provider', href: NEW_PROVIDER_URL },
        { label: 'Report a fee', href: CORRECTION_URL },
        { label: 'Share a review', href: EXPERIENCE_URL },
        { label: 'Contribute on GitHub', href: CONTRIBUTING_URL },
      ],
    },
    licence: 'Open source · data CC BY-SA 4.0',
  },
  notFound: {
    title: 'Page not found',
    text: 'This address leads nowhere. The page may have moved, or the link has a typo.',
    home: 'Back to the home page',
    providers: 'See all providers',
  },
};
