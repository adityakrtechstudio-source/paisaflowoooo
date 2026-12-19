import type { LanguageCode, TransactionCategory } from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  shortLabel: string;
  htmlLang: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', shortLabel: 'हिं', htmlLang: 'hi' },
  { code: 'bho', nativeLabel: 'भोजपुरी', englishLabel: 'Bhojpuri', shortLabel: 'भो', htmlLang: 'bho' },
  { code: 'mai', nativeLabel: 'मैथिली', englishLabel: 'Maithili', shortLabel: 'मै', htmlLang: 'mai' },
  { code: 'bn', nativeLabel: 'বাংলা', englishLabel: 'Bengali', shortLabel: 'বা', htmlLang: 'bn' },
];

export const LANGUAGE_META: Record<LanguageCode, LanguageMeta> = {
  en: LANGUAGES[0],
  hi: LANGUAGES[1],
  bho: LANGUAGES[2],
  mai: LANGUAGES[3],
  bn: LANGUAGES[4],
};

export interface Translations {
  // Navigation & Shell
  navHome: string;
  navTransactions: string;
  navBudgets: string;
  navReports: string;
  navProfile: string;
  addTransaction: string;
  lightMode: string;
  darkMode: string;
  cloudSynced: string;
  previewMode: string;
  logOut: string;
  language: string;
  chooseLanguage: string;
  languageChangedToast: string;

  // Home Dashboard
  goodMorning: string;
  financialOverview: string;
  totalBalance: string;
  netForDay: string;
  income: string;
  expenses: string;
  savings: string;
  addExpense: string;
  addIncome: string;
  monthlySpending: string;
  used: string;
  ofWord: string;
  budgetWord: string;
  incomeVsExpense: string;
  topCategories: string;
  recentTransactions: string;
  seeAll: string;
  allDays: string;
  showAllDays: string;
  selectDayIn: string;
  allBudgetsOnTrack: string;
  activeAlerts: string;
  view: string;
  budgetAlerts: string;
  noTxFor: string;
  totalWord: string;
  noExpensesYet: string;

  // Transactions
  transactionsTitle: string;
  exportCsv: string;
  searchPlaceholder: string;
  category: string;
  paymentMethod: string;
  allCategories: string;
  allMethods: string;
  clearFilters: string;
  resetFilters: string;
  noMatchingTx: string;
  all: string;

  // Budgets
  budgetsTitle: string;
  newBudget: string;
  monthly: string;
  weekly: string;
  yearly: string;
  totalBudget: string;
  overLimit: string;
  watchClosely: string;
  onTrack: string;
  spent: string;
  left: string;
  over: string;
  categoryBudgets: string;
  editBudget: string;
  newCategoryBudget: string;
  createBudget: string;
  saveChanges: string;
  noBudgetsYet: string;
  createFirstBudget: string;

  // Reports
  reportsTitle: string;
  financialInsights: string;
  exportBtn: string;
  totalSavings: string;
  highestCategory: string;
  totalIncome: string;
  totalExpenses: string;
  categoryBreakdown: string;

  // Add/Edit Expense
  editTransaction: string;
  expense: string;
  enterAmount: string;
  titleLabel: string;
  dateLabel: string;
  timeLabel: string;
  notesOptional: string;
  saving: string;
  saveLabel: string;
  updateLabel: string;

  // Profile
  profileTitle: string;
  moneyTools: string;
  expenseCategories: string;
  savingsGoals: string;
  recurringBills: string;
  preferences: string;
  defaultCurrency: string;
  appPinPrivacy: string;
  helpFaqAbout: string;
  syncAcrossDevices: string;
  signInGoogle: string;
  enabled: string;
  off: string;
}

