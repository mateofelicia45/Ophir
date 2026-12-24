import { describe, it, expect } from 'vitest';
import places from '@data/atlas/places.json';
import fichas from '@data/atlas/fichas.json';
import historia from '@data/atlas/historia.json';
import nombresEs from '@data/atlas/nombres-es.json';
import { buildAtlasDb } from './db.js';
import {
  placesToGeoJSON, routeToGeoJSON, periodRoutesToGeoJSON, placeOutlineToGeoJSON, placeOutlineBounds, territoriesToGeoJSON, roadsToGeoJSON, modernToGeoJSON, haversineKm, measure, measureToGeoJSON,
} from './geo.js';

const db = buildAtlasDb({ places, fichas, historia, nombresEs });
const pos = (ob) => { const p = db.byOb.get(ob); return [p.lon, p.lat]; };

describe('haversineKm / measure', () => {
  it('Jerusalén → Belén está entre 8 y 10 km', () => {
    const d = haversineKm(pos('Jerusalem'), pos('Bethlehem 1'));
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(10);
  });
  it('Dan → Beerseba suma entre 220 y 250 km y los días son ceil(total/30)', () => {
    const m = measure([pos('Dan'), pos('Beersheba 1')]);
    expect(m.totalKm).toBeGreaterThan(220);
    expect(m.totalKm).toBeLessThan(250);
    expect(m.days).toBe(Math.ceil(m.totalKm / 30));
    expect(m.legs).toHaveLength(1);
  });
  it('sin tramos: 0 km y 0 días', () => {
    expect(measure([pos('Dan')])).toEqual({ legs: [], totalKm: 0, days: 0 });
  });
});

describe('placesToGeoJSON', () => {
  it('omite lugares sin posición y marca sel/dim', () => {
    const fc = placesToGeoJSON(db.places, { selectedId: db.places[0].id, focusIds: new Set(['x']) });
    expect(fc.features.length).toBe(db.places.filter((p) => p.hasPos).length);
    const f = fc.features.find((x) => x.properties.id === db.places[0].id);
    if (f) expect(f.properties.sel).toBe(1);
    expect(fc.features.every((x) => x.properties.dim === 1)).toBe(true);
  });
  it('marca foc en los lugares del foco', () => {
    const fc = placesToGeoJSON(db.places, { focusIds: new Set(['jerusalem']) });
    const j = fc.features.find((x) => x.properties.id === 'jerusalem');
    expect(j.properties).toMatchObject({ foc: 1, dim: 0 });
    expect(fc.features.filter((x) => x.properties.foc === 1)).toHaveLength(1);
  });
  it('sin focusIds nada se atenúa', () => {
    const fc = placesToGeoJSON(db.places, {});
    expect(fc.features.every((x) => x.properties.dim === 0 && x.properties.sel === 0)).toBe(true);
  });
});

describe('routeToGeoJSON', () => {
  it('un lugar que se visita otra vez lleva el nombre solo en su primera parada y el número en todas', () => {
    const rutas = db.routes.filter((r) => {
      const ids = r.stops.map((x) => x.placeId).filter(Boolean);
      return new Set(ids).size < ids.length;
    });
    expect(rutas.length).toBeGreaterThan(0);
    rutas.forEach((r) => {
      const { stops } = routeToGeoJSON(r, db);
      const porLugar = new Map();
      stops.features.forEach((f) => {
        const l = porLugar.get(f.properties.placeId) || [];
        l.push(f.properties);
        porLugar.set(f.properties.placeId, l);
      });
      porLugar.forEach((visitas, id) => {
        expect(visitas.filter((v) => v.nm === 1), `${r.id} ${id}`).toHaveLength(1);
        expect(visitas[0].nm, `${r.id} ${id}`).toBe(1);
      });
      expect(stops.features.every((f) => Number.isInteger(f.properties.n))).toBe(true);
    });
  });
  const abraham = db.routes.find((r) => r.id === 'abraham');
  it('el tramo 6 (parada índice 5, hacia Egipto) es hipotético', () => {
    const { legs } = routeToGeoJSON(abraham, db);
    expect(legs.features.find((f) => f.properties.i === 5).properties.leg).toBe('hipotetico');
  });
  it('las paradas llevan n 1-based y solo las ubicadas', () => {
    const { stops } = routeToGeoJSON(abraham, db);
    expect(stops.features[0].properties.n).toBe(1);
    expect(stops.features.length).toBeLessThanOrEqual(abraham.stops.length);
  });
  it('salta paradas sin posición uniendo las ubicadas', () => {
    const fake = { id: 'f', stops: [
      { placeId: db.byOb.get('Dan').id, leg: 'inicio' },
      { placeId: null, leg: 'texto' },
      { placeId: db.byOb.get('Beersheba 1').id, leg: 'aprox' },
    ] };
    const { legs, stops } = routeToGeoJSON(fake, db);
    expect(legs.features).toHaveLength(1);
    expect(legs.features[0].properties).toMatchObject({ leg: 'aprox', i: 2 });
    expect(stops.features.map((f) => f.properties.n)).toEqual([1, 3]);
  });
});

