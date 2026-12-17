"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChristmasGift } from "./Card";
import type { FloorGift } from "../lib/floor-gifts";
import { spanishDate } from "../lib/calendar";

const SPARKS = [
  { x: -28, y: -22, delay: "0s" },
  { x: 24, y: -26, delay: "0.04s" },
  { x: -8, y: -36, delay: "0.02s" },
  { x: 12, y: -18, delay: "0.08s" },
  { x: -20, y: -8, delay: "0.06s" },
  { x: 30, y: -10, delay: "0.03s" },
];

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
  const [openingId, setOpeningId] = useState("");
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const active = gifts.find((gift) => gift.id === activeId && gift.kind === "unwrap") || null;

  useEffect(() => {
    if (!openingId) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      const id = openingId;
      setOpeningId("");
      openRef.current(id);
    }, reduce ? 0 : 760);
    return () => window.clearTimeout(timer);
  }, [openingId]);

  return (
    <>
      <div className="floor-gifts">
        {gifts.map((gift) => {
          const shut = locked(gift);
          const opening = openingId === gift.id;
          return (
            <button
              key={gift.id}
              type="button"
              className={`floor-gift is-${gift.size} is-${gift.tone}${activeId === gift.id ? " is-current" : ""}${opening ? " is-opening" : ""}`}
              onClick={() => {
                if (openingId) return;
                if (shut) {
                  onOpen(gift.id);
                  return;
                }
                setOpeningId(gift.id);
              }}
              aria-label={shut ? `Regalo del ${spanishDate(gift.opens)}, todavía cerrado` : `Abrir el regalo del ${spanishDate(gift.opens)}`}
            >
              <span className="floor-lid">
                <span className="floor-bow" />
              </span>
              <span className="floor-box" />
              <span className="floor-day">{gift.label}</span>
              {opening
                ? SPARKS.map((spark) => (
                    <span
                      key={`${spark.x}-${spark.y}`}
                      className="floor-spark"
                      style={{ "--sx": `${spark.x}px`, "--sy": `${spark.y}px`, animationDelay: spark.delay } as CSSProperties}
                    />
                  ))
                : null}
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
              ) : (
                <ChristmasGift kicker={active.kicker || ""} title={active.title || ""} paragraphs={active.paragraphs || []} nav={null} />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
