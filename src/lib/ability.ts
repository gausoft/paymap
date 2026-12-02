/** What a sheet as a whole can state about collecting or sending. */
export type Ability = 'yes' | 'no' | 'unknown';

/**
 * Summarises one answer per coverage entry: yes as soon as one entry says so, no only when
 * every entry says no, unknown otherwise.
 */
export function overallAbility(answers: readonly (boolean | undefined)[]): Ability {
  if (answers.includes(true)) return 'yes';

  return answers.length > 0 && answers.every((answer) => answer === false) ? 'no' : 'unknown';
}
