import { Sprout } from 'lucide-react';
import { uz } from '../i18n/uz';

export default function Header({ userName }: { userName: string }) {
  return (
    <header className="app-header safe-top sticky top-0 z-30 border-b border-border bg-app/95 text-emerald-50 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-extrabold">{uz.header.brand}</p>
            <p className="text-[11px] text-emerald-200/60">{uz.header.region}</p>
          </div>
        </div>
        <div className="hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">{uz.header.region}</p>
          <p className="mt-0.5 text-sm font-semibold text-emerald-50">{userName ? `${uz.header.greeting}, ${userName}` : uz.header.workspace}</p>
        </div>
        <span className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-border text-xs font-bold text-lime-300 lg:hidden" aria-label="Uzbek tili">UZ</span>
      </div>
    </header>
  );
}
