/** Original mascots for Paws and Think. Drawn from scratch as simple SVG shapes. */

type MascotProps = { size?: number; className?: string; mood?: "happy" | "cheer" };

/** Pip — a round kiwi chick with a fern sprout. */
export function Pip({ size = 96, className, mood = "happy" }: MascotProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Pip the kiwi"
    >
      {/* fern sprout */}
      <path d="M58 22 C56 14 60 8 66 6" stroke="var(--m-leaf)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="66" cy="9" rx="6" ry="3.5" fill="var(--m-leaf)" transform="rotate(-25 66 9)" />
      <ellipse cx="55" cy="15" rx="5" ry="3" fill="var(--m-leaf)" transform="rotate(35 55 15)" />
      {/* legs */}
      <path d="M48 98 L46 110 M46 110 l-6 3 M46 110 l2 4 M46 110 l6 2" stroke="var(--m-beak)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M70 98 L72 110 M72 110 l-6 2 M72 110 l2 4 M72 110 l6 3" stroke="var(--m-beak)" strokeWidth="3.5" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="60" cy="66" rx="40" ry="38" fill="var(--m-body)" />
      <ellipse cx="60" cy="74" rx="28" ry="24" fill="var(--m-belly)" opacity="0.55" />
      {/* feather flecks */}
      <path d="M32 60 q4 -3 8 0 M80 56 q4 -3 8 0 M36 80 q4 -3 8 0 M76 84 q4 -3 8 0" stroke="var(--m-fleck)" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* eyes */}
      {mood === "cheer" ? (
        <>
          <path d="M42 50 q5 -6 10 0" stroke="var(--m-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M68 50 q5 -6 10 0" stroke="var(--m-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="47" cy="50" r="4.5" fill="var(--m-ink)" />
          <circle cx="73" cy="50" r="4.5" fill="var(--m-ink)" />
          <circle cx="48.5" cy="48.5" r="1.5" fill="#fff" />
          <circle cx="74.5" cy="48.5" r="1.5" fill="#fff" />
        </>
      )}
      {/* cheeks */}
      <circle cx="40" cy="60" r="5" fill="var(--m-cheek)" opacity="0.7" />
      <circle cx="80" cy="60" r="5" fill="var(--m-cheek)" opacity="0.7" />
      {/* long beak */}
      <path d="M57 58 Q60 56 63 58 L66 92 Q65 96 62 94 Z" fill="var(--m-beak)" />
    </svg>
  );
}

/** Moss — a scruffy sheepdog pup with one floppy ear. */
export function Moss({ size = 96, className, mood = "happy" }: MascotProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Moss the sheepdog pup"
    >
      {/* ears */}
      <path d="M22 38 Q10 60 24 78 Q34 70 34 46 Z" fill="var(--m-ear)" />
      <path d="M98 34 Q114 30 110 52 Q104 58 90 50 Z" fill="var(--m-ear)" />
      {/* head */}
      <ellipse cx="60" cy="62" rx="40" ry="38" fill="var(--m-body)" />
      {/* patch */}
      <path d="M70 28 Q96 30 98 58 Q86 64 74 52 Q66 42 70 28 Z" fill="var(--m-ear)" />
      {/* muzzle */}
      <ellipse cx="60" cy="80" rx="22" ry="17" fill="var(--m-belly)" />
      {/* eyes */}
      {mood === "cheer" ? (
        <>
          <path d="M40 60 q5 -6 10 0" stroke="var(--m-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M72 60 q5 -6 10 0" stroke="var(--m-ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="45" cy="60" r="5" fill="var(--m-ink)" />
          <circle cx="77" cy="60" r="5" fill="var(--m-ink)" />
          <circle cx="46.5" cy="58.5" r="1.7" fill="#fff" />
          <circle cx="78.5" cy="58.5" r="1.7" fill="#fff" />
        </>
      )}
      {/* nose + mouth */}
      <ellipse cx="60" cy="73" rx="7" ry="5" fill="var(--m-ink)" />
      <path d="M60 78 V84 M60 84 q-6 5 -11 1 M60 84 q6 5 11 1" stroke="var(--m-ink)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* tongue */}
      <path d="M56 88 q4 10 8 0 Z" fill="var(--m-cheek)" />
      {/* tuft */}
      <path d="M50 26 q4 -10 10 -2 q4 -10 10 0" stroke="var(--m-ear)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
