import type { MathDiagram as Diagram } from '@melina/shared';

const paint = { ink: '#234357', blue: '#3286a6', green: '#43845a', gold: '#e8a436', paper: '#f5fbfb', rule: '#9eb7bd' };
const fruitNames: Record<string, string> = { '🍎': 'pomme', '🍐': 'poire', '🍓': 'fraise', '🫐': 'bleuet' };

function Frame({ children, width = 530, height = 200, label }: {
  children: React.ReactNode; width?: number; height?: number; label: string;
}) {
  return <svg className="math-diagram" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>{children}</svg>;
}

function Figure({ model }: { model: Extract<Diagram, { kind: 'math-model' }>['model'] }) {
  const fill = { fill: '#d5edf1', stroke: paint.ink, strokeWidth: 3, strokeLinejoin: 'round' as const };
  const stroke = { ...fill, fill: 'none', strokeWidth: 5, strokeLinecap: 'round' as const };
  const squareNet = [[2, 0], [1, 1], [2, 1], [3, 1], [4, 1], [2, 2]];
  const figures = {
    'ligne droite': <path d="M55 110 L310 60" {...stroke} />,
    'ligne courbe': <path d="M45 110 Q100 20 160 81 T320 37" {...stroke} />,
    'ligne brisée': <path d="M45 104 L130 37 L195 111 L320 49" {...stroke} />,
    'ligne mixte': <path d="M44 110 L130 40 Q235 119 282 61 L325 103" {...stroke} />,
    ouvert: <path d="M190 33 L267 45 L300 124 L109 124 L118 44" {...stroke} />,
    fermé: <path d="M190 33 L267 45 L300 124 L109 124 L118 44 Z" {...stroke} />,
    triangle: <polygon points="185,15 274,133 95,133" {...fill} />,
    carré: <rect x="129" y="20" width="110" height="110" {...fill} />,
    rectangle: <rect x="92" y="31" width="188" height="88" {...fill} />,
    losange: <polygon points="185,15 284,74 185,133 86,74" {...fill} />,
    cercle: <circle cx="185" cy="74" r="60" {...fill} />,
    cube: <g {...fill}><path d="M126 49 L184 16 L253 43 L202 77 Z" fill="#ebf7f8" /><path d="M202 77 L253 43 L253 110 L202 141 Z" fill="#a3c8d7" /><path d="M126 49 L202 77 L202 141 L126 112 Z" /></g>,
    prisme: <g {...fill}><path d="M100 111 L153 28 L231 18 L184 105 Z" fill="#a3c8d7" /><path d="M153 28 L231 18 L275 99 L203 113 Z" fill="#ebf7f8" /><path d="M100 111 L153 28 L203 113 Z" /><path d="M203 113 L275 99" /></g>,
    pyramide: <g {...fill}><path d="M184 16 L100 108 L210 139 Z" /><path d="M184 16 L210 139 L284 101 Z" fill="#a3c8d7" /><path d="M100 108 L175 82 L284 101 M175 82 L184 16" strokeDasharray="5 5" fill="none" /></g>,
    cylindre: <g {...fill}><path d="M125 35 H245 V114 A60 21 0 0 1 125 114 Z" /><ellipse cx="185" cy="35" rx="60" ry="21" fill="#ebf7f8" /></g>,
    cône: <g {...fill}><path d="M185 16 L121 114 A64 20 0 1 0 249 114 Z" /><path d="M121 114 A64 20 0 0 1 249 114" fill="none" strokeDasharray="5 5" /></g>,
    boule: <g {...fill}><circle cx="185" cy="74" r="59" /><path d="M126 74 A59 19 0 0 0 244 74" fill="none" /><path d="M126 74 A59 19 0 0 1 244 74" fill="none" strokeDasharray="5 5" /></g>,
    'filet A': <g {...fill}>{squareNet.map(([x, y]) => <rect key={`${x}:${y}`} x={67 + x! * 42} y={10 + y! * 42} width="42" height="42" />)}</g>,
    'filet C': <g {...fill}><rect x="160" y="50" width="50" height="50" /><path d="M160 50 L185 12 L210 50 Z M160 50 L121 75 L160 100 Z M210 50 L249 75 L210 100 Z M160 100 L185 138 L210 100 Z" /></g>,
    'filet D': <g {...fill}><path d="M159 50 L185 12 L211 50 Z M159 100 L185 138 L211 100 Z" />{[0, 1, 2].map(i => <rect key={i} x={107 + i*52} y="50" width="52" height="50" />)}</g>,
  };
  const label: Partial<Record<typeof model, string>> = {
    'filet A': 'Six carrés. Quatre en ligne, avec un carré au-dessus et un en dessous du deuxième.',
    'filet C': 'Un carré et un triangle attaché à chacun de ses quatre côtés.',
    'filet D': 'Trois rectangles en ligne. Un triangle au-dessus et un en dessous du rectangle central.',
    'ligne brisée': 'Plusieurs segments droits liés par des coins.',
    'ligne droite': 'Un segment sans coin ni courbe.',
    'ligne courbe': 'Un tracé continu, sans segment droit.',
    'ligne mixte': 'Un tracé avec des segments droits et une partie incurvée.',
    ouvert: 'Les deux extrémités du contour sont séparées.',
    fermé: 'Le tracé revient à son point de départ.',
  };
  const properties: Partial<Record<typeof model, string>> = {
    triangle: 'Trois segments droits', carré: 'Quatre côtés de même longueur et quatre coins droits',
    rectangle: 'Deux côtés longs et deux côtés courts avec quatre coins droits', losange: 'Quatre côtés égaux, avec des coins obliques', cercle: 'Un contour rond',
    cube: 'Six faces carrées', prisme: 'Deux bases triangulaires parallèles reliées par des rectangles',
    pyramide: 'Des faces triangulaires qui se rejoignent en une pointe', cylindre: 'Deux bases rondes reliées sans pointe',
    cône: 'Une base ronde et une pointe', boule: 'Une surface ronde sans base plate',
  };
  return <Frame width={370} height={150} label={label[model] ?? properties[model] ?? 'Figure à observer'}>{figures[model]}</Frame>;
}

