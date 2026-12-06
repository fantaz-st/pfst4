"use client";

import { useGsap } from "./useGsap";
import { MEDIA } from "./gsap";

// Both as a share of a card's width.
// STEP — depth of the V per step towards the centre: 1 puts the neighbours
// a whole card lower than the outer pair and the centre two cards lower.
// BASE — extra rise every column gets, the outer pair included, so the
// whole grid moves faster than the page; the same for all, so it doesn't
// change the V or where the columns line up.
const STEP = 1;
const BASE = 0.6;

/**
 * Scroll motion for the homepage featured grid (features/home/FeaturedGrid),
 * desktop only (>1080px — below that the grid is a plain scroll strip).
 *
 * The grid's layout is flat (all columns aligned). The motion adds the V:
 * as the grid comes in from the bottom, each column starts lower by
 * (BASE + [data-depth] × STEP) × card width — the centre lowest — and rises
 * (scrubbed), each at its own steady speed, so that every column is in
 * line when the grid's centre reaches the viewport's centre — and keeps
 * rising at that speed past it, the centre column ending highest (an
 * inverted V) as the grid leaves at the top.
 *
 * Without motion (reduced motion, no JS) the grid is just flat.
 *
 * @param {{ gridId: string, count: number }} props
 *   count: cards in the grid; a change ("load more") rebuilds the trigger
 *   for the new height.
 */
export default function NewsCascadeMotion({ gridId, count }) {
  useGsap(
    ({ gsap }) => {
      const grid = document.getElementById(gridId);
      if (!grid) return;

      gsap.utils.toArray("[data-depth]", grid).forEach((column) => {
        const depth = Number(column.dataset.depth) || 0;
        // "top bottom" → "bottom top" is symmetric around "center center",
        // so a linear tween from +offset to -offset crosses 0 (aligned)
        // exactly when the grid is centred, at one steady speed throughout.
        const offset = () => (BASE + depth * STEP) * column.offsetWidth;
        gsap.fromTo(
          column,
          { y: offset },
          {
            y: () => -offset(),
            ease: "none",
            scrollTrigger: { trigger: grid, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );
      });
    },
    { media: MEDIA.aboveTablet, deps: [count] },
  );

  return null;
}