const EN: Translations = {
  navHome: 'Home',
  navTransactions: 'Transactions',
  navBudgets: 'Budgets',
  navReports: 'Reports',
  navProfile: 'Profile',
  addTransaction: 'Add Transaction',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
  cloudSynced: 'Cloud Synced',
  previewMode: 'Preview Mode',
  logOut: 'Log Out',
  language: 'Language',
  chooseLanguage: 'Choose Language',
  languageChangedToast: 'Language changed to English',

  goodMorning: 'Good Morning',
  financialOverview: 'Financial Overview',
  totalBalance: 'Total Balance',
  netForDay: 'Net',
  income: 'Income',
  expenses: 'Expenses',
  savings: 'Savings',
  addExpense: 'Add Expense',
  addIncome: 'Add Income',
  monthlySpending: 'Monthly Spending',
  used: 'used',
  ofWord: 'of',
  budgetWord: 'budget',
  incomeVsExpense: 'Income vs Expense',
  topCategories: 'Top Categories',
  recentTransactions: 'Recent Transactions',
  seeAll: 'See All',
  allDays: 'All Days',
  showAllDays: 'Show All Days',
  selectDayIn: 'Select a day in',
  allBudgetsOnTrack: 'All budgets on track',
  activeAlerts: 'active budget alert(s)',
  view: 'View',
  budgetAlerts: 'Budget Alerts',
  noTxFor: 'No transactions for',
  totalWord: 'total',
  noExpensesYet: 'No expenses logged yet.',

  transactionsTitle: 'Transactions',
  exportCsv: 'Export CSV',
  searchPlaceholder: 'Search merchant, UPI, note...',
  category: 'Category',
  paymentMethod: 'Payment Method',
  allCategories: 'All Categories',
  allMethods: 'All Methods',
  clearFilters: 'Clear filters',
  resetFilters: 'Reset Filters',
  noMatchingTx: 'No transactions match your current filter.',
  all: 'All',

  budgetsTitle: 'Budgets',
  newBudget: 'New Budget',
  monthly: 'Monthly',
  weekly: 'Weekly',
  yearly: 'Yearly',
  totalBudget: 'Budget',
  overLimit: 'Over Limit',
  watchClosely: 'Watch Closely',
  onTrack: 'On Track',
  spent: 'Spent',
  left: 'left',
  over: 'over',
  categoryBudgets: 'Category Budgets',
  editBudget: 'Edit Budget',
  newCategoryBudget: 'New Category Budget',
  createBudget: 'Create Budget',
  saveChanges: 'Save Changes',
  noBudgetsYet: 'No category budgets configured yet.',
  createFirstBudget: 'Create First Budget',

  reportsTitle: 'Reports',
  financialInsights: 'Financial insights & trends',
  exportBtn: 'Export',
  totalSavings: 'Total Savings',
  highestCategory: 'Highest Category',
  totalIncome: 'Total Income',
  totalExpenses: 'Total Expenses',
  categoryBreakdown: 'Category Breakdown',

  editTransaction: 'Edit Transaction',
  expense: 'Expense',
  enterAmount: 'Enter Amount',
  titleLabel: 'Title',
  dateLabel: 'Date',
  timeLabel: 'Time',
  notesOptional: 'Notes (Optional)',
  saving: 'Saving…',
  saveLabel: 'Save',
  updateLabel: 'Update',

  profileTitle: 'Profile',
  moneyTools: 'Money Tools',
  expenseCategories: 'Expense Categories',
  savingsGoals: 'Savings Goals',
  recurringBills: 'Recurring Bills & Reminders',
  preferences: 'Preferences',
  defaultCurrency: 'Default Currency',
  appPinPrivacy: 'App PIN & Privacy',
  helpFaqAbout: 'Help, FAQ & About',
  syncAcrossDevices: 'Sync across devices',
  signInGoogle: 'Sign in with Google',
  enabled: 'Enabled',
  off: 'Off',
};

