import { CONTRIBUTING_URL, CORRECTION_URL, EXPERIENCE_URL, NEW_PROVIDER_URL } from '../lib/site-links';
import type { UiStrings } from './ui-types';

export const UI_FR: UiStrings = {
  languageName: 'Français',
  soon: 'Bientôt',
  header: {
    homeLabel: 'Paymap, accueil',
    mainNavLabel: 'Navigation principale',
    skipLabel: 'Aller au contenu',
    searchLabel: 'Rechercher',
    searchPlaceholder: 'Un service, un pays, Orange Money…',
    searchShortcut: '⌘K',
    menuLabel: 'Menu',
    providers: 'Services',
    compare: 'Comparer',
    method: 'Notre méthode',
    contribute: 'Participer',
    languageLabel: 'Langue',
    closeLabel: 'Fermer',
  },
  search: {
    dialogLabel: 'Rechercher dans l’annuaire',
    escape: 'échap',
    providers: 'Services',
    countries: (count) => (count === 1 ? '1 pays' : `${count} pays`),
    idle: 'Tapez le nom d’un service, un pays ou un moyen de paiement.',
    found: { one: '1 service trouvé', other: '{count} services trouvés' },
    noResult: 'Aucun résultat pour « {query} »',
    noResultHint: 'Essayez une autre orthographe ou un terme plus large.',
    suggest: 'Proposer un service',
    keys: '↑↓ naviguer · ↵ ouvrir · échap fermer',
  },
  contribute: {
    guided: {
      eyebrow: 'Pour tout le monde',
      title: 'Sans compte, pas à pas',
      text: 'Un formulaire guidé : une info, un tarif ou un avis. 2 minutes.',
    },
    github: {
      eyebrow: 'Développeurs',
      title: 'Sur GitHub',
      text: 'Issue ou pull request sur les données ouvertes.',
    },
    start: 'Commencer',
  },
  footer: {
    tagline: 'Les moyens de paiement en Afrique, au même endroit.',
    mapLabel: 'Carte de l’Afrique',
    explore: {
      title: 'Explorer',
      links: [
        { label: 'Tous les services', href: '/providers' },
        { label: 'Comparer des services', href: '/compare' },
      ],
    },
    method: {
      title: 'Méthode',
      links: [
        { label: 'Notre méthode', href: '/method' },
        { label: 'Indice de transparence', href: '/method#transparency-index', highlight: true },
        { label: 'Sources et mises à jour', href: '/method#sources' },
        { label: 'Glossaire', href: '/glossary' },
      ],
    },
    contribute: {
      title: 'Participer',
      links: [
        { label: 'Proposer un service', href: NEW_PROVIDER_URL },
        { label: 'Signaler un tarif', href: CORRECTION_URL },
        { label: 'Donner un avis', href: EXPERIENCE_URL },
        { label: 'Contribuer sur GitHub', href: CONTRIBUTING_URL },
      ],
    },
    licence: 'Open source · données CC BY-SA 4.0',
  },
  notFound: {
    title: 'Page introuvable',
    text: 'Cette adresse ne mène nulle part. La page a peut-être changé de place, ou le lien contient une faute.',
    home: 'Revenir à l’accueil',
    providers: 'Voir tous les prestataires',
  },
};
