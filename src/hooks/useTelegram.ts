import { useEffect, useState } from 'react';

export function useTelegram() {
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const app = window.Telegram?.WebApp;
    if (!app) return;

    app.ready();
    app.expand();
    setUserName(app.initDataUnsafe?.user?.first_name ?? '');

    const root = document.documentElement;
    const params = app.themeParams;
    if (params?.button_color) root.style.setProperty('--tg-accent', params.button_color);
    if (params?.secondary_bg_color || params?.bg_color) {
      root.style.setProperty('--tg-header-bg', params.secondary_bg_color ?? params.bg_color ?? '#121816');
    }
    if (params?.text_color) root.style.setProperty('--tg-text', params.text_color);

    return () => {
      root.style.removeProperty('--tg-accent');
      root.style.removeProperty('--tg-header-bg');
      root.style.removeProperty('--tg-text');
    };
  }, []);

  return { userName };
}