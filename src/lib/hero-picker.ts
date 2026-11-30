import type { HeroPickerStrings } from '../i18n/home-types';
import { barWidths, catalogueHref, fill, formatAmount, formatScore, licenceLabel, methodsLabel, orderedPoints, pricedLabel, sealStyle, sealText, seeLabel, vatLabel } from './hero-format';
import { POINT_MARKS } from './hero-marks';
import { heroView, keptMethods, methodGroups } from './hero-select';
import { methodBadgeHtml, pillIconsHtml } from './method-badge';
import { methodIconSvg } from './method-icons';
import { Listbox } from './listbox';
import type { FeeRow, HeroData, HeroMethod, HeroProvider, HeroState, HeroView } from './hero-types';
import { parseProfile } from './offer-match';
import { MAX_METHODS } from './offer-wishes';
import { Segmented } from './segmented';
import { flagUrl } from './site-format';

const LOGO_COUNT = 5;

/**
 * The home picker in the browser. The build renders the opening choice; this redraws the
 * featured provider, the fee card and the button each time the country, the method,
 * the amount or the profile changes.
 */
export class HeroPicker {
  private readonly data: HeroData;
  private readonly strings: HeroPickerStrings;
  private readonly catalogue: string;
  private state: HeroState;
  private methods: Listbox | undefined;
  /** "Orange Money, Wave et MTN MoMo": the full name of the method pill for screen readers. */
  private readonly listFormat: Intl.ListFormat;

  constructor(private readonly root: HTMLElement) {
    this.data = this.readJson<HeroData>('[data-hero-data]');
    this.strings = this.readJson<HeroPickerStrings>('[data-hero-strings]');
    this.catalogue = root.dataset['heroCatalogue'] ?? '/en/providers';
    this.state = { ...this.data.initial };
    this.listFormat = new Intl.ListFormat(this.strings.numbers, { type: 'conjunction' });

    this.bind();
  }

  private readJson<T>(selector: string): T {
    return JSON.parse(this.find(selector).textContent ?? '{}') as T;
  }

  private find<T extends Element = HTMLElement>(selector: string): T {
    const element = this.root.querySelector<T>(selector);
    if (element === null) throw new Error(`Home picker: ${selector} is missing`);

    return element;
  }

  private bind(): void {
    const edit = this.find<HTMLButtonElement>('[data-hero-edit]');
    const panel = this.find<HTMLFormElement>('[data-hero-panel]');
    const profiles = new Segmented(this.find('[data-hero-profiles]'));
    const countries = new Listbox(this.find('[data-hero-country-box]'), ([code = this.state.country]) => {
      this.state = { ...this.state, country: code, methods: keptMethods(this.data, code, this.state.methods) };
      this.fillMethods();
      this.render();
    });

    this.methods = new Listbox(
      this.find('[data-hero-method-box]'),
      (keys) => {
        this.state = { ...this.state, methods: keys };
        this.render();
      },
      { max: MAX_METHODS, hint: fill(this.strings.upTo, { n: MAX_METHODS }) },
    );
    countries.setOptions([{ options: this.data.countries.map((country) => ({ value: country.code, label: country.name, image: flagUrl(country.code) })) }], [this.state.country]);
    this.fillMethods();

    edit.addEventListener('click', () => this.toggle(edit, panel, panel.hidden));
    panel.addEventListener('submit', (event) => {
      event.preventDefault();
      this.apply(new FormData(panel), profiles.value);
      this.toggle(edit, panel, false);
      edit.focus();
    });
  }

  private fillMethods(): void {
    const groups = methodGroups(this.data, this.state.country).map((group) => ({
      name: group.label,
      options: group.methods.map((method) => ({ value: method.key, label: method.name, badge: methodBadgeHtml(method, 24) })),
    }));

    this.methods?.setOptions(groups, this.state.methods);
  }

  private toggle(edit: HTMLButtonElement, panel: HTMLFormElement, open: boolean): void {
    panel.hidden = !open;
    edit.setAttribute('aria-expanded', String(open));

    if (open) panel.querySelector<HTMLInputElement>('input[name="amount"]')?.focus();
  }

  /** The amount field accepts spaces and separators as typed ("10 000", "10.000"): only digits count. */
  private apply(form: FormData, chosenProfile: string): void {
    const amount = Number(String(form.get('amount') ?? '').replace(/\D/g, ''));
    const profile = parseProfile(chosenProfile);

    this.state = {
      ...this.state,
      amount: Number.isFinite(amount) && amount > 0 ? amount : this.state.amount,
      profile: profile ?? this.state.profile,
    };
    this.render();
  }

  private render(): void {
    const view = heroView(this.data, this.state);

    this.renderChoice(view);
    this.renderLogos(view.matches);
    this.renderFeatured(view.featured);
    this.renderFees(view.fees);
  }

  /** Pills, amount line and button. */
  private renderChoice(view: HeroView): void {
    const country = this.data.countries.find((entry) => entry.code === this.state.country);
    const methods = this.chosenMethods();
    const cta = this.find<HTMLAnchorElement>('[data-hero-cta]');

    this.find('[data-hero-country-name]').textContent = country?.name ?? this.state.country;
    this.find<HTMLImageElement>('[data-hero-flag]').src = flagUrl(this.state.country);
    this.find('[data-hero-method-name]').textContent = methodsLabel(methods);
    this.find('[data-hero-method-initial]').innerHTML = pillIconsHtml(methods, 30);
    this.find('[data-hero-method-box] [data-listbox-trigger]').setAttribute('aria-label', this.listFormat.format(methods.map((method) => method.name)));
    this.find('[data-hero-amount]').textContent = formatAmount(this.state.amount, this.currency(), this.strings.numbers);
    this.find('[data-hero-currency]').textContent = this.currency();
    this.find('[data-hero-profile]').textContent = this.strings.profiles[this.state.profile];

    this.find('[data-hero-see]').textContent = seeLabel(this.strings, view, this.state.methods.length);
    cta.href = catalogueHref(this.catalogue, this.state);
  }

