import type { GlossaryFile, Report } from './dataset-types';
import { sectionAnchor } from './glossary-anchor';

/** Section files named after their id, and no anchor or position used twice across the whole glossary. */
export function checkGlossary(files: readonly GlossaryFile[], reportIn: (file: string) => Report): void {
  const anchors = new Set<string>();
  const orders = new Set<number>();

  for (const { file, group } of files) {
    const report = reportIn(file);

    if (!file.endsWith(`/${group.id}.json`)) report('id', `Section id "${group.id}" must match the file name`);
    if (orders.has(group.order)) report('order', `Position ${group.order} is already taken`);

    orders.add(group.order);
    claimAnchor(anchors, sectionAnchor(group.id), () => report('id', `Duplicate anchor "${sectionAnchor(group.id)}"`));

    group.terms.forEach((term, i) => claimAnchor(anchors, term.id, () => report(`terms.${i}.id`, `Duplicate anchor "${term.id}"`)));
  }
}

function claimAnchor(anchors: Set<string>, anchor: string, onDuplicate: () => void): void {
  if (anchors.has(anchor)) onDuplicate();

  anchors.add(anchor);
}
