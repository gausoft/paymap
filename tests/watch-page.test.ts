import { describe, expect, it, vi } from 'vitest';

import { createFactExtractor, EXTRACTOR_VERSION } from '../src/lib/watch-facts';
import { inspectPage } from '../src/lib/watch-page';
import type { InspectContext } from '../src/lib/watch-page-types';
import type { PageReading, PageSnapshot, WatchedPage } from '../src/lib/watch-types';

const page: WatchedPage = { url: 'https://example.com/pricing', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const extract = createFactExtractor({ currencies: ['XOF'], countries: [], methods: [] });
const previous: PageSnapshot = { hash: 'old', extractor: EXTRACTOR_VERSION, facts: ['3.5 %'], checked_at: '2026-11-22', changed_at: '2026-11-22' };

const reading = (rate: string): PageReading => ({ ok: true, text: `Our fee is ${rate} per card payment.` });

/** A page that answers with each reading in turn. */
function sequence(...readings: PageReading[]): { read: () => Promise<PageReading>; calls: () => number } {
  const read = vi.fn(async () => readings[Math.min(read.mock.calls.length - 1, readings.length - 1)] as PageReading);

  return { read, calls: () => read.mock.calls.length };
}

function context(read: InspectContext['read'], overrides: Partial<InspectContext> = {}): InspectContext {
  return { page, previous, extract, today: '2026-12-07', read, pause: async () => undefined, budget: { remaining: 30 }, ...overrides };
}

describe('inspectPage', () => {
  it('reports a change only when the second reading agrees', async () => {
    const source = sequence(reading('2.9 %'), reading('2.9 %'));
    const pause = vi.fn(async () => undefined);
    const finding = await inspectPage(context(source.read, { pause }));

    expect(finding.verdict).toBe('changed');
    expect(finding.diff).toEqual({ added: ['2.9 %'], removed: ['3.5 %'] });
    expect(source.calls()).toBe(2);
    expect(pause).toHaveBeenCalledOnce();
  });

  it('does not report a change the second reading contradicts', async () => {
    const finding = await inspectPage(context(sequence(reading('2.9 %'), reading('4 %')).read));

    expect(finding).toMatchObject({ verdict: 'unchanged', unconfirmed: true });
    expect(finding.reading).toBeUndefined();
  });

  it('treats a second reading back on the old facts as unchanged', async () => {
    const finding = await inspectPage(context(sequence(reading('2.9 %'), reading('3.5 %')).read));

    expect(finding).toMatchObject({ verdict: 'unchanged' });
  });

  it('does not report a change when the second reading cannot be made', async () => {
    const failed: PageReading = { ok: false, kind: 'blocked', reason: 'HTTP 429' };
    const finding = await inspectPage(context(sequence(reading('2.9 %'), failed).read));

    expect(finding).toMatchObject({ verdict: 'unchanged', unconfirmed: true });
  });

  it('reads once, without pause, when nothing changed', async () => {
    const source = sequence(reading('3.5 %'));
    const pause = vi.fn(async () => undefined);
    const finding = await inspectPage(context(source.read, { pause }));

    expect(finding.verdict).toBe('unchanged');
    expect(source.calls()).toBe(1);
    expect(pause).not.toHaveBeenCalled();
  });

  it('does not re-read a page that is re-baselined', async () => {
    const source = sequence(reading('2.9 %'));
    const finding = await inspectPage(context(source.read, { previous: { ...previous, extractor: EXTRACTOR_VERSION - 1 } }));

    expect(finding.verdict).toBe('baseline');
    expect(source.calls()).toBe(1);
  });
});

describe('confirmation budget', () => {
  it('leaves a change for the next run, unreported and unrecorded, once the budget is spent', async () => {
    const source = sequence(reading('2.9 %'), reading('2.9 %'));
    const budget = { remaining: 1 };
    const first = await inspectPage(context(source.read, { budget }));
    const second = await inspectPage(context(source.read, { budget }));

    expect(first.verdict).toBe('changed');
    expect(budget.remaining).toBe(0);
    expect(second).toMatchObject({ verdict: 'unchanged', unconfirmed: true, deferred: true });
    expect(second.reading).toBeUndefined();
  });

  it('spends nothing on a page that did not change', async () => {
    const budget = { remaining: 1 };

    await inspectPage(context(sequence(reading('3.5 %')).read, { budget }));

    expect(budget.remaining).toBe(1);
  });
});
