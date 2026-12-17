"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType } from "react";
import Card from "./Card";
import CardBot from "./CardBot";
import FloorPresents from "./FloorPresents";
import TreeScene from "./TreeScene";
import { openDateFor, spanishDate, todayInBogota } from "../lib/calendar";
import { floorGifts, treeGiftIds } from "../lib/floor-gifts";
import { tree } from "../lib/content";
import type { Answers, GiftContent, Ornament, SceneProps, SceneView } from "../lib/types";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function starUnlocked(opened: Set<string>, ornaments: Ornament[]) {
  const starAt = ornaments.findIndex((ornament) => ornament.kind === "star");
  const required = starAt < 0 ? ornaments : ornaments.slice(0, starAt);
  return required.every((ornament) => opened.has(ornament.id));
}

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

interface Memory {
  id: number;
  src: string;
  left: string;
  size: number;
  duration: number;
  delay: number;
  top?: string;
  reduce: boolean;
}

function useMemories(enabled: boolean) {
  const [memories, setMemories] = useState<Memory[]>([]);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch("/api/photos")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { photos?: string[] } | null) => {
        if (cancelled) return;
        const photos = data?.photos?.filter(Boolean) ?? [];
        if (!photos.length) {
          setMemories([]);
          return;
        }
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const count = reduce ? Math.min(4, photos.length) : Math.max(6, Math.min(8, photos.length));
        setMemories(
          Array.from({ length: count }, (_, index) => ({
            id: index,
            src: photos[index % photos.length],
            left: `${4 + Math.random() * 88}%`,
            size: 74 + Math.random() * 48,
            duration: 18 + Math.random() * 16,
            delay: -Math.random() * 26,
            top: reduce ? `${10 + Math.random() * 68}%` : undefined,
            reduce,
          })),
        );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return memories;
}

function ArrowMark({ dir }: { dir: "left" | "right" }) {
  return (
    <svg className={`arrow-mark${dir === "right" ? " is-right" : ""}`} viewBox="0 0 92 36" aria-hidden="true">
      <path className="arrow-stem" d="M80 18H22" />
      <path className="arrow-leaf" d="M34 18c-8-11-18-11-26 0 8 11 18 11 26 0z" />
      <path className="arrow-vein" d="M20 9c7 4 10 7 12 9" />
      <path className="arrow-vein" d="M20 27c7-4 10-7 12-9" />
    </svg>
  );
}

