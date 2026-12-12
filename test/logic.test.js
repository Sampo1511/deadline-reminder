const test = require("node:test");
const assert = require("node:assert");
const L = require("../js/logic.js");

const TODAY = "2026-12-14";
const mk = (title, deadline, extra) =>
  Object.assign(L.createTask({ title, deadline }, title), extra || {});

// ---- validation: normal, edge and bad input ----

test("validateTask accepts a normal title and date", () => {
  assert.deepStrictEqual(L.validateTask({ title: "Math homework", deadline: "2026-12-20" }),
    { valid: true, errors: [] });
});

test("validateTitle rejects empty and whitespace-only titles (regression: empty task)", () => {
  assert.strictEqual(L.validateTitle("").valid, false);
  assert.strictEqual(L.validateTitle("   ").valid, false);
  assert.strictEqual(L.validateTitle(null).valid, false);
});

test("validateTitle boundary: 100 chars ok, 101 rejected", () => {
  assert.strictEqual(L.validateTitle("a".repeat(100)).valid, true);
  assert.strictEqual(L.validateTitle("a".repeat(101)).valid, false);
});

test("validateDeadline rejects missing, malformed and impossible dates", () => {
  assert.strictEqual(L.validateDeadline("").valid, false);
  assert.strictEqual(L.validateDeadline("tomorrow").valid, false);
  assert.strictEqual(L.validateDeadline("2026-02-31").valid, false);
  assert.strictEqual(L.validateDeadline("2026-13-01").valid, false);
  assert.strictEqual(L.validateDeadline("2028-02-29").valid, true); // leap day
});

test("createTask trims text and starts not completed", () => {
  const t = L.createTask({ title: "  Essay  ", subject: " English ", deadline: "2026-12-20" }, "x1");
  assert.deepStrictEqual(t, { id: "x1", title: "Essay", subject: "English", deadline: "2026-12-20", completed: false });
});

test("createTask throws on empty title", () => {
  assert.throws(() => L.createTask({ title: "", deadline: "2026-12-20" }), /cannot be empty/);
});

// ---- delete / complete / edit ----

test("deleteTask removes only the chosen task", () => {
  const list = [mk("a", "2026-12-20"), mk("b", "2026-12-21")];
  const out = L.deleteTask(list, "a");
  assert.strictEqual(out.length, 1);
  assert.strictEqual(out[0].id, "b");
  assert.strictEqual(list.length, 2); // original untouched
});

test("toggleComplete flips the flag both ways", () => {
  let list = [mk("a", "2026-12-20")];
  list = L.toggleComplete(list, "a");
  assert.strictEqual(list[0].completed, true);
  list = L.toggleComplete(list, "a");
  assert.strictEqual(list[0].completed, false);
});

test("editTask updates fields and rejects an empty title", () => {
  const list = [mk("a", "2026-12-20")];
  const out = L.editTask(list, "a", { title: "New title", deadline: "2026-12-22" });
  assert.strictEqual(out[0].title, "New title");
  assert.strictEqual(out[0].deadline, "2026-12-22");
  assert.throws(() => L.editTask(list, "a", { title: "  " }), /cannot be empty/);
});

// ---- search ----

test("searchTasks is case-insensitive and matches title or subject", () => {
  const list = [
    L.createTask({ title: "Physics lab report", subject: "Science", deadline: "2026-12-20" }, "1"),
    L.createTask({ title: "Read chapter 3", subject: "History", deadline: "2026-12-21" }, "2")
  ];
  assert.deepStrictEqual(L.searchTasks(list, "LAB").map(t => t.id), ["1"]);
  assert.deepStrictEqual(L.searchTasks(list, "history").map(t => t.id), ["2"]);
});

test("searchTasks: empty query returns all, no match returns empty", () => {
  const list = [mk("a", "2026-12-20"), mk("b", "2026-12-21")];
  assert.strictEqual(L.searchTasks(list, "").length, 2);
  assert.strictEqual(L.searchTasks(list, "zzz").length, 0);
});

// ---- reminders / status ----

test("getStatus covers overdue, today, soon, upcoming and completed", () => {
  assert.strictEqual(L.getStatus(mk("a", "2026-12-13"), TODAY), "overdue");
  assert.strictEqual(L.getStatus(mk("a", "2026-12-14"), TODAY), "today");
  assert.strictEqual(L.getStatus(mk("a", "2026-12-16"), TODAY), "soon");
  assert.strictEqual(L.getStatus(mk("a", "2026-12-17"), TODAY), "upcoming");
  assert.strictEqual(L.getStatus(mk("a", "2026-12-01", { completed: true }), TODAY), "completed");
});

test("daysUntil works across month and year boundaries", () => {
  assert.strictEqual(L.daysUntil("2027-01-01", "2026-12-31"), 1);
  assert.strictEqual(L.daysUntil("2026-12-14", "2026-12-14"), 0);
  assert.strictEqual(L.daysUntil("bad", "2026-12-14"), null);
});

test("getReminders returns only urgent, unfinished tasks sorted by date", () => {
  const list = [
    mk("far", "2027-01-30"),
    mk("soon", "2026-12-15"),
    mk("late", "2026-12-10"),
    mk("done", "2026-12-14", { completed: true })
  ];
  assert.deepStrictEqual(L.getReminders(list, TODAY).map(t => t.title), ["late", "soon"]);
});

test("sortTasks puts earliest first and completed last", () => {
  const list = [mk("b", "2026-12-20"), mk("c", "2026-12-01", { completed: true }), mk("a", "2026-12-18")];
  assert.deepStrictEqual(L.sortTasks(list).map(t => t.title), ["a", "b", "c"]);
});