function point(radius: number, angle: number) {
  return { x: 110 + Math.sin(angle) * radius, y: 110 - Math.cos(angle) * radius };
}

function Clock({ hour, minute }: Extract<Diagram, { kind: 'math-clock' }>) {
  const short = point(48, ((hour % 12) + minute / 60) * Math.PI / 6);
  const long = point(72, minute * Math.PI / 30);
  return (
    <Frame width={220} height={220} label={`Horloge. Petite aiguille ${minute === 0 ? 'sur' : 'entre'} le ${hour}${minute === 0 ? '' : ` et le ${hour % 12 + 1}`}. Grande aiguille sur le repère ${minute / 5 || 12}.`}>
      <circle cx="110" cy="110" r="104" fill="#fffdf3" stroke={paint.ink} strokeWidth="4" />
      {Array.from({ length: 12 }, (_, i) => {
        const label = point(88, (i + 1) * Math.PI / 6);
        return <text key={i} x={label.x} y={label.y} dy=".36em" textAnchor="middle" fill={paint.ink} fontSize="15">{i + 1}</text>;
      })}
      <line x1="110" y1="110" x2={short.x} y2={short.y} stroke={paint.ink} strokeWidth="8" strokeLinecap="round" />
      <line x1="110" y1="110" x2={long.x} y2={long.y} stroke="#b74932" strokeWidth="5" strokeLinecap="round" />
      <circle cx="110" cy="110" r="5" fill={paint.ink} />
    </Frame>
  );
}

