export type Area = "account" | "room";
export type Snapshot = { version: string; content: string };
const encoder = new TextEncoder();
function hex(data: ArrayBuffer) {
  return Array.from(new Uint8Array(data), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export function newCode(area: Area) {
  return (
    (area === "account" ? "NL-" : "ROOM-") +
    hex(crypto.getRandomValues(new Uint8Array(32)).buffer)
  );
}
export async function credentials(area: Area, code: string) {
  const prefix = area === "account" ? "NL-" : "ROOM-";
  if (
    !code.startsWith(prefix) ||
    !/^[0-9a-f]{64}$/.test(code.slice(prefix.length))
  )
    throw Error(
      "Check the complete " + area + " code, including " + prefix + ".",
    );
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(code),
    "HKDF",
    false,
    ["deriveBits", "deriveKey"],
  );
  const params = (scope: string) => ({
    name: "HKDF",
    hash: "SHA-256",
    salt: encoder.encode("nihongolearn/v1/" + area),
    info: encoder.encode(scope),
  });
  const proof = hex(
    await crypto.subtle.deriveBits(params("storage"), material, 256),
  );
  const key = await crypto.subtle.deriveKey(
    params("encryption"),
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  return { area, key, proof };
}
type Access = Awaited<ReturnType<typeof credentials>>;
function encode(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
export async function seal(access: Access, content: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = encoder.encode(content);
  if (data.length > 15000000)
    throw Error("Large account. Use Browser backup to move all your data.");
  const zip = typeof CompressionStream !== "undefined" && data.length > 1000;
  const bytes = zip
    ? await new Response(
        new Blob([data]).stream().pipeThrough(new CompressionStream("gzip")),
      ).arrayBuffer()
    : data;
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(access.area) },
    access.key,
    bytes,
  );
  const envelope = new Uint8Array(13 + cipher.byteLength);
  envelope.set(iv);
  envelope[12] = Number(zip);
  envelope.set(new Uint8Array(cipher), 13);
  return encode(envelope);
}
export async function unseal(access: Access, payload: string) {
  try {
    const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: bytes.slice(0, 12),
        additionalData: encoder.encode(access.area),
      },
      access.key,
      bytes.slice(13),
    );
    if (bytes[12] === 0) return new TextDecoder().decode(plain);
    if (bytes[12] !== 1) throw Error();
    const reader = new Blob([plain])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"))
      .getReader();
    const pieces: BlobPart[] = [];
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 15000000) {
        await reader.cancel();
        throw Error();
      }
      pieces.push(value.slice());
    }
    return await new Blob(pieces).text();
  } catch {
    throw Error(
      "Couldn’t decrypt this backup. Check your code and use a current browser.",
    );
  }
}
async function request(
  access: Access,
  op: string,
  version?: string | null,
  payload?: string,
) {
  let r: Response;
  try {
    r = await fetch("/api/vault", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        op,
        area: access.area,
        proof: access.proof,
        version,
        payload,
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw Error("Can’t reach sync. Check your connection and try again.");
  }
  if (r.status === 404 && r.headers.get("content-type")?.includes("json"))
    throw Error(
      "No matching " +
        access.area +
        ". Check the code or whether the record was deleted.",
    );
  if (r.status === 409)
    throw Error(
      "Another device saved changes. Refresh and retry to keep both sets of changes.",
    );
  if (r.status === 413)
    throw Error(
      "This record exceeds the sync limit. Use Browser backup instead.",
    );
  if (r.status === 429 || r.status === 507)
    throw Error(
      "The shared service has reached its limit. Try later or use Browser backup.",
    );
  if (!r.ok || !r.headers.get("content-type")?.includes("json"))
    throw Error(
      "Cloud service unavailable. Use the hosted site or try again later.",
    );
  return r.json() as Promise<{ version: string; payload: string }>;
}
export async function openRecord(area: Area, code: string): Promise<Snapshot> {
  const access = await credentials(area, code);
  const r = await request(access, "read");
  return { version: r.version, content: await unseal(access, r.payload) };
}
export async function saveRecord(
  area: Area,
  code: string,
  content: string,
  version: string | null,
): Promise<Snapshot> {
  const a = await credentials(area, code);
  const payload = await seal(a, content);
  const r = await request(a, "save", version, payload);
  if (!r.version)
    throw Error("Missing save confirmation. Sign in again before retrying.");
  return { version: r.version, content };
}
export async function removeRecord(area: Area, code: string, version: string) {
  await request(await credentials(area, code), "remove", version);
}
