"use strict";

const ACCOMPANHAMENTO_SHEET = "ACOMPANHAMENTO";
const STATUS_COLUMN = 20;
const STEP_START_COLUMN = 15;
const STEP_COUNT = 5;

function normalizeStatus(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function onEdit(event) {
  if (!event || !event.range) return;

  const editedRange = event.range;
  const sheet = editedRange.getSheet();
  if (sheet.getName() !== ACCOMPANHAMENTO_SHEET) return;
  if (
    editedRange.getColumn() > STATUS_COLUMN ||
    editedRange.getLastColumn() < STATUS_COLUMN
  )
    return;

  const firstRow = Math.max(2, editedRange.getRow());
  const lastRow = Math.min(editedRange.getLastRow(), sheet.getLastRow());
  if (firstRow > lastRow) return;

  const statuses = sheet
    .getRange(firstRow, STATUS_COLUMN, lastRow - firstRow + 1, 1)
    .getValues();
  const completeSteps = Array(STEP_COUNT).fill(true);

  statuses.forEach(([status], index) => {
    if (normalizeStatus(status) !== "concluido") return;
    sheet
      .getRange(firstRow + index, STEP_START_COLUMN, 1, STEP_COUNT)
      .setValues([completeSteps]);
  });
}
