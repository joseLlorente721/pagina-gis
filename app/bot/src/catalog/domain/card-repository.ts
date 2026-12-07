import type { TreeCatalog } from "./catalog";

export interface CardRepository {
  load(): Promise<TreeCatalog>;
  save(catalog: TreeCatalog): Promise<void>;
}
