import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { TreeCatalog } from "../domain/catalog";
import type { CardRepository } from "../domain/card-repository";
import { christmasSeed } from "./seed";

export class FileCardRepository implements CardRepository {
  constructor(private readonly filePath: string) {}

  async load(): Promise<TreeCatalog> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      return JSON.parse(raw) as TreeCatalog;
    } catch (error) {
      if (!isMissing(error)) throw error;
      await this.save(christmasSeed);
      return christmasSeed;
    }
  }

  async save(catalog: TreeCatalog): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(catalog, null, 2));
  }
}

function isMissing(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}
