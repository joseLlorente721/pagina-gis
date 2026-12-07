import { createNoteCard, placeBeforeStar, type Card } from "../domain/catalog";
import type { CardRepository } from "../domain/card-repository";

export async function addNoteCard(repository: CardRepository, title: string, paragraphs: string[]): Promise<Card> {
  const catalog = await repository.load();
  const taken = new Set(catalog.ornaments.map((ornament) => ornament.id));
  const card = createNoteCard(title, paragraphs, taken);
  await repository.save(placeBeforeStar(catalog, card));
  return card;
}
