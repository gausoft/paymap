import { z } from 'zod';

import type { ReviewEnvironment } from '../types';

const ALGORITHM = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };

const header = z.object({ alg: z.literal('RS256'), kid: z.string() });

const claims = z.object({ iss: z.string(), aud: z.array(z.string()), exp: z.number(), nbf: z.number().optional(), email: z.string(), type: z.literal('app') });

const keySet = z.object({ keys: z.array(z.looseObject({ kid: z.string(), kty: z.literal('RSA'), n: z.string(), e: z.string() })) });

type AccessSettings = Pick<ReviewEnvironment, 'ACCESS_TEAM' | 'ACCESS_AUD' | 'REVIEWER'>;

/** Whether Access signed this request for the maintainer. Checked here too, in case a request ever goes around Access. */
export async function admits(request: Request, env: AccessSettings, now: Date): Promise<boolean> {
  try {
    const token = request.headers.get('Cf-Access-Jwt-Assertion') ?? '';
    const [head = '', body = '', signature = '', ...rest] = token.split('.');
    if (signature === '' || rest.length > 0 || env.ACCESS_AUD === '' || env.REVIEWER === '') return false;

    const { kid } = header.parse(decode(head));
    const response = await fetch(`${env.ACCESS_TEAM}/cdn-cgi/access/certs`, { signal: AbortSignal.timeout(8000) });
    const jwk = keySet.parse(await response.json()).keys.find((key) => key.kid === kid);
    if (jwk === undefined) return false;

    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, ALGORITHM, false, ['verify']);
    if (!(await crypto.subtle.verify(ALGORITHM, key, bytes(signature), new TextEncoder().encode(`${head}.${body}`)))) return false;

    const { iss, aud, exp, nbf, email } = claims.parse(decode(body));
    const seconds = now.getTime() / 1000;

    return iss === env.ACCESS_TEAM && aud.includes(env.ACCESS_AUD) && exp > seconds && (nbf ?? 0) <= seconds && email.toLowerCase() === env.REVIEWER.toLowerCase();
  } catch {
    return false;
  }
}

function decode(part: string): unknown {
  return JSON.parse(new TextDecoder().decode(bytes(part)));
}

function bytes(part: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (character) => character.charCodeAt(0));
}
