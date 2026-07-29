# Robert's All-Tasks Backup Portal

A self-contained dashboard that archives and organizes all Manus tasks, GitHub repositories, and deployed apps/portals for Robert (B68 Designs).

**Live site:** https://b68designs.github.io/all-tasks-backup-portal/

## What's inside

| File | Purpose |
| --- | --- |
| `index.html` | The dashboard UI (dark theme, sidebar filters, search, stats, activity chart) |
| `app.js` | All dashboard logic: filtering, sorting, grid/list views, detail panel, live GitHub repo loading |
| `data.js` | Embedded snapshot of all Manus tasks (titles, URLs, credits, dates, statuses) |
| `tasks_data.json` | Raw JSON backup of the task archive for programmatic use |

## Features

The portal mirrors the layout of the co-worker reference dashboard. The **All Tasks** view shows every Manus task with status, type, agent, credit usage, and creation date, and each card opens a detail panel with a direct "Open in Manus" link and a per-task JSON download. The **GitHub Repos** view fetches repositories live from the GitHub API for the `b68designs` account. The **Apps & Portals** view collects the project-type and high-value tasks that produced deployed websites, portals, and tools.

Filters cover status (Completed / Waiting / Running), type (Standard / Project / Subtask), and agent (Manus 1.6 / 1.6 Lite / 1.6 Max), combined with full-text search (⌘K), three sort orders, and grid/list toggles.

## Updating the data

Task data is embedded in `data.js`. To refresh it, re-export tasks from the Manus API (`GET /v2/task.list`) and regenerate the `MANUS` constant. The GitHub repos section requires no updates because it loads live.

---

Built with Manus · Snapshot date is shown in the sidebar footer.
