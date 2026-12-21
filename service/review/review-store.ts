import { z } from 'zod';

import type { Answers } from '../../src/contribute/types';
import { before } from '../moments';
import type { Database } from '../types';
import { CLAIM_LIFE_MS, LIST_SIZE, REASONS, STATUSES } from './constants';
import type { Entry, Reason, Status } from './types';

const answers = z.string().transform((text) => z.record(z.string(), z.array(z.string())).parse(JSON.parse(text)));

const row = z.object({
  id: z.string(),
  kind: z.enum(['report', 'suggest', 'experience']),
  locale: z.enum(['en', 'fr']),
  answers,
  edited: answers.nullable(),
  email: z.string().nullable(),
  status: z.enum(STATUSES),
  reason: z.enum(REASONS).nullable(),
  issue: z.number().nullable(),
  received_at: z.string(),
  decided_at: z.string().nullable(),
  published_at: z.string().nullable(),
});

/** What the maintainer reads and decides. Every change names the status it starts from. */
export class ReviewStore {
  constructor(private readonly db: Database) {}

  async list(status: Status): Promise<Entry[]> {
    const order = status === 'pending' ? 'received_at ASC' : 'decided_at DESC';
    const { results } = await this.db.prepare(`SELECT * FROM contributions WHERE status = ? ORDER BY ${order} LIMIT ?`).bind(status, LIST_SIZE).all();

    return results.map(toEntry);
  }

  async counts(): Promise<Readonly<Record<Status, number>>> {
    const { results } = await this.db.prepare('SELECT status, COUNT(*) AS total FROM contributions GROUP BY status').all();
    const of = (status: Status): number => Number(results.find((line) => line['status'] === status)?.['total'] ?? 0);

    return { pending: of('pending'), checking: of('checking'), published: of('published'), refused: of('refused') };
  }

  async find(id: string): Promise<Entry | null> {
    const found = await this.db.prepare('SELECT * FROM contributions WHERE id = ?').bind(id).first();

    return found === null ? null : toEntry(found);
  }

  /** Keeps the maintainer's version. `null` goes back to what was received. */
  async edit(id: string, edited: Answers | null, now: Date): Promise<boolean> {
    return this.changed("UPDATE contributions SET edited = ? WHERE id = ? AND status = 'pending' AND (claimed_at IS NULL OR claimed_at <= ?) RETURNING id", edited === null ? null : JSON.stringify(edited), id, before(now, CLAIM_LIFE_MS));
  }

  /** Keeps the maintainer's version and reserves the contribution while its issue is created. */
  async claim(id: string, edited: Answers | null, now: Date): Promise<boolean> {
    return this.changed("UPDATE contributions SET edited = ?, claimed_at = ? WHERE id = ? AND status = 'pending' AND (claimed_at IS NULL OR claimed_at <= ?) RETURNING id", edited === null ? null : JSON.stringify(edited), now.toISOString(), id, before(now, CLAIM_LIFE_MS));
  }

  async release(id: string): Promise<void> {
    await this.changed("UPDATE contributions SET claimed_at = NULL WHERE id = ? AND status = 'pending' RETURNING id", id);
  }

  async toChecking(id: string, issue: number, now: Date): Promise<boolean> {
    return this.changed("UPDATE contributions SET status = 'checking', issue = ?, decided_at = ?, claimed_at = NULL WHERE id = ? AND status = 'pending' RETURNING id", issue, now.toISOString(), id);
  }

  async refuse(id: string, reason: Reason, now: Date): Promise<boolean> {
    return this.changed("UPDATE contributions SET status = 'refused', reason = ?, decided_at = ? WHERE id = ? AND status = 'pending' AND (claimed_at IS NULL OR claimed_at <= ?) RETURNING id", reason, now.toISOString(), id, before(now, CLAIM_LIFE_MS));
  }

  async publish(id: string, now: Date): Promise<boolean> {
    return this.changed("UPDATE contributions SET status = 'published', published_at = ? WHERE id = ? AND status = 'checking' RETURNING id", now.toISOString(), id);
  }

  private async changed(query: string, ...values: (string | number | null)[]): Promise<boolean> {
    return (await this.db.prepare(query).bind(...values).first()) !== null;
  }
}

function toEntry(found: unknown): Entry {
  const line = row.parse(found);

  return {
    id: line.id,
    kind: line.kind,
    locale: line.locale,
    received: line.answers,
    answers: line.edited ?? line.answers,
    edited: line.edited !== null,
    email: line.email,
    status: line.status,
    reason: line.reason,
    issue: line.issue,
    receivedAt: line.received_at,
    decidedAt: line.decided_at,
    publishedAt: line.published_at,
  };
}
