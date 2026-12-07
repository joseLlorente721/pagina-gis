import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export interface OpenedBook {
  generation: number;
  ids: string[];
}

const file = path.join(process.cwd(), "data", "opened.json");

let chain: Promise<unknown> = Promise.resolve();

function queue<T>(job: () => Promise<T>): Promise<T> {
  const run = chain.then(job, job);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function cleanId(value: unknown) {
  if (typeof value !== "string") return "";
  const id = value.trim();
  return /^[\w-]{1,64}$/.test(id) ? id : "";
}

async function load(): Promise<OpenedBook> {
  try {
    const raw = await readFile(file, "utf8");
    const data = JSON.parse(raw) as Partial<OpenedBook>;
    const ids = Array.isArray(data.ids) ? data.ids.map(cleanId).filter(Boolean) : [];
    return { generation: Number(data.generation) || 1, ids: [...new Set(ids)] };
  } catch {
    return { generation: 1, ids: [] };
  }
}

async function save(book: OpenedBook) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(book), "utf8");
}

export function readOpened() {
  return queue(load);
}

export function claimOpened(id: string) {
  const clean = cleanId(id);
  return queue(async () => {
    const book = await load();
    if (!clean) return { ...book, already: true };
    if (book.ids.includes(clean)) return { ...book, already: true };
    book.ids.push(clean);
    await save(book);
    return { ...book, already: false };
  });
}

export function addOpened(ids: string[]) {
  const incoming = [...new Set(ids.map(cleanId).filter(Boolean))];
  return queue(async () => {
    const book = await load();
    for (const id of incoming) {
      if (!book.ids.includes(id)) book.ids.push(id);
    }
    await save(book);
    return book;
  });
}

export function resetOpened() {
  return queue(async () => {
    const book = await load();
    const next = { generation: book.generation + 1, ids: [] };
    await save(next);
    return next;
  });
}
