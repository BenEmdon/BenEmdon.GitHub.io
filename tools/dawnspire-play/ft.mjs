// node ft.mjs out w h "query" ... : a fight a moment in
import {open} from './wk.mjs'; const [o,w,h,...u]=process.argv.slice(2); const b=await open({w:+w,h:+h}); let i=0; const S=(ms)=>new Promise(r=>setTimeout(r,ms));
for (const q of u) { await b.go('http://localhost:4321/fight-test.html?seed=w6&mode=easy&bag=candle&'+q); await S(4200); await b.shot(`${o}${i++}.png`); } await b.close();
