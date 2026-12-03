import countries from '../../data/reference/countries.json';
import { METHODS, TOPICS } from '../../src/contribute/constants';
import { METHOD_ICON } from '../../src/contribute/icons';
import { shortDay } from '../../src/contribute/moment';
import type { Answers, MethodChoice } from '../../src/contribute/types';
import { first, linkLines } from '../../src/contribute/validate';
import { webAddress } from '../../src/contribute/web-address';
import { countryName } from '../../src/i18n/country-names';
import { catalogueStrings, contributeStrings } from '../../src/i18n/translate';
import { FAMILY_ORDER } from '../../src/lib/catalogue-constants';
import { flagUrl } from '../../src/lib/site-format';
import { html, type Html } from './html';
import { drawing, disc, type DrawingName } from './parts';
import { TEXTS } from './texts';
import type { Entry } from './types';
import type { ContributeTone } from '../../src/contribute/icons';

const forms = contributeStrings('fr');

const families = catalogueStrings('fr').families;

type Choice = readonly [value: string, label: string];

const TOPIC_CHOICES: readonly Choice[] = TOPICS.map((topic) => [topic, forms.report.topics[topic]]);

const FAMILY_CHOICES: readonly Choice[] = [...FAMILY_ORDER.map((family): Choice => [family, families[family].one]), ['unknown', forms.suggest.unknown.label]];

const COUNTRY_CHOICES: readonly Choice[] = countries.map(({ code }): Choice => [code, countryName('fr', code)]).sort(([, a], [, b]) => a.localeCompare(b, 'fr'));

/** How one field is shown. */
interface Look {
  readonly field: string;
  readonly label: string;
  readonly icon: DrawingName;
  readonly tone: ContributeTone;
}

/** A value read and corrected at the same place. */
export function textField(entry: Entry, look: Look, type: 'text' | 'date' = 'text'): Html {
  const value = first(entry.answers, look.field);
  const address = type === 'text' && ['source', 'website'].includes(look.field) ? webAddress(value) : null;
  const control = html`<input class="in" id="f-${look.field}" name="${look.field}" type="${type}" value="${value}" autocomplete="off">`;

  return row(entry, look, control, address === null ? null : openLink(address, look.label));
}

export function areaField(entry: Entry, look: Look): Html {
  const links = linkLines(entry.answers).flatMap((line) => webAddress(line) ?? []);
  const control = html`<textarea class="in" id="f-${look.field}" name="${look.field}" rows="2">${first(entry.answers, look.field)}</textarea>`;

  return row(entry, look, control, links.length === 0 ? null : html`<span class="opens">${links.map((link, index) => openLink(link, `${look.label} ${index + 1}`))}</span>`);
}

export function choiceField(entry: Entry, look: Look, choices: 'topic' | 'family'): Html {
  const current = first(entry.answers, look.field);
  const options = (choices === 'topic' ? TOPIC_CHOICES : FAMILY_CHOICES).map(([value, label]) => html`<option value="${value}" ${value === current && html`selected`}>${label}</option>`);

  return row(entry, look, html`<select class="in" id="f-${look.field}" name="${look.field}">${options}</select>`, null);
}

/** Pills that can be taken off or put back, and a list to add a country. */
export function countriesField(entry: Entry): Html {
  const codes = [...new Set([...(entry.answers['countries'] ?? []), ...(entry.received['countries'] ?? [])])];
  const pills = codes.map((code) => pill('countries', code, countryName('fr', code), html`<img src="${flagUrl(code)}" alt="" width="22" height="22">`, entry.answers['countries']?.includes(code) === true));
  const options = COUNTRY_CHOICES.map(([code, name]) => html`<option value="${code}" data-flag="${flagUrl(code)}">${name}</option>`);

  return group(entry, 'countries', TEXTS.places, html`${pills}<select class="add" data-add-country aria-label="${TEXTS.addCountry}"><option value="">+ ${TEXTS.addCountry}</option>${options}</select>`);
}

export function methodsField(entry: Entry): Html {
  const pills = METHODS.map((method) => pill('methods', method, methodName(method), drawing(METHOD_ICON[method]), entry.answers['methods']?.includes(method) === true));

  return group(entry, 'methods', TEXTS.methods, html`${pills}`);
}

/** The proposed value, large, in the tile where the change is read. */
export function valueField(entry: Entry): Html {
  const value = first(entry.answers, 'value');

  return html`<div class="tile new" data-edit="value"><label class="cap" for="f-value">${TEXTS.after}</label><span class="big"><textarea class="in ${value.length > 8 && html`long`}" id="f-value" name="value" rows="1">${value}</textarea>${drawing('edit')}</span>${was(entry, 'value')}</div>`;
}

/** The name of a suggested provider, as a title. */
export function nameField(entry: Entry): Html {
  return html`<div class="title-field" data-edit="name"><label class="visually-hidden" for="f-name">${TEXTS.name}</label><span class="big"><input class="in" id="f-name" name="name" value="${first(entry.answers, 'name')}" autocomplete="off">${drawing('edit')}</span>${was(entry, 'name')}</div>`;
}

/** How an answer reads in a sentence. */
export function shown(answers: Answers, field: string): string {
  const value = first(answers, field);
  if (field === 'topic') return TOPIC_CHOICES.find(([key]) => key === value)?.[1] ?? value;
  if (field === 'family') return FAMILY_CHOICES.find(([key]) => key === value)?.[1] ?? value;
  if (field === 'countries') return (answers[field] ?? []).map((code) => countryName('fr', code)).join(', ');
  if (field === 'methods') return (answers[field] ?? []).map((method) => METHODS.find((known) => known === method)).flatMap((method) => (method === undefined ? [] : methodName(method))).join(', ');

  return field === 'seen_on' ? shortDay(value) : value;
}

function row(entry: Entry, { field, label, icon, tone }: Look, control: Html, end: Html | null): Html {
  return html`<div class="row" data-edit="${field}">${disc(icon, tone)}<span class="m"><label class="cap" for="f-${field}">${label}</label>${control}${was(entry, field)}</span>${end}<label class="pen" for="f-${field}" title="${TEXTS.edit}">${drawing('edit')}<span class="visually-hidden">${TEXTS.edit}</span></label></div>`;
}

function group(entry: Entry, field: string, label: string, pills: Html): Html {
  return html`<fieldset class="group" data-edit="${field}"><legend class="cap">${label}</legend><div class="pills">${pills}</div>${was(entry, field)}</fieldset>`;
}

function pill(field: string, value: string, label: string, mark: Html, on: boolean): Html {
  return html`<label class="pill"><input type="checkbox" name="${field}" value="${value}" ${on && html`checked`}>${mark}${label}</label>`;
}

/** What was received, shown once the maintainer's version differs. */
function was(entry: Entry, field: string): Html {
  const values = entry.received[field] ?? [];
  const same = JSON.stringify(values) === JSON.stringify(entry.answers[field] ?? []);

  return html`<span class="was" data-received="${JSON.stringify(values)}" ${same && html`hidden`}>${TEXTS.received} <s>${shown(entry.received, field) || TEXTS.nothing}</s><button type="button" data-restore hidden>${drawing('undo')}${TEXTS.restore}</button></span>`;
}

function openLink(href: string, label: string): Html {
  return html`<a class="open" href="${href}" target="_blank" rel="noreferrer" aria-label="${TEXTS.open} : ${label}">${TEXTS.open} <i>→</i></a>`;
}

function methodName(method: MethodChoice): string {
  return method === 'other' ? forms.suggest.otherMethod : catalogueStrings('fr').methods[method];
}
