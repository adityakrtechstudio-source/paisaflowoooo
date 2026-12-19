import {
  Briefcase,
  Car,
  Film,
  HeartPulse,
  Home,
  Landmark,
  MoreHorizontal,
  ShoppingBag,
  ShoppingBasket,
  TrendingUp,
  Utensils,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { TransactionCategory } from '../types';

export interface CategoryStyle {
  icon: LucideIcon;
  containerClass: string;
  textClass: string;
  strokeHexLight: string;
  strokeHexDark: string;
  dotClass: string;
}

export const CATEGORY_STYLES: Record<TransactionCategory, CategoryStyle> = {
  Groceries: {
    icon: ShoppingBasket,
    containerClass:
      'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container',
    textClass: 'text-light-primary dark:text-dark-primary',
    strokeHexLight: '#047857',
    strokeHexDark: '#7BD8B1',
    dotClass: 'bg-light-primary dark:bg-dark-primary',
  },
  'Food & Dining': {
    icon: Utensils,
    containerClass: 'bg-warning-container text-on-warning-container',
    textClass: 'text-warning',
    strokeHexLight: '#B45309',
    strokeHexDark: '#F59E0B',
    dotClass: 'bg-warning',
  },
  'Rent & Home': {
    icon: Home,
    containerClass:
      'bg-light-primary-container/15 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary',
    textClass: 'text-light-primary dark:text-dark-primary',
    strokeHexLight: '#005D42',
    strokeHexDark: '#7BD8B1',
    dotClass: 'bg-light-primary dark:bg-dark-primary',
  },
  Shopping: {
    icon: ShoppingBag,
    containerClass:
      'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container',
    textClass: 'text-light-secondary dark:text-dark-secondary',
    strokeHexLight: '#446556',
    strokeHexDark: '#AACFBC',
    dotClass: 'bg-light-secondary dark:bg-dark-secondary',
  },
  Transportation: {
    icon: Car,
    containerClass:
      'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface',
    textClass: 'text-light-primary dark:text-dark-primary',
    strokeHexLight: '#64748B',
    strokeHexDark: '#94A3B8',
    dotClass: 'bg-light-outline dark:bg-dark-outline',
  },
  'Bills & Utilities': {
    icon: Zap,
    containerClass:
      'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary',
    textClass: 'text-light-primary dark:text-dark-primary',
    strokeHexLight: '#0F766E',
    strokeHexDark: '#5EEAD4',
    dotClass: 'bg-light-primary-container',
  },
  Health: {
    icon: HeartPulse,
    containerClass:
      'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container',
    textClass: 'text-light-tertiary dark:text-dark-tertiary',
    strokeHexLight: '#863933',
    strokeHexDark: '#FFB4AC',
    dotClass: 'bg-light-tertiary dark:bg-dark-tertiary',
  },
  Entertainment: {
    icon: Film,
    containerClass:
      'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant',
    textClass: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    strokeHexLight: '#475569',
    strokeHexDark: '#CBD5E1',
    dotClass: 'bg-light-outline',
  },
  Salary: {
    icon: Landmark,
    containerClass: 'bg-success-container text-on-success-container',
    textClass: 'text-success',
    strokeHexLight: '#047857',
    strokeHexDark: '#7BD8B1',
    dotClass: 'bg-success',
  },
  Freelance: {
    icon: Briefcase,
    containerClass: 'bg-success-container text-on-success-container',
    textClass: 'text-success',
    strokeHexLight: '#047857',
    strokeHexDark: '#7BD8B1',
    dotClass: 'bg-success',
  },
  Investments: {
    icon: TrendingUp,
    containerClass: 'bg-success-container text-on-success-container',
    textClass: 'text-success',
    strokeHexLight: '#047857',
    strokeHexDark: '#7BD8B1',
    dotClass: 'bg-success',
  },
  Other: {
    icon: MoreHorizontal,
    containerClass:
      'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant',
    textClass: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    strokeHexLight: '#64748B',
    strokeHexDark: '#94A3B8',
    dotClass: 'bg-light-outline',
  },
};

export function CategoryIconBadge({
  category,
  size = 'md',
}: {
  category: TransactionCategory;
  size?: 'sm' | 'md';
}) {
  const meta = CATEGORY_STYLES[category] ?? CATEGORY_STYLES.Other;
  const Icon = meta.icon;
  const dim = size === 'sm' ? 'w-8 h-8 rounded-sm' : 'w-10 h-10 rounded-md';
  const iconDim = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <span className={`${dim} ${meta.containerClass} inline-flex items-center justify-center shrink-0`}>
      <Icon className={iconDim} aria-hidden="true" />
    </span>
  );
}
