import { describe, it, expect } from 'vitest';
import places from '@data/atlas/places.json';
import fichas from '@data/atlas/fichas.json';
import historia from '@data/atlas/historia.json';
import nombresEs from '@data/atlas/nombres-es.json';
import { buildAtlasDb } from './db.js';
import { placesForChapter, filterPlaces } from './filter.js';
import { placesToGeoJSON } from './geo.js';
import { passageFocus } from './focus.js';
import { parseRef } from './refs.js';
import { displayName, norm } from './text.js';

const db = buildAtlasDb({ places, fichas, historia, nombresEs });
const pos = db.places.filter((p) => p.hasPos);
const EN = /\b(Valley|Sea|Mount|Mountain|Brook|Rock|Rocks|Lower|Upper|Wilderness|Pool|Gate|Spring|Springs|Well|Stone|Tower|Hill|Plain|River|Field|Waters|Land|Desert|Island|City|Gulf|Lake|Wadi|Cave|Ascent|Pass|of|the|Way|Road|Hills|Plains|Fountain|Garden|House|Tomb|Oak|Oaks|Terebinth|Forest|Ford|Fords|Fortress|Stronghold|Camp|Mountains|Hall|Place|Street|Portico|Wall|Square|Quarter|Palace|palace|Beyond|Angle|North|East|Mortar)\b/;
const english = (p) => EN.test(displayName(p.name));

describe('nombres en español', () => {
  it('ningún lugar de importancia 1 a 3 conserva palabras comunes en inglés', () => {
    const malos = pos.filter((p) => p.importance <= 3 && english(p)).map((p) => `${p.ob} → ${p.name}`);
    expect(malos).toEqual([]);
  });

  it('nombres a mano con la grafía de RVR1960 (Jos 19:14, Jue 9:48)', () => {
    expect(displayName(db.byOb.get('Valley of Iphtahel').name)).toBe('Valle de Jefte-el');
    expect(displayName(db.byOb.get('Mount Zalmon').name)).toBe('Monte Salmón');
  });

  it('presupuesto fijo en importancia 4', () => {
    const malos = pos.filter((p) => p.importance === 4 && english(p)).map((p) => `${p.ob} → ${p.name}`);
    expect(malos.length, malos.join('; ')).toBeLessThanOrEqual(0);
  });

  it('ningún «Beth-» queda sin traducir al prefijo «Bet-»', () => {
    expect(pos.filter((p) => /^Beth-/.test(p.name)).map((p) => p.name)).toEqual([]);
  });

  it('las puertas y torres de Nehemías 3 siguen la tradición bíblica en español', () => {
    const nombres = placesForChapter(db, 15, 3).map((p) => p.name);
    for (const n of ['Puerta de las Ovejas', 'Torre de Hananeel', 'Torre de Hamea', 'Puerta Vieja', 'Muro Ancho',
      'Torre de los Hornos', 'Puerta del Valle', 'Puerta de la Fuente', 'Puerta de las Aguas',
      'Puerta de los Caballos', 'Puerta Oriental', 'Puerta del Juicio']) {
      expect(nombres, n).toContain(n);
    }
    expect(nombres.filter((n) => EN.test(n))).toEqual([]);
  });

  it('las reglas componen con el diccionario y con el número de homónimo', () => {
    const por = (ob) => db.byOb.get(ob).name;
    expect(por('Valley of Eshcol')).toBe('Valle de Escol');
    expect(por('Brook of the Willows')).toBe('Arroyo de los Sauces');
    expect(por('City of Palms 1')).toBe('Ciudad de las Palmeras 1');
    expect(por('Beth-anath')).toBe('Bet-anath');
    expect(por('Upper Beth-horon')).toBe('Bet-horón de arriba');
    expect(por('Jerusalem')).toBe('Jerusalén');
  });

  it('el nombre original queda como subtítulo (ob)', () => {
    expect(db.byOb.get('Sheep Gate').ob).toBe('Sheep Gate');
  });
});

describe('una etiqueta por nombre y punto', () => {
  const grupos = new Map();
  pos.forEach((p) => {
    const k = `${norm(displayName(p.name))}|${p.lon.toFixed(4)}|${p.lat.toFixed(4)}`;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(p);
  });
  const repetidos = [...grupos.values()].filter((g) => g.length > 1);

  it('hay grupos de homónimos en el mismo punto', () => {
    expect(repetidos.length).toBeGreaterThan(30);
  });

  it('cada grupo dibuja una sola etiqueta y los demás siguen en las listas', () => {
    for (const g of repetidos) expect(g.filter((p) => p.label).length, g.map((p) => p.ob).join('/')).toBe(1);
    pos.filter((p) => !repetidos.some((g) => g.includes(p))).forEach((p) => expect(p.label, p.ob).toBe(true));
  });

  it('la etiqueta la lleva la ficha curada o, si no, el lugar más importante', () => {
    const g = (ob) => repetidos.find((x) => x.some((p) => p.ob === ob));
    expect(g('Beersheba 1').find((p) => p.label).ob).toBe('Beersheba 1');
    expect(g('Geba 1').find((p) => p.label).ob).toBe('Geba 1');
    expect(db.byOb.get('Bethel 3').label).toBe(false);
  });

  // Lo que marca el mapa (la propiedad lbl de cada punto), no solo la marca estática de la base.
  const labelled = (feats, nombre) => feats.filter((f) => f.properties.lbl === 1 && f.properties.name === nombre);

  it('con el foco de Génesis 21 solo una Beerseba lleva etiqueta', () => {
    const f = passageFocus(db, parseRef('gen 21'));
    const feats = placesToGeoJSON(db.places, { focusIds: f.placeIds }).features;
    const foc = feats.filter((x) => x.properties.foc === 1 && x.properties.name === 'Beerseba');
    expect(foc.length).toBeGreaterThan(1);
    expect(labelled(foc, 'Beerseba')).toHaveLength(1);
  });

  it('con el período babilónico el grupo de Betel lleva exactamente una etiqueta', () => {
    const shown = filterPlaces(db, { periodId: 'babilonico' });
    const feats = placesToGeoJSON(shown).features;
    const betel = feats.filter((x) => x.properties.name === 'Betel' && Math.abs(x.geometry.coordinates[0] - db.byOb.get('Bethel 3').lon) < 1e-4 && Math.abs(x.geometry.coordinates[1] - db.byOb.get('Bethel 3').lat) < 1e-4);
    expect(betel.length).toBeGreaterThan(0);
    expect(betel.filter((x) => x.properties.lbl === 1)).toHaveLength(1);
  });

  it('en cualquier vista todo grupo de nombre y punto lleva a lo sumo una etiqueta', () => {
    for (const periodId of ['', 'babilonico', 'pablo']) {
      const feats = placesToGeoJSON(filterPlaces(db, { periodId })).features;
      const cuenta = new Map();
      feats.forEach((x) => {
        const k = `${x.properties.name}|${x.geometry.coordinates.join(',')}`;
        cuenta.set(k, (cuenta.get(k) || 0) + x.properties.lbl);
      });
      [...cuenta].forEach(([k, n]) => expect(n, `${periodId} ${k}`).toBe(1));
    }
  });
});
