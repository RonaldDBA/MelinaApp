import { describe, expect, it } from 'vitest';
import { COLLISION_Y, projectRaceLetter, projectRoadside, roadLaneCentersAt, roadScrollCoordinate } from './MovingRoad';

describe('moving road direction', () => {
  it('moves painted marks toward the car as time advances', () => {
    expect(roadScrollCoordinate(2)).toBeLessThan(roadScrollCoordinate(1));
    expect(roadScrollCoordinate(1)).toBeLessThan(roadScrollCoordinate(0));
  });

  it('projects letter choices and the car into the actual road lanes', () => {
    const far = roadLaneCentersAt(422, 3);
    const approach = roadLaneCentersAt(652, 3);
    const car = roadLaneCentersAt(850, 3);
    expect(far[0]).toBeLessThan(far[1]!);
    expect(far[1]).toBeLessThan(far[2]!);
    expect(approach[0]).toBeLessThan(far[0]!);
    expect(approach[2]).toBeGreaterThan(far[2]!);
    expect(car[0]).toBeLessThan(approach[0]!);
    expect(car[2]).toBeGreaterThan(approach[2]!);
    const twoLane = roadLaneCentersAt(850, 2);
    expect(twoLane).toHaveLength(2);
    expect((twoLane[0]! + twoLane[1]!) / 2).toBeCloseTo((car[0]! + car[2]!) / 2, 0);
  });

  it('keeps letters aligned through moving curves until the car reaches their wave', () => {
    for (const lanes of [2, 3]) {
      for (const elapsed of [0, 2, 5]) {
        for (let lane = 0; lane < lanes; lane++) {
          const approach = projectRaceLetter(.5, lanes, lane, elapsed);
          const collision = projectRaceLetter(1, lanes, lane, elapsed);
          expect(approach.y).toBeLessThan(collision.y);
          expect(approach.scale).toBeLessThan(collision.scale);
          expect(approach.x).toBeCloseTo(roadLaneCentersAt(approach.y, lanes, elapsed)[lane]!);
          expect(collision.y).toBe(COLLISION_Y);
          expect(collision.x).toBeCloseTo(roadLaneCentersAt(COLLISION_Y, lanes, elapsed)[lane]!);
        }
      }
    }
  });

  it('keeps scenery outside the lanes and makes it approach faster near the car', () => {
    const scenery = [.2, .4, .6, .8].map(progress => projectRoadside(progress, -1, 150, 2));
    expect(scenery[3]!.y - scenery[2]!.y).toBeGreaterThan(scenery[1]!.y - scenery[0]!.y);
    for (const progress of [.1, .5, .9]) {
      const left = projectRoadside(progress, -1, 150, 2);
      const right = projectRoadside(progress, 1, 150, 2);
      const lanes = roadLaneCentersAt(left.y, 3, 2);
      expect(left.x).toBeLessThan(lanes[0]!);
      expect(right.x).toBeGreaterThan(lanes[2]!);
    }
  });
});
