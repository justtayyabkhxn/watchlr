"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MessageCircle } from "lucide-react";

/**
 * The hero's primary action: ask the question the whole product answers.
 * Whatever is typed becomes the opening line of the /tonight conversation
 * (the same `?q=` seed the mood cards use); an empty submit just opens it.
 */
export function HeroAsk() {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const seed = q.trim();
        router.push(seed ? `/tonight?q=${encodeURIComponent(seed)}` : "/tonight");
      }}
      className="group mt-8 flex max-w-md items-center rounded-full border-2 border-ink bg-card pl-4 shadow-offset-sm transition-all duration-150 focus-within:-translate-x-0.5 focus-within:-translate-y-0.5 focus-within:shadow-offset"
    >
      <MessageCircle
        className="size-5 shrink-0 text-muted transition-colors duration-150 group-focus-within:text-accent"
        strokeWidth={2.5}
        aria-hidden
      />
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="psst… what are we watching tonight?"
        aria-label="ask what to watch tonight"
        enterKeyHint="go"
        className="h-13 min-w-0 flex-1 bg-transparent px-3 text-sm font-bold placeholder:font-semibold placeholder:text-muted focus:outline-none"
      />
      <button
        type="submit"
        aria-label="ask"
        className="m-1.5 grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-accent transition-all duration-150 hover:-rotate-12 hover:bg-accent-soft active:scale-90"
      >
        <ArrowRight className="size-4.5" strokeWidth={2.75} aria-hidden />
      </button>
    </form>
  );
}
