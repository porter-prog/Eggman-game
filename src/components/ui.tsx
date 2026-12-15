import type { ReactNode } from "react";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ avatars */

export interface CharInfo {
  name: string;
  color: string;
  kind:
    | "eggman"
    | "robot-ball"
    | "robot-cube"
    | "hedgehog"
    | "fox"
    | "echidna"
    | "bat"
    | "soldier"
    | "narrator";
  accent: string;
  metal?: boolean;
}

export const CHARS: Record<string, CharInfo> = {
  eggman: { name: "DR. EGGMAN", color: "#b91c1c", kind: "eggman", accent: "#f4c9a3" },
  orbot: { name: "ОРБОТ", color: "#e2412f", kind: "robot-ball", accent: "#22d3ee" },
  cubot: { name: "КЬЮБОТ", color: "#facc15", kind: "robot-cube", accent: "#22d3ee" },
  sonic: { name: "SONIC", color: "#2563eb", kind: "hedgehog", accent: "#16a34a" },
  tails: { name: "TAILS", color: "#f97316", kind: "fox", accent: "#3b82f6" },
  amy: { name: "AMY ROSE", color: "#ec4899", kind: "hedgehog", accent: "#22c55e" },
  knuckles: { name: "KNUCKLES", color: "#dc2626", kind: "echidna", accent: "#a855f7" },
  rouge: { name: "ROUGE", color: "#f5f5f4", kind: "bat", accent: "#14b8a6" },
  shadow: { name: "SHADOW", color: "#1f2937", kind: "hedgehog", accent: "#ef4444" },
  silver: { name: "SILVER", color: "#d4d4d8", kind: "hedgehog", accent: "#22c55e" },
  espio: { name: "ESPIO", color: "#7c3aed", kind: "soldier", accent: "#22c55e" },
  omega: { name: "E-123 OMEGA", color: "#57534e", kind: "soldier", accent: "#ef4444" },
  blaze: { name: "BLAZE", color: "#c026d3", kind: "hedgehog", accent: "#f97316" },
  gunfleet: { name: "G.U.N. FLEET", color: "#334155", kind: "soldier", accent: "#84cc16" },
  metal: { name: "METAL SONIC", color: "#1d4ed8", kind: "hedgehog", accent: "#ef4444", metal: true },
  supersonic: { name: "SUPER SONIC", color: "#facc15", kind: "hedgehog", accent: "#ef4444" },
  gun: { name: "G.U.N.", color: "#334155", kind: "soldier", accent: "#84cc16" },
  narrator: { name: "СИСТЕМА", color: "#111827", kind: "narrator", accent: "#e01b2c" },
};

