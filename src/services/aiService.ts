import { DEMO_DIAGNOSES, diagnosisById, type Diagnosis } from '../data/diagnoses';
import { getForecast, type CurrentWeather, type ForecastDay } from '../data/weather';
import { currentPrice, recommendation, type Crop } from '../data/market';
import { type Guide, type QuizQuestion } from '../data/library';
import { weekdays } from '../i18n/uz';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export type ResultSource = 'gemini' | 'open-meteo' | 'demo';

export interface ServiceResult<T> {
  data: T;
  source: ResultSource;
}

export interface AgroWeather {
  current: Omit<CurrentWeather, 'emoji'> & { weatherCode: number; soilTemp: number; rain: boolean };
  days: (Omit<ForecastDay, 'emoji'> & { weatherCode: number; soilTemp: number })[];
}

async function askGemini(prompt: string, image?: { data: string; mimeType: string }): Promise<string> {
  if (!GEMINI_KEY) throw new Error('Gemini key is not configured');

  const parts: Array<Record<string, unknown>> = [{ text: prompt }];
  if (image) parts.push({ inline_data: { mime_type: image.mimeType, data: image.data } });
  const response = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(GEMINI_KEY)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Gemini request failed: ${response.status}`);

  const payload = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim();
  if (!text) throw new Error('Gemini returned an empty response');
  return text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
}

function parseJson<T>(text: string): T {
  return JSON.parse(text) as T;
}

async function compressImage(file: File): Promise<{ data: string; mimeType: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 768 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image compression is unavailable');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encoded = canvas.toDataURL('image/jpeg', 0.62);
  return { data: encoded.slice(encoded.indexOf(',') + 1), mimeType: 'image/jpeg' };
}

function normalizeDiagnosis(value: Partial<Diagnosis>, fallback: Diagnosis): Diagnosis {
  const kind = value.kind === 'pest' ? 'pest' : 'disease';
  const risk = value.risk === 'high' || value.risk === 'medium' ? value.risk : 'low';
  const advice = Array.isArray(value.advice)
    ? value.advice.filter((item): item is string => typeof item === 'string').slice(0, 5)
    : fallback.advice;
  return {
    ...fallback,
    ...value,
    kind,
    risk,
    confidence: Math.max(0, Math.min(100, Number(value.confidence) || fallback.confidence)),
    advice: advice.length ? advice : fallback.advice,
  };
}

export async function diagnoseImage(
  file: File | null,
  sampleId: string | null,
  photoFallback: Diagnosis = DEMO_DIAGNOSES[0],
): Promise<ServiceResult<Diagnosis>> {
  const fallback = sampleId ? diagnosisById(sampleId) : photoFallback;
  if (!GEMINI_KEY) return { data: fallback, source: 'demo' };

  try {
    const image = file ? await compressImage(file) : undefined;
    const prompt = `You are an agronomist supporting farms in Uzbekistan. Analyze the supplied crop image${sampleId ? `; use the ${fallback.name} sample as context` : ''}. Return only JSON with keys name, latin, kind (disease or pest), confidence (integer 0-100), risk (low, medium, high), symptoms (Uzbek Latin), and advice (3 concise Uzbek Latin steps). Be cautious: state uncertainty and do not invent chemical dosages. If no image is supplied, use the sample context. The image may be compressed.`;
    const parsed = parseJson<Partial<Diagnosis>>(await askGemini(prompt, image));
    return { data: normalizeDiagnosis(parsed, fallback), source: 'gemini' };
  } catch {
    return { data: fallback, source: 'demo' };
  }
}

export interface MarketGuidance {
  recommendation: 'sell' | 'wait';
  summary: string;
}

export async function getMarketGuidance(crop: Crop): Promise<ServiceResult<MarketGuidance>> {
  const fallback = { recommendation: recommendation(crop), summary: crop.forecast };
  if (!GEMINI_KEY) return { data: fallback, source: 'demo' };

  try {
    const data = parseJson<Partial<MarketGuidance>>(
      await askGemini(
        `Provide cautious Uzbek Latin market guidance for ${crop.name}. The sample price series is ${crop.prices.join(', ')} so'm/kg; latest is ${currentPrice(crop)} so'm/kg. Return JSON: recommendation (sell or wait), summary (2-3 sentences, explicitly note this is not a live wholesale feed).`,
      ),
    );
    return {
      data: {
        recommendation: data.recommendation === 'wait' ? 'wait' : 'sell',
        summary: typeof data.summary === 'string' ? data.summary : fallback.summary,
      },
      source: 'gemini',
    };
  } catch {
    return { data: fallback, source: 'demo' };
  }
}

export async function explainGuide(guide: Guide): Promise<ServiceResult<string[]>> {
  if (!GEMINI_KEY) return { data: guide.aiSummary, source: 'demo' };
  try {
    const data = parseJson<{ points?: unknown }>(
      await askGemini(
        `Explain this agronomy guide in 3 short practical points in Uzbek Latin. Title: ${guide.title}. Content: ${guide.content}. Return JSON with points as a string array.`,
      ),
    );
    const points = Array.isArray(data.points)
      ? data.points.filter((point): point is string => typeof point === 'string').slice(0, 4)
      : [];
    return { data: points.length ? points : guide.aiSummary, source: 'gemini' };
  } catch {
    return { data: guide.aiSummary, source: 'demo' };
  }
}

export async function generateQuiz(guide: Guide): Promise<ServiceResult<QuizQuestion[]>> {
  if (!GEMINI_KEY) return { data: guide.quiz, source: 'demo' };
  try {
    const data = parseJson<{ questions?: unknown }>(
      await askGemini(
        `Create 3 multiple choice questions in Uzbek Latin based on this guide. Return JSON with questions, each containing q, options (exactly 3 strings), and correct (zero-based integer). Title: ${guide.title}. Content: ${guide.content}`,
      ),
    );
    const questions = Array.isArray(data.questions)
      ? data.questions
          .filter((question): question is QuizQuestion => {
            if (!question || typeof question !== 'object') return false;
            const item = question as Partial<QuizQuestion>;
            return typeof item.q === 'string' && Array.isArray(item.options) && item.options.length === 3 &&
              item.options.every((option) => typeof option === 'string') &&
              Number.isInteger(item.correct) && Number(item.correct) >= 0 && Number(item.correct) < 3;
          })
          .slice(0, 3)
      : [];
    return { data: questions.length === 3 ? questions : guide.quiz, source: 'gemini' };
  } catch {
    return { data: guide.quiz, source: 'demo' };
  }
}

function weatherDescription(code: number): string {
  if (code === 0) return 'Ochiq';
  if (code <= 3) return 'Bulutli';
  if (code === 45 || code === 48) return 'Tuman';
  if (code < 70) return "Yomg'ir";
  if (code < 80) return 'Qor';
  if (code < 83) return "Jala";
  return 'Momaqaldiroq';
}

function weatherFallback(): AgroWeather {
  const forecast = getForecast();
  return {
    current: {
      ...forecast.current,
      weatherCode: 2,
      soilTemp: 21,
      rain: false,
    },
    days: forecast.days.map((day) => ({ ...day, weatherCode: day.rain ? 61 : 1, soilTemp: 20 })),
  };
}

export async function getAgroWeather(): Promise<ServiceResult<AgroWeather>> {
  const fallback = weatherFallback();
  const params = new URLSearchParams({
    latitude: '40.1039',
    longitude: '65.3556',
    current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
    hourly: 'soil_temperature_0cm,soil_moisture_0_to_1cm,precipitation_probability,relative_humidity_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '5',
  });
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Weather request failed');
    const payload = (await response.json()) as {
      current: { temperature_2m: number; relative_humidity_2m: number; precipitation: number; weather_code: number; wind_speed_10m: number };
      hourly: { time: string[]; soil_temperature_0cm: number[]; soil_moisture_0_to_1cm: number[]; precipitation_probability: number[]; relative_humidity_2m: number[] };
      daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[]; precipitation_sum: number[]; wind_speed_10m_max: number[] };
    };
    const nearestHour = payload.hourly.time.reduce(
      (best, time, index) => Math.abs(new Date(time).getTime() - Date.now()) < Math.abs(new Date(payload.hourly.time[best]).getTime() - Date.now()) ? index : best,
      0,
    );
    const currentCode = payload.current.weather_code;
    const days = payload.daily.time.map((date, index) => {
      const hourIndex = payload.hourly.time.findIndex((time) => time.startsWith(`${date}T12`));
      const soilIndex = hourIndex >= 0 ? hourIndex : Math.min(index * 24 + 12, payload.hourly.time.length - 1);
      const dateValue = new Date(`${date}T12:00:00`);
      const code = payload.daily.weather_code[index];
      const rain = payload.daily.precipitation_sum[index] > 0.1 || payload.daily.precipitation_probability_max[index] >= 40;
      return {
        name: weekdays[dateValue.getDay()],
        short: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][dateValue.getDay()],
        condition: weatherDescription(code),
        temp: Math.round(payload.daily.temperature_2m_max[index]),
        tempMin: Math.round(payload.daily.temperature_2m_min[index]),
        humidity: payload.hourly.relative_humidity_2m[soilIndex] ?? payload.current.relative_humidity_2m,
        wind: Math.round(payload.daily.wind_speed_10m_max[index]),
        soil: Math.round((payload.hourly.soil_moisture_0_to_1cm[soilIndex] ?? 0) * 100),
        soilTemp: Math.round(payload.hourly.soil_temperature_0cm[soilIndex] ?? 0),
        rain,
        weatherCode: code,
      };
    });
    const current: AgroWeather['current'] = {
      condition: weatherDescription(currentCode),
      temp: Math.round(payload.current.temperature_2m),
      humidity: payload.current.relative_humidity_2m,
      wind: Math.round(payload.current.wind_speed_10m),
      soil: Math.round((payload.hourly.soil_moisture_0_to_1cm[nearestHour] ?? 0) * 100),
      soilTemp: Math.round(payload.hourly.soil_temperature_0cm[nearestHour] ?? 0),
      weatherCode: currentCode,
      rain: payload.current.precipitation > 0,
    };
    return { data: { current, days }, source: 'open-meteo' };
  } catch {
    return { data: fallback, source: 'demo' };
  } finally {
    window.clearTimeout(timeout);
  }
}