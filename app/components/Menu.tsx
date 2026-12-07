"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Snowflake {
  id: number;
  left: string;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  top?: string;
  reduce: boolean;
}

function useSnowflakes() {
  const [flakes, setFlakes] = useState<Snowflake[]>([]);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = reduce ? 18 : 48;
    setFlakes(
      Array.from({ length: count }, (_, index) => ({
        id: index,
        left: `${Math.random() * 100}%`,
        size: 2 + Math.random() * 3.2,
        opacity: 0.25 + Math.random() * 0.6,
        duration: 9 + Math.random() * 14,
        delay: -Math.random() * 20,
        top: reduce ? `${Math.random() * 100}%` : undefined,
        reduce,
      })),
    );
  }, []);
  return flakes;
}

export default function Menu() {
  const flakes = useSnowflakes();

  return (
    <div className="sky menu-sky">
      <div className="snow" aria-hidden="true">
        {flakes.map((flake) => (
          <span
            key={flake.id}
            className="flake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              top: flake.top,
              animationDuration: flake.reduce ? undefined : `${flake.duration}s`,
              animationDelay: flake.reduce ? undefined : `${flake.delay}s`,
            }}
          />
        ))}
      </div>

      <header className="topbar menu-letter">
        <p className="eyebrow">Para Gis</p>
        <h1>
          Para el amor
          <br />
          de mi vida
        </h1>
        <div className="dedication">
          <p>
            Esta página es para ti. Te dedico todo esto para que sepas lo mucho que te amo, y para que esta Navidad la pases muy bien.
          </p>
          <p>
            No hace falta verlo todo de una vez. El árbol está ahí cuando quieras. Cada bola es algo pequeño que te habría dado en persona.
          </p>
          <p>Pásala bonito. Te amo.</p>
          <p className="sign">Jose</p>
        </div>
      </header>

      <main className="menu-wrap">
        <Link href="/christmas" className="menu-card tone-blue">
          <div className="menu-top">
            <span className="menu-pill">Navidad</span>
            <span className="menu-index">01</span>
          </div>
          <svg className="menu-mark" viewBox="0 0 64 64" aria-hidden="true">
            <polygon points="32,6 39,18 25,18" fill="#ffe14a" />
            <polygon points="32,14 52,34 12,34" fill="#32c46c" />
            <polygon points="32,24 56,46 8,46" fill="#1eae58" />
            <polygon points="32,34 60,58 4,58" fill="#148a45" />
          </svg>
          <h2>El árbol</h2>
          <p>Gíralo. Abre las bolas. La estrella espera al final.</p>
          <span className="menu-open">Abrir →</span>
        </Link>
        <button type="button" className="menu-card tone-ink is-locked" disabled>
          <div className="menu-top">
            <span className="menu-pill">Cerrado</span>
            <span className="menu-index">02</span>
          </div>
          <svg className="menu-mark" viewBox="0 0 64 64" aria-hidden="true">
            <ellipse cx="32" cy="56" rx="24" ry="5" fill="#5a3048" />
            <rect x="10" y="40" width="44" height="14" rx="4" fill="#e89ab8" />
            <rect x="16" y="28" width="32" height="14" rx="4" fill="#fff0f5" />
            <rect x="22" y="18" width="20" height="12" rx="3" fill="#f4b4cc" />
            <line x1="26" y1="18" x2="26" y2="10" stroke="#f2a8c4" strokeWidth="2" />
            <line x1="32" y1="16" x2="32" y2="6" stroke="#ffd6e8" strokeWidth="2" />
            <line x1="38" y1="18" x2="38" y2="10" stroke="#f2a8c4" strokeWidth="2" />
            <circle cx="26" cy="8" r="2.2" fill="#ff8aa0" />
            <circle cx="32" cy="4" r="2.6" fill="#ffe4f0" />
            <circle cx="38" cy="8" r="2.2" fill="#ff8aa0" />
          </svg>
          <h2>El pastel</h2>
          <p>Cerrado por ahora.</p>
          <span className="menu-open">Espera</span>
        </button>
      </main>
    </div>
  );
}
