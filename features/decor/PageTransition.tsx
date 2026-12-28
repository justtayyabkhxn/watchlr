/**
 * Entrance transition for page content. Lives in each route group's
 * template.tsx so it re-runs on every navigation while the group's
 * layout (navbar, footer) stays mounted and still.
 *
 * Pure CSS on purpose (`page-in` in globals.css). The previous framer-motion
 * version put `opacity: 0` into the server HTML and only lifted it once the
 * page had hydrated, so on a slow connection the whole page sat blank until
 * the JS bundle arrived. A CSS animation starts with the first paint.
 *
 * It animates `translate` rather than `transform` and does not fill forwards,
 * so nothing lingers afterwards: a leftover transform would make this wrapper
 * the containing block for fixed-position descendants and anchor overlays
 * (theatre mode) to it instead of the viewport.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
