import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { addNoteCard } from "../catalog/application/create-note-card";
import { listChristmasTree } from "../catalog/application/list-tree";
import type { CardRepository } from "../catalog/domain/card-repository";
import { EmptyCardTextError } from "../catalog/domain/catalog";
import { createCardFromMessage } from "../messages/application/create-card-from-message";
import type { CardWriter } from "../messages/domain/card-writer";
import { EmptyMessageError } from "../messages/domain/message";
import { EmptyPhotoError, UnknownPhotoError } from "../photos/domain/photo";
import type { PhotoRepository } from "../photos/domain/photo-repository";

export function startServer(repository: CardRepository, writer: CardWriter, photos: PhotoRepository, port: number) {
  const server = createServer(async (request, response) => {
    try {
      await route(repository, writer, photos, request, response);
    } catch (error) {
      const status =
        error instanceof EmptyMessageError || error instanceof EmptyCardTextError || error instanceof EmptyPhotoError
          ? 400
          : error instanceof UnknownPhotoError
            ? 404
            : 500;
      send(response, status, { error: error instanceof Error ? error.message : "error" });
    }
  });
  server.listen(port, "0.0.0.0");
  return server;
}

async function route(
  repository: CardRepository,
  writer: CardWriter,
  photos: PhotoRepository,
  request: IncomingMessage,
  response: ServerResponse,
) {
  const url = new URL(request.url || "/", "http://bot.local");
  if (request.method === "GET" && url.pathname === "/health") {
    send(response, 200, { ok: true });
    return;
  }
  if (request.method === "GET" && url.pathname === "/trees/christmas") {
    send(response, 200, await listChristmasTree(repository));
    return;
  }
  if (request.method === "POST" && url.pathname === "/trees/christmas/cards") {
    const body = await readJson(request);
    const title = typeof body.title === "string" ? body.title : "";
    const paragraphs = Array.isArray(body.paragraphs) ? body.paragraphs.filter((item) => typeof item === "string") : [];
    send(response, 201, await addNoteCard(repository, title, paragraphs));
    return;
  }
  if (request.method === "POST" && url.pathname === "/messages") {
    const body = await readJson(request);
    const text = typeof body.text === "string" ? body.text : "";
    send(response, 201, await createCardFromMessage(writer, text));
    return;
  }
  if (request.method === "GET" && url.pathname === "/photos") {
    const records = await photos.list();
    send(response, 200, { photos: records.map((photo) => ({ id: photo.id })) });
    return;
  }
  const photoMatch = request.method === "GET" ? url.pathname.match(/^\/photos\/([a-z0-9]+)$/) : null;
  if (photoMatch) {
    const stored = await photos.read(photoMatch[1]);
    response.writeHead(200, {
      "content-type": stored.record.contentType,
      "content-length": stored.bytes.length,
      "cache-control": "private, max-age=60",
    });
    response.end(stored.bytes);
    return;
  }
  send(response, 404, { error: "not found" });
}

function send(response: ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
  });
  response.end(payload);
}

function readJson(request: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>);
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}
