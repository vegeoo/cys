// 사양 옆의 조명 도면: 실제 조명의 정면 구조와 부품 이름
const CALLOUTS = [
  { y: 22, label: "알루미늄 프레임", x: 150 },
  { y: 120, label: "젖빛 아크릴 패널 × 4", x: 188 },
  { y: 175, label: "그린 아크릴 + LED 36개", x: 130 },
  { y: 330, label: "서보모터 × 4, 아두이노", x: 160 },
  { y: 360, label: "습도 센서", x: 220 },
]

export default function LampDrawing() {
  return (
    <svg className="drawing" viewBox="0 0 460 400" role="img" aria-label="볕 조명의 구조 도면">
      <g className="drawing-lines">
        <rect x="40" y="16" width="190" height="6" />
        <rect x="58" y="22" width="14" height="22" />
        <rect x="198" y="22" width="14" height="22" />
        <rect x="52" y="40" width="166" height="232" />
        <rect x="46" y="44" width="8" height="226" />
        <rect x="216" y="44" width="8" height="226" />
        <rect x="126" y="140" width="18" height="40" />
        <circle cx="135" cy="148" r="3" />
        <circle cx="135" cy="172" r="3" />
        <rect x="126" y="272" width="18" height="42" />
        <rect x="20" y="314" width="230" height="58" />
        <circle cx="236" cy="360" r="6" />
      </g>
      <ellipse className="drawing-glow" cx="135" cy="160" rx="56" ry="82" />
      <g className="drawing-callouts">
        {CALLOUTS.map((c) => (
          <g key={c.label}>
            <circle cx={c.x} cy={c.y} r="3" />
            <line x1={c.x} y1={c.y} x2="290" y2={c.y} />
            <text x="298" y={c.y + 4}>
              {c.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  )
}