const HI: Translations = {
  navHome: 'होम',
  navTransactions: 'लेन-देन',
  navBudgets: 'बजट',
  navReports: 'रिपोर्ट',
  navProfile: 'प्रोफ़ाइल',
  addTransaction: 'लेन-देन जोड़ें',
  lightMode: 'लाइट मोड',
  darkMode: 'डार्क मोड',
  cloudSynced: 'क्लाउड सिंक',
  previewMode: 'प्रीव्यू मोड',
  logOut: 'लॉग आउट',
  language: 'भाषा',
  chooseLanguage: 'भाषा चुनें',
  languageChangedToast: 'भाषा हिन्दी में बदली गई',

  goodMorning: 'सुप्रभात',
  financialOverview: 'वित्तीय सारांश',
  totalBalance: 'कुल बैलेंस',
  netForDay: 'कुल बचत',
  income: 'आय',
  expenses: 'खर्च',
  savings: 'बचत',
  addExpense: 'खर्च जोड़ें',
  addIncome: 'आय जोड़ें',
  monthlySpending: 'मासिक खर्च',
  used: 'खर्च हुआ',
  ofWord: 'में से',
  budgetWord: 'बजट',
  incomeVsExpense: 'आय बनाम खर्च',
  topCategories: 'प्रमुख श्रेणियां',
  recentTransactions: 'हाल के लेन-देन',
  seeAll: 'सभी देखें',
  allDays: 'सभी दिन',
  showAllDays: 'सभी दिन दिखाएं',
  selectDayIn: 'दिन चुनें',
  allBudgetsOnTrack: 'सभी बजट नियंत्रण में हैं',
  activeAlerts: 'सक्रिय बजट अलर्ट',
  view: 'देखें',
  budgetAlerts: 'बजट अलर्ट',
  noTxFor: 'कोई लेन-देन नहीं:',
  totalWord: 'कुल',
  noExpensesYet: 'अभी तक कोई खर्च दर्ज नहीं है।',

  transactionsTitle: 'लेन-देन',
  exportCsv: 'CSV डाउनलोड',
  searchPlaceholder: 'दुकान, UPI, नोट खोजें...',
  category: 'श्रेणी',
  paymentMethod: 'भुगतान तरीका',
  allCategories: 'सभी श्रेणियां',
  allMethods: 'सभी तरीके',
  clearFilters: 'फ़िल्टर हटाएं',
  resetFilters: 'फ़िल्टर रीसेट करें',
  noMatchingTx: 'आपके फ़िल्टर से कोई लेन-देन नहीं मिला।',
  all: 'सभी',

  budgetsTitle: 'बजट',
  newBudget: 'नया बजट',
  monthly: 'मासिक',
  weekly: 'साप्ताहिक',
  yearly: 'वार्षिक',
  totalBudget: 'कुल बजट',
  overLimit: 'सीमा पार',
  watchClosely: 'ध्यान दें',
  onTrack: 'सही दिशा में',
  spent: 'खर्च',
  left: 'शेष',
  over: 'अधिक',
  categoryBudgets: 'श्रेणी बजट',
  editBudget: 'बजट बदलें',
  newCategoryBudget: 'नया श्रेणी बजट',
  createBudget: 'बजट बनाएं',
  saveChanges: 'बदलाव सहेजें',
  noBudgetsYet: 'अभी कोई बजट सेट नहीं है।',
  createFirstBudget: 'पहला बजट बनाएं',

  reportsTitle: 'रिपोर्ट',
  financialInsights: 'वित्तीय रुझान और विश्लेषण',
  exportBtn: 'एक्सपोर्ट',
  totalSavings: 'कुल बचत',
  highestCategory: 'सबसे अधिक खर्च',
  totalIncome: 'कुल आय',
  totalExpenses: 'कुल खर्च',
  categoryBreakdown: 'श्रेणी के अनुसार खर्च',

  editTransaction: 'लेन-देन बदलें',
  expense: 'खर्च',
  enterAmount: 'राशि दर्ज करें',
  titleLabel: 'शीर्षक',
  dateLabel: 'तारीख',
  timeLabel: 'समय',
  notesOptional: 'नोट (वैकल्पिक)',
  saving: 'सहेजा जा रहा है…',
  saveLabel: 'सहेजें',
  updateLabel: 'अपडेट करें',

  profileTitle: 'प्रोफ़ाइल',
  moneyTools: 'मनी टूल्स',
  expenseCategories: 'खर्च श्रेणियां',
  savingsGoals: 'बचत लक्ष्य',
  recurringBills: 'नियमित बिल और रिमाइंडर',
  preferences: 'प्राथमिकताएं',
  defaultCurrency: 'मुद्रा (Currency)',
  appPinPrivacy: 'ऐप पिन और गोपनीयता',
  helpFaqAbout: 'मदद और जानकारी',
  syncAcrossDevices: 'सभी डिवाइस पर सिंक करें',
  signInGoogle: 'Google से साइन इन करें',
  enabled: 'चालू',
  off: 'बंद',
};

