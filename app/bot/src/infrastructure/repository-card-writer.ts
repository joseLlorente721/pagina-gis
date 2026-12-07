import { addNoteCard } from "../catalog/application/create-note-card";
import type { CardRepository } from "../catalog/domain/card-repository";
import type { CardWriter, WrittenCard } from "../messages/domain/card-writer";

export class RepositoryCardWriter implements CardWriter {
  constructor(private readonly repository: CardRepository) {}

  async write(title: string, paragraphs: string[]): Promise<WrittenCard> {
    const card = await addNoteCard(this.repository, title, paragraphs);
    return { id: card.id, label: card.label };
  }
}
