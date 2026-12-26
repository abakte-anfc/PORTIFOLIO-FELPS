import React from "react";

// Letreiro inclinado que corre entre as seções. Decorativo: escondido de
// leitores de tela e parado para quem pede menos movimento (via CSS).
export function Marquee({ words = [] }) {
  const line = words.flatMap((word, index) => [
    <span key={`w${index}`}>{word}</span>,
    <i key={`s${index}`}>✳</i>,
  ]);
  const half = (
    <span className="marquee-half">
      {line}
      {line.map((node) => React.cloneElement(node, { key: `${node.key}b` }))}
    </span>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {half}
        {half}
      </div>
    </div>
  );
}
