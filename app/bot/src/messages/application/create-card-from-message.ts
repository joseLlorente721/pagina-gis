import type { CardWriter, WrittenCard } from "../domain/card-writer";
import { composeCard } from "../domain/message";

export function createCardFromMessage(writer: CardWriter, message: string): Promise<WrittenCard> {
  const card = composeCard(message);
  return writer.write(card.title, card.paragraphs);
}
