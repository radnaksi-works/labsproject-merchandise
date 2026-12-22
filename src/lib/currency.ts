import type { IdrAmount } from '../types/catalog';

const idrFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

export function formatIdr(amount: IdrAmount): string {
  return `Rp ${idrFormatter.format(amount)}`;
}
