/*
  The Long Road to Dawnspire: what you say, now that you say things.

  You've no name, but you've got a face, and it moves. A line is how you
  look, a stroke, and the words: "glad|There. NOW it's a road." Where
  there are two, hers comes first and his second. How they each talk is
  in game-plan/new-style/voices.md. The short of it: she answers back, to
  doors and geese as well. He says sorry to them.

  What you say to somebody is beside what they say to you (events.js and
  story.js). This is everything else. The road's word picks which, so a
  friend on the same road says the same, and nobody says one twice on
  the same road until they've said the lot.
*/

import { BW, BH, drawing, paint } from "./bust.js?v=k3";

/* ---------- the script ---------- */

// any: either of you. her, him: only theirs.
export const LINES = {
  // Out of the door, and each new place
  garden: { her: ["glad|Straight up the road. How hard can it be?", "glad|Right. Bag, boots, bad idea. Off we go."], him: ["glad|Straight on. Even I can't get that wrong.", "shock|I've never been past that hedge."] },
  desert: { her: ["cross|Sand in my ears. Already.", "tired|There's a great deal of nothing here."], him: ["tired|Is it far? It looks far. It all looks the same.", "sad|I brought a hat. I left it on the hook."] },
  seaside: { her: ["glad|Smell that! It's mostly crab.", "glad|I'm going to get my feet wet, aren't I?"], him: ["shock|I can swim. I'd rather not say how.", "glad|It goes on for ages. So do I, about the sea."] },
  forest: { her: ["shock|The trees stopped talking when I came in.", "cross|I'm not lost. I'm looking at trees."], him: ["glad|Hello, trees. Just in case.", "shock|That one's got a face. They've all got a face."] },
  field: { her: ["glad|It goes right over my head. Most things do.", "glad|You could lose a cow in here. Somebody has."], him: ["glad|I could live here. I'd need a chair.", "shock|Something's rustling. It's me. It's not all me."] },
  halls: { her: ["cross|Forty chairs, and nobody's asked me to sit.", "cross|It's big. It's not friendly, but it's big."], him: ["shock|I've wiped my feet twice. It's still very clean.", "shock|I'm not dressed for this. Is it the boots?"] },
  cellars: { her: ["tired|Down the drain. That sounds about right."], him: ["shock|It's dripping. It's dripping on purpose."] },
  dawnspire: { her: ["shock|It's bigger than it looked from my window.", "cross|All right, tower. It's you and me."], him: ["tired|That's a lot of stairs. That's all of the stairs.", "shock|Nobody look down. I've looked down."] },
  dark: { any: ["shock|Who's breathing? Oh. Me."], her: ["cross|I heard that giggle.", "cross|I can see you. I can't. But I might."], him: ["shock|Hello? Don't answer.", "shock|I'm not scared. I'm just holding my own hand."] },

  // Things you find
  lantern: { her: ["glad|Hello, you. You're coming with me.", "laugh|Ha! Look how tall my shadow is."], him: ["glad|It's lovely and warm. I'll call it Keith.", "shock|That's better. Oh. That's a lot of eyes."] },
  chest: { any: ["glad|Don't mind if I do."], her: ["glad|Finders keepers. It's a law somewhere.", "cross|Who leaves these lying about? Thank you, though."], him: ["glad|I'd leave a thank you note, if I'd a pencil.", "shock|I hope nobody's coming back for that."] },
  keep: { any: ["glad|I've got just the pocket for that."], her: ["glad|Mine now."], him: ["glad|I'll look after it."] },
  curse: { any: ["shock|That wasn't in my bag before."], her: ["cross|Who put THAT in there?", "cross|Out. Get out. It won't get out."], him: ["sad|It's looking at me. From inside the bag.", "shock|Can I give it back? To anybody?"] },

  // Being seen, being hit, and after. The first two have to be read in a blink.
  spotted: { any: ["shock|Ah."], her: ["shock|Oh, crumbs.", "cross|Rude.", "shock|Not the hair!"], him: ["shock|Good evening?", "shock|Sorry!", "shock|Oh dear."] },
  jumped: { any: ["hit|Argh!"], her: ["hit|The GRASS?", "shock|Who lives in GRASS?"], him: ["hit|Yah! Hello!", "cry|Why grass?"] },
  won: { her: ["glad|And stay there.", "tired|Anybody else? No? Good.", "glad|I'd call that a draw. I won, though."], him: ["tired|Is everybody all right? No?", "sad|He started it. I'm nearly sure he did.", "tired|I'd like to sit down now, please."] },
  low: { any: ["tired|Everything hurts. Even my bag."], her: ["hit|It's a scratch. It's eleven scratches.", "dizzy|Why are there two of everything?"], him: ["dizzy|I'll just lean on this. What is this?", "tired|A pie would be nice. Or a bed. Or a pie in bed."] },
  wet: { any: ["hit|Cold! Cold cold cold."], her: ["cross|My socks are swimming without me."], him: ["cry|My good boots."] },
  goose: { her: ["cross|Honk yourself."], him: ["shock|Sir. Madam. Please."] },
  same: { her: ["cross|I've met that tree."], him: ["dizzy|Left. It was definitely left. Was it?"] },

  // Stopping for a bit
  sit: { any: ["glad|This is nice. Nobody's bitten me for ages."], her: ["tired|My feet are humming."], him: ["glad|Five minutes. I'm counting. One."] },
  lamp: { her: ["glad|There. NOW it's a road.", "laugh|Who wants to burn a notice?"], him: ["glad|That's better. Hello, everybody.", "shock|It did say no fires. I read it twice. Oh well."] },

  // Your own bed again, one way or the other
  lost: { any: ["tired|Again. After a roll."], her: ["tired|I had them right where they wanted me.", "cross|That one doesn't count. I wasn't ready.", "laugh|Did you see me, though? For a minute there?"], him: ["tired|I did say sorry. I said it the whole time.", "sad|I know what I did wrong. It was the fighting.", "glad|Further than I've ever walked before breakfast."] },
  home: { her: ["glad|Somebody's made rolls. It wasn't me, for once."], him: ["glad|I'd do it again. Not today."] },
  up: { any: ["glad|Never mind!"] },
};

