import { RATING_FIELDS } from '../../src/contribute/constants';
import type { Answers } from '../../src/contribute/types';
import { first } from '../../src/contribute/validate';
import { countryName } from '../../src/i18n/country-names';
import { contributeStrings } from '../../src/i18n/translate';
import { webAddress } from '../../src/contribute/web-address';
import { areaField } from './fields';
import { html, type Html } from './html';
import { disc, logo, nameOf } from './parts';
import { TEXTS } from './texts';
import type { Directory, Entry } from './types';

const strings = contributeStrings('fr').experience;

/** A line under the name: who wrote, from where, for how long. */
export function experienceAbout(answers: Answers): string {
  const profile = strings.profiles[first(answers, 'profile') as keyof typeof strings.profiles];
  const period = strings.periods[first(answers, 'period') as keyof typeof strings.periods];
  const country = first(answers, 'country');

  return [profile, country === '' ? '' : countryName('fr', country), period].filter(Boolean).join(' · ');
}

/** The five notes in one line, such as `Compte 4/5 · Documentation 5/5 · Support non concerné`. */
export function ratingsLine(answers: Answers): string {
  return RATING_FIELDS.map((field) => `${strings.aspects[field].short} ${rated(first(answers, field))}`).join(' · ');
}

/** The page of an experience: the provider, the notes, the story the maintainer may correct, and the private proof. */
export function experienceParts(entry: Entry, directory: Directory, siteUrl: string): Html {
  const notes = RATING_FIELDS.map((field) => html`<li><span>${strings.aspects[field].label}</span><b>${rated(first(entry.answers, field))}</b></li>`);

  return html`<section class="hero"><div class="top">${logo(entry, directory, siteUrl)}<span class="m"><h1>${nameOf(entry, directory)}</h1><span class="s">${experienceAbout(entry.answers)}</span></span></div><ul class="notes">${notes}</ul></section>
    ${areaField(entry, { field: 'story', label: TEXTS.story, icon: 'pen', tone: 'plain' })}
    ${proofRow(entry)}`;
}

/** The proof is read here, never corrected, and never goes into the public task. */
function proofRow(entry: Entry): Html {
  const proof = first(entry.answers, 'proof');
  const address = webAddress(proof);
  const open = address !== null && html`<a class="open" href="${address}" target="_blank" rel="noreferrer">${TEXTS.open} <i>→</i></a>`;

  return html`<div class="row">${disc('link', 'rules')}<span class="m"><span class="cap">${TEXTS.proof} · ${TEXTS.proofPrivate}</span><b>${proof === '' ? TEXTS.noProof : proof}</b></span>${open}</div>`;
}

function rated(value: string): string {
  return value === 'na' || value === '' ? strings.notConcerned : `${value}/5`;
}
