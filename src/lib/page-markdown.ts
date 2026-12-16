import { NodeHtmlMarkdown } from 'node-html-markdown';
import { parse, type HTMLElement } from 'node-html-parser';

/** Decorations, controls and duplicates: nothing a reader of the text would miss. */
const NOISE = ['script', 'style', 'svg', 'template', 'form', 'input', '[aria-hidden="true"]', '[hidden]', '.toc', '.crumbs', '.breadcrumb', '.identity-actions', '.short', 'a[target="_blank"] .visually-hidden'];

/** Entries stacked on screen that would otherwise run together on one line. */
const STACKED = '.row, .source-group > a';

/** Elements that sit side by side on screen thanks to layout alone, and need a space as text. */
const SPACED = 'span, small, strong, i, a';

/**
 * Markdown copy of a built page, written from what the page itself says so the two never differ.
 * Only the main content is kept; links become absolute.
 */
export function pageMarkdown(html: string, pageUrl: string): string {
  const root = parse(html);
  const main = root.querySelector('main');

  if (main === null) {
    throw new Error(`page-markdown: no <main> in ${pageUrl}`);
  }

  nameFlags(main);
  keepHints(main);
  strip(main);
  flattenFees(main);
  namePanels(main);
  separate(main);
  absoluteLinks(main, pageUrl);
  stack(main);

  const body = tidy(NodeHtmlMarkdown.translate(main.innerHTML));

  return `${body}\n\nSource: ${pageUrl}\n`;
}

/** A category bubble also says how this provider works: that sentence stays, the definition is in the glossary. */
function keepHints(main: HTMLElement): void {
  for (const hint of main.querySelectorAll('.family-hint')) {
    const why = hint.querySelector('.hint-why');

    if (why === null) {
      continue;
    }

    why.querySelector('strong')?.insertAdjacentHTML('beforeend', ': ');
    hint.insertAdjacentHTML('afterend', `<p>${why.innerHTML}</p>`);
  }
}

/** A flag only names its country to screen readers: the text copy writes the name. */
function nameFlags(main: HTMLElement): void {
  for (const flag of main.querySelectorAll('[role="img"][aria-label]')) {
    const next = flag.nextElementSibling;
    const separator = next?.getAttribute('role') === 'img' ? ', ' : ' ';

    flag.replaceWith(`${escape(flag.getAttribute('aria-label') ?? '')}${separator}`);
  }
}

function strip(main: HTMLElement): void {
  for (const element of main.querySelectorAll(NOISE.join(', '))) {
    element.remove();
  }

  for (const image of main.querySelectorAll('img')) {
    const alt = image.getAttribute('alt') ?? '';

    image.replaceWith(alt === '' ? '' : `${alt} `);
  }
}

/** A rate stays on the line of its methods, followed by its limits and conditions. */
function flattenFees(main: HTMLElement): void {
  for (const line of main.querySelectorAll('.fee-line')) {
    const methods = line.querySelectorAll('.method-chip').map((chip) => chip.innerHTML.replace(/<[^>]*>/g, '').trim());
    const limits = line.querySelector('.fee-price small');
    const limitsText = limits === null ? '' : ` (${limits.innerHTML.trim()})`;

    limits?.remove();

    const rate = line.querySelector('.fee-price')?.innerHTML.trim() ?? '';
    const note = line.querySelector('.fee-what p')?.innerHTML.trim() ?? '';
    const label = methods.length === 0 ? '' : `${methods.join(', ')}: `;

    line.set_content(`${label}${rate}${limitsText}${note === '' ? '' : `. ${note}`}`);
  }
}

/** A panel shown on a choice, such as a payment method, gets that choice as its heading. */
function namePanels(main: HTMLElement): void {
  for (const panel of main.querySelectorAll('[data-heading]')) {
    panel.insertAdjacentHTML('afterbegin', `<h3>${escape(panel.getAttribute('data-heading') ?? '')}</h3>`);
  }

  for (const choices of main.querySelectorAll('[role="radiogroup"]')) {
    choices.remove();
  }
}

function separate(main: HTMLElement): void {
  for (const chip of main.querySelectorAll('.method-chip + .method-chip')) {
    chip.insertAdjacentHTML('beforebegin', ', ');
  }

  for (const family of main.querySelectorAll('.coverage-family > i')) {
    family.insertAdjacentHTML('beforeend', ':');
  }

  for (const element of main.querySelectorAll(SPACED)) {
    if (element.tagName === 'A' || element.text.startsWith('(')) {
      element.insertAdjacentHTML('beforebegin', ' ');
    }

    element.insertAdjacentHTML('afterend', ' ');
  }
}

function absoluteLinks(main: HTMLElement, pageUrl: string): void {
  for (const link of main.querySelectorAll('a[href]')) {
    link.setAttribute('href', new URL(link.getAttribute('href') ?? '', pageUrl).href);
    link.removeAttribute('title');
  }
}

function stack(main: HTMLElement): void {
  for (const entry of main.querySelectorAll(STACKED)) {
    entry.replaceWith(`<div>${entry.outerHTML}</div>`);
  }
}

function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Removes the spacing artefacts of the conversion and keeps link addresses as the page writes them. */
function tidy(markdown: string): string {
  const singleSpaces = markdown.replace(/(?<=\S)[ \t]{2,}/g, ' ');
  const commas = singleSpaces.replace(/ +,(?= |$)/gm, ',');
  const lines = commas.replace(/^ (?=\S)|[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
  const addresses = lines.replace(/\]\([^)\s]+\)/g, (target) => target.replace(/%5F/g, '_'));

  return addresses.trim();
}