export default function Gift({
  content = tree,
  Scene = TreeScene,
  storagePrefix = "tree",
}: {
  content?: GiftContent;
  Scene?: ComponentType<SceneProps>;
  storagePrefix?: string;
}) {
  const [catalog, setCatalog] = useState(content);
  const ornaments = catalog.ornaments;
  const her = (catalog.herName || "").trim();
  const noun = catalog.noun || "bola";
  const openedKey = `${storagePrefix}-opened`;
  const answersKey = `${storagePrefix}-answers`;
  const revealKey = `${storagePrefix}-reveal`;
  const lastKey = `${storagePrefix}-last`;

  const treeRef = useRef<SceneView | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const openedRef = useRef(new Set<string>());
  const indexRef = useRef(-1);
  const moveRef = useRef<(delta: number) => void>(() => {});
  const turnRef = useRef<(delta: number) => void>(() => {});
  const closeRef = useRef<() => void>(() => {});
  const browseRef = useRef(-1);

  const [opened, setOpened] = useState(() => new Set<string>());
  const [preview, setPreview] = useState(() => new Set<string>());
  const previewRef = useRef(new Set<string>());
  const [floorId, setFloorId] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [revealCount, setRevealCount] = useState(1);
  const [index, setIndex] = useState(-1);
  const [photoReady, setPhotoReady] = useState<boolean | null>(null);
  const [announce, setAnnounce] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [treeReady, setTreeReady] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [asHer, setAsHer] = useState(false);
  const openingRef = useRef(false);
  const adminRef = useRef(false);
  const asHerRef = useRef(false);
  adminRef.current = admin;
  asHerRef.current = asHer;
  const flakes = useSnowflakes();
  const memories = useMemories(storagePrefix === "tree");

  useEffect(() => {
    setCatalog(content);
  }, [content]);

  useEffect(() => {
    if (storagePrefix !== "tree") return;
    setAsHer(localStorage.getItem("tree-as-her") === "1");
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { ok?: boolean }) => setAdmin(Boolean(data.ok)))
      .catch(() => setAdmin(false));
  }, [storagePrefix]);

  useEffect(() => {
    if (storagePrefix !== "tree") return;
    let cancelled = false;
    fetch("/api/tree")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: GiftContent | null) => {
        if (!cancelled && data?.ornaments?.length) setCatalog(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [storagePrefix]);

  async function reloadTree() {
    const response = await fetch("/api/tree");
    if (!response.ok) return;
    const data = (await response.json()) as GiftContent;
    if (data.ornaments?.length) setCatalog(data);
  }

  useEffect(() => {
    const savedOpened = storagePrefix === "tree" ? new Set<string>() : new Set(readJson<string[]>(openedKey, []));
    openedRef.current = savedOpened;
    setOpened(savedOpened);
    setAnswers(readJson<Answers>(answersKey, {}));
    setRevealCount(Number(readJson<number>(revealKey, 1)) || 1);
    document.title = catalog.pageTitle || (her ? `Para ${her}` : "Para ti");
    setHydrated(true);
  }, [answersKey, catalog.pageTitle, her, openedKey, revealKey]);

  useEffect(() => {
    if (!hydrated || storagePrefix !== "tree") return;
    let cancelled = false;
    const genKey = `${storagePrefix}-opened-generation`;
    const migratedKey = `${storagePrefix}-opened-migrated`;
    (async () => {
      const response = await fetch("/api/opened", { cache: "no-store" });
      if (!response.ok || cancelled) return;
      const book = (await response.json()) as { ids: string[]; generation: number };
      const localGen = Number(localStorage.getItem(genKey) || 0);
      localStorage.setItem(migratedKey, "1");
      if (cancelled) return;
      if (book.generation < localGen) return;
      rememberOpened(book.ids, book.generation);
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [hydrated, openedKey, ornaments, storagePrefix]);

  useEffect(() => {
    if (!hydrated || storagePrefix !== "tree") return;
    let cancelled = false;
    (async () => {
      const response = await fetch("/api/letters", { cache: "no-store" });
      if (!response.ok || cancelled) return;
      const book = (await response.json()) as { answers?: Answers };
      const remote = book.answers || {};
      const local = readJson<Answers>(answersKey, {});
      const merged = { ...local, ...remote };
      if (cancelled) return;
      setAnswers(merged);
      localStorage.setItem(answersKey, JSON.stringify(merged));
      await Promise.all(
        Object.entries(local)
          .filter(([id, value]) => value && remote[id] !== value)
          .map(([id, value]) =>
            fetch("/api/letters", {
              method: "POST",
              cache: "no-store",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ id, value }),
            }).catch(() => undefined),
          ),
      );
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [answersKey, hydrated, storagePrefix]);

  useEffect(() => {
    if (storagePrefix !== "tree") return;
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      const ids = readJson<string[]>(openedKey, []);
      rememberOpened(ids);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [openedKey, storagePrefix]);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setPhotoReady(true);
    image.onerror = () => setPhotoReady(false);
    const photo = ornaments.find((ornament) => ornament.kind === "photo");
    image.src = photo?.personalPhoto || "/images/us.jpg";
  }, []);

  function shownOpened(real: Set<string>) {
    if (storagePrefix === "tree" && adminRef.current && !asHerRef.current) {
      return new Set([...real, ...previewRef.current]);
    }
    return real;
  }

  useEffect(() => {
    if (!hydrated || !treeRef.current) return;
    const view = treeRef.current;
    const shown = shownOpened(openedRef.current);
    view.setOpened(shown);
    view.setStarReady(starUnlocked(shown, ornaments));
    const current = indexRef.current >= 0 ? ornaments[indexRef.current] : null;
    if (current) {
      view.setCurrent(current.id);
      view.face(current.id, false);
    }
  }, [hydrated, treeReady, admin, asHer, preview, ornaments]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeRef.current();
        return;
      }
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      event.preventDefault();
      if (indexRef.current < 0) {
        turnRef.current(event.key === "ArrowRight" ? 1 : -1);
        return;
      }
      moveRef.current(event.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function playChime(kind: "star" | "locked" | "ball") {
    const Context = window.AudioContext;
    if (!Context) return;
    if (!audioRef.current) audioRef.current = new Context();
    const audio = audioRef.current;
    if (audio.state === "suspended") audio.resume();
    const notes = kind === "star" ? [523.25, 659.25, 783.99, 1046.5] : kind === "locked" ? [392, 329.63] : [659.25, 987.77];
    notes.forEach((frequency, noteIndex) => {
      const start = audio.currentTime + noteIndex * 0.11;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.05, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.75);
    });
  }

  function burst() {
    const pos = treeRef.current && treeRef.current.starClientPosition();
    if (!pos) return;
    for (let i = 0; i < 22; i += 1) {
      const spark = document.createElement("i");
      spark.className = "spark";
      const angle = (Math.PI * 2 * i) / 22;
      const distance = 46 + Math.random() * 74;
      spark.style.left = `${pos.x}px`;
      spark.style.top = `${pos.y}px`;
      spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
      document.body.appendChild(spark);
      window.setTimeout(() => spark.remove(), 900);
    }
  }

  function rememberOpened(ids: string[], generation?: number) {
    const next = new Set(ids);
    openedRef.current = next;
    setOpened(next);
    localStorage.setItem(openedKey, JSON.stringify([...next]));
    if (generation) localStorage.setItem(`${storagePrefix}-opened-generation`, String(generation));
    const view = treeRef.current;
    if (view) {
      const shown = shownOpened(next);
      view.setOpened(shown);
      view.setStarReady(starUnlocked(shown, ornaments));
    }
  }

  function accessBlock(ornament: Ornament, at: number) {
    if (storagePrefix !== "tree") {
      return ornament.kind === "star" && !starUnlocked(openedRef.current, ornaments) ? "star" : "";
    }
    if (adminRef.current && !asHerRef.current) return "";
    const opens = openDateFor(at, ornaments.length, ornament.id);
    if (opens > todayInBogota()) return "date";
    if (ornament.kind === "star" && !starUnlocked(openedRef.current, ornaments)) return "star";
    return "";
  }

  async function reveal(id: string, options: { quiet?: boolean } = {}) {
    setFloorId("");
    const ornament = ornaments.find((item) => item.id === id);
    if (!ornament) return "error" as const;
    const at = ornaments.findIndex((item) => item.id === id);
    const block = accessBlock(ornament, at);
    const starLocked = block !== "";

    const nextIndex = at;
    indexRef.current = nextIndex;
    setIndex(nextIndex);
    localStorage.setItem(lastKey, id);

    const view = treeRef.current;
    if (view) {
      view.setCurrent(id);
      view.face(id, !options.quiet);
    }

    if (!starLocked) {
      const previewing = storagePrefix === "tree" && adminRef.current && !asHerRef.current;
      if (previewing) {
        const nextPreview = new Set(previewRef.current);
        const firstTime = !nextPreview.has(id) && !openedRef.current.has(id);
        nextPreview.add(id);
        previewRef.current = nextPreview;
        setPreview(nextPreview);
        const view = treeRef.current;
        if (view) {
          const shown = shownOpened(openedRef.current);
          view.setOpened(shown);
          view.setStarReady(starUnlocked(shown, ornaments));
        }
        if (ornament.kind === "star" && firstTime && !options.quiet) burst();
        if (!options.quiet) playChime(ornament.kind === "star" ? "star" : "ball");
      } else {
        const nextOpened = new Set(openedRef.current);
        const firstTime = !nextOpened.has(id);
        nextOpened.add(id);
        rememberOpened([...nextOpened]);
        if (storagePrefix === "tree") {
          void fetch("/api/opened", {
            method: "POST",
            cache: "no-store",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ id }),
          })
            .then(async (response) => {
              if (!response.ok) return;
              const book = (await response.json()) as { ids: string[]; generation: number };
              const genKey = `${storagePrefix}-opened-generation`;
              const localGen = Number(localStorage.getItem(genKey) || 0);
              if (book.generation < localGen) return;
              rememberOpened(book.ids, book.generation);
            })
            .catch(() => undefined);
        }
        if (ornament.kind === "star" && firstTime && !options.quiet) burst();
        if (!options.quiet) playChime(ornament.kind === "star" ? "star" : "ball");
      }
    } else if (!options.quiet) {
      playChime("locked");
    }

    const spoken = `${ornament.label.charAt(0).toLowerCase()}${ornament.label.slice(1)}`;
    setAnnounce(block === "date" ? "Esta bola todavía no se abre." : starLocked ? catalog.waiting : `Abriste ${spoken}.`);
    return starLocked ? ("waiting" as const) : ("shown" as const);
  }

  async function open(id: string, options: { quiet?: boolean } = {}) {
    if (openingRef.current) return;
    openingRef.current = true;
    try {
      await reveal(id, options);
    } finally {
      openingRef.current = false;
    }
  }

  function closeCard() {
    indexRef.current = -1;
    setIndex(-1);
    setComposerOpen(false);
    const view = treeRef.current;
    if (view) view.setCurrent("");
  }
  closeRef.current = closeCard;

  function openFloor(id: string) {
    if (!id) {
      setFloorId("");
      return;
    }
    const gift = floorGifts.find((item) => item.id === id);
    if (gift?.ornamentId) {
      void open(gift.ornamentId);
      return;
    }
    closeCard();
    setFloorId(id);
  }

  function beginGift(id: string) {
    const gift = floorGifts.find((item) => item.id === id);
    if (!gift) return;
    const shut = !(storagePrefix === "tree" && admin && !asHer) && gift.opens > todayInBogota();
    const show = () => {
      if (gift.kind === "empty") return;
      if (gift.ornamentId) void open(gift.ornamentId);
      else openFloor(gift.id);
    };
    if (shut) {
      openFloor(gift.id);
      return;
    }
    const view = treeRef.current;
    if (!view) {
      show();
      return;
    }
    view.openGift(id, show);
  }

  function turn(delta: number) {
    const list = ornaments.filter((item) => item.kind !== "star" && !treeGiftIds.has(item.id));
    const view = treeRef.current;
    if (!list.length || !view) return;
    const cursor =
      browseRef.current < 0
        ? delta > 0
          ? 0
          : list.length - 1
        : (browseRef.current + delta + list.length) % list.length;
    browseRef.current = cursor;
    view.face(list[cursor].id, true);
  }
  turnRef.current = turn;

  async function move(delta: number) {
    if (openingRef.current || ornaments.length === 0) return;
    openingRef.current = true;
    try {
      const count = ornaments.length;
      const cursor =
        indexRef.current < 0
          ? delta > 0
            ? 0
            : count - 1
          : (indexRef.current + delta + count) % count;
      await reveal(ornaments[cursor].id);
    } finally {
      openingRef.current = false;
    }
  }
  moveRef.current = move;

  const ornament = index >= 0 ? ornaments[index] : null;
  const freePass = storagePrefix === "tree" && admin && !asHer;
  const opensOn = ornament && storagePrefix === "tree" ? openDateFor(index, ornaments.length, ornament.id) : "";
  const dateLocked = Boolean(ornament && opensOn && opensOn > todayInBogota() && !freePass);
  const locked = Boolean(
    ornament &&
      !dateLocked &&
      !freePass &&
      ornament.kind === "star" &&
      !starUnlocked(opened, ornaments),
  );
  const shownOpenedNow =
    storagePrefix === "tree" && admin && !asHer ? new Set([...opened, ...preview]) : opened;
  const found = ornaments.filter((item) => item.kind !== "star" && shownOpenedNow.has(item.id)).length;
  const steps = Math.max(ornaments.filter((item) => item.kind !== "star").length, 1);
  const progress = ornament
    ? `${ornament.label} · ${found} de ${steps}`
    : `Gíralo · ${found} de ${steps}`;

  return (
    <div className={catalog.sky === "birthday" ? "sky sky-birthday gift-sky" : "sky gift-sky"}>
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
      {memories.length > 0 && (
        <div className="memories" aria-hidden="true">
          {memories.map((memory) => (
            <figure
              key={memory.id}
              className={memory.reduce ? "memory is-still" : "memory"}
              style={{
                left: memory.left,
                width: memory.size,
                top: memory.top,
                animationDuration: memory.reduce ? undefined : `${memory.duration}s`,
                animationDelay: memory.reduce ? undefined : `${memory.delay}s`,
              }}
            >
              <img src={memory.src} alt="" />
            </figure>
          ))}
        </div>
      )}
      <p className="sr" role="status">
        {announce}
      </p>

      <div className="tree-links">
        <Link href="/" className="home-link">
          Menú
        </Link>
        {storagePrefix === "tree" ? (
          <Link href="/admin" className="home-link">
            Admin
          </Link>
        ) : null}
        {storagePrefix === "tree" && admin ? (
          <button
            type="button"
            className="home-link"
            onClick={() => {
              const next = !asHer;
              if (next) localStorage.setItem("tree-as-her", "1");
              else localStorage.removeItem("tree-as-her");
              setAsHer(next);
              closeCard();
            }}
          >
            {asHer ? "Ver como yo" : "Ver como ella"}
          </button>
        ) : null}
      </div>

      <header className="topbar">
        <p className="eyebrow">{catalog.welcome.kicker}</p>
        <h1>{her ? `Para ${her}` : "Para ti"}</h1>
        <p className="lede">{catalog.lede}</p>
      </header>

      <main className="stage">
        <div className="tree-col">
          <Scene
            ornaments={ornaments}
            sceneLabel={catalog.sceneLabel}
            interactiveGifts={storagePrefix === "tree"}
            onPick={(id) => {
              if (storagePrefix === "tree" && (id === "star" || floorGifts.some((gift) => gift.id === id))) {
                beginGift(id === "star" ? "christmas" : id);
                return;
              }
              void open(id);
            }}
            onReady={(view) => {
              treeRef.current = view;
              setTreeReady(Boolean(view));
            }}
          />
          {!ornament && !floorId ? (
            <div className={storagePrefix === "tree" ? "wander is-raised" : "wander"}>
              <button type="button" aria-label={`${noun.charAt(0).toUpperCase()}${noun.slice(1)} anterior`} onClick={() => turn(-1)}>
                <ArrowMark dir="left" />
              </button>
              <div className="wander-copy">
                <p>{progress}</p>
                <p className="keyhint">{catalog.hint}</p>
              </div>
              <button type="button" aria-label={`Siguiente ${noun}`} onClick={() => turn(1)}>
                <ArrowMark dir="right" />
              </button>
            </div>
          ) : null}
          {storagePrefix === "tree" ? (
            <FloorPresents
              gifts={floorGifts}
              activeId={floorId}
              answers={answers}
              locked={(gift) => !freePass && gift.opens > todayInBogota()}
              onOpen={openFloor}
              onSave={(id, value) => {
                const next = { ...answers, [id]: value };
                setAnswers(next);
                localStorage.setItem(answersKey, JSON.stringify(next));
                if (storagePrefix !== "tree") return;
                void fetch("/api/letters", {
                  method: "POST",
                  cache: "no-store",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ id, value }),
                }).catch(() => undefined);
              }}
            />
          ) : null}
        </div>

        {ornament ? (
          <div className="card-layer">
            <div ref={cardRef} className="card-sheet">
              <button type="button" className="card-close" aria-label="Cerrar" onClick={closeCard}>
                ×
              </button>
              <div className="card-scroll">
              <Card
                content={catalog}
                ornament={ornament}
                locked={locked || dateLocked}
                opensOn={dateLocked ? spanishDate(opensOn) : ""}
                answers={answers}
                revealCount={revealCount}
                photoReady={photoReady}
                starLit={starUnlocked(shownOpenedNow, ornaments)}
                index={index}
                onMove={move}
                onMissed={() => {
                  const missed = ornaments.find((item) => item.kind !== "star" && !openedRef.current.has(item.id));
                  if (missed) open(missed.id);
                }}
                onReveal={() => {
                  const next = Math.min(ornament?.items?.length || revealCount, revealCount + 1);
                  setRevealCount(next);
                  localStorage.setItem(revealKey, JSON.stringify(next));
                }}
                onChoose={(choice) => {
                  const next = { ...answers, choice };
                  setAnswers(next);
                  localStorage.setItem(answersKey, JSON.stringify(next));
                }}
                onSaveAnswer={async (id, value) => {
                  const next = { ...answers, [id]: value };
                  setAnswers(next);
                  localStorage.setItem(answersKey, JSON.stringify(next));
                  if (storagePrefix !== "tree") return true;
                  const response = await fetch("/api/letters", {
                    method: "POST",
                    cache: "no-store",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ id, value }),
                  }).catch(() => null);
                  return Boolean(response?.ok);
                }}
              />
              </div>
            </div>
          </div>
        ) : null}
        {storagePrefix === "tree" && admin && !asHer && composerOpen ? (
          <div className="card-layer">
            <div className="card-sheet">
              <button type="button" className="card-close" aria-label="Cerrar" onClick={() => setComposerOpen(false)}>
                ×
              </button>
              <div className="card-scroll">
                <CardBot onCreated={() => void reloadTree()} />
              </div>
            </div>
          </div>
        ) : null}
        {storagePrefix === "tree" && admin && !asHer ? (
          <button type="button" className="bot-link" onClick={() => setComposerOpen(true)}>
            Nueva bola
          </button>
        ) : null}
      </main>
    </div>
  );
}
