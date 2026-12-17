"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { tree } from "../lib/content";
import type { Answers, GiftContent, Ornament, Question } from "../lib/types";

const her = (tree.herName || "").trim();
const you = (tree.yourName || "").trim();

export function fill(text: string) {
  return String(text || "")
    .replaceAll("{her}", her)
    .replaceAll("{you}", you)
    .trim();
}

function StoryInk({ text }: { text: string }) {
  const mark = "amarla con todo su corazón";
  const at = text.indexOf(mark);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="story-ink">{mark}</span>
      {text.slice(at + mark.length)}
    </>
  );
}

const SPARKS = [
  { x: -70, y: -18, delay: "0s", star: true },
  { x: 64, y: -30, delay: "0.04s", star: false },
  { x: -24, y: -64, delay: "0.02s", star: true },
  { x: 28, y: -72, delay: "0.08s", star: false },
  { x: -78, y: 16, delay: "0.06s", star: false },
  { x: 76, y: 8, delay: "0.03s", star: true },
  { x: -46, y: -42, delay: "0.1s", star: false },
  { x: 48, y: -14, delay: "0.05s", star: true },
  { x: 6, y: -78, delay: "0.07s", star: false },
  { x: -10, y: 28, delay: "0.09s", star: true },
];

const BURSTS = [
  { x: "18%", rise: "-210px", delay: "0s", color: "#ffe08a" },
  { x: "72%", rise: "-240px", delay: "0.85s", color: "#fda4af" },
  { x: "46%", rise: "-180px", delay: "1.55s", color: "#9ad7ff" },
];
const RAYS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

function NewYear({ kicker, title, paragraphs, nav }: { kicker: string; title: string; paragraphs: string[]; nav: ReactNode }) {
  return (
    <article className="card kind-year">
      <div className="fireworks" role="img" aria-label="Fuegos artificiales de fin de año">
        {BURSTS.map((burst) => (
          <span
            key={burst.x}
            className="burst"
            style={{ "--x": burst.x, "--rise": burst.rise, "--d": burst.delay, "--c": burst.color } as CSSProperties}
          >
            <span className="rocket" />
            <span className="boom">
              {RAYS.map((angle) => (
                <i key={angle} style={{ "--a": `${angle}deg` } as CSSProperties} />
              ))}
            </span>
          </span>
        ))}
      </div>
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {nav}
    </article>
  );
}

