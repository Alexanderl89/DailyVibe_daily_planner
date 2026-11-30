import { useApp } from "./store";
import { notifyDone, playChime } from "./focus-alert";
import { signalDone } from "./focus-done";

// A block that ended longer ago than this (tab closed, computer asleep) is saved silently.
export const LATE_LIMIT_MS = 60_000;

/** Ends the running focus block at its end time and signals it (sound, notification, banner), on any page; returns a stop function. */
export function startFocusTimer(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const finish = (start: number) => {
    const r = useApp.getState().running;
    if (!r || r.start !== start) return; // stopped or replaced meanwhile
    const late = Date.now() - (r.start + r.minutes * 60000);
    useApp.getState().stopTimer();
    if (late <= LATE_LIMIT_MS) { playChime(); notifyDone(r.label); signalDone(r.label); }
  };

  // One timeout at the exact end time: browsers throttle repeating timers in background tabs much harder.
  const schedule = () => {
    clearTimeout(timer);
    const r = useApp.getState().running; if (!r) return;
    timer = setTimeout(() => finish(r.start), Math.max(0, r.start + r.minutes * 60000 - Date.now()));
  };

  schedule();
  const unsubscribe = useApp.subscribe((s, prev) => { if (s.running !== prev.running) schedule(); });
  return () => { unsubscribe(); clearTimeout(timer); };
}
