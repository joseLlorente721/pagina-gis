import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { EmptyPhotoError, UnknownPhotoError, type PhotoDatabase, type PhotoRecord } from "../domain/photo";
import type { PhotoRepository, StoredPhoto } from "../domain/photo-repository";

const types: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export class FilePhotoRepository implements PhotoRepository {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly databasePath: string,
    private readonly directory: string,
  ) {}

  list(): Promise<PhotoRecord[]> {
    return this.run(async () => (await this.load()).photos);
  }

  save(bytes: Buffer, contentType: string): Promise<PhotoRecord> {
    return this.run(async () => {
      if (bytes.length === 0) throw new EmptyPhotoError();
      const type = types[contentType] ? contentType : "image/jpeg";
      const id = randomBytes(8).toString("hex");
      const file = `${id}${types[type]}`;
      await mkdir(this.directory, { recursive: true });
      await writeFile(path.join(this.directory, file), bytes);
      const record: PhotoRecord = { id, file, contentType: type, createdAt: new Date().toISOString() };
      const database = await this.load();
      database.photos.push(record);
      await this.store(database);
      return record;
    });
  }

  read(id: string): Promise<StoredPhoto> {
    return this.run(async () => {
      const record = (await this.load()).photos.find((photo) => photo.id === id);
      if (!record || record.file.includes("/") || record.file.includes("..")) throw new UnknownPhotoError();
      try {
        const bytes = await readFile(path.join(this.directory, record.file));
        return { record, bytes };
      } catch (error) {
        if (isMissing(error)) throw new UnknownPhotoError();
        throw error;
      }
    });
  }

  private async load(): Promise<PhotoDatabase> {
    try {
      const raw = await readFile(this.databasePath, "utf8");
      const parsed = JSON.parse(raw) as PhotoDatabase;
      return { photos: Array.isArray(parsed.photos) ? parsed.photos : [] };
    } catch (error) {
      if (!isMissing(error)) throw error;
      return { photos: [] };
    }
  }

  private async store(database: PhotoDatabase): Promise<void> {
    await mkdir(path.dirname(this.databasePath), { recursive: true });
    await writeFile(this.databasePath, JSON.stringify(database, null, 2));
  }

  private run<T>(work: () => Promise<T>): Promise<T> {
    const next = this.queue.then(work, work);
    this.queue = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }
}

function isMissing(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}
