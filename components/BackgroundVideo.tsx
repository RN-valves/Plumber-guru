"use client";

import { useEffect, useRef, useState } from "react";

interface BackgroundVideoProps {
  src: string;
  poster?: string;
  className?: string;
  /** Defer loading video bytes until the container approaches the viewport */
  lazy?: boolean;
}

/**
 * Performance-optimized ambient background video:
 * - Auto-pauses when scrolled out of the viewport (IntersectionObserver)
 * - Auto-pauses when the browser tab is hidden (visibilitychange)
 * - Respects prefers-reduced-motion (displays poster only)
 * - Supports lazy loading for below-the-fold sections (zero initial network cost)
 */
export function BackgroundVideo({
  src,
  poster,
  className = "",
  lazy = false,
}: BackgroundVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isVisibleRef = useRef(false);
  const [activeSrc, setActiveSrc] = useState<string | undefined>(lazy ? undefined : src);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure iOS Safari recognizes muted/inline playback after SSR hydration
    video.defaultMuted = true;
    video.muted = true;
    video.setAttribute("webkit-playsinline", "true");

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncPlayback = () => {
      if (!video) return;
      if (motionQuery.matches || document.hidden || !isVisibleRef.current) {
        if (!video.paused) video.pause();
        return;
      }
      if (!video.src) return;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay may be blocked by strict power-saving policies; poster remains visible.
        });
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setActiveSrc((prev) => prev ?? src);
        }
        syncPlayback();
      },
      { rootMargin: lazy ? "280px 0px" : "120px 0px", threshold: 0.01 }
    );

    observer.observe(video);
    video.addEventListener("canplay", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    motionQuery.addEventListener("change", syncPlayback);

    return () => {
      observer.disconnect();
      video.removeEventListener("canplay", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      motionQuery.removeEventListener("change", syncPlayback);
      if (!video.paused) video.pause();
    };
  }, [lazy, src]);

  return (
    <video
      ref={videoRef}
      src={activeSrc}
      autoPlay
      loop
      muted
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      preload={lazy ? "none" : "metadata"}
      poster={poster}
      aria-hidden="true"
      className={className}
    />
  );
}
