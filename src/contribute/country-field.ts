import { need } from './dom';
import { Picker } from './picker';
import type { CountryOption } from './types';

/** Countries picked one by one, each a pill that a press removes. */
export class CountryField {
  private readonly pills: HTMLElement;

  private readonly add: HTMLElement;

  private readonly box: HTMLElement;

  private readonly picker: Picker;

  private codes: readonly string[] = [];

  constructor(
    form: HTMLFormElement,
    private readonly countries: readonly CountryOption[],
    private readonly removeLabel: string,
    private readonly onChange: () => void,
  ) {
    this.pills = need(form, '[data-countries]');
    this.add = need(form, '[data-country-add]');
    this.box = need(form, '[data-country-box]');
    this.picker = new Picker(need(this.box, '[data-picker]'), (code) => {
      this.set([...this.codes, code]);
      this.onChange();
      this.add.focus();
    });

    this.add.addEventListener('click', () => {
      const opening = this.box.hidden;
      this.toggle(opening);
      if (opening) this.picker.focus();
    });
  }

  set(codes: readonly string[]): void {
    this.codes = codes.filter((code) => this.countries.some((country) => country.code === code));
    this.pills.querySelectorAll('[data-country]').forEach((pill) => pill.remove());
    this.add.before(...this.names().map((country) => this.pill(country)));
    this.picker.setOptions(this.countries.filter(({ code }) => !this.codes.includes(code)).map(({ code, name, flag }) => ({ id: code, label: name, detail: '', image: flag })));
    this.toggle(false);
  }

  names(): CountryOption[] {
    return this.codes.flatMap((code) => this.countries.find((country) => country.code === code) ?? []);
  }

  private pill(country: CountryOption): HTMLElement {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'cf-pill sel';
    pill.dataset['country'] = country.code;
    pill.setAttribute('aria-label', this.removeLabel.replace('{name}', country.name));

    const flag = document.createElement('img');
    flag.src = country.flag;
    flag.alt = '';
    const value = document.createElement('input');
    value.type = 'hidden';
    value.name = 'countries';
    value.value = country.code;
    pill.append(flag, country.name, ' ✕', value);

    pill.addEventListener('click', () => {
      this.set(this.codes.filter((code) => code !== country.code));
      this.onChange();
      this.add.focus();
    });

    return pill;
  }

  private toggle(open: boolean): void {
    this.box.hidden = !open;
    this.add.setAttribute('aria-expanded', String(open));
  }
}
