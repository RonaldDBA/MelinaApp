import { preschoolAnimals, preschoolExtraAnimals, preschoolWorldAnimals } from '@melina/shared';

/** Name of sprite i of /art/seek/sprites.webp (0 = Lila, then the animals in atlas order), as in play-find.ts. */
const names = ['Lila', ...[...preschoolAnimals, ...preschoolExtraAnimals, ...preschoolWorldAnimals].map(([name, article]) => `${article}${name}`)];
export const seekNameOf = (sprite: number) => names[sprite] ?? '';
