const OWN_AGENT = 'paymapsourcewatch';

/** Whether `robots.txt` content lets us read `path`. The most specific matching rule wins; on a tie, allow wins. */
export function isAllowedByRobots(robots: string, path: string): boolean {
  const rules = rulesFor(robots);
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

/** `*` matches any run of characters, a trailing `$` anchors the end. */
function matches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith('$');
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const source = body.split('*').map(escapeRegExp).join('.*');

  return new RegExp(`^${source}${anchored ? '$' : ''}`).test(path);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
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
