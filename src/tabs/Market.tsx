import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import {
  CROPS,
  currentPrice,
  last7Series,
  recommendation,
  weekChange,
  type Crop,
} from '../data/market';
import { formatSom, uz } from '../i18n/uz';
import { getMarketGuidance, type MarketGuidance } from '../services/aiService';

export default function Market() {
  const [selectedId, setSelectedId] = useState(CROPS[0].id);
  const [guidance, setGuidance] = useState<MarketGuidance | null>(null);
  const [guidanceSource, setGuidanceSource] = useState<'gemini' | 'open-meteo' | 'demo'>('demo');
  const selected = CROPS.find((c) => c.id === selectedId) ?? CROPS[0];
  const change = weekChange(selected);
  const chartData = last7Series(selected);

  useEffect(() => {
    let active = true;
    setGuidance(null);
    void getMarketGuidance(selected).then((response) => {
      if (!active) return;
      setGuidance(response.data);
      setGuidanceSource(response.source);
    });
    return () => { active = false; };
  }, [selected]);

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-forest dark:text-emerald-50">{uz.market.heading}</h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-emerald-200/70">{uz.market.subtitle}</p>
      </div>

      <div className="flex flex-col gap-2">
        {CROPS.map((crop) => (
          <CropCard
            key={crop.id}
            crop={crop}
            selected={crop.id === selectedId}
            onSelect={() => setSelectedId(crop.id)}
          />
        ))}
      </div>

      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-forest dark:text-emerald-50">
            {uz.market.chartTitle(selected.name)}
          </h2>
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-500">{selected.id}</span>
        </div>

        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`grad-${selected.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.3} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#94a3b8' }}
                tickMargin={8}
              />
              <YAxis hide domain={['auto', 'auto']} />
              <ChartTooltip content={<PriceTooltip />} />
              <Area
                type="monotone"
                dataKey="narx"
                stroke="#10B981"
                strokeWidth={2.5}
                fill={`url(#grad-${selected.id})`}
                dot={{ r: 3, strokeWidth: 0, fill: '#10B981' }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-emerald-200/70">{uz.market.currentPrice}:</span>
          <span className="font-extrabold text-forest dark:text-emerald-100">
            {uz.market.priceValue(currentPrice(selected))}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-emerald-200/70">{uz.market.weekChange}:</span>
          <TrendBadge value={change} />
        </div>

        <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/50">
          <p className="flex items-center gap-2 text-xs font-bold text-forest dark:text-emerald-300"><Sparkles className="h-4 w-4" aria-hidden="true" />{uz.market.aiTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-emerald-100/90">
            {guidance?.summary ?? uz.market.loadingGuidance}
          </p>
        </div>

        <p className="text-center text-[11px] text-slate-400 dark:text-emerald-200/50">
          {guidanceSource === 'gemini' ? uz.market.geminiGuidanceNote : uz.market.demoFeedNote}
        </p>
      </Card>
    </div>
  );
}

function CropCard({ crop, selected, onSelect }: { crop: Crop; selected: boolean; onSelect: () => void }) {
  const change = weekChange(crop);
  const rec = recommendation(crop);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm ring-1 transition active:scale-[0.99] dark:bg-emerald-900 ${
        selected
          ? 'ring-2 ring-emerald-500 dark:ring-emerald-500'
          : 'ring-emerald-100/60 dark:ring-emerald-800'
      }`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-700 text-xs font-bold uppercase text-emerald-300">
        {crop.name.slice(0, 2)}
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-bold text-forest dark:text-emerald-50">{crop.name}</span>
        <span className="text-xs text-slate-400 dark:text-emerald-200/60">
          {uz.market.priceValue(currentPrice(crop))}
        </span>
      </span>
      <span className="ml-auto flex flex-col items-end gap-1">
        <TrendBadge value={change} />
        <Badge variant={rec === 'sell' ? 'green' : 'amber'} className="px-2 text-[10px]">
          {rec === 'sell' ? uz.market.sell : uz.market.wait}
        </Badge>
      </span>
    </button>
  );
}

function TrendBadge({ value }: { value: number }) {
  return value >= 0 ? (
    <Badge variant="green"><TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />{uz.market.trendUp(value)}</Badge>
  ) : (
    <Badge variant="red"><TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />{uz.market.trendDown(value)}</Badge>
  );
}

function PriceTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value?: number | string }[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const value = Number(payload[0]?.value ?? 0);
  return (
    <div className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
      {label}: {formatSom(value)} {uz.market.priceUnit}
    </div>
  );
}
