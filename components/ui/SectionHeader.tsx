import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Editorial section header: tracked-out overline + oversized title. */
export function SectionHeader({
  overline,
  title,
  href,
  hrefLabel = "see all",
  action,
}: {
  overline: string;
  title: string;
  href?: string;
  hrefLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="overline-track text-accent">{overline}</p>
        <h2 className="text-offset mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          {title}
        </h2>
      </div>
      {action}
      {href && (
        <Link
          href={href}
          className="group mb-1 inline-flex shrink-0 rotate-1 items-center gap-1 rounded-full border-2 border-ink bg-card px-3.5 py-1.5 text-xs font-black shadow-offset-xs transition-all duration-150 hover:-translate-x-px hover:-translate-y-px hover:rotate-0 hover:bg-accent-soft hover:shadow-offset-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          {hrefLabel}
          <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
