#!/bin/bash
# stage.sh "message": copies the branch into staging/dawnspire-2 with one fresh stamp
set -e; D=dawnspire-2; R=/home/claude/benemdon.github.io; S=/home/claude/staging
# The number on the title: if staging already shows this one, raise the last part and commit it. Push the branch afterwards.
git -C $S pull -q --ff-only; F=assets/js/game/version.js; num() { sed -n 's/^export const VERSION = "\(.*\)";/\1/p' "$1" 2>/dev/null; }
cd $R; now=$(num $F); if [ -z "$KEEP" ] && [ "$now" = "$(num $S/$D/$F)" ]; then new=${now%.*}.$((${now##*.} + 1)); sed -i "s/^export const VERSION = .*/export const VERSION = \"$new\";/" $F; git commit -qm "Version $new

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" -- $F; now=$new; fi; echo "version $now"
grep -q "id=\"v$now\"" changes.html || { echo "changes.html has nothing for $now yet. Write it, commit, and run this again."; exit 1; }
sha=$(git rev-parse --short HEAD); T=$(mktemp -d); git archive HEAD | tar -x -C $T; rm -rf $T/.well-known $T/CNAME $T/tools $T/look-test.html $T/back-test.html $T/ground-test.html $T/AGENTS.md $T/TASKS.md $T/docs
(cd $T && st=d$(date -u +%d%H%M%S) && echo $st > version.txt && sed -i -E "s#\?v=k3#?v=$st#g; s#^const V = \"[a-z0-9]+\"#const V = \"$st\"#" assets/js/game/*.js assets/js/dawnspire.js assets/css/*.css dawnspire.html changes.html fight-test.html game-tunes.html assets/js/game-tunes.js)
cd $S; git pull -q --ff-only; for f in index.html music.html assets/css/components.css; do cp game/$f /tmp/keep.$(basename $f); done
python3 - $T <<'P'
import sys,re
T=sys.argv[1]
s=open(T+'/index.html').read(); 
if 'tag-link' not in s: s=s.replace('<meta name="viewport"','<meta name="robots" content="noindex" />\n    <meta name="viewport"',1)
open(T+'/index.html','w').write(s)
P
rm -rf ./$D; cp -r $T $D; chmod 755 $D; rm -f $D/card-test.*; cp /tmp/keep.index.html $D/index.html; cp /tmp/keep.music.html $D/music.html; cp /tmp/keep.components.css $D/assets/css/components.css; sed -i -E "s/chrome[.]js[?]v=[a-z0-9-]*/chrome.js?v=20261222-dawn/" $D/index.html $D/music.html; git add -A $D index.html; git commit -qm "Stage $D ($sha): $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; git push -q origin main 2>&1 | tail -1; git log --oneline -1; du -sh $D | cut -f1
