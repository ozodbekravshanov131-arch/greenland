/// <reference types="vite/client" />

// Minimal Telegram WebApp typings (only what we actually use).
interface TelegramWebApp {
  ready(): void;
  expand(): void;
  initDataUnsafe?: {
    user?: {
      first_name?: string;
      username?: string;
    };
  };
  themeParams?: {
    bg_color?: string;
    text_color?: string;
    secondary_bg_color?: string;
    button_color?: string;
  };
}

interface Window {
  Telegram?: { WebApp?: TelegramWebApp };
}
