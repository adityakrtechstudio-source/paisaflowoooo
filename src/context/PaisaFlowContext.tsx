import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEMO_PROFILE,
  GENERATED_IMAGES,
  createStarterBudgets,
  createStarterGoals,
  createStarterRecurring,
  createStarterTransactions,
} from '../data/seedData';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type {
  BudgetPeriod,
  BudgetRecord,
  CurrencyCode,
  ExpenseCategory,
  LanguageCode,
  PaymentMethod,
  RecurringBillRecord,
  SavingsGoalRecord,
  ScreenId,
  ThemeMode,
  TransactionCategory,
  TransactionRecord,
  TransactionType,
  UserProfileRecord,
} from '../types';
import { LANGUAGE_META, TRANSLATIONS, type Translations } from '../utils/i18n';
import { makeSafeDocId, validateBudget, validateGoal, validateRecurringBill, validateTransaction } from '../utils/validation';

interface LocalStateSnapshot {
  transactions: TransactionRecord[];
  budgets: BudgetRecord[];
  goals: SavingsGoalRecord[];
  recurring: RecurringBillRecord[];
  profile: UserProfileRecord;
}

const STORAGE_KEY = 'paisaflow_local_state_v1';
const THEME_KEY = 'paisaflow_theme_v1';
const LANG_KEY = 'paisaflow_lang_v1';

function loadInitialLocalState(): LocalStateSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalStateSnapshot>;
      if (parsed.transactions && parsed.budgets && parsed.goals && parsed.recurring && parsed.profile) {
        return parsed as LocalStateSnapshot;
      }
    }
  } catch {
    // Fallback to starter snapshot
  }

  return {
    transactions: createStarterTransactions('demo-user'),
    budgets: createStarterBudgets('demo-user'),
    goals: createStarterGoals('demo-user'),
    recurring: createStarterRecurring('demo-user'),
    profile: DEMO_PROFILE,
  };
}

interface AddTransactionInput {
  type: TransactionType;
  amount: number;
  title: string;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  date: string;
  time: string;
  notes: string;
}

interface PaisaFlowContextValue {
  screen: ScreenId;
  navigate: (next: ScreenId, options?: { txType?: TransactionType; editTx?: TransactionRecord | null }) => void;
  previousScreen: ScreenId;
  draftTxType: TransactionType;
  editingTx: TransactionRecord | null;
  clearEditingTx: () => void;

  theme: ThemeMode;
  toggleTheme: () => void;

  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;

  selectedMonth: string;
  setSelectedMonth: (monthKey: string) => void;

  user: User | null;
  authReady: boolean;
  isCloudSynced: boolean;
  isAuthBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  enterPreviewMode: () => void;
  logOut: () => Promise<void>;

  profile: UserProfileRecord;
  transactions: TransactionRecord[];
  budgets: BudgetRecord[];
  goals: SavingsGoalRecord[];
  recurring: RecurringBillRecord[];
  isLoadingData: boolean;
  toast: string | null;
  showToast: (msg: string) => void;

