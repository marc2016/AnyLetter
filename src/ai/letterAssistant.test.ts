import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ASSISTANT_MODEL,
  AssistantError,
  buildAssistantPrompt,
  paragraphsToQuillHtml,
  parseAssistantResult,
  runAssistant,
} from "./letterAssistant";
import { LetterData } from "../models/letterData";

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
    await expect(runAssistant("  ", letter, { action: "proofread" })).rejects.toMatchObject({
      code: "missingKey",
    });
  });

  it("calls the Messages API with structured output and returns the parsed result", async () => {
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) =>
      messageResponse(JSON.stringify({ subject: "Kündigung meiner Mitgliedschaft", paragraphs: ["Sehr geehrte Damen und Herren,", "…"] })),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await runAssistant("sk-ant-test", letter, { action: "draft", notes: "kündigen", language: "de" });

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
    await expect(runAssistant("sk-ant-test", letter, { action: "proofread" })).rejects.toMatchObject({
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
    await expect(runAssistant("sk-ant-wrong", letter, { action: "proofread" })).rejects.toMatchObject({
      code: "invalidKey",
    });
  });
});
