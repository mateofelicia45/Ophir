// Búsqueda del atlas. Portada de _search del prototipo (fuentes de nombres, puntajes y
// tipos de resultado), con dos ajustes: recorridos y períodos coinciden al comienzo de
// palabra y los lugares con coincidencia fuerte van antes que ellos.
import { norm } from './text.js';
import { parseRef, refLabel, bookByAlias, BOOK_NAMES_ES } from './refs.js';
import { placesForRef } from './focus.js';
import { plural } from './labels.js';

function wordStart(hay, nq) {
  return (' ' + hay).indexOf(' ' + nq) >= 0;
}

// Texto normalizado de cada lugar, armado una vez por base: nombres alternos (OpenBible y
// variantes de la ficha), nombres modernos y de candidatos, región y texto de la ficha.
const indexes = new WeakMap();
function indexOf(db) {
  let idx = indexes.get(db);
  if (idx) return idx;
  idx = db.places.map((p) => {
    const f = p.curated;
    return {
      p,
      name: norm(p.name),
      ob: norm(p.ob),
      alt: norm([p.ob, ...p.alt, ...((f && f.variantes) || [])].join(' | ')),
      mod: norm(((f && f.moderno) || '') + ' ' + p.candidates.map((c) => c[2]).join(' ')),
      reg: norm((f && f.region) || ''),
      txt: f ? norm([...(f.eventos || []), f.descripcion || '', f.contexto || ''].join(' ')) : '',
    };
  });
  indexes.set(db, idx);
  return idx;
}

function scorePlace(e, nq) {
  let s = 0;
  if (e.name === nq || e.ob === nq) s = 1000;
  else if (e.name.startsWith(nq) || e.ob.startsWith(nq)) s = 700;
  else if (wordStart(e.name, nq) || wordStart(e.ob, nq)) s = 520;
  else if (nq.length >= 3 && (e.name.includes(nq) || e.ob.includes(nq))) s = 360;
  if (!s && nq.length >= 2) {
    if (wordStart(e.alt, nq)) s = 300;
    else if (nq.length >= 3 && e.alt.includes(nq)) s = 200;
    else if (nq.length >= 3 && e.mod.includes(nq)) s = 150;
    else if (nq.length >= 3 && e.reg.includes(nq)) s = 70;
    else if (nq.length >= 4 && e.txt.includes(nq)) s = 40;
  }
  return s;
}

export function searchAtlas(db, q, limit = 12, roads = []) {
  const nq = norm(q);
  if (!nq) return [];
  const head = [];
  let bookByAbbrev = null;
  const ref = parseRef(q);
  if (ref) {
    head.push({
      kind: 'Pasaje',
      label: refLabel(ref),
      sub: plural(placesForRef(db, ref).length, 'lugar', 'lugares'),
      action: { type: 'passage', ref },
    });
  } else {
    const bt = nq.replace(/\s+/g, '');
    const bi = bt.length > 2 ? bookByAlias(bt) : -1;
    if (bi >= 0) {
      const item = { kind: 'Libro', label: BOOK_NAMES_ES[bi], sub: 'Filtrar lugares del libro', action: { type: 'book', id: bi } };
      // El nombre completo del libro va primero; una abreviatura o alias («Dan») cede ante un lugar de ese nombre.
      if (bt === norm(BOOK_NAMES_ES[bi]).replace(/\s+/g, '')) head.push(item); else bookByAbbrev = item;
    }
  }

  const people = [];
  const routes = [];
  const periods = [];
  const caminos = [];
  if (nq.length >= 2) {
    [...db.people.entries()]
      .filter(([key]) => wordStart(key, nq))
      .slice(0, 4)
      .forEach(([, e]) => people.push({
        kind: 'Personaje', label: e.name, sub: plural(e.placeIds.size, 'lugar', 'lugares'),
        action: { type: 'person', id: e.name },
      }));
    roads.filter((r) => wordStart(norm(r.nombre), nq)).slice(0, 2).forEach((r) => caminos.push({
      kind: 'Camino', label: r.nombre, sub: 'Camino antiguo',
      action: { type: 'road', id: r.id },
    }));
    db.routes.filter((r) => wordStart(norm(r.name), nq)).slice(0, 3).forEach((r) => routes.push({
      kind: 'Recorrido', label: r.name, sub: plural(r.stops.length, 'parada', 'paradas'),
      action: { type: 'route', id: r.id },
    }));
    db.periods.filter((p) => wordStart(norm(p.nombre), nq)).slice(0, 2).forEach((p) => periods.push({
      kind: 'Período', label: p.nombre, sub: p.fechas,
      action: { type: 'period', id: p.id },
    }));
  }

  const scored = [];
  indexOf(db).forEach((e) => {
    const s = scorePlace(e, nq);
    if (s) scored.push({ p: e.p, s: s + (e.p.curated ? 60 : 0) + (5 - e.p.importance) * 14, base: s });
  });
  scored.sort((a, b) => b.s - a.s);
  const toItem = ({ p }) => {
    const f = p.curated;
    return {
      kind: 'Lugar',
      label: p.name,
      sub: f ? (f.moderno || '').split(/[,(·]/)[0] : (p.name !== p.ob ? p.ob : plural(p.refs.length, 'mención', 'menciones')),
      action: { type: 'place', id: p.id },
    };
  };
  const top = scored.slice(0, 12);
  const exact = top.filter((x) => x.base >= 1000).map(toItem);
  const strong = top.filter((x) => x.base >= 520 && x.base < 1000).map(toItem);
  const weak = top.filter((x) => x.base < 520).map(toItem);
  return [...head, ...exact, ...(bookByAbbrev ? [bookByAbbrev] : []), ...strong, ...people, ...caminos, ...routes, ...periods, ...weak].slice(0, Math.max(limit, 0) || 12);
}
