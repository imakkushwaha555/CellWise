/// <reference types="office-js" />

import { evaluate, addressOf } from "./formula";
import {
  computeCell,
  formatResult,
  type FormatOptions,
  toGrid,
} from "./wordClient";

const TAG = "fx:"; // content-control tag prefix that stores a cell's formula
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const setStatus = (msg: string, err = false) => { $("status").textContent = msg; $("status").className = err ? "err" : ""; };

function readFormat(): FormatOptions {
  const decimalsEl = $("decimals") as HTMLSelectElement | null;
  const groupingEl = $("grouping") as HTMLSelectElement | null;
  const decimals = decimalsEl ? (decimalsEl.value === "auto" ? "auto" : Number(decimalsEl.value)) : "auto";
  const grouping = groupingEl ? groupingEl.value as FormatOptions["grouping"] : "international";
  return { decimals, grouping };
}

// Simple debounce: delay in ms after last event before firing
let lastSelectionTimer: NodeJS.Timeout | null = null;
const DEBOUNCE_MS = 300;

export async function run(fn: (ctx: Word.RequestContext) => Promise<void>) {
  try { await Word.run(fn); } catch (e: any) { setStatus(e?.message ?? String(e), true); }
}

// ---------------------------------------------------------------------------
// WordClient integration (mockable). The default real implementation wraps
// Office.js calls; a mock implementation lives in src/wordMock.ts and can be
// swapped in for unit tests without a live Word instance.
// ---------------------------------------------------------------------------

/**
 * Apply the formula shown in the task-pane input to the currently selected cell.
 */
export async function applyFormula(ctx: Word.RequestContext) {
  // Requirement-set check: WordApi 1.3 minimum.
  if (!Office.context.requirements.isSetSupported("WordApi")) {
    return setStatus("This add-in requires WordApi 1.3. Your version does not support it.", true);
  }

  const formula = $("formula") as HTMLInputElement;
  const formulaText = formula.value.trim();
  if (!formulaText.startsWith("=")) return setStatus("Formula must start with =", true);

  const cell = ctx.document.getSelection().parentTableCellOrNullObject;
  const table = ctx.document.getSelection().parentTableOrNullObject;
  cell.load("isNullObject,rowIndex,cellIndex");
  table.load("isNullObject,values");
  await ctx.sync();
  if (cell.isNullObject || table.isNullObject) {
    return setStatus("Place the cursor inside a table cell.", true);
  }

  const result = await computeCell(formulaText, toGrid(table.values ?? []));
  if (result.error) {
    return setStatus(`Formula error: ${result.error}`, true);
  }
  const text = formatResult(result.value, readFormat());

  // Content-control insertion / update inside the cell.
  const ccs = cell.body.contentControls; ccs.load("items/tag");
  await ctx.sync();
  const existing = ccs.items.find((c) => c.tag.startsWith(TAG));
  if (existing) {
    existing.tag = TAG + formulaText;
    existing.insertText(text, "Replace");
  } else {
    const cc = cell.body.getRange("Content").insertContentControl("PlainText");
    cc.tag = TAG + formulaText;
    cc.title = "Formula";
    cc.insertText(text, "Replace");
  }
  await ctx.sync();
  setStatus(`${addressOf(cell.rowIndex, cell.cellIndex)} ${formulaText} = ${text}`);
}

/**
 * Recalculate all formula cells stored in the selected table.
 */
export async function recalcTable(ctx: Word.RequestContext) {
  if (!Office.context.requirements.isSetSupported("WordApi")) {
    return setStatus("This add-in requires WordApi 1.3. Your version does not support it.", true);
  }

  const table = ctx.document.getSelection().parentTableOrNullObject;
  table.load("isNullObject,values");
  await ctx.sync();
  if (table.isNullObject) return setStatus("Place the cursor inside a table.", true);

  const ccs = table.getRange().contentControls; ccs.load("items/tag");
  await ctx.sync();

  const fx = ccs.items.filter((c) => c.tag.startsWith(TAG));
  const cells = fx.map((c) => {
    const tc = c.parentTableCell;
    tc.load("rowIndex,cellIndex");
    return tc;
  });
  await ctx.sync();

  const grid = toGrid(table.values);
  const errors: string[] = [];

  for (let pass = 0; pass < fx.length + 1; pass++) { // repeat so dependent formulas settle
    fx.forEach((c, i) => {
      try {
        grid[cells[i].rowIndex][cells[i].cellIndex] = evaluate(c.tag.slice(TAG.length), grid);
      } catch { /* reported below */ }
    });
  }
  fx.forEach((c, i) => {
    try {
      const v = evaluate(c.tag.slice(TAG.length), grid);
      c.insertText(formatResult(v, readFormat()), "Replace");
    } catch (e: any) {
      errors.push(`${addressOf(cells[i].rowIndex, cells[i].cellIndex)}: ${e.message}`);
      c.insertText("#ERR", "Replace");
    }
  });
  await ctx.sync();
  setStatus(
    errors.length ? errors.join("; ") : `Recalculated ${fx.length} formula(s).`,
    errors.length > 0,
  );
}

Office.onReady(() => {
  ($("apply") as HTMLButtonElement).onclick = () => run(applyFormula);
  ($("recalc") as HTMLButtonElement).onclick = () => run(recalcTable);
  Office.context.document.addHandlerAsync(Office.EventType.DocumentSelectionChanged, () => {
    if (lastSelectionTimer) clearTimeout(lastSelectionTimer);
    lastSelectionTimer = setTimeout(() => run(showSelection), DEBOUNCE_MS);
  });
  run(showSelection);
});

async function showSelection(ctx: Word.RequestContext) {
  const selection = ctx.document.getSelection();
  const cell = selection.parentTableCellOrNullObject;
  cell.load("isNullObject,rowIndex,cellIndex");
  await ctx.sync();

  $("addr").textContent = cell.isNullObject
    ? "—"
    : addressOf(cell.rowIndex, cell.cellIndex);
}