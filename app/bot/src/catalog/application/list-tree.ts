import type { TreeCatalog } from "../domain/catalog";
import type { CardRepository } from "../domain/card-repository";

export function listChristmasTree(repository: CardRepository): Promise<TreeCatalog> {
  return repository.load();
}
