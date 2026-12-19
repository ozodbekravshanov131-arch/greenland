// Offline fixture diagnoses used when Gemini is not configured or unavailable.

export type RiskLevel = 'high' | 'medium' | 'low';
export type DiagnosisKind = 'disease' | 'pest';

export interface Diagnosis {
  id: string;
  name: string;
  latin: string;
  kind: DiagnosisKind;
  confidence: number; // percent
  risk: RiskLevel;
  symptoms: string;
  advice: string[]; // 3 concrete sentences with real preparations and timing
}

export const DEMO_DIAGNOSES: Diagnosis[] = [
  {
    id: 'pomidor-fitoftorozi',
    name: 'Pomidor fitoftorozi',
    latin: 'Phytophthora infestans',
    kind: 'disease',
    confidence: 92,
    risk: 'high',
    symptoms:
      "Barglarda jigarrang dog'lar, orqa tomonida kulrang g'ubor va poyada qora dog'lar ko'rinadi.",
    advice: [
      "Barglarning pastki qismiga Ridomil Gold (mankozeb + metalaksil) preparatini 10 litr suvga 25 gramm nisbatida aralashtirib purqang va 7-10 kundan keyin takrorlang.",
      "Davolashni erta tongda (soat 6-8 oralig'ida) o'tkazing — barglar quruq bo'lganda preparat yaxshi yopishadi.",
      "Kasallangan barg va mevalarni yig'ib, daladan tashqarida yo'q qiling va o'simlik orasini havodor qoldiring.",
    ],
  },
  {
    id: 'kolorado-qongizi',
    name: "Kolorado qo'ng'izi",
    latin: 'Leptinotarsa decemlineata',
    kind: 'pest',
    confidence: 87,
    risk: 'medium',
    symptoms:
      "Barglarda qirralari to'q jigarrang chiziqlar va to'q sariq rangli lichinkalar ko'rinadi.",
    advice: [
      "Aktara 240 SC yoki Konfidor preparatini 10 litr suvga 8 millilitr nisbatida aralashtirib, lichinkalar 1-2 yosh bosqichida purqang — bu davrda ular preparatga eng sezgir bo'ladi.",
      "Purqashni erta tongda (soat 6-10) yoki kechqurun o'tkazing va 7 kundan keyin takrorlang.",
      "Kichik maydonlarda qo'ng'izlarni qo'lda yig'ib tushish va kuzgi chuqur haydash ham samarali.",
    ],
  },
  {
    id: 'unshudring',
    name: 'Un-shudring (oidium)',
    latin: 'Oidium spp.',
    kind: 'disease',
    confidence: 88,
    risk: 'low',
    symptoms:
      "Barg va poyalarda unga o'xshash oq qublamalar, keyinchalik sarg'aygan dog'lar paydo bo'ladi.",
    advice: [
      "Tiovit Jet (oltingugurt asosidagi) preparatini 10 litr suvga 40 gramm nisbatida purqang va 10-12 kundan keyin takrorlang.",
      "Kasallik ilk bosqichda aniqlandi va xavf past — shoshilinch purqash o'rniga bir hafta kuzatib, keyin davolash yetarli.",
      "Ekin orasini havodor qoldiring va ortiqcha azotli o'g'it bermang — bu kasallikni kuchaytiradi.",
    ],
  },
];

export function diagnosisById(id: string): Diagnosis {
  const found = DEMO_DIAGNOSES.find((d) => d.id === id);
  return found ?? DEMO_DIAGNOSES[0];
}
