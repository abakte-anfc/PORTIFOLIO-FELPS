import React, { useEffect, useRef, useState } from "react";

const query = (q) =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(q).matches;

// Círculo "PLAY" que segue o mouse sobre as molduras de vídeo. Só com mouse
// e só para quem não pediu menos movimento.
export function PlayCursor() {
  const [enabled] = useState(
    () => query("(pointer: fine)") && !query("(prefers-reduced-motion: reduce)"),
  );
  const dot = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add("has-play-cursor");
    const move = (event) => {
      const element = dot.current;
      if (!element) return;
      element.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      const over = event.target?.closest?.(".reel-frame .has-video");
      element.classList.toggle("is-on", Boolean(over));
    };
    const hide = () => dot.current?.classList.remove("is-on");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    return () => {
      document.body.classList.remove("has-play-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={dot} className="play-cursor" aria-hidden="true">
      <span>PLAY</span>
    </div>
  );
}
