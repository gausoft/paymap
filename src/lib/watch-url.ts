const INTERNAL_SUFFIXES = ['.local', '.internal', '.localhost', '.lan', '.home'];

/** https only, a named host (no IP literal), and nothing that names the machine or its network. */
export function isPublicHttpsUrl(url: URL): boolean {
  if (url.protocol !== 'https:') return false;

  const host = url.hostname.toLowerCase().replace(/\.+$/, '');

  if (host === 'localhost' || host.startsWith('[') || /^\d+(\.\d+){0,3}$/.test(host)) return false;
  if (!host.includes('.')) return false;

  return !INTERNAL_SUFFIXES.some((suffix) => host.endsWith(suffix));
}
