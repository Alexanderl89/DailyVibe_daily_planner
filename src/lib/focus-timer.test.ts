import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startFocusTimer } from "./focus-timer";
import { playChime, notifyDone } from "./focus-alert";
import { useApp } from "./store";
import { useFocusDone } from "./focus-done";

vi.mock("./focus-alert", () => ({ playChime: vi.fn(), notifyDone: vi.fn() }));

describe("fokustimer", () => {
  let stop: () => void;
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 10, 29, 10)); useApp.getState().reset(); vi.mocked(playChime).mockClear(); vi.mocked(notifyDone).mockClear(); });
  afterEach(() => { stop(); vi.useRealTimers(); });

  it("avslutar blocket vid sluttid med ljud och notis", () => {
    stop = startFocusTimer();
    useApp.getState().startTimer({ taskId: "f", label: "Skriva", projectId: null, start: Date.now(), minutes: 25 });
    vi.advanceTimersByTime(25 * 60000 - 1000);
    expect(useApp.getState().running).not.toBeNull();
    vi.advanceTimersByTime(1000);
    expect(useApp.getState().running).toBeNull();
    expect(useApp.getState().sessions).toHaveLength(1);
    expect(playChime).toHaveBeenCalledOnce();
    expect(notifyDone).toHaveBeenCalledWith("Skriva");
    expect(useFocusDone.getState().label).toBe("Skriva");
  });

  it("ett block som tog slut medan fliken var stängd sparas tyst", () => {
    useApp.getState().startTimer({ taskId: "f", label: "Läsa", projectId: null, start: Date.now() - 2 * 3600000, minutes: 25 });
    stop = startFocusTimer(); // the tab is opened again two hours later
    vi.advanceTimersByTime(0);
    expect(useApp.getState().running).toBeNull();
    expect(useApp.getState().sessions).toHaveLength(1);
    expect(playChime).not.toHaveBeenCalled();
  });

  it("avbrutet block ger ingen signal", () => {
    stop = startFocusTimer();
    useApp.getState().startTimer({ taskId: "f", label: "Skriva", projectId: null, start: Date.now(), minutes: 25 });
    useApp.getState().stopTimer();
    vi.advanceTimersByTime(30 * 60000);
    expect(playChime).not.toHaveBeenCalled();
  });
});
