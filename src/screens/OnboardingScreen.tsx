import { useState } from 'react';
import { ArrowRight, BarChart3, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { GENERATED_IMAGES } from '../data/seedData';

interface SlideItem {
  title: string;
  body: string;
  kind: 'image' | 'budget' | 'reports';
}

const SLIDES: SlideItem[] = [
  {
    title: 'Track your daily expenses',
    body: 'Log UPI, card, and cash spends in seconds. Keep every rupee accounted for without messy spreadsheets.',
    kind: 'image',
  },
  {
    title: 'Stay ahead of monthly budgets',
    body: 'Set realistic category limits for Food, Shopping, and Travel. Get timely warnings before you overspend.',
    kind: 'budget',
  },
  {
    title: 'See where your money goes',
    body: 'Compare income vs expenses over six months and export clean CSV reports whenever you need them.',
    kind: 'reports',
  },
];

export function OnboardingScreen() {
  const { navigate } = usePaisaFlow();
  const [step, setStep] = useState(0);
  const current = SLIDES[step];

  const handleNext = () => {
    if (step < SLIDES.length - 1) {
      setStep((s) => s + 1);
    } else {
      navigate('login');
    }
  };

  return (
    <main className="min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 py-6 bg-light-background dark:bg-dark-background">
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <span className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
            PaisaFlow
          </span>
        </div>
        <button
          type="button"
          onClick={() => navigate('login')}
          className="min-h-[40px] px-4 rounded-full text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
        >
          Skip
        </button>
      </header>

      <section className="w-full max-w-4xl mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* Visual Card */}
        <div className="w-full rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low p-3 sm:p-4 border border-light-outline-variant dark:border-dark-outline-variant">
          {current.kind === 'image' && (
            <img
              src={GENERATED_IMAGES.onboardingTrack}
              alt="Illustration of tracking daily rupee expenses on mobile"
              referrerPolicy="no-referrer"
              className="w-full h-56 sm:h-72 object-cover rounded-lg"
            />
          )}

          {current.kind === 'budget' && (
            <div className="w-full h-56 sm:h-72 rounded-lg bg-light-background dark:bg-dark-surface-container p-6 flex flex-col justify-center gap-4 border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div className="flex items-center gap-2 text-light-primary dark:text-dark-primary">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span className="text-sm font-semibold">December Budget Status</span>
              </div>
              <div className="flex flex-col gap-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5 tabular-nums">
                    <span className="text-light-on-surface dark:text-dark-on-surface">Food &amp; Dining</span>
                    <span className="text-warning">94% used</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div className="h-full rounded-full bg-warning w-[94%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5 tabular-nums">
                    <span className="text-light-on-surface dark:text-dark-on-surface">Shopping</span>
                    <span className="text-light-primary dark:text-dark-primary">79% used</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div className="h-full rounded-full bg-light-primary dark:bg-dark-primary w-[79%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5 tabular-nums">
                    <span className="text-light-on-surface dark:text-dark-on-surface">Transportation</span>
                    <span className="text-light-primary dark:text-dark-primary">43% used</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div className="h-full rounded-full bg-light-primary dark:bg-dark-primary w-[43%]" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {current.kind === 'reports' && (
            <div className="w-full h-56 sm:h-72 rounded-lg bg-light-background dark:bg-dark-surface-container p-6 flex flex-col justify-between border border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-light-primary dark:text-dark-primary">
                  <BarChart3 className="w-5 h-5" aria-hidden="true" />
                  <span className="text-sm font-semibold">Savings Momentum</span>
                </div>
                <span className="text-xs font-semibold text-success tabular-nums">+18% vs Nov</span>
              </div>
              <div className="flex items-end justify-between gap-3 h-32">
                {[52, 68, 60, 44, 78, 92].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      className={`w-full rounded-t-md ${
                        i === 5
                          ? 'bg-light-primary dark:bg-dark-primary'
                          : 'bg-light-secondary-container dark:bg-dark-secondary-container'
                      }`}
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Copy & Controls */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-5 px-1">
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-dark-on-surface text-balance">
              {current.title}
            </h1>
            <p className="text-[15px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md text-pretty">
              {current.body}
            </p>
          </div>

          <div className="flex items-center gap-2" aria-label={`Onboarding step ${step + 1} of ${SLIDES.length}`}>
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to step ${idx + 1}`}
                onClick={() => setStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === step
                    ? 'w-7 bg-light-primary dark:bg-dark-primary'
                    : 'w-2 bg-light-surface-container-highest dark:bg-dark-surface-container-highest'
                }`}
              />
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-3 pt-2 w-full max-w-xs">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm transition-colors hover:bg-light-primary-container"
            >
              <span>{step === SLIDES.length - 1 ? 'Get Started' : 'Next'}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      <footer className="lg:hidden flex items-center gap-3 pt-4 w-full max-w-md mx-auto">
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm transition-colors hover:bg-light-primary-container"
        >
          <span>{step === SLIDES.length - 1 ? 'Get Started' : 'Next'}</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </footer>
    </main>
  );
}
