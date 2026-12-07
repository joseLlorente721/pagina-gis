import type { PhotoRepository } from "../photos/domain/photo-repository";

interface TelegramUpdate {
  update_id: number;
  message?: {
    chat?: { id?: number };
    photo?: { file_id: string }[];
    document?: { file_id: string; mime_type?: string };
    text?: string;
  };
}

export function startTelegramBot(photos: PhotoRepository) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    console.log("telegram: off (TELEGRAM_BOT_TOKEN is empty)");
    return;
  }
  const chat = process.env.TELEGRAM_CHAT_ID?.trim() || "";
  console.log(chat ? `telegram: listening for chat ${chat}` : "telegram: listening for any chat");
  void loop(token, chat, photos);
}

async function loop(token: string, allowedChat: string, photos: PhotoRepository) {
  let offset = 0;
  for (;;) {
    try {
      const updates = await call<TelegramUpdate[]>(token, "getUpdates", { offset, timeout: 25 });
      for (const update of updates) {
        offset = update.update_id + 1;
        await handle(token, allowedChat, photos, update);
      }
    } catch (error) {
      console.log(`telegram: ${safe(error)}`);
      await sleep(3000);
    }
  }
}

async function handle(token: string, allowedChat: string, photos: PhotoRepository, update: TelegramUpdate) {
  const message = update.message;
  const chatId = message?.chat?.id;
  if (chatId === undefined) return;
  if (allowedChat && String(chatId) !== allowedChat) return;

  const fileId = imageFile(message);
  if (!fileId) {
    if (message?.text) await reply(token, chatId, "Mándame una foto y la pongo a caer detrás del árbol.");
    return;
  }

  const file = await call<{ file_path?: string }>(token, "getFile", { file_id: fileId });
  if (!file.file_path) throw new Error("telegram did not return a file");
  const download = await fetch(`https://api.telegram.org/file/bot${token}/${file.file_path}`);
  if (!download.ok) throw new Error(`telegram file download ${download.status}`);
  const bytes = Buffer.from(await download.arrayBuffer());
  const contentType = contentTypeFromPath(file.file_path);
  await photos.save(bytes, contentType);
  await reply(token, chatId, "Listo. Ya cae detrás del árbol.");
}

function imageFile(message: TelegramUpdate["message"]) {
  const photo = message?.photo;
  if (photo && photo.length > 0) return photo[photo.length - 1].file_id;
  const document = message?.document;
  if (document?.mime_type?.startsWith("image/")) return document.file_id;
  return "";
}

function contentTypeFromPath(filePath: string) {
  const lower = filePath.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

async function reply(token: string, chatId: number, text: string) {
  await call(token, "sendMessage", { chat_id: chatId, text });
}

async function call<T>(token: string, method: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = (await response.json()) as { ok?: boolean; result?: T; description?: string };
  if (!response.ok || !payload.ok) throw new Error(payload.description || `telegram ${method} failed`);
  return payload.result as T;
}

function safe(error: unknown) {
  const text = error instanceof Error ? error.message : "error";
  return text.replace(/bot\d+:[A-Za-z0-9_-]+/g, "bot***");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
