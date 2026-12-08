import { getStore, setEnvironmentContext } from "@netlify/blobs";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export interface OpenedBook {
  generation: number;
  ids: string[];
}

const file = path.join(process.cwd(), "data", "opened.json");

function onNetlify() {
  return process.env.NETLIFY === "true" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function ensureBlobsContext() {
  const raw = process.env.NETLIFY_BLOBS_CONTEXT;
  if (!raw) return;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as Parameters<typeof setEnvironmentContext>[0];
    if (parsed && typeof parsed === "object") setEnvironmentContext(parsed);
  } catch {
    // The client still reads the context from the environment when this payload is not JSON.
  }
}

function blobStore() {
  ensureBlobsContext();
  try {
    return getStore({ name: "opened", consistency: "eventual" });
  } catch {
    return null;
  }
}

function bookFile() {
  if (onNetlify()) return "/tmp/gis-opened.json";
  return file;
}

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

function parseBook(data: Partial<OpenedBook> | null): OpenedBook {
  if (!data) return { generation: 1, ids: [] };
  const ids = Array.isArray(data.ids) ? data.ids.map(cleanId).filter(Boolean) : [];
  return { generation: Number(data.generation) || 1, ids: [...new Set(ids)] };
}

async function load(): Promise<OpenedBook> {
  const store = blobStore();
  if (store) {
    const data = await store.get("book", { type: "json" });
    return parseBook(data as Partial<OpenedBook> | null);
  }
  try {
    const raw = await readFile(bookFile(), "utf8");
    return parseBook(JSON.parse(raw) as Partial<OpenedBook>);
  } catch {
    return { generation: 1, ids: [] };
  }
}

async function save(book: OpenedBook) {
  const store = blobStore();
  if (store) {
    await store.setJSON("book", book);
    return;
  }
  const target = bookFile();
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(book), "utf8");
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
