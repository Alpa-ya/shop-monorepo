import type { Money } from '@shop/contracts';

export function formatMoney(money: Money): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: money.currency }).format(
    money.amountCents / 100,
  );
}
