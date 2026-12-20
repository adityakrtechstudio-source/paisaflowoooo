import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { HISTORICAL_MONTHS } from '../data/seedData';
import type { ReportPeriod } from '../types';
import { exportTransactionsCsv, formatMoney } from '../utils/format';
import { translateCategory } from '../utils/i18n';

export function ReportsOverviewScreen() {
  const { transactions, profile, selectedMonth, showToast, language, t } = usePaisaFlow();
  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [activeIdx, setActiveIdx] = useState<number>(5);

  const monthTransactions = useMemo(
    () => transactions.filter((t) => t.date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const stats = useMemo(() => {
    const income = monthTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = monthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const savings = income - expense;

    const byCategory = new Map<string, number>();
    for (const tx of monthTransactions) {
      if (tx.type !== 'expense') continue;
      byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + tx.amount);
    }
    const ranked = Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]);
    const highest = ranked[0] ?? ['Rent & Home', 0];
    const highestPct = expense > 0 ? Math.round((highest[1] / expense) * 100) : 0;

    return { income, expense, savings, ranked, highest, highestPct };
  }, [monthTransactions]);

  const series = useMemo(() => {
    if (period === 'weekly') {
      return [
        { label: 'W1', income: 28000, expense: 12400 },
        { label: 'W2', income: 18000, expense: 11200 },
        { label: 'W3', income: 45000, expense: 9850 },
        { label: 'W4', income: 24000, expense: 8930 },
      ];
    }
    if (period === 'yearly') {
      return [
        { label: '2021', income: 780000, expense: 492000 },
        { label: '2022', income: 910000, expense: 534000 },
        { label: '2023', income: 1050000, expense: 582000 },
        { label: '2024', income: 1180000, expense: 615000 },
        { label: '2025', income: 1290000, expense: 622000 },
        { label: '2026', income: 1380000, expense: 579000 },
      ];
    }
    const copy = HISTORICAL_MONTHS.map((m) => ({ ...m }));
    const shortLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthNum = Number(selectedMonth.split('-')[1]);
    const targetLabel = monthNum >= 1 && monthNum <= 12 ? shortLabels[monthNum - 1] : '';
    const matchIdx = copy.findIndex((m) => m.label === targetLabel);
    if (matchIdx >= 0 && (stats.expense > 0 || stats.income > 0)) {
      copy[matchIdx] = {
        label: targetLabel,
        income: stats.income,
        expense: stats.expense,
      };
    }
    return copy;
  }, [period, stats.income, stats.expense, selectedMonth]);

  const chartPoints = useMemo(() => {
    const values = series.map((s) => s.expense);
    const maxV = Math.max(1, ...values);
    const minV = Math.min(...values) * 0.7;
    const span = Math.max(1, maxV - minV);
    const width = 320;
    const padX = 16;
    const usableW = width - padX * 2;
    return series.map((pt, i) => {
      const x = series.length === 1 ? width / 2 : padX + (usableW * i) / (series.length - 1);
      const y = 92 - ((pt.expense - minV) / span) * 66;
      return { ...pt, x, y };
    });
  }, [series]);

  const polyline = chartPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const activePoint = chartPoints[Math.min(activeIdx, chartPoints.length - 1)];

  const multiplier = period === 'weekly' ? 0.25 : period === 'yearly' ? 12 : 1;
  const displayedSavings = Math.round(stats.savings * multiplier);

  const handleExport = () => {
    exportTransactionsCsv(transactions);
    showToast('Report exported as CSV');
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-4 lg:pt-8 flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h1 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
            {t.reportsTitle}
          </h1>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.financialInsights}
          </span>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          {t.exportBtn}
        </button>
      </header>

      {/* Period Selector Chips */}
      <div className="flex items-center gap-2">
        {(['monthly', 'weekly', 'yearly'] as ReportPeriod[]).map((p) => {
          const active = period === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPeriod(p);
                setActiveIdx(p === 'weekly' ? 3 : 5);
              }}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors ${
                active
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              {p === 'monthly' ? t.monthly : p === 'weekly' ? t.weekly : t.yearly}
            </button>
          );
        })}
      </div>

      {/* Key Insights Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.totalSavings}
          </span>
          <p className="font-headline text-xl font-bold text-light-primary dark:text-dark-primary tabular-nums truncate">
            {formatMoney(displayedSavings, profile.currency)}
          </p>
          <span className="text-xs text-success dark:text-dark-primary tabular-nums">
            +18% vs prior
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
          <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.highestCategory}
          </span>
          <p className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface truncate">
            {translateCategory(stats.highest[0], language)}
          </p>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {formatMoney(stats.highest[1], profile.currency)} ({stats.highestPct}%)
          </span>
        </article>

        <article className="hidden lg:flex rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 border border-light-outline-variant dark:border-dark-outline-variant flex-col gap-1">
          <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.totalIncome}
          </span>
          <p className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums truncate">
            {formatMoney(stats.income * multiplier, profile.currency)}
          </p>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Across {monthTransactions.filter((t) => t.type === 'income').length} credits
          </span>
        </article>

        <article className="hidden lg:flex rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 border border-light-outline-variant dark:border-dark-outline-variant flex-col gap-1">
          <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.totalExpenses}
          </span>
          <p className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums truncate">
            {formatMoney(stats.expense * multiplier, profile.currency)}
          </p>
          <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {stats.income > 0 ? `${Math.round((stats.savings / stats.income) * 100)}% saved` : '0% saved'}
          </span>
        </article>
      </div>

      {/* Spending Trend Chart + Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <article className="lg:col-span-7 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <header className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                {period === 'weekly'
                  ? '4-Week Spending Trend'
                  : period === 'yearly'
                  ? '6-Year Spending Trend'
                  : '6-Month Spending Trend'}
              </h2>
              {activePoint && (
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {activePoint.label}: {formatMoney(activePoint.expense, profile.currency)} spent ·{' '}
                  {formatMoney(activePoint.income, profile.currency)} income
                </p>
              )}
            </div>
            <span className="text-xs font-semibold text-light-primary dark:text-dark-primary tabular-nums">
              -8.2%
            </span>
          </header>

          <svg
            viewBox="0 0 320 110"
            className="w-full h-36 sm:h-44 overflow-visible"
            aria-label="Spending Trend Line Chart"
          >
            {[25, 60, 95].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="320"
                y2={y}
                stroke="currentColor"
                className="text-light-outline-variant dark:text-dark-outline-variant"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            ))}
            <polyline
              fill="none"
              stroke="currentColor"
              className="text-light-primary dark:text-dark-primary"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polyline}
            />
            {chartPoints.map((pt, idx) => (
              <g key={pt.label} className="cursor-pointer" onClick={() => setActiveIdx(idx)}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === activeIdx ? 12 : 8}
                  fill="transparent"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === activeIdx ? 5.5 : 4}
                  fill="currentColor"
                  className="text-light-primary dark:text-dark-primary"
                />
              </g>
            ))}
          </svg>

          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {chartPoints.map((pt, idx) => (
              <button
                key={pt.label}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-2 py-1 rounded-md transition-colors ${
                  idx === activeIdx
                    ? 'text-light-primary dark:text-dark-primary bg-light-secondary-container/60 dark:bg-dark-secondary-container'
                    : ''
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </article>

        {/* Category Breakdown List */}
        <article className="lg:col-span-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
            {t.categoryBreakdown}
          </h2>

          {stats.ranked.length === 0 ? (
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.noExpensesYet}
            </p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {stats.ranked.map(([cat, amount]) => {
                const pct = stats.expense > 0 ? Math.round((amount / stats.expense) * 100) : 0;
                return (
                  <div key={cat} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {translateCategory(cat, language)}
                      </span>
                      <span className="font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {formatMoney(amount, profile.currency)} · {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary dark:bg-dark-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
