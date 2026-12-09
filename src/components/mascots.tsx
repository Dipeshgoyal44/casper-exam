/** Pip — the Paws and Think mascot. An original kiwi chick drawn from simple shapes. */

export type PipMood = "happy" | "cheer" | "think" | "rest";

export function Pip({
  size = 96,
  className,
  mood = "happy",
  label = "Pip the kiwi",
}: {
  size?: number;
  className?: string;
  mood?: PipMood;
  label?: string;
}) {
  const eyes =
    mood === "cheer" || mood === "rest" ? (
      <g stroke="var(--m-ink)" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d={mood === "cheer" ? "M43 51 q4.5 -5 9 0" : "M43 50 q4.5 4 9 0"} />
        <path d={mood === "cheer" ? "M68 51 q4.5 -5 9 0" : "M68 50 q4.5 4 9 0"} />
      </g>
    ) : (
      <g fill="var(--m-ink)">
        <circle cx={mood === "think" ? 49 : 47.5} cy={mood === "think" ? 48 : 50} r="4.2" />
        <circle cx={mood === "think" ? 74 : 72.5} cy={mood === "think" ? 48 : 50} r="4.2" />
        <circle cx={mood === "think" ? 50.3 : 48.8} cy={mood === "think" ? 46.7 : 48.7} r="1.3" fill="#fff" />
        <circle cx={mood === "think" ? 75.3 : 73.8} cy={mood === "think" ? 46.7 : 48.7} r="1.3" fill="#fff" />
      </g>
    );
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} role="img" aria-label={label}>
      {/* fern sprout */}
      <path d="M60 28 C59 19 62 13 68 10" stroke="var(--m-leaf)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M68 10 c6 -3 11 0 11 0 c-3 5 -8 6 -11 0z" fill="var(--m-leaf)" />
      <path d="M61 19 c-5 -4 -10 -2 -10 -2 c2 5 7 6 10 2z" fill="var(--m-leaf)" />
      {/* feet */}
      <g stroke="var(--m-beak)" strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d="M49 99 L47 109 M47 109 l-5 2.5 M47 109 l1.5 4 M47 109 l5 1.5" />
        <path d="M71 99 L73 109 M73 109 l-5 1.5 M73 109 l1.5 4 M73 109 l5 2.5" />
      </g>
      {/* wing when cheering */}
      {mood === "cheer" && <path d="M24 64 q-10 -14 -2 -24 q8 8 10 20z" fill="var(--m-body)" />}
      {/* body */}
      <ellipse cx="60" cy="67" rx="38" ry="36" fill="var(--m-body)" />
      <ellipse cx="60" cy="77" rx="25" ry="20" fill="var(--m-belly)" opacity="0.5" />
      {eyes}
      <circle cx="40" cy="60" r="4.5" fill="var(--m-cheek)" opacity="0.6" />
      <circle cx="80" cy="60" r="4.5" fill="var(--m-cheek)" opacity="0.6" />
      {/* beak */}
      <path d="M57 58 Q60 55.5 63 58 L65.5 90 Q64.5 94.5 61.5 92.5 Z" fill="var(--m-beak)" />
      {mood === "rest" && (
        <g fill="var(--m-leaf)" fontFamily="Georgia, serif" fontWeight="700">
          <text x="88" y="34" fontSize="14">z</text>
          <text x="98" y="22" fontSize="10">z</text>
        </g>
      )}
    </svg>
  );
}
