import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Languages } from 'lucide-react';
import { usePaisaFlow } from '../context/PaisaFlowContext';
import { LANGUAGES, LANGUAGE_META } from '../utils/i18n';

interface LanguageSwitcherProps {
  variant?: 'icon' | 'sidebar' | 'list-row';
  onOpenChange?: (open: boolean) => void;
  controlledOpen?: boolean;
}

export function LanguageSwitcher({
  variant = 'icon',
  onOpenChange,
  controlledOpen,
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = usePaisaFlow();
  const [internalOpen, setInternalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const liRef = useRef<HTMLLIElement>(null);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDiv = containerRef.current?.contains(target);
      const inLi = liRef.current?.contains(target);
      if (!inDiv && !inLi) {
        if (!isControlled) setInternalOpen(false);
        onOpenChange?.(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!isControlled) setInternalOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, isControlled, onOpenChange]);

  const activeMeta = LANGUAGE_META[language];

  const renderMenu = (alignClass: string) => (
    <div
      role="menu"
      aria-label={t.chooseLanguage}
      className={`absolute ${alignClass} w-52 rounded-xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-1.5 z-50 flex flex-col gap-0.5 animate-slide-up`}
    >
      <span className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {t.chooseLanguage}
      </span>
      {LANGUAGES.map((item) => {
        const selected = item.code === language;
        return (
          <button
            key={item.code}
            type="button"
            role="menuitemradio"
            aria-checked={selected}
            onClick={() => {
              setLanguage(item.code);
              setOpen(false);
            }}
            className={`w-full min-h-[40px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors ${
              selected
                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
            }`}
          >
            <span className="flex flex-col min-w-0 leading-tight">
              <span className="text-sm font-semibold truncate">{item.nativeLabel}</span>
              <span className="text-[11px] opacity-75 truncate">{item.englishLabel}</span>
            </span>
            {selected ? (
              <Check className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            ) : (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                {item.shortLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  if (variant === 'sidebar') {
    return (
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="w-full flex items-center justify-between min-h-[40px] px-3 rounded-lg text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <Languages className="w-4 h-4" aria-hidden="true" />
            <span>{t.language}</span>
          </span>
          <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
            {activeMeta.nativeLabel}
          </span>
        </button>
        {open && renderMenu('bottom-full left-0 mb-2')}
      </div>
    );
  }

  if (variant === 'list-row') {
    return (
      <li ref={liRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="w-full flex items-center justify-between px-4 py-3.5 text-left text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
        >
          <div className="flex items-center gap-3">
            <Languages className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
            <span className="text-sm font-medium">{t.language}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary dark:text-dark-primary">
            {activeMeta.nativeLabel}
            <ChevronRight className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
          </span>
        </button>
        {open && (
          <div
            role="menu"
            aria-label={t.chooseLanguage}
            className="absolute right-4 bottom-full mb-1 w-52 rounded-xl bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-1.5 z-50 flex flex-col gap-0.5 animate-slide-up"
          >
            <span className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.chooseLanguage}
            </span>
            {LANGUAGES.map((item) => {
              const selected = item.code === language;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setLanguage(item.code);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[40px] px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors ${
                    selected
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  <span className="flex flex-col min-w-0 leading-tight">
                    <span className="text-sm font-semibold truncate">{item.nativeLabel}</span>
                    <span className="text-[11px] opacity-75 truncate">{item.englishLabel}</span>
                  </span>
                  {selected ? (
                    <Check className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                  ) : (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      {item.shortLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </li>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`${t.language}: ${activeMeta.nativeLabel} (${activeMeta.englishLabel})`}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`relative inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary ${
          open
            ? 'bg-light-secondary-container dark:bg-dark-secondary-container border-light-primary/40 dark:border-dark-primary/40 text-light-on-secondary-container dark:text-dark-on-secondary-container'
            : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
        }`}
      >
        <Languages className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -bottom-1 -right-1 min-w-[18px] h-[16px] px-1 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[9px] font-bold leading-none inline-flex items-center justify-center ring-2 ring-light-surface dark:ring-dark-surface"
        >
          {activeMeta.shortLabel}
        </span>
      </button>
      {open && renderMenu('right-0 mt-2')}
    </div>
  );
}
