"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const scriptSource = fs.readFileSync(
  path.join(__dirname, "../apps-script/Code.gs"),
  "utf8",
);
const context = vm.createContext({});
vm.runInContext(scriptSource, context);

class FakeRange {
  constructor(sheet, row, column, rowCount, columnCount) {
    Object.assign(this, { sheet, row, column, rowCount, columnCount });
  }
  getSheet() { return this.sheet; }
  getRow() { return this.row; }
  getLastRow() { return this.row + this.rowCount - 1; }
  getColumn() { return this.column; }
  getLastColumn() { return this.column + this.columnCount - 1; }
  getValues() {
    return Array.from({ length: this.rowCount }, (_, rowOffset) =>
      Array.from({ length: this.columnCount }, (_, columnOffset) =>
        this.sheet.values[this.row + rowOffset - 1][this.column + columnOffset - 1],
      ),
    );
  }
  setValues(values) {
    values.forEach((row, rowOffset) => {
      row.forEach((value, columnOffset) => {
        this.sheet.values[this.row + rowOffset - 1][this.column + columnOffset - 1] = value;
      });
    });
    this.sheet.writes++;
  }
}

function makeSheet(name = "ACOMPANHAMENTO") {
  return {
    name,
    writes: 0,
    values: Array.from({ length: 6 }, () => Array(20).fill(false)),
    getName() { return this.name; },
    getLastRow() { return this.values.length; },
    getRange(row, column, rowCount = 1, columnCount = 1) {
      return new FakeRange(this, row, column, rowCount, columnCount);
    },
  };
}

function editEvent(sheet, row, column, rowCount = 1, columnCount = 1) {
  return { range: new FakeRange(sheet, row, column, rowCount, columnCount) };
}

test("normalizes completed status across case and accent variants", () => {
  assert.equal(context.normalizeStatus(" CONCLUÍDO "), "concluido");
  assert.equal(context.normalizeStatus("concluido"), "concluido");
  assert.equal(context.normalizeStatus("ENCERRADO"), "encerrado");
});

test("marks only concluded rows for single and multirow status edits", () => {
  const sheet = makeSheet();
  sheet.values[1][19] = "CONCLUIDO";
  sheet.values[2][19] = "ENCERRADO / NÃO EXECUTADO";
  sheet.values[3][19] = "Concluído";

  context.onEdit(editEvent(sheet, 2, 20, 3, 1));

  assert.deepEqual(sheet.values[1].slice(14, 19), [true, true, true, true, true]);
  assert.deepEqual(sheet.values[2].slice(14, 19), [false, false, false, false, false]);
  assert.deepEqual(sheet.values[3].slice(14, 19), [true, true, true, true, true]);
  assert.equal(sheet.writes, 2);
});

test("ignores header edits, unrelated columns, and other sheets", () => {
  const sheet = makeSheet();
  sheet.values[0][19] = "CONCLUIDO";
  sheet.values[1][19] = "CONCLUIDO";
  context.onEdit(editEvent(sheet, 1, 20));
  context.onEdit(editEvent(sheet, 2, 19));
  context.onEdit(editEvent(makeSheet("DFD"), 2, 20));

  assert.deepEqual(sheet.values[1].slice(14, 19), [false, false, false, false, false]);
  assert.equal(sheet.writes, 0);
});
