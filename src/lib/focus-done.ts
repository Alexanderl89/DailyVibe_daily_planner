import { create } from "zustand";

// In-app "block is done" signal (banner + tab title) that works even when notifications are blocked.

export const useFocusDone = create<{ label: string | null }>(() => ({ label: null }));

let blink: ReturnType<typeof setInterval> | undefined;
let originalTitle = "";

/** Stops the tab title from blinking and puts the page's own title back. */
function stopBlink(): void {
  if (!blink) return;
  clearInterval(blink); blink = undefined;
  document.title = originalTitle;
  window.removeEventListener("focus", stopBlink);
}

/** Shows the done banner and, if the window isn't in focus, blinks the tab title until it is. */
export function signalDone(label: string): void {
  useFocusDone.setState({ label });
  if (typeof document === "undefined" || document.hasFocus()) return;
  stopBlink();
  originalTitle = document.title;
  // Both variants say "Klart", so the tab shows it even when the browser slows the blinking down in the background.
  const variants = [`⏰ Klart! – ${label}`, `🔔 Klart! – ${label}`];
  let i = 0;
  document.title = variants[0]!;
  blink = setInterval(() => { i = 1 - i; document.title = variants[i]!; }, 1000);
  window.addEventListener("focus", stopBlink);
}

/** Hides the done banner and stops any title blinking. */
export function dismissDone(): void {
  useFocusDone.setState({ label: null });
  if (typeof document !== "undefined") stopBlink();
}
