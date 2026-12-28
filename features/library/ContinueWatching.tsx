"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PlayCircle, X } from "lucide-react";
import { tmdbImage } from "@/lib/media";
import { PosterSkeleton } from "@/components/ui/Skeleton";
import { LoadingMessage } from "@/components/ui/LoadingMessage";
import { EmptyState } from "@/components/ui/EmptyState";
import { QueryError } from "@/components/ui/QueryError";

interface HistoryEntry {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  seasonNumber: number | null;
  episodeNumber: number | null;
  watchedAt: string;
  /** true = came from the stream player (has a resume point); false = the
   *  user marked it "watching" in their library. */
  fromStream: boolean;
}

interface WatchingEntry {
  tmdbId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  updatedAt: string;
}

function timeAgo(iso: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ContinueWatching() {
  const qc = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["history", "continue-watching"],
    queryFn: async (): Promise<{ entries: Omit<HistoryEntry, "fromStream">[] }> => {
      const res = await fetch("/api/history?source=stream");
      if (!res.ok) throw new Error("Failed to load watch history");
      return res.json();
    },
  });

  // Titles manually marked "watching" belong here too — same concept the
  // home rail shows, so the two surfaces agree.
  const {
    data: watching,
    isLoading: watchingLoading,
    isError: watchingError,
    refetch: refetchWatching,
  } = useQuery({
    queryKey: ["library", "watching"],
    queryFn: async (): Promise<{ entries: WatchingEntry[] }> => {
      const res = await fetch("/api/library?status=watching");
      if (!res.ok) throw new Error("Failed to load library");
      return res.json();
    },
  });

  // Finished titles keep their stream-play markers, but the user is done with
  // them — pull the completed shelf so we can drop those from the list below.
  const {
    data: completed,
    isLoading: completedLoading,
    isError: completedError,
    refetch: refetchCompleted,
  } = useQuery({
    queryKey: ["library", "completed"],
    queryFn: async (): Promise<{ entries: WatchingEntry[] }> => {
      const res = await fetch("/api/library?status=completed");
      if (!res.ok) throw new Error("Failed to load library");
      return res.json();
    },
  });

  const remove = useMutation({
    mutationFn: async (e: HistoryEntry) => {
      // Dismissing removes only what put the card here: the stream play
      // markers, or the "watching" shelf entry. Never the user's manually
      // logged watch history.
      if (e.fromStream) {
        await fetch(
          `/api/history?tmdbId=${e.tmdbId}&mediaType=${e.mediaType}&source=stream`,
          { method: "DELETE" },
        );
      } else {
        await fetch(`/api/library?tmdbId=${e.tmdbId}&mediaType=${e.mediaType}`, {
          method: "DELETE",
        });
      }
    },
    onSuccess: (_data, e) => {
      qc.invalidateQueries({ queryKey: ["history"] });
      qc.invalidateQueries({ queryKey: ["library"] });
      qc.invalidateQueries({ queryKey: ["library-status", e.mediaType, e.tmdbId] });
      qc.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });

  if (isLoading || watchingLoading || completedLoading) {
    return (
      <div>
        <LoadingMessage context="library" className="mb-5" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <PosterSkeleton key={i} index={i} className="w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || watchingError || completedError) {
    return (
      <QueryError
        what="where you left off"
        onRetry={() => Promise.all([refetch(), refetchWatching(), refetchCompleted()])}
      />
    );
  }

  // Merge stream plays with "watching"-shelf titles, newest activity first,
  // one card per title (stream entries win — they carry the resume point).
  const merged: HistoryEntry[] = [
    ...(data?.entries ?? []).map((e) => ({ ...e, fromStream: true })),
    ...(watching?.entries ?? []).map((w) => ({
      tmdbId: w.tmdbId,
      mediaType: w.mediaType,
      title: w.title,
      posterPath: w.posterPath,
      seasonNumber: null,
      episodeNumber: null,
      watchedAt: w.updatedAt,
      fromStream: false,
    })),
  ];
  const completedKeys = new Set(
    (completed?.entries ?? []).map((e) => `${e.mediaType}-${e.tmdbId}`),
  );
  const seen = new Set<string>();
  const entries = merged
    .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime())
    .filter((e) => {
      const key = `${e.mediaType}-${e.tmdbId}`;
      if (seen.has(key) || completedKeys.has(key)) return false;
      seen.add(key);
      return true;
    });

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={PlayCircle}
        title="Nothing in progress"
        body="Hit play on any movie or show — or mark one as watching — and it'll land here so you can pick up where you left off."
        cta={{ href: "/search", label: "Find something to watch" }}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {entries.map((e) => {
        const poster = tmdbImage(e.posterPath, "w342");
        const isEpisode =
          e.mediaType === "tv" && e.seasonNumber != null && e.episodeNumber != null;
        const episodeLabel = isEpisode ? `S${e.seasonNumber} E${e.episodeNumber}` : null;
        // Resume deep-links: TV jumps to the *next* episode (the player rolls
        // over season boundaries); movies just autoplay where they left off.
        const href = isEpisode
          ? `/tv/${e.tmdbId}?s=${e.seasonNumber}&e=${e.episodeNumber}&resume=next`
          : e.mediaType === "movie" && e.fromStream
            ? `/movie/${e.tmdbId}?play=1`
            : `/${e.mediaType}/${e.tmdbId}`;
        return (
          <div key={`${e.mediaType}-${e.tmdbId}`} className="group/entry relative">
            <Link href={href} prefetch={false}>
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border-2 border-border bg-border shadow-soft transition-[border-color,box-shadow] duration-200 group-hover/entry:border-ink group-hover/entry:shadow-offset-sm">
                {poster && (
                  <Image
                    src={poster}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 45vw, 210px"
                    className="object-cover"
                  />
                )}
                <span className="absolute inset-0 grid place-items-center bg-ink/0 transition-colors group-hover/entry:bg-ink/40">
                  <PlayCircle className="size-10 text-white opacity-0 transition-opacity group-hover/entry:opacity-100" aria-hidden />
                </span>
              </div>
              <p className="mt-2 line-clamp-1 text-sm font-bold">{e.title}</p>
              <p className="text-xs font-bold text-muted">
                {[episodeLabel, timeAgo(e.watchedAt)].filter(Boolean).join(" · ")}
              </p>
            </Link>
            <button
              type="button"
              onClick={() => remove.mutate(e)}
              aria-label={`Remove ${e.title} from continue watching`}
              className="absolute -left-2 -top-2 z-10 grid size-8 place-items-center rounded-full border-2 border-ink bg-card text-muted opacity-0 shadow-offset-xs transition-all hover:text-ink focus-visible:opacity-100 group-hover/entry:opacity-100"
            >
              <X className="size-4" strokeWidth={3} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
