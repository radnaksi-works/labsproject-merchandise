import type { IdrAmount, ProductSlug, SizeCode } from './catalog';

export type PaymentMethod = 'bca-transfer' | 'qris-mock';

export interface CartLine {
  readonly productSlug: ProductSlug;
  readonly size: SizeCode;
  readonly quantity: number;
}

type CheckoutPhase =
  | { readonly step: 'bag' }
  | {
      readonly step: 'mock-payment';
      readonly orderCode: string;
      readonly method: PaymentMethod;
      readonly totalIdr: IdrAmount;
    };

export interface CartState {
  readonly lines: readonly CartLine[];
  readonly checkout: CheckoutPhase;
}
