import { afterEach, describe, expect, it, vi } from "vitest";
import { isOpenAiTextModel, listModels } from "./providers";
import { DEFAULT_MODELS, getAiConfig, getModel, setAiProvider, setApiKey, setModel } from "./aiSettings";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("AI settings", () => {
  it("defaults to Anthropic and keeps keys and models per provider", () => {
    expect(getAiConfig()).toEqual({ provider: "anthropic", apiKey: "", model: DEFAULT_MODELS.anthropic });

    setApiKey("anthropic", " sk-ant ");
    setApiKey("openai", "sk-openai");
    setModel("openai", "gpt-custom");
    setAiProvider("openai");

    expect(getAiConfig()).toEqual({ provider: "openai", apiKey: "sk-openai", model: "gpt-custom" });
    expect(localStorage.getItem("app.anthropicApiKey")).toBe("sk-ant");

    setModel("openai", "");
    expect(getModel("openai")).toBe(DEFAULT_MODELS.openai);
  });
});

describe("listModels", () => {
  it("keeps OpenAI text models only", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ data: [{ id: "gpt-a" }, { id: "gpt-a-audio" }, { id: "text-embedding-3" }, { id: "gpt-b" }] }),
      ),
    );
    expect(await listModels("openai", "sk")).toEqual(["gpt-b", "gpt-a"]);
    expect(isOpenAiTextModel("gpt-image-1")).toBe(false);
  });

  it("keeps Gemini models that support generateContent, without the models/ prefix", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          models: [
            { name: "models/gemini-x", supportedGenerationMethods: ["generateContent", "countTokens"] },
            { name: "models/embedding-001", supportedGenerationMethods: ["embedContent"] },
          ],
        }),
      ),
    );
    expect(await listModels("google", "AIza")).toEqual(["gemini-x"]);
  });

  it("reports an invalid key", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error: { message: "bad key" } }, 401)));
    await expect(listModels("openai", "sk")).rejects.toMatchObject({ code: "invalidKey" });
  });
});
