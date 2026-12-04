import { describe, it, expect } from 'vitest';
import places from '@data/atlas/places.json';
import fichas from '@data/atlas/fichas.json';
import historia from '@data/atlas/historia.json';
import nombresEs from '@data/atlas/nombres-es.json';
import rivers from '@data/atlas/basemap/rivers.json';
import { buildAtlasDb } from './db.js';
import { norm } from './text.js';
import { LINE_LABEL_RIVERS } from '../map/layers/base.js';

const db = buildAtlasDb({ places, fichas, historia, nombresEs });

describe('nombres de ríos dibujados una sola vez (m9)', () => {
  it('la línea solo lleva nombre si ningún lugar de tipo río lo nombra', () => {
    const sinLugar = rivers.features
      .map((f) => f.properties.name)
      .filter((n) => !db.places.some((p) => p.hasPos && p.type === 'rio' && ` ${norm(p.name)} `.includes(` ${norm(n)} `)));
    expect(sinLugar.sort()).toEqual([...LINE_LABEL_RIVERS].sort());
  });
});
