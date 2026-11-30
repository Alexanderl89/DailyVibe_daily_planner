// Sound and desktop notification for when a focus block ends.

let ctx: AudioContext | null = null;

/** Creates or resumes the audio context; call it from a click so the browser allows sound later. */
export function unlockAudio(): void {
  try { ctx ??= new AudioContext(); void ctx.resume(); } catch { /* no Web Audio: stay silent */ }
}

/** Plays three short, soft beeps. */
export function playChime(): void {
  try {
    ctx ??= new AudioContext(); void ctx.resume();
    const t0 = ctx.currentTime + 0.05;
    for (let i = 0; i < 3; i++) {
      const t = t0 + i * 0.35, osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02); // quick fade in and out so the beeps don't click
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.3);
    }
  } catch { /* no Web Audio: stay silent */ }
}

/** Asks for permission to show notifications, if the user hasn't decided yet. */
export function requestNotifyPermission(): void {
  if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
}

/** Tells whether notifications are denied or not supported, so the page can say so. */
export function notificationsBlocked(): boolean {
  return typeof Notification === "undefined" || Notification.permission === "denied";
}

/** Shows a desktop notification that the focus block for a task is done. */
export function notifyDone(label: string): void {
  if (typeof Notification !== "undefined" && Notification.permission === "granted") new Notification("Fokusblocket är klart", { body: label });
}
