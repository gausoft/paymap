import { need } from './dom';
import { Picker } from './picker';
import type { FeeOption, ProviderOption } from './types';

/** "What Paymap shows": one of the fees of the provider, offered when the report is about fees. */
export class FeeField {
  private readonly root: HTMLElement;

  private readonly shown: HTMLInputElement;

  private readonly rate: HTMLInputElement;

  private readonly chosen: HTMLElement;

  private readonly picker: Picker;

  private provider: ProviderOption | undefined;

  constructor(
    form: HTMLFormElement,
    private readonly onChange: () => void,
  ) {
    this.root = need(form, '[data-fee]');
    this.shown = need(this.root, 'input[name="shown"]');
    this.rate = need(this.root, 'input[name="shown_rate"]');
    this.chosen = need(this.root, '[data-fee-chosen]');
    this.picker = new Picker(need(this.root, '[data-picker]'), (id) => {
      this.choose(this.provider?.fees[Number(id)]);
      this.onChange();
      need(this.chosen, '[data-fee-change]').focus();
    });

    need(this.chosen, '[data-fee-change]').addEventListener('click', () => {
      this.choose(undefined);
      this.onChange();
      this.picker.focus();
    });
  }

  /** Another provider, or another subject than fees, forgets the fee picked before. */
  offer(provider: ProviderOption | undefined, aboutFees: boolean): void {
    const offered = aboutFees && provider !== undefined && provider.fees.length > 0;
    if (!offered || provider !== this.provider) this.choose(undefined);

    this.provider = offered ? provider : undefined;
    this.root.hidden = !offered;
    this.picker.setOptions((this.provider?.fees ?? []).map((fee, index) => ({ id: String(index), label: fee.label, detail: [fee.detail, fee.rate].join(' · '), image: fee.flag })));
  }

  restore(shown: string): void {
    this.choose(this.provider?.fees.find((fee) => feeText(fee) === shown));
  }

  private choose(fee: FeeOption | undefined): void {
    this.shown.value = fee === undefined ? '' : feeText(fee);
    this.rate.value = fee?.rate ?? '';
    this.picker.setHidden(fee !== undefined);
    this.chosen.hidden = fee === undefined;
    if (fee === undefined) return;

    need<HTMLImageElement>(this.chosen, '[data-fee-flag]').src = fee.flag;
    need(this.chosen, '[data-fee-label]').textContent = fee.label;
    need(this.chosen, '[data-fee-detail]').textContent = fee.detail;
    need(this.chosen, '[data-fee-rate]').textContent = fee.rate;
  }
}

const feeText = (fee: FeeOption): string => [fee.label, fee.detail, fee.rate].join(' · ');
