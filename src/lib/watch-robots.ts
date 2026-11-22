/** Whether `robots.txt` content lets a generic crawler read `path`. Longest matching rule wins. */
export function isAllowedByRobots(robots: string, path: string): boolean {
  const rules = rulesForAnyBot(robots);
  let best: { allow: boolean; length: number } | undefined;

  for (const rule of rules) {
    if (rule.pattern === '' || !path.startsWith(rule.pattern)) continue;
    if (best === undefined || rule.pattern.length >= best.length) {
      best = { allow: rule.allow, length: rule.pattern.length };
    }
  }

  return best?.allow ?? true;
}

interface RobotsRule {
  allow: boolean;
  pattern: string;
}

/** Rules of the `User-agent: *` groups. */
function rulesForAnyBot(robots: string): RobotsRule[] {
  const rules: RobotsRule[] = [];
  let applies = false;
  let lastWasAgent = false;

  for (const raw of robots.split('\n')) {
    const line = (raw.split('#')[0] ?? '').trim();
    const separator = line.indexOf(':');

    if (separator === -1) continue;

    const field = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (field === 'user-agent') {
      applies = lastWasAgent ? applies || value === '*' : value === '*';
      lastWasAgent = true;
      continue;
    }

    lastWasAgent = false;

    if (applies && (field === 'allow' || field === 'disallow')) {
      rules.push({ allow: field === 'allow', pattern: value });
    }
  }

  return rules;
}
