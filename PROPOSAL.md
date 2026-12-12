# Proposal: Deadline Reminder for Students

**Author:** Muxammadeli Urgenchbaev
**Project:** Deadline Reminder (MIT)
**Option:** Own project (Option 2)

## Problem
University students struggle to keep track of assignment, project and exam deadlines because the dates are spread across emails, chat groups, course pages and paper notes. A deadline written in one place is easily forgotten, and nothing warns the student before it is due. This matters because missed or last-minute work costs marks and adds stress. I will build a small web app where a student adds each deadline once, sees what is overdue or due soon, and can search, edit, complete and delete tasks. I will document and test it, and deliver it as a pull request.

## Users and stakeholders
- **Students** (primary users): add deadlines, see reminders, mark work done.
- **Instructor:** checks the PR, tests, docs and proposal against the guide.
- **Classmates:** may install and run the app, and review the PR.
- **Me (maintainer):** decides what is merged and keeps the issue tracker.

## Objective (SMART)
By December 25, build a responsive Deadline Reminder web app (HTML, CSS, Bootstrap, JavaScript) with task creation, editing, deletion, completion, search, due-date reminders and input validation (no empty titles, no missing or invalid dates), supported by at least 5 passing automated tests and README documentation, submitted as one pull request that closes the planned issue.

## Requirements
**Functional**
- Add a task with a title, an optional subject and a deadline date.
- Edit, delete, search and mark tasks as complete.
- Show a reminder banner for tasks that are overdue, due today or due within 2 days.
- Reject empty titles and missing or invalid dates with a clear message.
- Keep tasks after the page is reloaded (browser localStorage).

**Non-functional**
- Works in any modern browser; no server, no account, no build step.
- Responsive layout (Bootstrap) that works on a phone screen.
- Logic has no dependencies; tests run with Node.js 18+ using `npm test`.

## Scope
**IN:** add, edit, delete, search and complete tasks; deadline reminders; input validation; localStorage; automated tests; README; MIT license.
**OUT:** user accounts, cloud database, e-mail or push notifications, payments and a mobile application.

## Deliverables
- Pull request with working code (A), linked to a GitHub issue ("Closes #N")
- README with setup, usage and how to run the tests (B)
- At least 5 automated tests: normal case, edge case, bad input (C)
- Written review of a classmate's pull request (D)

## Timeline + risks

**Milestones**
- Dec 12 — Choose project and finish proposal
- Dec 14 — Complete core features and open draft PR
- Dec 18 — Add tests and documentation
- Dec 21 — Review a classmate's PR
- Dec 25 — Address feedback and submit

**Risks & plan B**
- Feature takes too long → prioritize add, delete and complete tasks; keep search and editing simple.
- Tests fail → fix one test at a time and rerun the full test suite.
- No external feedback → test locally and ask a classmate to review the PR.
- Browser storage unavailable → the app still works for the current session; the README notes this.
