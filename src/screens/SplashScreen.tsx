import { BrandMark } from '../components/BrandMark';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { usePaisaFlow } from '../context/PaisaFlowContext';

export function SplashScreen() {
  const { navigate } = usePaisaFlow();

  return (
    <main className="min-h-screen w-full flex flex-col justify-between px-6 py-8 bg-light-background dark:bg-dark-background">
      <div className="h-8" aria-hidden="true" />

      <section className="flex flex-col items-center text-center gap-4 max-w-sm mx-auto">
        <BrandMark size="lg" />

        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-light-on-surface dark:text-dark-on-surface tracking-tight">
            PaisaFlow
          </h1>
          <p className="text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Manage Money, Live Better.
          </p>
        </div>
      </section>

      <footer className="flex flex-col items-center gap-4 pb-4 w-full max-w-sm mx-auto">
        <div
          className="w-40 h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden"
          role="progressbar"
          aria-label="Loading PaisaFlow"
        >
          <div className="w-1/2 h-full rounded-full bg-light-primary dark:bg-dark-primary animate-loader" />
        </div>

        <button
          type="button"
          onClick={() => navigate('onboarding')}
          className="inline-flex items-center justify-center w-full min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm transition-colors hover:bg-light-primary-container dark:hover:opacity-95"
        >
          Continue to App
        </button>

        <PWAInstallButton variant="button" />

        <p className="text-xs font-semibold text-light-outline dark:text-dark-outline">
          Made for India · INR ₹
        </p>
      </footer>
    </main>
  );
}