describe('territoriesToGeoJSON', () => {
  it('cierra anillos abiertos', () => {
    const fc = territoriesToGeoJSON([{ id: 't', name: 'T', colorIndex: 2, kind: 'disc', rings: [[[0, 0], [1, 0], [1, 1]]] }]);
    const ring = fc.features[0].geometry.coordinates[0];
    expect(ring[0]).toEqual(ring[ring.length - 1]);
    expect(fc.features[0].geometry.type).toBe('Polygon');
    expect(fc.features[0].properties).toMatchObject({ id: 't', name: 'T', colorIndex: 2, kind: 'disc' });
  });
  it('todos los territorios de la base se convierten', () => {
    expect(territoriesToGeoJSON(db.territories).features).toHaveLength(db.territories.length);
  });
});

describe('roadsToGeoJSON', () => {
  it('genera LineString con id, name y aprox', () => {
    const fc = roadsToGeoJSON([{ id: 'r1', nombre: 'Vía', periodos: [], nota: '', refs: [], relacion: 'x', aprox: true, coords: [[0, 0], [1, 1]] }]);
    expect(fc.features[0].geometry.type).toBe('LineString');
    expect(fc.features[0].properties).toMatchObject({ id: 'r1', name: 'Vía', aprox: true, relacion: 'x', sel: 0, cmp: 0 });
  });
  it('marca el camino abierto y el que se compara', () => {
    const roads = [{ id: 'a', nombre: 'A', coords: [[0, 0], [1, 1]] }, { id: 'b', nombre: 'B', coords: [[0, 0], [1, 1]] }];
    const p = roadsToGeoJSON(roads, { selectedId: 'a', compareId: 'b' }).features.map((f) => f.properties);
    expect(p.map((x) => [x.sel, x.cmp])).toEqual([[1, 0], [0, 1]]);
  });
});

describe('modernToGeoJSON', () => {
  it('ciudades con rango y países sin rango', () => {
    const fc = modernToGeoJSON({ ciudades: [{ n: 'Ammán', c: [35.9, 31.9], r: 1 }], paises: [{ n: 'Jordania', c: [36, 31] }] });
    expect(fc.features.map((f) => f.properties)).toEqual([
      { name: 'Jordania', kind: 'country', rank: 0 },
      { name: 'Ammán', kind: 'city', rank: 1 },
    ]);
  });
});

describe('placesToGeoJSON: nombres', () => {
  it('quita el sufijo numérico de OpenBible en la etiqueta', () => {
    const fc = placesToGeoJSON([{ id: 'x', name: 'Monte Seir 1', type: 'montana', certainty: 'segura', importance: 3, lon: 35, lat: 30, hasPos: true }]);
    expect(fc.features[0].properties.name).toBe('Monte Seir');
  });
});

describe('measureToGeoJSON', () => {
  it('sin puntos queda vacío y con uno solo hay un punto, sin línea', () => {
    expect(measureToGeoJSON([]).features).toHaveLength(0);
    const one = measureToGeoJSON([[35, 31]]);
    expect(one.features.map((f) => f.geometry.type)).toEqual(['Point']);
  });
  it('con dos o más puntos agrega una LineString que los une en orden', () => {
    const g = measureToGeoJSON([pos('Dan'), pos('Beersheba 1')]);
    const line = g.features.find((f) => f.geometry.type === 'LineString');
    expect(line.geometry.coordinates).toEqual([pos('Dan'), pos('Beersheba 1')]);
    expect(g.features.filter((f) => f.properties.kind === 'v').map((f) => f.properties.n)).toEqual([1, 2]);
  });
  it('agrega un punto con la distancia en el medio de cada tramo', () => {
    const g = measureToGeoJSON([pos('Dan'), pos('Beersheba 1')]);
    const legs = g.features.filter((f) => f.properties.kind === 'leg');
    expect(legs).toHaveLength(1);
    expect(legs[0].properties.label).toMatch(/^2\d\d km$/);
    const [lon, lat] = legs[0].geometry.coordinates;
    expect(lon).toBeCloseTo((pos('Dan')[0] + pos('Beersheba 1')[0]) / 2, 6);
    expect(lat).toBeCloseTo((pos('Dan')[1] + pos('Beersheba 1')[1]) / 2, 6);
    expect(g.features.filter((f) => f.properties.kind === 'v')).toHaveLength(2);
  });
  it('measure([]) es cero', () => {
    expect(measure([])).toEqual({ legs: [], totalKm: 0, days: 0 });
  });
});

