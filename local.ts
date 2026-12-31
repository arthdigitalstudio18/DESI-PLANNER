// On-device replacement for the hosted backend: planner + photos live in IndexedDB.
let dbp: Promise<IDBDatabase> | null = null;
const open = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open("royalcore-2027", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction("kv", mode); const r = f(t.objectStore("kv"));
    t.oncomplete = () => ok(r.result as T); t.onerror = t.onabort = () => no(t.error);
  });
}
const get = <T,>(k: string) => run<T>("readonly", (s) => s.get(k));
const put = (k: string, v: any) => run("readwrite", (s) => s.put(v, k));
const urls: Record<string, string> = {};
const urlFor = async (key: string) => {
  if (!urls[key]) { const b = await get<Blob>(key); urls[key] = b ? URL.createObjectURL(b) : ""; }
  return urls[key];
};
// Without IndexedDB (some private windows) fall back to localStorage for the text.
export const createClient = (_?: unknown) => ({
  async getPlanner() {
    try { return { data: (await get<string>("planner")) ?? localStorage.getItem("royalcore") }; }
    catch { return { data: localStorage.getItem("royalcore") }; }
  },
  async savePlanner({ data }: { data: string }) {
    try { await put("planner", data); localStorage.removeItem("royalcore"); }
    catch { localStorage.setItem("royalcore", data); }
    navigator.storage?.persist?.();
  },
  async imageUrls({ keys }: { keys: string[] }) {
    return Promise.all(keys.map(async (key) => ({ key, url: await urlFor(key) })));
  },
});
export async function savePhoto(file: Blob) {
  const key = `vision/${Date.now()}-${Math.random().toString(36).slice(2)}`;
  // Shrink large camera photos so storage does not fill up.
  let blob: Blob = file;
  try {
    const bm = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bm.width, bm.height));
    const c = document.createElement("canvas"); c.width = bm.width * k; c.height = bm.height * k;
    c.getContext("2d")!.drawImage(bm, 0, 0, c.width, c.height);
    blob = (await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.85))) || file;
  } catch { /* keep the original */ }
  await put(key, blob);
  return { key, url: await urlFor(key) };
}
export async function downloadBackup(planner: any) {
  const photos: Record<string, string> = {};
  const keys = await run<IDBValidKey[]>("readonly", (s) => s.getAllKeys());
  for (const k of keys.map(String).filter((k) => k.startsWith("vision/"))) {
    const b = await get<Blob>(k);
    photos[k] = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result as string); f.readAsDataURL(b); });
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...planner, _photos: photos })], { type: "application/json" }));
  a.download = "royalcore-2027-backup.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function restorePhotos(parsed: any) {
  for (const [k, v] of Object.entries(parsed._photos || {})) await put(k, await (await fetch(v as string)).blob());
  delete parsed._photos;
  return parsed;
}
