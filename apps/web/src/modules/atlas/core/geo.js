// Conversión a GeoJSON y medición. Capa pura: sin React ni MapLibre.
import { displayName } from './text.js';

const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

const fc = (features) => ({ type: 'FeatureCollection', features });
const pt = (c, properties) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates: c } });

export function haversineKm(a, b) {
  const dLat = rad(b[1] - a[1]);
  const dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function measure(points) {
  const legs = [];
  for (let i = 1; i < points.length; i++) legs.push(haversineKm(points[i - 1], points[i]));
  const totalKm = legs.reduce((a, v) => a + v, 0);
  return { legs, totalKm, days: totalKm > 0 ? Math.ceil(totalKm / 30) : 0 };
}

export function placesToGeoJSON(places, { selectedId, focusIds, routeIds } = {}) {
  const focus = focusIds instanceof Set && focusIds.size > 0 ? focusIds : null;
  // Un solo nombre por nombre y punto, elegido entre los lugares que se dibujan: primero el
  // elegido, luego los de un recorrido o del foco, y entre los demás el de ficha curada y
  // más importante. Así el dueño del nombre nunca es un lugar que un filtro dejó afuera.
  const tier = (p) => (p.id === selectedId ? 0 : (routeIds && routeIds.has(p.id)) || (focus && focus.has(p.id)) ? 1 : 2);
  const rank = (p) => tier(p) * 100 + (p.curated ? 0 : 1) * 10 + p.importance;
  const owner = new Map();
  places.forEach((p) => {
    if (!p.hasPos || !p.labelKey) return;
    const cur = owner.get(p.labelKey);
    if (!cur || rank(p) < rank(cur)) owner.set(p.labelKey, p);
  });
  return fc(
    places.filter((p) => p.hasPos).map((p) => pt([p.lon, p.lat], {
      id: p.id,
      name: displayName(p.name),
      type: p.type,
      certainty: p.certainty,
      importance: p.importance,
      // 1 solo en el dueño del nombre de su punto.
      lbl: !p.labelKey || owner.get(p.labelKey) === p ? 1 : 0,
      sel: p.id === selectedId ? 1 : 0,
      dim: focus && !focus.has(p.id) ? 1 : 0,
      foc: focus && focus.has(p.id) ? 1 : 0,
      // Parada del recorrido abierto: la dibujan las capas del recorrido, no los marcadores.
      rs: routeIds && routeIds.has(p.id) ? 1 : 0,
    })),
  );
}

// El tramo que llega a la parada de índice i (0-based en route.stops) lleva el
// `leg` de esa parada y `i`. Así «tramo 6» = el que llega a la 6.ª parada (índice 5).
// Las paradas sin posición se saltan: el tramo une la anterior ubicada con la siguiente.
export function routeToGeoJSON(route, db) {
  const legs = [];
  const stops = [];
  const seen = new Set();
  let prev = null;
  route.stops.forEach((s, i) => {
    const p = s.placeId != null ? db.byId.get(s.placeId) : null;
    if (!p || !p.hasPos) return;
    const c = [p.lon, p.lat];
    // `nm` 1 solo en la primera visita: el nombre se dibuja una vez por lugar, los números en cada parada.
    stops.push(pt(c, { n: i + 1, placeId: p.id, name: displayName(p.name), nm: seen.has(p.id) ? 0 : 1 }));
    seen.add(p.id);
    if (prev) {
      legs.push({
        type: 'Feature',
        properties: { leg: s.leg, i },
        geometry: { type: 'LineString', coordinates: [prev, c] },
      });
    }
    prev = c;
  });
  return { legs: fc(legs), stops: fc(stops) };
}

// Tramos de los recorridos de los períodos dados, para dibujarlos estáticos (sin paso a paso).
// `ci` es el color del recorrido; `dim` 1 los atenúa mientras hay un recorrido abierto, que no se repite.
export function periodRoutesToGeoJSON(db, periodIds, { activeId = null } = {}) {
  const features = [];
  db.routes.forEach((r) => {
    if (!periodIds.has(r.periodId) || r.id === activeId) return;
    routeToGeoJSON(r, db).legs.features.forEach((f) => {
      features.push({
        ...f,
        properties: { ...f.properties, rid: r.id, ci: r.colorIndex, dim: activeId ? 1 : 0 },
      });
    });
  });
  return fc(features);
}

// Punto dentro de un anillo [[lon, lat], ...] (par-impar).
const inRing = (ring, x, y) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

// Polígonos de OpenBible que describen al propio lugar: los que contienen su punto.
// Los demás son otros sitios propuestos para el mismo nombre y no se dibujan ni se encuadran.
const ownPolys = (place) => {
  if (!place || !place.hasPos) return [];
  return (place.polys || []).map((g) => g.c).filter((c) => c && c.length >= 3 && inRing(c, place.lon, place.lat));
};

// Contorno del lugar elegido, si OpenBible le da polígono (regiones y territorios).
export function placeOutlineToGeoJSON(place) {
  const rings = ownPolys(place).map(closeRing);
  return fc(rings.map((r) => ({ type: 'Feature', properties: { id: place.id }, geometry: { type: 'Polygon', coordinates: [r] } })));
}

// Encuadre del contorno ([[oeste, sur], [este, norte]]) o null.
export function placeOutlineBounds(place) {
  let b = null;
  ownPolys(place).forEach((c) => c.forEach(([lon, lat]) => {
    b = b ? [[Math.min(b[0][0], lon), Math.min(b[0][1], lat)], [Math.max(b[1][0], lon), Math.max(b[1][1], lat)]] : [[lon, lat], [lon, lat]];
  }));
  return b;
}

const closeRing = (r) => {
  if (!r.length) return r;
  const a = r[0];
  const b = r[r.length - 1];
  return a[0] === b[0] && a[1] === b[1] ? r : [...r, a];
};

export function territoriesToGeoJSON(territories) {
  return fc(territories.map((t) => {
    const rings = t.rings.map(closeRing);
    const geometry = rings.length === 1
      ? { type: 'Polygon', coordinates: [rings[0]] }
      : { type: 'MultiPolygon', coordinates: rings.map((r) => [r]) };
    return {
      type: 'Feature',
      properties: { id: t.id, name: t.name, colorIndex: t.colorIndex, kind: t.kind },
      geometry,
    };
  }));
}

// Caminos antiguos. `sel` marca el abierto y `cmp` el que se compara con él: el mapa
// los resalta; el resto queda en su trazo base.
export function roadsToGeoJSON(roads, { selectedId, compareId } = {}) {
  return fc(roads.map((r) => {
    const properties = {
      id: r.id, name: r.nombre, aprox: !!r.aprox, sel: r.id === selectedId ? 1 : 0, cmp: r.id === compareId ? 1 : 0,
    };
    if (r.relacion) properties.relacion = r.relacion;
    return { type: 'Feature', properties, geometry: { type: 'LineString', coordinates: r.coords } };
  }));
}

// Nombres modernos de referencia: ciudades (con rango 1-3) y países.
export function modernToGeoJSON(modernos) {
  const cities = (modernos.ciudades || []).map((c) => pt(c.c, { name: c.n, kind: 'city', rank: c.r || 3 }));
  const countries = (modernos.paises || []).map((c) => pt(c.c, { name: c.n, kind: 'country', rank: 0 }));
  return fc([...countries, ...cities]);
}

const fmtKm = (km) => (km < 10 ? km.toFixed(1) : String(Math.round(km))).replace('.', ',') + ' km';

// Polilínea de medición, un vértice numerado (kind 'v') por punto y, en el medio de
// cada tramo, un punto con la distancia (kind 'leg'). `points` son [lon, lat].
export function measureToGeoJSON(points) {
  const features = points.map((c, i) => pt(c, { kind: 'v', n: i + 1 }));
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    features.push(pt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], { kind: 'leg', label: fmtKm(haversineKm(a, b)) }));
  }
  if (points.length >= 2) {
    features.unshift({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: points } });
  }
  return fc(features);
}