  saveTransaction: (input: AddTransactionInput, existingId?: string) => Promise<string | null>;
  deleteTransaction: (id: string) => Promise<void>;
  saveBudget: (category: ExpenseCategory, limitAmount: number, period: BudgetPeriod, existingId?: string) => Promise<string | null>;
  deleteBudget: (id: string) => Promise<void>;
  saveGoal: (name: string, targetAmount: number, currentAmount: number, deadline: string, existingId?: string) => Promise<string | null>;
  deleteGoal: (id: string) => Promise<void>;
  toggleRecurring: (bill: RecurringBillRecord) => Promise<void>;
  saveRecurring: (input: Omit<RecurringBillRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  deleteRecurring: (id: string) => Promise<void>;
  updatePreferences: (patch: Partial<Pick<UserProfileRecord, 'displayName' | 'phone' | 'currency' | 'theme' | 'pinEnabled' | 'monthlyBudgetLimit'>>) => Promise<void>;
  loadSampleDataIntoCloud: () => Promise<void>;
}

const PaisaFlowContext = createContext<PaisaFlowContextValue | null>(null);

export function PaisaFlowProvider({ children }: { children: ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');
  const [draftTxType, setDraftTxType] = useState<TransactionType>('expense');
  const [editingTx, setEditingTx] = useState<TransactionRecord | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // default light
    }
    return 'light';
  });

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'bho' || saved === 'mai' || saved === 'bn') {
        return saved;
      }
    } catch {
      // default English
    }
    return 'en';
  });

  const [localState, setLocalState] = useState<LocalStateSnapshot>(() => loadInitialLocalState());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const [cloudProfile, setCloudProfile] = useState<UserProfileRecord | null>(null);
  const [cloudTransactions, setCloudTransactions] = useState<TransactionRecord[]>([]);
  const [cloudBudgets, setCloudBudgets] = useState<BudgetRecord[]>([]);
  const [cloudGoals, setCloudGoals] = useState<SavingsGoalRecord[]>([]);
  const [cloudRecurring, setCloudRecurring] = useState<RecurringBillRecord[]>([]);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Sync <html lang="..."> and persist language preference
  useEffect(() => {
    document.documentElement.lang = LANGUAGE_META[language].htmlLang;
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  // Persist local preview state
  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localState));
    } catch {
      // ignore storage errors
    }
  }, [localState, user]);

  // Ensure signed-in user profile document exists in Firestore
  const ensureUserProfileDoc = useCallback(async (u: User) => {
    const ref = doc(db, 'users', u.uid);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        const newProfile = {
          ownerId: u.uid,
          displayName: (u.displayName || 'PaisaFlow User').slice(0, 80),
          email: (u.email || 'user@paisaflow.in').slice(0, 120),
          phone: '',
          currency: 'INR' as CurrencyCode,
          theme: 'light' as ThemeMode,
          pinEnabled: false,
          monthlyBudgetLimit: 60000,
          seededDemo: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, newProfile);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${u.uid}`);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void ensureUserProfileDoc(currentUser).catch(() => {
          setAuthError('Could not initialize your profile. Please check your connection and try again.');
        });
      } else {
        setCloudProfile(null);
        setCloudTransactions([]);
        setCloudBudgets([]);
        setCloudGoals([]);
        setCloudRecurring([]);
      }
    });
    return unsub;
  }, [ensureUserProfileDoc]);

  // Real-time Firestore listeners (strictly gated on authReady && uid, bounded with limit)
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;
    setIsLoadingData(true);

    const profileRef = doc(db, 'users', uid);
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfileRecord;
          setCloudProfile({
            ...data,
            photoURL: user?.photoURL || GENERATED_IMAGES.avatarPriya,
          });
          if (data.theme === 'dark' || data.theme === 'light') {
            setTheme(data.theme);
          }
        }
        setIsLoadingData(false);
      },
      (err) => {
        setIsLoadingData(false);
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    );

    const txPath = `users/${uid}/transactions`;
    const txQuery = query(collection(db, txPath), where('ownerId', '==', uid), limit(150));
    const unsubTx = onSnapshot(
      txQuery,
      (snap) => {
        const items: TransactionRecord[] = [];
        snap.forEach((d) => items.push({ ...(d.data() as Omit<TransactionRecord, 'id'>), id: d.id }));
        setCloudTransactions(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, txPath)
    );

    const budgetPath = `users/${uid}/budgets`;
    const budgetQuery = query(collection(db, budgetPath), where('ownerId', '==', uid), limit(50));
    const unsubBudgets = onSnapshot(
      budgetQuery,
      (snap) => {
        const items: BudgetRecord[] = [];
        snap.forEach((d) => items.push({ ...(d.data() as Omit<BudgetRecord, 'id'>), id: d.id }));
        setCloudBudgets(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, budgetPath)
    );

    const goalPath = `users/${uid}/goals`;
    const goalQuery = query(collection(db, goalPath), where('ownerId', '==', uid), limit(30));
    const unsubGoals = onSnapshot(
      goalQuery,
      (snap) => {
        const items: SavingsGoalRecord[] = [];
        snap.forEach((d) => items.push({ ...(d.data() as Omit<SavingsGoalRecord, 'id'>), id: d.id }));
        setCloudGoals(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, goalPath)
    );

    const recurringPath = `users/${uid}/recurring`;
    const recurringQuery = query(collection(db, recurringPath), where('ownerId', '==', uid), limit(40));
    const unsubRecurring = onSnapshot(
      recurringQuery,
      (snap) => {
        const items: RecurringBillRecord[] = [];
        snap.forEach((d) => items.push({ ...(d.data() as Omit<RecurringBillRecord, 'id'>), id: d.id }));
        setCloudRecurring(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, recurringPath)
    );

    return () => {
      unsubProfile();
      unsubTx();
      unsubBudgets();
      unsubGoals();
      unsubRecurring();
    };
  }, [authReady, uid, user?.photoURL]);

  const navigate = useCallback(
    (next: ScreenId, options?: { txType?: TransactionType; editTx?: TransactionRecord | null }) => {
      if (next === 'add-expense') {
        if (screen !== 'add-expense') {
          setPreviousScreen(screen === 'splash' || screen === 'onboarding' || screen === 'login' ? 'home' : screen);
        }
        setDraftTxType(options?.txType ?? options?.editTx?.type ?? 'expense');
        setEditingTx(options?.editTx ?? null);
      } else {
        setEditingTx(null);
      }
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [screen]
  );

  const clearEditingTx = useCallback(() => setEditingTx(null), []);
  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setIsAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfileDoc(cred.user);
      setScreen('home');
      showToast(`Welcome, ${cred.user.displayName || 'back'}!`);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (message.includes('unauthorized-domain')) {
        setAuthError('This domain needs to be authorized in Firebase Auth settings.');
      } else {
        setAuthError('Google sign-in failed. Please try again or continue in preview mode.');
      }
      return false;
    } finally {
      setIsAuthBusy(false);
    }
  }, [ensureUserProfileDoc, showToast]);

  const enterPreviewMode = useCallback(() => {
    setAuthError(null);
    setScreen('home');
  }, []);

  const logOut = useCallback(async () => {
    if (user) {
      await signOut(auth);
    }
    setScreen('login');
    showToast('Signed out');
  }, [user, showToast]);

  const updatePreferences = useCallback(
    async (
      patch: Partial<Pick<UserProfileRecord, 'displayName' | 'phone' | 'currency' | 'theme' | 'pinEnabled' | 'monthlyBudgetLimit'>>
    ) => {
      if (patch.theme) {
        setTheme(patch.theme);
      }
      if (user) {
        const path = `users/${user.uid}`;
        const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (typeof patch.displayName === 'string') sanitized.displayName = patch.displayName.trim().slice(0, 80) || 'PaisaFlow User';
        if (typeof patch.phone === 'string') sanitized.phone = patch.phone.trim().slice(0, 24);
        if (patch.currency) sanitized.currency = patch.currency;
        if (patch.theme) sanitized.theme = patch.theme;
        if (typeof patch.pinEnabled === 'boolean') sanitized.pinEnabled = patch.pinEnabled;
        if (typeof patch.monthlyBudgetLimit === 'number' && Number.isFinite(patch.monthlyBudgetLimit) && patch.monthlyBudgetLimit >= 0) {
          sanitized.monthlyBudgetLimit = Math.min(patch.monthlyBudgetLimit, 100000000);
        }
        try {
          await updateDoc(doc(db, path), sanitized);
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        setLocalState((prev) => {
          const nextProfile: UserProfileRecord = { ...prev.profile };
          if (typeof patch.displayName === 'string') {
            nextProfile.displayName = patch.displayName.trim().slice(0, 80) || 'PaisaFlow User';
          }
          if (typeof patch.phone === 'string') {
            nextProfile.phone = patch.phone.trim().slice(0, 24);
          }
          if (patch.currency) nextProfile.currency = patch.currency;
          if (patch.theme) nextProfile.theme = patch.theme;
          if (typeof patch.pinEnabled === 'boolean') nextProfile.pinEnabled = patch.pinEnabled;
          if (
            typeof patch.monthlyBudgetLimit === 'number' &&
            Number.isFinite(patch.monthlyBudgetLimit) &&
            patch.monthlyBudgetLimit >= 0
          ) {
            nextProfile.monthlyBudgetLimit = Math.min(patch.monthlyBudgetLimit, 100000000);
          }
          return { ...prev, profile: nextProfile };
        });
      }
    },
    [user]
  );

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    void updatePreferences({ theme: next });
  }, [theme, updatePreferences]);

  const setLanguage = useCallback(
    (next: LanguageCode) => {
      setLanguageState(next);
      showToast(TRANSLATIONS[next].languageChangedToast);
    },
    [showToast]
  );

  const t = TRANSLATIONS[language];

  const saveTransaction = useCallback(
    async (input: AddTransactionInput, existingId?: string): Promise<string | null> => {
      const error = validateTransaction(input);
      if (error) return error;

      const cleanPayload = {
        type: input.type,
        amount: Math.round(input.amount * 100) / 100,
        title: input.title.trim(),
        category: input.category,
        paymentMethod: input.paymentMethod,
        date: input.date,
        time: input.time,
        notes: input.notes.trim(),
      };

      if (user) {
        const docId = existingId || makeSafeDocId('tx');
        const path = `users/${user.uid}/transactions/${docId}`;
        try {
          if (existingId) {
            await updateDoc(doc(db, path), {
              ...cleanPayload,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, path), {
              ownerId: user.uid,
              ...cleanPayload,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          showToast(existingId ? 'Transaction updated' : `${input.type === 'income' ? 'Income' : 'Expense'} saved`);
          return null;
        } catch (err) {
          handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      } else {
        const id = existingId || makeSafeDocId('tx');
        setLocalState((prev) => {
          const exists = prev.transactions.some((t) => t.id === id);
          const record: TransactionRecord = { id, ownerId: 'demo-user', ...cleanPayload };
          return {
            ...prev,
            transactions: exists
              ? prev.transactions.map((t) => (t.id === id ? record : t))
              : [record, ...prev.transactions],
          };
        });
        showToast(existingId ? 'Transaction updated' : `${input.type === 'income' ? 'Income' : 'Expense'} saved`);
        return null;
      }
    },
    [user, showToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (user) {
        const path = `users/${user.uid}/transactions/${id}`;
        try {
          await deleteDoc(doc(db, path));
          showToast('Transaction deleted');
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      } else {
        setLocalState((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((t) => t.id !== id),
        }));
        showToast('Transaction deleted');
      }
    },
    [user, showToast]
  );

  const saveBudget = useCallback(
    async (
      category: ExpenseCategory,
      limitAmount: number,
      period: BudgetPeriod,
      existingId?: string
    ): Promise<string | null> => {
      const error = validateBudget(category, limitAmount, period);
      if (error) return error;

      const cleanLimit = Math.round(limitAmount);
      if (user) {
        const docId = existingId || makeSafeDocId('budget');
        const path = `users/${user.uid}/budgets/${docId}`;
        try {
          if (existingId) {
            await updateDoc(doc(db, path), {
              category,
              limit: cleanLimit,
              period,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, path), {
              ownerId: user.uid,
              category,
              limit: cleanLimit,
              period,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          showToast(existingId ? 'Budget updated' : 'Budget created');
          return null;
        } catch (err) {
          handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      } else {
        const id = existingId || makeSafeDocId('budget');
        setLocalState((prev) => {
          const exists = prev.budgets.some((b) => b.id === id);
          const record: BudgetRecord = { id, ownerId: 'demo-user', category, limit: cleanLimit, period };
          return {
            ...prev,
            budgets: exists ? prev.budgets.map((b) => (b.id === id ? record : b)) : [...prev.budgets, record],
          };
        });
        showToast(existingId ? 'Budget updated' : 'Budget created');
        return null;
      }
    },
    [user, showToast]
  );

  const deleteBudget = useCallback(
    async (id: string) => {
      if (user) {
        const path = `users/${user.uid}/budgets/${id}`;
        try {
          await deleteDoc(doc(db, path));
          showToast('Budget removed');
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      } else {
        setLocalState((prev) => ({
          ...prev,
          budgets: prev.budgets.filter((b) => b.id !== id),
        }));
        showToast('Budget removed');
      }
    },
    [user, showToast]
  );

  const saveGoal = useCallback(
    async (
      name: string,
      targetAmount: number,
      currentAmount: number,
      deadline: string,
      existingId?: string
    ): Promise<string | null> => {
      const error = validateGoal(name, targetAmount, currentAmount, deadline);
      if (error) return error;

      const clean = {
        name: name.trim(),
        targetAmount: Math.round(targetAmount),
        currentAmount: Math.round(currentAmount),
        deadline,
      };
      if (user) {
        const docId = existingId || makeSafeDocId('goal');
        const path = `users/${user.uid}/goals/${docId}`;
        try {
          if (existingId) {
            await updateDoc(doc(db, path), { ...clean, updatedAt: serverTimestamp() });
          } else {
            await setDoc(doc(db, path), {
              ownerId: user.uid,
              ...clean,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          showToast(existingId ? 'Goal updated' : 'Savings goal added');
          return null;
        } catch (err) {
          handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      } else {
        const id = existingId || makeSafeDocId('goal');
        setLocalState((prev) => {
          const exists = prev.goals.some((g) => g.id === id);
          const record: SavingsGoalRecord = { id, ownerId: 'demo-user', ...clean };
          return {
            ...prev,
            goals: exists ? prev.goals.map((g) => (g.id === id ? record : g)) : [...prev.goals, record],
          };
        });
        showToast(existingId ? 'Goal updated' : 'Savings goal added');
        return null;
      }
    },
    [user, showToast]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      if (user) {
        const path = `users/${user.uid}/goals/${id}`;
        try {
          await deleteDoc(doc(db, path));
          showToast('Goal deleted');
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
      } else {
        setLocalState((prev) => ({
          ...prev,
          goals: prev.goals.filter((g) => g.id !== id),
        }));
        showToast('Goal deleted');
      }
    },
    [user, showToast]
  );

  const toggleRecurring = useCallback(
    async (bill: RecurringBillRecord) => {
      if (user) {
        const path = `users/${user.uid}/recurring/${bill.id}`;
        try {
          await updateDoc(doc(db, path), { active: !bill.active, updatedAt: serverTimestamp() });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        setLocalState((prev) => ({
          ...prev,
          recurring: prev.recurring.map((r) => (r.id === bill.id ? { ...r, active: !r.active } : r)),
        }));
      }
    },
    [user]
  );

  const saveRecurring = useCallback(
    async (input: Omit<RecurringBillRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>): Promise<string | null> => {
      const error = validateRecurringBill(input);
      if (error) return error;

      const dueDay = Math.min(31, Math.max(1, Math.round(input.dueDay)));
      const clean = {
        ...input,
        title: input.title.trim().slice(0, 80),
        amount: Math.round(input.amount),
        dueDay,
      };
      if (user) {
        const id = makeSafeDocId('bill');
        const path = `users/${user.uid}/recurring/${id}`;
        try {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          showToast('Recurring bill added');
          return null;
        } catch (err) {
          console.error('Failed to save recurring bill:', err);
          return 'Could not save recurring bill. Please try again.';
        }
      } else {
        const id = makeSafeDocId('bill');
        setLocalState((prev) => ({
          ...prev,
          recurring: [...prev.recurring, { id, ownerId: 'demo-user', ...clean }],
        }));
        showToast('Recurring bill added');
        return null;
      }
    },
    [user, showToast]
  );

  const deleteRecurring = useCallback(
    async (id: string) => {
      if (user) {
        const path = `users/${user.uid}/recurring/${id}`;
        try {
          await deleteDoc(doc(db, path));
          showToast('Bill removed');
        } catch (err) {
          console.error('Failed to delete recurring bill:', err);
          showToast('Could not remove bill. Please try again.');
        }
      } else {
        setLocalState((prev) => ({
          ...prev,
          recurring: prev.recurring.filter((r) => r.id !== id),
        }));
        showToast('Bill removed');
      }
    },
    [user, showToast]
  );

  // Explicit user-triggered starter pack seeding for newly signed-in cloud accounts
  const loadSampleDataIntoCloud = useCallback(async () => {
    if (!user) return;
    try {
      await ensureUserProfileDoc(user);
    } catch {
      showToast('Could not prepare your profile. Please try again.');
      return;
    }
    const batch = writeBatch(db);
    const sampleTx = createStarterTransactions(user.uid).slice(0, 6);
    const sampleBudgets = createStarterBudgets(user.uid).slice(0, 3);
    const sampleGoals = createStarterGoals(user.uid).slice(0, 1);

    for (const tx of sampleTx) {
      batch.set(doc(db, `users/${user.uid}/transactions/${tx.id}`), {
        ownerId: user.uid,
        type: tx.type,
        amount: tx.amount,
        title: tx.title,
        category: tx.category,
        paymentMethod: tx.paymentMethod,
        date: tx.date,
        time: tx.time,
        notes: tx.notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const b of sampleBudgets) {
      batch.set(doc(db, `users/${user.uid}/budgets/${b.id}`), {
        ownerId: user.uid,
        category: b.category,
        limit: b.limit,
        period: b.period,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const g of sampleGoals) {
      batch.set(doc(db, `users/${user.uid}/goals/${g.id}`), {
        ownerId: user.uid,
        name: g.name,
        targetAmount: g.targetAmount,
        currentAmount: g.currentAmount,
        deadline: g.deadline,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.update(doc(db, `users/${user.uid}`), {
      seededDemo: true,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      showToast('Starter data loaded to your account');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  }, [user, showToast]);

  const activeProfile = useMemo<UserProfileRecord>(() => {
    if (user && cloudProfile) return cloudProfile;
    if (user) {
      return {
        ...DEMO_PROFILE,
        ownerId: user.uid,
        displayName: user.displayName || 'PaisaFlow User',
        email: user.email || '',
        phone: '',
        photoURL: user.photoURL || GENERATED_IMAGES.avatarPriya,
        seededDemo: false,
      };
    }
    return localState.profile;
  }, [user, cloudProfile, localState.profile]);

  const value = useMemo<PaisaFlowContextValue>(
    () => ({
      screen,
      navigate,
      previousScreen,
      draftTxType,
      editingTx,
      clearEditingTx,
      theme,
      toggleTheme,
      language,
      setLanguage,
      t,
      selectedMonth,
      setSelectedMonth,
      user,
      authReady,
      isCloudSynced: Boolean(user),
      isAuthBusy,
      authError,
      clearAuthError,
      signInWithGoogle,
      enterPreviewMode,
      logOut,
      profile: activeProfile,
      transactions: user ? cloudTransactions : localState.transactions,
      budgets: user ? cloudBudgets : localState.budgets,
      goals: user ? cloudGoals : localState.goals,
      recurring: user ? cloudRecurring : localState.recurring,
      isLoadingData,
      toast,
      showToast,
      saveTransaction,
      deleteTransaction,
      saveBudget,
      deleteBudget,
      saveGoal,
      deleteGoal,
      toggleRecurring,
      saveRecurring,
      deleteRecurring,
      updatePreferences,
      loadSampleDataIntoCloud,
    }),
    [
      screen,
      navigate,
      previousScreen,
      draftTxType,
      editingTx,
      clearEditingTx,
      theme,
      toggleTheme,
      language,
      setLanguage,
      t,
      selectedMonth,
      user,
      authReady,
      isAuthBusy,
      authError,
      clearAuthError,
      signInWithGoogle,
      enterPreviewMode,
      logOut,
      activeProfile,
      cloudTransactions,
      cloudBudgets,
      cloudGoals,
      cloudRecurring,
      localState,
      isLoadingData,
      toast,
      showToast,
      saveTransaction,
      deleteTransaction,
      saveBudget,
      deleteBudget,
      saveGoal,
      deleteGoal,
      toggleRecurring,
      saveRecurring,
      deleteRecurring,
      updatePreferences,
      loadSampleDataIntoCloud,
    ]
  );

  return <PaisaFlowContext.Provider value={value}>{children}</PaisaFlowContext.Provider>;
}

export function usePaisaFlow(): PaisaFlowContextValue {
  const ctx = useContext(PaisaFlowContext);
  if (!ctx) {
    throw new Error('usePaisaFlow must be used inside PaisaFlowProvider');
  }
  return ctx;
}
