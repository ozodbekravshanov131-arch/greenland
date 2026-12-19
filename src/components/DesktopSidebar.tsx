import { BookOpen, CloudSun, Map, Sprout, TrendingUp } from 'lucide-react';
import { uz } from '../i18n/uz';

const ITEMS = [
  { icon: Sprout, label: uz.tabs.agronom },
  { icon: Map, label: uz.tabs.map },
  { icon: TrendingUp, label: uz.tabs.market },
  { icon: CloudSun, label: uz.tabs.weather },
  { icon: BookOpen, label: uz.tabs.library },
];

export default function DesktopSidebar({ active, onChange }: { active: number; onChange: (index: number) => void }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
      <div className="flex items-center gap-3 px-2 pb-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <Sprout className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>
          <span className="block text-sm font-extrabold text-emerald-50">{uz.header.brand}</span>
          <span className="block text-xs text-emerald-200/60">{uz.header.region}</span>
        </span>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Asosiy navigatsiya">
        {ITEMS.map((item, index) => {
          const Icon = item.icon;
          const selected = index === active;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onChange(index)}
              aria-current={selected ? 'page' : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition-colors ${selected ? 'bg-emerald-900/70 text-lime-300 telegram-accent' : 'text-emerald-100/70 hover:bg-emerald-900/40 hover:text-emerald-50'}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-border px-2 pt-4 text-xs text-emerald-200/50">{uz.header.region}</div>
    </aside>
  );
}