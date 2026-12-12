# Deadline Reminder

A small, open-source web app for students. Add every assignment, project and exam deadline in one place and get a reminder banner for anything overdue, due today or due within 2 days.

Built with HTML, CSS, Bootstrap 5 and plain JavaScript. No server, no account, no build step.

## Features
- Add, edit, delete and complete tasks
- Search by task title or subject
- Reminder banner and colour badges (overdue, today, soon, upcoming, done)
- Input validation: no empty titles, no missing or impossible dates (e.g. 2026-02-31)
- Tasks are saved in your browser (localStorage) and survive a reload

## Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/Sampo1511/deadline-reminder.git
   cd deadline-reminder
   ```
2. Open `index.html` in a modern browser (double-click it, or run `npx serve .`).
   Bootstrap is loaded from a CDN, so you need an internet connection the first time.

## Usage
1. Type a **Task** (required), an optional **Subject**, and choose a **Deadline**, then press **Add task**.
2. Tasks are sorted by deadline. Tick the checkbox to mark a task as done.
3. Press **Edit** to change a task (the form switches to "Edit task"), or **Delete** to remove it.
4. Type in the search box to filter by title or subject.

Example (today is 2026-12-14):

| Task | Deadline | Badge shown |
|------|----------|-------------|
| Databases report | 2026-12-13 | Overdue by 1 day |
| Lab slides | 2026-12-14 | Due today |
| English essay | 2026-12-16 | Due in 2 days |
| Final exam prep | 2027-01-10 | Due in 27 days |

The first three also appear in the **Reminders** banner at the top.

If you press **Add task** with an empty title you will see: `Task title cannot be empty.`

## Running the tests
Requires Node.js 18 or newer. There are no dependencies to install.

```bash
npm test
```

Expected result: all tests pass (`# pass 15`, `# fail 0`). The tests cover normal cases, edge cases (100/101 character titles, leap day, month and year boundaries) and bad input (empty title, impossible dates).

## Project structure
```
index.html        page layout (Bootstrap)
css/style.css     badge colours and small tweaks
js/logic.js       pure task logic: validation, search, status, reminders (tested)
js/app.js         DOM wiring and localStorage
test/             automated tests (node:test)
PROPOSAL.md       problem statement and plan
```

## Contributing
Issues and pull requests are welcome. Please open an issue first, create a feature branch, add a test for any bug you fix, and run `npm test` before opening a PR.

## License
[MIT](LICENSE) © 2026 Muxammadeli Urgenchbaev
