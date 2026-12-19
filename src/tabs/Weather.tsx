import { AlertTriangle, Cloud, CloudFog, CloudRain, CloudSnow, CloudSun, Droplets, Loader2, Sprout, Sun, Thermometer, Wind } from 'lucide-react';
import { useEffect, useState } from 'react';
import Card from '../components/Card';
import type { ForecastDay } from '../data/weather';
import { uz } from '../i18n/uz';
import { getAgroWeather, type AgroWeather } from '../services/aiService';

export default function Weather() {
  const [weather, setWeather] = useState<AgroWeather | null>(null);
  const [source, setSource] = useState<'gemini' | 'open-meteo' | 'demo'>('demo');

  useEffect(() => {
    let active = true;
    void getAgroWeather().then((response) => {
      if (!active) return;
      setWeather(response.data);
      setSource(response.source);
    });
    return () => { active = false; };
  }, []);

  if (!weather) {
    return (
      <div className="flex flex-col gap-3" aria-live="polite">
        <h1 className="text-xl font-extrabold text-forest dark:text-emerald-50">{uz.weather.heading}</h1>
        <Card className="flex min-h-40 items-center justify-center gap-2 text-sm text-slate-500 dark:text-emerald-200">
          <Loader2 className="h-4 w-4 animate-spin" />{uz.weather.loading}
        </Card>
      </div>
    );
  }

  const { current, days } = weather;

  // The warning banner is derived from the forecast data, not hard-coded:
  const tomorrow = days[1];
  const rainTomorrow = tomorrow?.rain ?? false;
  const bestDay = days.slice(2).find((d) => !d.rain) ?? days.find((d) => !d.rain);
  const frostTomorrow = (tomorrow?.tempMin ?? 10) <= 1;
  const irrigationNeeded = current.soil < 28;

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-forest dark:text-emerald-50">{uz.weather.heading}</h1>
      </div>

      <Card className="flex flex-col gap-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          {uz.weather.nowLabel}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <WeatherIcon code={current.weatherCode} className="h-14 w-14 text-emerald-300" />
          <div>
            <p className="text-5xl font-extrabold text-forest dark:text-emerald-50">{current.temp}°</p>
            <p className="text-sm font-semibold text-slate-500 dark:text-emerald-200/80">
              {current.condition}
            </p>
          </div>
          <div className="ml-auto flex flex-col gap-1.5 text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Droplets className="h-4 w-4 text-sky-500" />
              {current.humidity}% · {uz.weather.humidity}
            </span>
            <span className="flex items-center gap-1.5">
              <Wind className="h-4 w-4 text-slate-400" />
              {current.wind} {uz.weather.windUnit}
            </span>
            <span className="flex items-center gap-1.5">
              <Sprout className="h-4 w-4 text-emerald-600" />
              {current.soil}% · {uz.weather.soil}
            </span>
            <span className="flex items-center gap-1.5">
              <Thermometer className="h-4 w-4 text-amber-400" />
              {current.soilTemp}°C · {uz.weather.soilTemp}
            </span>
          </div>
        </div>
      </Card>

      <Card className="grid gap-4 sm:grid-cols-2">
        <SoilGauge label={uz.weather.soil} value={current.soil} suffix="%" max={100} />
        <SoilGauge label={uz.weather.soilTemp} value={current.soilTemp} suffix="°C" max={45} />
      </Card>

      <div className={`flex flex-col gap-2 rounded-xl border p-4 ${frostTomorrow ? 'border-red-800 bg-red-950/40' : irrigationNeeded ? 'border-amber-800 bg-amber-950/30' : 'border-emerald-800 bg-emerald-950/30'}`}>
        <p className="text-sm font-extrabold text-amber-800 dark:text-amber-300">
          <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" />{uz.weather.warningTitle}</span>
        </p>
        {frostTomorrow && <p className="text-sm font-semibold text-red-200">{uz.weather.frostAlert(tomorrow.tempMin)}</p>}
        {rainTomorrow && <p className="text-sm font-semibold text-amber-200">{uz.weather.warningRain}</p>}
        {irrigationNeeded && <p className="text-sm font-semibold text-amber-200">{uz.weather.irrigationAlert(current.soil)}</p>}
        {!frostTomorrow && !rainTomorrow && !irrigationNeeded && <p className="text-sm font-semibold text-emerald-200">{uz.weather.noRainTitle}</p>}
        {rainTomorrow && <p className="text-xs leading-relaxed text-amber-200/80">{uz.weather.warningReason}</p>}
        {bestDay && rainTomorrow && <p className="text-xs font-semibold text-amber-200">{uz.weather.bestDay(bestDay.name, `${bestDay.condition.toLowerCase()}, ${uz.weather.wind.toLowerCase()} ${bestDay.wind} ${uz.weather.windUnit}`)}</p>}
      </div>

      <Card className="flex flex-col gap-1">
        <h2 className="mb-1 text-base font-extrabold text-forest dark:text-emerald-50">
          {uz.weather.forecastTitle}
        </h2>
        {days.map((d, i) => (
          <ForecastRow key={d.name + i} day={d} />
        ))}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-extrabold text-forest dark:text-emerald-50">
          {uz.weather.soilChartTitle}
        </h2>
        <div className="flex h-[120px] items-end justify-between gap-2 px-1">
          {days.map((d) => {
            const height = Math.max(15, Math.min(100, Math.round(d.soil * 2.2)));
            const low = d.soil < 28;
            return (
              <div key={d.short} className="flex h-full w-full flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold text-slate-500 dark:text-emerald-200/80">
                  {d.soil}%
                </span>
                <div
                  className={`w-full rounded-md ${low ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ height: `${height}%` }}
                />
                <span className="text-[10px] font-semibold text-slate-500 dark:text-emerald-200/70">
                  {d.short}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400 dark:text-emerald-200/60">{uz.weather.soilLowNote}</p>
      </Card>
      <p className="text-center text-[11px] text-slate-500 dark:text-emerald-200/60">
        {source === 'open-meteo' ? uz.weather.liveSource : uz.weather.demoSource}
      </p>
    </div>
  );
}

function ForecastRow({ day }: { day: ForecastDay }) {
  const lowSoil = day.soil < 28;
  return (
    <div className="flex items-center gap-2 rounded-xl px-2 py-2.5 odd:bg-emerald-50/60 dark:odd:bg-emerald-900/40">
      <span className="w-[76px] shrink-0 text-xs font-bold text-slate-600 dark:text-emerald-100">
        {day.name}
      </span>
      <WeatherIcon code={day.weatherCode} className="h-5 w-5 shrink-0 text-emerald-300" />
      <span className="w-9 text-center text-sm font-extrabold text-forest dark:text-emerald-50">
        {day.temp}°
      </span>
      <span className="ml-auto flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-emerald-200/80">
        <span className="flex items-center gap-0.5">
          <Droplets className="h-3.5 w-3.5 text-sky-500" />
          {day.humidity}%
        </span>
        <span className="flex items-center gap-0.5">
          <Wind className="h-3.5 w-3.5 text-slate-400" />
          {day.wind}
        </span>
        <span
          className={`flex items-center gap-0.5 ${
            lowSoil ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
          }`}
        >
          <Sprout className="h-3.5 w-3.5" />
          {day.soil}%
        </span>
      </span>
    </div>
  );
}

function WeatherIcon({ code, className }: { code: number; className: string }) {
  const Icon = code === 0 ? Sun : code <= 3 ? CloudSun : code === 45 || code === 48 ? CloudFog : code >= 71 && code <= 77 ? CloudSnow : code >= 51 && code <= 82 ? CloudRain : Cloud;
  return <Icon className={className} aria-hidden="true" />;
}

function SoilGauge({ label, value, suffix, max }: { label: string; value: number; suffix: string; max: number }) {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-semibold text-slate-500 dark:text-emerald-200/70">{label}</span>
        <span className="tabular-nums text-lg font-bold text-forest dark:text-emerald-50">{value}{suffix}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-emerald-950">
        <div className="h-full rounded-full bg-lime-400 transition-all" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
