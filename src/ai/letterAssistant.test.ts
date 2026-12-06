import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AssistantError,
  buildAssistantPrompt,
  paragraphsToQuillHtml,
  parseAssistantResult,
  runAssistant,
} from "./letterAssistant";
import { LetterData } from "../models/letterData";
import { AiConfig, DEFAULT_MODELS } from "./aiSettings";

const ASSISTANT_MODEL = DEFAULT_MODELS.anthropic;
const anthropic = (apiKey: string): AiConfig => ({ provider: "anthropic", apiKey, model: ASSISTANT_MODEL });

const letter: LetterData = {
  sender: "Erika Muster\nHauptstraße 5\n12345 Berlin",
  recipient: "FitClub GmbH\nAm Park 1\n10115 Berlin",
  notes: "",
  info: "",
  date: new Date("2026-12-05"),
  subject: "Kündigung",
  content: "<p>Sehr geehrte Damen und Herren,</p><p>hiermit <strong>kündige</strong> ich.</p>",
  footer: "",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "request-id": "req_test" },
  });
}

function messageResponse(text: string, stop_reason = "end_turn", extra: Record<string, unknown> = {}) {
  return jsonResponse({
    id: "msg_test",
    type: "message",
    role: "assistant",
    model: ASSISTANT_MODEL,
    content: [{ type: "text", text }],
    stop_reason,
    stop_sequence: null,
    usage: { input_tokens: 10, output_tokens: 10 },
    ...extra,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buildAssistantPrompt", () => {
  it("includes notes, target language and letter fields for drafting", () => {
    const prompt = buildAssistantPrompt(letter, { action: "draft", notes: "Vertrag kündigen", language: "de" });
    expect(prompt.returnsSubject).toBe(true);
    expect(prompt.userMessage).toContain("in German");
    expect(prompt.userMessage).toContain("<notes>\nVertrag kündigen\n</notes>");
    expect(prompt.userMessage).toContain("FitClub GmbH");
    expect(prompt.schema).toMatchObject({ required: ["subject", "paragraphs"], additionalProperties: false });
  });

  it("sends the body as plain-text paragraphs", () => {
    const prompt = buildAssistantPrompt(letter, { action: "proofread" });
    expect(prompt.userMessage).toContain("Sehr geehrte Damen und Herren,\n\nhiermit kündige ich.");
    expect(prompt.userMessage).not.toContain("<strong>");
    expect(prompt.returnsSubject).toBe(false);
    expect(prompt.schema).toMatchObject({ required: ["paragraphs", "changes"] });
  });

  it("asks for a body-only rewrite in the chosen style", () => {
    const prompt = buildAssistantPrompt(letter, { action: "rewrite", style: "shorter" });
    expect(prompt.userMessage).toContain("shorter");
    expect(prompt.returnsSubject).toBe(false);
  });

  it("translates subject and body", () => {
    const prompt = buildAssistantPrompt(letter, { action: "translate", targetLanguage: "en" });
    expect(prompt.userMessage).toContain("into English");
    expect(prompt.returnsSubject).toBe(true);
  });
});

describe("parseAssistantResult", () => {
  it("parses subject, paragraphs and changes", () => {
    const result = parseAssistantResult(
      JSON.stringify({ subject: " Betreff ", paragraphs: ["A", " ", "B "], changes: ["x"] }),
      true,
    );
    expect(result).toEqual({ subject: "Betreff", paragraphs: ["A", "B"], changes: ["x"] });
  });

  it("rejects invalid JSON and missing fields", () => {
    expect(() => parseAssistantResult("not json", false)).toThrow(AssistantError);
    expect(() => parseAssistantResult(JSON.stringify({ paragraphs: "A" }), false)).toThrow(AssistantError);
    expect(() => parseAssistantResult(JSON.stringify({ paragraphs: ["A"] }), true)).toThrow(AssistantError);
  });
});

describe("paragraphsToQuillHtml", () => {
  it("wraps paragraphs and escapes HTML", () => {
    expect(paragraphsToQuillHtml(["Hallo <b>Welt</b> & Co", "Zweiter"])).toBe(
      "<p>Hallo &lt;b&gt;Welt&lt;/b&gt; &amp; Co</p><p>Zweiter</p>",
    );
  });
});

describe("runAssistant", () => {
  it("fails fast without an API key", async () => {
    await expect(runAssistant(anthropic("  "), letter, { action: "proofread" })).rejects.toMatchObject({
      code: "missingKey",
    });
  });

  it("calls the Messages API with structured output and returns the parsed result", async () => {
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      messageResponse(JSON.stringify({ subject: "Kündigung meiner Mitgliedschaft", paragraphs: ["Sehr geehrte Damen und Herren,", "…"] })),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await runAssistant(anthropic("sk-ant-test"), letter, { action: "draft", notes: "kündigen", language: "de" });

    expect(result.subject).toBe("Kündigung meiner Mitgliedschaft");
    expect(result.paragraphs).toHaveLength(2);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/v1/messages");
    const headers = init?.headers as Headers;
    expect(headers.get("authorization")).toBe("Bearer sk-ant-test");
    expect(headers.get("anthropic-beta")).toContain("server-side-fallback-2026-07-01");
    const body = JSON.parse(String(init?.body));
    expect(body.model).toBe(ASSISTANT_MODEL);
    expect(body.fallbacks).toBe("default");
    expect(body.output_config.format.type).toBe("json_schema");
    expect(body.output_config.effort).toBe("medium");
    expect(body.thinking).toBeUndefined();
  });

  it("maps a refusal to a refused error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        messageResponse("", "refusal", {
          stop_details: { type: "refusal", category: null, explanation: "declined" },
        }),
      ),
    );
    await expect(runAssistant(anthropic("sk-ant-test"), letter, { action: "proofread" })).rejects.toMatchObject({
      code: "refused",
    });
  });

  it("maps a 401 to invalidKey", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } },
          401,
        ),
      ),
    );
    await expect(runAssistant(anthropic("sk-ant-wrong"), letter, { action: "proofread" })).rejects.toMatchObject({
      code: "invalidKey",
    });
  });
});

