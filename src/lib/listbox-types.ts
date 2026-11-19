/**
 * One choice of a listbox. `image` shows a picture before the label, `badge` a round tile
 * holding trusted markup: a letter, a pictogram or a logo.
 */
export interface ListboxOption {
  value: string;
  label: string;
  image?: string;
  badge?: string;
}

/**
 * Options kept together. Groups are set apart by a thin rule, with no visible heading:
 * `name` is read out by screen readers only.
 */
export interface ListboxGroup {
  name?: string;
  options: ListboxOption[];
}

/** How many options can be ticked (1 by default), and the line saying so above them. */
export interface ListboxSettings {
  max?: number;
  hint?: string;
  /** With several choices: the last ticked option can be removed too, leaving none. */
  optional?: boolean;
}
