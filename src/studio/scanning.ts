export const layouts = {
  "Block of text": "6",
  "Single line": "7",
  "Vertical Japanese": "5",
  "Scattered text": "11",
} as const;
export type Layout = keyof typeof layouts;
export function pageSize(width: number, height: number) {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1
  )
    throw Error("The image has no readable area.");
  const scale = Math.min(2200 / Math.max(width, height), 1);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}
export function trimOCR(input: string) {
  return input
    .replace(/[\r\t]/g, " ")
    .replace(
      /([\p{Script=Han}ぁ-んァ-ヶー])[ ]+(?=[\p{Script=Han}ぁ-んァ-ヶー。、])/gu,
      "$1",
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
type Engine = {
  setParameters: (params: Record<string, string>) => Promise<unknown>;
  recognize: (source: HTMLCanvasElement) => Promise<{ data: { text: string } }>;
  terminate: () => Promise<unknown>;
};
type OCR = {
  createWorker: (
    lang: string,
    engine: number,
    options: object,
  ) => Promise<Engine>;
};
declare global {
  interface Window {
    Tesseract?: OCR;
  }
}
let loading: Promise<OCR> | undefined;
const path = "/reference/ocr-v7";
function library(): Promise<OCR> {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!loading)
    loading = new Promise<OCR>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = path + "/tesseract.min.js";
      script.async = true;
      script.onload = () => {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(Error());
      };
      script.onerror = () => reject(Error());
      document.head.append(script);
    }).catch((err) => {
      loading = undefined;
      throw err;
    });
  return loading;
}
export async function recognize(
  source: HTMLCanvasElement,
  layout: Layout,
  signal: AbortSignal,
  onProgress: (status: string) => void,
) {
  const runtime = await library();
  signal.throwIfAborted();
  let worker: Engine | undefined;
  let disposed = false;
  const shutdown = () => {
    if (worker && !disposed) {
      disposed = true;
      void worker.terminate().catch(() => {});
    }
  };
  let rejectTask: (reason?: unknown) => void = () => {};
  const failure = new Promise<never>((_, reject) => {
    rejectTask = reject;
  });
  const abort = () => {
    shutdown();
    rejectTask(Error("Cancelled"));
  };
  signal.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(
    () => rejectTask(Error("Recognition took too long.")),
    90000,
  );
  const base = location.origin + path;
  let failed = false;
  try {
    const result = await Promise.race([
      failure,
      (async () => {
        worker = await runtime.createWorker(
          layout === "Vertical Japanese" ? "jpn_vert" : "jpn",
          1,
          {
            workerPath: base + "/worker.min.js",
            workerBlobURL: false,
            corePath: base,
            langPath: base,
            cacheMethod: "none",
            errorHandler: (e: unknown) => rejectTask(e),
            logger: (m: { status: string; progress: number }) => {
              if (!signal.aborted && !failed && m.status === "recognizing text")
                onProgress(
                  "Reading Japanese · " + Math.round(100 * m.progress) + "%",
                );
            },
          },
        );
        if (failed || signal.aborted) {
          shutdown();
          throw Error();
        }
        await worker.setParameters({ tessedit_pageseg_mode: layouts[layout] });
        return worker.recognize(source);
      })(),
    ]);
    return trimOCR(result.data.text);
  } finally {
    failed = true;
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
    shutdown();
  }
}
