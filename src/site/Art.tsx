import type { ReactNode } from 'react'
import type { ArtId } from '../lib/types'

const HEART = 'M0 -8 C -10 -26 -38 -14 -25 8 C -17 21 -4 28 0 36 C 4 28 17 21 25 8 C 38 -14 10 -26 0 -8Z'
const STAR = 'M0 -22 Q 3 -3 22 0 Q 3 3 0 22 Q -3 3 -22 0 Q -3 -3 0 -22Z'

function Heart({ x, y, s = 1, r = 0, c = 'f1' }: { x: number; y: number; s?: number; r?: number; c?: string }) {
  return <path className={c} d={HEART} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
}
function Star({ x, y, s = 1, c = 'f1' }: { x: number; y: number; s?: number; c?: string }) {
  return <path className={c} d={STAR} transform={`translate(${x} ${y}) scale(${s})`} />
}

function Balloon({ x, y, c, tilt = 0 }: { x: number; y: number; c: string; tilt?: number }) {
  return (
    <g transform={`rotate(${tilt} ${x} ${y + 40})`}>
      <path className="s2" d={`M${x} ${y + 52} Q ${x - 10} ${y + 90} ${x + 4} ${y + 130} T ${x} ${y + 200}`} />
      <ellipse className={c} cx={x} cy={y} rx="38" ry="48" />
      <path className={c} d={`M${x - 7} ${y + 46} L ${x + 7} ${y + 46} L ${x} ${y + 56}Z`} />
      <ellipse className="f4 o6" cx={x - 13} cy={y - 16} rx="7" ry="13" transform={`rotate(20 ${x - 13} ${y - 16})`} />
    </g>
  )
}

function Flower({ x, y, s = 1, c = 'f1' }: { x: number; y: number; s?: number; c?: string }) {
  const petals = [0, 72, 144, 216, 288].map((a) => (
    <ellipse key={a} className={c} cx="0" cy="-22" rx="14" ry="22" transform={`rotate(${a})`} />
  ))
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {petals}
      <circle className="f4" r="12" />
      <circle className="f2" r="5" />
    </g>
  )
}

