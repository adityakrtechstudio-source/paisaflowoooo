import type {
  BudgetPeriod,
  CurrencyCode,
  ExpenseCategory,
  PaymentMethod,
  TransactionCategory,
  TransactionType,
} from '../types';

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Groceries',
  'Food & Dining',
  'Rent & Home',
  'Shopping',
  'Transportation',
  'Bills & Utilities',
  'Health',
  'Entertainment',
  'Other',
];

export const INCOME_CATEGORIES: TransactionCategory[] = [
  'Salary',
  'Freelance',
  'Investments',
  'Other',
];

export const ALL_TX_CATEGORIES: TransactionCategory[] = [
  ...EXPENSE_CATEGORIES,
  'Salary',
  'Freelance',
  'Investments',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
];

export const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP'];
export const BUDGET_PERIODS: BudgetPeriod[] = ['monthly', 'weekly'];

export function isValidCalendarDate(dateStr: string): boolean {
  if (!DATE_REGEX.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

export function makeSafeDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 12)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${randomPart}`.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
}

export function validateTransaction(input: {
  type: TransactionType;
  amount: number;
  title: string;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  date: string;
  time: string;
  notes: string;
}): string | null {
  if (input.type !== 'expense' && input.type !== 'income') {
    return 'Select expense or income.';
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0 || input.amount > 100000000) {
    return 'Enter a valid amount greater than zero.';
  }
  const titleLen = input.title.trim().length;
  if (titleLen < 1 || titleLen > 80) {
    return 'Title must be between 1 and 80 characters.';
  }
  if (!ALL_TX_CATEGORIES.includes(input.category)) {
    return 'Select a valid category.';
  }
  if (!PAYMENT_METHODS.includes(input.paymentMethod)) {
    return 'Select a valid payment method.';
  }
  if (!isValidCalendarDate(input.date)) {
    return 'Enter a valid YYYY-MM-DD date.';
  }
  if (!TIME_REGEX.test(input.time)) {
    return 'Enter a valid 24-hour HH:MM time.';
  }
  if (input.notes.trim().length > 240) {
    return 'Notes must be 240 characters or shorter.';
  }
  return null;
}

export function validateBudget(
  category: ExpenseCategory,
  limit: number,
  period: BudgetPeriod
): string | null {
  if (!EXPENSE_CATEGORIES.includes(category)) {
    return 'Select a valid expense category.';
  }
  if (!Number.isFinite(limit) || limit <= 0 || limit > 100000000) {
    return 'Budget limit must be greater than zero.';
  }
  if (!BUDGET_PERIODS.includes(period)) {
    return 'Select monthly or weekly.';
  }
  return null;
}

export function validateGoal(
  name: string,
  targetAmount: number,
  currentAmount: number,
  deadline: string
): string | null {
  const len = name.trim().length;
  if (len < 1 || len > 60) {
    return 'Goal name must be between 1 and 60 characters.';
  }
  if (!Number.isFinite(targetAmount) || targetAmount <= 0 || targetAmount > 1000000000) {
    return 'Target must be greater than zero.';
  }
  if (!Number.isFinite(currentAmount) || currentAmount < 0 || currentAmount > 1000000000) {
    return 'Saved amount must be zero or more.';
  }
  if (!isValidCalendarDate(deadline)) {
    return 'Enter a valid YYYY-MM-DD date.';
  }
  return null;
}

export function validateRecurringBill(input: {
  title: string;
  amount: number;
  category: ExpenseCategory;
  dueDay: number;
  paymentMethod: PaymentMethod;
  active: boolean;
}): string | null {
  const len = input.title.trim().length;
  if (len < 1 || len > 80) {
    return 'Bill title must be between 1 and 80 characters.';
  }
  if (!Number.isFinite(input.amount) || input.amount <= 0 || input.amount > 100000000) {
    return 'Enter a valid amount greater than zero.';
  }
  if (!EXPENSE_CATEGORIES.includes(input.category)) {
    return 'Select a valid expense category.';
  }
  if (!Number.isFinite(input.dueDay) || input.dueDay < 1 || input.dueDay > 31) {
    return 'Due day must be between 1 and 31.';
  }
  if (!PAYMENT_METHODS.includes(input.paymentMethod)) {
    return 'Select a valid payment method.';
  }
  if (typeof input.active !== 'boolean') {
    return 'Invalid recurring bill status.';
  }
  return null;
}
