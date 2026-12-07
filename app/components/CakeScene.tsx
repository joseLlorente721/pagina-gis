"use client";

import { useEffect, useRef } from "react";
import { createCakeView } from "../lib/createCake";
import type { SceneProps } from "../lib/types";

export default function CakeScene({ ornaments, sceneLabel, onPick, onReady }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const onPickRef = useRef(onPick);
  const onReadyRef = useRef(onReady);
  onPickRef.current = onPick;
  onReadyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const view = createCakeView(canvas, {
      ornaments,
      label: labelRef.current,
      onPick(id) {
        onPickRef.current(id);
      },
    });
    onReadyRef.current(view);
    return () => {
      view.dispose();
      onReadyRef.current(null);
    };
  }, [ornaments]);

  return (
    <div className="tree">
      <canvas
        ref={canvasRef}
        id="tree-canvas"
        role="application"
        tabIndex={0}
        aria-label={sceneLabel || "Un pastel de cumpleaños. Arrástralo para girarlo."}
      />
      <p ref={labelRef} className="front-label" hidden />
    </div>
  );
}
