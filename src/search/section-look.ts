import { glossaryLook } from '../lib/glossary-look';
import type { GlossaryIcon, GlossaryTone } from '../schema/constants';
import type { SearchIcon } from './payload-types';
import type { SheetSection } from './types';

const LOOKS: Readonly<Record<SheetSection, { icon: GlossaryIcon; tone: GlossaryTone }>> = {
  fees: { icon: 'percent', tone: 'money' },
  coverage: { icon: 'globe', tone: 'methods' },
  settlements: { icon: 'to-bank', tone: 'money' },
  integration: { icon: 'code', tone: 'technical' },
  onboarding: { icon: 'id-card', tone: 'actors' },
  operations: { icon: 'repeat', tone: 'actors' },
  licences: { icon: 'seal', tone: 'rules' },
};

/** Icon and colours of a sheet section, drawn like the glossary. */
export function sectionLook(section: SheetSection): SearchIcon {
  const { icon, tone } = LOOKS[section];

  return glossaryLook({ icon }, tone);
}
