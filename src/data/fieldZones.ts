// Sample satellite NDVI field data + spherical geometry helpers.

export type ZoneColor = 'green' | 'yellow' | 'red';

export interface FieldCell {
  id: string; // e.g. "B-4"
  bounds: [[number, number], [number, number]]; // [[south, west], [north, east]]
  color: ZoneColor;
  ndvi: number;
  tooltip: string;
}

export const ZONE_COLORS: Record<ZoneColor, { fill: string; border: string }> = {
  green: { fill: '#10B981', border: '#065F46' },
  yellow: { fill: '#F59E0B', border: '#B45309' },
  red: { fill: '#EF4444', border: '#991B1B' },
};

const ZONE_LABELS: Record<ZoneColor, string> = {
  green: 'yuqori unumdorlik',
  yellow: "o'rtacha, sug'orish kerak",
  red: "unumdorligi past / sho'rlangan",
};

// Field: 4x5 grid = 20 cells — 13 green (65%), 5 yellow (25%), 2 red (10%).
const LAT = 40.12;
const LNG = 65.37;
const LAT_SPAN = 0.0058; // ~640 m north-south
const LNG_SPAN = 0.0077; // ~660 m east-west -> total field ≈ 42 ga

const ROWS = 4;
const COLS = 5;
const ROW_LETTERS = ['A', 'B', 'C', 'D'];

const zoneMap: ZoneColor[][] = [
  ['green', 'green', 'green', 'green', 'green'], // row A
  ['green', 'green', 'green', 'yellow', 'green'], // row B
  ['green', 'green', 'yellow', 'yellow', 'green'], // row C
  ['green', 'yellow', 'red', 'red', 'yellow'], // row D
];

const ndviMap: number[][] = [
  [0.74, 0.68, 0.81, 0.71, 0.66],
  [0.62, 0.7, 0.77, 0.48, 0.65],
  [0.69, 0.64, 0.52, 0.46, 0.61],
  [0.58, 0.44, 0.29, 0.25, 0.43],
];

export const FIELD_CENTER: [number, number] = [LAT, LNG];

// Dashed outline of the sample plot (corners clockwise).
export const plotOutline: [number, number][] = [
  [LAT + LAT_SPAN / 2, LNG - LNG_SPAN / 2],
  [LAT + LAT_SPAN / 2, LNG + LNG_SPAN / 2],
  [LAT - LAT_SPAN / 2, LNG + LNG_SPAN / 2],
  [LAT - LAT_SPAN / 2, LNG - LNG_SPAN / 2],
];

function buildCells(): FieldCell[] {
  const cells: FieldCell[] = [];
  const north = LAT + LAT_SPAN / 2;
  const west = LNG - LNG_SPAN / 2;
  const dLat = LAT_SPAN / ROWS;
  const dLng = LNG_SPAN / COLS;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const color = zoneMap[r][c];
      const ndvi = ndviMap[r][c];
      const bounds: [[number, number], [number, number]] = [
        [north - (r + 1) * dLat, west + c * dLng],
        [north - r * dLat, west + (c + 1) * dLng],
      ];
      const id = `${ROW_LETTERS[r]}-${c + 1}`;
      cells.push({
        id,
        bounds,
        color,
        ndvi,
        tooltip: `Zona ${id} · NDVI ${ndvi.toFixed(2)} — ${ZONE_LABELS[color]}`,
      });
    }
  }
  return cells;
}

export const gridCells: FieldCell[] = buildCells();

/**
 * Spherical polygon area (Chamberlain–Duquette formula), in hectares.
 * Works on any hand-drawn polygon of lat/lng points.
 */
export function sphericalAreaHectares(points: { lat: number; lng: number }[]): number {
  if (points.length < 3) return 0;
  const EARTH_RADIUS = 6378137; // meters
  const rad = (d: number) => (d * Math.PI) / 180;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    total +=
      (rad(p2.lng) - rad(p1.lng)) * (2 + Math.sin(rad(p1.lat)) + Math.sin(rad(p2.lat)));
  }
  const areaMeters = Math.abs((total * EARTH_RADIUS * EARTH_RADIUS) / 2);
  return areaMeters / 10000; // to hectares
}
