export type PacketaPoint = { id: string | number; name: string };

declare global {
  interface Window {
    Packeta?: { Widget: { pick(key: string, cb: (p: PacketaPoint | null) => void, opts?: object): void } };
  }
}

/** Loaded only when a customer opens the picker, so the rest of the shop stays free of third-party code. */
export function loadPacketaScript(): Promise<void> {
  if (window.Packeta) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://widget.packeta.com/v6/www/js/library.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Packeta widget failed to load"));
    };
    document.head.appendChild(script);
  });
}
