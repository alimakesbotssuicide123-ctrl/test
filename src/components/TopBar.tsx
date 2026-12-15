import { Globe, Sprout } from 'lucide-react';
import type { Language, ScreenId } from '../types/report.ts';
import type { Translations } from '../lib/i18n.ts';

interface TopBarProps {
  activeScreen: ScreenId;
  language: Language;
  t: Translations;
  onNavigate: (screen: ScreenId) => void;
  onToggleLanguage: () => void;
}

export function TopBar({
  activeScreen,
  language,
  t,
  onNavigate,
  onToggleLanguage,
}: TopBarProps) {
  const navItems: Array<{ id: ScreenId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'report', label: t.nav.report },
    { id: 'reports', label: t.nav.reports },
    { id: 'tips', label: t.nav.tips },
  ];

  const resolvedActive = activeScreen === 'result' ? 'report' : activeScreen;

  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-white/95 backdrop-blur-md border-b border-teal-950/10">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex min-h-[44px] items-center gap-2 text-lg font-bold tracking-tight text-teal-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-lg px-1"
        >
          <Sprout className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
          <span>{t.appName}</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const isActive = resolvedActive === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] px-1 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  isActive
                    ? 'border-teal-700 text-teal-900'
                    : 'border-transparent text-teal-900/65 hover:text-teal-950'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={
            language === 'en' ? 'Switch language to Arabic' : 'التبديل إلى اللغة الإنجليزية'
          }
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-teal-900/15 bg-teal-50/70 px-3.5 text-sm font-semibold text-teal-900 hover:bg-teal-100/80 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
        >
          <Globe className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
          <span>{t.toggleLanguageLabel}</span>
        </button>
      </div>
    </header>
  );
}
