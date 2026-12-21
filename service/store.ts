import { ATTEMPT_LIFE_MS, ATTEMPT_WINDOW_MS, EMAIL_LIFE_MS, MAX_ATTEMPTS, UNDECIDED_EMAIL_LIFE_MS } from './constants';
import { before } from './moments';
import type { Contribution, Database } from './types';

/** The private database. Times are ISO texts in UTC, so that they compare as texts. */
export class Store {
  constructor(private readonly db: Database) {}

  async has(id: string): Promise<boolean> {
    return (await this.db.prepare('SELECT 1 AS found FROM contributions WHERE id = ?').bind(id).first()) !== null;
  }

  /** Keeps a contribution. Sent twice, it is kept once. */
  async add({ id, kind, locale, answers, email }: Contribution, now: Date): Promise<void> {
    await this.db
      .prepare('INSERT INTO contributions (id, kind, locale, answers, email, received_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING')
      .bind(id, kind, locale, JSON.stringify(answers), email, now.toISOString())
      .run();
  }

  /** Counts this attempt, unless the sender has made too many. A refused attempt is not counted. */
  async allowAttempt(sender: string, now: Date): Promise<boolean> {
    // One statement, so that requests sent together cannot all pass on the same count.
    const counted = await this.db
      .prepare('INSERT INTO attempts (sender, made_at) SELECT ?, ? WHERE (SELECT COUNT(*) FROM attempts WHERE sender = ? AND made_at > ?) < ? RETURNING 1 AS counted')
      .bind(sender, now.toISOString(), sender, before(now, ATTEMPT_WINDOW_MS), MAX_ATTEMPTS)
      .first();

    return counted !== null;
  }

  /** Erases what has been kept long enough: the e-mail, and the proof of use with it, as received and as corrected. */
  async erase(now: Date): Promise<void> {
    await this.db
      .prepare(
        `UPDATE contributions SET email = NULL, answers = json_remove(answers, '$.proof'), edited = json_remove(edited, '$.proof')
         WHERE (email IS NOT NULL OR json_type(answers, '$.proof') IS NOT NULL OR json_type(edited, '$.proof') IS NOT NULL) AND (decided_at <= ? OR received_at <= ?)`,
      )
      .bind(before(now, EMAIL_LIFE_MS), before(now, UNDECIDED_EMAIL_LIFE_MS))
      .run();
    await this.db.prepare('DELETE FROM attempts WHERE made_at <= ?').bind(before(now, ATTEMPT_LIFE_MS)).run();
  }
}