export function Portrait({
  id,
  size = 64,
  className,
}: {
  id: string;
  size?: number;
  className?: string;
}) {
  const c = CHARS[id] ?? CHARS.narrator;
  const skin = c.kind === "eggman" ? "#f2c39a" : "#f7d9b6";
  const muzzle = c.metal ? "#cbd5e1" : "#f7d9b6";
  const eye = c.accent;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={cx("shrink-0", className)}
      aria-label={c.name}
    >
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#2a2f3d" />
          <stop offset="100%" stopColor="#0a0c11" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="100" height="100" fill={`url(#bg-${id})`} />
      <rect x="0" y="0" width="100" height="100" fill={c.color} opacity="0.14" />

      {c.kind === "eggman" && (
        <g>
          <path d="M18 100 Q22 68 50 68 Q78 68 82 100 Z" fill="#a51d20" />
          <path d="M40 100 Q42 74 50 74 Q58 74 60 100 Z" fill="#facc15" opacity="0.85" />
          <ellipse cx="50" cy="50" rx="26" ry="27" fill={skin} />
          <rect x="20" y="36" width="60" height="15" rx="7" fill="#111827" />
          <circle cx="37" cy="43.5" r="8" fill="#38bdf8" />
          <circle cx="63" cy="43.5" r="8" fill="#38bdf8" />
          <circle cx="37" cy="43.5" r="3" fill="#0c4a6e" />
          <circle cx="63" cy="43.5" r="3" fill="#0c4a6e" />
          <rect x="45" y="41" width="10" height="6" fill="#0b0f16" />
          <ellipse cx="50" cy="57" rx="6.5" ry="5" fill="#e0a374" />
          <path d="M26 62 Q50 50 74 62 Q64 78 50 70 Q36 78 26 62 Z" fill="#7c3412" />
          <path d="M42 76 Q50 82 58 76" stroke="#7f1d1d" strokeWidth="2.5" fill="none" />
        </g>
      )}

      {c.kind === "hedgehog" && (
        <g>
          <polygon points="30,34 6,20 28,22" fill={c.color} />
          <polygon points="34,26 20,2 40,16" fill={c.color} />
          <polygon points="66,26 80,2 60,16" fill={c.color} />
          <polygon points="70,34 94,20 72,22" fill={c.color} />
          <polygon points="24,50 4,46 26,40" fill={c.color} />
          <polygon points="76,50 96,46 74,40" fill={c.color} />
          <ellipse cx="50" cy="54" rx="27" ry="26" fill={c.color} />
          <ellipse cx="50" cy="66" rx="17" ry="12" fill={muzzle} />
          <ellipse cx="40" cy="47" rx="8" ry="10" fill="#fff" />
          <ellipse cx="60" cy="47" rx="8" ry="10" fill="#fff" />
          <ellipse cx="41" cy="49" rx="3.6" ry="5" fill={eye} />
          <ellipse cx="59" cy="49" rx="3.6" ry="5" fill={eye} />
          <ellipse cx="50" cy="62" rx="4.5" ry="3.5" fill="#111827" />
          <path d="M42 72 Q50 78 58 72" stroke="#111827" strokeWidth="2" fill="none" />
          <path d="M20 84 Q50 76 80 88 L84 100 L16 100 Z" fill={c.color} opacity="0.9" />
        </g>
      )}

      {c.kind === "fox" && (
        <g>
          <polygon points="30,40 16,6 46,26" fill={c.color} />
          <polygon points="70,40 84,6 54,26" fill={c.color} />
          <polygon points="33,36 25,16 44,29" fill="#f8fafc" />
          <polygon points="67,36 75,16 56,29" fill="#f8fafc" />
          <ellipse cx="50" cy="56" rx="26" ry="24" fill={c.color} />
          <ellipse cx="50" cy="68" rx="18" ry="13" fill="#fdf6ec" />
          <ellipse cx="40" cy="50" rx="7.5" ry="9" fill="#fff" />
          <ellipse cx="60" cy="50" rx="7.5" ry="9" fill="#fff" />
          <ellipse cx="41" cy="52" rx="3.4" ry="4.6" fill={eye} />
          <ellipse cx="59" cy="52" rx="3.4" ry="4.6" fill={eye} />
          <ellipse cx="50" cy="64" rx="4.5" ry="3.5" fill="#111827" />
          <path d="M42 74 Q50 80 58 74" stroke="#111827" strokeWidth="2" fill="none" />
          <path d="M12 92 Q4 74 20 70 Q30 76 28 92 Z" fill={c.color} />
          <path d="M88 92 Q96 74 80 70 Q70 76 72 92 Z" fill={c.color} />
        </g>
      )}

      {c.kind === "echidna" && (
        <g>
          <path d="M26 34 Q4 44 10 72 Q22 66 30 52 Z" fill={c.color} />
          <path d="M74 34 Q96 44 90 72 Q78 66 70 52 Z" fill={c.color} />
          <ellipse cx="50" cy="54" rx="26" ry="25" fill={c.color} />
          <ellipse cx="50" cy="66" rx="16" ry="11" fill={muzzle} />
          <ellipse cx="40" cy="48" rx="8" ry="9.5" fill="#fff" />
          <ellipse cx="60" cy="48" rx="8" ry="9.5" fill="#fff" />
          <ellipse cx="41" cy="50" rx="3.6" ry="5" fill={eye} />
          <ellipse cx="59" cy="50" rx="3.6" ry="5" fill={eye} />
          <polygon points="46,60 54,60 50,67" fill="#111827" />
          <path d="M6 88 Q18 78 30 90 Z" fill="#f8fafc" />
          <path d="M94 88 Q82 78 70 90 Z" fill="#f8fafc" />
          <path d="M20 100 Q50 92 80 100 Z" fill={c.color} />
        </g>
      )}

      {c.kind === "bat" && (
        <g>
          <polygon points="34,38 26,4 48,28" fill={c.color} />
          <polygon points="66,38 74,4 52,28" fill={c.color} />
          <polygon points="36,36 32,16 44,30" fill="#fbcfe8" />
          <polygon points="64,36 68,16 56,30" fill="#fbcfe8" />
          <ellipse cx="50" cy="56" rx="24" ry="26" fill={c.color} />
          <path d="M34 42 Q50 54 66 42 Q62 68 50 74 Q38 68 34 42 Z" fill="#fde8f1" opacity="0.55" />
          <ellipse cx="41" cy="52" rx="7" ry="9" fill="#fff" />
          <ellipse cx="59" cy="52" rx="7" ry="9" fill="#fff" />
          <ellipse cx="42" cy="54" rx="3.4" ry="4.6" fill={eye} />
          <ellipse cx="58" cy="54" rx="3.4" ry="4.6" fill={eye} />
          <path d="M30 48 Q34 44 38 48" stroke="#111827" strokeWidth="2" fill="none" />
          <path d="M62 48 Q66 44 70 48" stroke="#111827" strokeWidth="2" fill="none" />
          <path d="M45 66 Q50 72 55 66" stroke="#be185d" strokeWidth="2.5" fill="none" />
          <path d="M10 96 Q20 78 34 92 Q26 96 24 100 Z" fill="#3f3f46" />
          <path d="M90 96 Q80 78 66 92 Q74 96 76 100 Z" fill="#3f3f46" />
        </g>
      )}

      {c.kind === "robot-ball" && (
        <g>
          <circle cx="50" cy="52" r="30" fill={c.color} />
          <path d="M20 52 Q50 68 80 52 Q50 62 20 52 Z" fill="#111827" opacity="0.35" />
          <ellipse cx="50" cy="46" rx="20" ry="15" fill="#0b0f16" />
          <circle cx="50" cy="46" r="10" fill={c.accent} />
          <circle cx="47" cy="43" r="3" fill="#e0f2fe" />
          <rect x="34" y="62" width="32" height="4" rx="2" fill="#0b0f16" opacity="0.6" />
          <circle cx="24" cy="62" r="5" fill="#a3a3a3" />
          <circle cx="76" cy="62" r="5" fill="#a3a3a3" />
        </g>
      )}

      {c.kind === "robot-cube" && (
        <g>
          <rect x="22" y="26" width="56" height="52" rx="8" fill={c.color} />
          <rect x="22" y="26" width="56" height="52" rx="8" fill="none" stroke="#a16207" strokeWidth="2" />
          <rect x="32" y="38" width="36" height="20" rx="6" fill="#0b0f16" />
          <circle cx="44" cy="48" r="6" fill={c.accent} />
          <circle cx="56" cy="48" r="6" fill={c.accent} />
          <rect x="34" y="64" width="32" height="5" rx="2.5" fill="#0b0f16" opacity="0.7" />
          <line x1="50" y1="26" x2="50" y2="14" stroke="#a16207" strokeWidth="3" />
          <circle cx="50" cy="12" r="4" fill={c.accent} />
        </g>
      )}

      {c.kind === "soldier" && (
        <g>
          <path d="M20 100 Q22 70 50 70 Q78 70 80 100 Z" fill="#1f2937" />
          <ellipse cx="50" cy="52" rx="24" ry="26" fill="#d6b48c" />
          <path d="M22 46 Q26 24 50 24 Q74 24 78 46 L78 52 L22 52 Z" fill="#3f6212" />
          <rect x="24" y="46" width="52" height="9" rx="3" fill="#0b0f16" opacity="0.85" />
          <rect x="24" y="46" width="52" height="9" rx="3" fill="#84cc16" opacity="0.35" />
          <ellipse cx="42" cy="62" rx="3" ry="4" fill="#111827" />
          <ellipse cx="58" cy="62" rx="3" ry="4" fill="#111827" />
          <path d="M44 72 Q50 76 56 72" stroke="#7f1d1d" strokeWidth="2" fill="none" />
        </g>
      )}

      {c.kind === "narrator" && (
        <g>
          <polygon
            points="50,8 88,30 88,72 50,94 12,72 12,30"
            fill="none"
            stroke="#e01b2c"
            strokeWidth="4"
          />
          <circle cx="50" cy="51" r="20" fill="#e01b2c" />
          <circle cx="50" cy="51" r="9" fill="#ffd21f" />
          <path d="M46 44 Q50 40 54 44 L54 52 L46 52 Z" fill="#111827" />
        </g>
      )}

      <rect x="0" y="0" width="100" height="100" fill="none" stroke="#ffffff22" strokeWidth="2" />
    </svg>
  );
}

