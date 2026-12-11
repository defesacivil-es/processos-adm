"use strict";

(function exposeProcessData(root) {
  const STEP_HEADERS = [
    "etp",
    "matriz de risco",
    "lista de verificacao etp",
    "tr",
    "orcamentos",
  ];
  const PROCESS_TYPES = [
    "ADESÃO EM ATA",
    "PARTICIPE EM ATA",
    "DISPENSA",
    "LICITAÇÃO",
  ];
  const REQUIRED_HEADERS = [
    "ano",
    "objeto",
    "unidade de medida",
    "qtd",
    "processo e-docs",
    "tipo de processo",
    ...STEP_HEADERS,
    "situacao",
  ];
  const HEADER_LABELS = {
    ano: "ANO",
    situacao: "SITUAÇÃO",
  };

  function normalize(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ");
  }

  function createHeaderMap(headers) {
    const positions = new Map();
    headers.forEach((header, index) => {
      const key = normalize(header);
      if (!positions.has(key)) positions.set(key, []);
      positions.get(key).push(index);
    });

    const map = Object.create(null);
    for (const header of REQUIRED_HEADERS) {
      const matches = positions.get(header) ?? [];
      if (matches.length !== 1) {
        const issue = matches.length ? "duplicado" : "ausente";
        throw new Error(
          `Cabeçalho obrigatório ${issue}: ${HEADER_LABELS[header] ?? header}`,
        );
      }
      map[header] = matches[0];
    }
    return map;
  }

  function parseCSV(text) {
    const result = [];
    let row = [];
    let field = "";
    let quoted = false;
    text = String(text ?? "").replace(/^\uFEFF/, "");
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') {
          field += '"';
          i++;
        } else if (char === '"') quoted = false;
        else field += char;
      } else if (char === '"') quoted = true;
      else if (char === ",") {
        row.push(field);
        field = "";
      } else if (char === "\n" || char === "\r") {
        if (char === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        field = "";
        if (row.some((value) => value.trim() !== "")) result.push(row);
        row = [];
      } else field += char;
    }
    if (quoted) throw new Error("Arquivo CSV incompleto (aspas sem fechamento).");
    row.push(field);
    if (row.some((value) => value.trim() !== "")) result.push(row);
    return result;
  }

  function boolValue(value) {
    return /^(true|verdadeiro|sim|1)$/i.test(String(value ?? "").trim());
  }

  function parseProcess(row, headerMap) {
    const get = (header) => String(row[headerMap[header]] ?? "").trim();
    const steps = STEP_HEADERS.map((header) => boolValue(get(header)));
    return {
      year: get("ano"),
      object: get("objeto"),
      unit: get("unidade de medida"),
      quantity: get("qtd"),
      edocs: get("processo e-docs"),
      processType: get("tipo de processo"),
      steps,
      done: steps.filter(Boolean).length,
      situation: get("situacao"),
    };
  }

  function filterProcesses(processes, filters = {}) {
    const search = normalize(filters.search);
    return processes.filter((process) => {
      if (filters.year && filters.year !== "all" && process.year !== filters.year)
        return false;
      if (
        filters.status &&
        filters.status !== "all" &&
        process.situation !== filters.status
      )
        return false;
      if (
        filters.processType &&
        filters.processType !== "all" &&
        process.processType !== filters.processType
      )
        return false;
      if (
        search &&
        !normalize(
          `${process.object} ${process.edocs} ${process.unit} ${process.processType}`,
        ).includes(search)
      )
        return false;
      if (filters.progress === "complete" && process.done !== 5) return false;
      if (
        filters.progress === "partial" &&
        (process.done === 0 || process.done === 5)
      )
        return false;
      if (filters.progress === "none" && process.done !== 0) return false;
      return true;
    });
  }

  function classifySituation(status) {
    const value = normalize(status);
    if (!value) return "undefined";
    if (
      value.includes("nao executado") ||
      value.includes("encerrado") ||
      value.includes("cancelado")
    )
      return "closed";
    if (value.includes("concluido") || value.includes("finalizado"))
      return "success";
    return "other";
  }

  const api = {
    PROCESS_TYPES,
    classifySituation,
    createHeaderMap,
    filterProcesses,
    normalize,
    parseCSV,
    parseProcess,
  };
  root.ProcessData = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
