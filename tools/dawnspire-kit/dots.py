"""Styles are written in dots: 12d. This turns them into what a browser reads.
python3 dots.py in.css out.css"""
import re, sys

UNIT = re.compile(r"-?\d+(?:\.\d+)?d(?![\w%-])")

def turn(s):
    out, stack, i = [], [], 0
    while i < len(s):
        c = s[i]
        m = UNIT.match(s, i) if (c.isdigit() or c == "-") and (i == 0 or not re.match(r"[\w#.\-]", s[i - 1])) else None
        if m:
            n = m.group(0)[:-1]
            out.append(f"var(--d) * {n}" if stack and stack[-1] and s[i - 1] == "(" and s[m.end()] == ")" else f"(var(--d) * {n})" if stack and stack[-1] else f"calc(var(--d) * {n})")
            i = m.end(); continue
        if c == "(": stack.append(bool(re.search(r"calc$", s[:i][-4:])) or (bool(stack) and stack[-1] and not re.search(r"[\w-]$", s[:i][-1:])))
        elif c == ")" and stack: stack.pop()
        out.append(c); i += 1
    return "".join(out)

if __name__ == "__main__":
    open(sys.argv[2], "w", encoding="utf8").write(turn(open(sys.argv[1], encoding="utf8").read()))
