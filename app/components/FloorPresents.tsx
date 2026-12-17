"use client";

import type { FloorGift } from "../lib/floor-gifts";
import { spanishDate } from "../lib/calendar";

export default function FloorPresents({
  gifts,
  activeId,
  locked,
  onOpen,
}: {
  gifts: FloorGift[];
  activeId: string;
  locked: (gift: FloorGift) => boolean;
  onOpen: (id: string) => void;
}) {
  const active = gifts.find((gift) => gift.id === activeId && gift.kind === "unwrap") || null;
  if (!active) return null;

  return (
    <div className="card-layer">
      <div className="card-sheet">
        <button type="button" className="card-close" aria-label="Cerrar" onClick={() => onOpen("")}>
          ×
        </button>
        <div className="card-scroll">
          {locked(active) ? (
            <article className="card">
              <p className="kicker">Todavía no</p>
              <h2>{spanishDate(active.opens)}</h2>
              <p>Este regalo se abre ese día. Hasta entonces se queda bajo el árbol.</p>
            </article>
          ) : (
            <article className="card">
              <p className="kicker">{active.kicker}</p>
              <h2>{active.title}</h2>
              {(active.paragraphs || []).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
