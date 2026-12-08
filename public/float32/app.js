// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut
/* global document, requestAnimationFrame */
"use strict";

const f32Buf = new ArrayBuffer(4);
const f32View = new Float32Array(f32Buf);
const u32View = new Uint32Array(f32Buf);

function float32Bits(x) {
  f32View[0] = x;
  return u32View[0];
}
function bitsToFloat32(u) {
  u32View[0] = u >>> 0;
  return f32View[0];
}
function nextFloat32(x) {
  const f = Math.fround(x);
  if (f === 0) return bitsToFloat32(1);
  const b = float32Bits(f);
  return bitsToFloat32(f > 0 ? b + 1 : b - 1);
}
function ulp32(x) {
  const f = Math.fround(Math.abs(x));
  if (f === 0) return Math.pow(2, -149);
  return Math.abs(nextFloat32(f) - f);
}
function fmtBin32(u) {
  const s = u.toString(2).padStart(32, "0");
  return { sign: s[0], exp: s.slice(1, 9), mant: s.slice(9) };
}

const slT0 = document.getElementById("slT0");
const slDt = document.getElementById("slDt");
const microCanvas = document.getElementById("microCanvas");
const mctx = microCanvas.getContext("2d");

function makeSpan(text, cls) {
  const el = document.createElement("span");
  if (cls) el.className = cls;
  el.textContent = text;
  return el;
}

function drawMicroscope() {
  const t0 = Math.fround(parseFloat(slT0.value));
  const dt = Math.pow(10, parseFloat(slDt.value));
  const u = ulp32(t0);
  const exactSum = t0 + dt;
  const f32Sum = Math.fround(exactSum);
  const lost = f32Sum === t0;

  document.getElementById("lblT0").textContent = `${t0.toFixed(1)} K`;
  document.getElementById("lblDt").textContent = `${dt.toExponential(2)} K`;

  const W = microCanvas.width;
  const H = microCanvas.height;
  mctx.clearRect(0, 0, W, H);

  const span = t0 === 0 ? Math.max(dt * 2.4, 1e-6) : Math.max(u * 3.2, dt * 1.45);
  const xOf = (val) => 70 + ((val - (t0 - span * 0.25)) / (span * 1.35)) * (W - 140);
  const axisY = 115;

  mctx.strokeStyle = "#d4d4d8";
  mctx.lineWidth = 2;
  mctx.beginPath();
  mctx.moveTo(40, axisY);
  mctx.lineTo(W - 40, axisY);
  mctx.stroke();

  if (t0 > 0) {
    const b0 = float32Bits(t0);
    const maxTicks = Math.min(18, Math.ceil(span / u) + 2);
    for (let k = -2; k <= maxTicks; k++) {
      const tk = bitsToFloat32(b0 + k);
      const x = xOf(tk);
      if (x < 45 || x > W - 45) continue;
      mctx.strokeStyle = k === 0 ? "#18181b" : "#a1a1aa";
      mctx.lineWidth = k === 0 ? 2.5 : 1.5;
      mctx.beginPath();
      mctx.moveTo(x, axisY - (k === 0 ? 22 : 14));
      mctx.lineTo(x, axisY + (k === 0 ? 22 : 14));
      mctx.stroke();
      if (k === 0 || k === 1 || k === 2) {
        mctx.fillStyle = "#52525b";
        mctx.font = "11px ui-monospace, monospace";
        mctx.textAlign = "center";
        mctx.fillText(k === 0 ? "T0" : `T0 + ${k} ULP`, x, axisY + 38);
      }
    }
    const fenceX = xOf(t0 + 0.5 * u);
    if (fenceX > 45 && fenceX < W - 45) {
      mctx.save();
      mctx.setLineDash([4, 4]);
      mctx.strokeStyle = "#c83e2b";
      mctx.lineWidth = 1.5;
      mctx.beginPath();
      mctx.moveTo(fenceX, 42);
      mctx.lineTo(fenceX, axisY + 28);
      mctx.stroke();
      mctx.fillStyle = "#c83e2b";
      mctx.font = "600 11px system-ui, sans-serif";
      mctx.textAlign = "center";
      mctx.fillText("1/2 ULP rounding fence", fenceX, 34);
      mctx.restore();
    }
  } else {
    mctx.fillStyle = "#0f766e";
    mctx.font = "600 12px system-ui, sans-serif";
    mctx.textAlign = "left";
    mctx.fillText("Near 0 K: float32 spacing is ~1e-45 (continuous for 1e-5 K updates)", 50, 42);
    const x0 = xOf(0);
    mctx.strokeStyle = "#18181b";
    mctx.lineWidth = 2.5;
    mctx.beginPath();
    mctx.moveTo(x0, axisY - 22);
    mctx.lineTo(x0, axisY + 22);
    mctx.stroke();
  }

  const x0 = xOf(t0);
  const xExact = Math.min(W - 50, xOf(exactSum));
  const xRes = Math.min(W - 50, xOf(f32Sum));

  mctx.strokeStyle = "#2563eb";
  mctx.lineWidth = 2.5;
  mctx.beginPath();
  mctx.moveTo(x0, axisY - 34);
  mctx.lineTo(xExact, axisY - 34);
  mctx.stroke();
  mctx.fillStyle = "#2563eb";
  mctx.beginPath();
  mctx.arc(xExact, axisY - 34, 5, 0, Math.PI * 2);
  mctx.fill();
  mctx.font = "600 11.5px ui-monospace, monospace";
  mctx.textAlign = "left";
  mctx.fillText("exact: T0 + dT", Math.min(xExact + 8, W - 135), axisY - 30);

  mctx.fillStyle = lost ? "#c83e2b" : "#0f766e";
  mctx.beginPath();
  mctx.arc(xRes, axisY, 7, 0, Math.PI * 2);
  mctx.fill();
  mctx.font = "700 12px system-ui, sans-serif";
  mctx.textAlign = "center";
  mctx.fillText(lost ? "snaps back to T0 (update lost)" : "float32 result", xRes, axisY + 62);

  const verdict = document.getElementById("verdictBox");
  verdict.className = "verdict " + (lost ? "lost" : "kept");
  const ulpText =
    t0 === 0
      ? "1.40e-45 K (subnormal)"
      : `${u.toExponential(2)} K (half-ULP = ${(0.5 * u).toExponential(2)} K)`;
  verdict.replaceChildren(
    makeSpan(`ULP at ${t0.toFixed(0)} K: ${ulpText}`),
    makeSpan(
      `float32(T0 + dT) - T0: ${(f32Sum - t0).toExponential(2)} K (${lost ? "100% LOST" : "KEPT"})`,
    ),
  );

  const b = fmtBin32(float32Bits(t0));
  const bitsWrap = document.createElement("span");
  bitsWrap.append(
    document.createTextNode("IEEE-754 bits of T0: "),
    makeSpan(b.sign, "bit-s"),
    document.createTextNode(" "),
    makeSpan(b.exp, "bit-e"),
    document.createTextNode(" "),
    makeSpan(b.mant, "bit-m"),
  );
  document
    .getElementById("bitsBox")
    .replaceChildren(bitsWrap, makeSpan("(1 sign, 8 exponent, 23 mantissa)"));
}

