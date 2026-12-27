/* Every card and keepsake laid out, to look at. Not part of the game. */
import * as Fights from "./fights.js?v=k3";
import * as K from "./cards.js?v=k3";

const q = new URLSearchParams(location.search), root = document.getElementById("game");
await Fights.mount(root, {});
const up = q.has("up"), all = Object.keys(K.CARDS).filter((id) => (!q.get("kind") || K.CARDS[id].kind === q.get("kind")) && (!q.get("type") || (K.CARDS[id].type || "plain") === q.get("type")) && (!q.get("ids") || q.get("ids").split(",").includes(id)));
const list = all.slice(Number(q.get("from") || 0), Number(q.get("from") || 0) + Number(q.get("n") || 999)).map((id) => ({ id, up }));
const s = document.createElement("div");
s.className = "lf-sheet";
if (q.has("hand")) { const w = Number(q.get("wide") || 50); s.innerHTML = `<div class="lf-hand" style="--high:calc(var(--d)*${q.get("high") || 126});--wide:calc(var(--d)*${w});flex-wrap:wrap;height:auto;gap:calc(var(--d)*6);align-content:flex-start">${list.map((c) => Fights.cardHtml(c, { q: null })).join("")}</div>`; } else if (q.has("big")) s.innerHTML = `<div class="lf-sheet__in lf-up" style="position:static;width:auto;height:auto;display:flex;flex-wrap:wrap;gap:calc(var(--d)*8);pointer-events:auto">${list.map((c) => Fights.bigHtml(c, {}).replace("lf-big", 'lf-big" style="position:relative;left:0;flex:none;width:calc(var(--d)*96)!important;')).join("")}</div>`;
else s.innerHTML = `<div class="lf-sheet__in"><div class="lf-row lf-row--wrap">${list.map((c) => Fights.cardHtml(c)).join("")}</div></div>`;
root.append(s);
Fights.hang(s);
// what doesn't fit
window.tight = () => [...s.querySelectorAll(".lf-card")].flatMap((c) => [...c.querySelectorAll(".lf-card__name, .lf-card__text, .lf-card__foot, .lf-strip")].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).map((e) => `${c.getAttribute("aria-label") || c.textContent.slice(0, 20)} : ${e.className} ${e.scrollWidth}x${e.scrollHeight} in ${e.clientWidth}x${e.clientHeight}`.slice(0, 200)));
document.body.dataset.done = 1;
if (q.has("keeps")) { s.innerHTML = `<div class="lf-sheet__in"><div class="lf-keeps">${Object.values(K.KEEPS).map((k) => `<div class="k-box k-cream lf-keep">${Fights.pic(`keep:${k.icon}`)}<b>${k.name}</b><span>${k.text}</span></div>`).join("")}</div></div>`; Fights.hang(s); }
