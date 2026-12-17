"use client";

import { ChristmasGift } from "./Card";
import type { FloorGift } from "../lib/floor-gifts";
import { spanishDate } from "../lib/calendar";

export default function FloorPresents({
  gifts,
  activeId,
  locked,
  redeemed,
  onOpen,
  onRedeem,
}: {
  gifts: FloorGift[];
  activeId: string;
  locked: (gift: FloorGift) => boolean;
  redeemed: boolean;
  onOpen: (id: string) => void;
  onRedeem: () => void;
}) {
  const active = gifts.find((gift) => gift.id === activeId) || null;

  return (
    <>
      <div className="floor-gifts">
        {gifts.map((gift) => {
          const shut = locked(gift);
          return (
            <button
              key={gift.id}
              type="button"
              className={`floor-gift is-${gift.size} is-${gift.tone}${activeId === gift.id ? " is-current" : ""}`}
              onClick={() => onOpen(gift.id)}
              aria-label={shut ? `Regalo del ${spanishDate(gift.opens)}, todavía cerrado` : `Abrir el regalo del ${spanishDate(gift.opens)}`}
            >
              <span className="floor-lid">
                <span className="floor-bow" />
              </span>
              <span className="floor-box" />
              <span className="floor-day">{gift.label}</span>
            </button>
          );
        })}
      </div>
      {active ? (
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
              ) : active.kind === "unwrap" ? (
                <ChristmasGift kicker={active.kicker} title={active.title} paragraphs={active.paragraphs} nav={null} />
              ) : active.kind === "coupon" ? (
                <article className="card kind-coupon">
                  <p className="kicker">{active.kicker}</p>
                  <h2>{active.title}</h2>
                  {active.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <div className="coupon-ticket">
                    <p>Vale por una cita</p>
                    <button type="button" className="solid" onClick={onRedeem} disabled={redeemed}>
                      {redeemed ? "Cobrado" : "Cobrarlo"}
                    </button>
                  </div>
                  {redeemed ? <p className="note">Cuando quieras. El día lo eliges tú.</p> : null}
                </article>
              ) : (
                <article className="card">
                  <p className="kicker">{active.kicker}</p>
                  <h2>{active.title}</h2>
                  {active.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </article>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
