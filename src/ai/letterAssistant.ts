import Anthropic from "@anthropic-ai/sdk";
import { LetterData } from "../models/letterData";
import { parseQuillHtmlToParagraphs } from "../pdf/quillHtmlToPdf";

export const ASSISTANT_MODEL = "claude-opus-5-5";

export type AssistantAction = "draft" | "rewrite" | "proofread" | "translate";
export type RewriteStyle = "formal" | "shorter" | "friendlier";
export type LetterLanguage = "de" | "en";

export type AssistantRequest =
  | { action: "draft"; notes: string; language: LetterLanguage }
  | { action: "rewrite"; style: RewriteStyle }
  | { action: "proofread" }
  | { action: "translate"; targetLanguage: LetterLanguage };

export interface AssistantResult {
  /** Present when the action produces a (new) subject line. */
  subject?: string;
  paragraphs: string[];
  /** Proofreading only: short descriptions of what was corrected. */
  changes?: string[];
}

export type AssistantErrorCode =
  | "missingKey"
  | "invalidKey"
  | "rateLimited"
  | "network"
  | "refused"
  | "badResponse"
  | "unknown";

export class AssistantError extends Error {
  constructor(
    public readonly code: AssistantErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "AssistantError";
  }
}

const LANGUAGE_NAMES: Record<LetterLanguage, string> = {
  de: "German",
  en: "English",
};

const SYSTEM_PROMPT = `You are the writing assistant inside AnyLetter, a desktop app for formal business letters laid out according to DIN 5008.

The app has separate fields for sender, recipient, date, subject and footer. The body field you write holds everything that goes between the subject line and the footer: the salutation, the letter text, the complimentary close and, if known, the sender's name below it. Never put addresses, the date or the subject into the body.

Write the way a careful professional would: clear, polite, concrete, without filler or marketing tone. Use the conventions of the letter's language (for German letters, e.g. "Sehr geehrte Frau …," with the text continuing in lower case after the comma, and "Mit freundlichen Grüßen"). Do not invent facts, figures, dates or promises that the user did not provide; where a detail is needed but unknown, use a short placeholder in square brackets such as [Datum].

Return each paragraph of the body as one entry in "paragraphs", as plain text without HTML or Markdown. The salutation, the complimentary close and the name are separate entries.`;

const paragraphsSchema = {
  type: "array",
  items: { type: "string" },
  description: "The letter body, one plain-text paragraph per entry.",
};

const SUBJECT_AND_BODY_SCHEMA = {
  type: "object",
  properties: {
    subject: { type: "string", description: "The subject line, without a 'Subject:' prefix." },
    paragraphs: paragraphsSchema,
  },
  required: ["subject", "paragraphs"],
  additionalProperties: false,
};

const BODY_SCHEMA = {
  type: "object",
  properties: { paragraphs: paragraphsSchema },
  required: ["paragraphs"],
  additionalProperties: false,
};

const PROOFREAD_SCHEMA = {
  type: "object",
  properties: {
    paragraphs: paragraphsSchema,
    changes: {
      type: "array",
      items: { type: "string" },
      description: "One short entry per correction, in the letter's language. Empty if nothing needed fixing.",
    },
  },
  required: ["paragraphs", "changes"],
  additionalProperties: false,
};

const REWRITE_INSTRUCTIONS: Record<RewriteStyle, string> = {
  formal: "Rewrite the body so it reads more formal and businesslike.",
  shorter: "Rewrite the body so it is noticeably shorter and more to the point, keeping every essential statement.",
  friendlier: "Rewrite the body so it sounds warmer and more friendly while staying professional.",
};

function describeLetter(data: LetterData, bodyParagraphs: string[]): string {
  const field = (label: string, value: string) =>
    `<${label}>\n${value.trim() || "(empty)"}\n</${label}>`;
  return [
    field("sender", data.sender),
    field("recipient", data.recipient),
    field("subject", data.subject),
    field("body", bodyParagraphs.join("\n\n")),
  ].join("\n");
}

export interface BuiltPrompt {
  userMessage: string;
  schema: Record<string, unknown>;
  returnsSubject: boolean;
}

