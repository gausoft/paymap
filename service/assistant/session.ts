import { SESSION_LIFE_MS } from './constants';

/**
 * An anonymous session: a random id and its end, signed so that only this service can write one.
 * It names nobody; it only lets one visitor be counted without proving again to be a person.
 */
export async function openSession(key: string, now: Date): Promise<string> {
  const body = `${crypto.randomUUID()}.${now.getTime() + SESSION_LIFE_MS}`;

  return `${body}.${await signature(body, key)}`;
}

/** The id of a session this service wrote and that has not ended, or `null`. */
export async function sessionId(token: string, key: string, now: Date): Promise<string | null> {
  const [id, end, signed, ...rest] = token.split('.');
  if (id === undefined || end === undefined || signed === undefined || rest.length > 0) return null;
  if (!(Number(end) > now.getTime())) return null;

  return (await signature(`${id}.${end}`, key)) === signed ? id : null;
}

async function signature(body: string, key: string): Promise<string> {
  const encoder = new TextEncoder();
  const secret = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', secret, encoder.encode(`session:${body}`));

  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
