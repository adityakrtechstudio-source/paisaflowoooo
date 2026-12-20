import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, QrCode, Trash2 } from 'lucide-react';
import { CATEGORY_STYLES } from '../components/CategoryMeta';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { DEFAULT_REFERENCE_DATE } from '../data/seedData';
import type { PaymentMethod, TransactionCategory, TransactionType } from '../types';
import {
  CURRENCY_META,
  convertFromInr,
  convertToInr,
} from '../utils/format';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../utils/validation';
import { translateCategory } from '../utils/i18n';

export function AddExpenseScreen() {
  const {
    navigate,
    previousScreen,
    draftTxType,
    editingTx,
    saveTransaction,
    deleteTransaction,
    profile,
    language,
    t,
  } = usePaisaFlow();

  const [type, setType] = useState<TransactionType>(editingTx?.type ?? draftTxType);
  const [amountStr, setAmountStr] = useState(() =>
    editingTx ? String(convertFromInr(editingTx.amount, profile.currency)) : ''
  );
  const [title, setTitle] = useState(editingTx?.title ?? '');
  const [category, setCategory] = useState<TransactionCategory>(
    editingTx?.category ?? (draftTxType === 'income' ? 'Salary' : 'Groceries')
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(editingTx?.paymentMethod ?? 'UPI');
  const [date, setDate] = useState(editingTx?.date ?? DEFAULT_REFERENCE_DATE);
  const [time, setTime] = useState(editingTx?.time ?? '10:15');
  const [notes, setNotes] = useState(editingTx?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingTx) {
      setType(editingTx.type);
      setAmountStr(String(convertFromInr(editingTx.amount, profile.currency)));
      setTitle(editingTx.title);
      setCategory(editingTx.category);
      setPaymentMethod(editingTx.paymentMethod);
      setDate(editingTx.date);
      setTime(editingTx.time);
      setNotes(editingTx.notes);
    }
  }, [editingTx, profile.currency]);

  useEffect(() => {
    const allowed = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!allowed.includes(category)) {
      setCategory(allowed[0]);
    }
  }, [type, category]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const currencySymbol = CURRENCY_META[profile.currency].symbol;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedAmount = Number(amountStr);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }
    // Convert display currency input back to base INR if user switched currency
    const inrAmount = convertToInr(parsedAmount, profile.currency);

    setSubmitting(true);
    try {
      const validationError = await saveTransaction(
        {
          type,
          amount: inrAmount,
          title,
          category,
          paymentMethod,
          date,
          time,
          notes,
        },
        editingTx?.id
      );
      if (validationError) {
        setError(validationError);
        return;
      }
      navigate(previousScreen === 'add-expense' ? 'home' : previousScreen);
    } catch {
      setError('Could not save transaction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingTx) return;
    setSubmitting(true);
    try {
      await deleteTransaction(editingTx.id);
      navigate(previousScreen === 'add-expense' ? 'transactions' : previousScreen);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-light-background dark:bg-dark-background flex flex-col">
      {/* Top Contextual Header */}
      <header className="sticky top-0 z-20 bg-light-background/95 dark:bg-dark-background/95 backdrop-blur-md px-4 sm:px-6 pt-4 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(previousScreen === 'add-expense' ? 'home' : previousScreen)}
            aria-label="Go back"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
            {editingTx ? t.editTransaction : t.addTransaction}
          </h1>
          {editingTx ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleDelete()}
              aria-label="Delete transaction"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container hover:opacity-90 transition-opacity"
            >
              <Trash2 className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <div className="w-11" aria-hidden="true" />
          )}
        </div>
      </header>

      <main className="px-4 sm:px-6 py-5 flex-1">
        <form onSubmit={(e) => void handleSubmit(e)} className="max-w-xl mx-auto flex flex-col gap-5">
          {/* Expense / Income Segmented Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`min-h-[40px] rounded-full text-sm font-semibold transition-colors ${
                type === 'expense'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {t.expense}
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`min-h-[40px] rounded-full text-sm font-semibold transition-colors ${
                type === 'income'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {t.income}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg px-4 py-3 text-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container"
            >
              {error}
            </div>
          )}

          {/* Amount Entry Card */}
          <section className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low p-5 border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center gap-1">
            <label
              htmlFor="tx-amount"
              className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              {t.enterAmount} ({profile.currency})
            </label>
            <div className="flex items-baseline justify-center gap-1">
              <span className="font-headline text-2xl font-bold text-light-primary dark:text-dark-primary">
                {currencySymbol}
              </span>
              <input
                id="tx-amount"
                type="number"
                step="any"
                min="0"
                required
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                inputMode="decimal"
                placeholder="0"
                aria-label={`Amount in ${profile.currency}`}
                className="w-44 text-center bg-transparent border-0 p-0 font-headline text-4xl font-extrabold text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline tabular-nums focus:outline-none focus:ring-0"
              />
            </div>
          </section>

          {/* Title */}
          <label className="flex flex-col gap-1.5 w-full">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              {t.titleLabel}
            </span>
            <input
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Swiggy, Metro, Rent"
              className="w-full min-h-[48px] px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          {/* Category Selector Chips */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              {t.category}
            </span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const Icon = CATEGORY_STYLES[cat]?.icon;
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {Icon && (
                      <Icon
                        className={`w-4 h-4 ${
                          active ? '' : 'text-light-primary dark:text-dark-primary'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{translateCategory(cat, language)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Method Chips */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              {t.paymentMethod}
            </span>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm;
                return (
                  <button
                    key={pm}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaymentMethod(pm)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {pm === 'UPI' && <QrCode className="w-4 h-4" aria-hidden="true" />}
                    <span>{pm}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                {t.dateLabel}
              </span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                {t.timeLabel}
              </span>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-sm"
              />
            </label>
          </div>

          {/* Notes */}
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              {t.notesOptional}
            </span>
            <input
              type="text"
              maxLength={240}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a short note..."
              className="w-full min-h-[48px] px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center w-full min-h-[48px] mt-2 px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm transition-colors hover:bg-light-primary-container disabled:opacity-60"
          >
            {submitting
              ? t.saving
              : editingTx
              ? `${t.updateLabel} ${type === 'income' ? t.income : t.expense}`
              : `${t.saveLabel} ${type === 'income' ? t.income : t.expense}`}
          </button>
        </form>
      </main>
    </div>
  );
}
