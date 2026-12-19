import { useMemo, useState } from 'react';
import { Download, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { CategoryIconBadge } from '../components/CategoryMeta';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { DEFAULT_REFERENCE_DATE, GENERATED_IMAGES } from '../data/seedData';
import type { PaymentMethod, TransactionCategory } from '../types';
import {
  exportTransactionsCsv,
  formatFullMonthYear,
  formatMoney,
  formatTime12h,
  groupTransactionsByDay,
} from '../utils/format';
import { ALL_TX_CATEGORIES, PAYMENT_METHODS } from '../utils/validation';
import { translateCategory } from '../utils/i18n';

const QUICK_FILTERS = ['All', 'UPI', 'Food & Dining', 'Groceries', 'Shopping', 'Income'] as const;

export function AllTransactionsScreen() {
  const { transactions, profile, selectedMonth, navigate, deleteTransaction, showToast, language, t } =
    usePaisaFlow();

  const [queryText, setQueryText] = useState('');
  const [quickFilter, setQuickFilter] = useState<(typeof QUICK_FILTERS)[number]>('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<TransactionCategory | 'All'>('All');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | 'All'>('All');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (selectedMonth && !tx.date.startsWith(selectedMonth)) return false;

      if (quickFilter === 'UPI' && tx.paymentMethod !== 'UPI') return false;
      if (quickFilter === 'Income' && tx.type !== 'income') return false;
      if (
        (quickFilter === 'Food & Dining' || quickFilter === 'Groceries' || quickFilter === 'Shopping') &&
        tx.category !== quickFilter
      ) {
        return false;
      }

      if (selectedCategory !== 'All' && tx.category !== selectedCategory) return false;
      if (selectedMethod !== 'All' && tx.paymentMethod !== selectedMethod) return false;

      if (q) {
        const hay = `${tx.title} ${tx.category} ${tx.paymentMethod} ${tx.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, selectedMonth, quickFilter, selectedCategory, selectedMethod, queryText]);

  const grouped = useMemo(
    () => groupTransactionsByDay(filtered, DEFAULT_REFERENCE_DATE),
    [filtered]
  );

  const handleExport = () => {
    exportTransactionsCsv(filtered);
    showToast('Transactions exported as CSV');
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-4 lg:pt-8 flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
            {t.transactionsTitle}
          </h1>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {formatFullMonthYear(selectedMonth)} · {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {t.exportCsv}
          </button>

          <button
            type="button"
            onClick={() => navigate('profile')}
            aria-label="Profile"
            className="lg:hidden w-10 h-10 rounded-full overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
          >
            <img
              src={profile.photoURL || GENERATED_IMAGES.avatarPriya}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* Search & Filter Toggle */}
      <div className="flex items-center gap-2">
        <label className="relative flex-1 flex items-center">
          <Search
            className="w-5 h-5 absolute left-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full min-h-[44px] pl-11 pr-4 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          aria-label="Filter transactions"
          className={`inline-flex items-center justify-center w-11 h-11 rounded-full border shrink-0 transition-colors ${
            showFilters || selectedCategory !== 'All' || selectedMethod !== 'All'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
              : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Expandable Advanced Filter Bar */}
      {showFilters && (
        <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.category}
            </span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as TransactionCategory | 'All')}
              className="min-h-[42px] px-3 rounded-md bg-light-background dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="All">{t.allCategories}</option>
              {ALL_TX_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {translateCategory(c, language)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.paymentMethod}
            </span>
            <select
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value as PaymentMethod | 'All')}
              className="min-h-[42px] px-3 rounded-md bg-light-background dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="All">{t.allMethods}</option>
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedMethod('All');
                setQuickFilter('All');
                setQueryText('');
              }}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              {t.clearFilters}
            </button>
          </div>
        </div>
      )}

      {/* Horizontal Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {QUICK_FILTERS.map((label) => {
          const active = quickFilter === label;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => setQuickFilter(label)}
              className={`inline-flex items-center min-h-[36px] px-4 rounded-full text-xs font-semibold shrink-0 whitespace-nowrap transition-colors ${
                active
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              {label === 'All'
                ? t.all
                : label === 'Income'
                ? t.income
                : label === 'UPI'
                ? 'UPI'
                : translateCategory(label, language)}
            </button>
          );
        })}
      </div>

      {/* Grouped Transaction Feed */}
      {grouped.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3">
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.noMatchingTx}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuickFilter('All');
              setSelectedCategory('All');
              setSelectedMethod('All');
              setQueryText('');
            }}
            className="min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {grouped.map((group) => (
            <section key={group.key} className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {group.label}
                </h2>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    group.netTotal > 0
                      ? 'text-success dark:text-dark-primary'
                      : 'text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {formatMoney(group.netTotal, profile.currency, { signed: true })}
                </span>
              </div>

              <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                {group.items.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-2 px-4 py-3 hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('add-expense', { editTx: tx })}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    >
                      <CategoryIconBadge category={tx.category} />
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {tx.title}
                        </span>
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {formatTime12h(tx.time)} · {translateCategory(tx.category, language)} · {tx.paymentMethod}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-semibold tabular-nums ${
                          tx.type === 'income'
                            ? 'text-success dark:text-dark-primary'
                            : 'text-light-error dark:text-dark-error'
                        }`}
                      >
                        {formatMoney(tx.amount, profile.currency, { type: tx.type })}
                      </span>
                      <button
                        type="button"
                        onClick={() => void deleteTransaction(tx.id)}
                        aria-label={`Delete ${tx.title}`}
                        className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full text-light-outline hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