// Some things in your bag want something said about them.
export const KEEPS = {
  mug: ["glad|Still warm. I've stopped asking why."], thimble: ["cross|Well, that's one finger safe.", "glad|One finger's going to be absolutely fine."], bell: ["shock|I rang it and something purred."],
  shell: ["glad|Somebody moved out in a hurry."], cork: ["laugh|All my life I've wanted a good cork.", "glad|That IS a good cork."], pocket: ["cross|That's just a hole.", "sad|So that's where my pencil went."],
  crown: ["glad|Kneel. I'm joking. Kneel a bit.", "glad|I don't want a fuss. Does it suit me?"], drum: ["laugh|So much for sneaking.", "shock|I'll carry it very, very still."], spoon: ["glad|Now THAT'S a spoon.", "glad|It's too good to use. I'll use it."],
  rosethorn: ["cross|Same, honestly.", "shock|I said hello and it bit me."], mirror: ["shock|Somebody behind me waved."], treats: ["glad|Who's a good horrible thing?", "sad|They smell lovely. They're not for me."],
  bells: ["cross|Perfect. For SNEAKING.", "sad|I'll walk on tiptoe. Ting. Oh."], ledger: ["tired|Oh, good. Sums.", "glad|Oh, good! Sums!"], hat: ["shock|There's a hat in this hat.", "shock|Something in there shook my hand."],
  oddgloves: ["dizzy|These are both left.", "glad|They don't match. They get on, though."], key: ["glad|It's got teeth. I mean teeth."], wick: ["glad|One spare. Let's not need it."], hourglass: ["shock|It's running up."],
  slippers: ["glad|I'm so quiet. LISTEN how quiet I am.", "glad|They're somebody's gran's. They're perfect."], thistle: ["hit|Ow. Yes. That'll do it."], settings: ["cross|Which fork's for monsters?", "glad|Outside in. I know this one."],
};

