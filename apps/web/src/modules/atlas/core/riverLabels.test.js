import { describe, it, expect } from 'vitest';
import places from '@data/atlas/places.json';
import fichas from '@data/atlas/fichas.json';
import historia from '@data/atlas/historia.json';
import nombresEs from '@data/atlas/nombres-es.json';
import land from '@data/atlas/basemap/land.json';
import borders from '@data/atlas/basemap/borders.json';
import lakes from '@data/atlas/basemap/lakes.json';
import rivers from '@data/atlas/basemap/rivers.json';
import { buildAtlasDb } from './db.js';
import { norm, displayName } from './text.js';
import { buildStyle } from '../map/mapStyle.js';
import { RIVER_PLACE_LABELS_OFF } from '../map/layers/shared.js';

const db = buildAtlasDb({ places, fichas, historia, nombresEs });
const style = buildStyle({ basemap: { land, borders, lakes, rivers }, theme: 'light' });

// Los nombres de los ríos son del mapa base: la línea los lleva siempre, con cualquier foco o
// filtro, y el lugar de tipo río con el mismo nombre no los repite.
describe('nombres de ríos en el mapa base (m-a)', () => {
  it('la línea nombra todos los ríos del mapa base, sin filtro por nombre', () => {
    const l = style.layers.find((x) => x.id === 'river-labels');
    expect(l.source).toBe('rivers');
    expect(JSON.stringify(l.filter || null)).not.toContain('literal');
    expect(l.layout['text-field']).toEqual(['get', 'name']);
  });

  it('los lugares de tipo río que repiten el nombre de una línea son exactamente los que se ocultan', () => {
    const lineas = rivers.features.map((f) => norm(f.properties.name));
    const cubiertos = db.places
      .filter((p) => p.hasPos && p.type === 'rio')
      .map((p) => displayName(p.name))
      .filter((n) => lineas.some((l) => norm(n) === l || norm(n) === `rio ${l}`));
    expect([...new Set(cubiertos)].sort()).toEqual([...RIVER_PLACE_LABELS_OFF].sort());
  });

  it('las capas de nombre de lugar (normales y del foco) no dibujan el río que ya nombra su línea', () => {
    const capas = style.layers.filter((l) => /^place-labels-(\d|foc|nat-\d)$/.test(l.id));
    expect(capas.length).toBeGreaterThan(4);
    capas.forEach((l) => expect(JSON.stringify(l.filter), l.id).toContain('"Río Jordán"'));
  });
});
