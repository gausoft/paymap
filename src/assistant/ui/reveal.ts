import { thinkingHtml } from './render-ask';

/** How long each line of work stays on screen, and the spread around it so no two feel alike. */
const LINE_MS = 700;
const LINE_JITTER_MS = 250;

/** A pause with no line, for a short step such as noting an answer. */
const SILENT_MS = 450;

/** Writing speed, and the longest a message may take to write. */
const WORD_MS = 24;
const WRITE_MAX_MS = 1100;

/** Gap between two blocks of an answer appearing, and the most they may take together. */
const RISE_MS = 80;
const RISE_MAX_MS = 1400;
const RISE_END_MS = 350;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * Paces the assistant like someone at work: the mark pulses beside a line saying what it is
 * doing, then the message writes itself and its blocks come in one after another. The answer is
 * ready at once; only its showing is paced. With reduced motion everything shows at once.
 */
export class Reveal {
  /** Set while a kept conversation is rebuilt: it shows at once, as it was already read. */
  instant = false;

  constructor(
    private readonly thread: HTMLElement,
    private readonly scroller: HTMLElement,
  ) {}

  /** Brings an element to the top of the conversation. Only the conversation scrolls, never the page. */
  follow(element: HTMLElement): void {
    this.scroller.scrollTo({ top: element.offsetTop - 16, behavior: matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth' });
  }

  /** A message of the assistant: the work it says it does, then the message coming in. */
  async post(html: string, lines: readonly string[]): Promise<HTMLElement> {
    await this.think(lines);
    this.thread.insertAdjacentHTML('beforeend', html);

    const bubble = this.thread.lastElementChild as HTMLElement;

    this.follow(bubble);
    await this.show(bubble);

    return bubble;
  }

  /** Shows each line of work in turn, then clears them. */
  async think(lines: readonly string[]): Promise<void> {
    if (this.instant || still()) return;

    this.thread.insertAdjacentHTML('beforeend', thinkingHtml());

    const row = this.thread.lastElementChild as HTMLElement;
    const doing = row.querySelector<HTMLElement>('[data-doing]');

    try {
      this.follow(row);
      if (lines.length === 0) await wait(SILENT_MS);

      for (const line of lines) {
        if (doing !== null) doing.replaceChildren(Object.assign(document.createElement('span'), { textContent: line }));
        await wait(LINE_MS + Math.round((Math.random() - 0.5) * LINE_JITTER_MS));
      }
    } finally {
      row.remove();
    }
  }

  /** Writes the bubble's text word by word, then brings its blocks in. Its controls wait until then. */
  async show(bubble: HTMLElement): Promise<void> {
    if (this.instant || still()) return;

    const texts = textNodes(bubble.querySelectorAll(':scope > .bub > p'));
    const blocks = [...bubble.querySelectorAll<HTMLElement>(':scope > .bub > :not(p):not(.blk), :scope > .bub > .blk > *, :scope > .after')];
    const full = texts.map((node) => node.textContent ?? '');
    const words = full.map((text) => text.match(/\S+\s*|\s+/gu) ?? []);

    bubble.inert = true;
    texts.forEach((node) => (node.textContent = ''));
    blocks.forEach((block) => block.classList.add('rise'));

    try {
      await write(texts, words);
      await rise(blocks);
    } finally {
      // Whatever happened, the message ends whole and usable.
      texts.forEach((node, index) => (node.textContent = full[index] ?? ''));
      blocks.forEach((block) => block.classList.remove('rise', 'up'));
      bubble.inert = false;
    }
  }
}

/** No pacing with reduced motion, nor in a hidden tab, where timers slow to a crawl. */
function still(): boolean {
  return matchMedia(REDUCED_MOTION).matches || document.hidden;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function textNodes(roots: NodeListOf<Element>): Text[] {
  return [...roots].flatMap((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];

    while (walker.nextNode()) nodes.push(walker.currentNode as Text);

    return nodes;
  });
}

/** Puts the words back, a few at a time when the text is long so it never drags. */
async function write(texts: readonly Text[], words: readonly string[][]): Promise<void> {
  const total = words.reduce((sum, list) => sum + list.length, 0);
  const step = Math.max(1, Math.ceil((total * WORD_MS) / WRITE_MAX_MS));

  for (const [index, node] of texts.entries()) {
    const list = words[index] ?? [];

    for (let shown = 0; shown < list.length; shown += step) {
      node.textContent = list.slice(0, shown + step).join('');
      await wait(WORD_MS * step);
    }
  }
}

async function rise(blocks: readonly HTMLElement[]): Promise<void> {
  const gap = blocks.length === 0 ? 0 : Math.min(RISE_MS, RISE_MAX_MS / blocks.length);

  for (const block of blocks) {
    block.classList.add('up');
    await wait(gap);
  }

  // Let the last block finish moving before its class goes.
  await wait(RISE_END_MS);
}