  private renderLogos(matches: readonly HeroProvider[]): void {
    const logos = this.find('[data-hero-logos]');

    logos.replaceChildren(...matches.slice(0, LOGO_COUNT).map((provider) => this.tile(provider)));
    logos.hidden = matches.length === 0;
  }

  private renderFeatured(featured: HeroProvider | null): void {
    const card = this.find('[data-hero-featured]');
    card.hidden = featured === null;
    if (featured === null) return;

    const name = this.find<HTMLAnchorElement>('[data-hero-featured-name]');
    const licence = this.find('[data-hero-licence]');

    this.find('[data-hero-featured-tile]').replaceChildren(this.tile(featured));
    name.textContent = featured.name;
    name.href = featured.href;
    const label = licenceLabel(this.strings, featured, this.state.country);
    licence.hidden = label === '';
    licence.title = label;
    const seal = sealStyle(featured, this.state.country);

    if (seal === '') licence.removeAttribute('style');
    else licence.setAttribute('style', seal);
    this.findIn(licence, '[data-hero-licence-text]').textContent = label;
    this.findIn(licence, '[data-hero-seal-text]').textContent = sealText(featured, this.state.country);
    this.find('[data-hero-score]').textContent = formatScore(featured.score, this.strings.numbers);

    const list = this.find('[data-hero-points]');

    for (const point of orderedPoints(featured.points)) {
      const chip = this.find(`[data-hero-point="${point}"]`);
      const level = featured.points[point];

      chip.className = `hero-point is-${level}`;
      chip.title = `${this.strings.points[point]}, ${this.strings.levels[level]}`;
      this.findIn(chip, '.hero-point-mark').textContent = POINT_MARKS[level];
      this.findIn(chip, '[data-hero-point-level]').textContent = chip.title;
      list.append(chip);
    }
  }

  private renderFees(fees: readonly FeeRow[]): void {
    const kind = this.chosenMethods()[0]?.kind;
    const widths = barWidths(fees);

    this.find('[data-hero-fees-title]').textContent = fill(this.strings.feesOn, {
      amount: formatAmount(this.state.amount, this.currency(), this.strings.numbers),
    });
    this.renderFeesCountry();
    const kindLabel = this.find('[data-hero-fees-kind]');
    kindLabel.innerHTML = kind === undefined ? '' : methodIconSvg(kind, 14);
    if (kind !== undefined) kindLabel.append(this.data.kinds[kind]);
    const rows = this.find('[data-hero-fee-rows]');
    rows.replaceChildren(...fees.map((row, index) => this.feeRow(row, widths[index] ?? 0, index === 0)));
    rows.classList.toggle('is-single', fees.length < 2);
    this.find('[data-hero-fees-empty]').hidden = fees.length > 0;
    const priced = this.find('[data-hero-fees-priced]');
    priced.textContent = pricedLabel(this.strings, fees);
    priced.hidden = fees.length === 0;
  }

  /** The flag of the fee card names its country for screen readers and in its tooltip. */
  private renderFeesCountry(): void {
    const host = this.find('[data-hero-fees-country]');
    const name = this.data.countries.find((entry) => entry.code === this.state.country)?.name ?? this.state.country;

    host.setAttribute('aria-label', name);
    this.findIn(host, 'img').setAttribute('src', flagUrl(this.state.country));
    this.findIn(host, '.tip').textContent = name;
  }

  /** Same markup as HeroFeeRow.astro. */
  private feeRow(row: FeeRow, width: number, cheapest: boolean): HTMLElement {
    const line = this.element('div', 'hero-fee');
    const track = this.element('span', 'hero-fee-track');
    const bar = this.element('i', cheapest ? 'hero-fee-bar is-cheapest' : 'hero-fee-bar');

    const value = this.element('span', 'hero-fee-value', `${formatAmount(row.fee, this.currency(), this.strings.numbers)} `);

    value.append(this.element('small', '', vatLabel(this.strings, row.vatIncluded)));
    bar.style.width = `${width}%`;
    track.append(bar);
    line.append(
      this.tile(row.provider),
      this.element('span', 'hero-fee-name', row.provider.name),
      track,
      value,
    );

    return line;
  }

  /** Same markup as HeroTile.astro. */
  private tile(provider: HeroProvider): HTMLElement {
    const tile = this.element('span', provider.mark === undefined ? `hero-tile tone-${provider.tone}` : 'hero-tile');
    tile.setAttribute('aria-hidden', 'true');

    if (provider.mark === undefined) {
      tile.textContent = provider.initial;
    } else {
      const image = new Image();
      image.src = provider.mark;
      image.alt = '';
      image.decoding = 'async';
      tile.append(image);
    }

    return tile;
  }

  private element(tag: string, className: string, text?: string): HTMLElement {
    const element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  private findIn(parent: Element, selector: string): Element {
    const element = parent.querySelector(selector);
    if (element === null) throw new Error(`Home picker: ${selector} is missing`);

    return element;
  }

  /** The chosen methods, in the order they were ticked. */
  private chosenMethods(): HeroMethod[] {
    return this.state.methods.flatMap((key) => this.data.methods.find((entry) => entry.key === key) ?? []);
  }

  private currency(): string {
    return this.data.countries.find((entry) => entry.code === this.state.country)?.currency ?? '';
  }
}
