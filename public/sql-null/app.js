// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut
/* global document */
"use strict";

const candidates = [1, 2, 3];
const blocked = [
  { val: 2, isNull: false },
  { val: 4, isNull: true },
];
let schemaNotNull = false;

function sqlNeq(x, cell) {
  if (cell.isNull) return "UNKNOWN";
  return x !== cell.val ? "TRUE" : "FALSE";
}
function and3(a, b) {
  if (a === "FALSE" || b === "FALSE") return "FALSE";
  if (a === "TRUE" && b === "TRUE") return "TRUE";
  return "UNKNOWN";
}
function evalNotIn(x, rows) {
  let acc = "TRUE";
  const parts = [];
  for (const r of rows) {
    const res = sqlNeq(x, r);
    parts.push(`${x} <> ${r.isNull ? "NULL" : r.val} (${res})`);
    acc = and3(acc, res);
  }
  return { val3: acc, passes: acc === "TRUE", detail: parts.join(" AND ") };
}
function evalNotExists(x, rows) {
  for (const r of rows) {
    if (!r.isNull && r.val === x) return false;
  }
  return true;
}

function makeSpan(text, cls) {
  const s = document.createElement("span");
  if (cls) s.className = cls;
  s.textContent = text;
  return s;
}

function render() {
  document.getElementById("btnNullable").className = "btn" + (!schemaNotNull ? " active" : "");
  document.getElementById("btnNotNull").className = "btn" + (schemaNotNull ? " active" : "");

  const chips = document.getElementById("blockedChips");
  const chipNodes = blocked.map((cell, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (cell.isNull ? " is-null" : "");
    b.textContent = cell.isNull ? "NULL" : String(cell.val);
    b.title = schemaNotNull ? "NOT NULL constraint prevents NULL values" : "Click to toggle NULL";
    b.addEventListener("click", () => {
      if (schemaNotNull) return;
      blocked[i].isNull = !blocked[i].isNull;
      render();
    });
    return b;
  });
  chips.replaceChildren(...chipNodes);

  const resNotIn = [];
  const resNotExists = [];
  const rowNodes = [];

  for (const x of candidates) {
    const ni = evalNotIn(x, blocked);
    const ne = evalNotExists(x, blocked);
    if (ni.passes) resNotIn.push(x);
    if (ne) resNotExists.push(x);
    const same = ni.passes === ne;

    const tr = document.createElement("tr");
    const tdX = document.createElement("td");
    tdX.textContent = String(x);

    const tdDetail = document.createElement("td");
    const cls = ni.val3 === "TRUE" ? "v-true" : ni.val3 === "FALSE" ? "v-false" : "v-null";
    tdDetail.append(document.createTextNode(`${ni.detail} -> `), makeSpan(ni.val3, cls));

    const tdWhere = document.createElement("td");
    tdWhere.append(makeSpan(ni.passes ? "KEEP" : "DROP", ni.passes ? "v-true" : "v-null"));

    const tdNe = document.createElement("td");
    tdNe.append(makeSpan(ne ? "KEEP" : "DROP", ne ? "v-true" : "v-false"));

    const tdEq = document.createElement("td");
    tdEq.append(makeSpan(same ? "SAME" : "MISMATCH", same ? "v-true" : "v-null"));

    tr.append(tdX, tdDetail, tdWhere, tdNe, tdEq);
    rowNodes.push(tr);
  }
  document.getElementById("traceBody").replaceChildren(...rowNodes);

  const sameAll = JSON.stringify(resNotIn) === JSON.stringify(resNotExists);
  document.getElementById("outNotIn").textContent = `Returned rows: [${resNotIn.join(", ")}]`;
  document.getElementById("outNotExists").textContent =
    `Returned rows: [${resNotExists.join(", ")}]`;
  document.getElementById("cardNotIn").className = "query-card " + (sameAll ? "match" : "mismatch");
  document.getElementById("cardNotExists").className =
    "query-card " + (sameAll ? "match" : "mismatch");

  const gate = document.getElementById("gateBox");
  if (schemaNotNull) {
    gate.className = "gate allowed";
    gate.replaceChildren(
      makeSpan("Lean 4 Schema Gate: ALLOWED (Theorem 2: AllNotNull holds on blocked.y)"),
      makeSpan("Rewrite provably equivalent"),
    );
  } else {
    gate.className = "gate blocked";
    gate.replaceChildren(
      makeSpan("Lean 4 Schema Gate: BLOCKED (Theorem 1: blocked.y is nullable)"),
      makeSpan(sameAll ? "Safe on this instance, UNSOUND on general data" : "LIVE BUG REPRODUCED"),
    );
  }
}

document.getElementById("btnNullable").addEventListener("click", () => {
  schemaNotNull = false;
  render();
});
document.getElementById("btnNotNull").addEventListener("click", () => {
  schemaNotNull = true;
  blocked.forEach((c) => {
    c.isNull = false;
  });
  render();
});

render();