const BHO: Translations = {
  navHome: 'घर',
  navTransactions: 'लेन-देन',
  navBudgets: 'बजट',
  navReports: 'रिपोर्ट',
  navProfile: 'प्रोफाइल',
  addTransaction: 'लेन-देन जोड़ीं',
  lightMode: 'लाइट मोड',
  darkMode: 'डार्क मोड',
  cloudSynced: 'क्लाउड से जुड़ल',
  previewMode: 'प्रीव्यू मोड',
  logOut: 'लॉग आउट',
  language: 'भाषा',
  chooseLanguage: 'भाषा चुनीं',
  languageChangedToast: 'भाषा भोजपुरी में बदल गइल',

  goodMorning: 'प्रणाम',
  financialOverview: 'पइसा के हालचाल',
  totalBalance: 'कुल बैलेंस',
  netForDay: 'कुल बचत',
  income: 'आमदनी',
  expenses: 'खर्चा',
  savings: 'बचत',
  addExpense: 'खर्चा जोड़ीं',
  addIncome: 'आमदनी जोड़ीं',
  monthlySpending: 'महीना के खर्चा',
  used: 'खर्च भइल',
  ofWord: 'में से',
  budgetWord: 'बजट',
  incomeVsExpense: 'आमदनी अउरी खर्चा',
  topCategories: 'सबसे बेसी खर्चा',
  recentTransactions: 'हाल के लेन-देन',
  seeAll: 'सब देखीं',
  allDays: 'सब दिन',
  showAllDays: 'सब दिन देखाईं',
  selectDayIn: 'दिन चुनीं',
  allBudgetsOnTrack: 'सब बजट ठीक बा',
  activeAlerts: 'सक्रिय बजट अलर्ट',
  view: 'देखीं',
  budgetAlerts: 'बजट अलर्ट',
  noTxFor: 'कवनो लेन-देन नइखे:',
  totalWord: 'कुल',
  noExpensesYet: 'अभी कवनो खर्चा दर्ज नइखे।',

  transactionsTitle: 'लेन-देन',
  exportCsv: 'CSV डाउनलोड',
  searchPlaceholder: 'दुकान, UPI, नोट खोजीं...',
  category: 'श्रेणी',
  paymentMethod: 'भुगतान के तरीका',
  allCategories: 'सब श्रेणी',
  allMethods: 'सब तरीका',
  clearFilters: 'फिल्टर हटाईं',
  resetFilters: 'फिल्टर रीसेट करीं',
  noMatchingTx: 'एह फिल्टर से कवनो लेन-देन ना मिलल।',
  all: 'सब',

  budgetsTitle: 'बजट',
  newBudget: 'नया बजट',
  monthly: 'महीनावार',
  weekly: 'हफ्तावार',
  yearly: 'सालाना',
  totalBudget: 'कुल बजट',
  overLimit: 'सीमा से बेसी',
  watchClosely: 'ध्यान दीं',
  onTrack: 'सब ठीक बा',
  spent: 'खर्चा',
  left: 'बाकी',
  over: 'बेसी',
  categoryBudgets: 'श्रेणी के बजट',
  editBudget: 'बजट बदलीं',
  newCategoryBudget: 'नया श्रेणी बजट',
  createBudget: 'बजट बनाईं',
  saveChanges: 'बदलाव सहेजीं',
  noBudgetsYet: 'अभी कवनो बजट सेट नइखे।',
  createFirstBudget: 'पहिला बजट बनाईं',

  reportsTitle: 'रिपोर्ट',
  financialInsights: 'पइसा के पूरा हिसाब-किताब',
  exportBtn: 'एक्सपोर्ट',
  totalSavings: 'कुल बचत',
  highestCategory: 'सबसे बेसी खर्चा',
  totalIncome: 'कुल आमदनी',
  totalExpenses: 'कुल खर्चा',
  categoryBreakdown: 'श्रेणी अनुसार खर्चा',

  editTransaction: 'लेन-देन बदलीं',
  expense: 'खर्चा',
  enterAmount: 'रकम डालीं',
  titleLabel: 'नाम / विषय',
  dateLabel: 'तारीख',
  timeLabel: 'समय',
  notesOptional: 'नोट (जरूरी नइखे)',
  saving: 'सहेजल जा रहल बा…',
  saveLabel: 'सहेजीं',
  updateLabel: 'अपडेट करीं',

  profileTitle: 'प्रोफाइल',
  moneyTools: 'पइसा के औजार',
  expenseCategories: 'खर्चा श्रेणी',
  savingsGoals: 'बचत के लक्ष्य',
  recurringBills: 'हर महीना के बिल',
  preferences: 'सेटिंग्स',
  defaultCurrency: 'मुद्रा (Currency)',
  appPinPrivacy: 'ऐप पिन अउरी सुरक्षा',
  helpFaqAbout: 'मदद अउरी जानकारी',
  syncAcrossDevices: 'सब मोबाइल पर सिंक करीं',
  signInGoogle: 'Google से लॉगिन करीं',
  enabled: 'चालू',
  off: 'बंद',
};

