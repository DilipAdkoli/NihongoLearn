import { instruction } from "./tutor.ts";

export type Size = "Compact" | "Standard";
type Engine = {
  reload: (id: string) => Promise<void>;
  unload: () => Promise<void>;
  interruptGenerate: () => Promise<void>;
  chat: {
    completions: {
      create: (
        request: object,
      ) => Promise<{ choices: { message: { content: string } }[] }>;
    };
  };
};
type Runtime = {
  MLCEngine: new (options: {
    initProgressCallback: (evt: { progress: number }) => void;
  }) => Engine;
  deleteModelAllInfoInCache: (id: string) => Promise<void>;
};
const runtime = () =>
  (globalThis as typeof globalThis & { nihongoWebLLM?: Runtime }).nihongoWebLLM;
let inflight: Promise<Runtime> | undefined;
function load() {
  const ready = runtime();
  if (ready) return Promise.resolve(ready);
  if (!inflight)
    inflight = new Promise<Runtime>((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = "/reference/llm-0.2.89/start.js";
      script.onload = () => {
        const mod = runtime();
        if (mod) resolve(mod);
        else reject(Error("Missing runtime"));
      };
      script.onerror = () =>
        reject(Error("Cannot load the language model runtime"));
      document.head.appendChild(script);
    }).catch((e) => {
      inflight = undefined;
      throw e;
    });
  return inflight;
}
function model(size: Size, half: boolean) {
  return (
    "Qwen3-" +
    (size === "Compact" ? "0.6B" : "1.7B") +
    "-q4f" +
    (half ? "16" : "32") +
    "_1-MLC"
  );
}
export async function erase(size: Size) {
  const mod = await load();
  for (const precision of [true, false])
    await mod.deleteModelAllInfoInCache(model(size, precision));
}
export class WebTutor {
  engine?: Engine;
  async release() {
    const engine = this.engine;
    this.engine = undefined;
    if (engine) {
      await engine.interruptGenerate().catch(() => {});
      await engine.unload().catch(() => {});
    }
  }
  async reply(
    size: Size,
    prompt: string,
    signal: AbortSignal,
    progress: (n: number | undefined) => void,
  ) {
    const gpu = (
      navigator as unknown as {
        gpu?: {
          requestAdapter: () => Promise<{ features: Set<string> } | null>;
        };
      }
    ).gpu;
    if (!gpu) throw Error("WebGPU unavailable");
    const cancel = () => void this.release();
    signal.addEventListener("abort", cancel, { once: true });
    try {
      if (!this.engine) {
        const adapter = await gpu.requestAdapter();
        if (!adapter) throw Error("Missing graphics adapter");
        const mod = await load();
        signal.throwIfAborted();
        const engine = new mod.MLCEngine({
          initProgressCallback: (evt) => {
            if (!signal.aborted)
              progress(
                Math.round(100 * Math.min(1, Math.max(0, evt.progress))),
              );
          },
        });
        this.engine = engine;
        await engine.reload(model(size, adapter.features.has("shader-f16")));
      }
      signal.throwIfAborted();
      progress(undefined);
      const result = await this.engine.chat.completions.create({
        messages: [
          { role: "system", content: instruction },
          { role: "user", content: prompt + "\n/no_think" },
        ],
        max_tokens: 400,
        temperature: 0.35,
        extra_body: { enable_thinking: false },
      });
      signal.throwIfAborted();
      const reply = result.choices[0]?.message.content
        ?.replace(/<think>[\s\S]*?<\/think>/gi, "")
        .trim();
      if (!reply || reply.includes("<think>")) throw Error("No answer");
      return reply.slice(0, 5000);
    } catch (e) {
      await this.release();
      throw e;
    } finally {
      signal.removeEventListener("abort", cancel);
    }
  }
}