// The big ones, before and after.
export const BOSS = {
  landlord: [["cross|You can have what's in my socks.", "shock|I'll wipe them! I'm wiping them!"], ["cross|I'm not paying that one either.", "sad|I did leave some sand. By the door."]],
  captain: [["laugh|Nobody. You're doing very well.", "glad|Me. Shall I go out and come in again?"], ["glad|At ease.", "sad|He saluted all the way down."]],
  undertow: [["cross|I've only just got dry.", "shock|Is it cold? It looks cold."], ["tired|There's a fish in my boot. Hello.", "tired|I'd like a towel, please. A big one."]],
  tangle: [["cross|I've got sharp elbows and no patience.", "shock|I'll keep to the path. Where's the path?"], ["hit|Thorns. Everywhere. Don't ask.", "glad|It only wanted a trim."]],
  pondman: [["shock|Hills don't do that.", "shock|I had my picnic on him."], ["tired|Night, then.", "glad|Sleep well. Sorry about the crumbs."]],
  asker: [["cross|Is it a man? It's always a man.", "shock|Can I use my fingers?"], ["glad|I was guessing.", "shock|What did I say?"]],
  twokings: [["tired|Shall I come back when you've decided?", "shock|Do I bow twice?"], ["glad|See? Taking turns.", "glad|There. That's nicer, isn't it?"]],
  strawking: [["cross|This is going to get on my nerves.", "cross|Do this, then. Nothing."], ["laugh|Copy that.", "sad|I hope I don't look like that when I fight."]],
  mill: [["shock|Is that flour, or is it bones?", "shock|I only wanted a bit of flour."], ["glad|That's the last of the daily grind.", "sad|It was only going round. Weren't we all?"]],
  bookwyrm: [["shock|Due WHEN?", "cry|I've never been late with a book in my life."], ["glad|I'll read it this time.", "glad|I put them back in order. I had to."]],
  cellarmother: [["cross|I've got a coat, thank you.", "shock|That's very kind. I'm quite warm."], ["shock|I'm never dusting a corner again.", "shock|There's lace in my hair. It's not mine."]],
  umber: [["cross|Then who DID?", "shock|Who did, then?"], ["shock|He wasn't angry. He was frightened.", "sad|He wasn't hiding it. He was hiding."]],
  firstwarden: [["shock|(Nobody say tock.)", "shock|I'm so sorry. Go back to sleep."], ["tired|I've got a cog in my collar.", "tired|I think I broke it. I'll pay for it."]],
  gloam: [["cross|I've come for Becalyn. The light's on the way.", "cross|I'm not that brave. I just said I would."]],
  becalyn: [["sad|Not without you.", "sad|I did. Then I turned round."]],
};

/* ---------- saying it ---------- */

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const mine = (run, l) => (Array.isArray(l) ? l[run.who === "him" ? l.length - 1 : 0] : l);

// You, with a face on. Something the talking scenes can point at.
export const me = (run, feels = "idle") => ({ who: `hero-${(run && run.who) || "her"}`, feels, me: true });
// "glad|Hello." or [hers, his], as [who's talking, what they say].
export function line(run, l) { const s = mine(run || {}, l); if (!s) return null; const i = s.indexOf("|"); return i < 0 ? [me(run), s] : [me(run, s.slice(0, i)), s.slice(i + 1)]; }
// Is this one of the times? The road decides that as well.
export const now = (run, key, odds) => hash(`${run.seed}/voice?/${key}`) < odds;

// Something for the moment, or nothing if there isn't anything.
export function say(run, what, key = "") {
  const L = LINES[what]; if (!L || !run) return null;
  const all = [...(L[run.who === "him" ? "him" : "her"] || []), ...(L.any || [])], w = run.w || {}, said = (w.said ||= []);
  let left = all.filter((s) => !said.includes(what + all.indexOf(s)));
  if (!left.length) { w.said = said.filter((s) => s.replace(/\d+$/, "") !== what); left = all; }
  const s = left[Math.floor(hash(`${run.seed}/voice/${what}/${key}`) * left.length)];
  w.said.push(what + all.indexOf(s));
  return line(run, s);
}

// Your face in one of the boxes, saying something. It stops by itself when the box goes.
export function face(o, text = "") {
  if (!drawing(o)) return null;
  const c = document.createElement("canvas"); [c.width, c.height] = [BW, BH]; c.className = "dw-bust"; c.setAttribute("aria-hidden", "true");
  const born = performance.now(), long = text.length * 48;
  const go = () => { const t = performance.now() - born; paint(c, o, { t, talking: t < long }); };
  go(); let on = 0; const w = setInterval(() => { on += 1; if (on > 8 && !c.isConnected) clearInterval(w); else go(); }, 100);
  return c;
}
