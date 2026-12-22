// Can every seed be beaten? The strong player goes at each one until it wins,
// with a different bag or different choices each time.
// node tools/dawnspire-sim/winnable.mjs [seeds] [first] [tries] [every bag: 1] [mode]
import { journey, BAGS } from "./journey.mjs";
const [n = "100", first = "0", tries = "21", each, mode = "normal"] = process.argv.slice(2);
const took = [];
const never = [];
for (let i = Number(first); i < Number(first) + Number(n); i += 1) {
  for (const bag of each === "1" ? BAGS : [null]) {
    let k = 0;
    while (k < Number(tries) && !journey(`seed${i}`, { bot: "strong", mode, bag, salt: k }).won) k += 1;
    if (k === Number(tries)) never.push(`seed${i}${bag ? `/${bag}` : ""}`); else took.push(k + 1);
  }
}
took.sort((a, b) => a - b);
console.log(JSON.stringify({ beaten: took.length, first: took.filter((k) => k === 1).length, middle: took[took.length >> 1], most: took.at(-1), over5: took.filter((k) => k > 5).length, never }));
