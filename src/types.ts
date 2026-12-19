export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'transactions'
  | 'budgets'
  | 'reports'
  | 'profile'
  | 'add-expense';

export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Groceries'
  | 'Food & Dining'
  | 'Rent & Home'
  | 'Shopping'
  | 'Transportation'
  | 'Bills & Utilities'
  | 'Health'
  | 'Entertainment'
  | 'Other';

export type IncomeCategory = 'Salary' | 'Freelance' | 'Investments' | 'Other';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export type PaymentMethod =
  | 'UPI'
  | 'Cash'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type ThemeMode = 'light' | 'dark';

export type LanguageCode = 'en' | 'hi' | 'bho' | 'mai' | 'bn';

export type BudgetPeriod = 'monthly' | 'weekly';

export type ReportPeriod = 'monthly' | 'weekly' | 'yearly';

export interface TransactionRecord {
  id: string;
  ownerId: string;
  type: TransactionType;
  amount: number;
  title: string;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BudgetRecord {
  id: string;
  ownerId: string;
  category: ExpenseCategory;
  limit: number;
  period: BudgetPeriod;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavingsGoalRecord {
  id: string;
  ownerId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RecurringBillRecord {
  id: string;
  ownerId: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  dueDay: number;
  paymentMethod: PaymentMethod;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfileRecord {
  ownerId: string;
  displayName: string;
  email: string;
  phone: string;
  currency: CurrencyCode;
  theme: ThemeMode;
  pinEnabled: boolean;
  monthlyBudgetLimit: number;
  seededDemo: boolean;
  photoURL?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HistoricalMonthPoint {
  label: string;
  income: number;
  expense: number;
}
