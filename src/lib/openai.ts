// OpenAI on the server (the professor asked for the OpenAI API directly, not a gateway).
// Never import this in the browser: it uses OPENAI_API_KEY.
//
// Models can be changed in Vercel without touching code (OPENAI_TEXT_MODEL, OPENAI_TRANSCRIBE_MODEL).
// If a model is missing from the account, the next one in the list is tried.
import "server-only";
import OpenAI, { toFile } from "openai";

const TEXT_MODELS = unique([process.env.OPENAI_TEXT_MODEL, "gpt-6-luna", "gpt-6.2-sol"]);
const TRANSCRIBE_MODELS = unique([process.env.OPENAI_TRANSCRIBE_MODEL, "gpt-transcribe", "whisper-1"]);

let client: OpenAI | null = null;
function openai() {
  client ??= new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

export const aiConfigured = () => Boolean(process.env.OPENAI_API_KEY);

/** Turns a recorded voice note into text. The audio is only sent to OpenAI, never stored. */
export async function transcribe(audio: File): Promise<string> {
  const file = await toFile(Buffer.from(await audio.arrayBuffer()), audio.name || "note.webm", { type: audio.type });
  return withFallback(TRANSCRIBE_MODELS, async (model) => {
    const res = await openai().audio.transcriptions.create({
      model,
      file,
      // Helps with names, companies and switching between English and Spanish.
      prompt: "A student describing a person they met for their professional network. It may mix English and Spanish.",
    });
    return res.text.trim();
  });
}

/** Asks a text model for JSON that must follow `schema` exactly (Structured Outputs). */
export async function structured<T>(name: string, schema: Record<string, unknown>, instructions: string, input: string): Promise<T> {
  return withFallback(TEXT_MODELS, async (model) => {
    const res = await openai().responses.create({
      model,
      instructions,
      input,
      text: { format: { type: "json_schema", name, schema, strict: true } },
    });
    if (!res.output_text) throw new Error("The model returned no answer");
    return JSON.parse(res.output_text) as T;
  });
}

async function withFallback<T>(models: string[], run: (model: string) => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (const model of models) {
    try {
      return await run(model);
    } catch (err) {
      lastError = err;
      if (!isMissingModel(err)) throw err;
    }
  }
  throw lastError;
}

function isMissingModel(err: unknown) {
  const e = err as { status?: number; code?: string; message?: string };
  return e?.status === 404 || e?.code === "model_not_found" || /model.*(does not exist|not found|access)/i.test(e?.message ?? "");
}

function unique(list: (string | undefined)[]) {
  return [...new Set(list.filter((m): m is string => Boolean(m && m.trim())))];
}

/** Small helper for strict JSON schemas: every field required, no extra fields. */
export function object(properties: Record<string, unknown>) {
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
}
