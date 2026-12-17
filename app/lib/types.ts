export interface Question {
  id: string;
  prompt: string;
  placeholder: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
  reply: string;
}

export type OrnamentKind = "letter" | "reveal" | "questions" | "round" | "reasons" | "song" | "photo" | "collage" | "note" | "choice" | "star";

export interface Ornament {
  id: string;
  label: string;
  color: string;
  kind: OrnamentKind;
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
  questions?: Question[];
  caption?: string;
  emptyCaption?: string;
  prompt?: string;
  options?: ChoiceOption[];
  lockedTitle?: string;
  lockedBody?: string;
}

export interface GiftContent {
  herName: string;
  yourName: string;
  pageTitle: string;
  lede: string;
  hint: string;
  noun: string;
  sceneLabel: string;
  finaleNote: string;
  waiting: string;
  sky?: "birthday";
  welcome: {
    kicker: string;
    title: string;
    paragraphs: string[];
  };
  ornaments: Ornament[];
}

export interface SceneView {
  face: (id: string, animate: boolean) => void;
  setCurrent: (id: string) => void;
  setOpened: (ids: Set<string>) => void;
  setStarReady: (ready: boolean) => void;
  openGift: (id: string, done: () => void) => void;
  starClientPosition: () => { x: number; y: number };
  dispose: () => void;
}

export interface SceneProps {
  ornaments: Ornament[];
  sceneLabel?: string;
  interactiveGifts?: boolean;
  onPick: (id: string) => void;
  onReady: (view: SceneView | null) => void;
}

export interface Answers {
  [id: string]: string;
}
