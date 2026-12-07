import type { PhotoRecord } from "./photo";

export interface StoredPhoto {
  record: PhotoRecord;
  bytes: Buffer;
}

export interface PhotoRepository {
  list(): Promise<PhotoRecord[]>;
  save(bytes: Buffer, contentType: string): Promise<PhotoRecord>;
  read(id: string): Promise<StoredPhoto>;
}