const MAI: Translations = {
  navHome: 'घर',
  navTransactions: 'लेन-देन',
  navBudgets: 'बजट',
  navReports: 'रिपोर्ट',
  navProfile: 'प्रोफाइल',
  addTransaction: 'लेन-देन जोड़ू',
  lightMode: 'लाइट मोड',
  darkMode: 'डार्क मोड',
  cloudSynced: 'क्लाउड सँ जुड़ल',
  previewMode: 'प्रीव्यू मोड',
  logOut: 'लॉग आउट',
  language: 'भाषा',
  chooseLanguage: 'भाषा चुनू',
  languageChangedToast: 'भाषा मैथिली मे बदल गेल',

  goodMorning: 'प्रणाम',
  financialOverview: 'आर्थिक विवरण',
  totalBalance: 'कुल बैलेंस',
  netForDay: 'कुल बचत',
  income: 'आय',
  expenses: 'खर्च',
  savings: 'बचत',
  addExpense: 'खर्च जोड़ू',
  addIncome: 'आय जोड़ू',
  monthlySpending: 'मासिक खर्च',
  used: 'खर्च भेल',
  ofWord: 'मे सँ',
  budgetWord: 'बजट',
  incomeVsExpense: 'आय आ खर्च',
  topCategories: 'प्रमुख श्रेणी',
  recentTransactions: 'हालक लेन-देन',
  seeAll: 'सब देखू',
  allDays: 'सब दिन',
  showAllDays: 'सब दिन देखाउ',
  selectDayIn: 'दिन चुनू',
  allBudgetsOnTrack: 'सब बजट ठीक अछि',
  activeAlerts: 'सक्रिय बजट अलर्ट',
  view: 'देखू',
  budgetAlerts: 'बजट अलर्ट',
  noTxFor: 'कोनो लेन-देन नहि:',
  totalWord: 'कुल',
  noExpensesYet: 'एखन धरि कोनो खर्च दर्ज नहि अछि।',

  transactionsTitle: 'लेन-देन',
  exportCsv: 'CSV डाउनलोड',
  searchPlaceholder: 'दोकान, UPI, नोट खोजू...',
  category: 'श्रेणी',
  paymentMethod: 'भुगतानक तरीका',
  allCategories: 'सब श्रेणी',
  allMethods: 'सब तरीका',
  clearFilters: 'फिल्टर हटाउ',
  resetFilters: 'फिल्टर रीसेट करू',
  noMatchingTx: 'ई फिल्टर सँ कोनो लेन-देन नहि भेटल।',
  all: 'सब',

  budgetsTitle: 'बजट',
  newBudget: 'नव बजट',
  monthly: 'मासिक',
  weekly: 'साप्ताहिक',
  yearly: 'वार्षिक',
  totalBudget: 'कुल बजट',
  overLimit: 'सीमा सँ बेसी',
  watchClosely: 'ध्यान दिअ',
  onTrack: 'सब ठीक अछि',
  spent: 'खर्च',
  left: 'बाकी',
  over: 'बेसी',
  categoryBudgets: 'श्रेणी बजट',
  editBudget: 'बजट बदलू',
  newCategoryBudget: 'नव श्रेणी बजट',
  createBudget: 'बजट बनाउ',
  saveChanges: 'परिवर्तन सहेजू',
  noBudgetsYet: 'एखन कोनो बजट सेट नहि अछि।',
  createFirstBudget: 'पहिल बजट बनाउ',

  reportsTitle: 'रिपोर्ट',
  financialInsights: 'वित्तीय रुझान आ विश्लेषण',
  exportBtn: 'एक्सपोर्ट',
  totalSavings: 'कुल बचत',
  highestCategory: 'सभ सँ बेसी खर्च',
  totalIncome: 'कुल आय',
  totalExpenses: 'कुल खर्च',
  categoryBreakdown: 'श्रेणी अनुसार खर्च',

  editTransaction: 'लेन-देन बदलू',
  expense: 'खर्च',
  enterAmount: 'राशि लिखू',
  titleLabel: 'शीर्षक',
  dateLabel: 'तिथि',
  timeLabel: 'समय',
  notesOptional: 'नोट (वैकल्पिक)',
  saving: 'सहेजल जा रहल अछि…',
  saveLabel: 'सहेजू',
  updateLabel: 'अपडेट करू',

  profileTitle: 'प्रोफाइल',
  moneyTools: 'मनी टूल्स',
  expenseCategories: 'खर्च श्रेणी',
  savingsGoals: 'बचत लक्ष्य',
  recurringBills: 'नियमित बिल आ रिमाइंडर',
  preferences: 'पसंद आ सेटिंग्स',
  defaultCurrency: 'मुद्रा (Currency)',
  appPinPrivacy: 'ऐप पिन आ गोपनीयता',
  helpFaqAbout: 'सहायता आ जानकारी',
  syncAcrossDevices: 'सब डिवाइस पर सिंक करू',
  signInGoogle: 'Google सँ साइन इन करू',
  enabled: 'चालू',
  off: 'बंद',
};

