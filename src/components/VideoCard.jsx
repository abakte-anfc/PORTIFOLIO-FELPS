import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { useVideoModal } from "./VideoModal.jsx";
import { useReelPreview } from "./useReelPreview.js";

function localMedia(value) {
  return typeof value === "string" &&
    /^\/(?!\/)[a-zA-Z0-9_./% -]+$/.test(value) &&
    !value.includes("..")
    ? value
    : "";
}

// Moldura vertical (ou quadrada): capa, prévia sem som e clique para abrir
// em tela cheia. Sem controles do navegador aqui.
export function VideoCard({
  video,
  index = 0,
  className = "",
  showCaption = true,
  autoPreview = false,
}) {
  const [failedSource, setFailedSource] = useState("");
  const stage = useRef(null);
  const player = useRef(null);
  const { open } = useVideoModal();
  const src = localMedia(video.src);
  const poster = localMedia(video.poster);
  const available = src && src !== failedSource;
  const { playing } = useReelPreview(stage, player, {
    enabled: Boolean(available),
    auto: autoPreview,
  });
  useEffect(() => {
    const element = player.current;
    const folder = element?.closest(".ftp-band-fold");
    if (!folder || typeof window.MutationObserver !== "function") return;
    const pauseWhenClosed = () => {
      if (folder.hidden) element.pause();
    };
    const observer = new window.MutationObserver(pauseWhenClosed);
    observer.observe(folder, { attributes: true, attributeFilter: ["hidden"] });
    pauseWhenClosed();
    return () => observer.disconnect();
  }, [available]);
  const shape = video.shape === "square" ? " reel-square" : "";
  return (
    <figure className={`video-card reel-frame${shape} ${className}`.trim()}>
      <div
        ref={stage}
        className={`video-stage ${available ? "has-video" : "video-reserved"}${playing ? " is-playing" : ""}`}
      >
        {available ? (
          <>
            {poster && <img className="reel-poster" src={poster} alt="" />}
            <video
              ref={player}
              key={src}
              src={src}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              onError={() => setFailedSource(src)}
            />
            {open && (
              <button
                type="button"
                className="reel-open"
                aria-label={`Assistir ${video.title} em tela cheia`}
                onClick={(event) =>
                  open({ src, poster, title: video.title }, event.currentTarget)
                }
              />
            )}
          </>
        ) : (
          <>
            <span className="video-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="video-abstract" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className="video-play" aria-hidden="true">
              <Play size={24} strokeWidth={1.4} />
            </span>
            <span className="video-status">Vídeo em breve</span>
          </>
        )}
        {showCaption && (
          <figcaption>
            <span>{video.title}</span>
            <span className="video-kind">
              VÍDEO <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </figcaption>
        )}
      </div>
      {video.description && (
        <p className="video-description">{video.description}</p>
      )}
    </figure>
  );
}
