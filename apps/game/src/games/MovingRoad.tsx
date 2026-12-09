import { useEffect, useRef } from 'react';
import scene from '../../../../content/scenes/alphabet-race.json';

const W = 1920;
const H = 1080;
const HORIZON = scene.road.horizonY;
const RUN = H - HORIZON;
const SEGMENTS = 84;
export const COLLISION_Y = 895;
const LETTER_START_Y = 524;

/** Decreases with time so painted road marks move down-screen, back toward the car. */
export function roadScrollCoordinate(elapsedSeconds: number): number {
  return -Math.max(0, elapsedSeconds) * 1.25;
}

type RoadPoint = { y: number; center: number; width: number; left: number; right: number };

function roadPoint(t: number, elapsed: number): RoadPoint {
  const depth = Math.max(0, Math.min(1, t));
  const width = scene.road.topWidth + scene.road.widthGrowth * Math.pow(depth, scene.road.widthExponent);
  const center = 960 + Math.sin(elapsed * .63 + depth * 4.6) * Math.sin(depth * Math.PI) * scene.road.curveAmplitude;
  return { y: HORIZON + RUN * depth, center, width, left: center - width / 2, right: center + width / 2 };
}

/** Lane centers projected onto the same road ribbon used by the canvas. */
function roadLaneX(y: number, lanes: number, lane: number, elapsed: number): number {
  const point = roadPoint((y - HORIZON) / RUN, elapsed);
  return point.left + point.width * ((lane + .5) / lanes);
}

export function roadLaneCentersAt(y: number, lanes: number, elapsed = 0): number[] {
  return Array.from({ length: lanes }, (_, lane) => roadLaneX(y, lanes, lane, elapsed));
}

export function projectRaceLetter(progress: number, lanes: number, lane: number, elapsed: number) {
  const depth = Math.pow(progress, 1.65);
  const y = LETTER_START_Y + (COLLISION_Y - LETTER_START_Y) * depth;
  return { x: roadLaneX(y, lanes, lane, elapsed), y, scale: .4 + .58 * depth };
}

/** Projects a roadside object from the horizon to the foreground. */
export function projectRoadside(progress: number, side: -1 | 1, offset: number, elapsed: number) {
  const depth = progress / (1 + 2.6 * (1 - progress));
  const point = roadPoint(depth, elapsed);
  const edge = side === -1 ? point.left : point.right;
  return { x: edge + side * offset * (.15 + depth), y: point.y, depth };
}