function Data({ v }: { v: Extract<Diagram, { kind: 'math-data' }> }) {
  if (v.display !== 'bars') return (
    <table className="math-data">
      <caption>{v.title}{v.display === 'pictogram' ? ` · ◆ = ${v.perSymbol} ${v.perSymbol === 1 ? 'vote' : 'votes'}` : ''}</caption>
      <thead><tr><th>Fruit</th><th>Votes</th></tr></thead>
      <tbody>{v.rows.map(row => <tr key={row.label}><th scope="row">{row.label}</th>
        <td>{v.display === 'pictogram' ? '◆ '.repeat(row.quantity / v.perSymbol)
          : v.display === 'tallies' ? <span className="math-tally" role="img" aria-label={`${row.quantity} ${row.quantity === 1 ? 'trait' : 'traits'}`}>
              {Array.from({ length: Math.ceil(row.quantity / 5) }, (_, i) => {
                const count = Math.min(5, row.quantity - i * 5);
                return <span className={count === 5 ? 'five' : ''} key={i} aria-hidden="true">
                  {Array.from({ length: Math.min(4, count) }, (_, stroke) => <i key={stroke} />)}
                </span>;
              })}
            </span> : row.quantity}</td>
      </tr>)}</tbody>
    </table>
  );
  const max = Math.max(...v.rows.map(row => row.quantity));
  const step = max > 8 ? 2 : 1;
  const top = Math.ceil(max / step) * step;
  return (
    <Frame width={600} height={190} label={`${v.title}. ${v.rows.map(row => `${row.label} : ${row.quantity}`).join(', ')}`}>
      <text x="300" y="20" textAnchor="middle" fontSize="19">{v.title}</text>
      {Array.from({ length: top / step + 1 }, (_, i) => {
        const y = 150 - i * step / top * 112;
        return <g key={i}><line x1="70" y1={y} x2="540" y2={y} stroke={paint.rule} /><text x="61" y={y} dy=".3em" textAnchor="end" fontSize="13">{i * step}</text></g>;
      })}
      {v.rows.map((row, i) => {
        const h = row.quantity / top * 112;
        const x = 155 + i * 150;
        return <g key={row.label}><rect x={x - 30} y={150-h} width="60" height={h} fill={[paint.blue, paint.green, paint.gold][i]} /><text x={x} y="176" textAnchor="middle" fontSize="16">{row.label}</text></g>;
      })}
    </Frame>
  );
}

