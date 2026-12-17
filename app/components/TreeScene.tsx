"use client";

import { useEffect, useRef, useState } from "react";
import { createTreeView } from "../lib/createTree";
import type { SceneProps } from "../lib/types";

export default function TreeScene({ ornaments, sceneLabel, interactiveGifts, onPick, onReady }: SceneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const onPickRef = useRef(onPick);
  const onReadyRef = useRef(onReady);
  const [failed, setFailed] = useState(false);
  onPickRef.current = onPick;
  onReadyRef.current = onReady;
  const ornamentKey = ornaments.map((ornament) => `${ornament.id}:${ornament.color}:${ornament.label}`).join("|");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let view: ReturnType<typeof createTreeView> | null = null;
    let frame = 0;
    let timer = 0;
    let canvas = document.createElement("canvas");

    const prepare = (node: HTMLCanvasElement) => {
      node.id = "tree-canvas";
      node.tabIndex = 0;
      node.setAttribute("role", "application");
      node.setAttribute("aria-label", sceneLabel || "Un árbol de Navidad. Arrástralo para girarlo.");
    };
    prepare(canvas);
    host.replaceChildren(canvas);

    const start = (antialias: boolean, canRetry: boolean) => {
      if (cancelled) return;
      try {
        view = createTreeView(canvas, {
          ornaments,
          antialias,
          interactiveGifts,
          label: labelRef.current,
          onPick(id) {
            onPickRef.current(id);
          },
        });
        setFailed(false);
        onReadyRef.current(view);
      } catch (error) {
        console.error(error);
        view = null;
        if (!canRetry) {
          setFailed(true);
          onReadyRef.current(null);
          return;
        }
        const next = document.createElement("canvas");
        prepare(next);
        canvas.replaceWith(next);
        canvas = next;
        timer = window.setTimeout(() => start(false, false), 60);
      }
    };

    const firefox = /firefox/i.test(navigator.userAgent);
    frame = window.requestAnimationFrame(() => start(!firefox, true));
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      view?.dispose();
      canvas.remove();
      onReadyRef.current(null);
    };
    // The scene is built once per ornament layout. Letter text does not need a new WebGL context.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ornamentKey, interactiveGifts]);

  return (
    <div className="tree">
      <div ref={hostRef} className="tree-host" />
      <p ref={labelRef} className="front-label" hidden />
      {failed ? (
        <p className="tree-fallback">
          El árbol no pudo encenderse.{" "}
          <button type="button" onClick={() => window.location.reload()}>
            Recargar
          </button>
        </p>
      ) : null}
    </div>
  );
}
