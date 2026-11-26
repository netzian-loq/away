// A persistent, sitewide purple ambient wash behind all page content —
// a deep violet base gradient plus a few large blurred blobs with a slow
// CSS-only drift (no JS, cheap transform-only animation). Kept separate
// from each section's own local decorative blur blobs, which stay scoped
// to their own sections.
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
      {/* Base wash: violet at the top, near-black through the middle,
          purple again at the foot — reads as one deep purple room. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.11 0.04 290) 0%, oklch(0.075 0.02 290) 42%, oklch(0.095 0.035 290) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 50% -10%, oklch(0.26 0.14 289 / 0.5) 0%, transparent 60%)",
        }}
      />
      {/* The drift itself is declared in globals.css against `.aurora-a`…`-d`,
          not inline here. Inline styles sit above the whole cascade, so while
          the animation lived on the element nothing in the stylesheet could
          pause it for a fast scroll or hold it still on a phone without
          reaching for `!important`. */}
      <div
        className="aurora-blob aurora-a absolute -top-1/4 -left-1/4 h-[50rem] w-[50rem] rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.3 0.16 289 / 0.42) 0%, transparent 70%)",
        }}
      />
      <div
        className="aurora-blob aurora-b absolute top-1/3 -right-1/4 h-[46rem] w-[46rem] rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.27 0.14 292 / 0.34) 0%, transparent 70%)",
        }}
      />
      <div
        className="aurora-blob aurora-c absolute -bottom-1/4 left-1/3 hidden h-[46rem] w-[46rem] rounded-full blur-3xl sm:block"
        style={{
          background: "radial-gradient(circle, oklch(0.26 0.14 284 / 0.32) 0%, transparent 70%)",
        }}
      />
      {/* Fourth and third blobs are desktop-only: on a phone they overlap the
          other two almost entirely at that size, so they cost two more large
          blurred layers for a difference nobody can see. */}
      <div
        className="aurora-blob aurora-d absolute top-1/4 left-1/4 hidden h-[38rem] w-[38rem] rounded-full blur-3xl sm:block"
        style={{
          background: "radial-gradient(circle, oklch(0.3 0.15 290 / 0.22) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
