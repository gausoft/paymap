const OWN_AGENT = 'paymapsourcewatch';

/** Same ceiling as the major crawlers: the rest of an oversized file is ignored. */
const MAX_ROBOTS_CHARS = 500_000;

/** Whether `robots.txt` content lets us read `path`. The most specific matching rule wins; on a tie, allow wins. */
export function isAllowedByRobots(robots: string, path: string): boolean {
  const rules = rulesFor(robots.slice(0, MAX_ROBOTS_CHARS));
  let best: { allow: boolean; length: number } | undefined;

  for (const rule of rules) {
    if (rule.pattern === '' || !matches(rule.pattern, path)) continue;

    const better =
      best === undefined || rule.pattern.length > best.length || (rule.pattern.length === best.length && rule.allow);

    if (better) best = { allow: rule.allow, length: rule.pattern.length };
  }

  return best?.allow ?? true;
}

interface RobotsRule {
  allow: boolean;
  pattern: string;
}

/** `*` matches any run of characters, a trailing `$` anchors the end. Linear: no regular expression is built from the file. */
function matches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith('$');
  const pieces = (anchored ? pattern.slice(0, -1) : pattern).split('*');
  const first = pieces[0] ?? '';

  if (!path.startsWith(first)) return false;

  let position = first.length;

  for (const piece of pieces.slice(1, -1)) {
    const found = path.indexOf(piece, position);

    if (found === -1) return false;

    position = found + piece.length;
  }

  if (pieces.length === 1) return !anchored || path === first;

  const last = pieces[pieces.length - 1] ?? '';

  if (anchored) return path.length - position >= last.length && path.endsWith(last);

  return path.indexOf(last, position) !== -1;
}

/** Rules of the group naming us, or of the `*` group when none does. */
function rulesFor(robots: string): RobotsRule[] {
  const groups = parseGroups(robots);
  const own = groups.filter((group) => group.agents.includes(OWN_AGENT));
  const chosen = own.length > 0 ? own : groups.filter((group) => group.agents.includes('*'));

  return chosen.flatMap((group) => group.rules);
}

interface RobotsGroup {
  agents: string[];
  rules: RobotsRule[];
}

function parseGroups(robots: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let current: RobotsGroup | undefined;
  let lastWasAgent = false;

  for (const raw of robots.split('\n')) {
    const line = (raw.split('#')[0] ?? '').trim();
    const separator = line.indexOf(':');

    if (separator === -1) continue;

    const field = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (field === 'user-agent') {
      if (current === undefined || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }

      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }

    lastWasAgent = false;

    if (current !== undefined && (field === 'allow' || field === 'disallow')) {
      current.rules.push({ allow: field === 'allow', pattern: value });
    }
  }

  return groups;
}
