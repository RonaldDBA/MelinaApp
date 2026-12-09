export function preschoolCelebration(roundIndex: number, milestone: boolean) {
  return !milestone && roundIndex % 2 === 1 ? 'stars' : 'fireworks';
}

// Position and launch time are shared by the visual bursts and the stereo sound.
export const preschoolBursts = [
  { x: 13, y: 29, at: .06, size: .85 },
  { x: 81, y: 23, at: .15, size: 1 },
  { x: 42, y: 15, at: .24, size: .66 },
  { x: 22, y: 66, at: .34, size: 1.04 },
  { x: 90, y: 66, at: .44, size: .93 },
  { x: 63, y: 42, at: .55, size: 1.14 },
  { x: 49, y: 85, at: .67, size: .79 },
  { x: 10, y: 83, at: .82, size: .94 },
  { x: 94, y: 38, at: .92, size: .79 },
  { x: 67, y: 75, at: 1.04, size: 1.05 },
] as const;

export const preschoolBurstCount = (milestone: boolean) => milestone ? preschoolBursts.length : 7;
