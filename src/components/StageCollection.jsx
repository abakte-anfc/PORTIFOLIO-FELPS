import React, { useState } from "react";
import { VideoCard } from "./VideoCard.jsx";

// Palco + lista: um vídeo grande e os nomes ao lado. Escolher um nome troca
// o vídeo com um efeito de cortina e já toca a prévia sem som.
export function StageCollection({ videos, title }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const current = videos[active] || videos[0];
  if (!current) return null;
  return (
    <div className="stage-collection">
      <div className="stage-frame" data-reel-enter>
        <VideoCard
          key={current.src || current.id}
          video={current}
          index={active}
          className="stage-reel"
          autoPreview={touched}
        />
      </div>
      <ol className="stage-list" aria-label={`Vídeos de ${title}`}>
        {videos.map((video, index) => (
          <li key={video.id || video.src || index}>
            <button
              type="button"
              className="stage-item"
              aria-pressed={index === active}
              onClick={() => {
                setTouched(true);
                setActive(index);
              }}
            >
              <span className="stage-n">{String(index + 1).padStart(2, "0")}</span>
              <span className="stage-t">{video.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
