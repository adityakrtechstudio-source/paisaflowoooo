import type { CurrencyCode, TransactionRecord } from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; rateFromInr: number; label: string }
> = {
  INR: { symbol: '₹', locale: 'en-IN', rateFromInr: 1, label: 'INR (₹)' },
  USD: { symbol: '$', locale: 'en-US', rateFromInr: 1 / 84, label: 'USD ($)' },
  EUR: { symbol: '€', locale: 'de-DE', rateFromInr: 1 / 91, label: 'EUR (€)' },
  GBP: { symbol: '£', locale: 'en-GB', rateFromInr: 1 / 106, label: 'GBP (£)' },
};

export function formatMoney(
  amountInInr: number,
  currency: CurrencyCode = 'INR',
  options?: { signed?: boolean; type?: 'expense' | 'income'; compact?: boolean }
): string {
  const meta = CURRENCY_META[currency];
  const converted = Math.abs(amountInInr) * meta.rateFromInr;

  const formatted = new Intl.NumberFormat(meta.locale, {
    maximumFractionDigits: currency === 'INR' ? 0 : converted < 100 ? 2 : 0,
    notation: options?.compact ? 'compact' : 'standard',
  }).format(Math.round(currency === 'INR' ? converted : converted * 100) / (currency === 'INR' ? 1 : 100));

  const prefix =
    options?.type === 'expense'
      ? '-'
      : options?.type === 'income'
      ? '+'
      : options?.signed && amountInInr < 0
      ? '-'
      : options?.signed && amountInInr > 0
      ? '+'
      : amountInInr < 0
      ? '-'
      : '';

  return `${prefix}${meta.symbol}${formatted}`;
}

export function formatShortDate(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function formatMonthYear(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function formatFullMonthYear(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatTime12h(time24: string): string {
  if (!/^\d{2}:\d{2}$/.test(time24)) return time24;
  const [hh, mm] = time24.split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
}

export function groupTransactionsByDay(
  transactions: TransactionRecord[],
  referenceDate = '2026-12-18'
): Array<{ key: string; label: string; netTotal: number; items: TransactionRecord[] }> {
  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.time.localeCompare(a.time);
  });

  const yesterday = new Date(referenceDate + 'T00:00:00');
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  const buckets = new Map<string, { key: string; label: string; netTotal: number; items: TransactionRecord[] }>();

  for (const tx of sorted) {
    let key = 'earlier';
    let label = `Earlier · ${formatMonthYear(tx.date.slice(0, 7))}`;
    if (tx.date === referenceDate) {
      key = `today-${tx.date}`;
      label = `Today · ${formatShortDate(tx.date)}`;
    } else if (tx.date === yesterdayStr) {
      key = `yesterday-${tx.date}`;
      label = `Yesterday · ${formatShortDate(tx.date)}`;
    } else {
      key = `month-${tx.date.slice(0, 7)}`;
      label = `Earlier · ${formatMonthYear(tx.date.slice(0, 7))}`;
    }

    const existing = buckets.get(key) ?? { key, label, netTotal: 0, items: [] };
    existing.netTotal += tx.type === 'income' ? tx.amount : -tx.amount;
    existing.items.push(tx);
    buckets.set(key, existing);
  }

  return Array.from(buckets.values());
}

export function exportTransactionsCsv(transactions: TransactionRecord[]): void {
  const headers = ['Date', 'Time', 'Title', 'Type', 'Category', 'Payment Method', 'Amount (INR)', 'Notes'];
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = transactions.map((tx) =>
    [
      tx.date,
      tx.time,
      tx.title,
      tx.type,
      tx.category,
      tx.paymentMethod,
      tx.type === 'expense' ? -tx.amount : tx.amount,
      tx.notes,
    ]
      .map(escape)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `paisaflow-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
