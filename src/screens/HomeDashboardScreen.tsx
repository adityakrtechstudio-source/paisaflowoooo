import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MinusCircle,
  Plus,
  PlusCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { CategoryIconBadge, CATEGORY_STYLES } from '../components/CategoryMeta';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { DEFAULT_REFERENCE_DATE, GENERATED_IMAGES, HISTORICAL_MONTHS } from '../data/seedData';
import type { ExpenseCategory } from '../types';
import {
  formatFullMonthYear,
  formatMoney,
  formatMonthYear,
  formatShortDate,
  formatTime12h,
} from '../utils/format';
import { translateCategory } from '../utils/i18n';

const MONTH_OPTIONS = ['2026-12', '2026-11', '2026-10', '2026-09'];

export function HomeDashboardScreen() {
  const {
    profile,
    transactions,
    budgets,
    recurring,
    selectedMonth,
    setSelectedMonth,
    navigate,
    isCloudSynced,
    loadSampleDataIntoCloud,
    language,
    t,
  } = usePaisaFlow();

  const [monthOpen, setMonthOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedFilterDay, setSelectedFilterDay] = useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(selectedMonth);
  const [selectedDay, setSelectedDay] = useState(DEFAULT_REFERENCE_DATE);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [seeding, setSeeding] = useState(false);

  const monthMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!monthOpen && !notifOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (monthOpen && monthMenuRef.current && !monthMenuRef.current.contains(target)) {
        setMonthOpen(false);
      }
      if (notifOpen && notifMenuRef.current && !notifMenuRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMonthOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [monthOpen, notifOpen]);

  const monthTransactions = useMemo(() => {
    const filtered = transactions.filter((t) => t.date.startsWith(selectedMonth));
    return filtered.sort((a, b) =>
      a.date !== b.date ? b.date.localeCompare(a.date) : b.time.localeCompare(a.time)
    );
  }, [transactions, selectedMonth]);

  const scopedTransactions = useMemo(() => {
    if (!selectedFilterDay) return monthTransactions;
    return monthTransactions.filter((t) => t.date === selectedFilterDay);
  }, [monthTransactions, selectedFilterDay]);

  const monthTotals = useMemo(() => {
    const income = monthTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = monthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const savings = income - expense;
    const baseOpening = selectedMonth === '2026-12' && !isCloudSynced ? 111900 : 0;
    const balance = baseOpening + savings;
    return { income, expense, savings, balance };
  }, [monthTransactions, selectedMonth, isCloudSynced]);

  const totals = useMemo(() => {
    if (!selectedFilterDay) return monthTotals;
    const income = scopedTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = scopedTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const savings = income - expense;
    return { income, expense, savings, balance: savings };
  }, [selectedFilterDay, monthTotals, scopedTransactions]);

  const monthlyBudgetTotal = useMemo(() => {
    const sum = budgets
      .filter((b) => b.period === 'monthly')
      .reduce((acc, b) => acc + b.limit, 0);
    return sum > 0 ? sum : profile.monthlyBudgetLimit || 60000;
  }, [budgets, profile.monthlyBudgetLimit]);

  const budgetPct = Math.min(
    100,
    Math.round((monthTotals.expense / Math.max(1, monthlyBudgetTotal)) * 100)
  );
  const budgetRemaining = monthlyBudgetTotal - monthTotals.expense;

  const topCategories = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    for (const tx of scopedTransactions) {
      if (tx.type !== 'expense') continue;
      const key = (tx.category as ExpenseCategory) || 'Other';
      map.set(key, (map.get(key) ?? 0) + tx.amount);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [scopedTransactions]);

  const donutSegments = useMemo(() => {
    const total = totals.expense || 1;
    let offset = 0;
    return topCategories.map(([cat, amount]) => {
      const pct = Math.max(4, Math.round((amount / total) * 100));
      const seg = { category: cat, amount, pct, offset };
      offset += pct;
      return seg;
    });
  }, [topCategories, totals.expense]);

  const activeMonthLabel = useMemo(() => {
    const labelMap: Record<string, string> = {
      '2026-09': 'Sep',
      '2026-10': 'Oct',
      '2026-11': 'Nov',
      '2026-12': 'Dec',
    };
    return labelMap[selectedMonth] ?? formatMonthYear(selectedMonth).split(' ')[0];
  }, [selectedMonth]);

  const barData = useMemo(() => {
    const base = HISTORICAL_MONTHS.slice(-4).map((m) => ({ ...m }));
    const activeIdx = base.findIndex((m) => m.label === activeMonthLabel);
    if (activeIdx >= 0 && (monthTotals.income > 0 || monthTotals.expense > 0)) {
      base[activeIdx] = {
        label: activeMonthLabel,
        income: monthTotals.income,
        expense: monthTotals.expense,
      };
    }
    const maxVal = Math.max(1, ...base.flatMap((m) => [m.income, m.expense]));
    return base.map((m) => ({
      ...m,
      incomePct: Math.max(6, Math.round((m.income / maxVal) * 100)),
      expensePct: Math.max(6, Math.round((m.expense / maxVal) * 100)),
    }));
  }, [activeMonthLabel, monthTotals.income, monthTotals.expense]);

  const alerts = useMemo(() => {
    const list: Array<{ title: string; detail: string }> = [];
    for (const b of budgets) {
      const spent = monthTransactions
        .filter((t) => t.type === 'expense' && t.category === b.category)
        .reduce((acc, t) => acc + t.amount, 0);
      const pct = Math.round((spent / Math.max(1, b.limit)) * 100);
      if (pct >= 80) {
        list.push({
          title: `${b.category} at ${pct}% of limit`,
          detail: `${formatMoney(spent, profile.currency)} of ${formatMoney(b.limit, profile.currency)} spent`,
        });
      }
    }
    return list;
  }, [budgets, monthTransactions, profile.currency]);

  const calendarMeta = useMemo(() => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    const txDates = new Set(
      transactions.filter((t) => t.date.startsWith(calendarMonth)).map((t) => t.date)
    );
    const billDays = new Set(recurring.filter((r) => r.active).map((r) => r.dueDay));
    return { year, month, cells, txDates, billDays };
  }, [calendarMonth, transactions, recurring]);

  const shiftCalendarMonth = (delta: number) => {
    const [y, m] = calendarMonth.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    setCalendarMonth(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
  };

  const selectedDayTransactions = useMemo(
    () => transactions.filter((t) => t.date === selectedDay),
    [transactions, selectedDay]
  );

  const selectedDayBills = useMemo(() => {
    const dayNum = Number(selectedDay.split('-')[2]);
    return recurring.filter((r) => r.active && r.dueDay === dayNum);
  }, [recurring, selectedDay]);

  const monthSelectorMeta = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    const txDates = new Set(monthTransactions.map((t) => t.date));
    const billDays = new Set(recurring.filter((r) => r.active).map((r) => r.dueDay));
    return { year, month, daysInMonth, cells, txDates, billDays };
  }, [selectedMonth, monthTransactions, recurring]);

  const firstName = profile.displayName.split(' ')[0] || 'there';
  const recentTx = scopedTransactions.slice(0, selectedFilterDay ? 8 : 4);
  const activeAlertCount = alerts.length;

  const handleLoadStarter = async () => {
    setSeeding(true);
    try {
      await loadSampleDataIntoCloud();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-4 lg:pt-8 flex flex-col gap-5 lg:gap-6">
      {/* Top App Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('profile')}
            aria-label="Open profile"
            className="lg:hidden w-11 h-11 rounded-full overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
          >
            <img
              src={profile.photoURL || GENERATED_IMAGES.avatarPriya}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
          <div className="flex flex-col min-w-0">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {t.goodMorning}, {firstName}
            </span>
            <h1 className="font-headline text-lg lg:text-2xl font-bold text-light-on-surface dark:text-dark-on-surface truncate">
              <span className="lg:hidden">PaisaFlow</span>
              <span className="hidden lg:inline">{t.financialOverview}</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
          {/* Month & Day Selector */}
          <div ref={monthMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMonthOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-expanded={monthOpen}
              aria-label={`Select month or day: ${
                selectedFilterDay
                  ? formatShortDate(selectedFilterDay)
                  : `All ${monthSelectorMeta.daysInMonth} days of ${formatFullMonthYear(selectedMonth)}`
              }. ${
                activeAlertCount > 0
                  ? `${activeAlertCount} active budget alert${activeAlertCount === 1 ? '' : 's'}.`
                  : 'All budgets on track.'
              }`}
              className={`relative inline-flex items-center gap-1.5 min-h-[40px] pl-3 pr-3 rounded-full border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
                selectedFilterDay
                  ? 'bg-light-secondary-container dark:bg-dark-secondary-container border-light-primary/40 dark:border-dark-primary/40 text-light-on-secondary-container dark:text-dark-on-secondary-container'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {selectedFilterDay ? formatShortDate(selectedFilterDay) : formatMonthYear(selectedMonth)}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-150 ${monthOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              {activeAlertCount > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[10px] font-bold leading-none tabular-nums inline-flex items-center justify-center ring-2 ring-light-surface dark:ring-dark-surface shadow-sm"
                >
                  {activeAlertCount > 9 ? '9+' : activeAlertCount}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success dark:bg-dark-primary ring-2 ring-light-surface dark:ring-dark-surface"
                />
              )}
            </button>

            {monthOpen && (
              <div className="absolute right-0 mt-2 w-[min(300px,calc(100vw-2rem))] max-h-[78vh] overflow-y-auto rounded-xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-3 z-40 flex flex-col gap-3 animate-slide-up">
                {/* Active Notification Status */}
                <button
                  type="button"
                  onClick={() => {
                    setMonthOpen(false);
                    navigate('budgets');
                  }}
                  className={`w-full rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-left text-xs font-semibold transition-opacity hover:opacity-90 ${
                    activeAlertCount > 0
                      ? 'bg-warning-container text-on-warning-container'
                      : 'bg-success-container text-on-success-container'
                  }`}
                >
                  <span className="truncate">
                    {activeAlertCount > 0
                      ? `${activeAlertCount} ${t.activeAlerts}`
                      : t.allBudgetsOnTrack}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] opacity-90 shrink-0 tabular-nums">
                    {activeAlertCount > 0 ? t.view : 'OK'}
                  </span>
                </button>

                {/* Month Picker */}
                <div className="grid grid-cols-4 gap-1">
                  {MONTH_OPTIONS.map((m) => {
                    const isActiveMonth = selectedMonth === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSelectedMonth(m);
                          setSelectedFilterDay(null);
                        }}
                        className={`min-h-[34px] px-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          isActiveMonth
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest'
                        }`}
                      >
                        {formatMonthYear(m).split(' ')[0]}
                      </button>
                    );
                  })}
                </div>

                {/* All Days Option */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFilterDay(null);
                    setMonthOpen(false);
                  }}
                  className={`w-full min-h-[38px] px-3 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                    selectedFilterDay === null
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container border-light-primary/30 dark:border-dark-primary/30 text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-highest'
                  }`}
                >
                  <span className="truncate">
                    {t.allDays} · {formatFullMonthYear(selectedMonth)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] tabular-nums shrink-0 opacity-85">
                    {monthSelectorMeta.daysInMonth}d
                    {selectedFilterDay === null && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                </button>

                {/* All Individual Days Grid */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {t.selectDayIn} · {formatMonthYear(selectedMonth).split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-light-outline dark:text-dark-outline tabular-nums">
                      1–{monthSelectorMeta.daysInMonth}
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((wd, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold text-light-outline dark:text-dark-outline py-0.5"
                      >
                        {wd}
                      </span>
                    ))}
                    {monthSelectorMeta.cells.map((cell, idx) => {
                      if (!cell.day || !cell.dateStr) {
                        return <span key={`m-empty-${idx}`} className="h-8" />;
                      }
                      const isToday = cell.dateStr === DEFAULT_REFERENCE_DATE;
                      const isSelected = cell.dateStr === selectedFilterDay;
                      const hasTx = monthSelectorMeta.txDates.has(cell.dateStr);
                      const hasBill = monthSelectorMeta.billDays.has(cell.day);
                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          onClick={() => {
                            setSelectedFilterDay(cell.dateStr!);
                            setMonthOpen(false);
                          }}
                          aria-label={`${formatShortDate(cell.dateStr)}${hasTx ? ', has transactions' : ''}${hasBill ? ', bill due' : ''}`}
                          className={`relative h-8 w-8 mx-auto rounded-full text-xs font-semibold tabular-nums inline-flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                              : isToday
                              ? 'ring-1 ring-light-primary dark:ring-dark-primary text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                              : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                          }`}
                        >
                          {cell.day}
                          {(hasTx || hasBill) && (
                            <span
                              className={`w-1 h-1 rounded-full absolute bottom-1 ${
                                isSelected
                                  ? 'bg-light-on-primary dark:bg-dark-on-primary'
                                  : hasBill
                                  ? 'bg-warning'
                                  : 'bg-light-primary dark:bg-dark-primary'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Language Switcher Icon */}
          <LanguageSwitcher
            variant="icon"
            onOpenChange={(open) => {
              if (open) {
                setMonthOpen(false);
                setNotifOpen(false);
              }
            }}
          />

          {/* Notifications Trigger */}
          <div ref={notifMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => {
                  const next = !v;
                  if (next) setCalendarMonth(selectedMonth);
                  return next;
                });
                setMonthOpen(false);
              }}
              aria-label="Notifications and calendar"
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              {alerts.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-light-error absolute top-2.5 right-2.5" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-[min(328px,calc(100vw-2rem))] max-h-[78vh] overflow-y-auto rounded-xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-3.5 z-40 flex flex-col gap-3.5 animate-slide-up">
                {/* Inline Calendar */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                      <CalendarIcon className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                      {formatFullMonthYear(calendarMonth)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Previous month"
                        onClick={() => shiftCalendarMonth(-1)}
                        className="w-7 h-7 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next month"
                        onClick={() => shiftCalendarMonth(1)}
                        className="w-7 h-7 rounded-full inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((wd, i) => (
                      <span
                        key={i}
                        className="text-[11px] font-semibold text-light-outline dark:text-dark-outline py-0.5"
                      >
                        {wd}
                      </span>
                    ))}
                    {calendarMeta.cells.map((cell, idx) => {
                      if (!cell.day || !cell.dateStr) {
                        return <span key={`empty-${idx}`} className="h-8" />;
                      }
                      const isToday = cell.dateStr === DEFAULT_REFERENCE_DATE;
                      const isSelected = cell.dateStr === selectedDay;
                      const hasTx = calendarMeta.txDates.has(cell.dateStr);
                      const hasBill = calendarMeta.billDays.has(cell.day);
                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          onClick={() => setSelectedDay(cell.dateStr!)}
                          aria-label={`${formatShortDate(cell.dateStr)}${hasTx ? ', has transactions' : ''}${hasBill ? ', bill due' : ''}`}
                          className={`relative h-8 w-8 mx-auto rounded-full text-xs font-semibold tabular-nums inline-flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                              : isToday
                              ? 'ring-1 ring-light-primary dark:ring-dark-primary text-light-primary dark:text-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                              : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                          }`}
                        >
                          {cell.day}
                          {(hasTx || hasBill) && (
                            <span
                              className={`w-1 h-1 rounded-full absolute bottom-1 ${
                                isSelected
                                  ? 'bg-light-on-primary dark:bg-dark-on-primary'
                                  : hasBill
                                  ? 'bg-warning'
                                  : 'bg-light-primary dark:bg-dark-primary'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Date Summary */}
                  <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high p-2.5 flex flex-col gap-1.5 border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formatShortDate(selectedDay)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('add-expense', { txType: 'expense' });
                        }}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-light-primary dark:text-dark-primary hover:underline"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                        Add
                      </button>
                    </div>
                    {selectedDayTransactions.length === 0 && selectedDayBills.length === 0 ? (
                      <p className="text-[11px] text-light-outline dark:text-dark-outline">
                        No transactions or bills due.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {selectedDayBills.map((bill) => (
                          <div
                            key={bill.id}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="text-warning font-semibold truncate">
                              Bill: {bill.title}
                            </span>
                            <span className="font-semibold text-warning tabular-nums shrink-0">
                              {formatMoney(bill.amount, profile.currency)}
                            </span>
                          </div>
                        ))}
                        {selectedDayTransactions.slice(0, 3).map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="text-light-on-surface dark:text-dark-on-surface truncate">
                              {tx.title}
                            </span>
                            <span
                              className={`font-semibold tabular-nums shrink-0 ${
                                tx.type === 'income'
                                  ? 'text-success dark:text-dark-primary'
                                  : 'text-light-error dark:text-dark-error'
                              }`}
                            >
                              {formatMoney(tx.amount, profile.currency, { type: tx.type })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-px bg-light-outline-variant dark:bg-dark-outline-variant" />

                {/* Budget Alerts */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {t.budgetAlerts}
                  </span>
                  {alerts.length === 0 ? (
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-1">
                      All categories are comfortably within limit.
                    </p>
                  ) : (
                    alerts.map((a, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('budgets');
                        }}
                        className="text-left rounded-md bg-warning-container text-on-warning-container p-2.5 flex flex-col gap-0.5 hover:opacity-90 transition-opacity"
                      >
                        <span className="text-xs font-semibold">{a.title}</span>
                        <span className="text-xs tabular-nums opacity-90">{a.detail}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* First-time Cloud Account Starter Data Prompt */}
      {isCloudSynced && transactions.length === 0 && !profile.seededDemo && (
        <div className="rounded-lg bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">Your cloud account is ready</span>
              <span className="text-xs opacity-90">
                Add your first transaction or load sample December 2026 data to explore charts and budgets right away.
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleLoadStarter()}
            className="min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold shrink-0 whitespace-nowrap disabled:opacity-60"
          >
            {seeding ? 'Loading…' : 'Load Sample Data'}
          </button>
        </div>
      )}

      {/* Primary Hero Grid: Balance Card + Quick Actions / Spending */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Total Balance Hero Card */}
        <section
          aria-label="Financial Overview"
          className="lg:col-span-7 rounded-lg bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container p-5 lg:p-6 shadow-sm flex flex-col justify-between gap-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold opacity-90">
                {selectedFilterDay ? `${formatShortDate(selectedFilterDay)} ${t.netForDay}` : t.totalBalance}
              </span>
              <p className="font-headline text-3xl lg:text-4xl font-extrabold tabular-nums tracking-tight">
                {formatMoney(totals.balance, profile.currency)}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-semibold tabular-nums whitespace-nowrap shrink-0">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              +12.4%
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-light-on-primary/20">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-xs font-semibold opacity-85">{t.income}</span>
              <span className="font-headline text-base lg:text-lg font-semibold tabular-nums truncate">
                {formatMoney(totals.income, profile.currency)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-xs font-semibold opacity-85">{t.expenses}</span>
              <span className="font-headline text-base lg:text-lg font-semibold tabular-nums truncate">
                {formatMoney(totals.expense, profile.currency)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-xs font-semibold opacity-85">{t.savings}</span>
              <span className="font-headline text-base lg:text-lg font-semibold tabular-nums truncate">
                {formatMoney(totals.savings, profile.currency)}
              </span>
            </div>
          </div>
        </section>

        {/* Right Column on Desktop: Quick Actions + Monthly Spending */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <section className="grid grid-cols-2 gap-3" aria-label="Quick Actions">
            <button
              type="button"
              onClick={() => navigate('add-expense', { txType: 'expense' })}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-sm font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
            >
              <MinusCircle className="w-5 h-5 text-light-error dark:text-dark-error shrink-0" aria-hidden="true" />
              {t.addExpense}
            </button>
            <button
              type="button"
              onClick={() => navigate('add-expense', { txType: 'income' })}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <PlusCircle className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              {t.addIncome}
            </button>
          </section>

          <article className="flex-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 lg:p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-3">
            <header className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                  {t.monthlySpending}
                </h2>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {formatMoney(monthTotals.expense, profile.currency)} {t.ofWord}{' '}
                  {formatMoney(monthlyBudgetTotal, profile.currency)} {t.budgetWord}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                  budgetPct >= 90
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {budgetPct}% {t.used}
              </span>
            </header>
            <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  budgetPct >= 90 ? 'bg-warning' : 'bg-light-primary dark:bg-dark-primary'
                }`}
                style={{ width: `${budgetPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {budgetRemaining >= 0
                  ? `${formatMoney(budgetRemaining, profile.currency)} ${t.left}`
                  : `${formatMoney(Math.abs(budgetRemaining), profile.currency)} ${t.over}`}
              </span>
              <button
                type="button"
                onClick={() => navigate('budgets')}
                className="font-semibold text-light-primary dark:text-dark-primary hover:underline"
              >
                {t.navBudgets}
              </button>
            </div>
          </article>
        </div>
      </div>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Income vs Expense Mini Bar Chart */}
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 lg:p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
              {t.incomeVsExpense}
            </h2>
            <button
              type="button"
              onClick={() => navigate('reports')}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              {t.navReports}
            </button>
          </header>

          <div className="flex items-end justify-between gap-3 h-36 pt-2">
            {barData.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                onMouseEnter={() => setHoveredMonthIdx(idx)}
                onMouseLeave={() => setHoveredMonthIdx(null)}
                onClick={() => setHoveredMonthIdx((prev) => (prev === idx ? null : idx))}
                className="relative flex-1 flex flex-col items-center gap-2 h-full justify-end group"
              >
                {hoveredMonthIdx === idx && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1 rounded-md bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface text-[11px] font-mono tabular-nums whitespace-nowrap shadow-md pointer-events-none">
                    +{formatMoney(m.income, profile.currency, { compact: true })} / -
                    {formatMoney(m.expense, profile.currency, { compact: true })}
                  </div>
                )}
                <div className="w-full flex items-end justify-center gap-1.5 h-24">
                  <div
                    className="w-3.5 sm:w-5 rounded-sm bg-light-primary dark:bg-dark-primary transition-all duration-300 group-hover:opacity-90"
                    style={{ height: `${m.incomePct}%` }}
                  />
                  <div
                    className="w-3.5 sm:w-5 rounded-sm bg-light-outline-variant dark:bg-dark-outline-variant transition-all duration-300 group-hover:opacity-90"
                    style={{ height: `${m.expensePct}%` }}
                  />
                </div>
                <span
                  className={`text-xs font-semibold ${
                    m.label === activeMonthLabel
                      ? 'text-light-on-surface dark:text-dark-on-surface'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {m.label}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-primary dark:bg-dark-primary" />
              {t.income}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant" />
              {t.expense}
            </span>
          </div>
        </article>

        {/* Expense Category Donut & Top Categories */}
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 lg:p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4">
          <header className="flex items-center justify-between">
            <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
              {t.topCategories}
            </h2>
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {formatMoney(totals.expense, profile.currency)} {t.totalWord}
            </span>
          </header>

          <div className="flex items-center gap-5 sm:gap-7 my-auto">
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-28 h-28 -rotate-90" aria-hidden="true">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="currentColor"
                  className="text-light-surface-container-high dark:text-dark-surface-container-high"
                  strokeWidth="5"
                />
                {donutSegments.map((seg, i) => {
                  const strokeClass =
                    i === 0
                      ? 'text-light-primary dark:text-dark-primary'
                      : i === 1
                      ? 'text-warning'
                      : 'text-light-secondary dark:text-dark-secondary';
                  return (
                    <circle
                      key={seg.category}
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="currentColor"
                      className={strokeClass}
                      strokeWidth="5"
                      strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
                      strokeDashoffset={-seg.offset}
                    />
                  );
                })}
              </svg>
              <span className="absolute text-xs font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {selectedFilterDay
                  ? formatShortDate(selectedFilterDay)
                  : formatMonthYear(selectedMonth).split(' ')[0]}
              </span>
            </div>

            <div className="flex-1 flex flex-col gap-3 min-w-0">
              {topCategories.length === 0 ? (
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedFilterDay
                    ? `${t.noExpensesYet} (${formatShortDate(selectedFilterDay)})`
                    : t.noExpensesYet}
                </p>
              ) : (
                topCategories.map(([cat, amount], idx) => {
                  const dotColor =
                    idx === 0
                      ? 'bg-light-primary dark:bg-dark-primary'
                      : idx === 1
                      ? 'bg-warning'
                      : CATEGORY_STYLES[cat]?.dotClass || 'bg-light-secondary';
                  return (
                    <div key={cat} className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs sm:text-sm text-light-on-surface dark:text-dark-on-surface min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotColor}`} />
                        <span className="truncate">{translateCategory(cat, language)}</span>
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
                        {formatMoney(amount, profile.currency)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </article>
      </section>

      {/* Recent Transactions */}
      <section className="flex flex-col gap-3" aria-label="Recent Transactions">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface truncate">
            {selectedFilterDay
              ? `${t.transactionsTitle} · ${formatShortDate(selectedFilterDay)}`
              : t.recentTransactions}
          </h2>
          <div className="flex items-center gap-3 shrink-0">
            {selectedFilterDay && (
              <button
                type="button"
                onClick={() => setSelectedFilterDay(null)}
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline whitespace-nowrap"
              >
                {t.allDays}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('transactions')}
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              {t.seeAll}
            </button>
          </div>
        </div>

        {recentTx.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.noTxFor}{' '}
              {selectedFilterDay
                ? formatShortDate(selectedFilterDay)
                : formatFullMonthYear(selectedMonth)}
            </p>
            <div className="flex items-center gap-2">
              {selectedFilterDay && (
                <button
                  type="button"
                  onClick={() => setSelectedFilterDay(null)}
                  className="min-h-[40px] px-4 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface text-xs font-semibold"
                >
                  {t.showAllDays}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('add-expense', { txType: 'expense' })}
                className="min-h-[40px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
              >
                {t.addTransaction}
              </button>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
            {recentTx.map((tx) => {
              const dateLabel =
                tx.date === '2026-12-18'
                  ? `Today, ${formatTime12h(tx.time)}`
                  : tx.date === '2026-12-17'
                  ? 'Yesterday'
                  : formatShortDate(tx.date);
              return (
                <li key={tx.id}>
                  <button
                    type="button"
                    onClick={() => navigate('add-expense', { editTx: tx })}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIconBadge category={tx.category} />
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {tx.title}
                        </span>
                        <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {dateLabel} · {tx.paymentMethod}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-semibold tabular-nums shrink-0 ${
                        tx.type === 'income'
                          ? 'text-success dark:text-dark-primary'
                          : 'text-light-error dark:text-dark-error'
                      }`}
                    >
                      {formatMoney(tx.amount, profile.currency, { type: tx.type })}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
