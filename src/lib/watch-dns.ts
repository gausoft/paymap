import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

/** Whether every address a host name resolves to is public. An unresolvable name is not. */
export async function resolvesToPublicAddress(hostname: string): Promise<boolean> {
  try {
    const addresses = await lookup(hostname, { all: true });

    return addresses.length > 0 && addresses.every(({ address }) => isPublicAddress(address));
  } catch {
    return false;
  }
}

/** Loopback, private, link-local, carrier-grade NAT and cloud metadata ranges are not public. */
export function isPublicAddress(address: string): boolean {
  const version = isIP(address);

  if (version === 4) return isPublicV4(address);
  if (version === 6) return isPublicV6(address.toLowerCase());

  return false;
}

function isPublicV4(address: string): boolean {
  const [a = 0, b = 0] = address.split('.').map(Number);

  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;

  return !(a === 192 && b === 0) && !(a === 198 && (b === 18 || b === 19));
}

/** Only global unicast (2000::/3) is public; 6to4 and Teredo tunnels, which can embed any IPv4, are refused. */
function isPublicV6(address: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(address);

  if (mapped?.[1] !== undefined) return isPublicV4(mapped[1]);
  if (!/^[23]/.test(address)) return false;

  return !address.startsWith('2002:') && !address.startsWith('2001:0:') && !address.startsWith('2001::');
}
