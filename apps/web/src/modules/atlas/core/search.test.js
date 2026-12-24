import { describe, it, expect } from 'vitest';
import places from '@data/atlas/places.json';
import fichas from '@data/atlas/fichas.json';
import historia from '@data/atlas/historia.json';
import nombresEs from '@data/atlas/nombres-es.json';
import caminos from '@data/atlas/caminos.json';
import { buildAtlasDb } from './db.js';
import { searchAtlas } from './search.js';
import { placesForChapter } from './filter.js';
import { placesForRef } from './focus.js';
import { plural } from './labels.js';
import { displayName } from './text.js';

const db = buildAtlasDb({ places, fichas, historia, nombresEs });

describe('searchAtlas', () => {
  it('jerusalen sin acento encuentra Jerusalén primero', () => {
    expect(searchAtlas(db, 'jerusalen')[0].label).toBe('Jerusalén');
  });
  it('grafía inglesa Philippi encuentra Filipos', () => {
    expect(searchAtlas(db, 'Philippi').map((r) => r.label)).toContain('Filipos');
  });
  it('hch 16 es un Pasaje y el capítulo incluye Filipos y Troas', () => {
    expect(searchAtlas(db, 'hch 16')[0].kind).toBe('Pasaje');
    const names = placesForChapter(db, 43, 16).map((p) => p.name);
    expect(names).toContain('Filipos');
    expect(names).toContain('Troas');
  });
  it('Pablo incluye Personaje y el recorrido pablo2', () => {
    const r = searchAtlas(db, 'Pablo');
    expect(r.some((x) => x.kind === 'Personaje')).toBe(true);
    expect(r.some((x) => x.kind === 'Recorrido' && x.action.id === 'pablo2')).toBe(true);
  });
  it('el conteo de un pasaje coincide con el del banner (placesForRef)', () => {
    for (const q of ['Éxodo 14', 'Hechos 27', '2 Samuel 5']) {
      const r = searchAtlas(db, q)[0];
      expect(r.sub).toBe(plural(placesForRef(db, r.action.ref).length, 'lugar', 'lugares'));
    }
    expect(searchAtlas(db, 'Hechos 27')[0].sub).toBe('21 lugares');
  });
  const kinds = (q, n = 14) => searchAtlas(db, q, n);
  const lugares = (q) => kinds(q).filter((r) => r.kind === 'Lugar').map((r) => displayName(r.label));

  it('busca en las variantes de la ficha, la región y el texto de la ficha (repros de la revisión)', () => {
    expect(lugares('transfiguración')).toEqual(expect.arrayContaining(['Monte Tabor', 'Monte Hermón']));
    expect(lugares('naufragio')).toContain('Malta');
    expect(lugares('Pentecostés')).toContain('Jerusalén');
    expect(lugares('Aelia Capitolina')).toContain('Jerusalén');
    expect(lugares('Tell Deir Alla')).toContain('Sucot');
  });

  it('un libro por nombre ofrece filtrar sus lugares', () => {
    const r = searchAtlas(db, 'Hechos')[0];
    expect(r).toMatchObject({ kind: 'Libro', label: 'Hechos', action: { type: 'book', id: 43 } });
    expect(searchAtlas(db, 'hch 16')[0].kind).toBe('Pasaje');
  });

  it('«Dan» abre la ciudad antes que el libro de Daniel; «Daniel» sigue dando el libro primero', () => {
    const dan = searchAtlas(db, 'Dan');
    expect(dan[0]).toMatchObject({ kind: 'Lugar', label: 'Dan' });
    expect(dan.some((r) => r.kind === 'Libro' && r.label === 'Daniel')).toBe(true);
    expect(searchAtlas(db, 'Daniel')[0]).toMatchObject({ kind: 'Libro', label: 'Daniel' });
    expect(searchAtlas(db, 'Hechos')[0]).toMatchObject({ kind: 'Libro', label: 'Hechos' });
  });

  it('«sion» abre el lugar Sion antes que los viajes misioneros', () => {
    const r = searchAtlas(db, 'sion');
    expect(r[0]).toMatchObject({ kind: 'Lugar', label: 'Sion' });
    const iViaje = r.findIndex((x) => x.kind === 'Recorrido');
    if (iViaje >= 0) expect(iViaje).toBeGreaterThan(0);
  });

  it('recorridos y períodos coinciden por comienzo de palabra, no por subcadena', () => {
    expect(kinds('sion').some((r) => r.kind === 'Recorrido' && /misionero/.test(r.label))).toBe(false);
    expect(kinds('misionero').some((r) => r.kind === 'Recorrido')).toBe(true);
  });

  it('los lugares fuertes no los desplazan los recorridos ni los períodos', () => {
    const r = kinds('jerusalen');
    expect(r.findIndex((x) => x.kind === 'Lugar')).toBeLessThan(r.findIndex((x) => x.kind === 'Recorrido') >>> 0);
  });

  it('los caminos antiguos se buscan por nombre', () => {
    const r = searchAtlas(db, 'cresta', 14, caminos.caminos).find((x) => x.kind === 'Camino');
    expect(r).toMatchObject({ label: 'Camino de la cresta (de los patriarcas)', action: { type: 'road', id: 'camino-cresta' } });
    expect(searchAtlas(db, 'cresta').some((x) => x.kind === 'Camino')).toBe(false);
  });
  it('consulta vacía no devuelve nada', () => {
    expect(searchAtlas(db, '  ')).toEqual([]);
  });
});
