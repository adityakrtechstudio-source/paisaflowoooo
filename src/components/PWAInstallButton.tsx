import { useEffect, useState } from 'react';
import { ChevronRight, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'button' | 'sidebar' | 'list-row';
}

export function PWAInstallButton({ variant = 'button' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleTrigger = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // Compact header button only renders when directly installable or on iOS
  if (variant === 'button' && !isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'button' && (
        <button
          type="button"
          onClick={() => void handleTrigger()}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>{isIOS && !isInstallable ? 'Install on iOS' : 'Install App'}</span>
        </button>
      )}

      {variant === 'sidebar' && (
        <button
          type="button"
          onClick={() => void handleTrigger()}
          className="flex items-center justify-between min-h-[40px] px-3 rounded-lg text-sm font-medium text-light-primary dark:text-dark-primary bg-light-secondary-container/60 dark:bg-dark-secondary-container/60 hover:bg-light-secondary-container dark:hover:bg-dark-secondary-container transition-colors whitespace-nowrap"
        >
          <span className="inline-flex items-center gap-2.5">
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Install App</span>
          </span>
        </button>
      )}

      {variant === 'list-row' && (
        <li>
          <button
            type="button"
            onClick={() => void handleTrigger()}
            className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">Install PaisaFlow App</span>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {isInstallable
                    ? 'Ready to add to your device'
                    : isIOS
                    ? 'Add to iPhone or iPad home screen'
                    : 'Run standalone with offline access'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
          </button>
        </li>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-sm rounded-xl bg-light-background dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4 shadow-xl animate-slide-up">
            <div className="flex items-center justify-between">
              <h2
                id="install-guide-title"
                className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {isIOS ? 'Install on iPhone / iPad' : 'Install on Your Device'}
              </h2>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="flex flex-col gap-2.5 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-light-primary dark:text-dark-primary shrink-0">1.</span>
                  <span>
                    Open this app directly in <strong>Safari</strong> (outside preview frame if needed).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-light-primary dark:text-dark-primary shrink-0">2.</span>
                  <span className="inline-flex flex-wrap items-center gap-1">
                    Tap the <Share className="w-4 h-4 inline text-light-on-surface dark:text-dark-on-surface" aria-hidden="true" /> <strong>Share</strong> button in the browser toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-light-primary dark:text-dark-primary shrink-0">3.</span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>, then confirm.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="flex flex-col gap-2.5 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-light-primary dark:text-dark-primary shrink-0">1.</span>
                  <span>
                    Open the shared app URL in its own browser tab (Chrome, Edge, or Brave on desktop or Android).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-light-primary dark:text-dark-primary shrink-0">2.</span>
                  <span>
                    Click the <strong>Install</strong> icon in the address bar, or open the browser menu (⋮) and choose <strong>Install PaisaFlow</strong> / <strong>Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