const BN: Translations = {
  navHome: 'হোম',
  navTransactions: 'লেনদেন',
  navBudgets: 'বাজেট',
  navReports: 'রিপোর্ট',
  navProfile: 'প্রোফাইল',
  addTransaction: 'লেনদেন যোগ করুন',
  lightMode: 'লাইট মোড',
  darkMode: 'ডার্ক মোড',
  cloudSynced: 'ক্লাউড সিঙ্কড',
  previewMode: 'প্রিভিউ মোড',
  logOut: 'লগ আউট',
  language: 'ভাষা',
  chooseLanguage: 'ভাষা নির্বাচন করুন',
  languageChangedToast: 'ভাষা বাংলায় পরিবর্তিত হয়েছে',

  goodMorning: 'সুপ্রভাত',
  financialOverview: 'আর্থিক সারসংক্ষেপ',
  totalBalance: 'মোট ব্যালেন্স',
  netForDay: 'নিট',
  income: 'আয়',
  expenses: 'ব্যয়',
  savings: 'সঞ্চয়',
  addExpense: 'খরচ যোগ করুন',
  addIncome: 'আয় যোগ করুন',
  monthlySpending: 'মাসিক খরচ',
  used: 'ব্যবহৃত',
  ofWord: 'এর মধ্যে',
  budgetWord: 'বাজেট',
  incomeVsExpense: 'আয় বনাম ব্যয়',
  topCategories: 'শীর্ষ বিভাগ',
  recentTransactions: 'সাম্প্রতিক লেনদেন',
  seeAll: 'সব দেখুন',
  allDays: 'সব দিন',
  showAllDays: 'সব দিন দেখান',
  selectDayIn: 'দিন নির্বাচন করুন',
  allBudgetsOnTrack: 'সব বাজেট ঠিক আছে',
  activeAlerts: 'সক্রিয় বাজেট অ্যালার্ট',
  view: 'দেখুন',
  budgetAlerts: 'বাজেট অ্যালার্ট',
  noTxFor: 'কোনো লেনদেন নেই:',
  totalWord: 'মোট',
  noExpensesYet: 'এখনো কোনো খরচ নথিভুক্ত হয়নি।',

  transactionsTitle: 'লেনদেন',
  exportCsv: 'CSV ডাউনলোড',
  searchPlaceholder: 'মার্চেন্ট, UPI, নোট খুঁজুন...',
  category: 'বিভাগ',
  paymentMethod: 'পেমেন্ট মাধ্যম',
  allCategories: 'সব বিভাগ',
  allMethods: 'সব মাধ্যম',
  clearFilters: 'ফিল্টার মুছুন',
  resetFilters: 'ফিল্টার রিসেট করুন',
  noMatchingTx: 'আপনার ফিল্টারের সাথে কোনো লেনদেন মেলেনি।',
  all: 'সব',

  budgetsTitle: 'বাজেট',
  newBudget: 'নতুন বাজেট',
  monthly: 'মাসিক',
  weekly: 'সাপ্তাহিক',
  yearly: 'বার্ষিক',
  totalBudget: 'বাজেট',
  overLimit: 'সীমা অতিক্রান্ত',
  watchClosely: 'নজরে রাখুন',
  onTrack: 'ঠিক পথে',
  spent: 'খরচ',
  left: 'বাকি',
  over: 'বেশি',
  categoryBudgets: 'বিভাগ অনুযায়ী বাজেট',
  editBudget: 'বাজেট সম্পাদনা',
  newCategoryBudget: 'নতুন বিভাগ বাজেট',
  createBudget: 'বাজেট তৈরি করুন',
  saveChanges: 'পরিবর্তন সংরক্ষণ করুন',
  noBudgetsYet: 'এখনো কোনো বিভাগ বাজেট সেট করা হয়নি।',
  createFirstBudget: 'প্রথম বাজেট তৈরি করুন',

  reportsTitle: 'রিপোর্ট',
  financialInsights: 'আর্থিক বিশ্লেষণ ও প্রবণতা',
  exportBtn: 'এক্সপোর্ট',
  totalSavings: 'মোট সঞ্চয়',
  highestCategory: 'সর্বোচ্চ ব্যয়ের বিভাগ',
  totalIncome: 'মোট আয়',
  totalExpenses: 'মোট ব্যয়',
  categoryBreakdown: 'বিভাগ অনুযায়ী ব্যয়',

  editTransaction: 'লেনদেন সম্পাদনা',
  expense: 'ব্যয়',
  enterAmount: 'পরিমাণ লিখুন',
  titleLabel: 'শিরোনাম',
  dateLabel: 'তারিখ',
  timeLabel: 'সময়',
  notesOptional: 'নোট (ঐচ্ছিক)',
  saving: 'সংরক্ষণ হচ্ছে…',
  saveLabel: 'সংরক্ষণ',
  updateLabel: 'আপডেট',

  profileTitle: 'প্রোফাইল',
  moneyTools: 'মানি টুলস',
  expenseCategories: 'ব্যয়ের বিভাগ',
  savingsGoals: 'সঞ্চয়ের লক্ষ্য',
  recurringBills: 'নিয়মিত বিল ও রিমাইন্ডার',
  preferences: 'পছন্দসমূহ',
  defaultCurrency: 'মুদ্রা (Currency)',
  appPinPrivacy: 'অ্যাপ পিন ও গোপনীয়তা',
  helpFaqAbout: 'সহায়তা ও তথ্য',
  syncAcrossDevices: 'সব ডিভাইসে সিঙ্ক করুন',
  signInGoogle: 'Google দিয়ে সাইন ইন করুন',
  enabled: 'চালু',
  off: 'বন্ধ',
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: EN,
  hi: HI,
  bho: BHO,
  mai: MAI,
  bn: BN,
};