describe("runAssistant with OpenAI", () => {
  const openai: AiConfig = { provider: "openai", apiKey: "sk-test", model: "gpt-test" };

  it("calls Chat Completions with a strict JSON schema", async () => {
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      jsonResponse({
        choices: [
          {
            finish_reason: "stop",
            message: { content: JSON.stringify({ paragraphs: ["Hallo,", "Text."], changes: [] }), refusal: null },
          },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await runAssistant(openai, letter, { action: "proofread" });
    expect(result).toEqual({ paragraphs: ["Hallo,", "Text."], changes: [] });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("https://api.openai.com/v1/chat/completions");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer sk-test");
    const body = JSON.parse(String(init?.body));
    expect(body.model).toBe("gpt-test");
    expect(body.messages[0].role).toBe("system");
    expect(body.response_format.type).toBe("json_schema");
    expect(body.response_format.json_schema.strict).toBe(true);
  });

  it("maps a refusal, a 401 and an unknown model", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ choices: [{ finish_reason: "stop", message: { content: null, refusal: "no" } }] })),
    );
    await expect(runAssistant(openai, letter, { action: "proofread" })).rejects.toMatchObject({ code: "refused" });

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error: { message: "Incorrect API key" } }, 401)));
    await expect(runAssistant(openai, letter, { action: "proofread" })).rejects.toMatchObject({ code: "invalidKey" });

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error: { message: "model not found" } }, 404)));
    await expect(runAssistant(openai, letter, { action: "proofread" })).rejects.toMatchObject({
      code: "modelNotFound",
    });
  });
});

describe("runAssistant with Google", () => {
  const google: AiConfig = { provider: "google", apiKey: "AIza-test", model: "gemini-test" };

  it("calls generateContent with a JSON schema and skips thought parts", async () => {
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      jsonResponse({
        candidates: [
          {
            finishReason: "STOP",
            content: {
              parts: [
                { text: "thinking…", thought: true },
                { text: JSON.stringify({ subject: "Betreff", paragraphs: ["Hallo,"] }) },
              ],
            },
          },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await runAssistant(google, letter, { action: "translate", targetLanguage: "en" });
    expect(result).toEqual({ subject: "Betreff", paragraphs: ["Hallo,"] });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent",
    );
    expect((init?.headers as Record<string, string>)["x-goog-api-key"]).toBe("AIza-test");
    const body = JSON.parse(String(init?.body));
    expect(body.systemInstruction.parts[0].text).toContain("AnyLetter");
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(body.generationConfig.responseJsonSchema.required).toContain("subject");
  });

  it("maps an invalid key (400) and a safety block", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ error: { code: 400, message: "API key not valid. Please pass a valid API key." } }, 400),
      ),
    );
    await expect(runAssistant(google, letter, { action: "proofread" })).rejects.toMatchObject({ code: "invalidKey" });

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ candidates: [{ finishReason: "SAFETY" }] })));
    await expect(runAssistant(google, letter, { action: "proofread" })).rejects.toMatchObject({ code: "refused" });
  });
});
