/** The full address of what a visitor typed, `paymap.africa` becoming `https://paymap.africa`, or `null` when it is not a web address. */
export function webAddress(typed: string): string | null {
  const text = typed.trim();
  if (text === '' || /\s/.test(text)) return null;

  const full = /^[a-z][a-z0-9+.-]*:/i.test(text) && !/^[^/]+\.[^/]+:\d/.test(text) ? text : `https://${text}`;
  if (!URL.canParse(full)) return null;

  const url = new URL(full);
  const web = url.protocol === 'https:' || url.protocol === 'http:';
  const named = /\.[a-z][a-z0-9-]*[a-z0-9]$/i.test(url.hostname);

  return web && named && url.username === '' && url.password === '' ? url.href : null;
}
