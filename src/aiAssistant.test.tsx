import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { AppProviders } from "./components/providers/AppProviders";
import { AiAssistantDialog } from "./components/views/LetterEditor/AiAssistantDialog";
import { SettingsView } from "./components/views/SettingsView";
import { ANTHROPIC_API_KEY_STORAGE_KEY } from "./ai/aiSettings";
import { emptyLetterData, LetterData } from "./models/letterData";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  localStorage.removeItem(ANTHROPIC_API_KEY_STORAGE_KEY);
});

function renderDialog(data: LetterData, onApply = vi.fn()) {
  render(
    <MemoryRouter initialEntries={["/letters/1"]}>
      <AppProviders>
        <Routes>
          <Route
            path="/letters/1"
            element={<AiAssistantDialog visible data={data} onHide={vi.fn()} onApply={onApply} />}
          />
          <Route path="/settings" element={<div>Settings page</div>} />
        </Routes>
      </AppProviders>
    </MemoryRouter>,
  );
  return onApply;
}

describe("AI assistant dialog", () => {
  it("asks for an API key when none is set", async () => {
    renderDialog(emptyLetterData());
    expect(await screen.findByText("No API key set")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Open settings" }));
    expect(await screen.findByText("Settings page")).toBeDefined();
  });

  it("drafts a letter and applies subject and body", async () => {
    localStorage.setItem(ANTHROPIC_API_KEY_STORAGE_KEY, "sk-ant-test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            id: "msg_test",
            type: "message",
            role: "assistant",
            model: "claude-opus-5-5",
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  subject: "Cancellation of membership",
                  paragraphs: ["Dear Sir or Madam,", "I hereby cancel <my> membership.", "Kind regards"],
                }),
              },
            ],
            stop_reason: "end_turn",
            stop_sequence: null,
            usage: { input_tokens: 1, output_tokens: 1 },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    const onApply = renderDialog(emptyLetterData());

    const generate = await screen.findByRole("button", { name: "Generate" });
    expect((generate as HTMLButtonElement).disabled).toBe(true);

    fireEvent.change(screen.getByLabelText(/What is the letter about/), {
      target: { value: "cancel gym membership" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Generate" }));

    expect(await screen.findByText("Cancellation of membership")).toBeDefined();
    expect(screen.getByText("I hereby cancel <my> membership.")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(onApply).toHaveBeenCalledTimes(1));
    expect(onApply).toHaveBeenCalledWith({
      subject: "Cancellation of membership",
      content:
        "<p>Dear Sir or Madam,</p><p>I hereby cancel &lt;my&gt; membership.</p><p>Kind regards</p>",
    });
  });

  it("shows a readable error when the key is rejected", async () => {
    localStorage.setItem(ANTHROPIC_API_KEY_STORAGE_KEY, "sk-ant-wrong");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ type: "error", error: { type: "authentication_error", message: "invalid" } }),
          { status: 401, headers: { "content-type": "application/json" } },
        ),
      ),
    );

    renderDialog({ ...emptyLetterData(), content: "<p>Hello</p>" });
    fireEvent.click(await screen.findByRole("button", { name: "Generate" }));
    expect(
      await screen.findByText("The API key was rejected. Please check it in the settings."),
    ).toBeDefined();
  });
});

describe("API key setting", () => {
  it("stores and removes the key locally", async () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <SettingsView />
        </AppProviders>
      </MemoryRouter>,
    );

    const input = screen.getByLabelText("API key for Anthropic (Claude)");
    fireEvent.change(input, { target: { value: "  sk-ant-123  " } });
    expect(localStorage.getItem(ANTHROPIC_API_KEY_STORAGE_KEY)).toBe("sk-ant-123");

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(localStorage.getItem(ANTHROPIC_API_KEY_STORAGE_KEY)).toBeNull();
  });
});