/* -------------------------------------------------------------- primitives */

export function Btn({
  children,
  onClick,
  disabled,
  variant = "default",
  size = "md",
  className,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "default" | "primary" | "danger" | "ghost" | "gold";
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  title?: string;
}) {
  const base =
    "relative inline-flex items-center justify-center gap-2 font-display uppercase tracking-wider transition-all border select-none";
  const sizes = {
    xs: "px-2 py-1 text-[10px]",
    sm: "px-3 py-1.5 text-[11px]",
    md: "px-4 py-2 text-xs",
    lg: "px-6 py-3 text-sm",
  };
  const variants = {
    default:
      "bg-zinc-900/80 border-zinc-600 text-zinc-200 hover:bg-zinc-800 hover:border-zinc-400",
    primary:
      "bg-eggred/90 border-red-400 text-white hover:bg-eggred shadow-[0_0_18px_-6px_rgba(224,27,44,0.9)]",
    danger: "bg-red-950/70 border-red-700 text-red-200 hover:bg-red-900/70",
    ghost: "bg-transparent border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500",
    gold: "bg-eggyellow/90 border-amber-200 text-zinc-900 hover:bg-eggyellow shadow-[0_0_18px_-6px_rgba(255,210,31,0.9)]",
  };
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cx(base, sizes[size], variants[variant], disabled && "opacity-40 grayscale", className)}
    >
      {children}
    </button>
  );
}

