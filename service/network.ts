const MAPPED_IPV4 = /^0:0:0:0:0:ffff:([0-9a-f]+):([0-9a-f]+)$/;

/** What identifies a sender: an IPv4 address, or the /64 network that a single IPv6 subscriber owns. */
export function network(address: string): string {
  if (!address.includes(':')) return address;

  const full = expand(address);
  const mapped = MAPPED_IPV4.exec(full);
  if (mapped !== null) return [mapped[1], mapped[2]].flatMap(toBytes).join('.');

  return `${full.split(':').slice(0, 4).join(':')}::/64`;
}

/** The eight groups of an IPv6 address, or the text itself when it is not one. */
function expand(address: string): string {
  if (!URL.canParse(`http://[${address}]`)) return address;

  const [head = '', tail] = new URL(`http://[${address}]`).hostname.slice(1, -1).split('::');
  const left = head === '' ? [] : head.split(':');
  const right = tail === undefined || tail === '' ? [] : tail.split(':');
  const zeros = Array<string>(8 - left.length - right.length).fill('0');

  return [...left, ...zeros, ...right].join(':');
}

function toBytes(group: string | undefined): number[] {
  const value = Number.parseInt(group ?? '', 16);

  return [value >> 8, value & 255];
}
