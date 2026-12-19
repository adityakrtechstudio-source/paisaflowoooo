import type {
  BudgetPeriod,
  CurrencyCode,
  ExpenseCategory,
  PaymentMethod,
  TransactionCategory,
  TransactionType,
} from '../types';

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_REGEX = /^\d{2}:\d{2}$/;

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

export function makeSafeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '-');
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
  if (!DATE_REGEX.test(input.date)) {
    return 'Use YYYY-MM-DD date format.';
  }
  if (!TIME_REGEX.test(input.time)) {
    return 'Use HH:MM time format.';
  }
  if (input.notes.trim().length > 240) {
    return 'Notes must be 240 characters or shorter.';
  }
  return null;
}

export function validateBudget(category: ExpenseCategory, limit: number, period: BudgetPeriod): string | null {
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

export function validateGoal(name: string, targetAmount: number, currentAmount: number, deadline: string): string | null {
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
  if (!DATE_REGEX.test(deadline)) {
    return 'Use YYYY-MM-DD date format.';
  }
  return null;
}
