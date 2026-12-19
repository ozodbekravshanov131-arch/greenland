import { BookOpen, CloudSun, Map, Sprout, TrendingUp } from 'lucide-react';
import { uz } from '../i18n/uz';

const ITEMS = [
  { icon: Sprout, label: uz.tabs.agronom },
  { icon: Map, label: uz.tabs.map },
  { icon: TrendingUp, label: uz.tabs.market },
  { icon: CloudSun, label: uz.tabs.weather },
  { icon: BookOpen, label: uz.tabs.library },
];

export default function BottomNav({
  active,
  onChange,
}: {
  active: number;
  onChange: (i: number) => void;
}) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur lg:hidden" aria-label="Asosiy navigatsiya">
      <div className="grid grid-cols-5">
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          const isActive = i === active;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onChange(i)}
              aria-pressed={isActive}
              className="flex min-h-[60px] items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
            >
              <span
                className={`flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 ${
                  isActive ? 'text-lime-300' : ''
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? 'telegram-accent' : 'text-slate-500 dark:text-slate-400'
                  }`}
                  strokeWidth={isActive ? 2.4 : 2}
                />
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? 'telegram-accent' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
