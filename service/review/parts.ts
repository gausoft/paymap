import logos from '../../data/reference/logos.json';
import { CONTRIBUTE_ICONS, CONTRIBUTE_TONES, type ContributeIconName, type ContributeTone } from '../../src/contribute/icons';
import { first } from '../../src/contribute/validate';
import { normalise } from '../../src/lib/search-match';
import { html, trusted, type Html } from './html';
import type { Directory, Entry, Notice } from './types';

const DRAWINGS = {
  ...CONTRIBUTE_ICONS,
  lock: '<rect x="3.5" y="8" width="11" height="7.5" rx="2"/><path d="M6 8V5.8a3 3 0 0 1 6 0V8"/>',
  mail: '<rect x="2.5" y="4" width="13" height="10" rx="2"/><path d="M3 5.5l6 4.5 6-4.5"/>',
  edit: '<path d="M3 15l.7-3.2 8-8 2.5 2.5-8 8zM10.2 5.3l2.5 2.5"/>',
  undo: '<path d="M6.5 4L3.5 7l3 3M3.5 7H11a3.8 3.8 0 0 1 0 7.6H8"/>',
  clock: '<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5V9l2.5 1.5"/>',
  tick: '<path d="M4 9.5l3.3 3.3L14 6"/>',
} as const;

export type DrawingName = keyof typeof DRAWINGS;

export function drawing(name: DrawingName): Html {
  return html`<svg class="ic" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trusted(DRAWINGS[name])}</svg>`;
}

export function disc(name: ContributeIconName | DrawingName, tone: ContributeTone): Html {
  const [background, colour] = CONTRIBUTE_TONES[tone];

  return html`<span class="disc" style="background:${background};color:${colour}">${drawing(name)}</span>`;
}

/** The square logo we hold, drafts included, or the initial of the name. */
export function logo(entry: Entry, directory: Directory, siteUrl: string): Html {
  const name = nameOf(entry, directory);
  const key = entry.kind === 'report' ? first(entry.answers, 'service') : nameKey(name);
  const mark = logos.find(({ provider, variant }) => variant === 'mark' && (provider === key || nameKey(provider) === key));
  if (mark !== undefined) return html`<span class="logo-box"><img src="${siteUrl}/${mark.file}" alt=""></span>`;

  return html`<span class="logo-box letter" aria-hidden="true">${name.charAt(0).toUpperCase()}</span>`;
}

export function nameOf(entry: Entry, directory: Directory): string {
  const slug = first(entry.answers, 'service');

  return entry.kind === 'suggest' ? first(entry.answers, 'name') : (directory.get(slug) ?? slug);
}

export function noticeBox({ tone, title, text, link }: Notice): Html {
  return html`<div class="notice ${tone}" role="${tone === 'bad' ? 'alert' : 'status'}">${drawing(tone === 'ok' ? 'check' : 'alert')}<span><b>${title}</b>${text === '' ? '' : ` ${text}`}</span>${link && html`<a href="${link.href}" target="_blank" rel="noreferrer">${link.label} <i>→</i></a>`}</div>`;
}

function nameKey(name: string): string {
  return normalise(name).replace(/[^\p{L}\p{N}]/gu, '');
}