function drawRoadside(ctx: CanvasRenderingContext2D, elapsed: number, tree: HTMLImageElement) {
  const distance = -roadScrollCoordinate(elapsed);
  // Sort by distance so the orchard rows overlap naturally as they approach.
  const positions = Array.from({ length: 12 }, (_, index) => ({
    index,
    progress: (index / 12 + distance * .24) % 1,
  })).sort((a, b) => a.progress - b.progress);

  for (const { index, progress } of positions) {
    const side = index % 2 === 0 ? -1 : 1;
    const verge = projectRoadside(progress, side, 105 + (index % 3) * 38, elapsed);
    const { depth, x, y } = verge;
    ctx.globalAlpha = Math.min(1, progress * 10);
    // A short cluster of verge grass passes closer than the trees.
    const grass = projectRoadside((progress + .04) % 1, side, 55, elapsed);
    const tuft = 3 + grass.depth * 22;
    ctx.beginPath();
    ctx.moveTo(grass.x - tuft * .8, grass.y);
    ctx.quadraticCurveTo(grass.x - tuft, grass.y - tuft * .8, grass.x - tuft * 1.1, grass.y - tuft);
    ctx.moveTo(grass.x, grass.y);
    ctx.quadraticCurveTo(grass.x + tuft * .15, grass.y - tuft, grass.x + tuft * .5, grass.y - tuft * 1.2);
    ctx.moveTo(grass.x + tuft * .35, grass.y);
    ctx.lineTo(grass.x + tuft, grass.y - tuft * .75);
    ctx.strokeStyle = index % 3 === 0 ? '#c0c959' : '#667c31';
    ctx.lineWidth = 1 + grass.depth * 3;
    ctx.stroke();

    if (!tree.naturalWidth || index % 4 === 2) continue;
    const height = (22 + depth * 530) * (.86 + (index % 4) * .095);
    const width = height * tree.naturalWidth / tree.naturalHeight;
    if (x + width < 0 || x - width > W) continue;
    ctx.fillStyle = '#232f2680';
    ctx.beginPath();
    ctx.ellipse(x - width * .12, y, width * .38, height * .045, -.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    if (index % 3 === 1) ctx.scale(-1, 1);
    ctx.drawImage(tree, -width / 2, -height, width, height);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function polygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>, fill: string) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawRoad(ctx: CanvasRenderingContext2D, elapsed: number, lanes: number) {
  ctx.clearRect(0, 0, W, H);
  const points = Array.from({ length: SEGMENTS + 1 }, (_, i) => roadPoint(i / SEGMENTS, elapsed));
  const roadFill = ctx.createLinearGradient(0, HORIZON, 0, H);
  roadFill.addColorStop(0, '#887b7e');
  roadFill.addColorStop(.48, '#6e666a');
  roadFill.addColorStop(1, '#555258');

  // A continuous, curved asphalt ribbon replaces the still road painted in the scenery.
  ctx.beginPath();
  points.forEach((p, index) => index ? ctx.lineTo(p.left, p.y) : ctx.moveTo(p.left, p.y));
  for (let i = points.length - 1; i >= 0; i--) ctx.lineTo(points[i]!.right, points[i]!.y);
  ctx.closePath();
  ctx.fillStyle = roadFill;
  ctx.fill();

  // Soft light in the middle of the asphalt gives the lanes depth without hiding the garden art.
  const sheen = ctx.createLinearGradient(0, 0, W, 0);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(.48, 'rgba(255,238,225,.1)');
  sheen.addColorStop(.52, 'rgba(255,238,225,.1)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fill();

  const travel = roadScrollCoordinate(elapsed);
  // Red and white kerbs scroll toward the camera on both edges of the road.
  for (let i = 0; i < SEGMENTS; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const curbA = 3 + (i / SEGMENTS) * 30;
    const curbB = 3 + ((i + 1) / SEGMENTS) * 30;
    const stripe = Math.floor((i + travel * 58) / 5) % 2 === 0 ? '#f5eee4' : '#e44248';
    polygon(ctx, [[a.left - curbA, a.y], [a.left, a.y], [b.left, b.y], [b.left - curbB, b.y]], stripe);
    polygon(ctx, [[a.right, a.y], [a.right + curbA, a.y], [b.right + curbB, b.y], [b.right, b.y]], stripe);
  }

  // Broken lane markings are projected onto the curved ribbon and physically flow toward the car.
  for (let divider = 1; divider < lanes; divider++) {
    for (let i = 0; i < SEGMENTS; i++) {
      if (Math.floor((i + travel * 34) / 8) % 2 !== 0) continue;
      const a = points[i]!;
      const b = points[i + 1]!;
      const ratio = divider / lanes;
      const x1 = a.left + a.width * ratio;
      const x2 = b.left + b.width * ratio;
      const thicknessA = 1.2 + (i / SEGMENTS) * 7;
      const thicknessB = 1.2 + ((i + 1) / SEGMENTS) * 7;
      polygon(ctx, [[x1 - thicknessA, a.y], [x1 + thicknessA, a.y], [x2 + thicknessB, b.y], [x2 - thicknessB, b.y]], `rgba(255,250,231,${.64 + i / SEGMENTS * .26})`);
    }
  }

  // Fine pavement streaks move down the road in a loop, reinforcing forward speed.
  const phase = ((-travel) * .6) % 1;
  for (let i = 0; i < 44; i++) {
    const t = (i / 44 + phase) % 1;
    const p = roadPoint(t, elapsed);
    const hash = ((i * 73 + 19) % 97) / 97;
    const x = p.left + p.width * (.08 + hash * .84);
    const length = 5 + t * 72;
    ctx.beginPath();
    ctx.moveTo(x, p.y);
    ctx.lineTo(x - (hash - .5) * length * .36, Math.min(H, p.y + length));
    ctx.strokeStyle = `rgba(255,245,230,${.035 + .13 * t})`;
    ctx.lineWidth = .7 + t * 2;
    ctx.stroke();
  }

  // Crisp track edges sit above the kerbs and keep the road readable against the scenery.
  ctx.beginPath();
  points.forEach((p, index) => index ? ctx.lineTo(p.left, p.y) : ctx.moveTo(p.left, p.y));
  ctx.strokeStyle = 'rgba(255,255,255,.82)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  points.forEach((p, index) => index ? ctx.lineTo(p.right, p.y) : ctx.moveTo(p.right, p.y));
  ctx.stroke();

  // The verge markers drift with the same perspective as the road and incoming letters.
  for (let i = 0; i < 8; i++) {
    const depth = (i / 8 + phase * .6) % 1;
    const p = roadPoint(depth * depth, elapsed);
    const radius = 2 + depth * depth * 12;
    const height = 8 + depth * depth * 71;
    for (const x of [p.left - 27 - radius * 2, p.right + 27 + radius * 2]) {
      ctx.fillStyle = '#f1e5d3';
      ctx.fillRect(x - radius / 2, p.y - height, radius, height);
      ctx.fillStyle = '#dc6344';
      ctx.fillRect(x - radius / 2, p.y - height, radius, height / 4);
    }
  }
}

type RaceFrame = { elapsed: number; progress: number; carX: number };
type RoadProps = {
  lanes: number;
  lane: number;
  paused: boolean;
  waveKey: string;
  secondsPerWave: number;
  onFrame: (frame: RaceFrame) => void;
  onCross: (lane: number) => void;
};

export function MovingRoad(props: RoadProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d', { alpha: true });
    if (!element || !ctx) return;
    const resize = () => {
      const scale = Math.min(1.5, Math.max(.45, element.getBoundingClientRect().width * (window.devicePixelRatio || 1) / W));
      element.width = Math.round(W * scale);
      element.height = Math.round(H * scale);
      ctx.setTransform(element.width / W, 0, 0, element.height / H, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const tree = new Image();
    tree.src = scene.roadsideTree;
    const stage = element.parentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let elapsed = 0;
    let waveTime = 0;
    let crossed = false;
    let waveKey = '';
    let lanePosition = latest.current.lane;
    let previous = performance.now();
    const render = (now: number) => {
      const { paused, lanes, lane, secondsPerWave, onFrame, onCross } = latest.current;
      const delta = Math.min(.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      if (waveKey !== latest.current.waveKey) {
        waveKey = latest.current.waveKey;
        waveTime = 0;
        crossed = false;
      }
      const moving = !paused && !document.hidden;
      if (moving) {
        waveTime += delta;
        if (!reduceMotion.matches) elapsed += delta;
        lanePosition = reduceMotion.matches ? lane : lanePosition + (lane - lanePosition) * (1 - Math.exp(-delta * 17));
      }
      const progress = Math.min(1, waveTime / secondsPerWave);
      const carX = roadLaneX(COLLISION_Y, lanes, lanePosition, elapsed);
      drawRoad(ctx, elapsed, lanes);
      drawRoadside(ctx, elapsed, tree);
      const midDistance = roadPoint(.38, elapsed);
      const parallax = reduceMotion.matches ? 0 : (midDistance.center - 960) * .24 - (carX - midDistance.center) * .045;
      stage?.style.setProperty('--race-landscape-x', `${parallax.toFixed(1)}px`);
      onFrame({ elapsed, progress, carX });
      if (moving && progress === 1 && !crossed) {
        crossed = true;
        onCross(Math.round(lanePosition));
      }
      frame = window.requestAnimationFrame(render);
    };
    frame = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      stage?.style.removeProperty('--race-landscape-x');
    };
  }, []);

  return <canvas ref={canvas} className="race-road-canvas" width={W} height={H} aria-hidden="true" data-testid="moving-race-road" />;
}
