#!/bin/sh
# tools/stamp.sh k3 : one stamp on every file of the game, so a page never mixes an old file with a new one
cd "$(dirname "$0")/.." && sed -i -E "s#((assets/(js|css)/|\./(game/)?)[a-z./-]+\.(js|css))\?v=[a-z0-9]+#\1?v=$1#g; s#^const V = \"[a-z0-9]+\"#const V = \"$1\"#" assets/js/game/*.js assets/js/dawnspire.js dawnspire.html fight-test.html look-test.html back-test.html game-tunes.html assets/js/game-tunes.js tools/dawnspire-sim/*.mjs
