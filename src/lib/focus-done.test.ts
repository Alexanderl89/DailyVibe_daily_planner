import { afterEach, describe, expect, it, vi } from "vitest";
import { dismissDone, signalDone, useFocusDone } from "./focus-done";

describe("klart-signal i appen", () => {
  afterEach(() => { dismissDone(); vi.restoreAllMocks(); vi.useRealTimers(); });

  it("visar bannern och blinkar flikrubriken när fönstret inte har fokus", () => {
    vi.useFakeTimers(); vi.spyOn(document, "hasFocus").mockReturnValue(false);
    document.title = "Fokus – DailyVibe";
    signalDone("Skriva");
    expect(useFocusDone.getState().label).toBe("Skriva");
    expect(document.title).toBe("⏰ Klart! – Skriva");
    vi.advanceTimersByTime(1000);
    expect(document.title).toBe("🔔 Klart! – Skriva");
    dismissDone();
    expect(useFocusDone.getState().label).toBeNull();
    expect(document.title).toBe("Fokus – DailyVibe");
  });

  it("slutar blinka när fönstret får fokus", () => {
    vi.spyOn(document, "hasFocus").mockReturnValue(false);
    document.title = "Fokus – DailyVibe";
    signalDone("Läsa");
    window.dispatchEvent(new Event("focus"));
    expect(document.title).toBe("Fokus – DailyVibe");
    expect(useFocusDone.getState().label).toBe("Läsa"); // the banner stays until OK
  });

  it("blinkar inte om fönstret redan har fokus", () => {
    vi.spyOn(document, "hasFocus").mockReturnValue(true);
    document.title = "Fokus – DailyVibe";
    signalDone("Skriva");
    expect(document.title).toBe("Fokus – DailyVibe");
  });
});
