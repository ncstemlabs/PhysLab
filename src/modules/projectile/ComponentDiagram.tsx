/**
 * Diagram of a projectile path with the velocity split into its horizontal
 * and vertical components at the launch point, the highest point and a point
 * on the way down.
 */
export function ComponentDiagram() {
  return (
    <svg
      className="pd-svg"
      viewBox="0 0 660 300"
      role="img"
      aria-label="Diagram of a parabolic projectile path. At launch the velocity v0 splits into a horizontal component vx and a vertical component vy. At the highest point vy is zero, so only vx remains. On the way down vx is unchanged and vy points downward."
    >
      {/* Faint reference grid */}
      <g stroke="rgba(148, 180, 214, 0.07)" strokeWidth="1">
        {[120, 180, 240].map((y) => (
          <line key={y} x1="46" y1={y} x2="614" y2={y} />
        ))}
        {[150, 240, 332, 420, 510].map((x) => (
          <line key={x} x1={x} y1="30" x2={x} y2="266" />
        ))}
      </g>

      {/* Axes and ground */}
      <g stroke="#3b536e" strokeWidth="1.3" fill="none" strokeLinecap="round">
        <line x1="46" y1="266" x2="46" y2="28" />
        <path d="M41 36 L46 28 L51 36" />
        <line x1="34" y1="244" x2="618" y2="244" />
        <path d="M610 239 L618 244 L610 249" />
      </g>
      <g stroke="rgba(80, 108, 136, 0.45)" strokeWidth="1">
        {Array.from({ length: 20 }, (_, i) => 40 + i * 29).map((x) => (
          <line key={x} x1={x} y1="251" x2={x + 7} y2="245" />
        ))}
      </g>

      {/* Ideal trajectory */}
      <path
        d="M84 244 Q 332 -96 580 244"
        fill="none"
        stroke="#b58cff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.95"
      />

      {/* Guides from the apex */}
      <g stroke="rgba(148, 180, 214, 0.22)" strokeWidth="1" strokeDasharray="2 5">
        <line x1="46" y1="74" x2="332" y2="74" />
        <line x1="332" y1="74" x2="332" y2="244" />
      </g>

      {/* Launch point: vx, vy and the resultant velocity */}
      <g fill="none" strokeLinecap="round">
        <path d="M150 244 L150 170 L84 170" stroke="rgba(148, 180, 214, 0.38)" strokeWidth="1" strokeDasharray="3 4" />
        <path d="M84 244 L150 244" stroke="#3fe0cf" strokeWidth="2.4" />
        <path d="M143 239.5 L151 244 L143 248.5" stroke="#3fe0cf" strokeWidth="2" />
        <path d="M84 244 L84 170" stroke="#f2b45f" strokeWidth="2.4" />
        <path d="M79.5 177 L84 169 L88.5 177" stroke="#f2b45f" strokeWidth="2" />
        <path d="M84 244 L150 170" stroke="#eef5ff" strokeWidth="2.2" />
        <path d="M150 170 L143.2 174.4 L147.4 178.4 Z" fill="#eef5ff" stroke="none" />
        <path d="M112 244 A28 28 0 0 0 102.6 223.1" stroke="#f2b45f" strokeWidth="1.4" />
      </g>
      <circle cx="84" cy="244" r="5" fill="#b58cff" stroke="#070c13" strokeWidth="1.6" />

      <text className="pd-text pd-text--teal" x="157" y="240">
        vx
      </text>
      <text className="pd-text pd-text--amber" x="74" y="208" textAnchor="end">
        vy
      </text>
      <text className="pd-text pd-text--bright" x="144" y="188">
        v₀
      </text>
      <text className="pd-text pd-text--amber" x="110" y="230">
        θ
      </text>

      {/* Apex: only horizontal velocity remains */}
      <g fill="none" strokeLinecap="round">
        <path d="M332 74 L398 74" stroke="#3fe0cf" strokeWidth="2.4" />
        <path d="M391 69.5 L399 74 L391 78.5" stroke="#3fe0cf" strokeWidth="2" />
      </g>
      <circle cx="332" cy="74" r="4.5" fill="#b58cff" stroke="#070c13" strokeWidth="1.6" />
      <text className="pd-text pd-text--teal" x="405" y="78">
        vx
      </text>
      <text className="pd-text" x="332" y="56" textAnchor="middle">
        highest point · vy = 0
      </text>

      {/* Descending point: vx right, vy down, resultant down-right */}
      <g fill="none" strokeLinecap="round">
        <path d="M519 127 L519 181 L471 181" stroke="rgba(148, 180, 214, 0.38)" strokeWidth="1" strokeDasharray="3 4" />
        <path d="M471 127 L519 127" stroke="#3fe0cf" strokeWidth="2.4" />
        <path d="M512 122.5 L520 127 L512 131.5" stroke="#3fe0cf" strokeWidth="2" />
        <path d="M471 127 L471 181" stroke="#f2b45f" strokeWidth="2.4" />
        <path d="M466.5 174 L471 182 L475.5 174" stroke="#f2b45f" strokeWidth="2" />
        <path d="M471 127 L519 181" stroke="#eef5ff" strokeWidth="2.2" />
        <path d="M519 181 L511.4 178.7 L515.1 174.1 Z" fill="#eef5ff" stroke="none" />
      </g>
      <circle cx="471" cy="127" r="4.5" fill="#b58cff" stroke="#070c13" strokeWidth="1.6" />
      <circle cx="580" cy="244" r="4.5" fill="none" stroke="#b58cff" strokeWidth="1.8" />

      <text className="pd-text pd-text--teal" x="525" y="131">
        vx
      </text>
      <text className="pd-text pd-text--amber" x="479" y="159">
        vy
      </text>
      <text className="pd-text pd-text--bright" x="523" y="193">
        v
      </text>

      {/* Axis labels */}
      <text className="pd-text" x="34" y="36" textAnchor="end">
        y
      </text>
      <text className="pd-text" x="612" y="236" textAnchor="end">
        x
      </text>
    </svg>
  );
}
