import { describe, expect, it } from "vitest";
import {
  convertNumber,
  ipv6,
  storageBytes,
  subnet,
  transferTime,
  vlsm,
} from "../src/algorithms/network";
import { base64Decode, base64Encode } from "../src/algorithms/utilities";
import { grade, isCorrect } from "../src/algorithms/exams";
import {
  DAY,
  localDay,
  mastery,
  remainingTime,
  schedule,
  streaks,
} from "../src/algorithms/study";
import { filterJobs, toCsv } from "../src/algorithms/career";
import { questions } from "../src/content";
import type { Entry } from "../src/database/db";

describe("network calculations", () => {
  it("computes conventional IPv4 network, masks, and host boundaries", () => {
    expect(subnet("192.0.2.77/26")).toMatchObject({
      network: "192.0.2.64",
      broadcast: "192.0.2.127",
      mask: "255.255.255.192",
      wildcard: "0.0.0.63",
      first: "192.0.2.65",
      last: "192.0.2.126",
      usable: 62,
    });
  });
  it("handles /0, /31, and /32", () => {
    expect(subnet("255.255.255.255/0")).toMatchObject({
      network: "0.0.0.0",
      broadcast: "255.255.255.255",
      total: 4294967296,
    });
    expect(subnet("192.0.2.11/31")).toMatchObject({
      network: "192.0.2.10",
      first: "192.0.2.10",
      last: "192.0.2.11",
      usable: 2,
      broadcast: "None",
    });
    expect(subnet("192.0.2.11/32")).toMatchObject({
      first: "192.0.2.11",
      last: "192.0.2.11",
      usable: 1,
    });
  });
  it.each([
    "192.0.2.1",
    "300.0.2.1/24",
    "192.0.2.1/33",
    "192.0.2.1/2e1",
    "192.00.2.1/24",
    "192.0.2.1/-1",
  ])("rejects malformed CIDR %s", (value) =>
    expect(() => subnet(value)).toThrow(),
  );
  it("allocates VLSM blocks and diagnoses exhaustion", () => {
    const result = vlsm("192.0.2.0/24", [
      { name: "Ops", hosts: 12 },
      { name: "Support", hosts: 60 },
      { name: "Eng", hosts: 27 },
    ]);
    expect(result.unused).toBe(144);
    expect(result.allocations.map((row) => [row.network, row.prefix])).toEqual([
      ["192.0.2.0", 26],
      ["192.0.2.64", 27],
      ["192.0.2.96", 28],
    ]);
    expect(() => vlsm("192.0.2.0/30", [{ name: "Ops", hosts: 3 }])).toThrow(
      /cannot fit/,
    );
  });
  it("normalizes IPv6 and finds the first longest run", () => {
    expect(ipv6("2001:0:0:1:0:0:0:1/64")).toMatchObject({
      compressed: "2001:0:0:1::1",
      network: "2001:0:0:1::/64",
    });
    expect(ipv6("2001:0:0:1:0:0:2:3").compressed).toBe("2001::1:0:0:2:3");
    expect(ipv6("0:0:0:0:0:ffff:c000:201")).toMatchObject({
      type: "IPv4-mapped",
      compressed: "::ffff:192.0.2.1",
    });
    expect(() => ipv6("2001::db8::1")).toThrow();
  });
  it("converts exact large integers and distinguishes binary storage", () => {
    expect(convertNumber("20000000000001", 16).Decimal).toBe(
      "9007199254740993",
    );
    expect(convertNumber("-100", 2).Hexadecimal).toBe("-4");
    expect(() => convertNumber("1002", 2)).toThrow();
    expect(storageBytes(1, "MiB")).toBe(1048576);
    expect(storageBytes(1, "MB")).toBe(1000000);
  });
  it("accounts for bit conversion and overhead", () => {
    expect(transferTime(1e9, 100, 20)).toBe(100);
    expect(() => transferTime(100, 0, 0)).toThrow();
    expect(() => transferTime(100, 20, 100)).toThrow();
  });
  it("round-trips Unicode Base64 and rejects invalid input", () => {
    expect(base64Decode(base64Encode("你好 · ñ 😀"))).toBe("你好 · ñ 😀");
    expect(() => base64Decode("abc!")).toThrow();
  });
});
describe("study rules", () => {
  it("grades every supported answer type and rejects extra selections", () => {
    const samples = Array.from(new Set(questions.map((item) => item.kind))).map(
      (kind) => questions.find((item) => item.kind === kind)!,
    );
    expect(samples).toHaveLength(8);
    expect(
      grade(
        samples,
        Object.fromEntries(samples.map((item) => [item.id, item.answer])),
      ).percent,
    ).toBe(100);
    expect(grade(samples, {}).correct).toBe(0);
    const multi = samples.find((question) => question.kind === "multiple")!;
    expect(isCorrect(multi, ["Urgency", "Impact", "Urgency"])).toBe(false);
    expect(isCorrect(multi, ["Urgency", "Impact"])).toBe(true);
  });
  it("recomputes timers from the absolute deadline and keeps paused time", () => {
    expect(remainingTime(10_000, null, 7000)).toBe(3000);
    expect(remainingTime(10_000, null, 12000)).toBe(0);
    expect(remainingTime(null, 6000, 12000)).toBe(6000);
    expect(remainingTime(null, null, 400)).toBe(null);
  });
  it("schedules easy, good, and relearning with a bounded ease factor", () => {
    const easy = schedule(undefined, "Easy", 0);
    expect(easy).toMatchObject({ interval: 4, repetitions: 1, due: 4 * DAY });
    const good = schedule(easy, "Good", DAY);
    expect(good.interval).toBe(11);
    const again = schedule(good, "Again", 2 * DAY);
    expect(again).toMatchObject({
      repetitions: 0,
      lapses: 1,
      interval: 0,
      due: 2 * DAY + 600000,
    });
    expect(schedule({ ...again, ease: 1.3 }, "Hard", 0).ease).toBe(1.3);
  });
  it("calculates consecutive local days, deduplication, and weighted mastery", () => {
    const date = (day: number) => new Date(2026, 10, day, 12).getTime();
    expect(localDay(date(10)) - localDay(date(9))).toBe(1);
    expect(
      streaks(
        [date(10), date(11), date(11), date(12), date(16), date(17)],
        date(18),
      ),
    ).toEqual({ current: 2, longest: 3 });
    expect(streaks([], date(18))).toEqual({ current: 0, longest: 0 });
    expect(mastery(2, 4, 3, 4)).toBe(65);
    expect(mastery(2, 4, 0, 0)).toBe(50);
  });
  it("filters job records and protects CSV formula cells", () => {
    const data = {
      title: "Support",
      location: "Manila",
      posting: "",
      applied: "",
      arrangement: "Hybrid",
      salary: "",
      contact: "",
      interview: "",
      notes: "",
      followup: "",
    };
    const jobs: Entry<"jobs">[] = [
      {
        id: "a",
        updated: 1,
        data: { ...data, company: "North", status: "Applied" },
      },
      {
        id: "b",
        updated: 2,
        data: { ...data, company: "East", status: "Preparing" },
      },
    ];
    expect(
      filterJobs(jobs, "manila", "Applied", "company").map((job) => job.id),
    ).toEqual(["a"]);
    expect(filterJobs(jobs, "", "", "company", "Remote")).toEqual([]);
    expect(toCsv([["=1+1", '"quoted"']])).toBe('"\'=1+1","""quoted"""');
  });
});
