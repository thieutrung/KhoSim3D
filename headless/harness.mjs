import fs from 'fs';
import XLSX from 'xlsx';
import { api } from './core_patched.mjs';

export function loadData(path = new URL('../WMS_Sim_3D_du_lieu_mau.xlsx', import.meta.url).pathname) {
  const wb = XLSX.read(fs.readFileSync(path), { type: 'buffer', cellDates: false });
  const r = api.parseWorkbook(wb);
  if (r.error) throw new Error(r.error);
  return r;
}
export function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function normal(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }
function gammaSample(r, shape) { // Marsaglia-Tsang
  if (shape < 1) return gammaSample(r, shape + 1) * Math.pow(r(), 1 / shape);
  const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) { let x, v; do { x = normal(r); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
}
export const gammaFactor = (r, cv) => { if (cv <= 0) return () => 1; const k = 1 / (cv * cv); return () => gammaSample(r, k) / k; };

// opts: seed, jitter (phút), cv, forklifts {code:n}, docks {code:n}, scaleSchedule (nhân đôi lịch), maxMin
export function runOnce(data, opts = {}) {
  const ds = JSON.parse(JSON.stringify(data.data));
  const r = mulberry(opts.seed ?? 1);
  ds.cfg.loop = false;
  for (const w of ds.whs) {
    if (opts.forklifts?.[w.code] != null) w.forklifts = opts.forklifts[w.code];
    if (opts.docks?.[w.code] != null) w.docks = opts.docks[w.code];
  }
  let trips = ds.trips;
  { const dk = Object.fromEntries(ds.whs.map(w => [w.code, w.docks])); trips = trips.map(t => (t.dock != null && t.dock >= dk[t.wh]) ? { ...t, dock: null } : t); } // như bộ đọc: cửa không tồn tại thì vào cửa trống
  if (opts.doubleShift) { // nhân đôi lịch: bản sao dịch về sau
    const extra = trips.map(t => ({ ...t, id: t.id + '-B', arrive: t.arrive + (opts.doubleShift), deadline: t.deadline + opts.doubleShift, dock: null }));
    trips = trips.concat(extra);
  }
  if (opts.compress) { const a = opts.anchor ?? ds.cfg.start; trips = trips.map(t => { const na = a + (t.arrive - a) / opts.compress; return { ...t, arrive: na, deadline: na + (t.deadline - t.arrive) }; }); }
  const jit = opts.jitter ?? 10;
  ds.trips = trips.map(t => { const d = (r() * 2 - 1) * jit; return { ...t, arrive: t.arrive + d, deadline: t.deadline + d }; });
  globalThis.__kGen = (opts.cv > 0) ? gammaFactor(mulberry((opts.seed ?? 1) * 7919 + 13), opts.cv) : null;
  api.buildModel(ds);
  const W = api.getW();
  const busy2 = W.map(() => 0); const waits = W.map(() => []); const busy = W.map(() => 0); const tasksN = W.map(() => 0);
  const first = W.map(() => null), last = W.map(() => 0);
  W.forEach((w, i) => {
    const tasks = w.tasks;
    const push = tasks.push.bind(tasks), shift = tasks.shift.bind(tasks);
    tasks.push = (...a) => { for (const x of a) x.t0 = api.getSim(); return push(...a); };
    tasks.shift = () => { const x = shift(); if (x && x.t0 != null) waits[i].push(api.getSim() - x.t0); return x; };
  });
  const trucks = W.map(() => new Map());
  const dt = 0.05, maxSteps = Math.round(((opts.maxMin ?? 1500) * 60 / 0.75));
  // theo dõi nhiệm vụ xe nâng
  const prevTask = W.map(w => w.forklifts.map(() => null));
  const startT = W.map(w => []);
  for (let s = 0; s < maxSteps; s++) {
    api.simStep(dt);
    const now = api.getSim();
    let allDone = true;
    W.forEach((w, i) => {
      for (const t of w.trucks) trucks[i].set(t.uid, t);
      w.forklifts.forEach((f, j) => {
        if (f.state !== 'idle') busy2[i] += 0.0125;
        if (f.task) { busy[i] += 0.0125; if (first[i] == null) first[i] = now; last[i] = now; }
        if (f.task && prevTask[i][j] !== f.task) { if (f.task._w == null && f.task._tw === undefined) {} tasksN[i]++; prevTask[i][j] = f.task; }
      });
      if (w.queue.length || w.trucks.length) allDone = false;
    });
    if (allDone) break;
  }
  return W.map((w, i) => {
    const T = [...trucks[i].values()];
    const done = T.filter(t => t.tm.workDone != null);
    const ontime = done.filter(t => !t.late).length;
    const gate = done.map(t => t.tm.gate - t.tm.booked);
    const dockT = done.map(t => t.tm.workDone - t.tm.docked);
    const pall = done.reduce((a, t) => a + t.pallets, 0);
    const wq = waits[i].filter(x => x != null);
    return { code: w.cfg.code, trips: done.length, pallets: pall, c: w.forklifts.length, docks: w.docks.length,
      ontime: done.length ? ontime / done.length : NaN, gate: mean(gate), gateP90: gate.length ? gate.slice().sort((a,b)=>a-b)[Math.min(gate.length-1,Math.floor(0.9*gate.length))] : NaN, dock: mean(dockT), wq: mean(wq), nTasks: tasksN[i],
      busy: busy[i], busy2: busy2[i], t: tasksN[i] ? busy[i] / tasksN[i] : NaN, first: first[i], last: last[i], endSim: api.getSim(), planned: w.plan.length };
  });
}
export const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
export const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
