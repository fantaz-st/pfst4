"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Hero.module.css";

/**
 * The client half of the Hero's background video (components/layout/Hero,
 * `video` prop): starts and stops the <video> Hero renders on the server,
 * and is its pause / play button (WCAG 2.2.2 — moving content that plays
 * on its own for more than 5 s needs a way to stop it).
 *
 * - Plays only while the hero is on screen; paused when scrolled away.
 * - Starts paused (poster only) for prefers-reduced-motion and for data
 *   saver; the button still lets those visitors play it.
 * - A visitor's pause sticks: scrolling back does not restart it.
 * React leaves `muted` out of the server HTML, so it is set here before
 * the first play().
 *
 * @param {{ labels: { pause: string, play: string } }} props
 */
export default function HeroVideo({ labels }) {
  const ref = useRef(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current?.closest("[data-hero]")?.querySelector("[data-hero-video]");
    if (!video) return undefined;
    video.muted = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = navigator.connection?.saveData === true;
    userPaused.current = reduce || saveData;

    const sync = () => setPlaying(!video.paused);
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused.current) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.removeEventListener("play", sync);
      video.removeEventListener("pause", sync);
    };
  }, []);

  const toggle = () => {
    const video = ref.current?.closest("[data-hero]")?.querySelector("[data-hero-video]");
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <button ref={ref} type="button" className={styles.videoControl} onClick={toggle} aria-label={playing ? labels.pause : labels.play}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        {playing ? <path d="M7 4h4v16H7zM13 4h4v16h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}
      </svg>
    </button>
  );
}
