import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, MessageSquare, User } from 'lucide-react';
import { usePaisaFlow } from '../context/PaisaFlowContext';

export function LoginScreen() {
  const { navigate, signInWithGoogle, enterPreviewMode, isAuthBusy, authError, clearAuthError } =
    usePaisaFlow();
  const [identifier, setIdentifier] = useState('priya.nair@paisaflow.in');
  const [password, setPassword] = useState('paisaflow2026');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setNotice(null);
    enterPreviewMode();
  };

  const handleGoogleClick = async () => {
    setNotice(null);
    await signInWithGoogle();
  };

  return (
    <main className="min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 py-6 bg-light-background dark:bg-dark-background">
      <header className="w-full max-w-md mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('onboarding')}
          aria-label="Back to onboarding"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
          PaisaFlow
        </span>
      </header>

      <section className="w-full max-w-md mx-auto flex flex-col gap-6 my-auto py-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
            Welcome back
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sign in with Google for cloud sync, or continue directly into your PaisaFlow workspace.
          </p>
        </div>

        {(authError || notice) && (
          <div
            role="alert"
            className="rounded-lg px-4 py-3 text-sm bg-warning-container text-on-warning-container border border-warning/20"
          >
            {authError || notice}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 w-full">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              Mobile Number or Email
            </span>
            <div className="relative flex items-center">
              <User
                className="w-5 h-5 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="+91 98201 44510 or email"
                className="w-full min-h-[48px] pl-10 pr-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1 w-full">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Password
              </span>
              <button
                type="button"
                onClick={() =>
                  setNotice('Use Google Sign-In below for managed account access, or click Sign In to explore preview mode.')
                }
                className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center">
              <Lock
                className="w-5 h-5 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full min-h-[48px] pl-10 pr-11 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 w-10 h-10 inline-flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Eye className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center w-full min-h-[48px] px-6 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold shadow-sm transition-colors hover:bg-light-primary-container"
          >
            Sign In
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
          <span className="text-xs font-semibold text-light-outline dark:text-dark-outline whitespace-nowrap">
            Or continue with
          </span>
          <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isAuthBusy}
            onClick={() => void handleGoogleClick()}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-sm font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            <span>{isAuthBusy ? 'Signing in…' : 'Google'}</span>
          </button>

          <button
            type="button"
            onClick={enterPreviewMode}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-sm font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <span>Quick Preview</span>
          </button>
        </div>
      </section>

      <footer className="w-full max-w-md mx-auto flex flex-col items-center gap-2 text-center">
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          New to PaisaFlow?{' '}
          <button
            type="button"
            onClick={() => void handleGoogleClick()}
            className="font-semibold text-light-primary dark:text-dark-primary hover:underline"
          >
            Create Account
          </button>
        </p>
        <p className="text-xs text-light-outline dark:text-dark-outline">
          By signing in you agree to our Terms &amp; Privacy Policy.
        </p>
      </footer>
    </main>
  );
}
