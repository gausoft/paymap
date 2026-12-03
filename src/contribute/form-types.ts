import type { ContributeStrings } from '../i18n/contribute-types';
import type { Answers, ErrorCode, FieldError, StepNumber } from './types';

/** Texts the script of a form writes. */
export interface WizardTexts {
  readonly errors: Readonly<Record<ErrorCode, string>>;
  readonly common: ContributeStrings['common'];
  readonly form: { readonly steps: readonly string[] };
}

/** What each form adds to the shared frame. */
export interface WizardHooks {
  /** Fills the summary, each time it opens. */
  readonly recap: (answers: Answers) => void;
  /** Puts a restored or cleared draft back into the parts that are not plain fields. */
  readonly restored: (answers: Answers) => void;
  /** Refusals the shared rules cannot see. */
  readonly extraErrors?: (step: StepNumber, answers: Answers) => FieldError[];
}