describe('placesToGeoJSON: etiqueta única por nombre y punto', () => {
  it('el homónimo en el mismo punto no lleva etiqueta (lbl 0) y el principal sí', () => {
    const f = placesToGeoJSON(db.places).features;
    const lbl = (ob) => f.find((x) => x.properties.id === db.byOb.get(ob).id).properties.lbl;
    expect(lbl('Beersheba 1')).toBe(1);
    expect(lbl('Beersheba 2')).toBe(0);
    expect(lbl('Jerusalem')).toBe(1);
  });
});

describe('periodRoutesToGeoJSON', () => {
  it('?periodo=pablo dibuja los tramos de sus recorridos con color, tipo de tramo y sin tenue', () => {
    const g = periodRoutesToGeoJSON(db, new Set(['pablo']));
    const rutas = db.routes.filter((r) => r.periodId === 'pablo');
    expect(rutas.length).toBeGreaterThan(0);
    expect(g.features.length).toBeGreaterThan(rutas.length);
    const ids = new Set(g.features.map((f) => f.properties.rid));
    rutas.forEach((r) => expect(ids.has(r.id), r.id).toBe(true));
    g.features.forEach((f) => {
      expect(f.geometry.type).toBe('LineString');
      expect(['inicio', 'texto', 'aprox', 'hipotetico']).toContain(f.properties.leg);
      expect(f.properties.dim).toBe(0);
      expect(f.properties.ci).toBeGreaterThanOrEqual(0);
    });
  });
  it('con un recorrido abierto los demás se atenúan y el abierto no se repite', () => {
    const g = periodRoutesToGeoJSON(db, new Set(['pablo']), { activeId: 'pablo2' });
    expect(g.features.some((f) => f.properties.rid === 'pablo2')).toBe(false);
    expect(g.features.length).toBeGreaterThan(0);
    g.features.forEach((f) => expect(f.properties.dim).toBe(1));
  });
  it('sin períodos no hay tramos', () => {
    expect(periodRoutesToGeoJSON(db, new Set()).features).toEqual([]);
  });
  it('si el homónimo es parada del recorrido, el gemelo del mismo punto tampoco dibuja etiqueta', () => {
    const loser = db.byOb.get('Beersheba 2');
    const f = placesToGeoJSON(db.places, { routeIds: new Set([loser.id]) }).features;
    const lbl = (ob) => f.find((x) => x.properties.id === db.byOb.get(ob).id).properties.lbl;
    expect(lbl('Beersheba 1')).toBe(0);
  });
});

describe('contorno del lugar elegido', () => {
  it('Samaria (región) tiene un polígono cerrado y un encuadre', () => {
    const p = db.byOb.get('Samaria 2');
    const g = placeOutlineToGeoJSON(p);
    expect(g.features).toHaveLength(1);
    const ring = g.features[0].geometry.coordinates[0];
    expect(ring[0]).toEqual(ring[ring.length - 1]);
    const [[w, s], [e, n]] = placeOutlineBounds(p);
    expect(w).toBeLessThan(e);
    expect(s).toBeLessThan(n);
  });
  it('solo se dibujan y encuadran los polígonos que contienen el punto del propio lugar', () => {
    ['Ur 1', 'Tarshish 1', 'Bethany 2', 'Shur', 'Marah'].forEach((ob) => {
      const p = db.byOb.get(ob);
      expect(placeOutlineToGeoJSON(p).features, p.name).toEqual([]);
      expect(placeOutlineBounds(p), p.name).toBeNull();
    });
    expect(placeOutlineToGeoJSON(db.byOb.get('Samaria 2')).features).toHaveLength(1);
  });
  it('en toda la base, si hay contorno el punto cae dentro del encuadre', () => {
    let withOutline = 0;
    db.places.filter((p) => p.hasPos).forEach((p) => {
      const b = placeOutlineBounds(p);
      if (!b) { expect(placeOutlineToGeoJSON(p).features, p.name).toEqual([]); return; }
      withOutline += 1;
      expect(p.lon, p.name).toBeGreaterThanOrEqual(b[0][0]);
      expect(p.lon, p.name).toBeLessThanOrEqual(b[1][0]);
      expect(p.lat, p.name).toBeGreaterThanOrEqual(b[0][1]);
      expect(p.lat, p.name).toBeLessThanOrEqual(b[1][1]);
    });
    expect(withOutline).toBeGreaterThan(0);
  });
  it('un lugar sin polígono no dibuja contorno', () => {
    expect(placeOutlineToGeoJSON(db.byOb.get('Jerusalem')).features).toEqual([]);
    expect(placeOutlineBounds(db.byOb.get('Jerusalem'))).toBeNull();
    expect(placeOutlineToGeoJSON(null).features).toEqual([]);
  });
});
