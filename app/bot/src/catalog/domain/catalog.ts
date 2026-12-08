export type CardKind = "letter" | "reveal" | "questions" | "round" | "reasons" | "song" | "photo" | "collage" | "note" | "choice" | "star";

export interface Card {
  id: string;
  label: string;
  color: string;
  kind: CardKind;
  image?: string;
  imageAlt?: string;
  personalPhoto?: string;
  personalAlt?: string;
  kicker?: string;
  title?: string;
  paragraphs?: string[];
  sign?: string;
  intro?: string;
  items?: string[];
  note?: string;
  track?: string;
  questions?: { id: string; prompt: string; placeholder: string }[];
  caption?: string;
  emptyCaption?: string;
  prompt?: string;
  options?: { id: string; label: string; reply: string }[];
  lockedTitle?: string;
  lockedBody?: string;
}

export interface TreeCatalog {
  herName: string;
  yourName: string;
  pageTitle: string;
  lede: string;
  hint: string;
  noun: string;
  sceneLabel: string;
  finaleNote: string;
  waiting: string;
  welcome: {
    kicker: string;
    title: string;
    paragraphs: string[];
  };
  ornaments: Card[];
}

export class EmptyCardTextError extends Error {
  constructor() {
    super("A card needs a title and some text.");
    this.name = "EmptyCardTextError";
  }
}

const COLORS = ["ruby", "blush", "gold", "emerald", "sapphire", "ice", "amber"];

export function createNoteCard(title: string, paragraphs: string[], takenIds: Set<string>): Card {
  const label = title.trim().replace(/\s+/g, " ");
  const body = paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean);
  if (!label || body.length === 0) throw new EmptyCardTextError();

  const id = uniqueId(slug(label), takenIds);
  return {
    id,
    label: clip(label, 42),
    color: COLORS[takenIds.size % COLORS.length],
    kind: "note",
    kicker: "Nueva",
    title: clip(label, 80),
    paragraphs: body,
  };
}

export function placeBeforeStar(catalog: TreeCatalog, card: Card): TreeCatalog {
  const ornaments = catalog.ornaments.filter((ornament) => ornament.id !== card.id);
  const starAt = ornaments.findIndex((ornament) => ornament.kind === "star");
  if (starAt < 0) ornaments.push(card);
  else ornaments.splice(starAt, 0, card);
  return { ...catalog, ornaments };
}

function uniqueId(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  for (let n = 2; n < 1000; n += 1) {
    const next = `${base}-${n}`;
    if (!taken.has(next)) return next;
  }
  return `${base}-${Date.now()}`;
}

function slug(value: string): string {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return base || "nota";
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
