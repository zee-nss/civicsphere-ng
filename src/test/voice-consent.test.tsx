import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppSettingsProvider } from "@/lib/app-settings";
import { HoldToTalkButton } from "@/components/ask/HoldToTalkButton";

const getUserMedia = vi.fn();
const trackStop = vi.fn();

class MockMediaRecorder {
  state = "inactive";
  mimeType = "audio/webm";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;
  static isTypeSupported() { return true; }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.onstop?.(); }
}

function renderButton() {
  return render(
    <AppSettingsProvider>
      <HoldToTalkButton disabled={false} onAudio={vi.fn()} onUnavailable={vi.fn()} onError={vi.fn()} />
    </AppSettingsProvider>,
  );
}

beforeEach(() => {
  getUserMedia.mockResolvedValue({ getTracks: () => [{ stop: trackStop }] });
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
  vi.stubGlobal("MediaRecorder", MockMediaRecorder);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  getUserMedia.mockClear();
  trackStop.mockClear();
  vi.unstubAllGlobals();
});

describe("voice consent", () => {
  it("asks before the first recording and remembers acceptance", async () => {
    renderButton();
    const button = await screen.findByRole("button", { name: "Hold to talk" });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.keyDown(button, { key: "Enter" });

    expect(await screen.findByRole("dialog")).toBeVisible();
    expect(screen.getByText("Your voice will be turned into text by YarnGPT, an outside service, or by our own server. We do not keep your recording.")).toBeVisible();
    expect(getUserMedia).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "OK, use voice" }));
    expect(localStorage.getItem("civicsphere.voice-consent")).toBe("accepted");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not ask again after consent was accepted", async () => {
    localStorage.setItem("civicsphere.voice-consent", "accepted");
    renderButton();
    const button = await screen.findByRole("button", { name: "Hold to talk" });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.keyDown(button, { key: "Enter" });

    await waitFor(() => expect(getUserMedia).toHaveBeenCalledWith({ audio: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.keyUp(button, { key: "Enter" });
  });

  it("turns voice off when the person chooses Type instead", async () => {
    renderButton();
    const button = await screen.findByRole("button", { name: "Hold to talk" });
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.click(await screen.findByRole("button", { name: "Type instead" }));

    expect(localStorage.getItem("civicsphere.voice-consent")).toBe("declined");
    await waitFor(() => expect(button).toBeDisabled());
    expect(getUserMedia).not.toHaveBeenCalled();
    await waitFor(() => expect(JSON.parse(localStorage.getItem("civicsphere.a11y") ?? "{}")).toMatchObject({ voice: false }));
  });
});
