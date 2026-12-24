import { describe, it, expect } from 'vitest';
import TIMELINE from '@data/timeline.json';
import PLACES from '@data/atlas/places.json';
import HISTORIA from '@data/atlas/historia.json';
import { mapLinkFor } from './mapLink.js';

const periodIds = new Set(HISTORIA.periodos.map((p) => p.id));
const placeIds = new Set(PLACES.places.map((p) => p.id));

describe('línea de tiempo y atlas', () => {
  it('cada era declara su período del mapa (un id real o null)', () => {
    for (const era of TIMELINE.eras) {
      expect('periodo' in era, era.id).toBe(true);
      expect(era.periodo === null || periodIds.has(era.periodo), era.id).toBe(true);
    }
  });

  it('los lugares de los eventos existen en el atlas', () => {
    for (const ev of TIMELINE.events) {
      for (const id of ev.places || []) expect(placeIds.has(id), `${ev.title}: ${id}`).toBe(true);
    }
  });

  it('el enlace al mapa usa lo que exista y es null si no hay nada', () => {
    const eras = [{ from: -100, to: 0, periodo: 'jesus' }, { from: 0, to: 100, periodo: null }];
    expect(mapLinkFor({ year: -5, places: ['nazareth'] }, eras)).toBe('/atlas?periodo=jesus&lugar=nazareth');
    expect(mapLinkFor({ year: -5 }, eras)).toBe('/atlas?periodo=jesus');
    expect(mapLinkFor({ year: 5, places: ['rome'] }, eras)).toBe('/atlas?lugar=rome');
    expect(mapLinkFor({ year: 5 }, eras)).toBeNull();
  });

  it('los eventos que caen en el borde de una era declaran su propio período', () => {
    const esperado = {
      'Conquista de Canaán': 'conquista',
      'Saúl, primer rey': 'reino-unido',
      'División del reino': 'reino-dividido',
      'Caída de Samaria': 'asirio',
      'Edicto de Ciro': 'retorno',
      'Segundo Templo terminado': 'retorno',
      'Esdras en Jerusalén': 'retorno',
      'Nehemías reconstruye las murallas': 'retorno',
      'Muerte y resurrección': 'jesus',
    };
    for (const [titulo, periodo] of Object.entries(esperado)) {
      const ev = TIMELINE.events.find((e) => e.title === titulo);
      expect(ev, titulo).toBeTruthy();
      expect(mapLinkFor(ev, TIMELINE.eras), titulo).toContain(`periodo=${periodo}`);
    }
    const david = TIMELINE.events.find((e) => e.title === 'David reina en Jerusalén');
    expect(mapLinkFor(david, TIMELINE.eras)).toContain('periodo=reino-unido');
    for (const ev of TIMELINE.events) if (ev.periodo) expect(periodIds.has(ev.periodo), ev.title).toBe(true);
  });

  it('los eventos bíblicos con lugar claro tienen places', () => {
    expect(TIMELINE.events.filter((e) => e.places && e.places.length).length).toBeGreaterThanOrEqual(15);
  });
});
