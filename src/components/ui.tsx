"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useState, type ComponentProps, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Icon, type IconName } from "./icons";

/** Join classes; later Tailwind classes win over earlier conflicting ones. */
export function cx(...c: (string | false | null | undefined)[]) {
  return twMerge(c.filter(Boolean).join(" "));
}

type Variant = "primary" | "secondary" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-primary text-primary-ink hover:bg-primary-hover shadow-soft",
  secondary: "bg-surface text-ink border border-line hover:border-ink-faint",
  ghost: "text-primary hover:bg-primary-tint",
  danger: "bg-surface text-danger border border-line hover:border-danger",
};
const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background,border,transform] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none";
const sizes = { md: "min-h-12 px-5 text-base", lg: "min-h-14 px-6 text-lg w-full", xl: "min-h-20 px-8 text-2xl w-full" };

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: keyof typeof sizes; icon?: IconName; iconRight?: IconName }) {
  return (
    <button className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {icon && <Icon name={icon} size={size === "xl" ? 28 : 20} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "xl" ? 28 : 20} />}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: keyof typeof sizes; icon?: IconName; iconRight?: IconName }) {
  return (
    <Link className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {icon && <Icon name={icon} size={20} />}
      {children}
      {iconRight && <Icon name={iconRight} size={20} />}
    </Link>
  );
}

export function Card({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cx("rounded-3xl bg-surface border border-line shadow-soft", className)} {...rest}>
      {children}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("text-sm font-semibold tracking-wide text-ink-soft", className)}>{children}</p>;
}

export function Chip({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "green" | "honey"; className?: string }) {
  const t = { neutral: "bg-surface-2 text-ink-soft", green: "bg-primary-tint text-primary", honey: "bg-accent-tint text-accent-ink" }[tone];
  return <span className={cx("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold", t, className)}>{children}</span>;
}

export function TopBar({ title, back, right }: { title?: string; back?: string | true; right?: ReactNode }) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 bg-bg/85 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-xl flex items-center gap-2 px-3 h-14">
        {back ? (
          <button
            onClick={() => (back === true ? router.back() : router.push(back))}
            className="size-11 grid place-items-center rounded-full hover:bg-surface-2"
            aria-label="Back"
          >
            <Icon name="arrowLeft" />
          </button>
        ) : (
          <span className="w-2" />
        )}
        <h1 className="flex-1 font-sans text-base font-semibold truncate">{title}</h1>
        {right}
      </div>
    </header>
  );
}

export function Page({ children, className, nav = true }: { children: ReactNode; className?: string; nav?: boolean }) {
  return (
    <main className={cx("mx-auto max-w-xl px-5", nav ? "pb-32" : "pb-10", className)}>
      {children}
    </main>
  );
}

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/learn", label: "Learn", icon: "learn" },
  { href: "/practice", label: "Practise", icon: "practice" },
  { href: "/progress", label: "Progress", icon: "progress" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed bottom-0 inset-x-0 z-30 bg-surface/90 backdrop-blur-md border-t border-line pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto max-w-xl grid grid-cols-5">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex flex-col items-center gap-0.5 pt-2.5 pb-2 text-xs font-semibold transition-colors",
                  active ? "text-primary" : "text-ink-faint hover:text-ink",
                )}
              >
                <span className={cx("grid place-items-center h-8 w-14 rounded-full transition-colors", active && "bg-primary-tint")}>
                  <Icon name={t.icon} size={22} strokeWidth={active ? 2 : 1.75} />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** A soft flurry of leaves. Hidden entirely when reduced motion is on. */
export function LeafBurst({ show }: { show: boolean }) {
  const [leaves] = useState(() =>
    Array.from({ length: 14 }, (_, i) => ({
      left: 6 + ((i * 37) % 88),
      delay: (i % 7) * 0.09,
      drift: ((i % 5) - 2) * 18,
      spin: 160 + ((i * 53) % 200),
      size: 12 + (i % 4) * 4,
      tone: i % 3,
    })),
  );
  if (!show) return null;
  return (
    <div aria-hidden className="motion-hide pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {leaves.map((l, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={l.size}
          height={l.size}
          className="leaf absolute top-0"
          style={{
            left: `${l.left}%`,
            animationDelay: `${l.delay}s`,
            ["--drift" as string]: `${l.drift}px`,
            ["--spin" as string]: `${l.spin}deg`,
            color: l.tone === 0 ? "var(--primary)" : l.tone === 1 ? "var(--accent)" : "var(--m-leaf)",
          }}
        >
          <path d="M4 20c0-9 6-16 16-16 0 10-7 16-16 16z" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="grid place-items-center py-24" role="status" aria-label="Loading">
      <span className="size-8 rounded-full border-[3px] border-primary-tint border-t-primary animate-spin" />
    </div>
  );
}

/**
 * Next.js keeps recent pages alive (React Activity). Flows that should start
 * fresh on every visit (a practice session, a review) are wrapped in this:
 * state resets on link/push navigations but is restored on browser Back.
 */
export function FreshOnNavigate({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
