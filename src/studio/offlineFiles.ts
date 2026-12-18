export const scannerFiles = [
  "tesseract.min.js",
  "worker.min.js",
  "tesseract-core-lstm.wasm.js",
  "tesseract-core-simd-lstm.wasm.js",
  "tesseract-core-relaxedsimd-lstm.wasm.js",
  "jpn.traineddata.gz",
  "jpn_vert.traineddata.gz",
].map((file) => "/reference/ocr-v7/" + file);
export function inventory(paths: readonly string[]) {
  const all = new Set(paths);
  const saved = scannerFiles.filter((path) => all.has(path));
  return {
    saved,
    missing: scannerFiles.filter((path) => !all.has(path)),
    audio: [...all].filter((s) => s.endsWith(".mp3")).length,
    guide: all.has("/reference/guide.json"),
    words: all.has("/reference/words.json"),
    writing:
      all.has("/reference/kanji.json") && all.has("/reference/diagrams.json"),
    shell:
      all.has("/index.html") &&
      [...all].some(
        (s) => s.startsWith("/_expo/static/js/") && s.endsWith(".js"),
      ),
  };
}
export async function listFiles() {
  // Scope this report to the active offline build, even when other tabs use the previous build.
  const controller = navigator.serviceWorker?.controller;
  if (!controller) throw Error("Wait for offline setup to finish.");
  const name = await new Promise<string>((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => {
      channel.port1.close();
      reject(
        Error(
          "Use Update app or reopen this page to inspect the current download.",
        ),
      );
    }, 3500);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      channel.port1.close();
      if (
        typeof e.data === "string" &&
        /^nihongolearn-offline-[a-f0-9]{20}$/.test(e.data)
      )
        resolve(e.data);
      else reject(Error("Cannot read this offline version."));
    };
    controller.postMessage({ type: "current-cache" }, [channel.port2]);
  });
  const current = await caches.open(name);
  const records = await current.keys();
  return inventory(records.map((request) => new URL(request.url).pathname));
}
export async function prepareScanner(
  signal: AbortSignal,
  progress: (done: number) => void,
) {
  const data = await listFiles();
  let done = data.saved.length;
  progress(done);
  for (const file of data.missing) {
    signal.throwIfAborted();
    const response = await fetch(file, { signal });
    if (
      !response.ok ||
      response.redirected ||
      response.headers.get("Content-Type")?.includes("text/html")
    )
      throw Error("File unavailable");
    if (!(await response.arrayBuffer()).byteLength) throw Error("Empty file");
    progress(++done);
  }
  const updated = await listFiles();
  if (updated.missing.length) throw Error("Storage unavailable");
  return updated;
}
export async function removeScanner() {
  const keys = await caches.keys();
  for (const key of keys.filter((k) =>
    /^nihongolearn-offline-[a-f0-9]{20}$/.test(k),
  )) {
    const cache = await caches.open(key);
    await Promise.all(scannerFiles.map((path) => cache.delete(path)));
  }
  return listFiles();
}
