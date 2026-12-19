// Single source of truth for EVERY user-facing Uzbek (Latin script) string:
// buttons, labels, placeholders, empty states, chart labels, AI responses.
// Components must not hard-code Uzbek text — import from this file.
// This file also provides Uzbek number words for speech (Web Speech API).

// ---------------------------------------------------------------------------
// Number helpers
// ---------------------------------------------------------------------------

/** Thousands separator is a thin space, e.g. 7500 -> "7 500". */
export function formatSom(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
}

const ONES = ['nol', 'bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz', "to'qqiz"];
const TENS = ['', "o'n", 'yigirma', "o'ttiz", 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', "to'qson"];

function underHundred(n: number): string {
  if (n < 10) return ONES[n];
  if (n < 20) return TENS[1] + (n > 10 ? ` ${ONES[n - 10]}` : '');
  return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
}

function underThousand(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  return (h ? `${ONES[h]} yuz` : '') + (rest ? `${h ? ' ' : ''}${underHundred(rest)}` : '');
}

/** Uzbek words for 0..999 999 999 — used to build speech text. */
export function numberToUzbekWords(n: number): string {
  if (n < 0) return String(n);
  if (n < 1000) return underThousand(n);
  if (n < 1_000_000) {
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    return `${underThousand(thousands)} ming${rest ? ` ${underThousand(rest)}` : ''}`;
  }
  const millions = Math.floor(n / 1_000_000);
  const rest = n % 1_000_000;
  return `${underThousand(millions)} million${rest ? ` ${underThousand(rest)}` : ''}`;
}

/**
 * Converts every number, % and unit in a text into Uzbek words
 * so speech synthesis reads them naturally.
 */
export function speechify(text: string): string {
  return text
    .replace(/№\s*/g, '')
    .replace(/\d+/g, (m) => numberToUzbekWords(parseInt(m, 10)))
    .replace(/%/g, ' foiz')
    .replace(/°C?/g, ' daraja')
    .replace(/\bga\b/g, 'gektar')
    .replace(/\bsm\b/g, 'santimetr')
    .replace(/\bkg\b/g, 'kilogramm')
    .replace(/\bkm\/s\b/g, 'kilometr sekundda');
}

// ---------------------------------------------------------------------------
// Weekday names (Latin Uzbek)
// ---------------------------------------------------------------------------

export const weekdays = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
export const weekdaysShort = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];

// ---------------------------------------------------------------------------
// UI strings
// ---------------------------------------------------------------------------

