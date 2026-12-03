import { arrow, badge, disc, element } from './elements';
import type { GlossaryResult } from './payload-types';
import type { ProviderRow, SearchView, SectionRow } from './view-types';

export interface ResultLabels {
  readonly providers: string;
  readonly glossary: string;
  /** "6 of 11", next to the group name. */
  readonly count: string;
  /** "Show 5 more", or `null` when every provider is listed. */
  readonly more: string | null;
}

/** The rows of a view. Every element with `role="option"` can be chosen, in document order. */
export function renderResults(view: SearchView, labels: ResultLabels): HTMLElement[] {
  const groups: HTMLElement[] = [];

  if (view.providers.length > 0) {
    const rows = view.providers.map(providerOption);
    const extra = view.sections.length > 0 ? [sectionGrid(view.sections)] : [];
    const more = labels.more === null ? [] : [moreOption(labels.more)];

    groups.push(group('providers', { title: labels.providers, count: labels.count }, [...rows, ...extra, ...more]));
  }

  if (view.terms.length > 0) groups.push(group('glossary', { title: labels.glossary, count: '' }, view.terms.map(termOption)));

  return groups;
}

function group(key: string, head: { title: string; count: string }, rows: readonly HTMLElement[]): HTMLElement {
  const node = element('div', 'group');
  const heading = element('div', 'group-head');
  const title = element('span', '', head.title);

  title.id = `site-search-group-${key}`;
  heading.setAttribute('role', 'presentation');
  heading.append(title, element('span', '', head.count));
  node.setAttribute('role', 'group');
  node.setAttribute('aria-labelledby', title.id);
  node.append(heading, ...rows);

  return node;
}

function providerOption(row: ProviderRow): HTMLElement {
  const link = optionLink('row', row.href);
  const main = element('span', 'main');
  main.append(element('span', 'name', row.name));

  if (row.reasons.length > 0) {
    const reasons = element('span', 'reasons');
    reasons.append(...row.reasons.map(reason));
    main.append(reasons);
  }

  link.append(badge(row), main);

  if (row.section !== null) {
    const section = element('span', 'section', row.section);
    section.append(arrow());
    link.append(section);
  }

  return link;
}

function reason(text: string): HTMLElement {
  const node = element('span', 'reason');
  const tick = element('span', 'tick', '✓');

  tick.setAttribute('aria-hidden', 'true');
  node.append(tick, text);

  return node;
}

function sectionGrid(sections: readonly SectionRow[]): HTMLElement {
  const grid = element('div', 'sections');

  grid.setAttribute('role', 'presentation');
  grid.append(
    ...sections.map((section) => {
      const link = optionLink('row section-row', section.href);
      link.append(disc(section), element('span', 'name', section.label), arrow());

      return link;
    }),
  );

  return grid;
}

function moreOption(text: string): HTMLElement {
  const button = element('button', 'more', text);

  button.type = 'button';
  button.dataset['searchMore'] = '';

  return asOption(button);
}

function termOption(term: GlossaryResult): HTMLElement {
  const link = optionLink('row', term.href);
  const main = element('span', 'main');

  main.append(element('span', 'name', term.name), element('span', 'definition', term.definition));
  link.append(disc(term), main);

  return link;
}

function optionLink(className: string, href: string): HTMLAnchorElement {
  const link = element('a', className);
  link.href = href;

  return asOption(link);
}

function asOption<T extends HTMLElement>(node: T): T {
  node.setAttribute('role', 'option');
  node.setAttribute('aria-selected', 'false');
  node.tabIndex = -1;

  return node;
}
