import { before } from '../moments';
import type { Database } from '../types';
import { DAY_MS, HOUR_MS, MAX_PER_ADDRESS, MAX_PER_ADDRESS_DAY, MAX_PER_DAY, MAX_PER_SESSION } from './constants';
import type { Caller } from './types';

/** Counts the readings. No message is ever written: only who was counted, and when. */
export class Store {
  constructor(private readonly db: Database) {}

  /** Counts this reading, unless the session, the address or the day has had too many. */
  async allow({ session, address }: Caller, now: Date): Promise<boolean> {
    const hour = before(now, HOUR_MS);

    // One statement, so that requests sent together cannot all pass on the same count.
    const counted = await this.db
      .prepare(
        `INSERT INTO readings (session, address, made_at) SELECT ?, ?, ?
         WHERE (SELECT COUNT(*) FROM readings WHERE session = ? AND made_at > ?) < ?
           AND (SELECT COUNT(*) FROM readings WHERE address = ? AND made_at > ?) < ?
           AND (SELECT COUNT(*) FROM readings WHERE address = ? AND made_at > ?) < ?
           AND (SELECT COUNT(*) FROM readings WHERE made_at > ?) < ?
         RETURNING 1 AS counted`,
      )
      .bind(session, address, now.toISOString(), session, hour, MAX_PER_SESSION, address, hour, MAX_PER_ADDRESS, address, before(now, DAY_MS), MAX_PER_ADDRESS_DAY, before(now, DAY_MS), MAX_PER_DAY)
      .first();

    return counted !== null;
  }

  async erase(now: Date): Promise<void> {
    await this.db.prepare('DELETE FROM readings WHERE made_at <= ?').bind(before(now, DAY_MS)).run();
  }
}