export function Panel({
  title,
  right,
  children,
  className,
  icon,
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  icon?: string;
}) {
  return (
    <div
      className={cx(
        "relative border border-zinc-700/70 bg-zinc-950/70 backdrop-blur-sm",
        className,
      )}
    >
      {title && (
        <div className="flex items-center justify-between gap-2 border-b border-zinc-700/70 bg-gradient-to-r from-eggred/25 to-transparent px-3 py-1.5">
          <div className="flex items-center gap-2 font-display text-[11px] tracking-[0.18em] text-zinc-200">
            {icon && <span className="text-sm">{icon}</span>}
            {title}
          </div>
          {right}
        </div>
      )}
      <div className="p-3">{children}</div>
    </div>
  );
}

export function Bar({
  value,
  max,
  className,
  color = "bg-eggred",
  height = "h-2",
  label,
}: {
  value: number;
  max: number;
  className?: string;
  color?: string;
  height?: string;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className={cx("relative w-full overflow-hidden bg-zinc-800/80", height, className)}>
      <div
        className={cx("h-full transition-all duration-500", color)}
        style={{ width: `${pct}%` }}
      />
      {label && (
        <span className="absolute inset-0 flex items-center justify-center font-mono2 text-[9px] text-white/90">
          {label}
        </span>
      )}
    </div>
  );
}

export function Chip({
  children,
  tone = "zinc",
  className,
}: {
  children: ReactNode;
  tone?: "zinc" | "red" | "green" | "yellow" | "cyan" | "violet";
  className?: string;
}) {
  const tones = {
    zinc: "border-zinc-600 bg-zinc-800/70 text-zinc-300",
    red: "border-red-600/70 bg-red-950/60 text-red-200",
    green: "border-emerald-600/70 bg-emerald-950/60 text-emerald-200",
    yellow: "border-amber-500/70 bg-amber-950/50 text-amber-200",
    cyan: "border-cyan-500/70 bg-cyan-950/50 text-cyan-200",
    violet: "border-violet-500/70 bg-violet-950/50 text-violet-200",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 border px-1.5 py-0.5 font-mono2 text-[10px] uppercase tracking-wider",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Divider() {
  return <div className="my-2 h-px w-full bg-gradient-to-r from-transparent via-zinc-600 to-transparent" />;
}

export function UnitRow({
  icon,
  name,
  count,
  extra,
}: {
  icon: string;
  name: string;
  count: number;
  extra?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 font-mono2 text-[11px] text-zinc-300">
      <span className="truncate">
        {icon} {name}
      </span>
      <span className="text-zinc-100">
        ×{count}
        {extra && <span className="ml-1 text-zinc-500">{extra}</span>}
      </span>
    </div>
  );
}
