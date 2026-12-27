// node script.mjs: every line you say, as a page to read, in /tmp/script.md
import * as E from '../../assets/js/game/events.js'; import * as S from '../../assets/js/game/story.js'; import fs from 'fs';
let t=fs.readFileSync(import.meta.dirname+'/../../assets/js/game/voice.js','utf8').replace(/^import .*$/m,'const BW=0,BH=0,drawing=0,paint=0;'); fs.writeFileSync('/tmp/voicecopy.mjs',t); const V=await import('/tmp/voicecopy.mjs');
const f=(l)=>{const a=Array.isArray(l)?l:[l]; const g=(s)=>{const i=s.indexOf('|');return i<0?s:`${s.slice(i+1)} (${s.slice(0,i)})`}; return a.length>1?`HER: ${g(a[0])} HIM: ${g(a[1])}`:`BOTH: ${g(a[0])}`;}; const o=[];
o.push('## The King and the Queen'); for(const c of [S.COURT.first,...S.COURT.again]){ o.push(''); for(const [w,t] of c)o.push(`- ${w==='me'?f(t):w.toUpperCase()+': '+t}`);} 
o.push('','## People: what they call, what you call back, and what you say after each choice'); const r={shuffle:(a)=>a,pick:(a)=>a[0]}; const run={deck:[],keeps:[],seed:'x',step:1,road:{steps:[]}};
for(const [id,e] of [...Object.entries(E.EVENTS),['charms',E.CHARMS],['rolls',E.BAKES]]){ o.push('',`**${id}**`); if(e.hail)o.push(`- calls: ${e.hail}${e.back?` | ${f(e.back)}`:''}`); let c=[]; try{c=e.choices(r,run)}catch(x){const m=[...e.choices.toString().matchAll(/say: "((?:[^"\\]|\\.)*)"(?:(?!say:)[\s\S])*?me: (\[[^\]]*\])/g)]; c=m.map(([,s,q])=>({say:s,me:JSON.parse(q)}))} for(const q of c) if(q.me)o.push(`- ${q.say}: ${q.after||''} | ${f(q.me)}`); }
o.push('','## Shops'); for(const [k,c] of Object.entries(E.CAMPS)) if(k!=='cellars') o.push(`- ${c.shop[0]}: ${c.shop[1]} | ${f(c.shop[2])}`);
o.push('','## To yourself'); for(const [k,l] of Object.entries(V.LINES)){ o.push(`- **${k}**`); for(const w of ['any','her','him']) for(const s of l[w]||[]) o.push(`  - ${w==='any'?'BOTH':w.toUpperCase()}: ${s.split('|')[1]} (${s.split('|')[0]})`); }
o.push('','## Keepsakes'); for(const [k,l] of Object.entries(V.KEEPS)) o.push(`- ${k}: ${f(l)}`);
fs.writeFileSync('/tmp/script.md',o.join('\n')+'\n'); 
const n=JSON.stringify([V.LINES,V.KEEPS,V.BOSS]).match(/\|/g).length; console.log(n, (fs.readFileSync(import.meta.dirname+'/../../assets/js/game/events.js','utf8').match(/"(glad|sad|cross|shock|laugh|cry|dizzy|tired|hit)\|/g)||[]).length);
// longest
const all=[...JSON.stringify([V.LINES,V.KEEPS,V.BOSS,S.COURT]).matchAll(/\|([^"]*)"/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length); console.log(all.slice(0,4).map(x=>x.length+' '+x)); const s=[...t.matchAll(/"([a-z]+)\|/g)].map(m=>m[1]); console.log([...new Set(s)]);
