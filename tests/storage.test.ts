import "fake-indexeddb/auto";
import Dexie from "dexie";
import { afterEach, describe, expect, it } from "vitest";
import {
  backupSchema,
  exportBackup,
  HubDatabase,
  makeRepository,
  restoreBackup,
} from "../src/database/db";
const names: string[] = [];
const newName = () => {
  const name = "test-career-hub-" + crypto.randomUUID();
  names.push(name);
  return name;
};
const note = {
  title: "A note",
  body: "Practice evidence",
  folder: "Training",
  tags: ["test"],
  pinned: false,
  lesson: "",
  subject: "",
};
afterEach(async () => {
  await Promise.all(names.splice(0).map((name) => Dexie.delete(name)));
});
describe("local workspace storage", () => {
  it("migrates version 1 data into the category/update index", async () => {
    const name = newName(),
      legacy = new Dexie(name);
    legacy.version(1).stores({ records: "key, category, updated" });
    await legacy.table("records").put({
      key: "notes/a",
      category: "notes",
      id: "a",
      updated: 5,
      data: note,
    });
    legacy.close();
    const db = new HubDatabase(name);
    expect(await makeRepository(db, "notes").list()).toEqual([
      { id: "a", updated: 5, data: note },
    ]);
    db.close();
  });
  it("skips invalid records and validates backup rows", async () => {
    const db = new HubDatabase(newName());
    await makeRepository(db, "notes").put("valid", note);
    await db.records.put({
      key: "notes/invalid",
      category: "notes",
      id: "invalid",
      updated: 2,
      data: { body: 42 },
    });
    const backup = await exportBackup(["notes"], db);
    expect(backup.rows).toHaveLength(1);
    expect(backupSchema.safeParse({ ...backup, version: 8 }).success).toBe(
      false,
    );
    expect(
      backupSchema.safeParse({
        ...backup,
        rows: [{ ...backup.rows[0], data: { body: 42 } }],
      }).success,
    ).toBe(false);
    expect(
      backupSchema.safeParse({
        ...backup,
        rows: [backup.rows[0], backup.rows[0]],
      }).success,
    ).toBe(false);
    db.close();
  });
  it("restores selected categories, retains unrelated data, and merges by updated time", async () => {
    const source = new HubDatabase(newName()),
      target = new HubDatabase(newName());
    await makeRepository(source, "notes").put("one", note);
    const backup = await exportBackup(["notes"], source);
    await makeRepository(target, "notes").put("untouched", {
      ...note,
      title: "another",
    });
    await makeRepository(target, "goals").put("goal", {
      label: "Practice",
      date: "",
      subject: "",
      done: false,
    });
    await restoreBackup(backup, "merge", target);
    expect(await makeRepository(target, "notes").list()).toHaveLength(2);
    await makeRepository(target, "notes").put("one", {
      ...note,
      body: "Newer note",
    });
    await restoreBackup(
      { ...backup, rows: backup.rows.map((row) => ({ ...row, updated: 1 })) },
      "merge",
      target,
    );
    expect((await makeRepository(target, "notes").get("one"))?.data.body).toBe(
      "Newer note",
    );
    await restoreBackup(backup, "replace", target);
    expect(
      (await makeRepository(target, "notes").list()).map((row) => row.id),
    ).toEqual(["one"]);
    expect(await makeRepository(target, "goals").list()).toHaveLength(1);
    source.close();
    target.close();
  });
});
