import type { CSSProperties } from 'react';

export type RaceCarModel = 'formula' | 'gt' | 'rally' | 'beetle' | 'kart' | 'muscle' | 'benny';
export type RaceCarColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet';

export const RACE_CARS: Array<{ id: RaceCarModel; name: string; note: string }> = [
  { id: 'formula', name: 'Formule turbo', note: 'Monoplace avec aileron et pneus larges' },
  { id: 'gt', name: 'Coupé GT', note: 'Voiture de course aérodynamique' },
  { id: 'rally', name: 'Rallye des bois', note: 'Hatchback de rallye, pneus tout-terrain' },
  { id: 'beetle', name: 'Coccinelle rétro', note: 'Petite classique toute en rondeurs' },
  { id: 'kart', name: 'Kart champion', note: 'Kart de course à roues découvertes' },
  { id: 'muscle', name: 'Muscle rétro', note: 'Coupé américain au profil puissant' },
  { id: 'benny', name: 'Benny & Co.', note: 'La voiture rouge au coq jaune' },
];

export const RACE_COLORS: Array<{ id: RaceCarColor; name: string; paint: string; accent: string; hue: number }> = [
  { id: 'red', name: 'Rouge', paint: '#ef3f4f', accent: '#ffd25b', hue: 350 },
  { id: 'orange', name: 'Orange', paint: '#ff842e', accent: '#fff0a4', hue: 26 },
  { id: 'yellow', name: 'Jaune', paint: '#ffd23f', accent: '#fff7d2', hue: 48 },
  { id: 'green', name: 'Vert', paint: '#35ad72', accent: '#d8ff9b', hue: 135 },
  { id: 'blue', name: 'Bleu', paint: '#3289ee', accent: '#b7f3ff', hue: 215 },
  { id: 'violet', name: 'Violet', paint: '#905fe2', accent: '#ffd2fd', hue: 280 },
];

const CAR_ART: Record<RaceCarModel, { src: string; originalHue: number }> = {
  formula: { src: '/art/race/car-formula.png', originalHue: 220 },
  gt: { src: '/art/race/car-gt.png', originalHue: 145 },
  rally: { src: '/art/race/car-rally.png', originalHue: 24 },
  beetle: { src: '/art/race/car-beetle.png', originalHue: 355 },
  kart: { src: '/art/race/car-kart.png', originalHue: 48 },
  muscle: { src: '/art/race/car-muscle.png', originalHue: 280 },
  benny: { src: '/art/race/car-benny.png', originalHue: 350 },
};

export function RaceCar({ model, color = 'blue', className = '' }: { model: RaceCarModel; color?: RaceCarColor; className?: string }) {
  const art = CAR_ART[model];
  const selected = RACE_COLORS.find((item) => item.id === color) ?? RACE_COLORS[0]!;
  const isBenny = model === 'benny';
  // Hue-shift the photographed paint while preserving the render's highlights, glass, and tyre texture.
  const hue = isBenny ? 0 : ((selected.hue - art.originalHue + 540) % 360) - 180;
  const style = { '--car-hue': `${hue}deg` } as CSSProperties;
  return (
    <img
      className={`race-car race-car-${model} ${className}`}
      style={style}
      src={art.src}
      alt={RACE_CARS.find((item) => item.id === model)?.name ?? 'Voiture de course'}
      draggable={false}
      loading="eager"
    />
  );
}
