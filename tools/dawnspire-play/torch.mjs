import {open} from './wk.mjs'; import fs from 'fs'; const src=fs.readFileSync('torch.mjs','utf8'); const b=await open({w:390,h:780}); const S=(ms)=>new Promise(r=>setTimeout(r,ms));
await b.go('http://localhost:4321/dawnspire.html?seed=r7'); for(let i=0;i<60;i++){await S(300); if(await b.js('return !!window.__dawnspire'))break;} await S(400);
eval('');
const st=src.slice(src.indexOf('for(let i=0;i<60;i++){ const st'),src.indexOf('const T=async')); await (new Function('b','S','return (async()=>{'+st+'})()'))(b,S);
await b.js("const g=__dawnspire;g.ui.hushAll();g.run.torch=true;const s=Object.values(g.road.stops||{}).flat?.()[0];return 1");

const L=await b.js("return import('/assets/js/game/loot.js?v=k3').then(m=>{window.LT=m;return 1})").catch(()=>0); await S(300);
console.log(await b.js("const g=__dawnspire;g.run.torch=true;const ks=['straw-hat','cloak','slippers','moth-cape','hat','cape'];const G=window.LT?Object.keys(LT.GEAR||{}):[];return JSON.stringify([!!window.LT,G])"));
let n=0; const snap=async(nm)=>{ await b.shot(`/tmp/k${n}.png`); console.log(n++,nm,await b.js("const g=__dawnspire;const e=g.ui.el.torch;return JSON.stringify([g.stop.name,g.place.look,g.place.hour,g.run.wear,'up',g.run.torchUp,'hand',window.LT.inHand(g.run),e.hidden?'hidden':e.textContent])")); };
await b.js("const g=__dawnspire;g.run.keeps.push(...['strawhat','straw-hat','moss-cloak','cloak','slippers'].filter(k=>LT.worn({keeps:[k]}).length));g.run.wear=LT.worn(g.run);g.settle();g.ui.refresh();return 1"); await S(500); await snap('castle, day');
const go=async(js,nm,flip)=>{ const ok=await b.js(`const g=__dawnspire;const all=g.road.rows.flat();const s=all.find(${js});if(!s)return 0;g.enter(s,false);g.fade=0;g.ui.refresh();return 1`); if(!ok){console.log('none',nm);return} await S(1600); await b.js("__dawnspire.ui.hushAll();return 1"); await snap(nm); if(flip){ await b.js("__dawnspire.ui.el.torch.click();return 1"); await S(500); await snap(nm+', button'); } };
await go("s=>s.type==='danger'&&['day','sunset','morning'].includes(s.hour||'day')&&!s.temple",'outside, light',false);
await go("s=>s.type==='danger'&&['night','deep'].includes(s.hour)&&!s.temple",'outside, night',true);
await go("s=>s.look==='temple-wardens'",'robots hall',true);
await go("s=>s.temple&&s.look!=='temple-wardens'&&s.fires",'temple',true);
const r=await b.js("const g=__dawnspire;const f=g.place.foes.find(f=>!f.gone);if(!f)return 0;g.run.keeps.push('hat');g.run.wear=LT.worn(g.run);g.run.torchAway=true;g.handTorch();g.strike?g.strike(f):0;return 1"); console.log(r); await S(3500); await snap('fight, torch away'); await b.close();
