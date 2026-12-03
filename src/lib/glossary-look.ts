import type { GlossaryTerm } from '../schema/glossary';
import type { GlossaryIcon, GlossaryTone } from '../schema/constants';
import { FAMILY_LOOK } from './family-look';
import type { GlossaryLook } from './glossary-types';

/** Colours of each section of the glossary. */
const TONES: Readonly<Record<GlossaryTone, { background: string; foreground: string }>> = {
  money: { background: '#e3eed8', foreground: '#2e6b1f' },
  methods: { background: '#fbe7b4', foreground: '#6e4600' },
  actors: { background: '#d5ebe6', foreground: '#0a4a46' },
  rules: { background: '#dae6f8', foreground: '#1d458a' },
  technical: { background: '#e6e2d6', foreground: '#453f33' },
};

/** Drawings on an 18 by 18 grid, stroked in the current colour. */
const ICONS: Readonly<Record<GlossaryIcon, string>> = {
  bank: '<path d="M2.5 7L9 3l6.5 4zM4.5 9.5v3.5M9 9.5v3.5M13.5 9.5v3.5M2.5 15.5h13"/>',
  bell: '<path d="M4.5 12.5V8a4.5 4.5 0 0 1 9 0v4.5l1.2 1.2H3.3zM7.5 15.7h3"/>',
  box: '<path d="M9 2.5l6 3v7l-6 3-6-3v-7zM3 5.5l6 3 6-3M9 8.5v7"/>',
  calendar: '<rect x="2.5" y="4" width="13" height="11.5" rx="2"/><path d="M2.5 8h13M6 2.5V5M12 2.5V5M6.5 11.7l1.7 1.6 3.3-3.3"/>',
  card: '<rect x="2" y="4" width="14" height="10.5" rx="2"/><path d="M2 7.5h14M5 11.5h3"/>',
  cash: '<rect x="2.5" y="3" width="13" height="5" rx="1.5"/><path d="M6 8v7h6V8M9 10.2v2.6"/>',
  check: '<path d="M2.5 5h8M2.5 9h5M2.5 13h4M9 12.2l2.2 2.3 4.3-5"/>',
  code: '<path d="M6 5L2.5 9 6 13M12 5l3.5 4-3.5 4M10.2 3.5l-2.4 11"/>',
  coins: '<circle cx="7" cy="7" r="4.5"/><path d="M12.8 7.2a4.5 4.5 0 1 1-5.6 5.6"/>',
  dispute: '<path d="M9 2.8l6.8 12H2.2zM9 7.3v3.4M9 12.7v.1"/>',
  download: '<path d="M9 2.5v8M5.8 7.5L9 10.7l3.2-3.2M2.5 11v3a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-3"/>',
  flask: '<path d="M7 2.5h4M7.7 2.5v4.6L3.6 14a1 1 0 0 0 .9 1.5h9a1 1 0 0 0 .9-1.5l-4.1-6.9V2.5M5.5 11.5h7"/>',
  globe: '<circle cx="9" cy="9" r="6.5"/><path d="M2.5 9h13M9 2.5c4.2 4 4.2 9 0 13M9 2.5c-4.2 4-4.2 9 0 13"/>',
  hash: '<path d="M6.8 3L5.4 15M12.6 3l-1.4 12M3 6.8h12.4M2.6 11.2H15"/>',
  'id-card': '<rect x="2" y="4" width="14" height="10.5" rx="2"/><circle cx="6.4" cy="8" r="1.5"/><path d="M4 12c.4-1.4 1.3-2 2.4-2s2 .6 2.4 2M11 7.5h3M11 10.5h3"/>',
  key: '<circle cx="5.8" cy="12.2" r="3.2"/><path d="M8.1 9.9L15 3M12 6l2.2 2.2M10 8l1.5 1.5"/>',
  link: '<path d="M7.5 10.5a3 3 0 0 0 4.3 0l2.6-2.6a3 3 0 0 0-4.3-4.3L9 4.7M10.5 7.5a3 3 0 0 0-4.3 0l-2.6 2.6a3 3 0 0 0 4.3 4.3L9 13.3"/>',
  lock: '<rect x="3.5" y="8" width="11" height="7.5" rx="1.8"/><path d="M6 8V5.7a3 3 0 0 1 6 0V8M9 11.2v1.4"/>',
  pen: '<path d="M2.5 15.5h13M4 12.5l.6-2.8L11.4 3l2.2 2.2-6.8 6.7z"/>',
  percent: '<path d="M4 14L14 4"/><circle cx="5.2" cy="5.2" r="1.9"/><circle cx="12.8" cy="12.8" r="1.9"/>',
  phone: '<rect x="5" y="2.5" width="8" height="13" rx="2"/><path d="M8 13h2"/>',
  pulse: '<path d="M2 9.5h3l2-5.5 3.5 10 2-4.5H16"/>',
  qr: '<path d="M3 3h4.5v4.5H3zM10.5 3H15v4.5h-4.5zM3 10.5h4.5V15H3zM10.5 10.5h1.8v1.8M15 10.5v1.8M10.5 15h1.8M15 15v-.1"/>',
  repeat: '<path d="M3 8a4.5 4.5 0 0 1 4.5-3.5H15M12.5 2L15 4.5 12.5 7M15 10a4.5 4.5 0 0 1-4.5 3.5H3M5.5 16L3 13.5 5.5 11"/>',
  seal: '<circle cx="9" cy="7" r="4.5"/><path d="M6.2 10.8L5 16l4-2 4 2-1.2-5.2M7.2 7l1.3 1.3L11 5.8"/>',
  search: '<circle cx="8" cy="8" r="5"/><path d="M11.7 11.7l3.8 3.8M6.5 6.8a1.5 1.5 0 1 1 2.2 1.3c-.5.3-.7.5-.7 1M8 10.8v.1"/>',
  shield: '<path d="M9 2l6 2.3v4.4c0 3.6-2.4 6-6 7.3-3.6-1.3-6-3.7-6-7.3V4.3zM6.3 8.8l2 2 3.5-3.6"/>',
  shop: '<path d="M3 7.5v8h12v-8M2 7.5l1.5-5h11l1.5 5a2.3 2.3 0 0 1-4.7 0 2.3 2.3 0 0 1-4.6 0 2.3 2.3 0 0 1-4.7 0M7.5 15.5v-4h3v4"/>',
  stack: '<path d="M9 2.5l6.5 3.2L9 8.9 2.5 5.7zM2.5 9.1L9 12.3l6.5-3.2M2.5 12.4L9 15.6l6.5-3.2"/>',
  'to-bank': '<path d="M1.5 10h4M3.8 8.2L5.6 10l-1.8 1.8M8 8l4-2.5L16 8zM9 10.2v2.6M12 10.2v2.6M15 10.2v2.6M8 15h8"/>',
  undo: '<path d="M3 7.5h8a3.7 3.7 0 0 1 0 7.5H7M6 4.5l-3 3 3 3"/>',
  upload: '<path d="M9 10.7v-8M5.8 5.7L9 2.5l3.2 3.2M2.5 11v3a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-3"/>',
  window: '<rect x="2" y="3" width="14" height="12" rx="2"/><path d="M2 6.8h14M4.5 5h.1M6.5 5h.1M6 11h6"/>',
};

/** Icon and colours of a term: those of its provider family, or its own icon in the colours of its section. */
export function glossaryLook(term: Pick<GlossaryTerm, 'family' | 'icon'>, tone: GlossaryTone): GlossaryLook {
  if (term.family !== undefined) return FAMILY_LOOK[term.family];

  if (term.icon === undefined) throw new Error('A glossary term has neither icon nor family');

  return { ...TONES[tone], icon: ICONS[term.icon] };
}
