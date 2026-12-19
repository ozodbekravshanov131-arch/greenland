import { useEffect, useState } from 'react';
import L from 'leaflet';
import {
  CircleMarker,
  MapContainer,
  Polygon,
  Polyline,
  Rectangle,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
// Default marker icon fix (bundled assets instead of remote paths).
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import { Check, Pencil, RotateCcw, X } from 'lucide-react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import VoiceButton from '../components/VoiceButton';
import {
  FIELD_CENTER,
  ZONE_COLORS,
  type FieldCell,
  gridCells,
  plotOutline,
  sphericalAreaHectares,
} from '../data/fieldZones';
import { uz } from '../i18n/uz';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

const ESRI_WORLD_IMAGERY =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

type Point = { lat: number; lng: number };

export default function FieldMap() {
  const [drawing, setDrawing] = useState(false);
  const [points, setPoints] = useState<Point[]>([]);
  const [finished, setFinished] = useState(false);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<FieldCell | null>(null);

  const area = finished && points.length >= 3 ? sphericalAreaHectares(points) : 0;

  function addPoint(p: Point) {
    if (!drawing || finished) return;
    setPoints((prev) => [...prev, p]);
  }

  function toggleDrawing() {
    if (drawing) {
      setDrawing(false);
    } else {
      setDrawing(true);
      setFinished(false);
      setPoints([]);
    }
  }

  function finishDrawing() {
    if (points.length >= 3) {
      setFinished(true);
      setDrawing(false);
    }
  }

  function resetDrawing() {
    setPoints([]);
    setFinished(false);
    setDrawing(false);
  }

  const summarySpeech = `${uz.map.speechIntro} ${uz.map.aiBullets.join(' ')}`;

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-forest dark:text-emerald-50">{uz.map.heading}</h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-emerald-200/70">{uz.map.subtitle}</p>
      </div>

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleDrawing}
            className={`min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-bold text-white shadow transition active:scale-95 ${
              drawing ? 'bg-amber-500' : 'bg-emerald-600'
            }`}
          >
            <span className="inline-flex items-center gap-2"><Pencil className="h-4 w-4" />{drawing ? uz.map.drawActive : uz.map.draw}</span>
          </button>
          {drawing && (
            <button
              type="button"
              onClick={finishDrawing}
              disabled={points.length < 3}
              className="min-h-[44px] rounded-xl bg-forest px-3.5 py-2 text-sm font-bold text-white shadow transition active:scale-95 disabled:opacity-40"
            >
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4" />{uz.map.finish}</span>
            </button>
          )}
          {(points.length > 0 || finished) && (
            <button
              type="button"
              onClick={resetDrawing}
              className="min-h-[44px] rounded-xl bg-slate-200 px-3.5 py-2 text-sm font-bold text-slate-600 shadow transition active:scale-95 dark:bg-slate-700 dark:text-emerald-100"
            >
              <span className="inline-flex items-center gap-2"><RotateCcw className="h-4 w-4" />{uz.map.clear}</span>
            </button>
          )}
        </div>

        {drawing && (
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            {uz.map.drawingHint} · {uz.map.pointsCount(points.length)}
          </p>
        )}

        <div className="relative h-[440px] overflow-hidden rounded-xl md:h-[520px]">
          <MapContainer
            center={FIELD_CENTER}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom
          >
            <FitPlotBounds />
            <TileLayer
              url={ESRI_WORLD_IMAGERY}
              attribution="Esri, Maxar, Earthstar Geographics"
              eventHandlers={{ tileerror: () => setTilesFailed(true) }}
            />
            <PlotZones selectedId={selectedParcel?.id} onSelect={setSelectedParcel} />
            <DrawingOverlay points={points} finished={finished} area={area} />
            <ClickCapture enabled={drawing && !finished} onAdd={addPoint} />
            <DrawingCursor drawing={drawing} />
          </MapContainer>
          <div className="pointer-events-none absolute right-2 top-2 z-[500]">
            <Badge variant="gray" className="bg-app/90 text-emerald-100">{uz.map.locationLabel}</Badge>
          </div>
          {tilesFailed && (
            <div className="pointer-events-none absolute right-2 top-2 z-[500]">
              <Badge variant="amber" className="bg-amber-100/95 text-amber-900">
                {uz.map.tilesFailed}
              </Badge>
            </div>
          )}
        </div>

        {selectedParcel && (
          <div className="relative rounded-lg border border-emerald-800 bg-emerald-950/70 p-3 pr-12" aria-live="polite">
            <button
              type="button"
              aria-label={uz.common.close}
              onClick={() => setSelectedParcel(null)}
              className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-lg text-emerald-200 hover:bg-emerald-900"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-400">{uz.map.parcelTitle}</p>
            <h2 className="mt-1 text-sm font-bold text-emerald-50">{selectedParcel.id} · NDVI {selectedParcel.ndvi.toFixed(2)}</h2>
            <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
              {selectedParcel.color === 'red' ? uz.map.parcelSalinity : selectedParcel.color === 'yellow' ? uz.map.parcelWater : uz.map.parcelHealthy}
            </p>
          </div>
        )}

        {finished && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/60">
            <p className="text-sm font-semibold text-forest dark:text-emerald-100">
              {uz.map.areaTitle}:{' '}
              <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {uz.map.areaValue(area)}
              </span>
            </p>
            <span className="text-xs text-slate-500 dark:text-emerald-200/70">
              {uz.map.areaPoints(points.length)}
            </span>
          </div>
        )}
      </Card>

      <Card className="flex flex-col gap-2.5">
        <h2 className="text-base font-extrabold text-forest dark:text-emerald-50">{uz.map.legendTitle}</h2>
        {(
          [
            { color: '#10B981', text: uz.map.legendGreen },
            { color: '#F59E0B', text: uz.map.legendYellow },
            { color: '#EF4444', text: uz.map.legendRed },
          ] as const
        ).map((row) => (
          <div key={row.text} className="flex items-center gap-2.5">
            <span
              className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white/70"
              style={{ background: row.color }}
            />
            <p className="text-sm text-slate-600 dark:text-emerald-100/90">{row.text}</p>
          </div>
        ))}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-extrabold text-forest dark:text-emerald-50">{uz.map.aiTitle}</h2>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/90">
          {uz.map.aiBullets.map((b, i) => (
            <li key={i} className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              {b}
            </li>
          ))}
        </ul>
        <VoiceButton text={summarySpeech} label={uz.map.listen} />
      </Card>
    </div>
  );
}