document.querySelectorAll("[data-preset-t0]").forEach((btn) => {
  btn.addEventListener("click", () => {
    slT0.value = btn.dataset.presetT0;
    slDt.value = Math.log10(parseFloat(btn.dataset.presetDt)).toFixed(2);
    drawMicroscope();
  });
});
slT0.addEventListener("input", drawMicroscope);
slDt.addEventListener("input", drawMicroscope);

const N = 64;
const BG_T = 288.0;
const AMP = 0.01;
const R = 0.12;
const MAX_STEPS = 1000;

let stepCount = 0;
let running = true;
let qExact;
let qF32;
let qMix;
let qPert;
let lostF32 = 0;
let totalUpdates = 0;
let lostMix = 0;
let lostPert = 0;

function resetSim() {
  stepCount = 0;
  lostF32 = 0;
  lostMix = 0;
  lostPert = 0;
  totalUpdates = 0;
  qExact = new Float64Array(N);
  qF32 = new Float32Array(N);
  qMix = new Float32Array(N);
  qPert = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = (i - N / 2) / (N / 10);
    const bump = AMP * Math.exp(-0.5 * x * x) + 0.0025 * Math.sin(((2 * Math.PI * i) / N) * 3);
    qExact[i] = BG_T + bump;
    qF32[i] = Math.fround(BG_T + bump);
    qMix[i] = Math.fround(BG_T + bump);
    qPert[i] = Math.fround(bump);
  }
  drawSim();
}

