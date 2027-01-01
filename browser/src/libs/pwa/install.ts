type BeforeInstallPromptEvent = Event & { prompt: () => Promise<unknown> };

let promptEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setPromptEvent(event: BeforeInstallPromptEvent | null) {
  promptEvent = event;
  listeners.forEach((listener) => listener());
}

// The event can fire before React has mounted, so listen as soon as the module is loaded.
window.addEventListener('beforeinstallprompt', (event) => {
  setPromptEvent(event as BeforeInstallPromptEvent);
});
window.addEventListener('appinstalled', () => setPromptEvent(null));

export function subscribeInstall(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function canInstall(): boolean {
  return promptEvent !== null;
}

export async function install(): Promise<void> {
  const event = promptEvent;
  // A prompt can only be used once
  setPromptEvent(null);
  await event?.prompt();
}