/** Sample plot outline + 20 NDVI cells with Uzbek tooltips. */
function PlotZones({ selectedId, onSelect }: { selectedId?: string; onSelect: (cell: FieldCell) => void }) {
  return (
    <>
      <Polygon
        positions={plotOutline}
        pathOptions={{ color: '#F8FAFC', weight: 2, dashArray: '6 6', fill: false }}
      >
        <Tooltip>{uz.map.plotName}</Tooltip>
      </Polygon>
      {gridCells.map((cell) => {
        const c = ZONE_COLORS[cell.color];
        return (
          <Rectangle
            key={cell.id}
            bounds={cell.bounds}
            pathOptions={{
              color: c.border,
              weight: selectedId === cell.id ? 3 : 1,
              fillColor: c.fill,
              fillOpacity: 0.55,
              bubblingMouseEvents: false,
            }}
            eventHandlers={{
              click: (e) => {
                (e.target as L.Rectangle).openTooltip();
                onSelect(cell);
              },
            }}
          >
            <Tooltip permanent direction="center" className="parcel-id-label">{cell.id}</Tooltip>
          </Rectangle>
        );
      })}
    </>
  );
}

function FitPlotBounds() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(L.latLngBounds(plotOutline), { padding: [48, 48], maxZoom: 17 });
  }, [map]);
  return null;
}

/** Drawn points, preview line and the finished polygon. */
function DrawingOverlay({
  points,
  finished,
  area,
}: {
  points: Point[];
  finished: boolean;
  area: number;
}) {
  if (points.length === 0) return null;
  const positions = points.map((p) => [p.lat, p.lng] as [number, number]);
  return (
    <>
      {!finished && (
        <Polyline
          positions={positions}
          pathOptions={{ color: '#10B981', weight: 2.5, dashArray: '5 6' }}
        />
      )}
      {finished && (
        <Polygon
          positions={positions}
          pathOptions={{ color: '#10B981', weight: 2.5, fillColor: '#10B981', fillOpacity: 0.2 }}
        >
          <Tooltip>
            {uz.map.areaTitle}: {uz.map.areaValue(area)}
          </Tooltip>
        </Polygon>
      )}
      {points.map((p, i) => (
        <CircleMarker
          key={i}
          center={[p.lat, p.lng]}
          radius={6}
          pathOptions={{ color: '#064E3B', weight: 2, fillColor: '#10B981', fillOpacity: 1 }}
        />
      ))}
    </>
  );
}

/** Adds a vertex on map tap while drawing mode is on. */
function ClickCapture({ enabled, onAdd }: { enabled: boolean; onAdd: (p: Point) => void }) {
  useMapEvents({
    click: (e) => {
      if (enabled) onAdd({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/** Crosshair cursor + disable double-click zoom while drawing. */
function DrawingCursor({ drawing }: { drawing: boolean }) {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    container.style.cursor = drawing ? 'crosshair' : '';
    if (drawing) {
      map.doubleClickZoom.disable();
    } else {
      map.doubleClickZoom.enable();
    }
    return () => {
      container.style.cursor = '';
    };
  }, [map, drawing]);
  return null;
}
