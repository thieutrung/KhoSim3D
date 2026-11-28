// Chạy toàn bộ thực nghiệm của bài báo. Dùng: node experiments.mjs
import fs from 'fs';
import { loadData, runOnce, mean, sd, mulberry } from './harness.mjs';
const d = loadData();
const N = 20, OUT = new URL('../results/', import.meta.url).pathname;
const codes = d.data.whs.map(w => w.code);
const rep = o => Array.from({ length: N }, (_, i) => runOnce(d, { ...o, seed: i + 1 }));
const agg = (R, f) => codes.map((_, i) => { const v = R.map(r => f(r[i])); return { mean: mean(v), sd: sd(v) }; });
const lambda = Object.fromEntries(codes.map(c => { const x = d.data.trips.filter(t => t.wh === c); const a = x.map(t => t.arrive); return [c, x.reduce((s, t) => s + t.pallets, 0) / (Math.max(...a) - Math.min(...a)) * 60]; }));
const res = { N, lambda };

// 1. cấu hình gốc
const base = rep({});
res.base = {
  ontime: agg(base, r => r.ontime * 100), gate: agg(base, r => r.gate), dock: agg(base, r => r.dock), wq: agg(base, r => r.wq),
  t: agg(base, r => r.t), rho: agg(base, r => r.busy / (r.c * (r.last - r.first))), c: base[0].map(r => r.c),
};
res.base.rho1 = codes.map((c, i) => lambda[c] * res.base.t[i].mean / (60 * res.base.c[i]));
// đầu vào cho SimPy: lịch đã dịch giờ của từng lần lặp
for (let s = 1; s <= N; s++) {
  const ds = JSON.parse(JSON.stringify(d.data)); const r = mulberry(s); const trips = ds.trips.map(t => { const j = (r() * 2 - 1) * 10; return { wh: t.wh, id: t.id, type: t.type, pallets: t.pallets, arrive: t.arrive + j, deadline: t.deadline + j, dock: t.dock }; });
  fs.writeFileSync(`${OUT}inputs/seed_${s}.json`, JSON.stringify(trips));
}
fs.writeFileSync(`${OUT}inputs/params.json`, JSON.stringify({ start: d.data.cfg.start, whs: d.data.whs.map((w, i) => ({ code: w.code, docks: w.docks, c: w.forklifts, t: res.base.t[i].mean })) }));
fs.writeFileSync(`${OUT}khosim_base_per_seed.json`, JSON.stringify(base.map(r => r.map(x => ({ code: x.code, wq: x.wq, ontime: x.ontime, gate: x.gate, dock: x.dock })))));

// 2. quét số xe nâng 1..6 (cả ba kho cùng số xe)
res.sweep = {};
for (let k = 1; k <= 6; k++) { const R = rep({ forklifts: Object.fromEntries(codes.map(c => [c, k])) }); res.sweep[k] = { ontime: agg(R, r => r.ontime * 100), dock: agg(R, r => r.dock), rho: agg(R, r => r.busy / (r.c * (r.last - r.first))) }; }

// 3. cao điểm
const peak = { compress: 2 }; const plus = n => Object.fromEntries(d.data.whs.map(w => [w.code, w.forklifts + n]));
const sc = { 'Giữ nguyên': peak, '+1 xe nâng': { ...peak, forklifts: plus(1) }, '+2 xe nâng': { ...peak, forklifts: plus(2) }, 'Bớt cửa (3,3,2)': { ...peak, docks: { KTD: 3, KBD: 3, KCL: 2 } } };
res.peak = {};
for (const [k, o] of Object.entries(sc)) { const R = rep(o); res.peak[k] = { ontime: agg(R, r => r.ontime * 100), gate: agg(R, r => r.gate), t: agg(R, r => r.t) }; }
// phân vị 90 của thời gian chờ ngoài cổng, Thủ Đức, cấu hình cao điểm gốc (cần theo từng chuyến)
// 4. độ nhạy CV_s
res.cv = {};
for (const cv of [0, 0.25, 0.5, 1]) {
  const R = rep({ cv }); res.cv[cv] = { ontime: agg(R, r => r.ontime * 100), gate: agg(R, r => r.gate), wq: agg(R, r => r.wq), rho: agg(R, r => r.busy / (r.c * (r.last - r.first))) };
  res.cv[cv].sweep = {};
  for (let k = 1; k <= 6; k++) { const S = rep({ cv, forklifts: Object.fromEntries(codes.map(c => [c, k])) }); res.cv[cv].sweep[k] = agg(S, r => r.ontime * 100); }
}
fs.writeFileSync(`${OUT}results.json`, JSON.stringify(res, null, 1));
console.log('xong');
