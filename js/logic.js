/**
 * Deadline Reminder - pure task logic.
 * No DOM access here, so it can run in the browser and in Node tests.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TaskLogic = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MAX_TITLE_LENGTH = 100;
  var SOON_DAYS = 2;
  var DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  /** Turn "YYYY-MM-DD" into a UTC day number, or null if it is not a real date. */
  function parseDay(text) {
    var m = DATE_RE.exec(String(text || "").trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var t = Date.UTC(y, mo - 1, d);
    var check = new Date(t);
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
      return null; // e.g. 2026-02-31
    }
    return Math.round(t / 86400000);
  }

  /** Format a Date as local "YYYY-MM-DD". */
  function toDateString(date) {
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return date.getFullYear() + "-" + p(date.getMonth() + 1) + "-" + p(date.getDate());
  }

  /** Check a task title. Returns { valid, error }. */
  function validateTitle(title) {
    if (typeof title !== "string" || title.trim() === "") {
      return { valid: false, error: "Task title cannot be empty." };
    }
    if (title.trim().length > MAX_TITLE_LENGTH) {
      return { valid: false, error: "Task title must be at most " + MAX_TITLE_LENGTH + " characters." };
    }
    return { valid: true, error: "" };
  }

  /** Check a deadline string. Returns { valid, error }. */
  function validateDeadline(deadline) {
    if (typeof deadline !== "string" || deadline.trim() === "") {
      return { valid: false, error: "Please choose a deadline date." };
    }
    if (parseDay(deadline) === null) {
      return { valid: false, error: "Deadline must be a real date (YYYY-MM-DD)." };
    }
    return { valid: true, error: "" };
  }

  /** Validate a whole form at once. Returns { valid, errors: [] }. */
  function validateTask(fields) {
    var errors = [];
    var t = validateTitle(fields && fields.title);
    var d = validateDeadline(fields && fields.deadline);
    if (!t.valid) errors.push(t.error);
    if (!d.valid) errors.push(d.error);
    return { valid: errors.length === 0, errors: errors };
  }

  /** Create a task. Throws Error with the first validation message if input is bad. */
  function createTask(fields, id) {
    var result = validateTask(fields);
    if (!result.valid) throw new Error(result.errors[0]);
    return {
      id: id || String(Date.now()) + Math.random().toString(36).slice(2, 7),
      title: fields.title.trim(),
      subject: (fields.subject || "").trim(),
      deadline: fields.deadline.trim(),
      completed: false
    };
  }

  /** Return a new task list where task `id` has the given changes (validated). */
  function editTask(tasks, id, changes) {
    return tasks.map(function (task) {
      if (task.id !== id) return task;
      var merged = {
        title: changes.title !== undefined ? changes.title : task.title,
        subject: changes.subject !== undefined ? changes.subject : task.subject,
        deadline: changes.deadline !== undefined ? changes.deadline : task.deadline
      };
      var result = validateTask(merged);
      if (!result.valid) throw new Error(result.errors[0]);
      return Object.assign({}, task, {
        title: merged.title.trim(),
        subject: (merged.subject || "").trim(),
        deadline: merged.deadline.trim()
      });
    });
  }

  /** Return a new list without the task with this id. */
  function deleteTask(tasks, id) {
    return tasks.filter(function (task) { return task.id !== id; });
  }

  /** Return a new list with the completed flag of this task flipped. */
  function toggleComplete(tasks, id) {
    return tasks.map(function (task) {
      return task.id === id ? Object.assign({}, task, { completed: !task.completed }) : task;
    });
  }

  /** Case-insensitive search in title and subject. Empty query returns everything. */
  function searchTasks(tasks, query) {
    var q = String(query || "").trim().toLowerCase();
    if (q === "") return tasks.slice();
    return tasks.filter(function (task) {
      return task.title.toLowerCase().indexOf(q) !== -1 ||
             (task.subject || "").toLowerCase().indexOf(q) !== -1;
    });
  }

  /** Whole days from today ("YYYY-MM-DD" or Date) to the deadline. Negative = past. */
  function daysUntil(deadline, today) {
    var todayStr = today instanceof Date ? toDateString(today) : today;
    var a = parseDay(deadline), b = parseDay(todayStr);
    if (a === null || b === null) return null;
    return a - b;
  }

  /** One of: "completed", "overdue", "today", "soon", "upcoming". */
  function getStatus(task, today) {
    if (task.completed) return "completed";
    var days = daysUntil(task.deadline, today);
    if (days === null) return "upcoming";
    if (days < 0) return "overdue";
    if (days === 0) return "today";
    if (days <= SOON_DAYS) return "soon";
    return "upcoming";
  }

  /** Sort by deadline (earliest first); completed tasks go last. Returns a new list. */
  function sortTasks(tasks) {
    return tasks.slice().sort(function (a, b) {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.deadline < b.deadline) return -1;
      if (a.deadline > b.deadline) return 1;
      return a.title.localeCompare(b.title);
    });
  }

  /** Tasks that need attention now: not completed and overdue / today / soon. */
  function getReminders(tasks, today) {
    return sortTasks(tasks).filter(function (task) {
      var s = getStatus(task, today);
      return s === "overdue" || s === "today" || s === "soon";
    });
  }

  return {
    MAX_TITLE_LENGTH: MAX_TITLE_LENGTH,
    SOON_DAYS: SOON_DAYS,
    parseDay: parseDay,
    toDateString: toDateString,
    validateTitle: validateTitle,
    validateDeadline: validateDeadline,
    validateTask: validateTask,
    createTask: createTask,
    editTask: editTask,
    deleteTask: deleteTask,
    toggleComplete: toggleComplete,
    searchTasks: searchTasks,
    daysUntil: daysUntil,
    getStatus: getStatus,
    sortTasks: sortTasks,
    getReminders: getReminders
  };
});
