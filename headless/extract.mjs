// Trích nguyên văn đoạn đọc dữ liệu và lõi mô phỏng từ WMS_Sim_3D.html thành core.mjs
import fs from 'fs';
const src = fs.readFileSync(new URL('../WMS_Sim_3D.html', import.meta.url), 'utf8').split('\n');
const L = (a, b) => src.slice(a - 1, b).join('\n');
const must = (n, s) => { if (!src[n - 1].startsWith(s)) throw new Error(`Dòng ${n} không khớp: ${s}`); };
must(431, 'function rngOf'); must(444, 'const CROSS_Z'); must(461, 'const norm='); must(520, 'function parseWorkbook');
must(642, 'let W=[]'); must(810, 'function simStep');
const parts = [
  L(431, 437), L(439, 439),   // rngOf, hashStr, pick, rint, clamp, fmtT, lerpAngle, esc
  L(444, 459),                // hằng số mặt bằng và route()
  L(461, 640),                // đọc Excel
  L(642, 810),                // lõi mô phỏng
];
let code = parts.join('\n');
// Tuỳ chọn thực nghiệm (không đổi hành vi khi k=1): hệ số nhân thời gian thao tác
const patches = [
  ['const sp=f.carry?4:5.2;', 'const sp=(f.carry?4:5.2)/(f.k||1);'],
  ['f.state=\'picking\';f.timer=1.1;', 'f.state=\'picking\';f.timer=1.1*(f.k||1);'],
  ['f.state=\'dropping\';f.timer=1.1;', 'f.state=\'dropping\';f.timer=1.1*(f.k||1);'],
  ['f.state=\'toPick\';f.idleT=0;', 'f.state=\'toPick\';f.idleT=0;if(globalThis.__kGen)f.k=globalThis.__kGen();'],
];
if (process.argv.includes('--patch')) for (const [a, b] of patches) { if (!code.includes(a)) throw new Error('Không thấy: ' + a); code = code.replace(a, b); }
code = `import * as XLSXm from 'xlsx';const XLSX=XLSXm.default||XLSXm;\n` + code + `
export const api={parseWorkbook,buildModel,simStep,getW:()=>W,getSim:()=>simMin,setSim:v=>{simMin=v},getDS:()=>DS,norm};
`;
fs.writeFileSync(new URL(process.argv.includes('--patch') ? './core_patched.mjs' : './core.mjs', import.meta.url), code);
console.log('ok', code.length);
