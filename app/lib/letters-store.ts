import { getStore, setEnvironmentContext } from "@netlify/blobs";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export interface LetterBook {
  answers: Record<string, string>;
}

const file = path.join(process.cwd(), "data", "letters.json");
const fileTargets = [file, "/tmp/gis-letters.json"];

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

let blobsBroken = false;

function blobStore() {
  if (blobsBroken) return null;
  try {
    return getStore({ name: "letters", consistency: "eventual" });
  } catch {
    ensureBlobsContext();
  }
  try {
    return getStore({ name: "letters", consistency: "eventual" });
  } catch {
    blobsBroken = true;
    return null;
  }
}

function cleanId(value: unknown) {
  if (typeof value !== "string") return "";
  const id = value.trim();
  return /^[\w-]{1,64}$/.test(id) ? id : "";
}

function cleanText(value: unknown) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, 4000);
}

function parseBook(data: Partial<LetterBook> | null): LetterBook {
  const answers: Record<string, string> = {};
  const raw = data?.answers;
  if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw)) {
      const id = cleanId(key);
      const text = cleanText(value);
      if (id && text) answers[id] = text;
    }
  }
  return { answers };
}

async function readFileBook() {
  for (const target of fileTargets) {
    try {
      const raw = await readFile(target, "utf8");
      return parseBook(JSON.parse(raw) as Partial<LetterBook>);
    } catch {
      // This copy is missing or unreadable.
    }
  }
  return null;
}

async function writeFileBook(book: LetterBook) {
  let saved = false;
  for (const target of fileTargets) {
    try {
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, JSON.stringify(book), "utf8");
      saved = true;
    } catch {
      // Try the next location. /tmp is the one a read-only deploy can use.
    }
  }
  if (!saved) throw new Error("EROFS");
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

async function load(): Promise<LetterBook> {
  const fromFile = await readFileBook();
  const store = blobStore();
  if (store) {
    try {
      const data = await store.get("book", { type: "json" });
      const fromBlobs = parseBook(data as Partial<LetterBook> | null);
      if (fromFile && Object.keys(fromFile.answers).length > Object.keys(fromBlobs.answers).length) {
        return { answers: { ...fromBlobs.answers, ...fromFile.answers } };
      }
      return fromBlobs;
    } catch {
      blobsBroken = true;
    }
  }
  return fromFile ?? { answers: {} };
}

async function save(book: LetterBook) {
  let saved = false;
  const store = blobStore();
  if (store) {
    try {
      await store.setJSON("book", book);
      saved = true;
    } catch {
      blobsBroken = true;
    }
  }
  try {
    await writeFileBook(book);
    saved = true;
  } catch {
    if (!saved) throw new Error("EROFS");
  }
}

export function readLetters() {
  return queue(load);
}

export function saveLetter(id: string, value: string) {
  const clean = cleanId(id);
  const text = cleanText(value);
  return queue(async () => {
    const book = await load();
    if (!clean || !text) return book;
    book.answers[clean] = text;
    await save(book);
    return book;
  });
}
