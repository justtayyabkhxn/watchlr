"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown, Lock, MonitorPlay, Play, RectangleHorizontal, X } from "lucide-react";
import type { TmdbSeasonDetails, TmdbSeasonSummary } from "@/types/tmdb";
import { tmdbImage } from "@/lib/media";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { LoadingMessage } from "@/components/ui/LoadingMessage";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLogWatch, type TitlePayload } from "@/features/library/hooks";

const SERVERS = [
  {
    id: "2embed",
    label: "Server 1",
    movie: (tmdbId: number) => `https://www.2embed.cc/embed/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://www.2embed.cc/embedtv/${tmdbId}&s=${season}&e=${episode}`,
  },
  {
    id: "vidsrc",
    label: "Server 2",
    movie: (tmdbId: number) => `https://vidsrc.su/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidsrc.su/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "videasy",
    label: "VidEasy",
    movie: (tmdbId: number) => `https://player.videasy.ws/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://player.videasy.ws/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidfast",
    label: "VidFast",
    movie: (tmdbId: number) => `https://vidfast.pro/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidfast.pro/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidlink",
    label: "VidLink",
    movie: (tmdbId: number) => `https://vidlink.pro/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidnest",
    label: "VidNest",
    movie: (tmdbId: number) => `https://vidnest.pro/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidnest.pro/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidzee",
    label: "Vidzee",
    movie: (tmdbId: number) => `https://player.vidzee.wtf/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://player.vidzee.wtf/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidbolt",
    label: "VidBolt",
    movie: (tmdbId: number) => `https://vidbolt.pro/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidbolt.pro/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidprime",
    label: "VidPrime",
    movie: (tmdbId: number) => `https://vidprime.top/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidprime.top/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vixsrc",
    label: "VixSrc",
    movie: (tmdbId: number) => `https://vixsrc.to/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vixsrc.to/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidsrcto",
    label: "VidSrc",
    movie: (tmdbId: number) => `https://vidsrc.to/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidsrc.to/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidcore",
    label: "VidCore",
    movie: (tmdbId: number) => `https://vidcore.org/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidcore.org/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidsrcwtf",
    label: "VidSrcWTF",
    movie: (tmdbId: number) => `https://vidsrc.wtf/api/1/movie/?id=${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidsrc.wtf/api/1/tv/?id=${tmdbId}&s=${season}&e=${episode}`,
  },
  {
    id: "vidy",
    label: "Vidy",
    movie: (tmdbId: number) => `https://www.vidy.st/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://www.vidy.st/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "atlantic",
    label: "Atlantic",
    movie: (tmdbId: number) => `https://embed.atlantic.st/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://embed.atlantic.st/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "cinelite",
    label: "CineLite",
    movie: (tmdbId: number) => `https://embed.cinelite.st/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://embed.cinelite.st/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidup",
    label: "VidUP",
    movie: (tmdbId: number) => `https://vidup.to/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidup.to/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidzen",
    label: "VidZen",
    movie: (tmdbId: number) => `https://vidzen.fun/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidzen.fun/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidgold",
    label: "VidGold",
    movie: (tmdbId: number) => `https://vidgold.net/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidgold.net/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "zxcstream",
    label: "ZXCSTREAM",
    movie: (tmdbId: number) => `https://zxcstream.cc/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://zxcstream.cc/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidstuck",
    label: "VidStuck",
    movie: (tmdbId: number) => `https://vidstuck.cc/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidstuck.cc/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "2embedstream",
    label: "2embed Stream",
    movie: (tmdbId: number) => `https://2embed.stream/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://2embed.stream/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "mapple",
    label: "Mapple",
    movie: (tmdbId: number) => `https://mappletv.uk/watch/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://mappletv.uk/watch/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "velarium",
    label: "Velarium",
    movie: (tmdbId: number) => `https://velarium.cc/en/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://velarium.cc/en/embed/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "vidly",
    label: "Vidly",
    movie: (tmdbId: number) => `https://vidly.pro/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://vidly.pro/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "111movies",
    label: "111Movies",
    movie: (tmdbId: number) => `https://111movies.net/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://111movies.net/tv/${tmdbId}/${season}/${episode}`,
  },
  {
    id: "0vidads",
    label: "0VIDADS",
    movie: (tmdbId: number) => `https://0vidads.top/embed/movie/${tmdbId}`,
    tv: (tmdbId: number, season: number, episode: number) =>
      `https://0vidads.top/embed/tv/${tmdbId}/${season}/${episode}`,
  },
] as const;

