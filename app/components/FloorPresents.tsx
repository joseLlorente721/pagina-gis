"use client";

import type { FloorGift } from "../lib/floor-gifts";
import { spanishDate } from "../lib/calendar";

export default function FloorPresents({
  gifts,
  activeId,
  answers,
  locked,
  onOpen,
  onSave,
}: {
  gifts: FloorGift[];
  activeId: string;
  answers: Record<string, string>;
  locked: (gift: FloorGift) => boolean;
  onOpen: (id: string) => void;
  onSave: (id: string, value: string) => void;
}) {
  const active = gifts.find((gift) => gift.id === activeId && gift.kind !== "tree") || null;
  if (!active) return null;
  const redeemed = answers["coupon-date"] === "cobrado";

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
          ) : active.kind === "coupon" ? (
            <article className="card">
              <p className="kicker">{active.kicker}</p>
              <h2>{active.title}</h2>
              <div className="coupon-ticket">
                <p>Vale por una cita. El día, la hora y el plan los eliges tú.</p>
                <button type="button" className="solid" onClick={() => onSave("coupon-date", "cobrado")} disabled={redeemed}>
                  {redeemed ? "Cobrado" : "Cobrarlo"}
                </button>
              </div>
              {redeemed ? <p className="note">Cuando quieras. El día lo eliges tú.</p> : null}
            </article>
          ) : active.kind === "empty" ? null : (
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
