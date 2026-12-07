import path from "node:path";
import { FileCardRepository } from "./catalog/infrastructure/file-card-repository";
import { startServer } from "./http/server";
import { RepositoryCardWriter } from "./infrastructure/repository-card-writer";
import { FilePhotoRepository } from "./photos/infrastructure/file-photo-repository";
import { startTelegramBot } from "./telegram/poll";

const port = Number(process.env.PORT || 4002);
const filePath = process.env.DATA_FILE || "data/christmas.json";
const dataDir = path.dirname(filePath);
const repository = new FileCardRepository(filePath);
const photos = new FilePhotoRepository(path.join(dataDir, "photos.json"), path.join(dataDir, "photos"));

startServer(repository, new RepositoryCardWriter(repository), photos, port);
startTelegramBot(photos);
console.log(`bot listening on ${port}`);
