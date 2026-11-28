import fs from 'fs';
import { loadData, runOnce, mean, sd } from './harness.mjs';
const d = loadData(); const N=20;
const rep=o=>Array.from({length:N},(_,i)=>runOnce(d,{...o,seed:i+1}));
const R=rep({compress:2});
const out={peakP90:[0,1,2].map(i=>mean(R.map(r=>r[i].gateP90))), peakGate:[0,1,2].map(i=>mean(R.map(r=>r[i].gate)))};
console.log(out);
fs.writeFileSync(new URL('../results/extra.json',import.meta.url).pathname,JSON.stringify(out));
