import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const VideoModalContext = createContext({ open: null });

export function useVideoModal() {
  return useContext(VideoModalContext);
}

// Player em tela cheia, com som e controles. Fecha com ESC, clique no fundo
// ou no botão, e devolve o foco à moldura que o abriu.
export function VideoModalProvider({ children }) {
  const [video, setVideo] = useState(null);
  const [failed, setFailed] = useState(false);
  const returnFocus = useRef(null);
  const closeButton = useRef(null);
  const player = useRef(null);

  const open = useCallback((next, opener) => {
    document.querySelectorAll("video").forEach((element) => element.pause?.());
    returnFocus.current = opener || document.activeElement;
    setFailed(false);
    setVideo(next);
  }, []);

  const close = useCallback(() => {
    player.current?.pause?.();
    setVideo(null);
  }, []);

  useEffect(() => {
    if (!video) {
      // Só depois que a página deixa de ser inerte o foco pode voltar.
      const target = returnFocus.current;
      returnFocus.current = null;
      target?.focus?.();
      return;
    }
    closeButton.current?.focus();
    if (player.current) player.current.muted = false;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && close();
    document.addEventListener("keydown", onKey, true);
    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey, true);
    };
  }, [video, close]);

  return (
    <VideoModalContext.Provider value={{ open }}>
      <div className="video-modal-page" inert={video ? true : undefined}>
        {children}
      </div>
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
          {failed ? (
            <p className="video-modal-missing">Vídeo em breve</p>
          ) : (
            <video
              ref={player}
              key={video.src}
              src={video.src}
              poster={video.poster || undefined}
              controls
              autoPlay
              playsInline
              onError={() => setFailed(true)}
            />
          )}
        </div>
      )}
    </VideoModalContext.Provider>
  );
}
