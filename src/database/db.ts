import Dexie, { type EntityTable } from "dexie";
import { z } from "zod";

const text = z.string().max(100_000);
const time = z.number().int().nonnegative();
const key = z.string().min(1).max(150);
const answer = z.union([text, z.array(text), z.record(key, text)]);
const exam = z.object({
  name: text,
  ids: z.array(key).min(1),
  answers: z.record(key, answer),
  flags: z.array(key),
  order: z.record(key, z.array(text)),
  index: time,
  started: time,
  deadline: time.nullable(),
  paused: time.nullable(),
  pass: z.number().int().min(0).max(100),
  canPause: z.boolean(),
});
const topology = z
  .object({
    nodes: z
      .array(
        z.object({
          id: key,
          position: z.object({ x: z.number(), y: z.number() }),
          data: z.object({ label: text, device: text, ip: text, vlan: text }),
        }),
      )
      .max(200),
    edges: z.array(z.object({ id: key, source: key, target: key })).max(400),
  })
  .superRefine(({ nodes, edges }, ctx) => {
    const ids = new Set(nodes.map((node) => node.id));
    if (
      ids.size !== nodes.length ||
      new Set(edges.map((edge) => edge.id)).size !== edges.length ||
      edges.some((edge) => !ids.has(edge.source) || !ids.has(edge.target))
    ) {
      ctx.addIssue({
        code: "custom",
        message:
          "Node and connection IDs must be unique and connections must reference existing nodes.",
      });
    }
  });
export const statuses = [
  "Interested",
  "Preparing",
  "Applied",
  "Under review",
  "Assessment",
  "Interview scheduled",
  "Final interview",
  "Offer received",
  "Rejected",
  "Withdrawn",
  "Accepted",
] as const;
const optionalUrl = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]);
export const dataSchemas = {
  lessons: z.object({
    lesson: key,
    subject: key,
    viewed: time,
    completed: time.optional(),
    bookmarked: z.boolean(),
  }),
  exams: exam,
  attempts: exam.extend({ finished: time }),
  questionBookmarks: z.object({ question: key }),
  cards: z.object({
    interval: time,
    ease: z.number().min(1.3).max(3.2),
    repetitions: time,
    lapses: time,
    reviewedAt: time,
    due: time,
  }),
  decks: z.object({ name: text.min(1) }),
  customCards: z.object({ deck: key, front: text.min(1), back: text.min(1) }),
  cardBookmarks: z.object({ card: key }),
  reviews: z.object({
    card: key,
    rating: z.enum(["Again", "Hard", "Good", "Easy"]),
    at: time,
  }),
  notes: z.object({
    title: text,
    body: text,
    folder: text,
    tags: z.array(text),
    pinned: z.boolean(),
    lesson: text,
    subject: text,
  }),
  labs: z.object({ checked: z.array(key), finished: time.optional() }),
  topologies: topology.extend({ name: text }),
  queries: z.object({ title: text, sql: text }),
  interviews: z.object({
    question: key,
    response: text,
    notes: text,
    rubric: z.array(text),
    finished: time,
    audio: z.base64().max(1_000_000).optional(),
    mime: z
      .string()
      .max(120)
      .regex(/^audio\/[\w.+-]+(?:;[\w=.+-]+)*$/)
      .optional(),
  }),
  jobs: z.object({
    company: text.min(1),
    title: text.min(1),
    location: text,
    posting: optionalUrl,
    applied: text,
    arrangement: text,
    salary: text,
    contact: text,
    status: z.enum(statuses),
    interview: text,
    notes: text,
    followup: text,
    followedUp: z.string().max(10).optional(),
  }),
  resumes: z.object({
    name: text,
    email: text,
    phone: text,
    location: text,
    summary: text,
    education: text,
    skills: text,
    certifications: text,
    projects: text,
    experience: text,
    achievements: text,
  }),
  checklists: z.object({ label: text.min(1), checked: z.boolean() }),
  goals: z.object({
    label: text.min(1),
    date: text,
    subject: text,
    done: z.boolean(),
  }),
  study: z.object({
    subject: text,
    started: time,
    ended: time,
    minutes: z.number().nonnegative(),
  }),
  clocks: z.object({
    subject: text,
    started: time,
    deadline: time,
    mode: z.enum(["Focus", "Short break", "Long break"]),
  }),
  paths: z.object({ milestones: z.array(key) }),
};
export type Category = keyof typeof dataSchemas;
export type Data<K extends Category> = z.infer<(typeof dataSchemas)[K]>;
interface Row {
  key: string;
  category: Category;
  id: string;
  updated: number;
  data: unknown;
}
export type Entry<K extends Category> = {
  id: string;
  updated: number;
  data: Data<K>;
};
export const categories = Object.keys(dataSchemas) as Category[];
const categorySchema = z.enum(
  Object.keys(dataSchemas) as [Category, ...Category[]],
);
const rowSchema = z
  .object({
    category: categorySchema,
    id: key,
    updated: time,
    data: z.unknown(),
  })
  .superRefine((row, ctx) => {
    const result = dataSchemas[row.category].safeParse(row.data);
    if (!result.success)
      ctx.addIssue({
        code: "custom",
        path: ["data"],
        message: result.error.issues
          .map((issue) => issue.path.join(".") + " " + issue.message)
          .join("; "),
      });
  });
