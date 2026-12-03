import { drawLogo, need } from './dom';
import { Picker } from './picker';
import type { FamilyTag, ProviderOption } from './types';

/** The provider a report is about: searched by name, then shown with its logo. */
export class ServiceField {
  private readonly value: HTMLInputElement;

  private readonly chosen: HTMLElement;

  private readonly picker: Picker;

  constructor(
    form: HTMLFormElement,
    private readonly providers: readonly ProviderOption[],
    private readonly families: Readonly<Record<string, FamilyTag>>,
    private readonly onChange: (provider: ProviderOption | undefined) => void,
  ) {
    const field = need(form, '[data-field="service"]');
    this.value = need(field, 'input[name="service"]');
    this.chosen = need(field, '[data-service-chosen]');
    this.picker = new Picker(need(field, '[data-picker]'), (slug) => {
      this.choose(slug);
      need(this.chosen, '[data-service-change]').focus();
    });
    this.picker.setOptions(providers.map(({ slug, name, countries, mark }) => ({ id: slug, label: name, detail: countries, image: mark })));

    need(this.chosen, '[data-service-change]').addEventListener('click', () => {
      this.choose('');
      this.picker.focus();
    });
  }

  current(): ProviderOption | undefined {
    return this.providers.find((provider) => provider.slug === this.value.value);
  }

  choose(slug: string, announce = true): void {
    const provider = this.providers.find((candidate) => candidate.slug === slug);
    this.value.value = provider?.slug ?? '';
    this.picker.setHidden(provider !== undefined);
    this.chosen.hidden = provider === undefined;

    if (provider !== undefined) {
      drawLogo(need(this.chosen, '[data-service-logo]'), provider.name, provider.mark);
      need(this.chosen, '[data-service-name]').textContent = provider.name;
      this.drawFamily(provider.family === null ? undefined : this.families[provider.family]);
    }

    if (announce) this.onChange(provider);
  }

  private drawFamily(family: FamilyTag | undefined): void {
    const tag = need(this.chosen, '[data-service-family]');
    tag.hidden = family === undefined;
    if (family === undefined) return;

    // The drawing is written at build time, never by a visitor.
    need<SVGElement>(tag, 'svg').innerHTML = family.icon;
    need(tag, 'span').textContent = family.label;
  }
}
