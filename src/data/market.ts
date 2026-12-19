// Sample wholesale market data (so'm/kg) for the last 7 days; no live feed is connected.

import { weekdaysShort } from '../i18n/uz';

export interface Crop {
  id: string;
  name: string;
  prices: number[]; // 7 days, oldest first
  forecast: string; // AI recommendation paragraph
}

export const CROPS: Crop[] = [
  {
    id: 'pomidor',
    name: 'Pomidor',
    prices: [6400, 6600, 6500, 6800, 7000, 7300, 7500],
    forecast:
      "So'nggi 7 kunda pomidor narxi 17 foizga oshdi. Farg'ona vodiysidagi sovuq havo yashil massalarni kamaytirdi, Toshkent va Samarqand bozorlarida talab esa oshib bormoqda. Narx yuqori nuqtada turgani uchun hoziroq sotish tavsiya etiladi — yangi partiya kelib tushsa, 5-7 kunda narx pasayishi kutilmoqda.",
  },
  {
    id: 'kartoshka',
    name: 'Kartoshka',
    prices: [4200, 4150, 4100, 4050, 4000, 3950, 3900],
    forecast:
      "Narx 7 kunda 7 foizga tushdi — Qashqadaryo va Surxondaryodan yangi qishki partiyalar kela boshladi, bozorda taklif ortib bormoqda. Omboringizda sifat saqlangan bo'lsa, 2-3 hafta kutish tavsiya etiladi: bahorga yaqin narx odatda 10-15 foizga tiklanadi. Hoziroq arzon sotish eng foydasiz variant hisoblanadi.",
  },
  {
    id: 'sabzi',
    name: 'Sabzi',
    prices: [3000, 3050, 3100, 3000, 3100, 3150, 3200],
    forecast:
      "Sabzi narxi bir hafta ichida 7 foizga o'sdi — yozgi hosil tugab, omborlardagi zaxira kamayib qoldi. Restoran va konserva zavodlarining yillik talabi ham kuchaygan. Hozirgi narx barqarorlashganidan keyin yana o'sishi kutilmoqda, shuning uchun hozir sotish tavsiya etiladi.",
  },
  {
    id: 'piyoz',
    name: 'Piyoz',
    prices: [3900, 3850, 3800, 3800, 3750, 3700, 3700],
    forecast:
      "Piyoz narxi 5 foizga pasaydi — omborlarda saqlanayotgan mahsulot hajmi katta, eksport sekinlashgan. Bahorgi navlar chiqishiga qadar narx pastligicha qolishi kutilmoqda, shuning uchun kutish tavsiya etiladi. Faqat sifati pasayayotgan partiyalarni hozir chiqarib yuborish maqbul.",
  },
  {
    id: 'olma',
    name: 'Olma',
    prices: [9500, 9800, 10000, 10200, 10500, 10800, 11000],
    forecast:
      "Olma narxi 7 kunda 16 foizga ko'tarildi — qishki saqlash muddati cho'zilgani va Qozog'iston hamda Rossiyaga eksport talabi ortgani sabab. Yo'qotish kam bo'lgan navlar hozir eng yuqori narx bilan sotilmoqda. Kelgusi 2-3 haftada narx barqarorlashadi — bu esa sotish uchun qulay oyna.",
  },
];

/** Whole-week change in percent, rounded. */
export function weekChange(crop: Crop): number {
  const first = crop.prices[0];
  const last = crop.prices[crop.prices.length - 1];
  return Math.round(((last - first) / first) * 100);
}

/** Rising trend -> sell now, falling -> wait. Always consistent with data. */
export function recommendation(crop: Crop): 'sell' | 'wait' {
  return weekChange(crop) > 0 ? 'sell' : 'wait';
}

export function currentPrice(crop: Crop): number {
  return crop.prices[crop.prices.length - 1];
}

/** Weekday labels for the last 7 days ending today (Du, Se, Ch...). */
export function last7Labels(): string[] {
  const labels: string[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    labels.push(weekdaysShort[d.getDay()]);
  }
  return labels;
}

/** Chart series: [{day, narx}] */
export function last7Series(crop: Crop): { day: string; narx: number }[] {
  return last7Labels().map((day, i) => ({ day, narx: crop.prices[i] }));
}
