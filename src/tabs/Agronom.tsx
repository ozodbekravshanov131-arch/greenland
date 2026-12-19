import { useEffect, useRef, useState } from 'react';
import { Camera, Lightbulb, Loader2, ScanSearch } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import VoiceButton from '../components/VoiceButton';
import {
  DEMO_DIAGNOSES,
  type Diagnosis,
  type RiskLevel,
} from '../data/diagnoses';
import { uz } from '../i18n/uz';
import { diagnoseImage, type ResultSource } from '../services/aiService';

const RISK_LABEL: Record<RiskLevel, string> = {
  high: uz.agronom.riskHigh,
  medium: uz.agronom.riskMedium,
  low: uz.agronom.riskLow,
};
const RISK_VARIANT: Record<RiskLevel, 'red' | 'amber' | 'green'> = {
  high: 'red',
  medium: 'amber',
  low: 'green',
};

export default function Agronom() {
  const [demoId, setDemoId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<Diagnosis | null>(null);
  const [resultSource, setResultSource] = useState<ResultSource>('demo');
  const [photoCycle, setPhotoCycle] = useState(0);
  const photoUrlRef = useRef<string | null>(null);

  // Cleanup timers and object URLs on unmount.
  useEffect(() => {
    return () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    };
  }, []);

  const canAnalyze = (demoId !== null || photoUrl !== null) && !analyzing;

  function clearPhoto() {
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    photoUrlRef.current = null;
  }

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    clearPhoto();
    const url = URL.createObjectURL(file);
    photoUrlRef.current = url;
    setPhotoUrl(url);
    setFile(file);
    setDemoId(null);
    setResult(null);
    e.target.value = ''; // allow picking the same file again
  }

  function pickDemo(id: string) {
    if (analyzing) return;
    if (photoUrl) clearPhoto();
    setDemoId((prev) => (prev === id ? null : id));
    setResult(null);
  }

  async function analyze() {
    if (!canAnalyze) return;
    setAnalyzing(true);
    setResult(null);
    const response = await diagnoseImage(
      file,
      demoId,
      DEMO_DIAGNOSES[photoCycle % DEMO_DIAGNOSES.length],
    );
    finish(response.data, response.source);
  }

  function finish(d: Diagnosis, source: ResultSource) {
    setAnalyzing(false);
    setResult(d);
    setResultSource(source);
    setPhotoCycle((c) => c + 1);
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-forest dark:text-emerald-50">{uz.agronom.heading}</h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-emerald-200/70">{uz.agronom.subtitle}</p>
      </div>

      <Card className="flex flex-col gap-3">
        <label className="flex min-h-[130px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-3 text-center transition active:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-900/40 dark:active:bg-emerald-900/70">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={onPickFile}
          />
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={uz.agronom.uploadPrompt}
              className="max-h-[180px] rounded-lg object-contain"
            />
          ) : (
            <>
              <Camera className="h-8 w-8 text-emerald-500" />
              <span className="text-sm font-semibold text-forest dark:text-emerald-100">
                {uz.agronom.uploadPrompt}
              </span>
            </>
          )}
        </label>
        <p className="text-[11px] text-slate-500 dark:text-emerald-200/60">{uz.agronom.compressionNote}</p>

        <p className="text-xs font-semibold text-slate-500 dark:text-emerald-200/70">
          {uz.agronom.chooseDemo}
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_DIAGNOSES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => pickDemo(d.id)}
              className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold transition active:scale-95 ${
                demoId === d.id
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-emerald-100'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!canAnalyze}
          onClick={analyze}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white shadow transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {analyzing ? <Loader2 className="h-5 w-5 animate-spin" /> : <ScanSearch className="h-5 w-5" />}
          {analyzing ? uz.agronom.analyzing : uz.agronom.analyze}
        </button>
      </Card>

      {analyzing && (
        <Card className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-forest dark:text-emerald-100">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
            {uz.agronom.analyzingHint}
          </p>
          <div className="animate-pulse space-y-2.5">
            <div className="h-5 w-2/3 rounded-lg bg-emerald-100 dark:bg-emerald-800" />
            <div className="h-3 w-1/2 rounded-lg bg-emerald-100 dark:bg-emerald-800" />
            <div className="h-3 w-3/4 rounded-lg bg-emerald-100 dark:bg-emerald-800" />
            <div className="h-16 w-full rounded-lg bg-emerald-100 dark:bg-emerald-800" />
            <div className="h-3 w-5/6 rounded-lg bg-emerald-100 dark:bg-emerald-800" />
          </div>
        </Card>
      )}

      {result && !analyzing && <DiagnosisCard diagnosis={result} source={resultSource} />}
    </div>
  );
}

function DiagnosisCard({ diagnosis: d, source }: { diagnosis: Diagnosis; source: ResultSource }) {
  const kindLabel = d.kind === 'disease' ? uz.agronom.disease : uz.agronom.pest;
  const speechText = `${uz.agronom.identified}: ${d.name}, ${kindLabel}. ${uz.agronom.aiConfidence} ${d.confidence}%. ${uz.agronom.riskLevel}: ${RISK_LABEL[d.risk]}. ${uz.agronom.advice}: ${d.advice.join(' ')}`;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {uz.agronom.identified}
          </p>
          <h2 className="text-lg font-extrabold leading-tight text-forest dark:text-emerald-50">
            {d.name}
          </h2>
          <p className="text-xs italic text-slate-400 dark:text-emerald-200/60">{d.latin}</p>
        </div>
        <Badge variant={d.kind === 'disease' ? 'green' : 'amber'}>{kindLabel}</Badge>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-emerald-200/80">
          <span>{uz.agronom.aiConfidence}</span>
          <span>{d.confidence}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-700"
            style={{ width: `${d.confidence}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-500 dark:text-emerald-200/80">
          {uz.agronom.riskLevel}:
        </span>
        <Badge variant={RISK_VARIANT[d.risk]}>{RISK_LABEL[d.risk]}</Badge>
      </div>

      <p className="text-sm leading-relaxed text-slate-600 dark:text-emerald-100/90">
        <span className="font-semibold text-forest dark:text-emerald-200">{uz.agronom.symptoms}: </span>
        {d.symptoms}
      </p>

      <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/50">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest dark:text-emerald-300">
          <Lightbulb className="h-4 w-4" />
          {uz.agronom.advice}
        </p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed text-slate-700 dark:text-emerald-100/90">
          {d.advice.map((a, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-emerald-500">•</span>
              {a}
            </li>
          ))}
        </ul>
      </div>

      <VoiceButton text={speechText} label={uz.agronom.listen} />
      <p className="text-center text-[11px] text-slate-400 dark:text-emerald-200/50">
        {source === 'gemini' ? uz.common.liveAiNote : uz.agronom.demoNote}
      </p>
    </Card>
  );
}

