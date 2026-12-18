import type { Attempt } from "./storage.types";

// Keyed transactions keep simultaneous imports, answer writes and test retries idempotent.
let connection: Promise<IDBDatabase> | undefined;
function open() {
  if (!connection)
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const request = globalThis.indexedDB.open("nihongolearn-history", 1);
      request.onupgradeneeded = () =>
        request.result.createObjectStore("attempts", { keyPath: "id" });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          connection = undefined;
        };
        db.onclose = () => {
          connection = undefined;
        };
        resolve(db);
      };
    }).catch((error) => {
      connection = undefined;
      throw error;
    });
  return connection;
}
export async function readHistory() {
  const db = await open();
  return new Promise<Attempt[]>((resolve, reject) => {
    const tx = db.transaction("attempts", "readonly");
    const request = tx.objectStore("attempts").getAll();
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve(request.result);
  });
}
export async function appendHistory(records: readonly Attempt[]) {
  const db = await open();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("attempts", "readwrite");
    const store = tx.objectStore("attempts");
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve();
    for (const item of records) {
      const request = store.add(item);
      request.onerror = (event) => {
        if (request.error?.name === "ConstraintError") event.preventDefault();
      };
    }
  });
}
