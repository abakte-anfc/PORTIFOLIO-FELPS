import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const VideoModalContext = createContext({ open: null });

export function useVideoModal() {
  return useContext(VideoModalContext);
}

// Player em tela cheia, com som e controles. Fecha com ESC, clique no fundo
// ou no botão, e devolve o foco à moldura que o abriu.
export function VideoModalProvider({ children }) {
  const [video, setVideo] = useState(null);
  const returnFocus = useRef(null);
  const closeButton = useRef(null);
  const player = useRef(null);

  const open = useCallback((next, opener) => {
    document.querySelectorAll("video").forEach((element) => element.pause?.());
    returnFocus.current = opener || document.activeElement;
    setVideo(next);
  }, []);

  const close = useCallback(() => {
    player.current?.pause?.();
    setVideo(null);
    const target = returnFocus.current;
    returnFocus.current = null;
    target?.focus?.();
  }, []);

  useEffect(() => {
    if (!video) return;
    closeButton.current?.focus();
    if (player.current) player.current.muted = false;
    const onKey = (event) => event.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [video, close]);

  return (
    <VideoModalContext.Provider value={{ open }}>
      {children}
      {video && (
        <div
          className="video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={video.title}
          onClick={(event) => event.target === event.currentTarget && close()}
        >
          <button ref={closeButton} type="button" className="video-modal-close" onClick={close}>
            FECHAR ✕
          </button>
          <video
            ref={player}
            key={video.src}
            src={video.src}
            poster={video.poster || undefined}
            controls
            autoPlay
            playsInline
          />
        </div>
      )}
    </VideoModalContext.Provider>
  );
}
