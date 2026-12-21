import { createArchive } from "./archive";
import type { Saved } from "./archive";

const plan: Saved = { kind: "plan", id: 1, title: "خُطى", tasks: [] };
const cards: Saved = { kind: "cards", id: 1, title: "ملخّص", cards: [{ front: "علم", back: "Science" }] };
function fixture() {
  const data = new Map<string, string>();
  const ctx = { owner: "A", session: 1, now: 100, fail: false };
  const store = {
    getItemAsync: async (key: string) => data.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => {
      if (value.length > 1500 || (ctx.fail && key.endsWith(".1"))) throw Error("interrupted");
      data.set(key, value);
    },
    deleteItemAsync: async (key: string) => { data.delete(key); },
  };
  const open = () => createArchive(store, () => ctx.owner, () => ctx.now, () => ctx.session);
  return { open, data, ctx };
}
test("offline reopen, reconnect, coexisting IDs, delete and replacement", async () => {
  const { open } = fixture();
  const archive = open();
  await Promise.all([archive.save(plan), archive.save(cards)]);
  expect((await open().list()).map(x => x.kind)).toEqual(["cards", "plan"]);
  await archive.save({ ...plan, title: "تحديث" });
  expect((await open().list()).map(x => x.title)).toEqual(["تحديث", "ملخّص"]);
  await archive.remove("plan", 1);
  expect((await open().list()).map(x => x.kind)).toEqual(["cards"]);
});
test("expired, signed out, switched user, changed session", async () => {
  const { open, ctx, data } = fixture();
  const archive = open();
  await archive.save(plan);
  ctx.owner = "B";
  expect(await archive.list()).toEqual([]);
  ctx.owner = "";
  await expect(archive.list()).rejects.toThrow();
  ctx.owner = "A";
  const stale = archive.save(cards);
  ctx.session++;
  await expect(stale).rejects.toThrow();
  expect((await open().list()).length).toBe(1);
  ctx.now += 86400000;
  expect(await archive.list()).toEqual([]);
  expect(data.size).toBe(0);
});
test("interrupted save leaves committed snapshot, corrupted header fails closed", async () => {
  const { open, data, ctx } = fixture();
  const archive = open();
  await archive.save(plan);
  ctx.fail = true;
  await expect(archive.save({ ...cards, title: "س".repeat(500) })).rejects.toThrow();
  expect((await open().list()).map(x => x.title)).toEqual(["خُطى"]);
  data.set("baraq.khuta.v1", "{");
  await expect(archive.list()).rejects.toThrow();
  await archive.purge();
  expect(data.size).toBe(0);
});
