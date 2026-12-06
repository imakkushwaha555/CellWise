// Abstraction over the Word integration surface used by the task pane.
// A real implementation wraps Office.js (OfficeWordClient); a mock allows
// unit testing the task-pane logic without Word.

import { evaluate, type Grid } from "./formula.ts";

export interface CellRef { row: number; col: number; }

export interface TableSnapshot { values: string[][]; }

export interface CellState { ref: CellRef; text: string; formula: string | null; }

export interface RecalcOutcome { grid: Grid; errors: string[]; updated: CellRef[]; }

export interface WordClient {
  getSelectedLocation(): Promise<{ cell: CellRef | null; table: TableSnapshot | null }>;
  getCell(ref: CellRef): Promise<CellState | null>;
  setCellText(ref: CellRef, text: string): Promise<void>;
  recalcTable(table: TableSnapshot): Promise<RecalcOutcome>;
}

export function toGrid(values: string[][]): Grid {
  return values.map(r => r.map(v => {
    const n = parseFloat(String(v).replace(/[,\s$€£]/g, ""));
    return isNaN(n) ? null : n;
  }));
}

export interface FormatOptions {
  decimals: number | "auto";
  grouping: "none" | "international" | "indian";
}

export const DEFAULT_FORMAT: FormatOptions = { decimals: "auto", grouping: "international" };

function groupInteger(intStr: string, grouping: FormatOptions["grouping"]): string {
  if (grouping === "none") return intStr;
  if (grouping === "international") {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  // Indian grouping: 12,34,567 — first group of 3 from the right, then groups of 2.
  if (intStr.length <= 3) return intStr;
  const last3 = intStr.slice(-3);
  const rest = intStr.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return groupedRest + "," + last3;
}

export function formatResult(v: number, options: Partial<FormatOptions> = {}): string {
  const opts: FormatOptions = { ...DEFAULT_FORMAT, ...options };
  const maxDecimals = opts.decimals === "auto" ? 6 : opts.decimals;

  const neg = v < 0;
  const abs = Math.abs(v);
  const fixed = abs.toFixed(maxDecimals);
  const [intStr, fracStr] = fixed.split(".");

  let fraction = fracStr ?? "";
  if (opts.decimals === "auto") {
    fraction = fracStr?.replace(/0+$/, "") ?? "";
  }

  const grouped = groupInteger(intStr, opts.grouping);
  const isZero = /^0+$/.test(intStr) && !/[1-9]/.test(fraction);
  return (neg && !isZero ? "-" : "") + grouped + (fraction ? "." + fraction : "");
}

export async function computeCell(formula: string, grid: Grid): Promise<{ value: number; error: string | null }> {
  try {
    const v = evaluate(formula, grid);
    return { value: v, error: null };
  } catch (e: any) {
    return { value: 0, error: e?.message ?? String(e) };
  }
}
