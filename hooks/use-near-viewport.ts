"use client";

import { useEffect, useRef, useState } from "react";

/* One observer for every card on the page. A home page mounts ~150 posters;
   an observer each would be 150 separate intersection computations a frame. */
const callbacks = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;

/* `scrollMargin` is what lets the margin reach inside a horizontal rail —
   `rootMargin` only grows the viewport, so without it a card just past a
   rail's right edge would not start loading until it was already on screen.
   Browsers without it fall back to mounting straight away and leaning on the
   image's native lazy loading, which is what the app did before this hook. */
const supported =
  typeof window !== "undefined" &&
  "IntersectionObserver" in window &&
  "scrollMargin" in IntersectionObserver.prototype;

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const cb = callbacks.get(entry.target);
        observer?.unobserve(entry.target);
        callbacks.delete(entry.target);
        cb?.();
      }
    },
    // about a screen-third ahead vertically, two cards ahead inside a rail
    { rootMargin: "400px 0px", scrollMargin: "0px 400px" } as IntersectionObserverInit,
  );
  return observer;
}

/**
 * Flips to true the first time the element comes near the viewport, and stays
 * true. Use it to hold back work (image requests, hooks, heavy children) for
 * content the user has not scrolled to yet.
 */
export function useNearViewport<T extends Element>(eager = false) {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(eager);

  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    if (!supported) {
      setNear(true);
      return;
    }
    const io = getObserver();
    callbacks.set(el, () => setNear(true));
    io.observe(el);
    return () => {
      io.unobserve(el);
      callbacks.delete(el);
    };
  }, [near]);

  return [ref, near] as const;
}
