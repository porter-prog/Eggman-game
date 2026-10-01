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
  const pineMarks = [
    [7, 47], [10, 43], [13, 48], [16, 44], [20, 51], [24, 47], [9, 58], [14, 62], [21, 59],
    [33, 31], [37, 25], [42, 28], [47, 24], [52, 31], [60, 32], [66, 28], [73, 31], [81, 36],
    [68, 45], [78, 47], [88, 48], [76, 62], [84, 66], [90, 73],
  ];
  const cityBlocks = [
    [19, 55], [22, 57], [24, 55], [29, 59], [34, 56], [38, 60], [42, 62], [46, 57],
    [50, 60], [54, 57], [58, 61], [63, 57], [68, 60], [72, 62], [75, 70], [80, 72],
    [84, 73], [87, 77], [91, 82], [31, 50], [36, 48], [41, 49],
  ];
  const islands = [
    [3, 66, 1.9], [6, 70, 1.2], [11, 76, 1.6], [29, 86, 1.8], [33, 90, 1.1],
    [72, 77, 1.4], [76, 82, 1.2], [83, 88, 2.1], [91, 90, 1.5], [96, 84, 1.1],
  ];

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="atlasSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#091a2b" />
          <stop offset="48%" stopColor="#07111f" />
          <stop offset="100%" stopColor="#020712" />
        </linearGradient>
        <radialGradient id="atlasSeaGlow" cx="50%" cy="45%" r="85%">
          <stop offset="0%" stopColor="#155e75" stopOpacity="0.18" />
          <stop offset="62%" stopColor="#0f172a" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0.96" />
        </radialGradient>
        <linearGradient id="atlasLowland" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#496f34" />
          <stop offset="38%" stopColor="#2e5a30" />
          <stop offset="70%" stopColor="#23422a" />
          <stop offset="100%" stopColor="#14291d" />
        </linearGradient>
        <linearGradient id="atlasHighland" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#80653b" />
          <stop offset="40%" stopColor="#5f4f31" />
          <stop offset="100%" stopColor="#26331f" />
        </linearGradient>
        <linearGradient id="atlasUrban" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#52606f" />
          <stop offset="52%" stopColor="#2a3340" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="atlasDesert" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a16207" stopOpacity="0.92" />
          <stop offset="62%" stopColor="#7c2d12" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#431407" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="atlasSnow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#164e63" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="atlasLava" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.54" />
          <stop offset="55%" stopColor="#7f1d1d" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#1f2937" stopOpacity="0.18" />
        </linearGradient>
        <filter id="atlasCoastGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.55" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="atlasTexture" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="3" seed="12" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 .55  0 0 0 0 .65  0 0 0 0 .58  0 0 0 .045 0" result="tint" />
          <feBlend in="SourceGraphic" in2="tint" mode="soft-light" />
        </filter>
        <clipPath id="westAtlasClip">
          <path d="M1 53 L3 46 L7 40 L12 36 L18 34 L24 35 L30 38 L34 44 L33 50 L29 55 L27 61 L24 66 L26 72 L31 78 L32 85 L28 91 L20 96 L12 93 L7 86 L3 76 L1 65 Z" />
        </clipPath>
        <clipPath id="centralAtlasClip">
          <path d="M27 32 L31 23 L38 16 L47 12 L56 14 L64 19 L69 27 L68 36 L62 43 L67 49 L72 58 L72 69 L67 79 L58 87 L47 89 L38 84 L31 76 L29 66 L32 57 L25 49 L23 41 Z" />
        </clipPath>
        <clipPath id="eastAtlasClip">
          <path d="M58 31 L63 22 L72 15 L83 15 L92 20 L99 30 L98 39 L92 46 L81 48 L77 54 L82 61 L92 66 L98 76 L96 87 L88 95 L77 97 L67 92 L62 82 L63 72 L56 64 L53 54 L56 44 Z" />
        </clipPath>
      </defs>

      <rect x="0" y="0" width="100" height="100" fill="url(#atlasSea)" />
      <rect x="0" y="0" width="100" height="100" fill="url(#atlasSeaGlow)" />

      {/* Sea depth and currents */}
      <g data-atlas-guides="true" fill="none" stroke="#38bdf8" strokeLinecap="round">
        <g strokeWidth="0.13" opacity="0.18">
          <path d="M-5 24 C11 18 24 22 36 16 S58 8 77 16 S99 22 108 14" />
          <path d="M-7 39 C8 34 25 38 38 31 S61 27 80 35 S99 48 107 42" />
          <path d="M-8 58 C10 51 29 56 44 48 S69 45 88 58 S102 68 110 61" />
          <path d="M-10 78 C7 70 24 75 41 69 S70 60 88 74 S103 91 111 82" />
          <path d="M12 5 C21 18 22 34 15 49 S13 75 25 96" />
          <path d="M85 2 C76 20 78 38 88 52 S99 78 90 99" />
        </g>
        <g strokeWidth="0.44" opacity="0.16">
          <path d="M-3 57 C8 50 18 50 29 54" />
          <path d="M68 59 C78 52 90 56 101 69" />
        </g>
      </g>

      {/* Fine ocean texture */}
      <g fill="none" stroke="#1e7490" strokeWidth="0.08" opacity="0.12">
        <path d="M4 12 C18 10 30 13 43 11" />
        <path d="M61 6 C73 9 83 8 96 6" />
        <path d="M3 31 C13 29 25 31 36 29" />
        <path d="M76 11 C82 18 86 25 87 33" />
        <path d="M4 94 C15 91 25 92 34 96" />
        <path d="M61 96 C74 92 87 94 99 90" />
      </g>

      {/* Continental shelf glow follows irregular coastlines */}
      <g fill="none" stroke="#38bdf8" strokeWidth="0.72" opacity="0.3" filter="url(#atlasCoastGlow)">
        <path d="M1 53 L3 46 L7 40 L12 36 L18 34 L24 35 L30 38 L34 44 L33 50 L29 55 L27 61 L24 66 L26 72 L31 78 L32 85 L28 91 L20 96 L12 93 L7 86 L3 76 L1 65 Z" />
        <path d="M27 32 L31 23 L38 16 L47 12 L56 14 L64 19 L69 27 L68 36 L62 43 L67 49 L72 58 L72 69 L67 79 L58 87 L47 89 L38 84 L31 76 L29 66 L32 57 L25 49 L23 41 Z" />
        <path d="M58 31 L63 22 L72 15 L83 15 L92 20 L99 30 L98 39 L92 46 L81 48 L77 54 L82 61 L92 66 L98 76 L96 87 L88 95 L77 97 L67 92 L62 82 L63 72 L56 64 L53 54 L56 44 Z" />
      </g>

      {/* Land bodies: intentionally angular coastlines, not blobs */}
      <g stroke="#020617" strokeWidth="0.42" filter="url(#atlasTexture)">
        <path d="M1 53 L3 46 L7 40 L12 36 L18 34 L24 35 L30 38 L34 44 L33 50 L29 55 L27 61 L24 66 L26 72 L31 78 L32 85 L28 91 L20 96 L12 93 L7 86 L3 76 L1 65 Z" fill="url(#atlasLowland)" />
        <path d="M27 32 L31 23 L38 16 L47 12 L56 14 L64 19 L69 27 L68 36 L62 43 L67 49 L72 58 L72 69 L67 79 L58 87 L47 89 L38 84 L31 76 L29 66 L32 57 L25 49 L23 41 Z" fill="url(#atlasHighland)" />
        <path d="M58 31 L63 22 L72 15 L83 15 L92 20 L99 30 L98 39 L92 46 L81 48 L77 54 L82 61 L92 66 L98 76 L96 87 L88 95 L77 97 L67 92 L62 82 L63 72 L56 64 L53 54 L56 44 Z" fill="url(#atlasLowland)" />
        <path d="M16 94 L22 89 L31 89 L40 96 L31 99 L20 99 Z" fill="#1d4b2b" opacity="0.82" />
        <path d="M77 58 L84 54 L92 57 L99 65 L94 71 L84 70 L77 64 Z" fill="#165c34" opacity="0.9" />
        {islands.map(([x, y, r], i) => (
          <path key={`island-${i}`} d={`M${x - r} ${y} L${x - r * 0.3} ${y - r * 0.8} L${x + r * 0.8} ${y - r * 0.4} L${x + r} ${y + r * 0.45} L${x - r * 0.2} ${y + r} Z`} fill="#1f4d2b" opacity="0.78" />
        ))}
      </g>

      {/* Thin lit coast rim for readable shoreline */}
      <g fill="none" stroke="#93c5fd" strokeWidth="0.18" opacity="0.34" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 53 L3 46 L7 40 L12 36 L18 34 L24 35 L30 38 L34 44 L33 50 L29 55 L27 61 L24 66 L26 72 L31 78 L32 85 L28 91 L20 96 L12 93 L7 86 L3 76 L1 65 Z" />
        <path d="M27 32 L31 23 L38 16 L47 12 L56 14 L64 19 L69 27 L68 36 L62 43 L67 49 L72 58 L72 69 L67 79 L58 87 L47 89 L38 84 L31 76 L29 66 L32 57 L25 49 L23 41 Z" />
        <path d="M58 31 L63 22 L72 15 L83 15 L92 20 L99 30 L98 39 L92 46 L81 48 L77 54 L82 61 L92 66 L98 76 L96 87 L88 95 L77 97 L67 92 L62 82 L63 72 L56 64 L53 54 L56 44 Z" />
      </g>

      {/* Biome regions clipped inside atlas land */}
      <g clipPath="url(#westAtlasClip)">
        <path d="M1 43 L12 39 L25 41 L34 48 L32 55 L20 54 L10 60 L0 60 Z" fill="#0e7490" opacity="0.18" />
        <path d="M5 61 L14 57 L23 60 L30 69 L24 75 L13 73 L5 69 Z" fill="#84cc16" opacity="0.18" />
        <path d="M18 49 L28 48 L35 55 L30 63 L21 62 L16 55 Z" fill="#7f1d1d" opacity="0.14" />
      </g>
      <g clipPath="url(#centralAtlasClip)">
        <path d="M30 21 L38 15 L50 12 L61 17 L67 27 L60 32 L47 29 L35 31 Z" fill="url(#atlasSnow)" opacity="0.82" />
        <path d="M32 43 L45 39 L61 41 L72 53 L70 66 L56 62 L44 64 L30 58 Z" fill="url(#atlasUrban)" opacity="0.46" />
        <path d="M35 70 L45 62 L59 65 L70 78 L63 87 L48 88 L38 82 Z" fill="url(#atlasDesert)" opacity="0.64" />
        <path d="M39 75 L48 68 L58 72 L66 84 L57 89 L45 86 Z" fill="url(#atlasLava)" opacity="0.68" />
      </g>
      <g clipPath="url(#eastAtlasClip)">
        <path d="M63 23 L73 17 L87 19 L97 31 L91 39 L76 38 L63 32 Z" fill="#0e7490" opacity="0.14" />
        <path d="M58 44 L70 38 L85 40 L96 51 L91 60 L75 59 L62 53 Z" fill="#4d7c0f" opacity="0.18" />
        <path d="M66 60 L78 55 L91 61 L99 73 L92 82 L78 80 L67 70 Z" fill="url(#atlasUrban)" opacity="0.38" />
      </g>

      {/* Rivers and coast ink */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g data-atlas-guides="true" stroke="#67e8f9" strokeWidth="0.24" opacity="0.24">
          <path d="M6 45 C13 48 17 51 22 56 S30 63 35 61" />
          <path d="M5 63 C12 60 17 62 22 69" />
          <path d="M52 17 C49 29 47 38 42 48 S37 62 39 73" />
          <path d="M58 31 C52 36 51 43 55 52 S55 66 49 77" />
          <path d="M72 20 C70 31 74 41 83 49" />
          <path d="M66 73 C75 71 84 77 91 88" />
        </g>
        <g stroke="#7dd3fc" strokeWidth="0.16" opacity="0.5">
          <path d="M9 45 C14 49 18 53 22 58 C25 62 28 63 32 62" />
          <path d="M52 18 C50 28 47 37 44 47 C41 58 39 67 40 75" />
          <path d="M60 33 C56 39 56 47 59 55 C61 62 58 70 52 78" />
          <path d="M73 21 C71 31 75 41 83 49" />
          <path d="M68 74 C76 73 84 79 91 88" />
        </g>
        <g stroke="#94a3b8" strokeWidth="0.16" opacity="0.34">
          <path d="M4 50 L7 42 L13 38 L21 37 L29 41 L31 48 L27 55 L25 63 L28 74 L30 85 L25 91 L17 94 L10 90" />
          <path d="M30 32 L34 23 L42 18 L51 17 L60 21 L65 28 L64 36 L58 43 L64 50 L69 60 L68 70 L63 79 L54 84 L45 84 L37 79" />
          <path d="M61 31 L67 23 L77 20 L87 22 L94 31 L92 40 L82 44 L75 52 L82 62 L92 68 L94 78 L90 88 L80 93 L71 90" />
        </g>
      </g>

      {/* Mountains, forests, roads, rail, cities */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <g fill="none" stroke="#cbd5e1" strokeWidth="0.46" opacity="0.34">
          <path d="M31 32 L35 25 L39 33 L44 23 L50 34 L55 27 L61 37" />
          <path d="M34 35 C42 31 52 32 63 39" />
          <path d="M40 83 L47 75 L51 86 L56 77 L63 87" />
          <path d="M44 80 C50 76 57 78 63 84" />
        </g>
        <g fill="none" stroke="#86efac" strokeWidth="0.42" opacity="0.35">
          {pineMarks.map(([x, y], i) => (
            <path key={`pine-${i}`} d={`M${x - 1} ${y + 0.7} L${x} ${y - 1.2} L${x + 1} ${y + 0.7} M${x} ${y - 0.4} V${y + 1.4}`} />
          ))}
        </g>
        <g fill="none" stroke="#fde68a" strokeWidth="0.32" strokeDasharray="1.2 1.8" opacity="0.7">
          <path d="M13 67 C20 60 25 55 32 52 S44 45 51 34 S61 24 74 27" />
          <path d="M28 82 C36 72 40 62 43 50 S48 33 52 18" />
          <path d="M57 39 C68 43 78 50 92 56" />
          <path d="M59 68 C70 72 81 78 91 88" />
        </g>
        <g fill="none" stroke="#f59e0b" strokeWidth="0.3" opacity="0.65">
          <path d="M22 53 C31 46 39 43 48 45" />
          <path d="M23 55 C32 48 40 45 49 47" />
          <path d="M33 39 C39 38 44 39 50 43" strokeDasharray="1 1.5" />
        </g>
        <g fill="#facc15" opacity="0.62">
          {cityBlocks.map(([x, y], i) => (
            <rect key={`city-${i}`} x={x} y={y} width={0.55 + (i % 3) * 0.15} height={0.55 + (i % 2) * 0.2} />
          ))}
        </g>
        <g fill="none" stroke="#fb7185" strokeWidth="0.42" opacity="0.74">
          <path d="M43 79 C47 74 51 76 54 80 S60 85 64 82" />
          <path d="M39 74 C44 71 47 69 50 65" opacity="0.5" />
          <path d="M45 78 L47 78 M46 77 L46 79 M55 74 L57 74 M56 73 L56 75 M63 82 L65 82 M64 81 L64 83" />
        </g>
        <g fill="none" stroke="#bae6fd" strokeWidth="0.27" opacity="0.64">
          <path d="M36 17 C42 19 48 18 55 16" />
          <path d="M34 21 C43 24 53 23 61 20" />
          <path d="M43 12 L45 20 M52 13 L49 22 M58 17 L55 25" />
        </g>
      </g>

      {/* Thin elevation contours, deliberately map-like */}
      <g fill="none" strokeLinecap="round" opacity="0.18">
        <g stroke="#fef3c7" strokeWidth="0.18">
          <path d="M30 35 C38 29 51 30 62 38" />
          <path d="M33 38 C41 34 52 35 60 41" />
          <path d="M36 76 C44 72 55 73 64 80" />
          <path d="M40 80 C48 77 56 78 62 84" />
        </g>
        <g stroke="#bbf7d0" strokeWidth="0.16">
          <path d="M7 52 C15 49 25 51 31 57" />
          <path d="M6 56 C14 54 23 56 29 62" />
          <path d="M63 35 C73 30 86 32 94 42" />
          <path d="M66 39 C76 36 86 38 92 46" />
          <path d="M66 72 C75 68 87 70 94 80" />
        </g>
      </g>

      {/* Extra atlas coastline detail, cliffs, reefs and ports */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#020617" strokeWidth="0.28" opacity="0.38">
          <path d="M3 66 L7 64 L10 67 L9 72 L5 73" />
          <path d="M18 34 L18 39 L22 41 L25 37" />
          <path d="M29 55 L33 56 L34 61 L31 64" />
          <path d="M67 49 L71 50 L74 54 L72 59" />
          <path d="M81 48 L80 53 L84 57 L90 56" />
          <path d="M91 66 L88 71 L92 76 L97 75" />
          <path d="M70 91 L76 88 L82 91 L86 95" />
        </g>
        <g stroke="#67e8f9" strokeWidth="0.18" opacity="0.3">
          <path d="M2 61 C8 58 15 58 21 61" />
          <path d="M23 73 C28 75 31 79 31 84" />
          <path d="M55 88 C61 85 66 80 69 73" />
          <path d="M78 51 C84 50 91 52 97 57" />
          <path d="M67 93 C75 95 84 94 94 88" />
        </g>
        <g stroke="#fde68a" strokeWidth="0.22" opacity="0.46">
          <path d="M12 43 C17 40 24 41 29 45" />
          <path d="M35 40 C42 38 49 39 56 42" />
          <path d="M61 35 C70 32 80 33 90 39" />
          <path d="M38 71 C46 69 54 70 63 75" />
        </g>
      </g>

      {/* Local landmarks and terrain identity: base-map detail, not UI icons */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Green Hill checker slopes */}
        <g stroke="#a3e635" strokeWidth="0.24" opacity="0.34">
          <path d="M9 62 H25 M8 66 H27 M10 70 H28" />
          <path d="M12 59 V73 M17 58 V72 M22 60 V74" />
        </g>
        <g fill="#365314" opacity="0.22">
          <rect x="12" y="62" width="4" height="4" />
          <rect x="20" y="62" width="4" height="4" />
          <rect x="16" y="66" width="4" height="4" />
          <rect x="24" y="66" width="4" height="4" />
        </g>
        {/* Chemical Plant pipes and vats */}
        <g stroke="#c084fc" strokeWidth="0.34" opacity="0.32">
          <path d="M22 51 C27 49 31 49 36 52" />
          <path d="M23 54 C29 52 33 53 38 56" />
          <path d="M29 49 V58" />
          <circle cx="34" cy="55" r="1.6" />
        </g>
        {/* Rail Canyon double-track */}
        <g stroke="#fbbf24" strokeWidth="0.22" opacity="0.46">
          <path d="M31 43 C37 40 43 39 50 42" />
          <path d="M31 45 C38 42 44 41 51 44" />
          <path d="M34 42 L35 45 M39 40.5 L40 43.5 M44 40.5 L45 43.5 M49 42 L50 45" />
        </g>
        {/* Metropolis / Central City street lattice */}
        <g stroke="#cbd5e1" strokeWidth="0.18" opacity="0.24">
          <path d="M47 50 H71 M47 55 H72 M48 60 H70 M50 65 H68" />
          <path d="M50 48 V67 M56 47 V68 M62 49 V67 M68 52 V66" />
        </g>
        {/* Mystic / Marble ruins */}
        <g stroke="#ddd6fe" strokeWidth="0.23" opacity="0.3">
          <path d="M25 28 L29 25 L33 29" />
          <path d="M26 34 H35 M28 34 V28 M31 34 V27 M34 34 V30" />
          <path d="M24 80 H33 M26 80 V74 M30 80 V73" />
        </g>
        {/* Angel Island / floating coast terraces */}
        <g stroke="#86efac" strokeWidth="0.24" opacity="0.32">
          <path d="M78 43 C84 42 90 44 94 48" />
          <path d="M79 46 C84 45 89 47 93 50" />
          <path d="M81 49 C86 49 90 50 92 53" />
        </g>
        {/* Sandopolis dunes */}
        <g stroke="#fdba74" strokeWidth="0.22" opacity="0.32">
          <path d="M36 83 C42 79 49 80 55 84" />
          <path d="M41 87 C47 84 55 85 61 89" />
          <path d="M31 78 C36 75 42 76 47 79" />
        </g>
      </g>

      {/* Curved shoreline passes to soften the atlas silhouette */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#0f172a" strokeWidth="0.2" opacity="0.34">
          <path d="M2 54 C4 48 8 42 13 39 C18 36 25 37 30 41 C33 44 33 49 30 54 C27 58 26 63 25 67 C24 72 30 76 31 83 C32 88 27 93 20 95 C13 95 8 88 5 80 C2 72 0 62 2 54 Z" />
          <path d="M28 33 C31 25 38 18 47 14 C56 14 64 20 67 28 C69 35 64 40 60 44 C66 50 71 58 71 68 C70 78 60 86 49 87 C40 87 33 80 30 72 C27 64 33 58 31 55 C24 49 23 41 28 33 Z" />
          <path d="M59 32 C64 23 73 17 83 18 C92 20 98 30 97 38 C96 44 90 47 82 47 C76 51 78 58 85 63 C94 68 97 77 94 86 C91 94 81 96 72 92 C64 88 62 80 64 72 C60 66 54 60 55 53 C56 45 54 39 59 32 Z" />
        </g>
        <g stroke="#fef3c7" strokeWidth="0.12" opacity="0.22">
          <path d="M4 55 C10 51 17 50 25 53" />
          <path d="M26 36 C36 33 47 34 58 39" />
          <path d="M63 31 C73 27 85 30 94 38" />
          <path d="M68 75 C77 75 86 79 92 86" />
        </g>
      </g>

      {/* Faint cartographic labels on the base map */}
      <g
        fontFamily="Share Tech Mono, ui-monospace, monospace"
        textAnchor="middle"
        className="select-none"
      >
        <text x="15" y="40" fontSize="1.55" fill="#bbf7d0" opacity="0.22" letterSpacing="0.18">GREEN COAST</text>
        <text x="22" y="66" fontSize="1.45" fill="#bae6fd" opacity="0.2" letterSpacing="0.16">AQUATIC SHELF</text>
        <text x="48" y="21" fontSize="1.55" fill="#e0f2fe" opacity="0.23" letterSpacing="0.16">ICE CAP RANGE</text>
        <text x="50" y="51" fontSize="1.55" fill="#cbd5e1" opacity="0.19" letterSpacing="0.13">INDUSTRIAL BELT</text>
        <text x="51" y="80" fontSize="1.45" fill="#fed7aa" opacity="0.2" letterSpacing="0.14">LAVA REEF BASIN</text>
        <text x="79" y="34" fontSize="1.5" fill="#bbf7d0" opacity="0.2" letterSpacing="0.14">SKY SANCTUARY HIGHLANDS</text>
        <text x="80" y="70" fontSize="1.45" fill="#dbeafe" opacity="0.18" letterSpacing="0.13">METROPLEX DELTA</text>
        <text x="90" y="88" fontSize="1.25" fill="#cbd5e1" opacity="0.2" letterSpacing="0.13">ARK EXCLUSION ZONE</text>
      </g>

      {/* Space Colony Ark / sea platforms */}
      <g fill="none" stroke="#94a3b8" strokeWidth="0.36" opacity="0.34">
        <path d="M88 80 H94 V88 H87 Z" />
        <path d="M85 84 H97 M90 76 V92 M94 78 V90" />
        <path d="M77 76 H84 V81 H77 Z M78 81 L76 86 M83 81 L85 86" />
      </g>

      {/* Archipelagos, shoals and coastal shelves for richer geography */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#67e8f9" strokeWidth="0.14" opacity="0.32">
          <path d="M0 68 C6 65 11 66 16 70" />
          <path d="M7 74 C13 72 18 73 24 77" />
          <path d="M24 89 C29 86 35 87 41 92" />
          <path d="M70 78 C77 76 84 78 91 84" />
          <path d="M76 91 C83 88 91 89 98 94" />
          <path d="M83 52 C89 51 95 54 100 59" />
        </g>
        <g stroke="#fef3c7" strokeWidth="0.12" opacity="0.28">
          <path d="M5 52 C11 49 18 49 25 53" />
          <path d="M2 57 C9 55 17 56 24 60" />
          <path d="M62 24 C70 20 80 21 89 27" />
          <path d="M66 28 C74 25 84 27 92 34" />
          <path d="M69 63 C78 60 89 62 97 70" />
        </g>
        <g fill="#1f4d2b" stroke="#0f172a" strokeWidth="0.16" opacity="0.58">
          <path d="M2 72 L4 70 L6 72 L5 75 Z" />
          <path d="M9 80 L12 78 L14 81 L12 84 Z" />
          <path d="M35 93 L38 91 L41 94 L39 97 Z" />
          <path d="M74 83 L77 81 L80 84 L78 87 Z" />
          <path d="M84 91 L87 89 L90 92 L88 95 Z" />
          <path d="M96 78 L98 76 L100 79 L98 82 Z" />
        </g>
      </g>

      {/* Ports, tiny islands and navigation marks */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.38">
        <g stroke="#93c5fd" strokeWidth="0.18">
          <path d="M6 60 h3 m-1.5 -1.5 v3" />
          <path d="M25 61 h3 m-1.5 -1.5 v3" />
          <path d="M77 55 h3 m-1.5 -1.5 v3" />
          <path d="M92 73 h3 m-1.5 -1.5 v3" />
        </g>
        <g stroke="#bae6fd" strokeWidth="0.16" opacity="0.55">
          <path d="M12 18 l1.2 2.4 l-2.4 0 z" />
          <path d="M19 23 l1 2 l-2 0 z" />
          <path d="M82 8 l1.1 2.2 l-2.2 0 z" />
          <path d="M94 14 l0.9 1.8 l-1.8 0 z" />
          <path d="M43 95 l1 2 l-2 0 z" />
        </g>
      </g>

      {/* Subtle hologrid */}
      <g stroke="#e01b2c" opacity="0.052">
        {minorLines.map((v) => (
          <line key={`mv${v}`} x1={v} y1="0" x2={v} y2="100" strokeWidth="0.08" />
        ))}
        {minorLines.map((v) => (
          <line key={`mh${v}`} x1="0" y1={v} x2="100" y2={v} strokeWidth="0.08" />
        ))}
      </g>
      <g stroke="#e01b2c" opacity="0.13">
        {majorLines.map((v) => (
          <line key={`v${v}`} x1={v} y1="0" x2={v} y2="100" strokeWidth="0.14" />
        ))}
        {majorLines.map((v) => (
          <line key={`h${v}`} x1="0" y1={v} x2="100" y2={v} strokeWidth="0.14" />
        ))}
      </g>
      <path d="M1 1 H99 V99 H1 Z" fill="none" stroke="#7f1d1d" strokeWidth="0.3" opacity="0.58" />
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
