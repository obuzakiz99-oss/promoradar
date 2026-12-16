/**
 * 17.12 hero illustration (owner's mockup: a gift box with a lime ribbon, coins and an orbit). Inline SVG, a few KB,
 * no image request, no layout shift (fixed aspect ratio). Decorative: aria-hidden.
 */
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 400" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ha-glow" cx="50%" cy="55%" r="50%">
          <stop offset="0" stopColor="#c8ff3d" stopOpacity="0.28" />
          <stop offset="1" stopColor="#c8ff3d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ha-box" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a3540" />
          <stop offset="1" stopColor="#141b22" />
        </linearGradient>
        <linearGradient id="ha-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1b232b" />
          <stop offset="1" stopColor="#0f151b" />
        </linearGradient>
        <linearGradient id="ha-lid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a4753" />
          <stop offset="1" stopColor="#222c35" />
        </linearGradient>
        <linearGradient id="ha-rib" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9ff6e" />
          <stop offset="1" stopColor="#9be22a" />
        </linearGradient>
      </defs>

      <ellipse cx="250" cy="220" rx="230" ry="180" fill="url(#ha-glow)" />
      {/* orbit behind */}
      <ellipse cx="250" cy="230" rx="215" ry="70" fill="none" stroke="#c8ff3d" strokeOpacity="0.35" strokeWidth="2" transform="rotate(-14 250 230)" />

      {/* box body: front + side */}
      <path d="M150 200 L280 225 L280 355 L150 330 Z" fill="url(#ha-box)" />
      <path d="M280 225 L370 195 L370 320 L280 355 Z" fill="url(#ha-side)" />
      {/* lid */}
      <path d="M135 180 L285 208 L385 175 L240 152 Z" fill="url(#ha-lid)" />
      <path d="M135 180 L285 208 L285 232 L135 204 Z" fill="#2c3843" />
      <path d="M285 208 L385 175 L385 199 L285 232 Z" fill="#1a222a" />
      {/* ribbon */}
      <path d="M205 191 L232 196 L232 344 L205 339 Z" fill="url(#ha-rib)" />
      <path d="M318 214 L342 206 L342 330 L318 338 Z" fill="#8fd12a" />
      <path d="M190 165 L215 161 L345 186 L320 191 Z" fill="#d9ff6e" />
      <path d="M205 191 L232 196 L232 220 L205 215 Z" fill="#b8f34a" />
      {/* bow */}
      <path d="M262 172 C 225 120, 175 128, 200 160 C 212 175, 240 176, 262 172 Z" fill="url(#ha-rib)" />
      <path d="M262 172 C 290 118, 345 126, 322 160 C 310 176, 282 177, 262 172 Z" fill="url(#ha-rib)" />
      <ellipse cx="262" cy="170" rx="14" ry="10" fill="#b8f34a" />

      {/* orbit in front (lower half) */}
      <path d="M38 282 A 215 70 -14 0 0 468 178" fill="none" stroke="#c8ff3d" strokeOpacity="0.8" strokeWidth="2.5" />

      {/* coins */}
      <g transform="translate(92 92)">
        <circle r="38" fill="#f7931a" />
        <circle r="31" fill="none" stroke="#ffb54d" strokeWidth="3" />
        <text x="0" y="13" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">₿</text>
      </g>
      <g transform="translate(66 236)">
        <circle r="32" fill="#627eea" />
        <path d="M0 -20 L13 1 L0 8 L-13 1 Z" fill="#fff" fillOpacity="0.95" />
        <path d="M0 11 L13 4 L0 22 L-13 4 Z" fill="#fff" fillOpacity="0.75" />
      </g>
      <g transform="translate(420 300)">
        <circle r="36" fill="#26a17b" />
        <circle r="29" fill="none" stroke="#5fd3a8" strokeWidth="3" />
        <path d="M-15 -14 H15 V-6 H5 V16 H-5 V-6 H-15 Z" fill="#fff" />
      </g>
      {/* sparkles */}
      <circle cx="400" cy="70" r="3" fill="#c8ff3d" />
      <circle cx="430" cy="120" r="2" fill="#c8ff3d" fillOpacity="0.7" />
      <circle cx="170" cy="60" r="2" fill="#c8ff3d" fillOpacity="0.6" />
    </svg>
  );
}