/** Build the user message and output schema for an assistant action (pure, testable). */
export function buildAssistantPrompt(data: LetterData, request: AssistantRequest): BuiltPrompt {
  const body = parseQuillHtmlToParagraphs(data.content);
  const letter = describeLetter(data, body);

  switch (request.action) {
    case "draft":
      return {
        userMessage: `Draft a complete letter in ${LANGUAGE_NAMES[request.language]} from the user's notes below. Use the sender and recipient fields for the salutation and the signature where they help. If the letter fields already contain a subject or body, treat them as context only and write fresh.\n\n<notes>\n${request.notes.trim()}\n</notes>\n\n${letter}`,
        schema: SUBJECT_AND_BODY_SCHEMA,
        returnsSubject: true,
      };
    case "rewrite":
      return {
        userMessage: `${REWRITE_INSTRUCTIONS[request.style]} Keep the language of the letter and keep its meaning.\n\n${letter}`,
        schema: BODY_SCHEMA,
        returnsSubject: false,
      };
    case "proofread":
      return {
        userMessage: `Proofread the body for spelling, grammar, punctuation and clear style. Change only what needs fixing and keep the wording otherwise. Return the corrected body and list the corrections.\n\n${letter}`,
        schema: PROOFREAD_SCHEMA,
        returnsSubject: false,
      };
    case "translate":
      return {
        userMessage: `Translate the subject and the body into ${LANGUAGE_NAMES[request.targetLanguage]}. Adapt the salutation and the complimentary close to the conventions of that language rather than translating them word for word.\n\n${letter}`,
        schema: SUBJECT_AND_BODY_SCHEMA,
        returnsSubject: true,
      };
  }
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

/** Validate the model's JSON against what the action expects. */
export function parseAssistantResult(text: string, returnsSubject: boolean): AssistantResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AssistantError("badResponse", "Response was not valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null) {
    throw new AssistantError("badResponse");
  }
  const obj = parsed as Record<string, unknown>;
  if (!isStringArray(obj.paragraphs)) {
    throw new AssistantError("badResponse", "Missing paragraphs");
  }
  const paragraphs = obj.paragraphs.map((p) => p.trim()).filter(Boolean);
  const result: AssistantResult = { paragraphs };
  if (returnsSubject) {
    if (typeof obj.subject !== "string") {
      throw new AssistantError("badResponse", "Missing subject");
    }
    result.subject = obj.subject.trim();
  }
  if (obj.changes !== undefined) {
    if (!isStringArray(obj.changes)) {
      throw new AssistantError("badResponse", "Invalid changes");
    }
    result.changes = obj.changes;
  }
  return result;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Turn plain-text paragraphs into Quill-compatible HTML. */
export function paragraphsToQuillHtml(paragraphs: string[]): string {
  return paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
}

function toAssistantError(error: unknown): AssistantError {
  if (error instanceof AssistantError) return error;
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new AssistantError("invalidKey", error.message);
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AssistantError("rateLimited", error.message);
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new AssistantError("network", error.message);
  }
  if (error instanceof Anthropic.APIError) {
    return new AssistantError("unknown", `${error.status ?? ""} ${error.message}`.trim());
  }
  return new AssistantError("unknown", error instanceof Error ? error.message : String(error));
}

export async function runAssistant(
  apiKey: string,
  data: LetterData,
  request: AssistantRequest,
  signal?: AbortSignal,
): Promise<AssistantResult> {
  if (!apiKey.trim()) {
    throw new AssistantError("missingKey");
  }

  const prompt = buildAssistantPrompt(data, request);
  // The key belongs to the person using this desktop app and never leaves their machine
  // except in requests to the Anthropic API, so calling the API from the webview is intended.
  const client = new Anthropic({ apiKey: apiKey.trim(), dangerouslyAllowBrowser: true });

  try {
    const response = await client.beta.messages.create(
      {
        model: ASSISTANT_MODEL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: {
          effort: "medium",
          format: { type: "json_schema", schema: prompt.schema },
        },
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt.userMessage }],
      },
      { signal },
    );

    if (response.stop_reason === "refusal") {
      throw new AssistantError("refused", response.stop_details?.explanation ?? undefined);
    }
    if (response.stop_reason === "max_tokens") {
      throw new AssistantError("badResponse", "Response was cut off");
    }

    const text = response.content
      .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
      .map((block) => block.text)
      .join("");
    return parseAssistantResult(text, prompt.returnsSubject);
  } catch (error) {
    throw toAssistantError(error);
  }
}