function stepOne() {
  if (stepCount >= MAX_STEPS) return;
  const nExact = new Float64Array(N);
  const nF32 = new Float32Array(N);
  const nMix = new Float32Array(N);
  const nPert = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const l = (i - 1 + N) % N;
    const r = (i + 1) % N;
    const dqE = R * (qExact[l] - 2 * qExact[i] + qExact[r]);
    nExact[i] = qExact[i] + dqE;

    const dqF = Math.fround(
      Math.fround(R) * Math.fround(Math.fround(qF32[l] - qF32[i]) + Math.fround(qF32[r] - qF32[i])),
    );
    const nxtF = Math.fround(qF32[i] + dqF);
    if (dqF !== 0 && nxtF === qF32[i]) lostF32++;
    nF32[i] = nxtF;

    const dqM = R * (qMix[l] - 2 * qMix[i] + qMix[r]);
    const nxtM = Math.fround(qMix[i] + dqM);
    if (dqM !== 0 && nxtM === qMix[i]) lostMix++;
    nMix[i] = nxtM;

    const dqP = Math.fround(
      Math.fround(R) *
        Math.fround(Math.fround(qPert[l] - qPert[i]) + Math.fround(qPert[r] - qPert[i])),
    );
    const nxtP = Math.fround(qPert[i] + dqP);
    if (dqP !== 0 && nxtP === qPert[i]) lostPert++;
    nPert[i] = nxtP;
    totalUpdates++;
  }
  qExact = nExact;
  qF32 = nF32;
  qMix = nMix;
  qPert = nPert;
  stepCount++;
}

function rmsErrPct(arr, isPert) {
  let num = 0;
  let den = 0;
  for (let i = 0; i < N; i++) {
    const refP = qExact[i] - BG_T;
    const valP = isPert ? arr[i] : arr[i] - BG_T;
    num += (valP - refP) ** 2;
    den += refP ** 2;
  }
  return den > 0 ? 100 * Math.sqrt(num / den) : 0;
}

const simCanvas = document.getElementById("simCanvas");
const sctx = simCanvas.getContext("2d");

function drawSim() {
  const W = simCanvas.width;
  const H = simCanvas.height;
  sctx.clearRect(0, 0, W, H);
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const yMin = -0.004;
  const yMax = 0.012;
  const xOf = (i) => padL + (i / (N - 1)) * plotW;
  const yOf = (v) => padT + (1 - (v - yMin) / (yMax - yMin)) * plotH;

  sctx.strokeStyle = "#ecece9";
  sctx.lineWidth = 1;
  for (const gv of [-0.002, 0, 0.004, 0.008, 0.01]) {
    const y = yOf(gv);
    sctx.beginPath();
    sctx.moveTo(padL, y);
    sctx.lineTo(W - padR, y);
    sctx.stroke();
    sctx.fillStyle = "#71717a";
    sctx.font = "11px ui-monospace, monospace";
    sctx.textAlign = "right";
    sctx.fillText((gv >= 0 ? "+" : "") + gv.toFixed(3) + " K", padL - 8, y + 4);
  }

  function plotCurve(arr, isPert, color, width, dash) {
    sctx.save();
    sctx.strokeStyle = color;
    sctx.lineWidth = width;
    sctx.setLineDash(dash);
    sctx.beginPath();
    for (let i = 0; i < N; i++) {
      const v = isPert ? arr[i] : arr[i] - BG_T;
      const x = xOf(i);
      const y = yOf(v);
      if (i === 0) sctx.moveTo(x, y);
      else sctx.lineTo(x, y);
    }
    sctx.stroke();
    sctx.restore();
  }

  plotCurve(qF32, false, "#c83e2b", 2.4, []);
  plotCurve(qMix, false, "#d97706", 2.0, [5, 4]);
  plotCurve(qExact, false, "#18181b", 2.8, []);
  plotCurve(qPert, true, "#0f766e", 2.0, [3, 3]);

  document.getElementById("stepLabel").textContent = `Step ${stepCount} / ${MAX_STEPS}`;
  const pct = (c) => (totalUpdates ? ((100 * c) / totalUpdates).toFixed(1) : "0.0");
  document.getElementById("stF32").textContent =
    `${rmsErrPct(qF32, false).toFixed(1)}% err, ${pct(lostF32)}% lost`;
  document.getElementById("stMix").textContent =
    `${rmsErrPct(qMix, false).toFixed(1)}% err, ${pct(lostMix)}% lost`;
  document.getElementById("stPert").textContent =
    `${rmsErrPct(qPert, true).toFixed(4)}% err, ${pct(lostPert)}% lost`;
}

document.getElementById("btnToggle").addEventListener("click", (ev) => {
  running = !running;
  ev.currentTarget.textContent = running ? "Pause" : "Resume";
});
document.getElementById("btnReset").addEventListener("click", resetSim);
document.getElementById("btnStep100").addEventListener("click", () => {
  for (let i = 0; i < 100; i++) stepOne();
  drawSim();
});

function loop() {
  if (running && stepCount < MAX_STEPS) {
    for (let k = 0; k < 4; k++) stepOne();
    drawSim();
  }
  requestAnimationFrame(loop);
}

drawMicroscope();
resetSim();
requestAnimationFrame(loop);
