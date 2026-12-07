"use client";

import { useEffect, useRef, useState } from "react";

const SRC = "/music/last-christmas.mp3";

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const audio = new Audio(SRC);
    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = "none";
    const markMissing = () => setMissing(true);
    audio.addEventListener("error", markMissing);
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeEventListener("error", markMissing);
      audioRef.current = null;
    };
  }, []);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio || missing) return;
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      if (audio.error) setMissing(true);
    }
  }

  const label = missing ? "Falta la canción" : playing ? "Pausar" : "Last Christmas";

  return (
    <button
      type="button"
      className="music-toggle"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={missing ? "Falta el archivo de Last Christmas" : playing ? "Pausar Last Christmas" : "Poner Last Christmas"}
      disabled={missing}
    >
      {label}
    </button>
  );
}
