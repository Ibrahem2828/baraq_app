// SecureStore has small per-value limits. Commit an ASCII manifest last.
export type Saved =
  | { kind: "plan"; id: number; title: string; tasks: { date: string; title: string; minutes: number; done: boolean }[] }
  | { kind: "cards"; id: number; title: string; cards: { front: string; back: string }[] };
export type Entry = Saved & { saved: number };
type Store = {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
  deleteItemAsync: (key: string) => Promise<void>;
};

const key = "baraq.khuta.v1";
const ttl = 86400000;
const chunkSize = 1500;
const limit = 64;
const part = (slot: number, i: number) => key + "." + slot + "." + i;

export function createArchive(store: Store, identity: () => string, clock = Date.now, generation = () => 0) {
  let queue = Promise.resolve();
  let active = 0;
  function sequence<T>(operation: () => Promise<T>) {
    const session = generation();
    const result = queue.then(() => { active = session; return operation(); });
    queue = result.then(() => undefined, () => undefined);
    return result;
  }
  async function manifest() {
    const raw = await store.getItemAsync(key);
    if (!raw) return null;
    const header = JSON.parse(raw);
    if (![0, 1].includes(header.slot) || !Number.isInteger(header.count) || header.count < 1 || header.count > limit)
      throw new Error("Incomplete snapshot");
    return header;
  }
  async function clean(slot: number, count: number) {
    for (let i = 0; i < count; i++) await store.deleteItemAsync(part(slot, i));
  }
  function check(owner: string) {
    if (!owner || generation() !== active || identity() !== owner) throw new Error("Session changed");
  }
  async function read(owner: string): Promise<Entry[]> {
    check(owner);
    const header = await manifest();
    check(owner);
    if (!header || header.owner !== owner) return [];
    let data = "";
    for (let i = 0; i < header.count; i++) {
      const chunk = await store.getItemAsync(part(header.slot, i));
      if (!chunk) throw new Error("Missing chunk");
      data += chunk;
    }
    check(owner);
    const decoded = JSON.parse(decodeURIComponent(data));
    if (decoded.owner !== owner || !Array.isArray(decoded.items)) throw new Error("Invalid archive");
    const now = clock();
    const valid: Entry[] = decoded.items.filter((item: Entry) => Number.isSafeInteger(item.saved) && item.saved <= now
      && now - item.saved < ttl && Number.isSafeInteger(item.id) && item.id > 0
      && typeof item.title === "string"
      && (item.kind === "plan" ? Array.isArray(item.tasks) && item.tasks.every(t =>
        typeof t.title === "string" && typeof t.date === "string" && Number.isInteger(t.minutes) && typeof t.done === "boolean")
        : item.kind === "cards" && Array.isArray(item.cards) && item.cards.every(c =>
          typeof c.front === "string" && typeof c.back === "string")));
    if (valid.length !== decoded.items.length) await write(owner, valid);
    check(owner);
    return valid;
  }
  async function clear() {
    await store.deleteItemAsync(key);
    await Promise.all([clean(0, limit), clean(1, limit)]);
  }
  async function write(owner: string, items: Entry[]) {
    check(owner);
    if (!items.length) return clear();
    const header = await manifest();
    const slot = header?.slot === 0 ? 1 : 0;
    const data = encodeURIComponent(JSON.stringify({ owner, items }));
    const count = Math.ceil(data.length / chunkSize);
    if (count > limit || items.length > 6) throw new Error("Snapshot limit");
    try {
      for (let i = 0; i < count; i++) {
        check(owner);
        await store.setItemAsync(part(slot, i), data.slice(i * chunkSize, (i + 1) * chunkSize));
      }
      check(owner);
      await store.setItemAsync(key, JSON.stringify({ owner, slot, count }));
    } catch (error) {
      await clean(slot, count).catch(() => undefined);
      throw error;
    }
    if (header) await clean(header.slot, header.count);
    check(owner);
  }
  return {
    list: () => {
      const owner = identity();
      return sequence(() => read(owner));
    },
    save: (item: Saved) => {
      const owner = identity();
      return sequence(async () => {
        const old = await read(owner);
        const next = [{ ...item, saved: clock() }, ...old.filter(x => x.id !== item.id || x.kind !== item.kind)];
        await write(owner, next);
      });
    },
    remove: (kind: Saved["kind"], id: number) => {
      const owner = identity();
      return sequence(async () => {
        const old = await read(owner);
        const next = old.filter(item => item.kind !== kind || item.id !== id);
        if (next.length !== old.length) await write(owner, next);
      });
    },
    purge: () => sequence(clear),
  };
}
