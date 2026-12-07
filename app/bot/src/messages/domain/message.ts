export class EmptyMessageError extends Error {
  constructor() {
    super("Write something for the card.");
    this.name = "EmptyMessageError";
  }
}

export interface ComposedCard {
  title: string;
  paragraphs: string[];
}

export function composeCard(message: string): ComposedCard {
  const trimmed = message.trim();
  if (!trimmed) throw new EmptyMessageError();

  const blocks = trimmed
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 1) {
    const line = blocks[0].replace(/\s+/g, " ");
    return { title: clip(line, 42), paragraphs: [line] };
  }

  const title = blocks[0].split("\n")[0].trim();
  const leftover = blocks[0].split("\n").slice(1).join("\n").trim();
  const paragraphs = [leftover, ...blocks.slice(1)].map((part) => part.trim()).filter(Boolean);
  return {
    title: clip(title, 80),
    paragraphs: paragraphs.length > 0 ? paragraphs : [title],
  };
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