export const backupSchema = z
  .object({
    format: z.literal("it-career-hub"),
    version: z.literal(1),
    createdAt: z.iso.datetime(),
    categories: z.array(categorySchema),
    rows: z.array(rowSchema).max(50_000),
  })
  .superRefine(({ categories, rows }, ctx) => {
    const selected = new Set(categories);
    if (
      selected.size !== categories.length ||
      rows.some((row) => !selected.has(row.category)) ||
      new Set(rows.map((row) => row.category + "/" + row.id)).size !==
        rows.length
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Backup contains duplicate entries or undeclared categories.",
      });
    }
  });

export class HubDatabase extends Dexie {
  records!: EntityTable<Row, "key">;
  constructor(name = "it-career-hub") {
    super(name);
    this.version(1).stores({ records: "key, category, updated" });
    this.version(2).stores({
      records: "key, category, updated, [category+updated]",
    });
  }
}

export interface Repository<K extends Category> {
  list(): Promise<Entry<K>[]>;
  get(id: string): Promise<Entry<K> | undefined>;
  put(id: string, data: Data<K>): Promise<void>;
  remove(id: string): Promise<void>;
  update(
    id: string,
    change: (previous: Data<K> | undefined) => Data<K>,
  ): Promise<void>;
}

export function makeRepository<K extends Category>(
  db: HubDatabase,
  category: K,
): Repository<K> {
  const parse = (row: Row): Entry<K> | undefined => {
    const data = dataSchemas[category].safeParse(row.data);
    return data.success
      ? { id: row.id, updated: row.updated, data: data.data as Data<K> }
      : undefined;
  };
  const put = async (id: string, data: Data<K>) => {
    await db.records.put({
      key: category + "/" + key.parse(id),
      category,
      id,
      updated: Date.now(),
      data: dataSchemas[category].parse(data),
    });
  };
  const get = async (id: string) => {
    const row = await db.records.get(category + "/" + id);
    return row && parse(row);
  };
  return {
    async list() {
      const rows = await db.records
        .where("[category+updated]")
        .between([category, Dexie.minKey], [category, Dexie.maxKey])
        .reverse()
        .toArray();
      return rows.flatMap((row) => {
        const entry = parse(row);
        return entry ? [entry] : [];
      });
    },
    get,
    put,
    async remove(id) {
      await db.records.delete(category + "/" + id);
    },
    async update(id, change) {
      await db.transaction("rw", db.records, async () =>
        put(id, change((await get(id))?.data)),
      );
    },
  };
}

export const db = new HubDatabase();
export const repo = <K extends Category>(category: K) =>
  makeRepository(db, category);

export async function exportBackup(selected: Category[], database = db) {
  const rows = await database.records
    .where("category")
    .anyOf(selected)
    .toArray();
  const valid = rows
    .filter((row) => rowSchema.safeParse(row).success)
    .map(({ category, id, updated, data }) => ({
      category,
      id,
      updated,
      data,
    }));
  return backupSchema.parse({
    format: "it-career-hub",
    version: 1,
    createdAt: new Date().toISOString(),
    categories: selected,
    rows: valid,
  });
}

export async function restoreBackup(
  value: unknown,
  mode: "merge" | "replace",
  database = db,
) {
  const backup = backupSchema.parse(value);
  await database.transaction("rw", database.records, async () => {
    if (mode === "replace")
      await database.records
        .where("category")
        .anyOf(backup.categories)
        .delete();
    for (const row of backup.rows) {
      const recordKey = row.category + "/" + row.id;
      const existing = await database.records.get(recordKey);
      if (!existing || existing.updated <= row.updated) {
        await database.records.put({
          ...row,
          key: recordKey,
          data: dataSchemas[row.category].parse(row.data),
        });
      }
    }
  });
}

export async function clearCategories(selected: Category[]) {
  await db.records.where("category").anyOf(selected).delete();
}
export type Backup = z.infer<typeof backupSchema>;
