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

const MONTH_KEY_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_KEY_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function formatMoney(
  amountInInr: number,
  currency: CurrencyCode = 'INR',
  options?: { signed?: boolean; type?: 'expense' | 'income'; compact?: boolean }
): string {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.INR;
  const safeAmount = Number.isFinite(amountInInr) ? amountInInr : 0;
  const converted = Math.abs(safeAmount) * meta.rateFromInr;

  const formatted = new Intl.NumberFormat(meta.locale, {
    maximumFractionDigits: currency === 'INR' ? 0 : converted < 100 ? 2 : 0,
    notation: options?.compact ? 'compact' : 'standard',
  }).format(
    Math.round(currency === 'INR' ? converted : converted * 100) /
      (currency === 'INR' ? 1 : 100)
  );

  const prefix =
    options?.type === 'expense'
      ? '-'
      : options?.type === 'income'
      ? '+'
      : options?.signed && safeAmount < 0
      ? '-'
      : options?.signed && safeAmount > 0
      ? '+'
      : safeAmount < 0
      ? '-'
      : '';

  return `${prefix}${meta.symbol}${formatted}`;
}

export function convertFromInr(amountInInr: number, currency: CurrencyCode): number {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.INR;
  if (!Number.isFinite(amountInInr)) return 0;
  const raw = amountInInr * meta.rateFromInr;
  return currency === 'INR' ? Math.round(raw * 100) / 100 : Math.round(raw * 100) / 100;
}

export function convertToInr(amountInDisplay: number, currency: CurrencyCode): number {
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.INR;
  if (!Number.isFinite(amountInDisplay) || meta.rateFromInr <= 0) return 0;
  return amountInDisplay / meta.rateFromInr;
}

export function formatShortDate(dateStr: string): string {
  if (!DATE_KEY_REGEX.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function formatMonthYear(monthKey: string): string {
  if (!MONTH_KEY_REGEX.test(monthKey)) return monthKey;
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  if (Number.isNaN(dt.getTime())) return monthKey;
  return dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function formatFullMonthYear(monthKey: string): string {
  if (!MONTH_KEY_REGEX.test(monthKey)) return monthKey;
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  if (Number.isNaN(dt.getTime())) return monthKey;
  return dt.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatTime12h(time24: string): string {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time24)) return time24;
  const [hh, mm] = time24.split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
}

export function getRemainingDaysInMonth(monthKey: string, referenceDate = '2026-12-18'): number {
  if (!MONTH_KEY_REGEX.test(monthKey)) return 0;
  const [y, m] = monthKey.split('-').map(Number);
  const totalDays = new Date(y, m, 0).getDate();
  if (referenceDate.startsWith(monthKey) && DATE_KEY_REGEX.test(referenceDate)) {
    const day = Number(referenceDate.slice(8, 10));
    return Math.max(0, totalDays - day);
  }
  return monthKey < referenceDate.slice(0, 7) ? 0 : totalDays;
}

export function groupTransactionsByDay(
  transactions: TransactionRecord[],
  referenceDate = '2026-12-18'
): Array<{ key: string; label: string; netTotal: number; items: TransactionRecord[] }> {
  const sorted = [...transactions].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.time.localeCompare(a.time);
  });

  const safeRef = DATE_KEY_REGEX.test(referenceDate) ? referenceDate : '2026-12-18';
  const yesterday = new Date(safeRef + 'T00:00:00');
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  const buckets = new Map<
    string,
    { key: string; label: string; netTotal: number; items: TransactionRecord[] }
  >();

  for (const tx of sorted) {
    let key = 'earlier';
    let label = `Earlier · ${formatMonthYear(tx.date.slice(0, 7))}`;
    if (tx.date === safeRef) {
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
    const amt = Number.isFinite(tx.amount) ? tx.amount : 0;
    existing.netTotal += tx.type === 'income' ? amt : -amt;
    existing.items.push(tx);
    buckets.set(key, existing);
  }

  return Array.from(buckets.values());
}

function escapeCsvCell(val: string | number): string {
  if (typeof val === 'number') {
    return `"${Number.isFinite(val) ? val : 0}"`;
  }
  const str = String(val);
  // Neutralize spreadsheet formula prefixes to prevent formula execution in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportTransactionsCsv(transactions: TransactionRecord[]): void {
  const headers = ['Date', 'Time', 'Title', 'Type', 'Category', 'Payment Method', 'Amount (INR)', 'Notes'];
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
      .map(escapeCsvCell)
      .join(',')
  );

  const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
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
