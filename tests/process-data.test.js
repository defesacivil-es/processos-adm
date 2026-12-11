"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  classifySituation,
  createHeaderMap,
  filterProcesses,
  parseCSV,
  parseProcess,
} = require("../process-data.js");

const headers = [
  "ANO",
  "OBJETO",
  "UNIDADE DE MEDIDA",
  "QTD",
  "LINHA PCA",
  "VALOR",
  "SETOR DEMANDANTE",
  "PROCESSO E-DOCS",
  "Tipo de Processo",
  "AUTUAÇÃO",
  "DATA AUTUAÇÃO",
  "OBSERVAÇÕES",
  "FASE",
  "N° do encaminhamento via e-flow (para GPC) e Data",
  "ETP",
  "MATRIZ DE RISCO",
  "LISTA DE VERIFICAÇÃO ETP",
  "TR",
  "ORÇAMENTOS",
  "SITUAÇÃO",
];

test("maps type and shifted checkbox/status columns by header", () => {
  const row = [
    "2026", "CAFÉ", "UN", "50", "", "", "GER ADM", "2026-3C1QG",
    "DISPENSA", "AUTUADO", "09/02/2026", "", "", "", "TRUE", "TRUE",
    "TRUE", "TRUE", "TRUE", "CONCLUIDO",
  ];
  const process = parseProcess(row, createHeaderMap(headers));

  assert.equal(process.processType, "DISPENSA");
  assert.deepEqual(process.steps, [true, true, true, true, true]);
  assert.equal(process.done, 5);
  assert.equal(process.situation, "CONCLUIDO");
});

test("rejects a missing required header", () => {
  assert.throws(() => createHeaderMap(headers.filter((header) => header !== "SITUAÇÃO")), /SITUAÇÃO/);
});

test("rejects duplicate required headers", () => {
  assert.throws(() => createHeaderMap([...headers, "ANO"]), /ANO/);
});

test("parses escaped quotes, commas, and embedded newlines in CSV fields", () => {
  assert.deepEqual(parseCSV('ANO,OBJETO,OBS\n2026,"CAFÉ, ""especial""","linha 1\nlinha 2"'), [
    ["ANO", "OBJETO", "OBS"],
    ["2026", 'CAFÉ, "especial"', "linha 1\nlinha 2"],
  ]);
});

test("filters by type, searches type text, and applies progress filters", () => {
  const processes = [
    { processType: "ADESÃO EM ATA", object: "Ar condicionado", done: 5 },
    { processType: "DISPENSA", object: "Café", done: 2 },
    { processType: "", object: "Notebook", done: 0 },
  ];

  assert.deepEqual(
    filterProcesses(processes, { processType: "ADESÃO EM ATA" }),
    [processes[0]],
  );
  assert.deepEqual(filterProcesses(processes, { search: "dispensa" }), [processes[1]]);
  assert.deepEqual(filterProcesses(processes, { progress: "partial" }), [processes[1]]);
});

test("classifies completed statuses with or without accents and casing", () => {
  assert.equal(classifySituation("CONCLUIDO"), "success");
  assert.equal(classifySituation("Concluído"), "success");
  assert.equal(classifySituation("ENCERRADO / NÃO EXECUTADO"), "closed");
  assert.equal(classifySituation(""), "undefined");
});
