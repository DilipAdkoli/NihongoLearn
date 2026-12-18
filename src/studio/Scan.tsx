import { useEffect, useRef, useState } from "react";
import { recognize, layouts, pageSize, type Layout } from "./scanning";
import { type Book, parseDocument, textLimit } from "./immersion";
import { uniqueId, useStored } from "./browser";
import { useRouter } from "expo-router";
import { ToolLink, Voice } from "./ui";

export function Scan() {
  const router = useRouter();
  const [, save, storageError] = useStored<Book[]>("books", []);
  const [, select] = useStored("book", "");
  const [url, picture] = useState("");
  const [layout, choose] = useState<Layout>("Block of text");
  const [degree, rotate] = useState(0);
  const [crop, setCrop] = useState({ left: 0, right: 0, top: 0, bottom: 0 });
  const [busy, status] = useState("");
  const [issue, fail] = useState("");
  const [title, name] = useState("");
  const [text, edit] = useState("");
  const [ready, setReady] = useState(false);
  const photo = useRef<HTMLImageElement>(null);
  const job = useRef<AbortController | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(
    () => () => {
      job.current?.abort();
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  useEffect(() => {
    const el = canvas.current,
      img = photo.current;
    if (!el || !img || !ready || !img.naturalWidth) return;
    const x = (img.naturalWidth * crop.left) / 100,
      y = (img.naturalHeight * crop.top) / 100;
    const w = (img.naturalWidth * (100 - crop.left - crop.right)) / 100;
    const h = (img.naturalHeight * (100 - crop.top - crop.bottom)) / 100;
    const shape = pageSize(Math.max(1, w), Math.max(1, h));
    el.width = degree % 180 ? shape.height : shape.width;
    el.height = degree % 180 ? shape.width : shape.height;
    const ctx = el.getContext("2d");
    if (!ctx) {
      fail("Unable to open a drawing area.");
      return;
    }
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, el.width, el.height);
    ctx.translate(el.width / 2, el.height / 2);
    ctx.rotate((degree * Math.PI) / 180);
    ctx.drawImage(
      img,
      x,
      y,
      w,
      h,
      -shape.width / 2,
      -shape.height / 2,
      shape.width,
      shape.height,
    );
  }, [ready, url, degree, crop]);
  function open(file?: File) {
    if (!file) return;
    if (
      !/^image\/(png|jpeg|webp|bmp|avif)$/i.test(file.type) ||
      file.size > 20 * 1024 * 1024
    ) {
      fail("Use a PNG, JPEG, WebP, BMP or AVIF file up to 20 MB.");
      return;
    }
    job.current?.abort();
    status("");
    fail("");
    edit("");
    rotate(0);
    setReady(false);
    setCrop({ left: 0, right: 0, top: 0, bottom: 0 });
    name(file.name.replace(/\.[^.]+$/, "").slice(0, 80));
    picture(URL.createObjectURL(file));
  }
  async function scan() {
    if (!canvas.current || !ready || busy) return;
    const ctrl = new AbortController();
    job.current = ctrl;
    status("Loading Japanese text recognition…");
    fail("");
    try {
      const result = await recognize(
        canvas.current,
        layout,
        ctrl.signal,
        status,
      );
      if (ctrl.signal.aborted) return;
      if (!result) {
        fail(
          "No readable text found. Try cropping to a smaller area or choosing another layout.",
        );
        return;
      }
      edit(result.slice(0, textLimit));
    } catch {
      if (!ctrl.signal.aborted)
        fail(
          "Couldn’t read this image. For the first scan of each layout, connect to the internet. You can also type the text below.",
        );
    } finally {
      if (job.current === ctrl) {
        status("");
        job.current = null;
      }
    }
  }
  function read() {
    try {
      const book = {
        id: uniqueId(),
        title: title.trim() || "Scanned text",
        cues: parseDocument(text),
      };
      if (save((old) => [book, ...old]) && select(book.id))
        router.push({ pathname: "/studio", params: { tool: "reader" } });
    } catch {
      fail("Check the title and text, then try again.");
    }
  }
  return (
    <div className="stack">
      <section className="panel">
        <h2>Read Japanese in a photo</h2>
        <p>
          Use a clear photo of printed Japanese. Crop out other text and
          straighten the page. The image stays on this device. Save just the
          text when you’re ready.
        </p>
        <small>
          The first scan downloads any missing recognition files. Handwriting
          and decorative fonts may be unreliable.
        </small>
        <ToolLink tool="offline">Prepare for offline scanning</ToolLink>
        <div className="grid">
          <label>
            Choose a photo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/bmp,image/avif"
              disabled={!!busy}
              onChange={(e) => {
                open(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <label>
            Use camera
            <input
              type="file"
              capture="environment"
              accept="image/*"
              disabled={!!busy}
              onChange={(e) => {
                open(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {url && (
          <>
            <img
              key={url}
              hidden
              alt=""
              src={url}
              ref={photo}
              onLoad={() => setReady(true)}
              onError={() =>
                fail("Could not open this photo. Try a JPEG or PNG.")
              }
            />
            <canvas
              ref={canvas}
              className="scan"
              aria-label="Area to scan"
              hidden={!ready}
            />
            <details>
              <summary>Crop and rotate</summary>
              <div className="grid">
                {(["left", "right", "top", "bottom"] as const).map((side) => (
                  <label key={side}>
                    Trim {side} · {crop[side]}%
                    <input
                      disabled={!!busy}
                      type="range"
                      min="0"
                      max="48"
                      value={crop[side]}
                      onChange={(e) =>
                        setCrop({ ...crop, [side]: +e.target.value })
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="row">
                <button
                  disabled={!!busy}
                  onClick={() => rotate((degree + 90) % 360)}
                >
                  Rotate 90°
                </button>
                <button
                  disabled={!!busy}
                  onClick={() => {
                    rotate(0);
                    setCrop({ left: 0, right: 0, top: 0, bottom: 0 });
                  }}
                >
                  Reset crop
                </button>
              </div>
            </details>
            <label>
              Text layout
              <select
                disabled={!!busy}
                value={layout}
                onChange={(e) => choose(e.target.value as Layout)}
              >
                {Object.keys(layouts).map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <div className="row">
              {busy ? (
                <>
                  <span role="status">{busy}</span>
                  <button
                    onClick={() => {
                      job.current?.abort();
                      status("");
                    }}
                  >
                    Cancel scan
                  </button>
                </>
              ) : (
                <>
                  <button className="primary" disabled={!ready} onClick={scan}>
                    {text ? "Scan again" : "Scan Japanese"}
                  </button>
                  <button
                    onClick={() => {
                      picture("");
                      setReady(false);
                      fail("");
                    }}
                  >
                    Remove photo
                  </button>
                </>
              )}
            </div>
          </>
        )}
        {(issue || storageError) && <p role="alert">{issue || storageError}</p>}
      </section>
      <section className="panel">
        <h2>Check the text</h2>
        <small>Correct any misread characters before opening the reader.</small>
        <label>
          Title
          <input
            maxLength={80}
            value={title}
            onChange={(e) => name(e.target.value)}
          />
        </label>
        <label>
          Japanese text
          <textarea
            lang="ja"
            rows={5}
            value={text}
            disabled={!!busy}
            maxLength={textLimit}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        {text.trim() && <Voice text={text.slice(0, 400)} />}
        <div className="row">
          <button
            className="primary"
            disabled={!!busy || !text.trim()}
            onClick={read}
          >
            Save and read
          </button>
          {!!text.trim() && text.trim().length <= 30 && (
            <ToolLink tool="words" params={{ q: text.trim() }}>
              Look up text
            </ToolLink>
          )}
        </div>
      </section>
      <details className="panel">
        <summary>Recognition credits</summary>
        <p>
          On-device OCR uses{" "}
          <a href="https://github.com/naptha/tesseract.js">Tesseract.js</a>,{" "}
          <a href="/reference/ocr-v7/core-license.txt">Tesseract core</a> and{" "}
          <a href="https://github.com/tesseract-ocr/tessdata_fast">
            Japanese trained data
          </a>
          . <a href="/reference/ocr-v7/license.txt">Apache License 2.0</a>
        </p>
      </details>
    </div>
  );
}