const SCENES: Record<ArtId, () => ReactNode> = {
  sunrise: () => (
    <>
      <circle className="f1" cx="200" cy="170" r="74" />
      <circle className="f4 o4" cx="200" cy="170" r="98" />
      <ellipse className="f4" cx="90" cy="70" rx="42" ry="14" />
      <ellipse className="f4" cx="118" cy="60" rx="26" ry="12" />
      <ellipse className="f4" cx="320" cy="96" rx="36" ry="12" />
      <path className="f3" d="M0 220 Q 80 150 170 214 T 330 190 T 400 210 V300 H0Z" />
      <path className="f2" d="M0 260 Q 100 210 200 258 T 400 244 V300 H0Z" />
    </>
  ),
  balloons: () => (
    <>
      <Balloon x={110} y={90} c="f1" tilt={-8} />
      <Balloon x={200} y={70} c="f3" />
      <Balloon x={290} y={96} c="f2" tilt={9} />
      <path className="s2" d="M0 24 Q 100 70 200 24 T 400 24" />
      {[40, 100, 160, 240, 300, 360].map((x, i) => (
        <path key={x} className={i % 2 ? 'f1' : 'f2'} d={`M${x - 14} ${i % 3 === 0 ? 38 : 54} h28 l-14 30Z`} />
      ))}
    </>
  ),
  bouquet: () => (
    <>
      <path className="s2" d="M200 290 L 140 130 M200 290 L 200 110 M200 290 L 262 134" />
      <path className="f3" d="M160 280 Q 200 240 240 280Z" />
      <Flower x={140} y={110} s={1.1} c="f1" />
      <Flower x={200} y={84} s={1.3} c="f3" />
      <Flower x={264} y={114} s={1.1} c="f2" />
      <rect className="f1" x="168" y="226" width="64" height="64" rx="8" />
      <rect className="f4 o6" x="168" y="244" width="64" height="12" />
    </>
  ),
  cake: () => (
    <>
      <rect className="f2" x="0" y="248" width="400" height="52" />
      <ellipse className="f4 o6" cx="200" cy="252" rx="130" ry="12" />
      <rect className="f4" x="110" y="186" width="180" height="64" rx="8" />
      <rect className="f1" x="140" y="132" width="120" height="58" rx="8" />
      <path className="f3" d="M140 150 q10 18 20 0 q10 22 20 0 q10 16 20 0 q10 20 20 0 q10 18 20 0 q10 14 20 0 V138 H140Z" />
      {[168, 200, 232].map((x) => (
        <g key={x}>
          <rect className="f2" x={x - 4} y="100" width="8" height="34" rx="2" />
          <path className="f1" d={`M${x} 78 q12 14 0 26 q-12 -12 0 -26Z`} />
        </g>
      ))}
      <Star x={60} y={80} s={0.9} c="f1" />
      <Star x={340} y={110} s={0.7} c="f2" />
      <Star x={330} y={50} s={0.5} c="f1" />
    </>
  ),
  hearts: () => (
    <>
      <Heart x={200} y={150} s={3.1} c="f1" />
      <Heart x={92} y={96} s={1.2} r={-14} c="f3" />
      <Heart x={318} y={92} s={1.1} r={12} c="f2" />
      <Heart x={320} y={226} s={0.9} r={-8} c="f3" />
      <Heart x={76} y={230} s={0.8} r={10} c="f1" />
      <ellipse className="f4 o6" cx="156" cy="132" rx="14" ry="24" transform="rotate(34 156 132)" />
    </>
  ),
  confetti: () => (
    <>
      {Array.from({ length: 26 }, (_, i) => {
        const x = (i * 97) % 380 + 14
        const y = (i * 61) % 270 + 12
        const c = ['f1', 'f3', 'f2', 'f4'][i % 4]
        return i % 3 === 0 ? (
          <circle key={i} className={c} cx={x} cy={y} r={7 + (i % 3) * 2} />
        ) : (
          <rect key={i} className={c} x={x} y={y} width={10 + (i % 4) * 3} height={20 - (i % 3) * 3} rx="2" transform={`rotate(${i * 37} ${x} ${y})`} />
        )
      })}
      <Star x={200} y={150} s={2.2} c="f1" />
    </>
  ),
  cap: () => (
    <>
      <path className="f2" d="M110 150 v60 q90 50 180 0 v-60Z" />
      <path className="f1" d="M200 70 L 360 130 L 200 190 L 40 130Z" />
      <path className="f4 o4" d="M200 70 L 360 130 L 200 130Z" />
      <path className="s2" d="M330 142 V 220" />
      <circle className="f3" cx="330" cy="226" r="11" />
      <path className="f3" d="M322 232 l-4 28 h24 l-4 -28Z" />
      <Star x={70} y={60} s={0.9} c="f1" />
      <Star x={350} y={50} s={0.6} c="f2" />
    </>
  ),
  rings: () => (
    <>
      <circle className="ring a" cx="166" cy="180" r="62" />
      <circle className="ring b" cx="234" cy="180" r="62" />
      <path className="f4" d="M200 70 l22 26 l-22 30 l-22 -30Z" />
      <path className="f1" d="M200 70 l22 26 h-44Z" />
      <Star x={74} y={70} s={0.8} c="f1" />
      <Star x={330} y={80} s={0.9} c="f2" />
      <Star x={350} y={240} s={0.6} c="f1" />
    </>
  ),
  envelope: () => (
    <>
      <rect className="f4" x="60" y="86" width="280" height="180" rx="10" />
      <path className="f3" d="M60 96 L 200 190 L 340 96 V 86 a10 10 0 0 0 -10 -10 H 70 a10 10 0 0 0 -10 10Z" />
      <path className="s2" d="M64 262 L 160 170 M336 262 L 240 170" />
      <Heart x={200} y={190} s={0.8} c="f1" />
      <Star x={62} y={50} s={0.7} c="f1" />
      <Star x={346} y={56} s={0.9} c="f2" />
    </>
  ),
  stars: () => (
    <>
      <circle className="f4 o6" cx="300" cy="80" r="40" />
      <circle className="f3" cx="316" cy="70" r="36" />
      <Star x={120} y={120} s={2.4} c="f1" />
      <Star x={210} y={206} s={1.5} c="f2" />
      <Star x={70} y={230} s={1} c="f1" />
      <Star x={310} y={220} s={1.2} c="f1" />
      <Star x={190} y={50} s={0.8} c="f4" />
      <path className="f2" d="M0 276 Q 80 240 160 270 T 320 262 T 400 270 V300 H0Z" />
    </>
  ),
}

export const ART_LABELS: Record<ArtId, string> = {
  sunrise: 'Sunrise over hills',
  balloons: 'Balloons',
  bouquet: 'Bouquet of flowers',
  cake: 'Birthday cake',
  hearts: 'Hearts',
  confetti: 'Confetti',
  cap: 'Graduation cap',
  rings: 'Wedding rings',
  envelope: 'Love letter',
  stars: 'Stars and moon',
}

/** Illustrated placeholder. Colours come from the page theme via CSS classes. */
export function Art({ id, label }: { id: ArtId; label?: string }) {
  return (
    <svg
      className="art"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <rect className="f0" width="400" height="300" />
      {SCENES[id]()}
    </svg>
  )
}