const CATEGORY_LABELS: Record<LanguageCode, Record<TransactionCategory, string>> = {
  en: {
    Groceries: 'Groceries',
    'Food & Dining': 'Food & Dining',
    'Rent & Home': 'Rent & Home',
    Shopping: 'Shopping',
    Transportation: 'Transportation',
    'Bills & Utilities': 'Bills & Utilities',
    Health: 'Health',
    Entertainment: 'Entertainment',
    Salary: 'Salary',
    Freelance: 'Freelance',
    Investments: 'Investments',
    Other: 'Other',
  },
  hi: {
    Groceries: 'किराना',
    'Food & Dining': 'खाना-पीना',
    'Rent & Home': 'किराया व घर',
    Shopping: 'खरीदारी',
    Transportation: 'यातायात',
    'Bills & Utilities': 'बिल व सुविधाएं',
    Health: 'स्वास्थ्य',
    Entertainment: 'मनोरंजन',
    Salary: 'वेतन',
    Freelance: 'फ्रीलांस',
    Investments: 'निवेश',
    Other: 'अन्य',
  },
  bho: {
    Groceries: 'राशन-किराना',
    'Food & Dining': 'खान-पान',
    'Rent & Home': 'किराया अ घर',
    Shopping: 'खरीदारी',
    Transportation: 'आना-जाना',
    'Bills & Utilities': 'बिल अ बिजली',
    Health: 'सेहत',
    Entertainment: 'मनोरंजन',
    Salary: 'तनखाह',
    Freelance: 'फ्रीलांस',
    Investments: 'निवेश',
    Other: 'दोसर',
  },
  mai: {
    Groceries: 'राशन-किराना',
    'Food & Dining': 'खान-पान',
    'Rent & Home': 'भाड़ा आ घर',
    Shopping: 'खरीदारी',
    Transportation: 'यातायात',
    'Bills & Utilities': 'बिल आ सुविधा',
    Health: 'स्वास्थ्य',
    Entertainment: 'मनोरंजन',
    Salary: 'वेतन',
    Freelance: 'फ्रीलांस',
    Investments: 'निवेश',
    Other: 'अन्य',
  },
  bn: {
    Groceries: 'মুদিখানা',
    'Food & Dining': 'খাবার ও ডাইনিং',
    'Rent & Home': 'ভাড়া ও বাড়ি',
    Shopping: 'কেনাকাটা',
    Transportation: 'যাতায়াত',
    'Bills & Utilities': 'বিল ও ইউটিলিটি',
    Health: 'স্বাস্থ্য',
    Entertainment: 'বিনোদন',
    Salary: 'বেতন',
    Freelance: 'ফ্রিল্যান্স',
    Investments: 'বিনিয়োগ',
    Other: 'অন্যান্য',
  },
};

export function translateCategory(cat: TransactionCategory | string, lang: LanguageCode): string {
  const dict = CATEGORY_LABELS[lang];
  return (dict as Record<string, string>)[cat] || cat;
}
