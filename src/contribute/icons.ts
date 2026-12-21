import type { MethodChoice, Topic } from './types';

/** Drawings on an 18 by 18 grid, stroked in the current colour. */
export const CONTRIBUTE_ICONS = {
  percent: '<path d="M4 14L14 4"/><circle cx="5.2" cy="5.2" r="1.9"/><circle cx="12.8" cy="12.8" r="1.9"/>',
  globe: '<circle cx="9" cy="9" r="6.5"/><path d="M2.5 9h13M9 2.5c4.2 4 4.2 9 0 13M9 2.5c-4.2 4-4.2 9 0 13"/>',
  seal: '<circle cx="9" cy="7" r="4.5"/><path d="M6.2 10.8L5 16l4-2 4 2-1.2-5.2M7.2 7l1.3 1.3L11 5.8"/>',
  id: '<rect x="2" y="4" width="14" height="10.5" rx="2"/><circle cx="6.4" cy="8" r="1.5"/><path d="M4 12c.4-1.4 1.3-2 2.4-2s2 .6 2.4 2M11 7.5h3M11 10.5h3"/>',
  code: '<path d="M6 5L2.5 9 6 13M12 5l3.5 4-3.5 4M10.2 3.5l-2.4 11"/>',
  shop: '<path d="M3 7.5v8h12v-8M2 7.5l1.5-5h11l1.5 5a2.3 2.3 0 0 1-4.7 0 2.3 2.3 0 0 1-4.6 0 2.3 2.3 0 0 1-4.7 0M7.5 15.5v-4h3v4"/>',
  ask: '<circle cx="9" cy="9" r="6.5"/><path d="M7.2 7.2a1.9 1.9 0 1 1 2.6 1.8c-.6.3-.8.6-.8 1.3M9 12.6v.1"/>',
  phone: '<rect x="5" y="2.5" width="8" height="13" rx="2"/><path d="M8 13h2"/>',
  card: '<rect x="2" y="4" width="14" height="10.5" rx="2"/><path d="M2 7.5h14M5 11.5h3"/>',
  bank: '<path d="M2.5 7L9 3l6.5 4zM4.5 9.5v3.5M9 9.5v3.5M13.5 9.5v3.5M2.5 15.5h13"/>',
  hash: '<path d="M6.8 3L5.4 15M12.6 3l-1.4 12M3 6.8h12.4M2.6 11.2H15"/>',
  qr: '<path d="M3 3h4.5v4.5H3zM10.5 3H15v4.5h-4.5zM3 10.5h4.5V15H3zM10.5 10.5h1.8v1.8M15 10.5v1.8M10.5 15h1.8M15 15v-.1"/>',
  pen: '<path d="M2.5 15.5h13M4 12.5l.6-2.8L11.4 3l2.2 2.2-6.8 6.7z"/>',
  shield: '<path d="M9 2l6 2.3v4.4c0 3.6-2.4 6-6 7.3-3.6-1.3-6-3.7-6-7.3V4.3zM6.3 8.8l2 2 3.5-3.6"/>',
  check: '<circle cx="9" cy="9" r="6.5"/><path d="M6 9.3l2 2 4-4.3"/>',
  link: '<path d="M7.5 10.5a3 3 0 0 0 4.3 0l2.6-2.6a3 3 0 0 0-4.3-4.3L9 4.7M10.5 7.5a3 3 0 0 0-4.3 0l-2.6 2.6a3 3 0 0 0 4.3 4.3L9 13.3"/>',
  user: '<circle cx="9" cy="6" r="3"/><path d="M3 15.5c.6-3.4 3-5 6-5s5.4 1.6 6 5"/>',
  brief: '<rect x="2.5" y="5.5" width="13" height="9.5" rx="2"/><path d="M6.5 5.5V4a1.2 1.2 0 0 1 1.2-1.2h2.6A1.2 1.2 0 0 1 11.5 4v1.5M2.5 9.5h13"/>',
  clock: '<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5V9l2.5 1.5"/>',
  flag: '<path d="M4.5 16V3M4.5 4h8.2l-1.7 3 1.7 3H4.5"/>',
  star: '<path d="M9 2.5l1.9 3.9 4.3.6-3.1 3 .7 4.3L9 12.2l-3.8 2.1.7-4.3-3.1-3 4.3-.6z"/>',
  alert: '<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5v4.200M9 12.300v.1"/>',
} as const;

export type ContributeIconName = keyof typeof CONTRIBUTE_ICONS;

/** Background and text colour of a disc, as the glossary and the family badges use them. */
export const CONTRIBUTE_TONES = {
  money: ['#e3eed8', '#2e6b1f'],
  methods: ['#fbe7b4', '#6e4600'],
  actors: ['#d5ebe6', '#0a4a46'],
  rules: ['#dae6f8', '#1d458a'],
  plain: ['#e6e2d6', '#453f33'],
  rose: ['#f6dde8', '#82234a'],
} as const;

export type ContributeTone = keyof typeof CONTRIBUTE_TONES;

export const TOPIC_LOOK: Readonly<Record<Topic, { icon: ContributeIconName; tone: ContributeTone }>> = {
  fees: { icon: 'percent', tone: 'money' },
  coverage: { icon: 'globe', tone: 'methods' },
  licences: { icon: 'seal', tone: 'rules' },
  onboarding: { icon: 'id', tone: 'actors' },
  integration: { icon: 'code', tone: 'plain' },
  closed: { icon: 'shop', tone: 'rose' },
  other: { icon: 'ask', tone: 'plain' },
};

export const METHOD_ICON: Readonly<Record<MethodChoice, ContributeIconName>> = { mobile_money: 'phone', card: 'card', bank_transfer: 'bank', ussd: 'hash', qr: 'qr', other: 'ask' };
