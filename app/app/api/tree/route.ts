import { loadChristmasTree } from "../../../lib/cards/cards-client";
import { tree } from "../../../lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NETLIFY === "true" && !process.env.CARDS_URL) {
    return Response.json(tree);
  }
  try {
    return Response.json(await loadChristmasTree());
  } catch {
    return Response.json(tree);
  }
}
