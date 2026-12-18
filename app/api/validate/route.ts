import { checkStructure } from "@/lib/validate/structure";
import { MAX_CHARS } from "@/lib/validate/limits";
import type { ValidateResponse } from "@/lib/validate/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Request body must be valid JSON.");
  }

  if (!isRecord(body)) {
    return badRequest("Request body must be a JSON object.");
  }

  const source = body.source;
  const translated = body.translated;

  if (typeof source !== "string") {
    return badRequest("`source` must be a string.");
  }
  if (typeof translated !== "string") {
    return badRequest("`translated` must be a string.");
  }
  if (source.trim() === "") {
    return badRequest("`source` must not be empty.");
  }
  if (translated.trim() === "") {
    return badRequest("`translated` must not be empty.");
  }
  if (source.length > MAX_CHARS) {
    return badRequest(`\`source\` must be at most ${MAX_CHARS} characters.`);
  }
  if (translated.length > MAX_CHARS) {
    return badRequest(`\`translated\` must be at most ${MAX_CHARS} characters.`);
  }

  const response: ValidateResponse = {
    issues: checkStructure(source, translated),
  };

  return Response.json(response);
}
