import { Activity, BookOpen, Camera, ClipboardList, Home, Info } from 'lucide-react';
import type { ScreenId } from '../types/report.ts';
import type { Translations } from '../lib/i18n.ts';

interface MobileTabBarProps {
  activeScreen: ScreenId;
  t: Translations;
  onNavigate: (screen: ScreenId) => void;
}

export function MobileTabBar({
  activeScreen,
  t,
  onNavigate,
}: MobileTabBarProps) {
  const resolvedActive =
    activeScreen === 'result'
      ? 'report'
      : activeScreen === 'zone-detail'
      ? 'priority'
      : activeScreen;

  const tabs: Array<{
    id: ScreenId;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'priority', label: t.nav.priority, Icon: Activity },
    { id: 'report', label: t.nav.report, Icon: Camera },
    { id: 'reports', label: t.nav.reports, Icon: ClipboardList },
    { id: 'tips', label: t.nav.tips, Icon: BookOpen },
    { id: 'about', label: t.nav.about, Icon: Info },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-teal-950/10"
    >
      <div className="grid h-full grid-cols-6 items-center">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = resolvedActive === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${
                isActive ? 'text-teal-800' : 'text-teal-950/60 hover:text-teal-900'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
