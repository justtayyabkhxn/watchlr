import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  body,
  cta,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  cta?: { href: string; label: string };
}) {
  return (
    <div className="group flex flex-col items-center gap-5 rounded-3xl border-2 border-ink bg-card px-6 py-8 text-center shadow-offset sm:flex-row sm:gap-6 sm:px-8 sm:py-7 sm:text-left">
      <span className="grid size-14 shrink-0 -rotate-6 place-items-center rounded-2xl border-2 border-ink bg-accent-soft shadow-offset-xs group-hover:animate-wiggle">
        <Icon className="size-6" strokeWidth={2.25} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-black tracking-tight">{title}</h3>
        <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-muted">{body}</p>
      </div>
      {cta && (
        <Link
          href={cta.href}
          className="shrink-0 rounded-full bg-ink px-6 py-2.5 text-sm font-bold text-white shadow-offset-sm transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-accent hover:text-ink hover:shadow-offset active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
        >
          {cta.label}
        </Link>
      )}
    </div>
  );
}
