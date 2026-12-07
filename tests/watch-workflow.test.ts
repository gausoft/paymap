import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const workflow = readFileSync('.github/workflows/source-watch.yml', 'utf8');

describe('source-watch workflow', () => {
  it('keeps the previous hashes next to the new ones, and guards a commit of exactly two files', () => {
    expect(workflow).toContain('cp data/watch/snapshots.json data/watch/previous.json');
    expect(workflow).toContain('git add snapshots.json previous.json');
    expect(workflow).toContain('-eq 2 ]');
    expect(workflow).not.toContain('-eq 1 ]');
  });

  it('tells the maintainer how to see the difference locally, without saving', () => {
    const alert = workflow.slice(workflow.indexOf('Say what is wrong'));

    expect(alert).toContain('git show FETCH_HEAD:previous.json > data/watch/snapshots.json');
    expect(alert).toContain('npm run watch:sources -- --no-save');
  });

  it('still parses line 3 of the report, and never prints a page address', () => {
    expect(workflow).toContain(`sed -n '3p' "$REPORT"`);
    expect(workflow).toContain('unreadable * 100');

    const echoes = workflow.split('\n').filter((line) => line.includes('echo'));

    expect(echoes.some((line) => /https?:\/\//.test(line))).toBe(false);
  });
});
