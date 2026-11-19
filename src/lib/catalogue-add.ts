import type { CatalogueOffers } from './catalogue-types';
import { fill, methodsLabel } from './hero-format';
import { methodGroups } from './hero-select';
import type { MethodSource } from './hero-types';
import { Listbox } from './listbox';
import { methodBadgeHtml } from './method-badge';
import { methodKey, parseMethodKey } from './offer-match';
import type { MethodChoice, OfferWish } from './offer-types';
import { MAX_COUNTRIES, MAX_METHODS, wishCountries } from './offer-wishes';
import { flagUrl } from './site-format';

/**
 * "Add a country" in the catalogue toolbar: a button opening a row with a country list, a
 * method list (none ticked: any method) and "Add". Picking a country already compared
 * shows its methods, so the same row also changes them. Hidden once `MAX_COUNTRIES` are compared.
 */
export class CatalogueAdd {
  private readonly open: HTMLButtonElement;
  private readonly panel: HTMLElement;
  private readonly countries: Listbox;
  private readonly methods: Listbox;
  private readonly source: MethodSource;
  private wishes: OfferWish[] = [];
  private country = '';
  private chosen: string[] = [];

  constructor(
    private readonly root: HTMLElement,
    private readonly offers: CatalogueOffers,
    providers: MethodSource['providers'],
    private readonly onAdd: (country: string, methods: MethodChoice[]) => void,
  ) {
    this.source = { methods: offers.methods, kinds: offers.kinds, providers };
    this.open = this.find<HTMLButtonElement>('[data-add-open]');
    this.panel = this.find('[data-add-panel]');
    this.countries = new Listbox(this.find('[data-add-country]'), ([code = this.country]) => this.pickCountry(code));
    this.methods = new Listbox(this.find('[data-add-methods]'), (keys) => this.pickMethods(keys), {
      max: MAX_METHODS,
      hint: fill(this.text('hint'), { n: MAX_METHODS }),
      optional: true,
    });

    this.open.addEventListener('click', () => this.toggle(this.panel.hidden));
    this.find('[data-add-cancel]').addEventListener('click', () => {
      this.toggle(false);
      this.open.focus();
    });
    this.find('[data-add-submit]').addEventListener('click', () => this.submit());
  }

  /** Called on each render of the catalogue with the pairs it compares. */
  update(wishes: readonly OfferWish[]): void {
    this.wishes = [...wishes];
    this.root.hidden = this.offers.countries.length === 0 || (wishCountries(wishes).length >= MAX_COUNTRIES && this.panel.hidden);
  }

  private toggle(open: boolean): void {
    this.panel.hidden = !open;
    this.open.hidden = open;
    this.open.setAttribute('aria-expanded', String(open));
    if (!open) return;

    const compared = wishCountries(this.wishes);
    const first = this.offers.countries.find((country) => !compared.includes(country.code)) ?? this.offers.countries[0];
    const options = this.offers.countries.map((country) => ({ value: country.code, label: country.name, image: flagUrl(country.code) }));

    this.countries.setOptions([{ options }], first === undefined ? [] : [first.code]);
    if (first !== undefined) this.pickCountry(first.code);
    this.find<HTMLButtonElement>('[data-add-country] [data-listbox-trigger]').focus();
  }

  /** A country already compared opens with its methods ticked. */
  private pickCountry(code: string): void {
    const ticked = this.wishes.flatMap((wish) => (wish.country === code && wish.method !== null ? [methodKey(wish.method)] : []));
    const groups = methodGroups(this.source, code).map((group) => ({
      name: group.label,
      options: group.methods.map((method) => ({ value: method.key, label: method.name, badge: methodBadgeHtml(method, 24) })),
    }));

    this.country = code;
    this.find<HTMLImageElement>('[data-add-flag]').src = flagUrl(code);
    this.find('[data-add-country-name]').textContent = this.offers.countries.find((country) => country.code === code)?.name ?? code;
    this.methods.setOptions(groups, ticked);
    this.pickMethods(ticked);
  }

  private pickMethods(keys: string[]): void {
    const named = keys.flatMap((key) => this.offers.methods.find((method) => method.key === key) ?? []);

    this.chosen = keys;
    this.find('[data-add-methods-name]').textContent = named.length === 0 ? this.text('any') : methodsLabel(named);
  }

  private submit(): void {
    const methods = this.chosen.map(parseMethodKey).filter((method): method is MethodChoice => method !== null);

    this.toggle(false);
    this.onAdd(this.country, methods);

    if (this.root.hidden) this.focusOutside();
    else this.open.focus();
  }

  /** The row is gone once the last country fits: focus the newest chip instead of losing it to the page. */
  private focusOutside(): void {
    const chips = this.root.parentElement?.querySelectorAll<HTMLButtonElement>('[data-catalogue-chips] button');

    chips?.[chips.length - 1]?.focus();
  }

  private text(name: 'any' | 'hint'): string {
    return this.root.dataset[name] ?? '';
  }

  private find<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = this.root.querySelector<T>(selector);
    if (element === null) throw new Error(`Catalogue add: ${selector} is missing`);

    return element;
  }
}