export const uz = {
  header: {
    brand: 'Greenland',
    region: 'Navoiy viloyati',
    greeting: 'Xush kelibsiz',
    workspace: 'Agro boshqaruv paneli',
  },
  tabs: {
    agronom: 'AI Agronom',
    map: 'Xarita',
    market: 'Bozor',
    weather: 'Ob-havo',
    library: 'Kutubxona',
  },
  common: {
    speechUnsupported: "Brauzeringiz ovozli o'qishni qo'llamaydi.",
    stop: "To'xtatish",
    close: 'Yopish',
    demoNote: "Demo: barcha ma'lumotlar namunaviy.",
    liveAiNote: "Gemini AI tahlili. Natijani mutaxassis bilan tekshiring.",
  },
  agronom: {
    heading: 'AI Agronom',
    subtitle: "Rasm yuboring — AI kasallik yoki zararkivandni aniqlab beradi",
    uploadPrompt: "O'simlik bargini yoki hasharotni rasmga oling",
    compressionNote: 'Yuborishdan oldin rasm siqiladi va past tezlikdagi tarmoq uchun kichraytiriladi.',
    chooseDemo: 'Yoki namunani tanlang:',
    analyze: 'Tahlil qilish',
    analyzing: 'Rasm tahlil qilinmoqda...',
    analyzingHint: 'AI model belgilarni ko\'rib chiqmoqda',
    identified: 'Aniqlandi',
    disease: 'Kasallik',
    pest: 'Hasharot',
    aiConfidence: 'AI ishonchi',
    riskLevel: 'Xavf darajasi',
    riskHigh: 'Yuqori',
    riskMedium: "O'rta",
    riskLow: 'Past',
    symptoms: 'Belgilar',
    advice: 'Tavsiya etilgan chora',
    listen: 'Ovozli eshitish',
    stop: "To'xtatish",
    demoNote: 'Demo rejim: tashxis namunaviy AI javobini ko\'rsatadi.',
  },
  map: {
    heading: 'Unumdorlik Xaritasi',
    subtitle: "Sun'iy yo'ldosh NDVI tahlili · Navoiy viloyati",
    locationLabel: 'Karmana tumani · Zarafshon vodiysi',
    plotName: 'Namunaviy dala № 1 — 42 ga',
    draw: 'Maydonni belgilash',
    drawActive: "Belgilash yoniq — xaritaga bosing",
    finish: 'Yakunlash',
    clear: 'Tozalash',
    drawingHint: "Xaritaga bosib nuqta qo'ying (kamida 3 ta)",
    pointsCount: (n: number) => `Nuqtalar: ${n} (kamida 3 ta)`,
    areaTitle: 'Sizning maydoningiz',
    areaValue: (ga: number) => `${ga.toFixed(1)} ga`,
    areaPoints: (n: number) => `${n} nuqta orqali belgilandi`,
    legendTitle: 'Zonalar sharhi',
    legendGreen: 'Yashil — Yuqori unumdorlik — 65%',
    legendYellow: "Sariq — O'rtacha, sug'orish kerak — 25%",
    legendRed: "Qizil — Unumdorligi past / sho'rlangan — 10%",
    aiTitle: 'AI xulosa',
    aiBullets: [
      "Sariq zonalar (25%)ga qo'shimcha sug'orish rejasini kiriting — tuproq namligi chegaradan past.",
      "Qizil zonalar (10%)da yuvish sug'orishi o'tkazilib, gips solinsin — sho'rlanish kamayadi.",
      "Yashil zonalar (65%)da unumdorlik yuqori — bu joylar g'o'za yoki bug'doy uchun eng qulay.",
    ],
    listen: 'Xulosani tinglash',
    speechIntro: 'Namunaviy dala bir, maydoni qirq ikki gektar.',
    tilesFailed: "Yo'ldosh tasviri yuklanmadi — sxematik rejim",
    parcelTitle: 'Tanlangan zona',
    parcelSalinity: "Sho'rlanish xavfini tekshiring. Drenaj holatini baholab, zarur bo'lsa yuvish sug'orishini rejalashtiring.",
    parcelWater: "Namlikni kuzating va sug'orishni ildiz zonasiga yo'naltirib, suv sarfini kamaytiring.",
    parcelHealthy: "O'simlik qoplami barqaror. Mavjud sug'orish jadvalini davom ettiring.",
  },
  market: {
    heading: 'Bozor Tahlili',
    subtitle: "Ulgurji narxlar · oxirgi 7 kun · so'm/kg",
    sell: 'Sotish tavsiya etiladi',
    wait: 'Kutish tavsiya etiladi',
    currentPrice: 'Bugungi narx',
    weekChange: "7 kunlik o'zgarish",
    trendUp: (v: number) => `+${v}%`,
    trendDown: (v: number) => `${v}%`,
    priceValue: (v: number) => `${formatSom(v)} so'm/kg`,
    aiTitle: 'AI bashorati',
    loadingGuidance: "Narxlar bo'yicha tavsiya tayyorlanmoqda...",
    demoFeedNote: "Namunaviy narxlar va AI tavsiyasi. Jonli bozor tasmasi ulanmagan.",
    geminiGuidanceNote: "Narx grafigi namunaviy; jonli bozor tasmasi ulanmagan. AI tavsiyasi Gemini orqali berildi.",
    chartTitle: (name: string) => `${name} narxi — oxirgi 7 kun`,
    selectHint: 'Batafsil tahlil uchun ekin kartasini tanlang',
    priceUnit: "so'm/kg",
  },
  weather: {
    heading: 'Ob-havo AI',
    nowLabel: 'Navoiy shahri · hozir',
    humidity: 'Namlik',
    wind: 'Shamol',
    windUnit: 'km/s',
    soil: 'Tuproq namligi',
    forecastTitle: '5 kunlik agro-prognoz',
    soilChartTitle: 'Tuproq namligi dinamikasi — 5 kun',
    soilLowNote: "28%dan past qiymatlar (sariq) qo'shimcha sug'orishni talab qiladi.",
    warningTitle: 'AI agro-ogohlantirish',
    warningRain: "Ertaga yomg'ir kutilmoqda, bugun o'g'it bermang.",
    warningReason: "Sabab: yomg'ir o'g'it va himoya preparatlarini yuvib yuboradi — xarajat bekor ketadi.",
    bestDay: (day: string, detail: string) => `Davolash uchun eng qulay kun — ${day} (${detail}).`,
    noRainTitle: "Yaqin kunlarda yomg'ir kutilmoqda emas.",
    noRainAdvice: "Shu sababli bugun va ertaga o'g'it berish uchun qulay sharoit hisoblanadi.",
    loading: "Ob-havo ma'lumotlari yuklanmoqda...",
    soilTemp: 'Tuproq harorati',
    frostAlert: (temp: number) => `Ertaga sovuq xavfi bor: minimal harorat ${temp}°C. Nozik ekinlarni himoyalang.`,
    irrigationAlert: (value: number) => `Tuproq namligi ${value}%: tomchilatib sug'orish rejasini tekshiring.`,
    liveSource: "Open-Meteo jonli ob-havo ma'lumotlari",
    demoSource: "Namuna ma'lumotlari: Open-Meteo hozircha ulanmagan.",
  },
  library: {
    heading: 'Agro-Kutubxona',
    subtitle: "Qo'llanmalar, atlaslar va AI testlar",
    filterAll: 'Barchasi',
    aiBrief: 'AI qisqacha tushuntirish',
    quiz: 'Bilimni tekshirish',
    generateQuiz: 'Yangi test',
    searchPlaceholder: "Qo'llanma qidirish",
    emptySearch: "Bu so'rov bo'yicha qo'llanma topilmadi.",
    offlineNote: "Qo'llanmalar va namunaviy testlar internet bo'lmaganda ham mavjud.",
    result: (score: number) => `Natija: ${score}/3`,
    retry: 'Qayta urinish',
    resultMessages: [
      "O'rganishni davom ettiring — qo'llanmani yana ko'rib chiqing.",
      'Yaxshi boshlanish! Yana bir oz amaliyot qilsangiz kifoya.',
      "Juda yaxshi! Mavzuni deyarli to'liq o'zlashtirdingiz.",
      'Ajoyib! Bu mavzuni to\'liq o\'zlashtirdingiz.',
    ],
    pages: (n: number) => `${n} bet`,
  },
};
