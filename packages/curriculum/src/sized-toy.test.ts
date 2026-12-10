import { describe, expect, it } from 'vitest';
import { sizedToy } from '@melina/shared';

describe('«Grand ou petit?»: how a size is said', () => {
  it('«le plus grand / le plus petit» before the toy, «moyen» after it', () => {
    expect(sizedToy('grand', 'ourson')).toBe('le plus grand ourson');
    expect(sizedToy('petit', 'ballon')).toBe('le plus petit ballon');
    expect(sizedToy('moyen', 'ourson')).toBe('l’ourson moyen');
    expect(sizedToy('moyen', 'bateau')).toBe('le bateau moyen');
  });
  it('the buttons: «Le plus grand», «Le plus petit», «Le moyen»', () => {
    expect(sizedToy('grand', 'ourson', false)).toBe('Le plus grand');
    expect(sizedToy('petit', 'cube', false)).toBe('Le plus petit');
    expect(sizedToy('moyen', 'cube', false)).toBe('Le moyen');
  });
});