export function MathDiagram({ v }: { v: Diagram }) {
  switch (v.kind) {
    case 'math-model': return <Figure model={v.model} />;
    case 'math-clock': return <Clock {...v} />;
    case 'math-data': return <Data v={v} />;
    case 'math-pattern': return <div className="math-pattern" role="img" aria-label={v.objects.map(value => fruitNames[value] ?? value).join(', ')}>{v.objects.map((value, i) => <span key={i}>{value}</span>)}</div>;
    case 'math-number-line': return (
      <Frame width={530} height={96} label={`Droite numérique : ${v.values.map(value => value ?? 'vide').join(', ')}`}>
        <path d="M17 45 H512 l-9 -7 m9 7 l-9 7" fill="none" stroke={paint.ink} strokeWidth="3" />
        {v.values.map((value, i) => {
          const x = 46 + i * 435 / (v.values.length - 1);
          return <g key={i}><line x1={x} y1="36" x2={x} y2="54" stroke={paint.ink} strokeWidth="3"/><text x={x} y="79" textAnchor="middle" fontSize="22">{value ?? '?'}</text></g>;
        })}
      </Frame>
    );
    case 'math-fraction': {
      const label = Array.from({ length: v.parts }, (_, i) => i < v.shaded ? 'part colorée' : 'part blanche').join(', ');
      return <Frame width={530} height={v.representation === 'circle' ? 220 : 90} label={label}>
        {Array.from({ length: v.parts }, (_, i) => {
          const fill = i < v.shaded ? paint.blue : 'white';
          const style = { fill, stroke: paint.ink, strokeWidth: 2 };
          if (v.representation === 'circle') {
            const from = point(96, i * Math.PI * 2 / v.parts);
            const to = point(96, (i + 1) * Math.PI * 2 / v.parts);
            return <path key={i} transform="translate(155 0)" d={`M110 110 L${from.x} ${from.y} A96 96 0 0 1 ${to.x} ${to.y} Z`} {...style} />;
          }
          if (v.representation === 'collection') return <circle key={i} cx={15 + (i + .5) * 500 / v.parts} cy="44" r={Math.min(26, 207 / v.parts)} {...style} />;
          return <rect key={i} x={15 + i * 500 / v.parts} y="14" width={500 / v.parts} height="60" {...style} />;
        })}
      </Frame>;
    }
    case 'math-map': return (
      <Frame width={650} height={226} label={`Plan. Départ en ${'ABCDE'[v.start[0]]}${v.start[1]+1}. ${v.landmarks.map(loc => `${loc.label} en ${'ABCDE'[loc.x]}${loc.y+1}`).join(', ')}`}>
        {Array.from({ length: 25 }, (_, i) => {
          const col = i % 5, row = Math.floor(i / 5);
          const x = 30 + col * 120, y = 22 + row * 39;
          const place = v.landmarks.find(entry => entry.x === col && entry.y === row);
          const start = v.start[0] === col && v.start[1] === row;
          return <g key={i}><rect x={x} y={y} width="120" height="39" fill={start ? '#ffe19a' : place ? '#d9ecdf' : paint.paper} stroke={paint.rule}/>
            <text x={x+60} y={y+25} textAnchor="middle" fontSize="17">{start ? '★ Départ' : place?.label}</text>
            {row === 0 && <text x={x+60} y="17" textAnchor="middle" fontSize="16">{'ABCDE'[col]}</text>}
            {col === 0 && <text x="21" y={y+25} textAnchor="end" fontSize="16">{row+1}</text>}
          </g>;
        })}
      </Frame>
    );
    case 'math-ruler': return (
      <Frame width={580} height={v.segments.length === 1 ? 114 : 154} label={v.segments.map(s => `${s.label}, traits alignés sur ${s.from} et ${s.to}`).join('. ')}>
        {v.segments.map((segment, i) => <g key={segment.label}><rect x={44 + segment.from * 40} y={10+i*33} width={(segment.to-segment.from)*40} height="27" rx="3" fill={i === 0 ? paint.blue : paint.green} /><text x={50+segment.from*40} y={29+i*33} fill="white" fontSize="16">{segment.label}</text></g>)}
        <g transform={`translate(0 ${v.segments.length*33+9})`}>
          <rect x="35" width="502" height="54" rx="4" fill="#ffedbd" stroke={paint.ink} />
          {Array.from({length:13},(_,i) => <g key={i}><line x1={44+i*40} y2="20" x2={44+i*40} stroke={paint.ink} /><text x={44+i*40} y="40" textAnchor="middle" fontSize="14">{i}</text></g>)}
          <text x="550" y="40" fontSize="15">cm</text>
        </g>
      </Frame>
    );
    case 'math-thermometer': return (
      <Frame width={160} height={240} label="Thermomètre gradué en degrés Celsius, de zéro à trente">
        <rect x="54" y="16" width="25" height="185" rx="11" fill="#edf2f4" stroke={paint.ink} strokeWidth="2" />
        <rect x="60" y={194-v.degrees*5.6} width="13" height={v.degrees*5.6+18} fill="#b94338" />
        <circle cx="66.5" cy="209" r="16" fill="#b94338" stroke={paint.ink} strokeWidth="2" />
        {Array.from({length:31},(_,i) => <g key={i}><line x1="80" y1={194-i*5.6} x2={i%5 === 0 ? 96 : 87} y2={194-i*5.6} stroke={paint.ink} />{i%5 === 0 && <text x="103" y={194-i*5.6} dy=".33em" fontSize="13">{i}</text>}</g>)}
        <text x="111" y="220" fontSize="13">°C</text>
      </Frame>
    );
    case 'math-calendar': {
      const rows = Array.from({ length: Math.ceil((v.firstWeekday + v.days) / 7) }, (_, i) => i);
      return <table className="math-calendar"><caption>{v.month}</caption><thead><tr>{['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(day => <th key={day}>{day}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row}>{Array.from({length:7}, (_, col) => {
          const day = row * 7 + col - v.firstWeekday + 1;
          return <td key={col}>{day === v.mark ? <strong aria-label={`${day}, date entourée`}>{day}</strong> : day > 0 && day <= v.days ? day : ''}</td>;
        })}</tr>)}</tbody></table>;
    }
  }
}
