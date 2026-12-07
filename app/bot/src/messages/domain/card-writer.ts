export interface WrittenCard {
  id: string;
  label: string;
}

export interface CardWriter {
  write(title: string, paragraphs: string[]): Promise<WrittenCard>;
}
