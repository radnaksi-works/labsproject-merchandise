import type { IdrAmount, ProductSlug, SizeCode } from './catalog';

export interface CartLine {
  readonly productSlug: ProductSlug;
  readonly size: SizeCode;
  readonly quantity: number;
}

export type FulfillmentMethod = 'pickup' | 'buyer-courier';

export interface CheckoutCustomer {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly instagram: string;
  readonly fulfillment: FulfillmentMethod;
  readonly pickupNote: string;
}

export interface PendingOrderRecord {
  readonly orderCode: string;
  readonly createdAt: number;
  readonly totalIdr: IdrAmount;
  readonly customer: CheckoutCustomer;
  readonly items: readonly CartLine[];
  readonly redirectUrl: string;
}

export type MidtransChannel = 'qris' | 'va' | 'ewallet';
export type MidtransVaBank = 'mandiri' | 'bni' | 'bri' | 'permata';
export type MidtransMode = 'midtrans-live' | 'midtrans-preview';

export type CheckoutState =
  | { readonly step: 'bag' }
  | {
      readonly step: 'customer-form';
      readonly draftCustomer?: CheckoutCustomer;
    }
  | {
      readonly step: 'midtrans-payment';
      readonly orderCode: string;
      readonly totalIdr: IdrAmount;
      readonly customer: CheckoutCustomer;
      readonly mode: MidtransMode;
      readonly channel: MidtransChannel;
      readonly vaBank: MidtransVaBank;
      readonly items: readonly CartLine[];
      readonly redirectUrl?: string;
    }
  | {
      readonly step: 'confirmed';
      readonly orderCode: string;
      readonly totalIdr: IdrAmount;
      readonly customer: CheckoutCustomer;
      readonly paidViaLabel: string;
      readonly mode: MidtransMode;
      readonly items: readonly CartLine[];
    };

export interface CartState {
  readonly lines: readonly CartLine[];
  readonly checkout: CheckoutState;
  readonly pendingOrder: PendingOrderRecord | null;
}
