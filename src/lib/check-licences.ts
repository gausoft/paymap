import type { Provider } from '../schema/provider';
import type { RegisterFile, Report } from './dataset-types';
import type { Licence, LicenceMatch, RegisterEntry } from './licence-types';

/**
 * A numbered licence under a regulator whose register we hold, for a type that
 * register covers, must be listed there with the same country, type and holder,
 * and must cite the snapshot that lists it.
 */
export function checkLicencesAgainstRegisters(provider: Provider, registers: RegisterFile[], report: Report): void {
  provider.licences.forEach((licence, i) => {
    if (licence.number === undefined) {
      return;
    }

    const covering = registers.filter((file) => coversLicence(file, licence));

    if (covering.length === 0) {
      return;
    }

    const sourceUrl = provider.sources[licence.source]?.url;

    checkLicenceMatch({ licence: { ...licence, number: licence.number }, path: `licences.${i}`, covering, sourceUrl, report });
  });
}

function coversLicence({ register }: RegisterFile, licence: Licence): boolean {
  return register.regulator === licence.regulator && register.entries.some((entry) => entry.type === licence.type);
}

function checkLicenceMatch(match: LicenceMatch): void {
  const { licence, path, covering, sourceUrl, report } = match;
  const listing = covering.filter(({ register }) => findEntry(register.entries, licence.number) !== undefined);

  if (listing.length === 0) {
    report(`${path}.number`, `Licence "${licence.number}" not found in the ${licence.regulator} register snapshots`);
    return;
  }

  const cited = listing.find(({ register }) => register.source_url === sourceUrl);

  if (cited === undefined) {
    const urls = listing.map(({ register }) => register.source_url).join(', ');
    report(`${path}.source`, `Licence "${licence.number}" must cite the register snapshot that lists it: ${urls}`);
  }

  const entry = findEntry((cited ?? listing[0])?.register.entries ?? [], licence.number);

  if (entry !== undefined) {
    checkEntryIdentity(match, entry);
  }
}

function findEntry(entries: RegisterEntry[], number: string): RegisterEntry | undefined {
  return entries.find((entry) => entry.number === number);
}

function checkEntryIdentity({ licence, path, report }: LicenceMatch, entry: RegisterEntry): void {
  if (entry.country !== licence.country) {
    report(`${path}.country`, `Register lists licence "${licence.number}" in ${entry.country}, not ${licence.country}`);
  }

  if (entry.type !== licence.type) {
    report(`${path}.type`, `Register lists licence "${licence.number}" as ${entry.type}, not ${licence.type}`);
  }

  if (normaliseHolder(entry.holder) !== normaliseHolder(licence.holder)) {
    report(`${path}.holder`, `Register lists licence "${licence.number}" under "${entry.holder}", not "${licence.holder}"`);
  }
}

function normaliseHolder(holder: string): string {
  return holder.trim().toLowerCase();
}