type SeasonLike = { season_number: number; episode_count: number };

/** Given a last-watched (season, episode), return the next episode to play,
 *  rolling into the next season when the current one is finished. Clamps to the
 *  finale at series end. `seasons` must be real seasons (no specials), in order. */
function nextEpisode(seasons: SeasonLike[], season: number, episode: number) {
  const idx = seasons.findIndex((s) => s.season_number === season);
  if (idx === -1) return { season, episode };
  if (episode < seasons[idx].episode_count) return { season, episode: episode + 1 };
  const next = seasons[idx + 1];
  if (next) return { season: next.season_number, episode: 1 };
  return { season, episode };
}

type ServerPickerProps = { server: number; onChange: (i: number) => void };

/** Phones: a sticker button that drops a scrollable list. The menu anchors to
 *  the nearest positioned ancestor, so side-by-side dropdowns each open at the
 *  full width of their row. */
function Dropdown({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly { id: string | number; label: string; note?: string }[];
  selected: number;
  onChange: (i: number) => void;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    // Open on the current option, not the top of a long list.
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (list && current) {
      list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2;
    }

    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="min-w-0 flex-1">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${options[selected]?.label}`}
        className="flex h-12 w-full items-center gap-2 rounded-2xl border-2 border-ink bg-accent-soft px-3.5 text-left text-sm font-black shadow-offset-sm transition-all duration-150 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
      >
        <span className="min-w-0 flex-1 truncate">{options[selected]?.label}</span>
        <ChevronDown
          className={`size-5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          aria-label={label}
          data-lenis-prevent
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto overscroll-contain rounded-2xl border-2 border-ink bg-card p-1.5 shadow-offset"
        >
          {options.map((o, i) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => {
                  onChange(i);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-pressed={selected === i}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold transition-colors ${
                  selected === i ? "bg-accent font-black" : "hover:bg-surface-hover active:bg-accent-soft"
                }`}
              >
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.note && (
                  <span className={`shrink-0 text-xs ${selected === i ? "" : "text-muted"}`}>
                    {o.note}
                  </span>
                )}
                {selected === i && <Check className="size-4 shrink-0" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Desktop: a printed tv-guide listing beside a "now on" tile. */
function ServerGuide({ server, onChange }: ServerPickerProps) {
  return (
    <div className="hidden gap-5 md:flex">
      <div className="flex w-40 shrink-0 flex-col justify-between rounded-2xl border-2 border-ink bg-accent-soft p-4">
        <div>
          <span className="grid size-10 -rotate-6 place-items-center rounded-xl border-2 border-ink bg-card shadow-offset-xs">
            <MonitorPlay className="size-5" aria-hidden />
          </span>
          <p className="mt-4 text-xs font-bold text-muted">now on</p>
          <p className="text-2xl font-black leading-tight tracking-tight wrap-anywhere">
            {SERVERS[server].label}
          </p>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold text-muted">stream broken?</p>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onChange((server + 1) % SERVERS.length)}
          >
            Try next
          </Button>
        </div>
      </div>

      <ul className="grid min-w-0 flex-1 grid-cols-3 gap-x-3">
        {SERVERS.map((s, i) => (
          <li key={s.id} className="min-w-0 border-b-2 border-dashed border-border py-0.5">
            <button
              type="button"
              onClick={() => onChange(i)}
              aria-pressed={server === i}
              className={`flex h-8 w-full items-center gap-1.5 rounded-full px-2 text-left text-xs transition-all duration-150 ${
                server === i
                  ? "-rotate-1 bg-ink font-black text-white shadow-offset-xs"
                  : "font-bold hover:translate-x-0.5 hover:bg-accent-soft active:scale-95"
              }`}
            >
              <span className={`w-4 shrink-0 tabular-nums ${server === i ? "text-accent" : "text-muted"}`}>
                {i + 1}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `children` sits beside the server dropdown on phones (the season dropdown). */
function ServerPicker({
  children,
  ...props
}: ServerPickerProps & { children?: React.ReactNode }) {
  return (
    <div role="group" aria-label="Server">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-black tracking-tight">Pick a server</h3>
        <span className="shrink-0 rotate-2 rounded-full border-2 border-ink bg-accent px-3 py-1 text-xs font-black shadow-offset-xs">
          {SERVERS.length} servers available
        </span>
      </div>
      <div className="relative flex gap-3 md:hidden">
        <Dropdown
          label="Server"
          options={SERVERS}
          selected={props.server}
          onChange={props.onChange}
        />
        {children}
      </div>
      <ServerGuide {...props} />
      <p className="mt-3 text-xs font-bold text-muted md:hidden">
        Stream broken? Try another one.
      </p>
    </div>
  );
}

function SignInGate({ title, backdrop }: { title: string; backdrop: string | null }) {
  const pathname = usePathname();

  return (
    <div className="absolute inset-0">
      {backdrop && (
        <Image
          src={backdrop}
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 640px"
          className="object-cover opacity-40"
        />
      )}
      <div className="absolute inset-0 grid place-items-center bg-ink/50 p-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid size-14 place-items-center rounded-full border-2 border-white/30 bg-ink/70">
            <Lock className="size-6 text-white" aria-hidden />
          </span>
          <p className="max-w-xs text-sm font-bold text-white">
            Sign in to watch {title}.
          </p>
          <Link
            href={`/login?from=${encodeURIComponent(pathname ?? "/")}`}
            className="rounded-full border-2 border-ink bg-accent px-5 py-2 text-sm font-black text-ink shadow-offset-xs transition-transform hover:scale-105"
          >
            Sign in to watch
          </Link>
        </div>
      </div>
    </div>
  );
}

function PlayerFrame({
  src,
  title,
  backdropPath,
  playing,
  onPlay,
  signedIn,
  frameless = false,
}: {
  src: string;
  title: string;
  backdropPath: string | null;
  playing: boolean;
  onPlay: () => void;
  signedIn: boolean;
  frameless?: boolean;
}) {
  const backdrop = tmdbImage(backdropPath, "w780");

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-ink ${
        frameless ? "" : "rounded-3xl border-2 border-border shadow-soft"
      }`}
    >
      {!signedIn ? (
        <SignInGate title={title} backdrop={backdrop} />
      ) : playing ? (
        <iframe
          src={src}
          title={`Watch ${title}`}
          scrolling="no"
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture; scripts; same-origin; forms; presentation"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Play ${title}`}
          className="group absolute inset-0"
        >
          {backdrop && (
            <Image
              src={backdrop}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 640px"
              className="object-cover opacity-60 transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-16 place-items-center rounded-full bg-accent shadow-lift transition-transform group-hover:scale-110">
              <Play className="ml-1 size-7 fill-ink" aria-hidden />
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-4 text-left">
            <span className="text-sm font-black text-white">{title}</span>
          </span>
        </button>
      )}
    </div>
  );
}

function TheatreToggle({
  theatre,
  onToggle,
}: {
  theatre: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={theatre}
      title={theatre ? "Exit theatre mode" : "Theatre mode"}
      className={`mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-black transition-colors ${
        theatre
          ? "border-ink bg-accent text-ink"
          : "border-border bg-card text-muted hover:border-accent hover:text-ink"
      }`}
    >
      <RectangleHorizontal className="size-4" aria-hidden />
      <span className="hidden sm:inline">Theatre</span>
    </button>
  );
}

/** Escape-to-exit + background scroll lock while theatre mode is active. */
function useTheatreMode(active: boolean, onExit: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onExit();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [active, onExit]);
}

/**
 * Wraps the player. The slot always reserves the inline 16:9 space so the page
 * never jumps when toggling theatre. Only classNames change between modes — the
 * DOM nodes (and the iframe) are never unmounted, so the stream keeps playing.
 * In theatre mode the player is lifted into a fixed, dimmed overlay and sized to
 * the largest 16:9 box that fits the viewport (letterboxed, not stretched).
 *
 * `fixed` is viewport-relative here because no ancestor establishes a containing
 * block for it (the page wrapper uses `overflow-x-clip`, not `transform`).
 */
function TheatreSlot({
  theatre,
  onExit,
  children,
}: {
  theatre: boolean;
  onExit: () => void;
  children: React.ReactNode;
}) {
  useTheatreMode(theatre, onExit);

  return (
    <div className="relative aspect-video w-full">
      {/* Backdrop: dims the page and click-to-exits in theatre mode. */}
      <div
        onClick={theatre ? onExit : undefined}
        className={
          theatre
            ? "fixed inset-0 z-[200] flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm sm:p-8"
            : "absolute inset-0"
        }
      >
        {/* Player box. In theatre it's a centered 16:9 box bounded by viewport
            height (max-w derived from 100vh minus the 4rem of vertical padding). */}
        <div
          onClick={theatre ? (e) => e.stopPropagation() : undefined}
          className={
            theatre
              ? "relative aspect-video w-full max-w-[calc((100vh-4rem)*16/9)] overflow-hidden rounded-2xl shadow-soft"
              : "relative size-full"
          }
        >
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit theatre mode"
            className={
              theatre
                ? "absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-ink/70 text-white transition-transform hover:scale-105"
                : "hidden"
            }
          >
            <X className="size-5" aria-hidden />
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}

export function MovieStreamPlayer({
  tmdbId,
  title,
  backdropPath,
  item,
}: {
  tmdbId: number;
  title: string;
  backdropPath: string | null;
  item: TitlePayload;
}) {
  const [playing, setPlaying] = useState(false);
  const [server, setServer] = useState(0);
  const [theatre, setTheatre] = useState(false);
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const logWatch = useLogWatch(item);
  const exitTheatre = useCallback(() => setTheatre(false), []);
  const rootRef = useRef<HTMLDivElement>(null);

  const startPlaying = () => {
    setPlaying(true);
    logWatch.mutate({ source: "stream" });
  };

  // Resume deep-link from Continue Watching: `?play=1` autoplays and scrolls
  // the player into view.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("play") === "1") {
      startPlaying();
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className="space-y-4">
      <SectionHeader
        overline="Stream it"
        title="Watch now"
        action={<TheatreToggle theatre={theatre} onToggle={() => setTheatre((t) => !t)} />}
      />

      <TheatreSlot theatre={theatre} onExit={exitTheatre}>
        <PlayerFrame
          src={SERVERS[server].movie(tmdbId)}
          title={title}
          backdropPath={backdropPath}
          playing={playing}
          onPlay={startPlaying}
          signedIn={signedIn}
          frameless={theatre}
        />
      </TheatreSlot>

      {signedIn && (
        <div className="rounded-3xl border-2 border-ink bg-card p-4 shadow-offset">
          <ServerPicker
            server={server}
            onChange={(i) => {
              setServer(i);
              setPlaying(true);
            }}
          />
        </div>
      )}
    </div>
  );
}

function EpisodeGrid({
  tvId,
  seasonNumber,
  episodeCount,
  episode,
  onPick,
}: {
  tvId: number;
  seasonNumber: number;
  episodeCount: number;
  episode: number;
  onPick: (n: number) => void;
}) {
  // Shares the ["season", ...] cache with the Seasons tracker below.
  const { data, isLoading } = useQuery({
    queryKey: ["season", tvId, seasonNumber],
    queryFn: async (): Promise<TmdbSeasonDetails> => {
      const res = await fetch(`/api/tv/${tvId}/season/${seasonNumber}`);
      if (!res.ok) throw new Error("Season unavailable");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div>
        <LoadingMessage context="detail" className="mb-3" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: Math.min(episodeCount, 8) }).map((_, i) => (
            <Skeleton key={i} index={i} className="h-11 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const episodes =
    data?.episodes?.map((ep) => ({ n: ep.episode_number, name: ep.name })) ??
    Array.from({ length: episodeCount }, (_, i) => ({ n: i + 1, name: "" }));

  return (
    <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
      {episodes.map((ep) => {
        const selected = ep.n === episode;
        const pad = String(ep.n).padStart(2, "0");
        return (
          <button
            key={ep.n}
            type="button"
            onClick={() => onPick(ep.n)}
            aria-pressed={selected}
            title={ep.name ? `E${pad} · ${ep.name}` : `Episode ${ep.n}`}
            className={`flex items-center gap-2 truncate rounded-xl border-2 px-3 py-2.5 text-left text-xs font-bold transition-colors ${
              selected
                ? "border-ink bg-accent text-ink shadow-offset-xs"
                : "border-border bg-background hover:border-accent"
            }`}
          >
            <span className={`shrink-0 font-black ${selected ? "" : "text-muted"}`}>
              E{pad}
            </span>
            <span className="truncate">{ep.name}</span>
            {selected && <Play className="ml-auto size-3.5 shrink-0 fill-ink" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}

export function TvStreamPlayer({
  tmdbId,
  title,
  backdropPath,
  seasons,
  item,
}: {
  tmdbId: number;
  title: string;
  backdropPath: string | null;
  seasons: TmdbSeasonSummary[];
  item: TitlePayload;
}) {
  const realSeasons = seasons.filter((s) => s.season_number > 0 && s.episode_count > 0);
  const [season, setSeason] = useState(realSeasons[0]?.season_number ?? 1);
  const [episode, setEpisode] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [server, setServer] = useState(0);
  const [theatre, setTheatre] = useState(false);
  const { status } = useSession();
  const signedIn = status === "authenticated";
  const logWatch = useLogWatch(item);
  const exitTheatre = useCallback(() => setTheatre(false), []);
  const rootRef = useRef<HTMLDivElement>(null);

  const startPlaying = (s: number, e: number) => {
    setPlaying(true);
    logWatch.mutate({ seasonNumber: s, episodeNumber: e, source: "stream" });
  };

  // Resume deep-link from Continue Watching: `?s=&e=` selects an episode, and
  // `resume=next` advances to the following one (rolling over seasons). Then
  // autoplay and scroll the player into view.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = Number(params.get("s"));
    const e = Number(params.get("e"));
    if (!s || !e) return;
    const target =
      params.get("resume") === "next" ? nextEpisode(realSeasons, s, e) : { season: s, episode: e };
    setSeason(target.season);
    setEpisode(target.episode);
    startPlaying(target.season, target.episode);
    rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickSeason = (n: number) => {
    setSeason(n);
    setEpisode(1);
  };

  const current = realSeasons.find((s) => s.season_number === season);
  const episodeCount = current?.episode_count ?? 1;

  if (realSeasons.length === 0) return null;

  return (
    <div ref={rootRef} className="space-y-4">
      <SectionHeader
        overline="Stream it"
        title="Watch now"
        action={<TheatreToggle theatre={theatre} onToggle={() => setTheatre((t) => !t)} />}
      />

      <TheatreSlot theatre={theatre} onExit={exitTheatre}>
        <PlayerFrame
          src={SERVERS[server].tv(tmdbId, season, episode)}
          title={`${title} · S${season} E${episode}`}
          backdropPath={backdropPath}
          playing={playing}
          onPlay={() => startPlaying(season, episode)}
          signedIn={signedIn}
          frameless={theatre}
        />
      </TheatreSlot>

      {signedIn && (
      <div className="space-y-4 rounded-3xl border-2 border-ink bg-card p-4 shadow-offset">
        <ServerPicker
          server={server}
          onChange={(i) => {
            setServer(i);
            setPlaying(true);
          }}
        >
          <Dropdown
            label="Season"
            options={realSeasons.map((s) => ({
              id: s.id,
              label: s.name,
              note: `${s.episode_count} eps`,
            }))}
            selected={realSeasons.findIndex((s) => s.season_number === season)}
            onChange={(i) => pickSeason(realSeasons[i].season_number)}
          />
        </ServerPicker>

        {/* Season tabs — phones get the dropdown above instead */}
        <div className="hidden gap-2 overflow-x-auto pb-1 md:flex" role="tablist" aria-label="Seasons">
          {realSeasons.map((s) => {
            const selected = s.season_number === season;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => pickSeason(s.season_number)}
                className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-xs font-black transition-colors ${
                  selected
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-background text-muted hover:border-accent"
                }`}
              >
                {s.name}
                <span className={`ml-1.5 ${selected ? "text-white/60" : "text-muted/70"}`}>
                  {s.episode_count}
                </span>
              </button>
            );
          })}
        </div>

        <EpisodeGrid
          tvId={tmdbId}
          seasonNumber={season}
          episodeCount={episodeCount}
          episode={episode}
          onPick={(n) => {
            setEpisode(n);
            startPlaying(season, n);
          }}
        />
      </div>
      )}
    </div>
  );
}
