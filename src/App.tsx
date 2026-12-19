import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PaisaFlowProvider, usePaisaFlow } from './context/PaisaFlowContext';
import { AddExpenseScreen } from './screens/AddExpenseScreen';
import { AllTransactionsScreen } from './screens/AllTransactionsScreen';
import { BudgetOverviewScreen } from './screens/BudgetOverviewScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ReportsOverviewScreen } from './screens/ReportsOverviewScreen';
import { SplashScreen } from './screens/SplashScreen';
import { UserProfileScreen } from './screens/UserProfileScreen';

function PaisaFlowRouter() {
  const { screen } = usePaisaFlow();

  if (screen === 'splash') return <SplashScreen />;
  if (screen === 'onboarding') return <OnboardingScreen />;
  if (screen === 'login') return <LoginScreen />;
  if (screen === 'add-expense') return <AddExpenseScreen />;

  return (
    <AppShell>
      {screen === 'home' && <HomeDashboardScreen />}
      {screen === 'transactions' && <AllTransactionsScreen />}
      {screen === 'budgets' && <BudgetOverviewScreen />}
      {screen === 'reports' && <ReportsOverviewScreen />}
      {screen === 'profile' && <UserProfileScreen />}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PaisaFlowProvider>
        <PaisaFlowRouter />
        <OfflineIndicator />
      </PaisaFlowProvider>
    </ErrorBoundary>
  );
}
