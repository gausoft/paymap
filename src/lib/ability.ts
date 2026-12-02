/** What a sheet as a whole can state about collecting or sending. */
export type Ability = 'yes' | 'no' | 'unknown';

/**
 * Summarises one answer per country of the coverage table: yes as soon as one says so, no only
 * when every one says no, unknown otherwise.
 */
export function overallAbility(answers: readonly (boolean | undefined)[]): Ability {
  if (answers.includes(true)) return 'yes';

  return answers.length > 0 && answers.every((answer) => answer === false) ? 'no' : 'unknown';
}
