// 화면 뒤의 공기: 조명 빛의 번짐, 볕에 비친 잎 그림자, 젖빛 질감
const LEAVES = Array.from({ length: 26 }, (_, i) => {
  // 고정된 난수 (렌더마다 같은 모양)
  const r = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453
    return x - Math.floor(x)
  }
  return {
    cx: 40 + r(1) * 920,
    cy: 30 + r(2) * 640,
    rx: 26 + r(3) * 46,
    ry: 9 + r(4) * 14,
    rot: r(5) * 180,
  }
})

export default function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atmosphere-glow" />
      <svg className="atmosphere-leaves" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
        <g fill="currentColor">
          {LEAVES.map((leaf, i) => (
            <ellipse
              key={i}
              cx={leaf.cx}
              cy={leaf.cy}
              rx={leaf.rx}
              ry={leaf.ry}
              transform={`rotate(${leaf.rot} ${leaf.cx} ${leaf.cy})`}
            />
          ))}
          <path d="M-40 120 C 200 160, 420 260, 700 300" stroke="currentColor" strokeWidth="6" fill="none" />
          <path d="M1040 520 C 820 480, 640 420, 420 300" stroke="currentColor" strokeWidth="5" fill="none" />
        </g>
      </svg>
      <svg className="atmosphere-grain" width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </div>
  )
}
