/* Deadline Reminder - DOM wiring. Task rules live in logic.js (TaskLogic). */
(function () {
  "use strict";

  var L = window.TaskLogic;
  var STORAGE_KEY = "deadline-reminder.tasks";

  var tasks = load();
  var editingId = null;

  var form = document.getElementById("task-form");
  var titleEl = document.getElementById("title");
  var subjectEl = document.getElementById("subject");
  var deadlineEl = document.getElementById("deadline");
  var errorEl = document.getElementById("form-error");
  var submitBtn = document.getElementById("submit-btn");
  var cancelBtn = document.getElementById("cancel-btn");
  var formTitle = document.getElementById("form-title");
  var searchEl = document.getElementById("search");
  var listEl = document.getElementById("task-list");
  var emptyEl = document.getElementById("empty-msg");
  var remindersEl = document.getElementById("reminders");

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return []; // storage blocked or corrupted: start empty
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch (e) { /* session only */ }
  }

  function today() { return L.toDateString(new Date()); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text; // textContent: user text is never parsed as HTML
    return node;
  }

  function statusLabel(task) {
    var s = L.getStatus(task, today());
    var d = L.daysUntil(task.deadline, today());
    if (s === "completed") return "Done";
    if (s === "overdue") return "Overdue by " + Math.abs(d) + (Math.abs(d) === 1 ? " day" : " days");
    if (s === "today") return "Due today";
    if (d === 1) return "Due tomorrow";
    return "Due in " + d + " days";
  }

  function renderReminders() {
    remindersEl.textContent = "";
    var urgent = L.getReminders(tasks, today());
    if (urgent.length === 0) return;
    var box = el("div", "alert alert-warning mb-0");
    box.appendChild(el("strong", "", "Reminders"));
    var ul = el("ul", "mb-0 mt-1 ps-3");
    urgent.forEach(function (t) {
      ul.appendChild(el("li", "", t.title + " - " + statusLabel(t)));
    });
    box.appendChild(ul);
    remindersEl.appendChild(box);
  }

  function renderList() {
    listEl.textContent = "";
    var visible = L.sortTasks(L.searchTasks(tasks, searchEl.value));

    visible.forEach(function (task) {
      var status = L.getStatus(task, today());
      var li = el("li", "list-group-item d-flex align-items-center task-item" + (task.completed ? " completed" : ""));

      var check = el("input", "form-check-input mt-0");
      check.type = "checkbox";
      check.checked = task.completed;
      check.setAttribute("aria-label", "Mark " + task.title + " as complete");
      check.addEventListener("change", function () {
        tasks = L.toggleComplete(tasks, task.id);
        persistAndRender();
      });

      var info = el("div", "flex-grow-1");
      info.appendChild(el("div", "task-title", task.title));
      var meta = task.deadline + (task.subject ? " · " + task.subject : "");
      info.appendChild(el("div", "small text-muted", meta));

      var badge = el("span", "badge badge-" + status, statusLabel(task));

      var actions = el("div", "task-actions d-flex gap-1");
      var editBtn = el("button", "btn btn-outline-secondary", "Edit");
      editBtn.type = "button";
      editBtn.addEventListener("click", function () { startEdit(task); });
      var delBtn = el("button", "btn btn-outline-danger", "Delete");
      delBtn.type = "button";
      delBtn.addEventListener("click", function () {
        tasks = L.deleteTask(tasks, task.id);
        if (editingId === task.id) stopEdit();
        persistAndRender();
      });
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(check);
      li.appendChild(info);
      li.appendChild(badge);
      li.appendChild(actions);
      listEl.appendChild(li);
    });

    if (visible.length === 0) {
      emptyEl.classList.remove("d-none");
      emptyEl.textContent = tasks.length === 0
        ? "No tasks yet. Add your first deadline above."
        : "No tasks match your search.";
    } else {
      emptyEl.classList.add("d-none");
    }
  }

  function persistAndRender() {
    save();
    renderReminders();
    renderList();
  }

  function startEdit(task) {
    editingId = task.id;
    titleEl.value = task.title;
    subjectEl.value = task.subject;
    deadlineEl.value = task.deadline;
    formTitle.textContent = "Edit task";
    submitBtn.textContent = "Save changes";
    cancelBtn.classList.remove("d-none");
    errorEl.textContent = "";
    titleEl.focus();
  }

  function stopEdit() {
    editingId = null;
    form.reset();
    formTitle.textContent = "Add a deadline";
    submitBtn.textContent = "Add task";
    cancelBtn.classList.add("d-none");
    errorEl.textContent = "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var fields = { title: titleEl.value, subject: subjectEl.value, deadline: deadlineEl.value };
    var result = L.validateTask(fields);
    if (!result.valid) {
      errorEl.textContent = result.errors.join(" ");
      return;
    }
    if (editingId) {
      tasks = L.editTask(tasks, editingId, fields);
    } else {
      tasks = tasks.concat([L.createTask(fields)]);
    }
    stopEdit();
    persistAndRender();
  });

  cancelBtn.addEventListener("click", stopEdit);
  searchEl.addEventListener("input", renderList);

  persistAndRender();
})();
