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
  const majorLines = Array.from({ length: 11 }, (_, i) => i * 10);
  const minorLines = Array.from({ length: 21 }, (_, i) => i * 5);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="ocean" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071527" />
          <stop offset="45%" stopColor="#07111f" />
          <stop offset="100%" stopColor="#030711" />
        </linearGradient>
        <radialGradient id="oceanGlow" cx="48%" cy="42%" r="78%">
          <stop offset="0%" stopColor="#164e63" stopOpacity="0.28" />
          <stop offset="58%" stopColor="#0f172a" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.88" />
        </radialGradient>
        <linearGradient id="landGreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2f5f35" />
          <stop offset="45%" stopColor="#184227" />
          <stop offset="100%" stopColor="#0d2519" />
        </linearGradient>
        <linearGradient id="landDry" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c4a1e" />
          <stop offset="55%" stopColor="#3f2416" />
          <stop offset="100%" stopColor="#1c120d" />
        </linearGradient>
        <linearGradient id="landUrban" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="45%" stopColor="#1f2937" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="iceShelf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id="empireWash" cx="42%" cy="54%" r="52%">
          <stop offset="0%" stopColor="#e01b2c" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#e01b2c" stopOpacity="0" />
        </radialGradient>
        <filter id="softMapGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="100" height="100" fill="url(#ocean)" />
      <rect x="0" y="0" width="100" height="100" fill="url(#oceanGlow)" />

      {/* bathymetry / radar contours */}
      <g fill="none" stroke="#38bdf8" strokeWidth="0.12" opacity="0.18">
        <path d="M-4 30 C10 24 21 27 32 22 S54 14 72 20 S96 21 104 14" />
        <path d="M-6 47 C12 42 26 46 39 40 S61 33 79 40 S95 50 106 45" />
        <path d="M-8 72 C8 66 24 69 39 64 S68 56 84 65 S99 79 108 72" />
        <path d="M12 8 C22 17 24 31 18 43 S14 68 24 91" />
        <path d="M83 4 C74 20 75 36 84 49 S95 74 88 97" />
      </g>

      {/* landmasses */}
      <g stroke="#0f172a" strokeWidth="0.42">
        <path
          d="M4 41 C6 32 14 26 23 29 C31 33 31 48 25 61 C19 74 8 68 5 56 C3 50 2 46 4 41 Z"
          fill="url(#landGreen)"
          opacity="0.92"
        />
        <path
          d="M14 92 C23 84 34 87 42 95 C34 99 22 99 14 92 Z"
          fill="url(#landGreen)"
          opacity="0.76"
        />
        <path
          d="M35 19 C42 7 57 9 63 20 C69 32 58 42 45 39 C35 36 30 28 35 19 Z"
          fill="url(#landDry)"
          opacity="0.86"
        />
        <path
          d="M39 72 C48 59 61 63 68 76 C73 88 59 96 46 91 C39 88 35 81 39 72 Z"
          fill="url(#landDry)"
          opacity="0.86"
        />
        <path
          d="M60 18 C69 8 84 10 91 23 C98 36 87 47 73 43 C62 40 54 29 60 18 Z"
          fill="url(#landGreen)"
          opacity="0.84"
        />
        <path
          d="M70 59 C80 51 92 56 98 68 C91 75 77 73 70 66 C66 63 66 62 70 59 Z"
          fill="#14532d"
          opacity="0.9"
        />
        <path
          d="M50 43 C59 35 71 39 77 50 C71 58 57 58 49 51 C45 48 45 46 50 43 Z"
          fill="url(#landUrban)"
          opacity="0.78"
        />
      </g>

      {/* biome overlays */}
      <g filter="url(#softMapGlow)">
        <path d="M0 34 C8 29 18 30 27 37" fill="none" stroke="#67e8f9" strokeWidth="0.8" opacity="0.24" />
        <path d="M22 57 C33 50 42 52 52 61" fill="none" stroke="#d946ef" strokeWidth="0.9" opacity="0.18" />
        <path d="M38 83 L50 65 L66 88 Z" fill="#7f1d1d" opacity="0.72" />
        <path d="M38 83 L50 65 L66 88 Z" fill="none" stroke="#ef4444" strokeWidth="0.5" opacity="0.9" />
        <path d="M55 8 C64 2 75 5 84 13 C75 18 62 16 55 8 Z" fill="url(#iceShelf)" />
        <path d="M70 58 C81 49 92 55 98 68" fill="none" stroke="#22c55e" strokeWidth="0.65" opacity="0.65" />
      </g>

      {/* urban lights and industrial traces */}
      <g opacity="0.58">
        <g fill="#fde047">
          <rect x="47" y="56" width="0.6" height="0.6" />
          <rect x="50" y="58" width="0.55" height="0.55" />
          <rect x="54" y="55" width="0.65" height="0.65" />
          <rect x="58" y="60" width="0.55" height="0.55" />
          <rect x="64" y="77" width="0.7" height="0.7" />
          <rect x="69" y="80" width="0.7" height="0.7" />
          <rect x="72" y="76" width="0.7" height="0.7" />
        </g>
        <g fill="none" stroke="#f59e0b" strokeWidth="0.22" strokeDasharray="1.2 1.8">
          <path d="M20 56 C31 47 36 40 43 30" />
          <path d="M28 82 C35 70 39 55 44 42" />
          <path d="M58 34 C70 40 79 45 89 53" />
        </g>
      </g>

      <circle cx="42" cy="54" r="41" fill="url(#empireWash)" />

      {/* hologrid */}
      <g stroke="#e01b2c" opacity="0.16">
        {minorLines.map((v) => (
          <line key={`mv${v}`} x1={v} y1="0" x2={v} y2="100" strokeWidth="0.08" />
        ))}
        {minorLines.map((v) => (
          <line key={`mh${v}`} x1="0" y1={v} x2="100" y2={v} strokeWidth="0.08" />
        ))}
      </g>
      <g stroke="#e01b2c" opacity="0.32">
        {majorLines.map((v) => (
          <line key={`v${v}`} x1={v} y1="0" x2={v} y2="100" strokeWidth="0.14" />
        ))}
        {majorLines.map((v) => (
          <line key={`h${v}`} x1="0" y1={v} x2="100" y2={v} strokeWidth="0.14" />
        ))}
      </g>
      <rect x="1" y="1" width="98" height="98" fill="none" stroke="#7f1d1d" strokeWidth="0.3" opacity="0.6" />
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