export function ChristmasGift({
  kicker,
  title,
  paragraphs,
  nav,
}: {
  kicker?: string;
  title: string;
  paragraphs: string[];
  nav: ReactNode;
}) {
  const [step, setStep] = useState(0);
  const giftRef = useRef<HTMLButtonElement>(null);
  const open = step >= 4;
  const hint = step === 0 ? "Tócalo" : step === 1 ? "Otra vez" : "Ya casi";

  useEffect(() => {
    const gift = giftRef.current;
    if (!gift || step === 0) return;
    gift.classList.remove("is-shaking");
    void gift.offsetWidth;
    gift.classList.add("is-shaking");
  }, [step]);

  return (
    <article className={`card kind-unwrap${open ? " is-open" : ""}`}>
      <button
        ref={giftRef}
        type="button"
        className={`unwrap is-step-${Math.min(step, 4)}`}
        aria-label={open ? "Regalo abierto" : "Abrir el regalo"}
        onClick={() => {
          if (!open) setStep((current) => current + 1);
        }}
      >
        <span className="unwrap-lid">
          <span className="unwrap-bow" />
          <span className="unwrap-knot" />
        </span>
        <span className="unwrap-box">
          <span className="unwrap-ribbon" />
        </span>
        {open ? (
          <span className="unwrap-sparks" aria-hidden="true">
            {SPARKS.map((spark) => (
              <span
                key={`${spark.x}-${spark.y}`}
                className={spark.star ? "unwrap-spark is-star" : "unwrap-spark"}
                style={{ "--sx": `${spark.x}px`, "--sy": `${spark.y}px`, animationDelay: spark.delay } as CSSProperties}
              />
            ))}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="unwrap-note">
          {kicker ? <p className="kicker">{kicker}</p> : null}
          <h2>{title}</h2>
          {paragraphs.map((paragraph, paragraphIndex) => (
            <p key={paragraph} className={paragraphIndex === paragraphs.length - 1 ? "present-close" : undefined}>
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <p className="unwrap-hint">{hint}</p>
      )}
      {nav}
    </article>
  );
}

function paragraphsOf(ornament: Ornament, say: (text: string) => string) {
  return (ornament.paragraphs || []).map(say).filter((paragraph) => paragraph && !/^[,.\s]+$/.test(paragraph));
}

function LetterEnvelope({ paragraphs, nav }: { paragraphs: string[]; nav: ReactNode }) {
  const [opened, setOpened] = useState(false);

  return (
    <div className={`envelope${opened ? " is-open" : ""}`}>
      <div className={`envelope-letter${opened ? " is-shown" : ""}`}>
        <div className="old-roll" aria-hidden="true" />
        <div className="old-parchment">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div className="old-roll old-roll-end" aria-hidden="true" />
      </div>
      <button
        type="button"
        className="envelope-shell"
        onClick={() => setOpened(true)}
        disabled={opened}
        aria-label={opened ? "Sobre abierto" : "Abrir el sobre"}
      >
        <span className="envelope-flap" />
        <span className="envelope-pocket" />
        <svg className="envelope-heart" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 28C16 28 3 19.5 3 11.5 3 7.4 6.2 4.5 10.2 4.5c2.3 0 4.2 1.1 5.8 3.2 1.6-2.1 3.5-3.2 5.8-3.2 4 0 7.2 2.9 7.2 7 0 8-13 16.5-13 16.5z" />
        </svg>
      </button>
      {opened ? nav : <p className="envelope-hint">Toca el sobre.</p>}
    </div>
  );
}

function PhotoCollage() {
  const [photos, setPhotos] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/photos")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { photos?: string[] } | null) => {
        if (cancelled) return;
        setPhotos((data?.photos || []).filter(Boolean));
      })
      .catch(() => {
        if (!cancelled) setPhotos([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!photos?.length) return null;

  return (
    <div className="collage" aria-label="Fotos de los dos">
      {photos.map((src) => (
        <figure key={src} className="polaroid">
          <img src={src} alt="Un momento de los dos" />
        </figure>
      ))}
    </div>
  );
}

function OpenRound({
  ornament,
  answers,
  onSave,
  nav,
}: {
  ornament: Ornament;
  answers: Answers;
  onSave: (id: string, value: string) => void;
  nav: ReactNode;
}) {
  const questions = ornament.questions || [];
  const [step, setStep] = useState(() => {
    const index = questions.findIndex((item) => !(answers[item.id] || "").trim());
    if (index < 0) return Math.max(questions.length - 1, 0);
    return index;
  });
  const question = questions[step];
  const [value, setValue] = useState(() => (question ? answers[question.id] || "" : ""));

  if (!question) return null;
  const last = step === questions.length - 1;
  const saved = answers[question.id] || "";

  return (
    <article className="card kind-round">
      <div className="round-mail" aria-hidden="true">
        <svg className="round-heart" viewBox="0 0 32 32">
          <path d="M16 28C16 28 3 19.5 3 11.5 3 7.4 6.2 4.5 10.2 4.5c2.3 0 4.2 1.1 5.8 3.2 1.6-2.1 3.5-3.2 5.8-3.2 4 0 7.2 2.9 7.2 7 0 8-13 16.5-13 16.5z" />
        </svg>
        <div className="round-letter">
          <p>{ornament.kicker}</p>
          <p>{ornament.title}</p>
        </div>
        <div className="round-envelope">
          <span className="round-flap" />
          <span className="round-pocket" />
        </div>
      </div>
      <form
        className="ask"
        onSubmit={(event) => {
          event.preventDefault();
          const next = value.trim();
          if (!next) return;
          onSave(question.id, next);
          if (last) {
            setValue(next);
            return;
          }
          const upcoming = questions[step + 1];
          setStep(step + 1);
          setValue(upcoming ? answers[upcoming.id] || "" : "");
        }}
      >
        <label htmlFor={`round-${question.id}`}>{question.prompt}</label>
        <textarea
          id={`round-${question.id}`}
          value={value}
          placeholder={question.placeholder}
          onChange={(event) => setValue(event.target.value)}
        />
        <div className="row">
          <button className="solid" type="submit">
            {last ? "Guardar" : "Siguiente"}
          </button>
          {saved ? <span className="saved">Guardado en este teléfono.</span> : null}
        </div>
      </form>
      <div className="coupon-ticket">
        <p>Vale por una cita. El día, la hora y el plan los eliges tú.</p>
        <button type="button" className="solid" onClick={() => void onSave("coupon-date", "cobrado")} disabled={answers["coupon-date"] === "cobrado"}>
          {answers["coupon-date"] === "cobrado" ? "Cobrado" : "Cobrarlo"}
        </button>
      </div>
      {answers["coupon-date"] === "cobrado" ? <p className="note">Cuando quieras. El día lo eliges tú.</p> : null}
      {nav}
    </article>
  );
}

function NineReasons({ ornament, nav }: { ornament: Ornament; nav: ReactNode }) {
  const items = ornament.items || [];
  const [step, setStep] = useState(0);
  const line = items[step] || "";
  const last = step === items.length - 1;

  return (
    <article className="card kind-reasons">
      <p className="kicker">{ornament.kicker}</p>
      <h2>{ornament.title}</h2>
      {step === 0 ? <p className="reveal-intro">{ornament.intro}</p> : null}
      <div className="reason-hearts">
        {items.map((item, index) => (
          <button
            key={item}
            type="button"
            className={`reason-pip${index === step ? " is-current" : ""}${index < step ? " is-lit" : ""}`}
            disabled={index > step}
            aria-label={item}
            onClick={() => setStep(index)}
          >
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 28C16 28 3 19.5 3 11.5 3 7.4 6.2 4.5 10.2 4.5c2.3 0 4.2 1.1 5.8 3.2 1.6-2.1 3.5-3.2 5.8-3.2 4 0 7.2 2.9 7.2 7 0 8-13 16.5-13 16.5z" />
            </svg>
          </button>
        ))}
      </div>
      <p key={line} className={`reason-slip${last ? " is-last" : ""}`}>
        {line}
      </p>
      {last ? <p className="reason-more">{ornament.note}</p> : null}
      {last ? null : (
        <div className="row">
          <button type="button" className="solid" onClick={() => setStep(step + 1)}>
            Otra razón
          </button>
        </div>
      )}
      {nav}
    </article>
  );
}

function Nav({ index, noun, onMove }: { index: number; noun: string; onMove: (delta: number) => void }) {
  const opened = index >= 0;
  return (
    <div className="card-nav">
      {opened ? (
        <button type="button" onClick={() => onMove(-1)}>
          Anterior
        </button>
      ) : (
        <button type="button" className="primary" onClick={() => onMove(1)}>
          {`Empieza por la primera ${noun}`}
        </button>
      )}
    </div>
  );
}

function SantaLetter({ saved, onSave }: { saved: string; onSave: (id: string, value: string) => void | Promise<boolean | void> }) {
  const [value, setValue] = useState(saved || "");
  const [kept, setKept] = useState(saved || "");
  const [where, setWhere] = useState<"server" | "phone" | "">((saved || "").trim() ? "server" : "");

  useEffect(() => {
    setKept(saved || "");
    setValue((current) => (current.trim() ? current : saved || ""));
    if ((saved || "").trim()) setWhere("server");
  }, [saved]);

  return (
    <form
      className="ask santa-letter"
      onSubmit={async (event) => {
        event.preventDefault();
        const next = value.trim();
        if (!next) return;
        const stored = await onSave("santa", next);
        setKept(next);
        setWhere(stored === false ? "phone" : "server");
      }}
    >
      <label htmlFor="santa">
        Déjame aquí tu pequeña carta para Santa. ¿Cómo sería tu Navidad perfecta? ¿Cuál crees que es el mejor regalo?
      </label>
      {kept ? <p className="santa-kept">{kept}</p> : null}
      <textarea
        id="santa"
        value={value}
        placeholder="Escríbela aquí…"
        onChange={(event) => setValue(event.target.value)}
      />
      <div className="row">
        <button className="solid" type="submit">
          Guardar
        </button>
        {where === "server" ? <span className="saved">Queda en la bola.</span> : null}
        {where === "phone" ? <span className="saved">Guardado en este teléfono.</span> : null}
      </div>
    </form>
  );
}

function QuestionForm({
  question,
  saved,
  onSave,
}: {
  question: Question;
  saved: string;
  onSave: (id: string, value: string) => void;
}) {
  const [value, setValue] = useState(saved || "");
  return (
    <form
      className="ask"
      onSubmit={(event) => {
        event.preventDefault();
        if (!value.trim()) return;
        onSave(question.id, value.trim());
      }}
    >
      <label htmlFor={`q-${question.id}`}>{question.prompt}</label>
      <textarea
        id={`q-${question.id}`}
        value={value}
        placeholder={question.placeholder}
        onChange={(event) => setValue(event.target.value)}
      />
      <div className="row">
        <button className="solid" type="submit">
          Guardar
        </button>
        {saved ? <span className="saved">Guardado en este teléfono.</span> : null}
      </div>
    </form>
  );
}

export default function Card({
  content = tree,
  ornament,
  locked,
  opensOn = "",
  answers,
  revealCount,
  photoReady,
  starLit,
  index,
  onMove,
  onSaveAnswer,
  onReveal,
  onChoose,
  onMissed,
}: {
  content?: GiftContent;
  ornament: Ornament | null;
  locked: boolean;
  opensOn?: string;
  answers: Answers;
  revealCount: number;
  photoReady: boolean | null;
  starLit: boolean;
  index: number;
  onMove: (delta: number) => void;
  onSaveAnswer: (id: string, value: string) => void | Promise<boolean | void>;
  onReveal: () => void;
  onChoose: (id: string) => void;
  onMissed: () => void;
}) {
  const herName = (content.herName || "").trim();
  const yourName = (content.yourName || "").trim();
  const noun = content.noun || "bola";
  const say = (text: string) =>
    String(text || "")
      .replaceAll("{her}", herName)
      .replaceAll("{you}", yourName)
      .trim();
  const nav = <Nav index={index} noun={noun} onMove={onMove} />;

  if (!ornament) {
    return (
      <article className="card kind-welcome">
        <p className="kicker">{content.welcome.kicker}</p>
        <h2>{say(content.welcome.title)}</h2>
        {content.welcome.paragraphs.map((paragraph) => (
          <p key={paragraph}>{say(paragraph)}</p>
        ))}
        {nav}
      </article>
    );
  }

  if (locked && opensOn) {
    return (
      <article className="card kind-star">
        <p className="kicker">Todavía no</p>
        <h2>{opensOn}</h2>
        <p>Esta bola se abre ese día. Hasta entonces se queda en el árbol.</p>
        {nav}
      </article>
    );
  }

  if (locked) {
    return (
      <article className="card kind-star">
        <p className="kicker">Todavía no</p>
        <h2>{ornament.lockedTitle}</h2>
        <p>{ornament.lockedBody}</p>
        <div className="row">
          <button type="button" className="solid" onClick={onMissed}>
            Enséñame una que me faltó
          </button>
        </div>
        {nav}
      </article>
    );
  }

  if (ornament.kind === "round") {
    return <OpenRound ornament={ornament} answers={answers} onSave={onSaveAnswer} nav={nav} />;
  }

  if (ornament.kind === "reasons") {
    return <NineReasons ornament={ornament} nav={nav} />;
  }

  if (ornament.kind === "song") {
    const songParagraphs = paragraphsOf(ornament, say);
    return (
      <article className="card kind-song">
        <p className="kicker">{ornament.kicker}</p>
        <h2>{say(ornament.title || "")}</h2>
        {songParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {ornament.track ? (
          <iframe
            className="song-player"
            src={`https://open.spotify.com/embed/track/${ornament.track}?utm_source=generator`}
            title="Canción en Spotify"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        ) : null}
        {nav}
      </article>
    );
  }

  if (ornament.kind === "questions") {
    return (
      <article className="card kind-questions">
        <p className="kicker">{ornament.kicker}</p>
        <h2>{ornament.title}</h2>
        <p className="note">{ornament.note}</p>
        {(ornament.questions || []).map((question) => (
          <QuestionForm key={question.id} question={question} saved={answers[question.id] || ""} onSave={onSaveAnswer} />
        ))}
        {nav}
      </article>
    );
  }

  if (ornament.kind === "choice") {
    const options = ornament.options || [];
    const chosen = options.find((item) => item.id === answers.choice);
    return (
      <article className="card kind-choice">
        <p className="kicker">{ornament.kicker}</p>
        <h2>{ornament.title}</h2>
        <p className="choice-prompt">{ornament.prompt}</p>
        <div className="choices">
          {options.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`choice-btn${item.id === answers.choice ? " is-chosen" : ""}`}
              onClick={() => onChoose(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {chosen ? <p className="reply">{chosen.reply}</p> : null}
        {nav}
      </article>
    );
  }

  if (ornament.kind === "reveal") {
    const items = ornament.items || [];
    const shown = Math.max(1, Math.min(revealCount, items.length));
    const done = shown >= items.length;
    return (
      <article className="card kind-reveal">
        <p className="kicker">{ornament.kicker}</p>
        <h2>{ornament.title}</h2>
        <p className="reveal-intro">{ornament.intro}</p>
        <p className="count">
          {shown} de {items.length}
        </p>
        <ul className="things">
          {items.slice(0, shown).map((item) => (
            <li key={item}>{say(item)}</li>
          ))}
        </ul>
        <div className="row">
          <button type="button" className="solid" onClick={onReveal} disabled={done}>
            {done ? "Esas son todas" : "Otra"}
          </button>
        </div>
        {nav}
      </article>
    );
  }

  if (ornament.kind === "collage") {
    const paragraphs = paragraphsOf(ornament, say);
    return (
      <article className="card kind-collage">
        <p className="kicker">{ornament.kicker}</p>
        <h2>{say(ornament.title || "")}</h2>
        <PhotoCollage />
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {nav}
      </article>
    );
  }

  if (ornament.kind === "photo") {
    const ready = photoReady === true;
    return (
      <article className="card kind-photo">
        <p className="kicker">{ornament.kicker}</p>
        <h2>{say(ornament.title || "")}</h2>
        <figure className="figure">
          <img src={(ready ? ornament.personalPhoto : ornament.image) || ""} alt={(ready ? ornament.personalAlt : ornament.imageAlt) || ""} />
          <figcaption>{say((ready ? ornament.caption : ornament.emptyCaption) || "")}</figcaption>
        </figure>
        {nav}
      </article>
    );
  }

  const paragraphs = paragraphsOf(ornament, say);

  if (ornament.kind === "letter") {
    return (
      <article className="card kind-letter">
        <LetterEnvelope paragraphs={paragraphs} nav={nav} />
      </article>
    );
  }

  if (ornament.id === "year") {
    return <NewYear kicker={ornament.kicker || ""} title={say(ornament.title || "")} paragraphs={paragraphs} nav={nav} />;
  }

  if (ornament.kind === "star") {
    return (
      <ChristmasGift
        kicker={ornament.kicker}
        title={say(ornament.title || "")}
        paragraphs={paragraphs}
        nav={nav}
      />
    );
  }

  const story = ornament.id === "story";
  const wish = ornament.id === "wish";

  return (
    <article className={`card kind-${ornament.kind}${story ? " kind-story" : ""}${wish ? " kind-wish" : ""}`}>
      <p className="kicker">{ornament.kicker}</p>
      <h2>{say(ornament.title || "")}</h2>
      {ornament.image ? (
        <figure className="figure">
          <img src={ornament.image} alt={ornament.imageAlt || ""} />
        </figure>
      ) : null}
      {paragraphs.map((paragraph, paragraphIndex) => {
        const greeting = herName && paragraph === `${herName},`;
        const className = wish
          ? paragraphIndex === paragraphs.length - 1
            ? "wish-close"
            : "wish-line"
          : story && paragraphIndex === 0
            ? "story-lead"
            : greeting
              ? "greeting"
              : undefined;
        return (
          <p key={paragraph} className={className}>
            {story ? <StoryInk text={paragraph} /> : paragraph}
          </p>
        );
      })}
      {yourName && ornament.sign ? <p className="sign">{say(ornament.sign)}</p> : null}
      {ornament.id === "december" ? <SantaLetter saved={answers.santa || ""} onSave={onSaveAnswer} /> : null}
      {starLit ? <p className="note">{content.finaleNote}</p> : null}
      {nav}
    </article>
  );
}
