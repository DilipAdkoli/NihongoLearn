import { vault } from "../../api/vault.mjs";
import { BlobPreconditionFailedError } from "@vercel/blob";
import assert from "node:assert/strict";

// Drive the production handler without sending test records to real storage.
export async function fixture(page) {
  const files = new Map();
  let n = 0;
  const handle = vault(
    {
      async list({ prefix }) {
        return { blobs: [...files.keys()].filter((k) => k.startsWith(prefix)) };
      },
      async get(path, opts) {
        assert.equal(opts.access, "private");
        assert.equal(opts.useCache, false);
        const row = files.get(path);
        return row
          ? {
              blob: { etag: row.version },
              stream: new Response(row.value).body,
            }
          : null;
      },
      async put(path, value, opts) {
        assert.equal(opts.access, "private");
        assert.equal(opts.addRandomSuffix, false);
        assert.equal(opts.allowOverwrite, files.has(path));
        if (path.includes("/room/")) assert.equal(opts.ttlDays, 30);
        if (opts.ifMatch !== files.get(path)?.version)
          throw new BlobPreconditionFailedError();
        const version = '"' + ++n + '"';
        files.set(path, { value, version });
        return { etag: version };
      },
      async del(path, opts) {
        assert.equal(opts.ifMatch, files.get(path)?.version);
        files.delete(path);
      },
    },
    { BLOB_READ_WRITE_TOKEN: "memory" },
  );
  const requests = [];
  async function direct(body, origin = "https://example.test") {
    let status = 0,
      result;
    await handle(
      {
        method: "POST",
        body,
        headers: {
          origin,
          host: "example.test",
          "content-type": "application/json",
          "x-real-ip": "test",
        },
      },
      {
        status(code) {
          status = code;
          return this;
        },
        json(obj) {
          result = obj;
        },
        setHeader() {},
      },
    );
    return { status, result };
  }
  await page.context().route("**/api/vault", async (route) => {
    const body = route.request().postDataJSON();
    requests.push(body);
    const { status, result } = await direct(body);
    await route.fulfill({ status, json: result });
  });
  return { files, requests, direct };
}
