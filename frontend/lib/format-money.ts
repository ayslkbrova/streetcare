import { useFormatter } from 'next-intl';

export function useFormatMoney() {
  const format = useFormatter();

  return (value: number, compact = false) =>
    format.number(value, {
      style: 'currency',
      currency: 'AZN',
      currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: compact ? 1 : 0,
      ...(compact ? { notation: 'compact' as const } : {}),
    });
}
