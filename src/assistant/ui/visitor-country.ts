/** Answered by Cloudflare on the site's own address, from the connection: no permission asked, nothing kept. */
const TRACE_URL = '/cdn-cgi/trace';

let found: string | null = null;

/** The visitor's country code, `TG`, or `null` while unknown. */
export function visitorCountry(): string | null {
  return found;
}

/** Looks the country up. A failure leaves it unknown: the choices keep their usual order. */
export async function detectVisitorCountry(): Promise<void> {
  try {
    const response = await fetch(TRACE_URL);
    if (!response.ok) return;

    found = /^loc=([A-Z]{2})$/mu.exec(await response.text())?.[1] ?? null;
  } catch {
    found = null;
  }
}
