/** Custom line icons (24px grid, 1.75 stroke, rounded). No emoji anywhere in the UI. */
import type { Aspect } from "@/content/types";

const PATHS = {
  home: "M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z",
  learn: "M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5zM12 6v13.5",
  practice: "M15.5 4.5l4 4L9 19H5v-4zM13.5 6.5l4 4",
  drive: "M5 16v-4l2-5h10l2 5v4M5 16h14M5 16v2.5M19 16v2.5M7.5 13h.01M16.5 13h.01M8 7l-1 5h10l-1-5",
  progress: "M4 20h16M7 16v-4M12 16V7M17 16v-7",
  settings: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.1-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2.1 1.2L10 21h4l.5-2.6a7 7 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 6l-6 6 6 6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  close: "M6 6l12 12M18 6 6 18",
  play: "M8 5.5v13l11-6.5z",
  volume: "M4.5 9.5h3.5l4.5-4v13l-4.5-4H4.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11",
  pause: "M8 5v14M16 5v14",
  skip: "M6 5.5v13l9-6.5zM18 5v14",
  redo: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4.5h4.5",
  clock: "M12 7v5l3 2M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z",
  calendar: "M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7",
  sparkle: "M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z",
  library: "M5 4.5h4v15H5zM10.5 4.5h4v15h-4zM16 5.2l3.6-.9 3 14.4-3.6.9z",
  download: "M12 4v11M7 10.5l5 5 5-5M5 19.5h14",
  upload: "M12 16V5M7 9.5l5-5 5 5M5 19.5h14",
  info: "M12 11v5.5M12 7.5h.01M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z",
  external: "M14 4.5h5.5V10M19.5 4.5 11 13M18 14v5.5H4.5V6H10",
  leaf: "M5 19c0-8 5-14 14-14 0 9-6 14-14 14zM5 19l8-8",
  share: "M12 4v11M7.5 8.5 12 4l4.5 4.5M6 12v7.5h12V12",
  plus: "M12 5v14M5 12h14",
  warn: "M12 9v4.5M12 17h.01M10.3 4.3 2.8 17.5a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z",
  // aspects
  collaboration: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM15.5 11.5a3 3 0 1 0 0-6M3.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6M16 14c2.6.3 4.5 2.8 4.5 6",
  communication: "M4.5 5.5h15v10h-8L7 19.5v-4H4.5zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01",
  empathy: "M12 19.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z",
  ethics: "M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a2.8 2.8 0 0 0 5 0zM19 8l-2.5 6a2.8 2.8 0 0 0 5 0z",
  fairness: "M4 9h16M4 15h16M12 4v2.5M12 17.5V20",
  motivation: "M5 20V4.5M5 5h11l-2 3.5 2 3.5H5",
  "problem-solving": "M9.5 18h5M10 21h4M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.5.4.8 1 .8 1.6V15.5h5V15c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 12 3.5z",
  resilience: "M12 20v-8M12 12c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6zM12 15c0-2.8-2-5-5-5 0 2.8 2 5 5 5zM7 20h10",
  "self-awareness": "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 22,
  className,
  strokeWidth = 1.75,
  title,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  title?: string;
}) {
  const filled = name === "play";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      <path d={PATHS[name]} />
    </svg>
  );
}

export function AspectIcon({ aspect, size = 22, className }: { aspect: Aspect; size?: number; className?: string }) {
  return <Icon name={aspect} size={size} className={className} />;
}

/** Small paw mark used for streaks. */
export function Paw({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <ellipse cx="12" cy="16" rx="5" ry="4.2" />
      <ellipse cx="5.5" cy="10.5" rx="2.1" ry="2.6" />
      <ellipse cx="9.3" cy="6.3" rx="2.1" ry="2.7" />
      <ellipse cx="14.7" cy="6.3" rx="2.1" ry="2.7" />
      <ellipse cx="18.5" cy="10.5" rx="2.1" ry="2.6" />
    </svg>
  );
}
