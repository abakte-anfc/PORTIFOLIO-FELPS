import { useCallback, useEffect, useState } from "react";

// Só uma prévia toca por vez quando o disparo é por rolagem (toque).
let current = null;

const matches = (query) =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(query).matches;

export const prefersReducedMotion = () =>
  matches("(prefers-reduced-motion: reduce)");

// Prévia sem som: com mouse, toca ao passar por cima; com toque, toca
// quando a moldura está quase toda na tela. Nada toca sozinho para quem
// pede menos movimento.
export function useReelPreview(stageRef, videoRef, { enabled = true, auto = false } = {}) {
  const [playing, setPlaying] = useState(false);

  const play = useCallback(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion()) return;
    if (current && current !== video) current.pause();
    current = video;
    const started = video.play?.();
    if (started?.then) started.then(() => setPlaying(true)).catch(() => {});
    else setPlaying(true);
  }, [videoRef]);

  const pause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause?.();
    if (current === video) current = null;
    setPlaying(false);
  }, [videoRef]);

  useEffect(() => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!enabled || !stage || !video) return;
    const onPause = () => setPlaying(false);
    video.addEventListener("pause", onPause);
    if (auto) play();
    if (matches("(hover: hover)")) {
      stage.addEventListener("pointerenter", play);
      stage.addEventListener("pointerleave", pause);
      return () => {
        video.removeEventListener("pause", onPause);
        stage.removeEventListener("pointerenter", play);
        stage.removeEventListener("pointerleave", pause);
      };
    }
    if (typeof window.IntersectionObserver !== "function") {
      return () => video.removeEventListener("pause", onPause);
    }
    const observer = new window.IntersectionObserver(
      ([entry]) => (entry.intersectionRatio >= 0.6 ? play() : pause()),
      { threshold: [0, 0.6] },
    );
    observer.observe(stage);
    return () => {
      video.removeEventListener("pause", onPause);
      observer.disconnect();
    };
  }, [enabled, auto, play, pause, stageRef, videoRef]);

  return { playing, play, pause };
}
