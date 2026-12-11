# Tipo de Processo e Conclusão Automática Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add the controlled process type to the existing Google Sheet and read-only dashboard, and make `CONCLUIDO` set all five documentary checkboxes.

**Architecture:** The Google Sheet remains the source of truth. A bound Apps Script `onEdit` handler updates the five checkbox cells when a row's status is changed to `CONCLUIDO`; a one-time update completes existing concluded rows. The static dashboard resolves fields from CSV headers and displays, searches, and filters by process type.

**Tech Stack:** Google Sheets API via connected Drive tools, bound Google Apps Script, vanilla JavaScript, HTML, CSS, Node.js built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-11-process-type-completion-design.md`

## Global Constraints

- New column: `Tipo de Processo` at I, between `PROCESSO E-DOCS` and `AUTUAÇÃO`.
- Valid values: `ADESÃO EM ATA`, `PARTICIPE EM ATA`, `DISPENSA`, `LICITAÇÃO`.
- When `SITUAÇÃO` is normalized to `CONCLUIDO`, set all five checkbox values true.
- Backfill currently concluded rows to 100%.
- Keep the dashboard read-only and preserve unrelated sheet values, formulas, validations, and formatting.
- Do not send or publish changes to GitHub.

## Review Focus

- CSV columns after I shift by one; use header mapping and reject a missing or duplicate required header.
- Accent and case variants of `CONCLUIDO`; normalize consistently in the Apps Script handler and dashboard status classification.
- Multirow edits to the status column; only concluded rows should be set to all true.
- Existing non-concluded statuses and checkbox values must remain unchanged in the backfill.
- Blank type values and narrow screens; provide a useful blank state and preserve keyboard/table accessibility.

---

### Task 1: Testable CSV data parsing

**Files:**
- Create: `process-data.js`
- Modify: `index.html`
- Modify: `script.js`
- Create: `tests/process-data.test.js`

**Interfaces:**
- Produces `parseCSV(text)`, `parseProcess(row, headerMap)`, and `createHeaderMap(headers)` on `globalThis.ProcessData` for the dashboard and Node test harness.
- `parseProcess` returns `year`, `object`, `unit`, `quantity`, `edocs`, `processType`, `steps`, `done`, and `situation`.

- [x] Write failing Node built-in tests for a row with the added I column, the five shifted checkbox values, a missing or duplicate required header, and quoted CSV cells.
- [x] Run `node --test tests/process-data.test.js`; confirm the expected exports are missing.
- [x] Extract the parser and header mapping into `process-data.js`; require unique expected headers and derive all positions by header name.
- [x] Load `process-data.js` before `script.js` in `index.html` and update `loadData` to validate/map header names rather than fixed indexes.
- [x] Run the same test command; confirm all cases pass.

### Task 2: Dashboard type browsing and accessibility

**Files:**
- Modify: `index.html`
- Modify: `script.js`
- Modify: `style.css`
- Modify: `process-data.js`
- Extend: `tests/process-data.test.js`

**Interfaces:**
- Uses `ProcessData.createHeaderMap` and `ProcessData.parseProcess` from Task 1.
- Produces `ProcessData.filterProcesses(processes, filters)` for the selected year, situation, type, search, and progress filters, and `ProcessData.classifySituation(status)` for status styling.
- Dashboard filter id: `typeFilter`; each process exposes `processType`.

- [x] Add failing tests for type search/filter inclusion, blank type values, progress filtering, and normalized completed status classification.
- [x] Run the focused Node test; confirm the new behavior is not yet present.
- [x] Implement and test the pure filter and status classification functions; add a labeled type filter using the four controlled values, include type in search, and render its text in the process table.
- [x] Add `scope="col"` to all header cells, update every empty-row `colspan`, and rename the percent metric to `Progresso médio`.
- [x] Update the explanatory footnote for automatic completion; retain the existing horizontal table scrolling and focus treatments.
- [x] Run focused tests and inspect the page at desktop and narrow viewport widths.

### Task 3: Native sheet column, dropdown, and legacy backfill

**Files:**
- Modify: Google Sheet `ACOMPANHAMENTO_PROCESSOS`, tab `ACOMPANHAMENTO`, columns I:T.

**Interfaces:**
- Sheet ID `1Z5VHnNrh6TezlCIN4Rkcq1j0_vIJNrpKounAsRDQ2-A`; sheet ID `509268684`.
- New type column: I; shifted checkboxes: O:S; shifted status: T.

- [x] Confirm the connected account `felipeb.goncalves@gmail.com` has Editor access and freshly reread the header, formulas, validation, checkbox values, and grid dimensions.
- [x] Insert one native column at I and set `I1` to `Tipo de Processo` with the existing header style.
- [x] Apply strict one-of-list validation to `I2:I1000` with the four uppercase values; keep cells blank unless the user has already supplied a type.
- [x] Re-read row values and set O:S true only for rows whose T status normalizes to `CONCLUIDO`; leave other statuses/checkboxes untouched.
- [x] Verify H/I/J header order, formulas in J, dropdown rule, and legacy concluded rows.

### Task 4: Sheet completion trigger

**Files:**
- Create: `apps-script/Code.gs`
- Create: `tests/apps-script.test.js`
- Modify: bound Apps Script project attached to the same Google Sheet.

**Interfaces:**
- Handler: `function onEdit(e)`; watches the status column T and writes only the five checkbox columns O:S.
- Uses locale/case-insensitive normalization for `CONCLUIDO`.

- [x] Write a failing Node test harness for the pure status normalizer and an `onEdit` event covering single and multiple rows, an unrelated column, a non-concluded status, and an accent/case variant of `CONCLUIDO`.
- [x] Run `node --test tests/apps-script.test.js`; confirm it fails because the handler/normalizer is absent.
- [x] Implement the normalizer and handler; handle single- and multirow edits, ignore header and unrelated columns, and set only rows currently concluded.
- [x] Run the same test command; confirm all handler cases pass in the local fake-sheet harness.
- [x] Add the code to the bound project and verify the simple trigger is installed by the reserved `onEdit` name.
- [x] Re-read the Apps Script source and verify its saved contents match the tested local source.

### Task 5: Integrated verification and review

**Files:**
- Review: `index.html`, `script.js`, `process-data.js`, `style.css`, `apps-script/Code.gs`, Google Sheet tab `ACOMPANHAMENTO`.

- [x] Run `node --test tests/*.test.js` and report the exact result.
- [x] Load the published CSV and confirm header mapping, row count, type values, status, and five checkbox positions.
- [x] Inspect desktop and narrow viewport rendering, keyboard focus, table header scope, type filter/search, and progress metrics.
- [x] Re-read the full affected sheet range and verify no non-concluded checkbox values or unrelated statuses changed.
- [x] Review the final diff and Git status; leave all changes local and do not push or publish to GitHub.
