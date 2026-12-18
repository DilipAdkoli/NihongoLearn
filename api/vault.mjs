import { createHash } from "node:crypto";
import * as storage from "@vercel/blob";

// Private, capability-addressed records. No user-supplied paths, public URLs,
// credentials or plaintext documents in responses, cache keys or logs.
const rates = new Map();
function tooMany(ip) {
  const minute = Math.floor(Date.now() / 60000);
  if (rates.size >= 4096)
    for (const [k, v] of rates) if (v.minute !== minute) rates.delete(k);
  if (rates.size >= 4096 && !rates.has(ip)) return true;
  const last = rates.get(ip);
  const count = last?.minute === minute ? last.count + 1 : 1;
  rates.set(ip, { minute, count });
  return count > 60;
}
export function vault(blobs, config) {
  return async function handle(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const reply = (code, obj = {}) => res.status(code).json(obj);
    const enabled = !!config.BLOB_READ_WRITE_TOKEN;
    if (req.method === "GET") return reply(200, { version: 1, enabled });
    if (req.method !== "POST") return reply(405);
    if (!enabled) return reply(503);
    const headers = req.headers;
    if (
      !headers.host ||
      headers.origin !== "https://" + headers.host ||
      !/^application\/json(?:;|$)/i.test(headers["content-type"] ?? "")
    )
      return reply(403);
    if (tooMany(String(headers["x-real-ip"] ?? "local"))) return reply(429);
    const body = req.body;
    if (!body || typeof body !== "object") return reply(400);
    const { area, op, proof, version, payload } = body;
    if (
      (area !== "room" && area !== "account") ||
      !["read", "save", "remove"].includes(op) ||
      typeof proof !== "string" ||
      !/^[a-f0-9]{64}$/.test(proof)
    )
      return reply(400);
    const scope = config.VERCEL_ENV === "production" ? "live" : "test";
    const prefix = "nihongo/v1/" + scope + "/" + area + "/";
    const key =
      prefix + createHash("sha256").update(proof).digest("hex") + ".enc";
    try {
      if (op === "read") {
        const record = await blobs.get(key, {
          access: "private",
          useCache: false,
        });
        if (!record) return reply(404);
        return reply(200, {
          version: record.blob.etag,
          payload: await new Response(record.stream).text(),
        });
      }
      const replace =
        typeof version === "string" &&
        /^[a-zA-Z0-9"+=_./-]{1,160}$/.test(version);
      if (op === "remove") {
        if (!replace) return reply(400);
        await blobs.del(key, { ifMatch: version });
        return reply(200, { removed: true });
      }
      if (!replace && version !== null) return reply(400);
      if (
        typeof payload !== "string" ||
        payload.length > (area === "room" ? 60000 : 2100000)
      )
        return reply(413);
      if (payload.length < 40 || !/^[a-zA-Z0-9+/]+={0,2}$/.test(payload))
        return reply(400);
      if (!replace) {
        // Bound stored records in both namespaces, independent of client behaviour.
        const limit = area === "room" ? 400 : 150;
        const existing = await blobs.list({ prefix, limit });
        if (existing.blobs.length >= limit || existing.hasMore)
          return reply(507);
      }
      const result = await blobs.put(key, payload, {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/octet-stream",
        allowOverwrite: replace,
        ...(replace ? { ifMatch: version } : {}),
        ...(area === "room" ? { ttlDays: 30 } : {}),
      });
      return reply(200, { version: result.etag });
    } catch (error) {
      if (
        error instanceof storage.BlobPreconditionFailedError ||
        /already exists/i.test(error?.message ?? "")
      )
        return reply(409);
      if (error instanceof storage.BlobNotFoundError) return reply(404);
      return reply(503);
    }
  };
}
export default vault(storage, process.env);
