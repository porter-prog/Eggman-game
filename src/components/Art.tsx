export function DeathEggArt({
  size = 220,
  className,
  glow = true,
}: {
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size * 1.18}
      viewBox="0 0 120 142"
      className={className}
      style={glow ? { filter: "drop-shadow(0 0 22px rgba(224,27,44,0.45))" } : undefined}
    >
      <defs>
        <radialGradient id="deBody" cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#8f98a8" />
          <stop offset="55%" stopColor="#5b6472" />
          <stop offset="100%" stopColor="#242933" />
        </radialGradient>
        <linearGradient id="deBand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2a2f3a" />
          <stop offset="50%" stopColor="#6b7280" />
          <stop offset="100%" stopColor="#2a2f3a" />
        </linearGradient>
      </defs>
      {/* antenna */}
      <line x1="60" y1="16" x2="60" y2="4" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="60" cy="3" r="3.5" fill="#e01b2c" />
      {/* hull */}
      <path
        d="M60 14 C92 14 112 44 112 78 C112 116 88 138 60 138 C32 138 8 116 8 78 C8 44 28 14 60 14 Z"
        fill="url(#deBody)"
        stroke="#0f1218"
        strokeWidth="2"
      />
      {/* moustache-like command deck */}
      <path d="M14 84 Q60 62 106 84 Q86 100 60 92 Q34 100 14 84 Z" fill="#1b2029" />
      <path
        d="M14 84 Q60 62 106 84 Q86 100 60 92 Q34 100 14 84 Z"
        fill="none"
        stroke="#4b5563"
        strokeWidth="1.5"
      />
      {/* eyes */}
      <rect x="34" y="44" width="52" height="14" rx="6" fill="#0b0f16" />
      <rect x="38" y="47" width="18" height="8" rx="4" fill="#38bdf8" />
      <rect x="64" y="47" width="18" height="8" rx="4" fill="#38bdf8" />
      {/* mouth = chaos cannon */}
      <rect x="42" y="106" width="36" height="12" rx="3" fill="#0b0f16" />
      <rect x="45" y="109" width="30" height="6" rx="3" fill="#e01b2c" />
      {/* band details */}
      <path d="M8 78 Q60 96 112 78" stroke="url(#deBand)" strokeWidth="4" fill="none" />
      <circle cx="24" cy="60" r="3" fill="#64748b" />
      <circle cx="96" cy="60" r="3" fill="#64748b" />
      <circle cx="30" cy="118" r="3" fill="#64748b" />
      <circle cx="90" cy="118" r="3" fill="#64748b" />
    </svg>
  );
}

export function MapBackdrop() {
  return (
    <svg
      viewBox="0 0 100 62"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1a2b" />
          <stop offset="100%" stopColor="#071018" />
        </linearGradient>
        <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d3b2a" />
          <stop offset="100%" stopColor="#12251c" />
        </linearGradient>
        <radialGradient id="glowRed" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e01b2c" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#e01b2c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="100" height="62" fill="url(#ocean)" />
      {/* continents */}
      <path
        d="M6 30 Q14 22 24 26 Q30 34 26 46 Q18 56 10 48 Q4 40 6 30 Z"
        fill="url(#land)"
        opacity="0.85"
      />
      <path
        d="M18 60 Q26 54 34 58 Q42 62 36 62 Z"
        fill="url(#land)"
        opacity="0.8"
      />
      <path
        d="M40 12 Q50 6 60 12 Q66 20 58 28 Q46 32 40 24 Q36 18 40 12 Z"
        fill="url(#land)"
        opacity="0.8"
      />
      <path
        d="M42 46 Q52 40 62 48 Q70 56 60 60 Q46 60 42 54 Z"
        fill="url(#land)"
        opacity="0.85"
      />
      <path
        d="M62 8 Q74 4 84 10 Q92 18 84 26 Q72 30 64 22 Q58 14 62 8 Z"
        fill="url(#land)"
        opacity="0.75"
      />
      {/* icy cap */}
      <path d="M56 4 Q66 2 76 6 Q70 10 58 8 Z" fill="#bae6fd" opacity="0.45" />
      {/* volcano */}
      <path d="M50 56 L58 46 L66 56 Z" fill="#7f1d1d" opacity="0.85" />
      <path d="M50 56 L58 46 L66 56 Z" fill="none" stroke="#ef4444" strokeWidth="0.4" />
      {/* floating island */}
      <path
        d="M78 22 Q88 18 94 26 Q88 34 80 30 Q76 26 78 22 Z"
        fill="#14532d"
        opacity="0.9"
      />
      <path d="M78 22 Q88 18 94 26" fill="none" stroke="#22c55e" strokeWidth="0.4" />
      {/* city lights */}
      <g fill="#fde047" opacity="0.5">
        <rect x="64" y="52" width="0.7" height="0.7" />
        <rect x="66" y="54" width="0.7" height="0.7" />
        <rect x="69" y="51" width="0.7" height="0.7" />
        <rect x="71" y="55" width="0.7" height="0.7" />
      </g>
      {/* empire glow over controlled area */}
      <circle cx="50" cy="31" r="30" fill="url(#glowRed)" />
      {/* grid */}
      <g stroke="#e01b2c" strokeWidth="0.12" opacity="0.22">
        {Array.from({ length: 21 }, (_, i) => (
          <line key={`v${i}`} x1={i * 5} y1="0" x2={i * 5} y2="62" />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 5} x2="100" y2={i * 5} />
        ))}
      </g>
    </svg>
  );
}

export function Starfield() {
  const stars = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 37.7) % 100,
    y: (i * 53.3) % 100,
    r: (i % 5) * 0.25 + 0.3,
    o: 0.2 + ((i * 13) % 7) / 10,
  }));
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}
    </svg>
  );
}
