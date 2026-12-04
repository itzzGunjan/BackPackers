// Hand-drawn SVG landscapes, one per kind of place. No image files to download or break.
import { useId } from 'react'
import type { Destination } from '../data/destinations'

type Kind = Destination['kind']

const SKY: Record<Kind, [string, string, string]> = {
  mountains: ['#2b2350', '#c2577a', '#ffb27a'],
  beach: ['#4cc3d9', '#ffb38a', '#ffe0a8'],
  desert: ['#7a3b52', '#f0844c', '#ffd08a'],
  city: ['#4a2a5e', '#e0697a', '#ffc58a'],
  hills: ['#7fc8d6', '#cfe7c8', '#fbe7b5'],
}

export default function Scene({ kind, className = '', align = 'xMidYMax' }: { kind: Kind; className?: string; align?: 'xMidYMax' | 'xMaxYMax' }) {
  const id = useId().replace(/:/g, '')
  const [top, mid, low] = SKY[kind]
  return (
    <svg className={`scene ${className}`} viewBox="0 0 400 200" preserveAspectRatio={`${align} slice`} aria-hidden="true">
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset=".6" stopColor={mid} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <linearGradient id={`sea${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2aa6a1" />
          <stop offset="1" stopColor="#13625f" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#sky${id})`} />
      {kind === 'mountains' && <Mountains />}
      {kind === 'beach' && <Beach sea={`url(#sea${id})`} />}
      {kind === 'desert' && <Desert />}
      {kind === 'city' && <City />}
      {kind === 'hills' && <Hills />}
    </svg>
  )
}

const Stars = () => (
  <g fill="#fff">
    {[[40, 20], [90, 38], [150, 15], [210, 32], [260, 12], [330, 28], [370, 45], [120, 55]].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={x % 3 ? 0.9 : 1.4} opacity=".8" />
    ))}
  </g>
)

const Mountains = () => (
  <g>
    <Stars />
    <circle cx="300" cy="92" r="24" fill="#ffe2b8" opacity=".95" />
    <path d="M0 140 L45 98 L80 122 L135 62 L185 112 L235 74 L285 118 L335 84 L400 126 V200 H0Z" fill="#a8679a" opacity=".75" />
    <path d="M0 158 L70 96 L118 140 L180 82 L232 136 L300 92 L362 142 L400 122 V200 H0Z" fill="#5d3f72" />
    <path d="M180 82 L166 96 L176 93 L183 100 L190 93 L196 97Z M70 96 L58 107 L67 104 L73 110 L80 105Z M300 92 L287 104 L296 101 L303 108 L310 101 L315 104Z" fill="#fff4ec" />
    <path d="M0 176 Q60 150 125 170 T250 164 T400 158 V200 H0Z" fill="#233b38" />
    <g fill="#16292a">
      {[20, 38, 330, 350, 368, 386].map((x, i) => (
        <path key={x} d={`M${x} ${172 - (i % 2) * 6} l8 18 h-16Z`} />
      ))}
    </g>
  </g>
)

const Beach = ({ sea }: { sea: string }) => (
  <g>
    <circle cx="200" cy="128" r="38" fill="#fff3c4" />
    <rect y="128" width="400" height="50" fill={sea} />
    <g stroke="#bff0e8" strokeWidth="2" strokeLinecap="round" opacity=".7">
      <path d="M40 142 h30 M120 150 h40 M240 140 h35 M300 156 h45 M180 162 h30" />
    </g>
    <path d="M0 172 Q100 156 200 168 T400 164 V200 H0Z" fill="#f3d39c" />
    <path d="M318 182 Q322 140 300 104" stroke="#6b4a2e" strokeWidth="5" fill="none" strokeLinecap="round" />
    <g fill="#1f6b4a">
      <path d="M300 104 Q275 96 258 110 Q280 100 300 106Z" />
      <path d="M300 104 Q322 90 344 100 Q322 98 301 107Z" />
      <path d="M300 104 Q288 80 266 78 Q290 88 299 107Z" />
      <path d="M300 104 Q318 112 330 132 Q314 114 299 107Z" />
      <path d="M300 104 Q308 80 326 72 Q310 88 301 106Z" />
    </g>
  </g>
)

const Desert = () => (
  <g>
    <circle cx="110" cy="92" r="30" fill="#fff0c8" />
    <path transform="translate(0 16)" d="M250 136 h70 v-16 h8 v-10 h10 v10 h8 v16 h24 v-28 l6 -8 l6 8 v28 h18 v20 H250Z" fill="#9a4a36" opacity=".8" />
    <path d="M0 150 Q90 118 190 148 T400 140 V200 H0Z" fill="#e8a25e" />
    <path d="M0 172 Q120 142 230 170 T400 166 V200 H0Z" fill="#cf7a3e" />
    <path d="M0 190 Q140 168 260 188 T400 184 V200 H0Z" fill="#a95a2b" />
    <path d="M70 160 q4 -12 10 -6 q4 -10 12 -2 l6 0 q2 8 -4 10 l0 10 h-3 l0 -8 h-14 l0 8 h-3 l0 -10 q-6 -2 -4 -2Z" fill="#5a2c1a" />
  </g>
)

const City = () => (
  <g>
    <circle cx="200" cy="104" r="34" fill="#ffe7bd" opacity=".95" />
    <path d="M0 200 V156 H22 V140 H34 V156 H52 V132 Q68 112 84 132 V156 H102 V146 H122 V118 L132 102 L142 118 V156 H168 V140 Q190 112 212 140 V156 H238 V130 H252 V156 H276 V122 Q296 100 316 122 V156 H340 V142 H360 V156 H400 V200Z" fill="#7b3b5f" opacity=".75" />
    <path d="M0 200 V170 H40 V160 H60 V170 H90 V150 Q110 132 130 150 V170 H170 V156 H182 V146 H192 V156 H204 V170 H260 V150 Q280 132 300 150 V170 H330 V160 H350 V170 H400 V200Z" fill="#3f1f3f" />
    <g fill="#ffd27a" opacity=".85">
      {[48, 112, 186, 284, 340].map((x) => <rect key={x} x={x} y="178" width="5" height="7" rx="1" />)}
    </g>
  </g>
)

const Hills = () => (
  <g>
    <g fill="#fff" opacity=".9">
      <ellipse cx="80" cy="50" rx="30" ry="10" />
      <ellipse cx="100" cy="44" rx="20" ry="10" />
      <ellipse cx="290" cy="36" rx="26" ry="8" />
    </g>
    <circle cx="330" cy="70" r="20" fill="#fff3c4" />
    <path d="M0 130 Q80 92 170 124 T340 110 T400 118 V200 H0Z" fill="#9cc58a" />
    <path d="M0 158 Q100 118 210 150 T400 140 V200 H0Z" fill="#5f9e6e" />
    <g stroke="#4d8a5b" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".8">
      <path d="M30 168 Q120 140 220 166 M20 182 Q130 154 240 180 M250 160 Q320 140 390 152 M260 176 Q330 156 400 168" />
    </g>
    <path d="M0 186 Q120 168 230 186 T400 180 V200 H0Z" fill="#2f6b4f" />
  </g>
)
