import { lazy, Suspense, useState } from 'react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import DesktopSidebar from './components/DesktopSidebar';
import { useTelegram } from './hooks/useTelegram';
const Agronom = lazy(() => import('./tabs/Agronom'));
const FieldMap = lazy(() => import('./tabs/FieldMap'));
const Market = lazy(() => import('./tabs/Market'));
const Weather = lazy(() => import('./tabs/Weather'));
const Library = lazy(() => import('./tabs/Library'));

export default function App() {
  const [active, setActive] = useState(0);
  const { userName } = useTelegram();

  // Only the active tab stays mounted, so speech is cancelled on tab change.
  return (
    <div className="dark min-h-screen bg-app text-emerald-50">
      <DesktopSidebar active={active} onChange={setActive} />
      <div className="min-w-0 lg:pl-64">
      <Header userName={userName} />
      <main key={active} className="tab-enter mx-auto w-full max-w-[1440px] px-3 pb-28 pt-4 sm:px-6 lg:px-10 lg:pb-10 lg:pt-7">
        <Suspense fallback={<div className="min-h-40 animate-pulse rounded-lg border border-border bg-surface" role="status" aria-label="Yuklanmoqda" />}>
          {active === 0 && <Agronom />}
          {active === 1 && <FieldMap />}
          {active === 2 && <Market />}
          {active === 3 && <Weather />}
          {active === 4 && <Library />}
        </Suspense>
      </main>
      <BottomNav active={active} onChange={setActive} />
      </div>
    </div>
  );
}
