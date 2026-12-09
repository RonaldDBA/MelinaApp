import type { CSSProperties } from 'react';
import { preschoolBurstCount, preschoolBursts, preschoolCelebration } from '../preschoolCelebration';

const fireworkColors = ['#ffd67e', '#ff91ae', '#78e4cc', '#cfabff', '#89dfff', '#ffb67c'];
const sparks = Array.from({ length: 18 }, (_, index) => {
  const angle = index * Math.PI * 2 / 18;
  const distance = index % 2 === 0 ? 1 : 0.68;
  return {
    '--spark-x': (Math.cos(angle) * distance).toFixed(3),
    '--spark-y': (Math.sin(angle) * distance).toFixed(3),
    '--spark-angle': `${angle + Math.PI / 2}rad`,
  };
});
const skyStars = Array.from({ length: 32 }, (_, index) => ({
  left: `${(11 + index * 37) % 98}%`,
  top: `${(7 + index * 23) % 94}%`,
  width: index % 5 === 0 ? 4 : 2,
  opacity: .25 + (index % 4) * .13,
}));
const shootingStars = Array.from({ length: 12 }, (_, index) => ({
  '--launch-x': `${[-10, 20, 52, 75][index % 4]}vw`,
  '--launch-y': `${([-11, 5, 27][Math.floor(index / 4)] ?? 27) + (index % 4) * 2}vh`,
  '--star-delay': `${index * 44}ms`,
  '--star-size': `${[30, 18, 24, 39][index % 4]}px`,
  '--star-tone': fireworkColors[index % fireworkColors.length],
}));

export function PreschoolCelebration({ milestone, roundIndex, leaving = false }: { milestone: boolean; roundIndex: number; leaving?: boolean }) {
  const mode = preschoolCelebration(roundIndex, milestone);
  return <div className="little-celebration" data-effect={mode} data-leaving={leaving} aria-hidden="true">
    {skyStars.map((style, index) => <i className="little-sky-star" key={index} style={style} />)}
    {mode === 'fireworks' ? <div className="little-fireworks">
      {preschoolBursts.slice(0, preschoolBurstCount(milestone)).map(({ x, y, at, size }, burst) =>
        <div className="little-burst" key={burst} style={{
          '--burst-x': `${x}%`, '--burst-y': `${y}%`, '--delay': `${at}s`, '--burst-size': size,
          '--burst-color': fireworkColors[burst % fireworkColors.length],
        } as CSSProperties}>
          <i className="little-burst-ring" />
          {sparks.map((spark, index) => <i key={index} className="little-spark" style={{
            ...spark, '--spark-color': fireworkColors[(index % 3 === 0 ? burst + 1 : burst) % fireworkColors.length],
          } as CSSProperties} />)}
        </div>
      )}
    </div> : shootingStars.map((style, index) => <i className="little-shooting-star" key={index} style={style as CSSProperties} />)}
  </div>;
}
