// Caminos antiguos: lectura de los datos y cifras de cada camino. Capa pura.
import { measure } from './geo.js';
import { parseRef, refToCode } from './refs.js';

export const WALK_KM_PER_DAY = 30;

export const roadList = (raw) => (raw && Array.isArray(raw.caminos) ? raw.caminos : []);

// Longitud medida sobre la línea dibujada (tramo a tramo, en línea recta entre
// vértices): es un mínimo, el camino real daba más vueltas. Los días salen de
// measure() (30 km por día).
export function roadStats(road) {
  const m = measure(road.coords);
  return { km: Math.round(m.totalKm), days: m.days };
}

export function roadBounds(road) {
  const lons = road.coords.map((c) => c[0]);
  const lats = road.coords.map((c) => c[1]);
  return [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]];
}

export const relatedRoad = (roads, road) => (road && road.relacion ? roads.find((r) => r.id === road.relacion) || null : null);

export const fmtDays = (d) => (d === 1 ? '1 día' : d + ' días');
export const fmtKm = (km) => String(km).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' km';

// Caminos cuyas citas (road.refs) caen en el capítulo o pasaje dado.
export function roadsForRef(roads, ref) {
  if (!ref) return [];
  const lo = refToCode(ref.b, ref.c1, ref.v1);
  const hi = refToCode(ref.b, ref.c2, ref.v2);
  return roads.filter((r) => (r.refs || []).some((s) => {
    const g = parseRef(s);
    return g && g.b === ref.b && refToCode(g.b, g.c1, g.v1) <= hi && refToCode(g.b, g.c2, g.v2) >= lo;
  }));
}
