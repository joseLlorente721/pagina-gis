export interface PhotoRecord {
  id: string;
  file: string;
  contentType: string;
  createdAt: string;
}

export interface PhotoDatabase {
  photos: PhotoRecord[];
}

export class EmptyPhotoError extends Error {
  constructor() {
    super("La foto está vacía.");
  }
}

export class UnknownPhotoError extends Error {
  constructor() {
    super("Esa foto no está.");
  }
}
