# SAP Datasphere & BDC Academy — offline practice simulator

A self-contained React + Vite + Tailwind learning platform for **SAP Datasphere & Business Data Cloud**.
Runs entirely in your browser — no SAP tenant, no network, no `.wasm` files.

## Run it

```powershell
cd C:\Users\LODLC\Desktop\SAP\sap-bdc-academy
npm run dev
```

Then open http://localhost:5173

Production bundle: `npm run build` → `dist/` (open `dist/index.html` via any static server, e.g. `npm run preview`).

## What is built (Step 1 + Step 2)

**Step 1 — architecture**

| Piece | File |
|---|---|
| App shell, hash routing, breadcrumbs | `src/App.jsx` |
| Sidebar with all 5 modules / 28 lessons, per-module progress bars | `src/components/Sidebar.jsx` |
| `localStorage` progress store (completed lessons, quiz scores, bookmarks, lab states) | `src/lib/progress.js` |
| SQL sandbox — AlaSQL, pure JS, zero wasm; seeded MARA/MAKT/T001W/KNA1/VBAK/VBAP + `VBAK_LOG`, `DELTA_QUEUE` | `src/components/SqlSandbox.jsx`, `src/lib/samples.js` |
| 5-tab reusable lesson template | `src/components/LessonLayout.jsx` |
| Shared primitives (analogy, callouts, Mermaid, click-path stepper, copyable code, tables) | `src/components/Primitives.jsx` |
| Global quick-reference drawer: T-Codes (`DHCDCMON`, `DHRDBMON`, `DHADM`, `ODQMON`, `LTRC`, `SJOBREPO`, `RZ11`), error playbook, concept cards | `src/components/QuickReference.jsx`, `src/data/playbook.js` |
| Curriculum source of truth | `src/data/curriculum.js` |

**Step 2 — Module 1, Lessons 1 & 2** written to full template depth:

- `src/data/lessons/m1l1.jsx` — Evolution of SAP Data Warehousing (BW → Native HANA → S/4 Embedded → Datasphere → BDC)
- `src/data/lessons/m1l2.jsx` — BTP, Spaces, Repository & the Two Builders (incl. Free Trial vs. Free Tier, Business Builder deprecation)

Both carry the analogy → why → how → **Common Gotcha** structure, Mermaid architecture diagrams, an annotated click path,
a hands-on SQL lab with hint + answer checking, a CLI/SQL cheat sheet, and 5 interview questions (Beginner → Senior).

## Step 3 — waiting on your notes

Modules 2–5 are scaffolded as `queued` in the sidebar. Paste your OneNote notes / transcripts 2–3 lessons at a time and
they will be written to the same depth, preserving your exact terminology and caveats:

- BDC Foundation Layer vs. Datasphere Object Store positioning
- Delta mechanisms: **CDC, APE, RDB, ODQ**
- Deprecations: Data Flows vs. Replication Flows, Data Intelligence end of maintenance, Business Builder deprecation, "zero-copy" Delta Sharing nuances

To add a written lesson: create `src/data/lessons/<id>.jsx` exporting the lesson object, register it in
`src/data/lessons/index.js`, and flip `status: 'queued'` → `'ready'` in `src/data/curriculum.js`.

## Notes

- Sample data is deliberately realistic-but-synthetic: deletion-flagged materials (`LVORM = 'X'`), a second client (`MANDT 800`), blocked customers, mixed currencies, and a CDC change log with inserts/updates/deletes — so the labs teach real SAP semantics.
- Progress is per-browser. Clearing site data resets it.