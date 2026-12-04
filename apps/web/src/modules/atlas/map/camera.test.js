import { describe, it, expect } from 'vitest';
import { capSheetInset } from './bounds.js';

describe('margen de la hoja inferior', () => {
  it('con la hoja normal (52%) el margen es el alto de la hoja', () => {
    expect(capSheetInset(410, 788)).toBe(410);
  });
  it('con la hoja ampliada (90%) se limita al 55% del mapa', () => {
    const h = 788;
    expect(capSheetInset(Math.round(h * 0.9), h)).toBe(Math.round(h * 0.55));
  });
  it('nunca es negativo', () => {
    expect(capSheetInset(-5, 700)).toBe(0);
  });
});
