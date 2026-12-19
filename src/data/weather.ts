// Offline agro-weather fixture for Navoiy; live data is loaded through aiService.

import { weekdays, weekdaysShort } from '../i18n/uz';

export interface ForecastDay {
  name: string; // e.g. "Shanba"
  short: string; // e.g. "Sh"
  condition: string; // e.g. "Yomg'ir"
  temp: number; // °C
  tempMin: number;
  humidity: number; // %
  wind: number; // km/s
  soil: number; // % soil moisture
  soilTemp: number; // °C
  weatherCode: number;
  rain: boolean;
}

export interface CurrentWeather {
  condition: string;
  temp: number;
  humidity: number;
  wind: number;
  soil: number;
  soilTemp: number;
}

const CURRENT: CurrentWeather = {
  condition: 'Qisman bulutli',
  temp: 24,
  humidity: 38,
  wind: 12,
  soil: 31,
  soilTemp: 21,
};

// 5 days starting today. Tomorrow brings rain — the warning banner is
// derived from these values at runtime (see tabs/Weather.tsx).
const RAW_DAYS: Omit<ForecastDay, 'name' | 'short'>[] = [
  { condition: 'Quyoshli', temp: 24, tempMin: 13, humidity: 34, wind: 9, soil: 32, soilTemp: 20, weatherCode: 0, rain: false },
  { condition: "Yomg'ir", temp: 19, tempMin: 12, humidity: 62, wind: 14, soil: 45, soilTemp: 19, weatherCode: 61, rain: true },
  { condition: 'Quyoshli', temp: 21, tempMin: 10, humidity: 30, wind: 8, soil: 27, soilTemp: 18, weatherCode: 0, rain: false },
  { condition: 'Quyoshli', temp: 23, tempMin: 11, humidity: 28, wind: 10, soil: 24, soilTemp: 19, weatherCode: 0, rain: false },
  { condition: 'Qisman bulutli', temp: 22, tempMin: 12, humidity: 31, wind: 7, soil: 26, soilTemp: 20, weatherCode: 2, rain: false },
];

export function getForecast(): { current: CurrentWeather; days: ForecastDay[] } {
  const today = new Date();
  const days = RAW_DAYS.map((raw, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    return { ...raw, name: weekdays[d.getDay()], short: weekdaysShort[d.getDay()] };
  });
  return { current: CURRENT, days };
}
