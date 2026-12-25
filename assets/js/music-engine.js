/*
  The music engine: the instrument table, the song catalogue, the
  MML parser and writer, sample loading, every voice and the
  offline renderer. The music page (music.js) and the home page's
  mini player (music-demo.js) both import it, so a song sounds the
  same on either page and the render cache they share holds one
  sound per song. Nothing here touches the page.
*/

import { shapeSample, playSample } from "./sample-voice.js?v=1";
import { registerTask } from "./boot.js?v=20261122s";

/* ---------- instruments ---------- */

// The fixed table. @n in the text picks one of these; there is no
// instrument design beyond the list, by design. Chip voices first,
// then the sampled ones. Sample files are named for the pitch they
// sound (see the header note), and a voice uses the nearest root.
const INSTRUMENTS = [
  { name: "pulse 12.5%", kind: "pulse", duty: 0.125 },
  { name: "pulse 25%", kind: "pulse", duty: 0.25 },
  { name: "pulse 50%", kind: "pulse", duty: 0.5 },
  { name: "pulse 75%", kind: "pulse", duty: 0.75 },
  { name: "triangle", kind: "tri" },
  { name: "noise", kind: "noise" },
  { name: "ocarina", kind: "sample", verb: 0.5, vib: true,
    files: [[72, "ocarina-72.mp3"], [84, "ocarina-84.mp3"]] },
  { name: "flute", kind: "sample", verb: 0.45,
    files: [[81, "flute-81.mp3"], [84, "flute-84.mp3"]] },
  { name: "strings", kind: "sample", verb: 0.6,
    files: [[55, "strings-55.mp3"], [62, "strings-62.mp3"], [69, "strings-69.mp3"], [72, "strings-72.mp3"]] },
  { name: "cello", kind: "sample", verb: 0.5,
    files: [[60, "cello-60.mp3"]] },
  { name: "harp", kind: "sample", verb: 0.35,
    files: [[48, "harp-48.mp3"], [72, "harp-72.mp3"]] },
  { name: "piano", kind: "sample", verb: 0.4,
    files: [[48, "piano-48.mp3"], [60, "piano-60.mp3"], [72, "piano-72.mp3"], [84, "piano-84.mp3"], [36, "piano-36.mp3"]] },
  // Two shaped chip voices, appended for Cynthia's battle theme.
  // The DS has no square-wave generator: its synth leads are
  // short looped samples, band-limited by the sample rate and
  // the output path, so an ideal square at full bandwidth is
  // far brighter than the thing it names. These roll the
  // square's harmonics off past a knee, filter what is left,
  // and start slower. See shapedWave.
  { name: "synth lead", kind: "lead", wave: "lead", cutoff: 2600, attack: 0.025, level: 0.9, detune: 5 },
  { name: "soft square", kind: "lead", wave: "soft", cutoff: 2400, attack: 0.018, level: 0.9, pluck: 0.3 },
  // Four synthesised voices, Dec 2026, for parts the songs had
  // been playing on stand-ins: a marimba (two sine partials,
  // the upper one dying first), a plucked string for guitar
  // and pizzicato (Karplus-Strong, seeded, so every render of
  // a song is the same), soft brass (detuned saws through a
  // filter that opens on the attack), and a bell (FM). See
  // scheduleSynth. All four send to the room like the samples.
  { name: "marimba", kind: "synth", voice: "marimba", verb: 0.3 },
  { name: "pluck", kind: "synth", voice: "pluck", verb: 0.3 },
  { name: "brass", kind: "synth", voice: "brass", verb: 0.35 },
  { name: "bell", kind: "synth", voice: "bell", verb: 0.45 },
];
const AUDIO_BASE = "assets/audio/";

/* ---------- songs ---------- */

const SONGS = {
  storms: {
    title: "Song of Storms (Zelda)",
    text: `; Song of Storms: The Legend of Zelda: Ocarina of Time (N64, 1998)
; D minor, 6/8 at 190. The windmill hut music, transcribed
; from Metal Master's note-for-note MIDI (vgmusic.com):
; the melody on the ocarina sample, the bass on cello, the
; tambourine on noise. B is the reed organ part on strings,
; chords in full this time: the voicings come from The
; Ultimate Koopa's XG transcription of the same music,
; whose chord onsets and top notes match the line the last
; pass shipped at 12 of 14 chords. The other two onsets are
; single notes in that part too. Chord lengths follow it.
A @6 t190 v13 o4 d8 f8 o5 d2 o4 d8 f8 o5 d2 e4. f8 e8 f8 e8 c8 o4 a2 a4 d4 f8 g8 a2. a4 d4 f8 g8 e2.
B r4 @8 v9 o4 {dfa}4 {dfa}4. e8 {egb}2 r4 {fa>c}4 {fa>c}4. e8 {egb}2 r4 {dfa}4 {dfa}4 r4 {cfa}2 r4 {dfa}4 {dfa}4 r4 {c#ea}2
C @9 v12 o2 d2. e2. f2. e2. b-2. f2. b-2. a2.
D r4 @5 v5 o3 f#8 r8 f#8 r4 f#8 f#8 f#8 f#8 r4. f#8 r8 f#8 r4 f#8 f#8 f#8 f#8 r4. f#8 r8 f#8 r4 f#8 f#8 f#8 f#8 r4. f#8 r8 f#8 r4 f#8 f#8 f#8 f#4`,
  },
  lullaby: {
    title: "Zelda's Lullaby (Zelda)",
    text: `; Zelda's Lullaby: The Legend of Zelda: Ocarina of Time (N64, 1998)
; G major, 3/4 at 110. The first full statement of Zelda's
; Theme, from Aaron Marshall's MIDI of the theme
; (vgmusic.com). A is the flute, C is the harp part as
; written (it sits on two tracks in the file). B is the
; string section whole on one channel: violin, viola,
; cello and bass playing their chords together. The last
; pass split the strings into a top line and a cello line;
; that split is retired. Ends on the long high D.
A @7 t110 v13 o4 b2 o5 d4 o4 a2 g8 a8 b2 o5 d4 o4 a2. b2 o5 d4 a2 g4 d2 c8 o4 b8 a2. b2 o5 d4 o4 a2 g8 a8 b2 o5 d4 o4 a2. b2 o5 d4 a2 g4 o6 d1^2
B @8 v9 o4 {eg}2. {f#a}2. {eg}2. {f#a}2. {f#a}2. {eg}2. {eg}2. {df#}2. o3 {c>ceg}2. {c>cf#a}2. {c>ceg}2. {c>cf#a}2. o2 {b>b>f#a}2. {b->b->eg}2. {a>a>eg}2. o3 {d>df#}2.
C @10 v7 o3 c8 g8 o4 e2 o3 c8 a8 o4 f#2 o3 c8 g8 o4 e2 o3 c8 a8 o4 f#2 o2 b8 o4 d8 a2 o2 b-8 o4 c#8 g2 o2 a8 o4 c8 g2 o3 d8 o4 c8 f#2 o3 c8 g8 o4 e2 o3 c8 a8 o4 f#2 o3 c16 r16 g8 o4 e2 o3 c8 a8 o4 f#2 o2 b8 o4 d8 a2 o2 b-8 o4 c#8 g2 o2 a8 o4 c8 g2 o3 d8 o4 c8 f#2`,
  },
  saria: {
    title: "Saria's Song (Zelda)",
    text: `; Saria's Song: The Legend of Zelda: Ocarina of Time (N64, 1998)
; C major, quick: 140. The Lost Woods music, from mio.t's
; note-for-note MIDI (vgmusic.com): the ocarina line on
; the ocarina sample, the pizzicato bass on the pluck voice, the
; tambourine on noise. B and C carry chords now: the
; English horn part and the pizzicato part both write
; two-note chords through the tune, restored from The
; Ultimate Koopa's XG transcription of the same music
; where its lines match the shipped ones. Where the part
; plays single notes, or the voicing differs, the shipped
; note stands alone. Full form: the tune twice, then the
; climbing middle section and its answer.
A @6 t140 v13 o5 f8 a8 b4 f8 a8 b4 f8 a8 b8 o6 e8 d4 o5 b8 o6 c8 o5 b8 g16 r16 e2^8 d8 e8 g16 r16 e2^8 r8 f8 a8 b4 f8 a8 b4 f8 a8 b8 o6 e8 d4 o5 b8 o6 c8 e8 o5 b16 r16 g2^8 b8 g8 d16 r16 e2^8 r1 r1 r8 f8 g8 a4 b8 o6 c16 r16 d4 e8 f16 r16 g2. r1 r1 o5 f8 e16 r16 a8 g16 r16 b8 a16 r16 o6 c8 o5 b16 r16 o6 d8 c16 r16 e8 d16 r16 f8 e16 r16 o5 b16 o6 c16 r16 o5 a16 b1^4
B @8 v9 o3 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 e8 {g>c}16 r16 {g>c}16 r16 {g>c}16 r16 e8 {g>c}16 r16 {g>c}16 r16 c8 e8 {g>c}16 r16 {g>c}16 r16 {g>c}16 r16 e8 {g>c}16 r16 {g>c}16 r16 c8 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 f8 {a>c}16 r16 {a>c}16 r16 {a>c}16 r16 e8 {g>c}16 r16 {g>c}16 r16 {g>c}16 r16 e8 {g>c}16 r16 {g>c}16 r16 c8 e8 {g>c}16 r16 {g>c}16 r16 {g>c}16 r16 e8 {g>c}16 r16 {g>c}16 r16 e8 o4 d8 e16 r16 f4 g8 a8 b4 o5 c8 o4 b16 r16 e2. d8 e8 f4 g8 a16 r16 b4 o5 c8 d16 r16 e2. o4 d8 e16 r16 f4 g8 a16 r16 b4 o5 c8 o4 b16 r16 e2. d8 c16 r16 f8 e16 r16 g8 f16 r16 a8 g16 r16 b8 a16 r16 o5 c8 o4 b16 r16 o5 d8 c16 r16 e16 f16 r16 d16 e1^4
C @15 v11 o3 f16 r4. r16 f16 r4. r16 f16 r4. r16 f16 r4. r16 c16 r4. r16 c16 r4. r16 c16 r4. r16 c16 r4. r16 f16 r4. r16 f16 r4. r16 f16 r4. r16 f16 r4. r16 c16 r4. r16 c16 r4. r16 c16 r4. r16 c16 r4. r16 d16 r16 {fa}16 r16 d16 r16 {fa}16 r16 o2 g16 r16 o3 {dg}16 r16 o2 g16 r16 o3 {dg}16 r16 c16 r16 {e>c}16 r16 c16 r16 {e>c}16 r16 o2 a16 r16 o3 c16 r16 o2 a16 r16 o3 c16 r16 d16 r16 {fa}16 r16 d16 r16 {fa}16 r16 o2 g16 r16 o3 {dg}16 r16 o2 g16 r16 o3 {dg}16 r16 c16 r16 {e>c}16 r16 c16 r16 {e>c}16 r16 o2 a16 r16 o3 c16 r16 o2 a16 r16 o3 c16 r16 d16 r16 {fa}16 r16 d16 r16 {fa}16 r16 o2 g16 r16 o3 {dg}16 r16 o2 g16 r16 o3 {dg}16 r16 c16 r16 {e>c}16 r16 c16 r16 {e>c}16 r16 o2 a16 r16 o3 c16 r16 o2 a16 r16 o3 c16 r16 d16 r16 {fa}16 r16 {fa}16 r8. d16 r16 {fa}16 r16 {fa}16 r8. c16 r16 {gb}16 r16 {gb}16 r8. c16 r16 {gb}16 r16 {gb}16 r8. e16 r16 {ab}16 r8. {ab}16 r16 e16 r16 {ab}16 r8. {ab}16 r16 e16 r16 {a-b}16 r16 {a-b}16 r16 {ea-b}16 r16 {ea-b}16 r8. e4
D @5 v5 o3 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 r16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r8. f#16 r16 f#16 f#16 f#16 r8. f#16 r16 f#16 f#16 f#16 r8. f#16 r16 f#16 f#16 f#16 r8. f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 f#16 r16 f#16 f#16 r8 f#16 r16 f#16 r16 f#16 r16 f#16 r8. f#16`,
  },
  gerudo: {
    title: "Gerudo Valley (Zelda)",
    text: `; Gerudo Valley: The Legend of Zelda: Ocarina of Time (N64, 1998)
; Flamenco, 4/4 at 238, the tempo of the game's own
; loop (about 88 seconds). From a note-for-note MIDI
; (vgmusic.com). A is the trumpet line, on brass; B is the strummed guitar on pluck (the file
; doubles the strum track, and one copy is kept);
; C is the bass on cello; D is the castanets on
; noise, one pitch as written, every hit one step;
; E is the second guitar's fills on pluck. Lengths
; are capped at the next onset of the same pitch, so
; the strums re-articulate instead of ringing through
; each other. The whole form is kept, and it loops.
A t238 @16 v12 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r8 c#8 f#8 a-8 a8 r4 c#8 f#8 a-8 a2. r8 d8 f#8 a-8 a8 r4 d8 f#8 a-8 a2. r8 <b8 >e8 f#8 a-8 r4 <b8 >e8 f#8 a-2. r8 a4. a-1 ^2 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 a8 a-8 a1 f#8 a-8 a8 b8 a8 a-8 a8 a-8 a1 ^2. a-8 f#8 a-1 e8 f#8 a-8 a8 a-8 f#8 a-8 f#8 f1 ^2. {c#a}8 {<b>a-}8 {c#a}1 {<a>f#}8 {<b>a-}8 {c#a}8 {db}8 {c#a}8 {<b>a-}8 {c#a}8 {<b>a-}8 {c#a}1 ^2. {db}8 {c#a}8 {db}1 {<b>a-}8 {c#a}8 {db}8 {d>c#}8 {e>d}8 {e>e}8 {f>c#}8 {f#>d}8 {f>c#}1 ^2. r1 r1 r1 r1 r1 r1 r1 r1
B @15 v8 o4 r1 r1 r1 r1 r1 r1 r1 r8 {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {c#f#}8. r16 {c#f#}8 {c#f#}16 r8. {c#f#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {df#}8. r16 {df#}8 {df#}16 r8. {df#}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {<b>e}8. r16 {<b>e}8 {<b>e}16 r8. {<b>e}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4. {c#f}8. r16 {c#f}8 {c#f}16 r8. {c#f}4
C @9 v11 o3 r2 c#8 {c#a-}8 {c#a-b}8 {c#a-b>d}8 {a-b>d}8 {b>df#}8 {>df#}8 {>f#a}4 {a->f#}8 {fa->f#a-}8 {da->f#a-b}8 {c#a->f#a-b>c#}1 r1 r1 r1 r1 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2 <f#2 f#16 r4. r16 f#2 f#16 r4. r16 >d2 d16 r4. r16 d2 d16 r4. r16 <e2 e16 r4. r16 e2 e16 r4. r16 >c#2 c#16 r4. r16 c#2 c#2
D @5 v6 o2 r1 r1 r1 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16 d16 r16
E @15 v8 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r8 c#8 f#8 a-8 a4. c#8 f#8 a-8 a4 r2 r8 d8 f#8 a-8 a4. d8 f#8 a-8 a4 r2 r8 <b8 >e8 f#8 a-4. <b8 >e8 f#8 a-4 r2 r8 f#4. f2 r1 r8 c#8 f#8 a-8 a4. c#8 f#8 a-8 a4 r2 r8 d8 f#8 a-8 a4. d8 f#8 a-8 a4 r2 r8 <b8 >e8 f#8 a-4. <b8 >e8 f#8 a-4 r2 r8 a4. a-2 r1 r4 c#4 ^16 r16 a4 ^16 r16 a-4 ^16 r16 f#4 ^16 r16 c#4 e4. r8 e4. d2 ^8 r2. <b4 ^16 r16 >a-4 ^16 r16 f#4 ^16 r16 e4 ^16 r16 d4 c#4. r8 d4. c#2 ^8 r2. c#4 ^16 r16 a4 ^16 r16 a-4 ^16 r16 f#4 ^16 r16 c#4 e4. r8 e4. d2 ^8 r4 {<f#a}4 {<f#b}2. {df#}4 {c#e}2. {<b>d}4 {<a->c#}1 r1 r4 a4 ^16 r16 a-4 ^16 r16 a4 ^16 r16 a-4 ^16 r16 c#4 e4. r4 d2. r2. r8 a-4 ^16 r16 f#4 ^16 r16 a-4 ^16 r16 e4 ^16 r16 d4 c#4. r8 d4. c#2 ^8 r2. <f#8 a-8 a8 >c#4. <f#8 a-8 a8 >c#2 ^8 r4 <f#8 a-8 a8 >d4. <f#8 a-8 a8 >d4. {<b>d}4 <b2. {>c#e}4 {a-b}2. {f#b}4 {a->c#}1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 f#4 a8 a-4. a4 f#4 a8 a-4. a4 d4 a8 a-4. a4 d4 a8 a-4. a4 e4 b8 b-4. b4 e4 b8 b-4. b4 >d4. c#2 ^8 r1`,
  },
  oottitle: {
    title: "Title Theme (Zelda)",
    text: `; Title Theme: The Legend of Zelda: Ocarina of Time (N64, 1998)
; 4/4 at 38, the effective tempo of the source file's
; rubato tempo map (its 400-step statement really lasts
; about 157 s; at the 120 first written for it, it ran
; three times too fast). The title screen music:
; Zelda's Lullaby over strings and piano, from a
; note-for-note MIDI (vgmusic.com). A is the ocarina
; lead, B the string arpeggios on harp, C the piano,
; D the low string pad on piano. One statement,
; and it loops.
A t38 @6 v12 o5 r1 r1 r1 r2. d8 e8 >d8. c#16 {<b>c}16 <b4. a16 g8 d16 e16 >d4 {<b>cc#}16 <b8. {b>c}16 b8. r8 d16 e16 >d8. c#16 {<b>c}16 <b4. a16 g8 d16 e16 >d4 {<b>cc#}16 <b8. {b>e}16 b4 ^16 r8 a8 e4. d8 g4 ^16 r16 a8 e4. b8 g4 ^16 r16 a8 e4 ^16 r16 d8 g4. >c8 <g4. f8 g4 ^16 r1 r2. r16 d8 e8 >d8. c#16 {<b>c}16 <b4. a16 g8 d16 e16 >d4 {<b>cc#}16 <b8. {b>c}16 b8. r8 d16 e16 >d8. c#16 {<b>c}16 <b4. a16 g8 d16 e16 >d4 {<b>cc#}16 <b8. {b>e}16 b4 ^16 r8 a8 e4. d8 g4 ^16 r16 a8 e4. b8 g4 ^16 r16 a8 e4 ^16 r16 d8 g4. >c8 <g4. f8 g4 ^16 r1 r1 r1 r16
B @10 v8 o3 r1 r4. {fa}2 ^8 r4 r16 {gb}2 ^8. r8 {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r16 {>cea}8 {f>ce}4. {b>d}8 {gb>dg}4. {>cea}8 {f>ce}4. {>gb}8 {g>dg}4. {>cea}8 {f>ce}4. {b>d}8 {gb>dg}4. {>g>c}8 {a->cg}4. {>df}8 {g>dg}4. r8 {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r16 {>cea}8 {f>ce}4. {b>d}8 {gb>dg}4. {>cea}8 {f>ce}4. {>gb}8 {g>dg}4. {>cea}8 {f>ce}4. {b>d}8 {gb>dg}4. {>g>c}8 {a->cg}4. {>df}8 {g>dg}4. r8 {fa}4 ^16 r8. {gb}4 ^16 r8. {fa}4 ^16 r8. {gb}4 ^16 r1 r16
C @11 v9 o2 r1 f16 {f>c}16 {f>cfa}16 {f>cfa>d}16 {f>cfa>de}2 ^8. {f>fa>de}16 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}2. f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 r1 r1 r1 r1 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 r1 r1 r1 r1 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 f16 {f>c}16 {f>cf}16 {f>cfa>d}16 {f>cfa>de}4 c16 {cg}16 {cg>e}16 {cg>eb>d}16 {cg>eb>de}4 r1
D @11 v7 o2 r1 r1 r1 r1 r1 r1 r1 r1 f16 {f>c}4. r16 g16 {g>d}4. r16 f16 {f>c}4. r16 g16 {g>d}4. r16 f16 {f>c}4. r16 g16 {g>d}4. r16 a-16 {a->e-}4. r16 b-16 {b->d}4. r1 r1 r1 r1 r1 r1 r16 f16 {f>c}4. ^16 g16 {g>d}4. ^16 f16 {f>c}4. ^16 g16 {g>d}4. ^16 f16 {f>c}4. ^16 g16 {g>d}4. ^16 a-16 {a->e-}4. ^16 b-16 {b->d}4. ^16 r1 r1 r1`,
  },
  songoftime: {
    title: "Song of Time (Zelda)",
    text: `; Song of Time: The Legend of Zelda: Ocarina of Time (N64, 1998)
; 4/4 at 100. The Temple of Time chant the ocarina
; song is taken from, from a choir MIDI (vgmusic.com):
; A is the chant on ocarina and B its echo on flute.
; (Both were on strings: the sample needs about a
; second to swell, so every note sounded late and
; the chant smeared; the fast voices keep the beat.)
; One full statement, and it loops.
A t100 @6 v11 o3 a4 d2 f4 a4 d2 f4 a8 >c8 <b4 g4 f8 g8 a4 d4 c8 e8 d2 r4 a4 d2 f4 a4 d2 f4 a8 >c8 <b4 g4 f8 g8 a4 d4 c8 e8 d2 r4 d8 c8 e4 c4 f8 g8 d2 d8 c8 e4 c4 f8 g8 d2 a8 >c8 <b4 b4 >c4 <a8 r8 a8 r8 g8 f8 g8 a8 d4 c8 e8 d2 r1
B @7 v7 o3 r8 a4 d2 f4 a4 d2 f4 a8 >c8 <b4 g4 f8 g8 a4 d4 c8 e8 d2 r4 a4 d2 f4 a4 d2 f4 a8 >c8 <b4 g4 f8 g8 a4 d4 c8 e8 d2 r4 d8 c8 e4 c4 f8 g8 d2 d8 c8 e4 c4 f8 g8 d2 a8 >c8 <b4 b4 >c4 <a8 r8 a8 r8 g8 f8 g8 a8 d4 c8 e8 d2 r2. r8`,
  },
  epona: {
    title: "Epona's Song (Zelda)",
    text: `; Epona's Song: The Legend of Zelda: Ocarina of Time (N64, 1998)
; 4/4 at 90, the effective tempo of the source
; file once its closing ritard is counted. Malon's song at Lon Lon Ranch, from a
; note-for-note MIDI (vgmusic.com). A is the sung line
; on the ocarina sample, B the harp, C the strings,
; D the cello, E the piano fills. The whole form is
; kept, and it loops.
A t90 @6 v12 o6 r2. d8 <b8 a2 >d8 <b8 a2 >d8 <b8 a4 b4 a2. f#4 f4 f#4 >c#8 d8 <b2 >d4 d4 d4 c#8 <b8 a2 >d8 <b8 a2 >d8 <b8 a2 >d8 <b8 a4 b4 a2. f#4 f4 f#4 b8 >c#8 d2 d4 d4 e4 d2. r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. d8 <b8 a2 >d8 <b8 a2 >d8 <b8 a4 b4 a2. f#4 f4 f#4 >c#8 d8 <b2 >d4 d4 d4 c#8 <b8 a2 >d8 <b8 a2 >d8 <b8 a2 >d8 <b8 a4 b4 a2. f#4 f4 f#4 b8 >c#8 d2 d4 d4 e4 d2. r2. <f#4 f4 f#4 b8 >c#8 d2 d4 d4 e4 d2. r2.
B @10 v8 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 d4. d8 e8 f#8 g4. g8 f#8 e8 d4. >d8 <a8 d8 g4. e8 d8 c#8 <b4. >e8 d8 c#8 <a4. >e8 d8 c#8 e4. f#8 a-8 b8 a4. a8 b8 >c#8 {<d>d}4. <d8 e8 f#8 g4. g8 f#8 e8 d4. >d8 <a8 d8 g4. e8 d8 c#8 <b4. >e8 d8 c#8 <a4. >e8 d8 c#8 e16 f#16 g16 e16 f#16 g16 a16 f#16 a-16 a16 b16 a-16 a16 b16 >c#16 <a16 b16 >c#16 d16 <b16 >c#16 d16 e16 c#16 d16 c#16 d16 e16 f#8 d8 <a8 >d8 c#16 <b16 >c#16 d16 e8 c#8 <a8 >c#8 <b16 a16 b16 >c#16 d8 <b8 a8 b8 a4. a8 b8 a8 b16 a16 b16 >c#16 d8 <a8 f#8 a8 >d16 c#16 d16 e16 f#8 d8 <a8 >d8 e16 d16 c#16 d16 e8 f#8 e8 d8 e16 d16 c#16 <b16 a16 g16 a16 b16 >c#16 d16 e16 f#16 d16 c#16 d16 e16 f#8 d8 <a8 >d8 c#16 <b16 >c#16 d16 e8 c#8 <a8 >c#8 <b16 a16 b16 >c#16 d8 <b8 a8 b8 a4. a8 b8 a8 b16 a16 b16 >c#16 d8 <a8 f#8 a8 >d16 c#16 d16 e16 f#8 d8 <a8 >d8 g16 f#16 e16 d16 f#16 e16 d16 e16 d8 e8 d8 r1 r1 r1 r1 r1 r8
C @7 v8 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 f#8 g8 a2 b8 g8 d2 f#8 g8 a4 >d4 <b2. b4 a4 g4 a8 f#8 d2 e4 e4 b4 a8 b8 >c#2 <f#8 g8 a2 b8 g8 d2 f#8 g8 a4 >d4 <b2. b4 a4 g4 a8 >c#8 d2 <e4 f#4 a-4 a2. >d8 <b8 a2 >d8 <b8 a2 >d8 <b8 a4 b4 a2. f#4 f4 f#4 >c#8 d8 <b2 >d4 d4 d4 c#8 <b8 a2 >d8 <b8 a2 >d8 <b8 a2 >d8 <b8 a4 b4 a2. f#4 f4 f#4 b8 >c#8 d2 d4 d4 e4 d2. r1 r1 r1 r1 r2
D @9 v9 o3 r1 r1 r1 r1 r1 r1 a2. {df#}2. {c#f#}2. {<b>f#}2 {<a>e}4 {<g>d}2. {<b>g}2. {<a>f#}2. {<gb}2 {<a>e}4 {df#}1 ^2 {df#}2. {dg}2. {<b>f#}2 {<a>e}4 {<g>d}2. {<b>g}2. {<a>f#}2. {<b>e}2 {da-}4 {c#a}2. {df#}2. {dg}2. {<b>f#}2 {<a>e}4 {<g>d}2. {<b>g}2. {<a>f#}2. {<b>e}2 {da-}4 {c#a}2. r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 f#2. {<gb}2. {<f#a}2. {<gb>g}2 {<g>c#a}4 {<a>df#}2. r2.
E @11 v6 o3 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 {df#>>df#}2. {c#f#>>c#f#}2. {<b>f#>b>f#}2 {<a>e>a>e}4 {<g>d>g>d}2. {<b>g>b>g}2. {<a>f#>a>f#}2. {<b>e>b>e}2 {da->>da-}4 {c#a>>c#a}2. {df#>>df#}2. {c#f#>>c#f#}2. {<b>f#>b>f#}2 {<a>e>a>e}4 {<g>d>g>d}2. {<b>g>b>g}2. {<a>f#>a>f#}2. {<gb>>gb}2 {<a>e>a>e}4 {df#>>df#}2. r1 r1 r1 r1 r2`,
  },
  kokiri: {
    title: "Kokiri Forest (Zelda)",
    text: `; Kokiri Forest: The Legend of Zelda: Ocarina of Time (N64, 1998)
; 4/4 at 141, the effective tempo of the source file
; (it ramps from 112 in its first bars and settles near
; there). The forest village music, from a
; note-for-note MIDI (vgmusic.com). A is the marimba line on marimba, B the pizzicato part on pluck, C the
; string chords on piano, D the high recorder line on
; flute, E the
; harp. The whole form is kept, and it loops.
A t141 @14 v11 o5 r1 r1 r1 r1 r1 r2 g8 >c16 r16 <g16 r16 e16 r16 d8. e8 r16 f16 r16 g16 a16 g8. r16 f16 g16 f4 e16 r16 d16 r16 e16 r16 c1 r2. r8 <g8 >c16 r16 <g16 r16 e16 r16 d8. e8 r16 f16 r16 g16 a16 g8. r16 f16 g16 f4 e16 r16 d16 r16 e16 r16 c2 ^8. r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. r16 g16 a16 b-16 >c16 <b-16 a16 {ga}16 {gb-}16 b-16 {gb-}16 g16 {gb-}16 b-16 {gb-}16 b-16 {gb-}16 g16 {gb-}16 b-16 {gb-}16 g16 b-16 r1 r1 r2 r8 e16 f16 g16 a16 g16 f16 {ef}16 {eg}16 g16 {eg}16 e16 {eg}16 g16 {eg}16 e16 {eg}16 g16 {eg}16 g16 {eg}16 e16 r16 >g8 >c16 r16 <g16 r16 e16 r16 d8. e16 r8 f16 r16 g16 a16 g8. r16 f16 g16 f4 e16 r16 d16 r16 e16 r16 c2 ^8. r1 r8. <g8 >c16 r16 <g16 r16 e16 r16 d8. e16 r8 f16 r16 g16 a16 g8. r16 f16 g16 f4 e16 r16 d16 r16 e16 r16 c2. ^16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 r8. g16 a16 b-16 >c16 <b-16 a16 {gb-}16 g16 {gb-}16 b-16 {gb-}16 g16 b-16 {gb-}16 {gb-}16 g16 b-16 {gb-}16 g16 {gb-}16 b-16 {gb-}16 r1 r1 r2 r8 e16 f16 g16 a16 g16 f16 e16 {eg}16 g16 {eg}16 e16 {eg}16 g16 {eg}16 e16 {eg}16 g16 {eg}16 g16 {eg}16 e16 r2 r16
B @15 v9 o3 r1 r1 r1 r2 c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 f16 r4. r16 g16 r4. r16 f16 r4. r16 g16 r4. r16 f16 r4. r16 g8 r4. a-8 r4. b-8 r4. f16 r4. r16 g16 r4. r16 f16 r4. r16 g16 r4. r16 f16 r4. r16 g8 r4. a-8 r4. b-8 r4. >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 f16 r4. r16 g16 r4. r16 f16 r4. r16 g16 r4. r16 f16 r4. r16 g8 r4. a-8 r4. b-8 r4. f8 r4. g8 r4. f16 r4. r16 g16 r4. r16 f8 r4. g8 r4. a-16 r4. r16 b-8 r4. >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 >g16 r4 <<b-16 r16 {>>df}16 r4 r16 >c16 r16 {>eg}16 r4 r16 <b-16 r16 {>>df}16 r2. r16
C @11 v7 o2 r1 {g>>>d}4 {g>>>c}4 ^16 g8 r16 {g>>>d}4 {g>>>e-}4 {g>>>f}1 ^4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 {>a>cf}4. ^16 r16 {>b>dg}4. ^16 r16 {>a>cf}4. ^16 r16 {>b>dg}4. ^16 r16 {>a>cf}4. ^16 r16 {>b>dg}4. {>>dg}16 r16 {>>ce-a-}4. ^16 r16 {>>dfb-}4. ^16 r16 {>a>cf}4. ^16 r16 {>b>dg}4. {>>dg}16 r16 {>a>cf}4. ^16 r16 {>b>dg}4. ^16 r16 {>a>cf}4. ^16 r16 {>b>dg}4. {>b>g}16 r16 {>>ce-a-}4. ^16 r16 {>>dfb-}4. ^16 r1 r1 r1 r1 r1 r1 r2. r16 >>a16 b-16 a2 g8 f16 r16 e16 r16 f16 r16 g16 r16 e2 {eg}2 {egb-}2. ^8. r1 r1 r1 r1 r1 r1 r1 r1 r16 {<a>cf}4. ^16 r16 {<b>dg}4. r8 {<a>cf}4. r8 {<b>dg}4. ^16 r16 {<a>cf}4. ^16 r16 {<b>dg}4. r8 {ce-a-}4. {ca-}16 r16 {dfb-}4. d16 r16 {<a>cf}4. {<a>f}16 r16 {<b>dg}4. r8 {<a>cf}4. r8 {<b>dg}4. r8 {<a>cf}4. f16 r16 {<b>dg}4. r8 {ce-a-}4. r8 {dfb-}4 ^16 r1 r1 r1 r1 r1 r1 r2. r8. a16 b-16 a2 g8 f16 r16 e16 r16 f16 r16 g16 r16 e2 {eg}2 {egb-}2. ^8 {gb-}16 r2 r16
D @7 v7 o6 r1 r1 r1 r1 r1 r2 g8 >c16 r16 <g16 r16 e16 r16 d8. e8 r16 f8 g16 a16 g4 f16 g16 f4 e16 r16 d16 r16 e16 r16 c4. ^16 r1 r4. r16 g8 >c16 r16 <g16 r16 e16 r16 d8. e8. f8 g16 a16 g8. r16 f16 g16 f4 e16 r16 d16 r16 e16 r16 c1 ^8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. g16 a16 g4 ^16 r1 r1 r2 r16 f4. e2 ^16 r1 r1 r1 r1 r16 g8 >c16 r16 <g16 r16 e16 r16 d8. e8 r16 f8 g16 a16 g4 f16 g16 f4 e16 r16 d16 r16 e16 r16 c2 ^8. r1 r8. g8 >c16 r16 <g16 r16 e16 r16 d8. e8. f8 g16 a16 g8. r16 f16 g16 f4 e16 r16 d16 r16 e16 r16 c1 ^16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. r16 g16 a16 g4 ^16 r1 r1 r2 r16 f4. e2 ^16 r1 r1 r1 r1 r2 r16
E @10 v6 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 r8 {ca}8 {c>c}8 a8 {db}8 {d>d}8. r8. c8 {ca}8 {c>c}8 >e8 {<d>de}16 {<d>d}8 <d16 {db}16 b8. r8 {ca}8 {c>c}8 a8 {db}8 {d>d}4 r8 <a-8 {a->>c}8 {a->>d}8 >>e-8 {<<b->>e-fg}16 {<<b->>f}8. {<<b->>d}8. r8. {<ca}8 {<c>c}8 <a8 {dab}16 {db}16 {d>d}4 r8 c8 {ca}8 {c>c}8 >e8 {<d>de}16 {<d>d}8 <d16 {db}8. r8. {ca}8 {c>c}8 a8 {db}8 {d>d}4 r8 <a-8 {a->>c}8 {a->>d}8 >>e-8 {<<b->>e-fg}16 {<<b->>f}8. {<<b->>d}8 d16 r16 e1 ^2. ^8. r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r8. {<ca}8 {<c>c}8 <a8 {db}8 {d>d}4 r8 c8 {ca}8 {c>c}8 >e8 {<d>de}16 {<d>d}8. {<db}8. r8. {<ca}8 {<c>c}8 <a8 {db}8 {d>d}4 r8 <a-8 {a->>c}8 {a->>d}8 >>e-8 {<<b->>e-fg}16 {<<b->>f}8. {<<b->>df}16 {<<b->>d}8 r8. {<ca}8 {<c>c}8 <a8 {db}8 {d>d}4 r8 c8 {ca}8 {c>c}8 >e8 {<d>de}16 {<d>d}8. {<db}8. r8. {<ca}8 {<c>c}8 <a8 {db}8 {d>d}8. r8. <a-8 {a->>c}8 {a->>d}8 >>e-8 {<<b->>e-fg}16 {<<b->>f}8. {<<b->>d}16 d8. e1 ^2 ^16 r1 r1 r1 r1 r1 r1 r1 r1 r2. r8.`,
  },
  healing: {
    title: "Song of Healing (Zelda)",
    text: `; Song of Healing: The Legend of Zelda: Majora's Mask (N64, 2000)
; 3/4 at 92. The piano piece from the Happy Mask
; Shop, from a piano and strings MIDI (vgmusic.com):
; A and B are its two piano parts, both on the piano
; sample, and C is the string pad on strings. The
; form is an intro bar, a silent bar, and one full
; statement; the file states it twice and adds a
; short outro, and one statement is kept. It loops.
A t92 @11 v12 o4 f1 ^4. ^16 r16 b4 a4 f4 b4 a4 f4 b4 a4 e8 d8 e2 ^8. r16 b4 a4 f4 b4 a4 f4 b4 a4 e8 d8 e2 ^8. r16 f4 c4 <b4 >f4 c4 <b4 >f4 e4 <b8 a8 b2 ^8. r16 >f4 c4 <b4 >f4 c4 <b4 >f4 e4 {eb}4 {eg}2 ^8. r16 {fa}4 {fa}4 {fa}4 {a>d}4 {a>d}4 {a>d}4 {eg}4 {eg}4 {eg}4 {e>c}4 {eg}4. ^16 r16 {df}4 {df}4 {df}4 {fb-}4 {fb-}4 {fb-}4 {ce}4 {cd}4 {ca}4 {ce}2 ^8. r16 {fa}4 {fa}4 {fa}4 {a>d}4 {a>d}4 {a>d}4 {eg}4 {eg}4 {eg}4 {e>c}4 {eg}4. ^16 r16 {df}4 g4 {dfa}4 {fb-}4 >c4 {<f>d}4 {<fa}4 <b4 {a>d}4 {a->e}4. ^16 r4 r16
B @11 v8 o2 {f>c}1 ^4. ^16 r8. >>c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 <b8 r8 b8 r8 b8 r8 >c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 c8 r8 <b8 r8 b8 r8 b8 r8 a8 r8 a8 r8 a8 r8 a8 r8 a8 r8 a8 r8 g8 r8 g8 r8 g8 r8 g8 r8 g8 r8 g8 r8 a8 r8 a8 r8 a8 r8 a8 r8 a8 r8 a8 r8 g8 r8 g8 r8 g8 r8 g8 r8 g8 r8 g8 <b-8 >f8 b-8 f8 b-8 f8 <b-8 >f8 b-8 f8 b-8 f8 <a8 >e8 g8 e8 g8 e8 <a8 >e8 g8 e8 g8 e8 <g8 >d8 f8 d8 f8 d8 <g8 >d8 f8 d8 f8 d8 <f8 >c8 f8 c8 f8 c8 <f8 >c8 f8 c8 f8 c8 <b-8 >f8 b-8 f8 b-8 f8 <b-8 >f8 b-8 f8 b-8 f8 <a8 >e8 g8 e8 g8 e8 <a8 >e8 g8 e8 g8 e8 <b-8 >f8 b-8 f8 b-8 f8 <b-8 >f8 b-8 f8 b-8 f8 <b8 >f8 a8 f8 a8 f8 e4 b4 >e4
C @8 v9 o2 {f>c>f}1 ^4. ^16 r16 >f1 ^1 ^8. r16 e2 ^8. r16 f1 ^1 ^8. r16 e2 ^8. r16 d1 ^4. ^16 r16 c1 ^4. ^16 r16 d1 ^4. ^16 r16 c1 ^4. ^16 r16 <b-1 ^4. ^16 r16 a1 ^4. ^16 r16 g1 ^4. ^16 r16 f1 ^4. ^16 r16 b-1 ^4. ^16 r16 a1 ^4. ^16 r16 b-1 ^4. ^16 r16 b2 ^8. r16 >e2 ^8. r16`,
  },
  dragonroost: {
    title: "Dragon Roost Island (Zelda)",
    text: `; Dragon Roost Island: The Legend of Zelda: The Wind Waker (GameCube, 2002)
; 3/4 at 160. From a note-for-note GM MIDI
; (vgmusic.com). A is the bottle-blow lead on flute,
; B its background figure on ocarina. C, D and G are
; the three steel-guitar layers, on pluck;
; E is the acoustic bass on cello; F is the low
; piano part on strings. H is the wood block,
; tambourine and hi-hat together on noise, pitches
; as written, every hit one step long. The file
; states its form and then repeats it from the
; second section; the first statement is kept.
A t160 @7 v12 o5 r1 r1 r1 r1 r1 r2. r8 d8 {ab-}16 b-4 r16 a8 b-8 g16 r16 >c4 ^16 r16 <a4 ^16 r16 {ga}16 g2 ^16 r8 d4. ^16 r16 f8 d16 r16 {ab-}16 b-4 r16 a8 b-8 g16 r16 {b->c}16 >c4 r16 f4 ^16 r16 d1 ^8. r16 <b-8 b-8 >c4 ^16 d16 c2. ^16 r16 <a-8 >c16 r16 <b-4 ^16 r16 g2. ^16 r16 g8 b-16 r16 >c4 ^16 d16 c1 <b-8 g1 ^1 ^2. ^8. r1 r1 r2. r8. d8 {ab-}16 b-4 r16 a8 b-8 g16 r16 >c4 ^16 r16 <a4 ^16 r16 {ga}16 g2 ^16 r8 d4. ^16 r16 f8 d16 r16 {ab-}16 b-4 r16 a8 b-8 g16 r16 {b->c}16 >c4 r16 f4 ^16 r16 d1 ^8. r16 <b-8 b-8 >c4 ^16 d16 c2. ^16 r16 <a-8 >c16 r16 <b-4 ^16 r16 g2. ^16 r16 g8 b-16 r16 >c4 ^16 d16 c1 <b-8 g1 ^1 ^2. ^8 f8 g1 ^1 ^2. ^8. r1 r1 r1 r1 r4. r16 >d16 r16 g4 ^16 r16 f4 ^16 r16 d4 ^16 r16 <b-4 ^16 r16 >c1 ^16 r16 d16 r16 <g16 r16 b-16 r16 >c1 ^4 ^16 r16 <b-8 >c1 ^4 ^16 r16 d16 r16 g4 ^16 r16 f4 ^16 r16 d4 ^16 r16 <b-4 ^16 r16 >c1 ^16 r16 d16 r16 <g16 r16 b-16 r16 >c2 ^8. d16 c2 ^8 <b-8 >c1 ^1 ^2. ^8. r16
B @6 v7 o4 r1 r1 r1 g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <b-8 b-8 r8 >f8 f8 b-8 <b-8 b-8 >f8 f8 b-8 b-8 <a-8 a-8 r8 >e-8 e-8 a-8 <a-8 a-8 >e-8 e-8 a-8 a-8 <g8 g8 r8 >d8 d8 g8 <g8 g8 >d8 d8 g8 g8 <f8 f8 r8 >c8 c8 f8 <f8 f8 >c8 c8 f8 f8 <e-8 e-8 r8 b-8 b-8 >e-8 <e-8 e-8 b-8 b-8 >e-8 e-8 <e-8 e-8 r8 b-8 b-8 >e-8 <e-8 e-8 b-8 b-8 >e-8 e-8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <b-8 b-8 r8 >f8 f8 b-8 <b-8 b-8 >f8 f8 b-8 b-8 <a-8 a-8 r8 >e-8 e-8 a-8 <a-8 a-8 >e-8 e-8 a-8 a-8 <g8 g8 r8 >d8 d8 g8 <g8 g8 >d8 d8 g8 g8 <f8 f8 r8 >c8 c8 f8 <f8 f8 >c8 c8 f8 f8 g8 g8 r8 >e-8 e-8 g8 <g8 g8 >e-8 e-8 g8 g8 <g8 g8 r8 >c8 c8 g8 <g8 g8 >c8 c8 g8 g8 <g8 g8 r8 >d8 d8 g8 <g8 g8 >d8 d8 g8 g8 <<g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 <g8 g8 r8 >d8 d8 g8 <f8 f8 >c8 c8 f8 f8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2
C @15 v8 o5 d8 d16 d16 d8 d1 ^16 r1 r2 r16 g8 g16 g16 g8 g8. r16 g8 f8 f16 f16 f8 f8 f8 f8 g8 g8 g8 g16 g16 g8 g8 f8 f8 f8 f16 f16 f8 f8 g8 g8 g8 g8 g8 g8 f8 f16 f16 f8 f8 f8 f8 g8 g16 g16 g8 g8 g8 g8 f8 f16 f16 f8 f8 f8 f8 g8 g8 g8 g8 g8 g8 f8 f8 f8 f8 f8 f8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8 b-8 a-8 a-8 a-8 a-8 a-8 a-8 a-8 a-16 a-16 a-8 a-8 a-8 a-8 g8 g16 g16 g8 g8 g8 g8 g8 g8 g8 g16 g16 g8 g8 f8 f8 f8 f8 f8 f8 f8 f8 f8 f8 f8 f8 e-8 e-8 e-8 e-16 e-16 e-8 e-8 e-8 e-16 e-16 e-8 e-8 e-8. r16 e-8 e-8 e-8 e-16 e-16 e-8 e-8 e-8 e-16 e-16 e-8 e-8 e-8. r16 g8 g16 g16 g8 g8. r16 g8 f8 f16 f16 f8 f8 f8 f8 g8 g8 g8 g16 g16 g8 g8 f8 f8 f8 f16 f16 f8 f8 g8 g8 g8 g8 g8 g8 f8 f16 f16 f8 f8 f8 f8 g8 g16 g16 g8 g8 g8 g8 f8 f16 f16 f8 f8 f8 f8 g8 g8 g8 g8 g8 g8 f8 f8 f8 f8 f8 f8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8 b-8 a-8 a-8 a-8 a-8 a-8 a-8 a-8 a-16 a-16 a-8 a-8 a-8 a-8 g8 g16 g16 g8 g8 g8 g8 g8 g8 g8 g16 g16 g8 g8 f8 f8 f8 f8 f8 f8 f8 f8 f8 f8 f8 f8 e-8 e-16 e-16 e-8 e-8. r16 e-8 e-8 e-16 e-16 e-16 e-16 e-8 d8 d8 c8 c8. r16 c8 c8 c8 c8 c16 c16 c16 c16 c8 c8 c8 g8 g16 g16 g8 g8. r16 g8 g8 g16 g16 g8 g8. r16 g8 g8 g16 g16 g8 g8. r16 g8 f8 f16 f16 f8 f8 f8 f8 g8 g8 g8 g16 g16 g8 g8 f8 f8 f8 f16 f16 f8 f8 g8 g16 g16 g8 g8. r16 g8 f8 f16 f16 f8 f8 f8 f8 g8 g8 g8 g16 g16 g8 g8 f8 f8 f8 f16 f16 f8 f8 e-8 e-16 e-16 e-8 e-8 e-8 e-8 e-8 e-16 e-16 e-16 e-16 e-8 e-8 e-8 d8 d8 d8 d8. r16 d8 d8 d16 d16 d16 d16 d8 d8 d16 d16 e-8 e-16 e-16 e-8 e-8. r16 e-8 e-8 e-16 e-16 e-8 e-8. r16 e-8 f8 f16 f16 f8 f8. r16 f8 f8 f16 f16 f8 f8. r16 f8 e-8 e-16 e-16 e-8 e-8 e-8 e-8 e-8 e-16 e-16 e-16 e-16 e-8 e-8 e-8 d8 d8 d8 d8. r16 d8 d8 d16 d16 d16 d16 d8 d8 d16 d16 c8 c8 c8 c8. r16 c8 c8 c16 c16 c16 c16 c8 c8 c16 c16 g8 g16 g16 g8 g8. r16 g8 g8 g16 g16 g8 g8. r16 g8 g8 g8 g8 g8. r16 g8 g8 g16 g16 g16 g16 g8 g8 g8
D @15 v7 o4 f#8 f#16 f#16 f#8 f#1 ^16 r1 r2 r16 b-8 b-16 b-16 b-8 b-8. r16 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 a8 a8 a8 a16 a16 a8 a8 b-8 b-8 b-8 b-8 b-8 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-16 b-16 b-8 b-8 b-8 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-8 b-8 b-8 b-8 b-8 a8 a8 a8 a8 a8 a8 >d8 d8 d8 d16 d16 d8 d8 d8 d16 d16 d8 d8 d8 d8 c8 c8 c8 c8 c8 c8 c8 c16 c16 c8 c8 c8 c8 <b-8 b-16 b-16 b-8 b-8 b-8 b-8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 a8 a8 a8 a8 a8 a8 a8 a8 a8 a8 a8 a8 g8 g8 g8 g16 g16 g8 g8 g8 g16 g16 g8 g8 g8. r16 g8 g8 g8 g16 g16 g8 g8 g8 g16 g16 g8 g8 g8. r16 b-8 b-16 b-16 b-8 b-8. r16 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 a8 a8 a8 a16 a16 a8 a8 b-8 b-8 b-8 b-8 b-8 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-16 b-16 b-8 b-8 b-8 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-8 b-8 b-8 b-8 b-8 a8 a8 a8 a8 a8 a8 >d8 d8 d8 d16 d16 d8 d8 d8 d16 d16 d8 d8 d8 d8 c8 c8 c8 c8 c8 c8 c8 c16 c16 c8 c8 c8 c8 <b-8 b-16 b-16 b-8 b-8 b-8 b-8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 a8 a8 a8 a8 a8 a8 a8 a8 a8 a8 a8 a8 g8 g16 g16 g8 g8. r16 g8 g8 g16 g16 g16 g16 g8 f8 f8 e8 e8. r16 e8 e8 e8 e-8 e-16 e-16 e-16 e-16 e-8 e-8 e-8 >c8 c16 c16 c8 c8. r16 c8 c8 c16 c16 c8 c8. r16 c8 <b-8 b-16 b-16 b-8 b-8. r16 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 a8 a8 a8 a16 a16 a8 a8 b-8 b-16 b-16 b-8 b-8. r16 b-8 a8 a16 a16 a8 a8 a8 a8 b-8 b-8 b-8 b-16 b-16 b-8 b-8 a8 a8 a8 a16 a16 a8 a8 g8 g16 g16 g8 g8 g8 g8 g8 g16 g16 g16 g16 g8 g8 g8 f8 f8 f8 f8. r16 f8 f8 f16 f16 f16 f16 f8 f8 f16 f16 g8 g16 g16 g8 g8. r16 g8 g8 g16 g16 g8 g8. r16 g8 a8 a16 a16 a8 a8. r16 a8 a8 a16 a16 a8 a8. r16 a8 g8 g16 g16 g8 g8 g8 g8 g8 g16 g16 g16 g16 g8 g8 g8 f8 f8 f8 f8. r16 f8 f8 f16 f16 f16 f16 f8 f8 f16 f16 e8 e8 e8 e8. r16 e8 e8 e16 e16 e16 e16 e8 e8 e16 e16 e-8 e-16 e-16 e-8 e-8. r16 e-8 e-8 e-16 e-16 e-8 e-8. r16 e-8 {e-a-}8 {e-a-}8 {e-a-}8 {e-a-}8. r16 {e-a-}8 {e-a-}8 {e-a-}16 {e-a-}16 {e-a-}16 {e-a-}16 {e-a-}8 {e-a-}8 {e-a-}8
E @9 v11 o3 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. g8. r16 e-8. r16 <b-8 <d8 g4 ^16 r16 >d8. r16 g16 r16 <f8. r16 >c8. r16 f8. r16 <g4 ^16 r16 >d8. r16 g16 r16 d8. r16 a8. r16 d8. r16 <g4 ^16 r16 >d8. r16 g16 r16 <f8. r16 >c8. r16 f8. r16 <g4 ^16 r16 >d8. r16 g16 r16 d8. r16 a8. r16 d8. r16 <g4 ^16 r16 >d8. r16 g16 r16 <f8. r16 >c8. r16 f8. r16 <b-4 ^16 r16 >f8. r16 b-16 r16 <b-8. r16 b-8. r16 >f8. r16 <a-4 ^16 r16 >e-8. r16 a-16 r16 <a-8. r16 >e-8. r16 a-8. r16 <g4 ^16 r16 >d8. r16 g16 r16 <g8. r16 >d8. r16 <g8. r16 f4 ^16 r16 >c8. r16 f16 r16 <f8. r16 >c8. r16 f8. r16 <e-4 ^16 r16 b-8. r16 >e-8 f8 e-8 <b-8 >e-8 d8. r16 c4 ^16 r16 g8. r16 >c8 d8 c8 <g8 c8 >c8 <<b-8 a-4 ^16 r16 >e-8. r16 a-8 b-8 a-8 e-8 a-8 <a-8 >e-8 <g4 ^16 r16 >d8. r16 g16 r16 <f8. r16 >c8. r16 f8. r16 <g4 ^16 r16 >d8. r16 g16 r16 d8. r16 a8 r8 d8. r16 <g4 ^16 r16 >d8. r16 g16 r16 <f8. r16 >c8. r16 f8. r16 <g4 ^16 r16 >d8. r16 g16 r16 d8. r16 a8 r8 d8. r16 e-4 ^16 r16 b-8. r16 <b-16 r16 >e-8. r16 b-8. r16 <b-8. r16 >d4 ^16 r16 a8. r16 <a16 r16 >d8. r16 a8. r16 d8. r16 c4 ^16 r16 g8. r16 <g16 r16 >c8. r16 g8. r16 c8. r16 d4 ^16 r16 a8. r16 <a16 r16 >d8. r16 a8. r16 d8. r16 e-4 ^16 r16 b-8. r16 <b-16 r16 >e-8. r16 b-8. r16 <b-8. r16 >d4 ^16 r16 a8. r16 <a16 r16 >d8. r16 a8. r16 d8. r16 c4 ^16 r16 g8. r16 >c8 d8 c8 <g8 c8 >c8 <<b-8 a-4 ^16 r16 >e-8. r16 a-8 b-8. r16 a-8. r16 e-8 <a-16 r16 a-4 ^16 r16 >e-8. r16 a-8 <a-8. r16 >e-8. r16 <a-8. r16
F @8 v8 o3 d8. r16 d1 ^8. r1 r2 r16 g8. r16 g8 g8 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8. r16 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 b-8. r16 b-8 b-8 b-8 b-8 b-8. r16 b-8 b-8 b-8 b-8 a-8. r16 a-8 a-8 a-8 a-8 a-8. r16 a-8 a-8 a-8 a-8 g8. r16 g8 g8 g8 g8 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 f8. r16 f8 f8 f8 f8 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8 e-8 e-8 e-8 g8. r16 g8 g8 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8. r16 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 b-8. r16 b-8 b-8 b-8 b-8 b-8. r16 b-8 b-8 b-8 b-8 a-8. r16 a-8 a-8 a-8 a-8 a-8. r16 a-8 a-8 a-8 a-8 g8. r16 g8 g8 g8 g8 g8. r16 g8 g8 g8 g8 f8. r16 f8 f8 f8 f8 f8. r16 f8 f8 f8 f8 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8 e-8 d8 d8 c8. r16 c8 c8 c8 c8 c8. r16 c8 c8 c8 c8 a-8. r16 a-8 a-8 a-8 a-8 a-8. r16 a-8 a-8 a-8 a-8 g8. r16 g8 g8 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8. r16 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8 g8 g8 g8 f8. r16 f8. r16 f8. r16 g8. r16 g8. r16 g8 g8 f8. r16 f8. r16 f8. r16 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8. r16 e-8. r16 d8. r16 d8 d8 d8 d8 d8. r16 d8. r16 d8. r16 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8. r16 e-8. r16 f8. r16 f8 f8 f8 f8 f8. r16 f8. r16 f8. r16 e-8. r16 e-8 e-8 e-8 e-8 e-8. r16 e-8. r16 e-8. r16 d8. r16 d8 d8 d8 d8 d8. r16 d8. r16 d8. r16 c8. r16 c8 c8 c8 c8 c8. r16 c8 c8 c8 c8 a-8. r16 a-8 a-8 a-8 a-8 a-8. r16 a-8 a-8 a-8 a-8 a-8. r16 a-8 a-8 a-8 a-8 a-8. r16 a-8 a-8 a-8 a-8
G @15 v6 o4 r1 r1 r1 d8 d16 d16 d8 d8. r16 d8 c8 c16 c16 c8 c8 c8 c8 d8 d8 d8 d16 d16 d8 d8 c8 c8 c8 c16 c16 c8 c8 d8 d8 d8 d8 d8 d8 c8 c16 c16 c8 c8 c8 c8 d8 d16 d16 d8 d8 d8 d8 c8 c16 c16 c8 c8 c8 c8 d8 d8 d8 d8 d8 d8 c8 c8 c8 c8 c8 c8 f8 f8 f8 f16 f16 f8 f8 f8 f16 f16 f8 f8 f8 f8 e-8 e-8 e-8 e-8 e-8 e-8 e-8 e-16 e-16 e-8 e-8 e-8 e-8 d8 d16 d16 d8 d8 d8 d8 d8 d8 d8 d16 d16 d8 d8 c8 c8 c8 c8 c8 c8 c8 c8 c8 c8 c8 c8 <b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8. r16 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8 b-16 b-16 b-8 b-8 b-8. r16 >d8 d16 d16 d8 d8. r16 d8 c8 c16 c16 c8 c8 c8 c8 d8 d8 d8 d16 d16 d8 d8 c8 c8 c8 c16 c16 c8 c8 d8 d8 d8 d8 d8 d8 c8 c16 c16 c8 c8 c8 c8 d8 d16 d16 d8 d8 d8 d8 c8 c16 c16 c8 c8 c8 c8 d8 d8 d8 d8 d8 d8 c8 c8 c8 c8 c8 c8 f8 f8 f8 f16 f16 f8 f8 f8 f16 f16 f8 f8 f8 f8 e-8 e-8 e-8 e-8 e-8 e-8 e-8 e-16 e-16 e-8 e-8 e-8 e-8 d8 d16 d16 d8 d8 d8 d8 d8 d8 d8 d16 d16 d8 d8 c8 c8 c8 c8 c8 c8 c8 c8 c8 c8 c8 c8 <b-8 b-16 b-16 b-8 b-8. r16 b-8 b-8 b-16 b-16 b-16 b-16 b-8 b-8 b-8 b-8 b-8. r16 b-8 b-8 b-8 b-8 b-16 b-16 b-16 b-16 b-8 b-8 b-8 >c8 c16 c16 c8 c8. r16 c8 c8 c16 c16 c8 c8. r16 c8 d8 d16 d16 d8 d8. r16 d8 c8 c16 c16 c8 c8 c8 c8 d8 d8 d8 d16 d16 d8 d8 c8 c8 c8 c16 c16 c8 c8 d8 d16 d16 d8 d8. r16 d8 c8 c16 c16 c8 c8 c8 c8 d8 d8 d8 d16 d16 d8 d8 c8 c8 c8 c16 c16 c8 c8 <b-8 b-16 b-16 b-8 b-8 b-8 b-8 b-8 b-16 b-16 b-16 b-16 b-8 b-8 b-8 >c8 c8 c8 c8. r16 c8 c8 c16 c16 c16 c16 c8 c8 c16 c16 <b-8 b-16 b-16 b-8 b-8. r16 b-8 b-8 b-16 b-16 b-8 b-8. r16 b-8 >c8 c16 c16 c8 c8. r16 c8 c8 c16 c16 c8 c8. r16 c8 <b-8 b-16 b-16 b-8 b-8 b-8 b-8 b-8 b-16 b-16 b-16 b-16 b-8 b-8 b-8 >c8 c8 c8 c8. r16 c8 c8 c16 c16 c16 c16 c8 c8 c16 c16 <b-8 b-8 b-8 b-8. r16 b-8 b-8 b-16 b-16 b-16 b-16 b-8 b-8 b-16 b-16 >c8 c16 c16 c8 c8. r16 c8 c8 c16 c16 c8 c8. r16 c8 <a-8 a-8 a-8 a-8. r16 a-8 a-8 a-16 a-16 a-16 a-16 a-8 a-8 a-8
H @5 v6 o3 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 r16 {<f#>f#>>e}16 >>e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 e16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16 {<<<f#>f#>>e}16 r16`,
  },
  midna: {
    title: "Midna's Lament (Zelda)",
    text: `; Midna's Lament: The Legend of Zelda: Twilight Princess (Wii, 2006)
; 3/4 at 132. The piano cue (the file calls it
; Midna's Desperate Hour), from a piano MIDI
; (vgmusic.com): A is the melody and B the
; accompaniment, both on the piano sample, and C
; is the string line on strings. The file states
; the piece twice; the first statement is kept,
; and it loops.
A t132 @11 v11 o4 r1 r1 r1 a2 >f4 e2 c4 <b2 a8 g8 b2. r2. >>d8 a8 e8 r8 d8 a8 e2. r2. <<a2 >f4 e2 c4 d2 e8 f8 g2. r1 >f8 >c8 <g8 f8 e2. r2. <a2. r2. e-4. b-4. a4. f4. g2. r2 f8 g8 e2. r2. <a2 >f4 e2 c4 <b2 a8 g8 b2. r2. >>d8 a8 e8 r8 d8 a8 e2. r2. <<a2 >f4 e2 c4 d2 e8 f8 g2. r1 >f8 >c8 <g8 f8 e2. r1 r1 r1 r1 r1 r1 r1 <<g8 >d8 <a4 g8 >d8 <a2 r1 r2. a8 >e8 <b4 a8 >e8 <b2 r1 r1 r1 r1 r2
B @11 v8 o3 d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 g8 e8 c8 <a8 f8 e8 d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <e-8 f8 g8 b-8 >d8 f8 <e-8 f8 g8 b-8 >d8 f8 <<a-8 >c8 e-8 g8 a-8 >c8 <<a-8 >c8 e-8 g8 a-8 >c8 <<a8 >c#8 e8 g8 a8 >c#8 <<a8 >c#8 e8 g8 a8 >c#8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <d8 e8 f8 a8 >d8 e8 <<a8 >e8 f8 b8 >c8 e8 <<a8 >e8 f8 b8 >c8 e8 <<g8 >d8 e8 g8 b8 >d8 <<g8 >d8 e8 g8 b8 >d8 <<f8 >c8 d8 f8 a8 >c8 <<f8 >c8 d8 f8 a8 >c8 <<e8 b8 >c8 e8 g8 b8 <e8 b8 >c8 e8 g8 b8 <f8 >c8 d8 f8 a8 >c8 <<f8 >c8 d8 f8 a8 >c8 <<f#8 >c8 e-8 f#8 a8 >c8 <<f#8 >c8 e-8 f#8 a8 >c8 <<g8 >d8 e8 g8 b8 >d8 <<g8 >d8 e8 g8 b8 >d8 <<a-8 >d8 f8 a-8 b8 >d8 <<a-8 >d8 f8 a-8 b8 >d8 <<a8 b8 >c8 e8 g8 b8 <a8 b8 >c8 e8 g8 b8 <a8 b8 >c8 e8 g8 b8 >d8 <b8 g8 e8 c8 <b8
C @8 v8 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. a8 b8 >c1 ^4 e4 d4. <g1 ^8 f1 ^4 >c4 <b4. e1 ^8 r1 r2. g8 >d8 <a1 r1 r2. >c8 g8 d8 c8 <b2. r1 r1 r1`,
  },
  ballad: {
    title: "Ballad of the Goddess (Zelda)",
    text: `; Ballad of the Goddess: The Legend of Zelda: Skyward Sword (Wii, 2011)
; 3/4. The file opens with a harp introduction at
; 90; the song starts where the tempo settles at
; 138 and the ensemble enters. From an orchestral
; MIDI (vgmusic.com). A is the flute, B the trumpet on brass, C the violins on strings, D
; the trombone on brass, E the harp, F the piano.
; G folds the cello, the double bass and the
; timpani into one cello line. H is the drum kit
; and tambourine on noise, every hit one step. The
; oboe, tubular bells and glockenspiel parts (a
; handful of notes each) stay unused.
A t138 @7 v12 o5 r2. d8 r8 d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. r8. <<c4 e4 a1 f4 g2 c1 ^2 f2 a4 g2. >d2. c2. <a2 b4 b4 >c4 <g4 a1 ^1 ^4. r1 r2. >f16 e16 d16 e16 d16 c16 <a2. g4 r8 g8 b8 >e8 d2. e4 c2 d8 c8 d2 g4 e2 r1 r8 f16 e16 d16 e16 d16 c16 <a2. g4 r8 g8 b8 >e8 d2. e4 c2 d8 c8 d2 g4 e2 d8 r8 d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d8 r8 <d8 a8 r8 d8 >d16 r2 r8.
B @16 v9 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 d16 {ef}16 {ga}16 {b->c}16 {d>d}2 ^8. r16 {e>e}16 r16 {f>f}16 r16 {g>g}2 {>c>c}4 {>d>d}2 {g>g}4 {e>e}2 {d>d}2. {g>g}4 {e>e}2 {d>d}8 {c>c}8 {d>d}2 {g>g}4 {e>e}2 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 r8 a8 >d8 e8 a2. ^8 r2 r8 {<d>d}2. {<e>e}16 r16 {<f>f}16 r16 {<g>g}2 {c>c}4 {d>d}2 {<g>g}4 {<e>e}2 {<d>d}2. {<g>g}4 {<e>e}2 {<d>d}8 {<c>c}8 {<d>d}2 {<g>g}4 {<e>e}2 {<d>d}2. {<e>e}16 r16 {<f>f}16 r16 {<g>g}2 {c>c}4 {d>d}2 {<g>g}4 {<e>e}2 {<d>d}2. {<g>g}4 {<e>e}2 {<d>d}8 {<c>c}8 {<d>d}2 {<g>g}4 {<e>e}2 <d1 ^2 {df}1 ^2 {da}1 ^2 {d>d}2. ^8 r2 r8
C @8 v9 o4 r2. d1 ^2 d1 ^2 {da}1 ^2 {da}2. {d>d}8 r2 r8 {d>d}2. {e>e}8 {f>f}8 {g>g}2 {>c>c}4 {>d>d}2 {g>g}4 {e>e}2 {d>d}2. {g>g}4 {e>e}2 {d>d}8 {c>c}8 {d>d}2 {g>g}4 {e>e}2 {d>d}2. {e>e}8 {f>f}8 {g>g}2 {>c>c}4 {>d>d}2 {g>g}4 {e>e}2 {d>d}2. {g>g}4 {e>e}2 {d>d}8 {c>c}8 {d>d}2 {g>g}4 {e>e}4. ^16 e16 {fa}2. {ce}2. {<b->d}2. {<a>c}2. {<a>c}2. {<b>e}2. {ce}1 ^8 {ca}8 >e8 g8 {a>a}2. {a>a}8 {g>g}8 {f>f}2 {f>f}4 {e>e}4. {d>d}8 {g>g}2 {e>e}4 {c>c}2 {d>d}2 {e>e}4 {<b>b}4 {<a>a}1 ^1 ^4. r2 r8 {<d>d}2. {<e>e}8 {<f>f}8 {<g>g}2 {c>c}4 {d>d}2 {<g>g}4 {<e>e}2 {<d>d}2. {<g>g}4 {<e>e}2 {<d>d}8 {<c>c}8 {<d>d}2 {<g>g}4 {<e>e}4 {<e>e}16 {<fg>e}16 {<a>e}16 {<b->c}16 {<d>d}2. {<e>e}8 {<f>f}8 {<g>g}2 {c>c}4 {d>d}2 {<g>g}4 {<e>e}2 {<d>d}2. {<g>g}4 {<e>e}2 {<d>d}8 {<c>c}8 {<d>d}2 {<g>g}4 {<e>e}4. ^16 <e16 d1 ^2 d1 ^2 {da}1 ^2 {da}2. {d>d}8 r2 r8
D @16 v8 o2 r1 r1 r1 r2. d1 ^2 d2. ^8 r2 r8 >>d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 r1 r1 r1 r1 r1 r1 <f2. c2. <b-2. a2. f2. e2. a1 ^2 a2. ^8 r2 r8 >>d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d4 <a8 >d8 f4 e4 <a8 >e8 g4 f4 c8 f8 a4 g8 f8 e2 d1 ^2 <d1 ^2 <d1 ^2 d2. ^8 r2 r8
E @10 v8 o4 r1 r1 r1 r1 r1 r2. d16 {ef}16 {ga}16 {b->c}16 >d8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r4. <f16 {ga}16 {b->c}16 {>de}16 {<fa>>f}4 {<fa}8 {<fa>c}8 {<fa>d}8 {<fa>f}8 {<ce>g}2. {<<b->d}4. {<<b->d>d}8 {<<b->d>f}8 {<<b->d>g}8 {<<a>c>a}2. {<<fa}4. {<<fa>>f}8 {<<fa>>g}8 {<<fa>>a}8 {<<eg>>b}2. {<<a>c>a}1 ^4 r4 {<fa}4. {<fa>c}8 {<fa>d}8 {<fa>f}8 {<ce>g}2. {<<b->d}4. {<<b->d>d}8 {<<b->d>f}8 {<<b->d>g}8 {<<a>c>a}2. {<<fa}4. {<<fa>>f}8 {<<fa>>g}8 {<<fa>>a}8 {<<eg>>b}2. {<<a>c>a}1 ^4 r1 r1 r1 r1 r1 r1 r1 r4. c16 d16 {ef}16 g16 a16 {b->c}16 >d2. r1 r1 r1 r1 r2. r8 <c16 d16 {ef}16 g16 a16 {b->c}16 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 >d8 <f8 d8 c8 d16 {ef}16 {ga}16 {b->c}16 >d8 r2 r8
F @11 v8 o3 r2. {df>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>f>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>df>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>f>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>>>d}8 {<d>>d}4 {<d>>a}8 {<d>>d}8 {<d>>f}8 {<d>>>d}8 {<d>>d}4 {<d>>a}8 {<d>>d}8 {<d>>f}8 {<d>>>d}8 {<d>>d}4 {<d>>a}8 {<d>>d}8 {<d>>f}8 {<d>d>d>d}8 r2 r8 {<d>d>d>d}8 {<d>>d>d}4 {<d>>d>d}4 {<d>>d>d}8 {<c>c>c>c}8 {<c>>c>c}4 {<c>>c>c}4 {<c>>c>c}8 {<f>f>c>c}8 {<f>>c>c}4 {<f>>c>c}4 {<f>>c>c}8 {<g>gb>b}8 {<g>b>b}4 {<g>b>b}4 {<g>b>b}8 {<<b->b->>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>e>e}8 {<c>>e>e}4 {<c>>e>e}4 {<c>>e>e}8 {<<b->b->>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>e>e}8 {<c>>e>e}4 {<c>>c>c}8 {<c>>e>e}8 {<c>>g>g}8 {<d>d>f>f}8 {<d>>f>f}4 {<d>>f>f}4 {<d>>f>f}8 {<c>c>e>e}8 {<c>>f>f}8 {<c>>g>g}8 {<c>>g>g}4 {<c>>g>g}8 {<f>f>>c>c}8 {<f>>>c>c}8 {<f>>>d>d}8 {<f>>>d>d}4 {<f>>>d>d}8 {<g>g>g>g}8 {<g>>g>g}8 {<g>>e>e}8 {<g>>e>e}4 {<g>>e>e}8 {<<b->b->>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>g>g}8 {<c>>g>g}8 {<c>>e>e}8 {<c>>e>e}4 {<c>>e>e}8 {<<b->b->>d>d}8 {<<b->>>c>c}8 {<<b->>>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>g>g}8 {<c>>g>g}8 {<c>>e>e}8 {<c>>e>e}4 {<c>>e>e}8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 {<d>d>d>d}8 {<d>>d>d}4 {<d>>d>d}4 {<d>>d>d}8 {<c>c>e>e}8 {<c>>f>f}8 {<c>>g>g}8 {<c>>g>g}4 {<c>>g>g}8 {<f>f>>c>c}8 {<f>>>c>c}8 {<f>>>d>d}8 {<f>>>d>d}4 {<f>>>d>d}8 {<g>g>g>g}8 {<g>>g>g}8 {<g>>e>e}8 {<g>>e>e}4 {<g>>e>e}8 {<<b->b->>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>g>g}8 {<c>>g>g}8 {<c>>e>e}8 {<c>>e>e}4 {<c>>e>e}8 {<<b->b->>d>d}8 {<<b->>>c>c}8 {<<b->>>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>g>g}8 {<c>>g>g}8 {<c>>e>e}8 {<c>>e>e}4 {<c>>e>e}8 {<d>d>d>d}8 {<d>>d>d}4 {<d>>d>d}4 {<d>>d>d}8 {<c>c>e>e}8 {<c>>f>f}8 {<c>>g>g}8 {<c>>g>g}4 {<c>>g>g}8 {<f>f>>c>c}8 {<f>>>c>c}8 {<f>>>d>d}8 {<f>>>d>d}4 {<f>>>d>d}8 {<g>g>g>g}8 {<g>>g>g}8 {<g>>e>e}8 {<g>>e>e}4 {<g>>e>e}8 {<<b->b->>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>g>g}8 {<c>>g>g}8 {<c>>e>e}8 {<c>>e>e}4 {<c>>e>e}8 {<<b->b->>d>d}8 {<<b->>>c>c}8 {<<b->>>d>d}8 {<<b->>>d>d}4 {<<b->>>d>d}8 {<c>c>g>g}8 {<c>>g>g}8 {<c>>e>e}8 {<c>>e>e}4 {<c>>e>e}8 {df>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>f>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>df>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>f>d}8 {<d>f>d}4 {<d>f>d}4 {<d>f>d}8 {<d>>>d}8 {<d>>d}4 {<d>>a}8 {<d>>d}8 {<d>>f}8 {<d>>>d}8 {<d>>d}4 {<d>>a}8 {<d>>d}8 {<d>>f}8 {<d>>>d}8 {<d>>d}4 {<d>>a}8 {<d>>d}8 {<d>>f}8 {<d>d>d>d}8 r2 r8
G @9 v10 o3 r2 r8. d16 d1 ^2 d1 ^2 {<d>df}2. {<d>df}2. {<d>df}2. {<d>df}8 r2 r8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<f>f>a}8 {<<f>f>a}4 {<<f>f>a}4 {<<f>f>a}8 {<<g>g>b}8 {<<g>g>b}4 {<<g>g>b}4 {<<g>g>b}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<f>f>a}8 {<<f>f>a}4 {<<f>f>a}4 {<<f>f>a}8 {<<g>g>b}8 {<<g>g>b}4 {<<g>g>b}4 {<<g>g>b}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}16 {<c>fg}16 {<f>f}2. {<c>c}2. {<<b->b-}2. {<<a>a}2 {<<a>g}4 {<<f>f}2. {<<e>g}2. {<<a>>e}1 ^2 {<f>f}2. {<c>c}2. {<<b->b-}2. {<<a>a}2 {<<a>g}4 {<<f>f}2. {<<e>g}2. {<<a>>d}1 ^2 {<<a>>c#}2. ^8 r2 r8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<f>f>a}8 {<<f>f>a}4 {<<f>f>a}4 {<<f>f>a}8 {<<g>g>b}8 {<<g>g>b}4 {<<g>g>b}4 {<<g>g>b}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<f>f>a}8 {<<f>f>a}4 {<<f>f>a}4 {<<f>f>a}8 {<<g>g>b}8 {<<g>g>b}4 {<<g>g>b}4 {<<g>g>b}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<<b->b->b-}8 {<<b->b->b-}4 {<<b->b->b-}4 {<<b->b->b-}8 {<c>cg}8 {<c>cg}4 {<c>cg}4 {<c>cg}8 {<d>d}8 {<d>d}4 {<d>d}4 {<d>d}8 {<d>d}8 {<d>d}4 {<d>d}4 {<d>d}8 {<d>d}8 {<d>d}4 {<d>d}4 {<d>d}8 {<d>d}8 {<d>d}4 {<d>d}4 {<d>d}8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<d>df}8 {<d>df}4 {<d>df}4 {<d>df}8 {<d>df}8 r2 r8
H @5 v6 o2 r1 r1 r1 r2. d16 r4 r16 d16 r4 r16 d16 r4 r16 d16 r4 r16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 r4 r16 d16 d16 d16 d16 d16 d16 {d>a}16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 {d>a}16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r4 r16 >a16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r16 <d16 d16 d16 d16 d16 d16 {d>f#a}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. f#16 r16 {<d>f#a}16 r16 f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. {<d>f#}16 <d16 {d>f#}16 r16 >f#16 r8. {<d>f#}16 r8. f#16 r16 {<d>f#}16 r4 r16 <d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 r4 r16 d16 r8. d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 d16 r2 r8.`,
  },
  kass: {
    title: "Kass's Theme (Zelda)",
    text: `; Kass's Theme: The Legend of Zelda: Breath of the Wild (Switch, 2017)
; 3/4 at 170. The wandering minstrel's accordion
; tune, from a full piano transcription (vgmusic.com), split at middle C: both hands on the piano
; sample, the right hand on A and the left on B.
; The whole statement is kept, and it loops.
A t170 @11 v10 o4 r1 r8 e8. f16 e16 e-16 e8 >c8 <b4 {dfb}4 {dfb}4 r8 e8 {de}16 {df}16 {de}16 {de-}16 {de}8 {db}8 a4 {cea}4 {cea}4 r8 a8 {c#ega}16 {c#egb}16 {c#ega}16 {c#ega-}16 {c#ega}8 {c#eg>eg}8 {>df}4 {df}8 {df>df}8 {df>df}4 {>df}4 {df>eg}4 {df>df}4 {>df}4 {ce>ce}4 {ce>ce}4 r4 {ce}8 {ce>c}8 {ce>d}8 {ce>e}8 {fb->e}4 {dfb->e}8 {dfb->d}8 {dfb->d}4 {fb->d}4 {df}8 {df>d}8 {df>e}8 {df>d}8 {ea>d}4 {cea>d}8 {cea>c}8 {cea>c}4 {ea>c}4 {ce}4 {cea}8 {ceb}8 {e-a>c}4 {ce-a>c}8 {ce->d}8 {ce->c}4 {ea-b}4 {e>e}4 >c4 <a2. r2 a16 b16 >c#16 d16 e4 {<c#e>e}8 {<c#ea}8 {<c#ea}4 <a4 {c#ea>c#}4 {c#e>c#e}4 {>dg}4 {df>df}4. {df>c#e}8 {>df}2. {gb>d}4 {dgb>d}8 {dg}8 g2 {dfgb}4 {dfb>d}4 {>df}4 {ceg>ce}4. {cegb>e-}8 {>ce}2. {fa}4 {cfa}8 {cfb}8 {cf>c}4 {eg}2 {>ce}4 {a-b>f}4. >e8 <b4 >c4 {<ce>c}8 {<ce>d}8 e4 <a4 {cfa}4 {cf>a}4 >a4 {<ce->a}8 {<ce->a-}8 {<ce->a}4 {<b>ea-}4 {<db>ea-}8 {<d>b}8 {<db>ea-}4 {<a-b>e}2. {<c#ea}4. {<c#e}8 {<c#e}4 r4 {<c#a}8 {<c#b}8 {<c#>c#}8 {<c#>d}8 e4 {<c#ea>c#e}2 {<a>c#e}4 {<c#e}8 {<c#e>e}8 {<c#e>f}8 {<c#e>g}8 {<a>fa}4 {<cfa>fa}2 a4 {<d>a}4 {<d>g}16 {<d>a}16 {<d>g}16 {<d>f}16 g4 {<d>g}4 {<d>f}8 {<d>g}16 {<d>fg}16 e4 {<c#eg>c#e}2 {<fa>d}4. e8 f4 {<a-b>f}4 {<a->e}4 {<a->d}4 {<ea>c}4 {<cea>c}4 d4 e4 {ea}4 {e>c}4 b4 {<ce->b}4 {<ce->a}4 {<b>ea-}4 {<db>ea-}8 {<d>f#}8 {<d>a-}4 a4 {<cea>cea}2 a4 {<a>df#a}2 a4 {<a>cea}2 {<ceb>c}2
B @11 v8 o2 r1 r2. b4 >b4 b4 e4 {a-b}4 {a-b}4 <a4 >a4 a4 <a4 r2 >d4 a4 a4 g4 b4 b4 c4 g4 g4 c4 g4 g4 <b-4 >b-4 b-4 <b-4 >b-4 b-4 <a4 >a4 a4 <g4 >a4 a4 f4 a4 a4 {eb}4 r2 <a4 >e4 c4 <a4 r2 a4 >a2 <a4 >a2 d4 a2 d2 c4 <b4 {>gb}4 b4 g4 >b2 c4 r2 c4 d4 e4 f4 a2 {eb}2. <a-2. a4 >a4 <g4 f4 >a2 <f4 >a2 <e4 {>a-b}2 e4 f#4 a-4 a4 {>ea}2 a4 {>ea}2 g4 r2 g4 >a2 <f4 >a2 <g4 {>gb}2 e4 {>gb-}2 a4 >a2 <b2. a-2. a4 >a4 <a-4 g2 f#4 f4 >a2 <e4 {>a-b}2 a4 r2 a2. a2 >e4 <a2`,
  },
  twinleaf: {
    title: "Twinleaf Town (Pokémon)",
    text: `; Twinleaf Town: Pokémon Diamond and Pearl (DS, 2006)
; F major, 4/4 at 80. The starting town's theme, from the
; NinSheetMusic piano arrangement (ninsheetmusic.org),
; split at middle C. The arrangement is written for
; piano, and both hands now play on the new piano
; sample; the last pass coloured the right hand as
; flute and the left as harp. The arrangement plays its
; form twice; one pass is kept, and it loops. The file
; is a human-playback export, so note starts were snapped
; to the step grid.
A @11 t80 v9 o4 {cg}4 o5 c4 o4 {cb}8 o5 c4 d8 o4 {c#>e}4 a-8 a8 c#8 b-4. {da}4 o5 d4 o4 {c#>c#}8 o5 d4 e8 o4 {c>f}4 f8 g4 a-4. {c>d}4 o5 c4 o4 {cg}8 o5 c4. o4 {cb}4 a4 {e>d}4 {c>e-}8 o5 e8 o4 d8 r8 o5 f4 o4 {da}4 o5 c4 o4 {db}8 c8 o5 c8 o4 d8 a4 {da-}4 g8 o5 c8 o4 b8 o5 c4 d8 e8 o4 g8 a4 o5 {cd}8 c2^8 o4 g8 o5 c8 o4 b8 o5 c4 o4 {c>d}8 o5 e8 g8 o6 c8 o4 c8 {g>>cd}8 o6 c4 o4 {f>f}8 {e>e}8 {d>d}8 o5 c4 o4 g8 o5 c8 o4 c8 o5 d4 c4. o4 g8 o5 d8 o4 c8 o5 c4 o4 g8 {ea}4 {c>c}4 o5 a4 f4 o4 b4 o5 d4 b4 a16 o4 c16 r16 d16 g16 e16 c16 r16 {e>c}16 c16 r8 {db}16 c16 o5 c8 o4 c16 r16 o5 a8 o4 {g>g}16 e16 r8 {e>e}16 c16 r8 {db-}4 a-4 a16 f16 c16 r16 {f>d}16 d16 r8 {c#>c#}8 o5 d4 o6 c16 o4 c16 o5 {da-}16 c16 o4 a-16 f16 {d>f}16 c16 r8 o5 c4 d4 e16 o4 c16 r16 e16 {g>f}8 o5 e8 c8 o4 g16 c16 d4 o5 d4 o4 {c>e-}8 o5 d8 c8 o4 a-4. o5 c1^2 o4 c8 c8 d8 d8 o5 f2 o4 {ceg}16 o5 c16 o4 c8 d8 f8
B r8 @11 v8 o3 e8 g8 e8 r8 e8 g8 e8 r8 e8 a8 c#8 r8 e8 a8 c#8 r8 f8 a8 f8 r8 f8 a8 f8 r8 f8 a8 f8 b8 f8 a-8 f8 r8 e8 g8 e8 r8 e8 a-8 e8 r8 e8 a8 e8 r8 a-8 r8 a-8 r8 f8 a8 f8 r8 f#8 a8 f#8 r4 g8 r8 g8 b8 r8 g8 o2 g8 o3 c8 o2 b8 o3 c4 g4. o2 f#8 o3 c8 o2 b8 o3 c4 a4. o2 g8 o3 c8 o2 b8 o3 c4 r4. g8 r4 b-4 r2 c8 f8 g8 r8 g8 f8 c4 c8 d8 g8 r8 g8 d8 c8 a4 r16 a16 r16 f16 c4 o2 a16 f16 r16 c16 o1 g16 o2 d16 r16 c16 o1 g16 o2 c16 d16 f16 g16 o3 c16 d16 f16 g16 r4. g16 r8 g16 e16 r8 g16 c16 r16 g16 e16 c16 r8 b-16 g16 r8 g16 e16 r16 b-16 g16 c16 b-16 a-16 e16 c8 r8 a16 r8 a16 f16 r16 a16 f16 d16 a16 f16 d16 r4. r16 a-16 f16 c4 f4 g16 r4. r16 e16 g16 r4. c16 f16 r16 a-16 r4 o2 a-16 o3 c16 r16 f16 a-4 o2 c8 c8 f8 f8 a-8 a-8 o3 c8 c8 f8 f8 g8 g8 r1 g8`,
  },
  route201: {
    title: "Route 201 (Pokémon)",
    text: `; Route 201: Pokémon Diamond and Pearl (DS, 2006)
; 4/4 at 120, the tempo the arrangement is marked
; (Bouncy 120). From the NinSheetMusic piano arrangement
; (ninsheetmusic.org), split at middle C: right hand on
; the flute sample, left hand on harp. The arrangement
; states its 14-bar form twice, then tags an ending; one
; statement is kept, and it loops. Note starts were
; snapped to the step grid (human-playback export).
A r4 @7 t120 v9 o4 {ce}16 r4. r16 {cf}16 r4. r16 {dg}16 r4. r16 {cf}16 r8 o5 e16 {efg}8 {df}8 o4 {ce>ce}8 o5 {df}8 {ce}8 o4 {g>c}8 {ceg}8 r8 {fa}8 {eg}8 {cfa}8 {db}8 {e>c}8 o5 {cg}8 o4 {ce}16 r8 o5 f16 {fga}8 {eg}8 o4 {cf>fa}8 o5 {db}8 {e>c}8 {cg}8 o4 {ceg}8 e8 {d>f}8 {e>e}8 {f>d}8 {f#>c}8 {g>a}8 b8 {a>dg}16 o5 f16 o4 {g>e}16 o5 d16 o4 {fa>c}8 c16 r16 {fa>c}8 c16 r16 {eg>c}8 c16 r16 {eg>c}8 c16 r16 {gb>g}8 o5 f8 o4 {g>e}8 o5 d8 o4 {ce>e}8 o5 c8 o4 {eg}8 {c>d}8 {fa>c}8 c16 r16 {fa>c}8 c16 r16 {eg>c}8 c16 r16 {eg>c}8 c16 r16 {cg}8 o5 d8 o4 {g>e}8 o5 d8 o4 {cg}8 {c>c}16 g16 {e>c}16 o5 d16 o4 {c>e}16 o5 f16 o4 {c>g}16 f16 r16 c16 o5 c8 o4 {e>>c}8 d16 g16 r16 d16 {b>b}8 g8 {e>a}16 g16 o5 g16 o4 e16 o5 {ce}8 d8 o4 {c>e}16 e16 o5 c16 o4 c16 g8 {c>a}8 {f>g}16 c16 r16 f16 o5 c8 o4 {e>>c}8 a16 c16 r16 f16 {a>b}8 f8 {c>a}16 f16 o5 g8 {ce}16 o4 f16 o5 c16 o4 a-16 d8 {cg}8 {g>d}8 {b>c}8
B @10 v8 o3 c16 r16 c16 r8. g16 r16 c16 r16 c16 r8. a16 r16 c16 r16 c16 r8. b16 r16 c16 r16 c16 r8. a16 r16 c16 r16 c16 r8. g16 r16 e16 r16 e16 r8. g16 r16 f16 r16 f16 r8. a16 r16 c16 r16 c16 r8. g16 r16 f16 r16 f16 r8. a16 r16 c16 r16 c16 r8. g16 r16 f16 r16 f16 r4 r16 g16 r16 g16 r4 r16 f8 r8 f8 r8 c8 r8 c8 r8 g8 g8 a8 {gb}8 c8 g8 r8 c8 f8 r8 f8 r8 c8 r8 c8 r8 g8 g8 a8 {gb}8 c8 g8 r8 c8 f4. f8 g4. g8 e4. {eg}8 c4. e8 f4. f8 c4. c8 f8. c16 r8 f8 g16 r16 g16 r16 a16 r16 b16`,
  },
  jubilife: {
    title: "Jubilife City (Pokémon)",
    text: `; Jubilife City: Pokémon Diamond and Pearl (DS, 2006)
; 12/8. The big city's theme, from the NinSheetMusic
; piano arrangement (ninsheetmusic.org). The file marks
; 207 per quarter note, which is 69 per dotted-quarter
; beat; the song is written at t207 with the eighth note
; as the two-step unit, so one beat is a dotted quarter.
; Split at middle C: the right hand on the new piano
; sample (the last pass used flute; the part is the
; arrangement's chordal piano writing, and in the game
; the harmony rides on piano); the left hand's lowest
; note of each chord on cello, the rest of the chord on
; strings. The arrangement plays its form twice; one
; pass is kept. Starts snapped to the grid.
A @11 t207 v9 o4 {df#a}4. o5 a8 r8 o4 {df#a}8 o5 d8 r2 r8 g8 r4 f#8 r4 d8 o4 a8 r8 o5 e8 r4 o4 {c#e}4. o5 a8 r8 o4 {c#e}8 o5 d8 r2 r8 e8 r4 d8 r4 o4 a8 f#8 r8 b8 r4 a4 o5 d8 r4 d8 e4 d4 o4 a4 {df#b-}4 {df#b}8 r4 o5 d8 o4 {eg>e}8 b-8 {eg}8 o5 g8 r4 o4 {f#a>f#}4 {f#a>d}8 r4. g8 f#8 r8 o5 d8 r8 b8 o4 {a>df#a}4 {df#a}8 o5 g8 r4 o4 {gb>df#}4 {gb>d}8 o5 e8 d8 o4 {gb>de}8 {a>c#f#}4 {c#e}8 o5 d8 r4 g8 f#8 r8 d8 r8 o4 a8 o5 d8 r4 o4 a8 r4 o5 d8 r4 e8 f#8 g8 a4 d4 o4 {da}4 o5 a4 d4 o4 a4 o5 d8 r8 o4 d8 {df#a}4. o5 e8 r8 e8 o4 {f#a>f#}8 o5 e8 d8 o4 {f#>c#}4. {e>e}4 a8 {f#b}4. o5 d4 o4 a8 {a>c#}4. {c#eg>g}4 o5 c#8 o4 {a->d}4. {dfa->f}4 o5 b-8 o4 {ce-}4. o5 f4 o4 {ce-}8 o5 e-4. f8 e-8 a-8 b-4 b-8 o4 e-8 o5 a-4 o4 {ce-a-}4 o5 e-8 o4 {cb}8 o5 c8 o4 {e->c#}8 r4. o5 f4 o4 {ce-}8 o5 e-4. f8 e-8 a-8 b-4 b-8 o4 {ce-}8 o5 a-4 r4 e-8 o4 {e->c}8 o5 c#8 d8 e-4 e-4. o4 a-8 a-2 o5 c8 c#8 f4 e-4. o4 a-8 a-4 o5 c4 c#4 e-2 c8 e-8 a-4. o4 c4 c8 o5 b-4 o4 {ce-}4 o5 c8 o4 {ce->e-}8 o5 b-4. a-4. g4 a-4. a-4. g4 a-8 b-8 o6 c4. o5 g4 a-4 g4 a-8 b-4 g2^8 c8 c2. d8 r8 e8 o4 {df#a}4 o5 f#8 r4 g8 o4 {ceg}4.
B r1 r1 r1 @8 v8 o3 a4. r4 a8 r1 r1 r4 o2 {b>d}4 {b>d}8 r4. o3 {df#}4 {df#}8 r1 r1 r1 r1 r1 r1 r4. {df#b}4. r4. {df#b-}4. r4. {df#}4 r4 b4 r4 {df#}4 r2 {gb}8 r1 r2 a4. r4. {f#b}4. r1 r2 a-4. r4 a-8 r1 r8 a-4. r4. a-4 b-8 r2 r8 a-8 r1 r2 o2 {b->c#}4. o3 b-4 {gb-}8 o2 {b->c#}4. {a->c}4. {a->c}4. r4. {a->c}4 o3 c4. c2.^8 r4. {e-g}4 {e-g}8 r4. f#4 f#8 r2. o2 {a->c}4 {a->c}8 r4. {a->c}1^2 {e-gb-}4 {gb-}2 {a->c}2. o3 {gb}1^2
C @9 v10 o2 g4. r4 g8 r1 r8 g4. r4 g8 g8 r4 f#4. r4 f#8 r1 r8 f#4. r4 f#8 f#8 r4 e4 e8 r4. f#4 f#8 r4. b4 b8 r4. b-4 b-8 r4. g4. g8 d8 r8 g8 r8 g8 r2. g8 d8 r8 g8 r8 g8 r4. f#4 o3 a8 o2 f#8 c#8 r8 f#8 r8 f#8 r4. b8 r8 b8 r4. b-8 r8 b-8 r4. g4 g4 d4 g4 g4 b4 g4 g8 r4 g8 a4 a8 r4 a8 d4. o3 f#4. o2 d4. o3 d4. o2 a4. r4. b-4. r4. c#4. r4 c#8 r1 r8 o3 f4. r4. f4 a-8 o2 c#4. r4 c#8 r2. f4 f8 o3 a-4. o2 e-4 e-8 o3 g4 e-8 o2 c#4. c#4. f4. a-4. c#4 a-8 f4 a-8 a-4. f4. c4 c8 o3 c4 c8 o2 e-4 e-8 o3 e-4 e-8 o2 f4 o3 a-4. a-8 o2 e-4 e-8 r4. c#1^2 c4 e-2 f2. o3 c1^2 o2 b4. r4 b8 a4.`,
  },
  cynthia: {
    title: "Battle! (Champion Cynthia)",
    text: `; Battle! (Champion Cynthia): Pokémon Diamond and Pearl (DS, 2006)
; The champion battle theme, from a note-for-note rip of
; the game's own sequence data (vgmusic.com). The rip's
; first bar is silent setup; the music starts at its
; second bar. Its intro carries a tempo curve, 171 easing
; to 185; the song is written at the main tempo, 185.
; After a 7-bar intro the body loops, marked by the L.
; A: the two synth leads. The rip's GM map calls them
; square leads, but the DS plays a sampled synth, and a
; raw pulse 25% at full bandwidth was harsh enough that
; Ben flagged the opening by ear; A now plays on the
; synth lead voice (@12), a shaped and filtered square.
; B: the string tracks, as chords. C: the triangle bass; its
; lowest notes sit below this format's lowest octave and
; are written an octave up. D: the drum track, on noise,
; pitches kept as written, every hit one step long.
; E: the pulsing figure the theme opens with, on the
; new piano. The rip's GM map calls its track an
; orchestral harp, and the last pass played it on the
; harp sample; in the game that figure is the piano,
; so the whole track moves to piano here. F: the horn,
; orchestra hit and synth brass tracks, on strings.
; G: the agogo and guitar tracks, on the soft square
; (@13), shaped and filtered for the same reason. H: the
; rip's own piano track (marked bright acoustic piano
; in the rip), two fast runs late in the body, dropped
; by the last pass and restored on piano. Two tracks
; stay unused: one duplicates the bass, and one is a
; high piccolo line with no voice near it in the table.
; Note lengths were rounded to
; the step grid: the rip's notes are legato and overlap,
; and a channel here cannot ring past its next note.
A @12 t185 v13 o5 a-1^1 r1 r1 r1 r1 r1 L r1 r1 r2. o4 a-16 a16 o5 d16 e-16 a-2. f#8 a-8 a8 a-8 f#8 a8 a-4 g8 f8 f#2. f8 f#8 g8 f#8 f8 g8 f#4 e8 e-8 e2^8 o4 b8 o5 e8 a-8 a8 a-8 a8 b-8 b2 f#2^8 c#8 f#8 b-8 b8 b-8 b8 o6 c8 c#2 o5 a-2. f#8 a-8 a8 a-8 f#8 a8 a-4 g8 f8 f#2. f8 f#8 g8 f#8 f8 g8 f#4 e8 e-8 o4 {b>e}8 a-8 b4. {b>e}8 {b>e}8 {a->a-}8 o5 {ea}8 o4 {b>a-}8 o5 {ea}8 {gb-}8 {a-b}8 e8 c#8 o4 b8 o5 {c#f#}8 o4 b-8 o5 c#4. {c#f#}8 {c#f#}8 o4 {b->b-}8 o5 {f#b}8 {c#b-}8 {f#b}8 {a->c}8 {b->c#}8 f#8 e-8 c#8 {e-a-}8 c8 e-4. {e->c}8 a-8 o6 {ce-}8 {cc#}8 o5 {a->c}8 o6 {c#e-}8 {cd}8 e-8 a-8 e-8 c#8 o5 {e->c}8 c8 e-4. {e->c}8 a-8 o6 {ce-}8 {cc#}8 o5 {a->c}8 {e->c#}8 {f>d}8 {a->e-}8 g8 f8 e-8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 o4 b4. o5 f#4. e8 e-8 f#4 e8 e-8 o4 b4 a4 b4. o5 f#4. e8 e-8 f#4 e8 e-8 o4 b4 a4 o5 c4. g4. f8 e8 g4 f8 e8 c4 o4 g4 o5 c4. g4. f8 e8 g4 f8 e8 c4 o4 g4 r1 r1 r1 r1 r1 r1 r1 r1 o5 f#8 f1^1^1^2.^8
B @8 v9 o4 {a-a}1^1 r1 r1 r1 r1 r1 r1 r1 r2. o3 {e-a-}16 {ea}16 {a>d}16 {b->e-}16 o4 {e-a-}2. {c#f#}8 {e-a-}8 {ea}8 {e-a-}8 {c#f#}8 {ea}8 {e-a-}4 {dg}8 {cf}8 {c#f#}2. {cf}8 {c#f#}8 {dg}8 {c#f#}8 {cf}8 {dg}8 {c#f#}4 o3 {b>e}8 {b->e-}8 {b>e}2^8 {ea-b}8 {b>e}8 o4 {ea-}8 {f#a}16 o3 f16 {f#>ea-}16 g16 {a->f#a}16 a16 {b->gb-}16 b16 o4 {ca-b}16 o3 b16 b-16 a16 a-16 g16 f#16 f16 {f#>c#f#}2^8 {c#b->c#}8 o4 {c#f#}8 {f#b-}8 o3 {f#>a-b}16 g16 {a->f#b-}16 a16 {b->a-b}16 b16 o4 {ca>c}16 c#16 {db->c#}16 c#16 c16 o3 b16 b-16 a16 a-16 g16 o4 {e-a-}2. {c#f#}8 {e-a-}8 {ea}8 {e-a-}8 {c#f#}8 {ea}8 {e-a-}4 {dg}8 {cf}8 {c#f#}2. {cf}8 {c#f#}8 {dg}8 {c#f#}8 {cf}8 {dg}8 {c#f#}4 o3 {b>e}8 {b->e-}8 {b>e}2^8 {ea-b}8 {b>e}8 o4 {ea-}8 {f#a}16 o3 f16 {f#>ea-}16 g16 {a->f#a}16 a16 {b->gb-}16 b16 o4 {ca-b}16 o3 b16 b-16 a16 a-16 g16 f#16 f16 {f#>c#f#}2^8 {c#b->c#}8 o4 {c#f#}8 {f#b-}8 o3 {f#>a-b}16 g16 {a->f#b-}16 a16 {b->a-b}16 b16 o4 {ca>c}16 c#16 {db->c#}16 c#16 c16 o3 b16 b-16 a16 a-16 g16 {a->e-a-}2^8 {e->ce-}8 o4 a-16 e-16 {a->c}8 o3 {a->b->c#}16 a16 {b->a->c}16 b16 o4 {cb->c#}16 c#16 {db>d}16 e-16 {e>ce-}16 e-16 d16 c#16 c16 o3 b16 b-16 a16 {a->a->c}2^8 {e->ce-}8 o4 {e-a-}8 {a->c}8 o3 {a->b->c#}16 a16 {b->a->c}16 b16 o4 {cb->c#}16 c#16 {db>d}16 e-16 {e>ce-}16 e-16 d16 c#16 c16 o3 b16 b-16 a16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 o4 {b>cf#b}1^1 {b>f#b}16 r4 r16 {b>f#b}16 r4 r16 {b>f#b}16 r4 r16 {b>f#b}16 r4 r16 o5 {da>d}4 {cg>c}4 o4 {b>f#b}8 r2. r8 o1 {b>b}1 o4 b16 f#16 o3 a16 o4 b16 o5 b-16 f16 g16 o4 b16 o6 c#16 o5 e-16 g16 o4 g16 o5 c16 c#16 a16 o4 a16 o5 d16 g16 e16 f16 o6 e16 o5 f#16 o6 c16 o5 c16 a-16 o4 b16 o5 f#16 o4 a-16 d16 a-16 o5 d16 g16 {e-f#}8 {df}1^1^1^2.^8
C @4 v12 o1 e-4. r8 e-4. r8 e-4. r8 o2 e-8 e8 e-8 a8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 b8 o2 e8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 e-8 o2 f8 o1 f8 o2 c#8 o1 f8 o2 c#8 o1 {f>e-}8 o2 f8 o1 c#8 o2 f8 o1 c#8 o2 f8 o1 c#8 o2 f8 o1 c#8 o2 f8 o1 f8 o2 a-8 o1 f8 o2 a-8 o1 f8 o2 a-8 o1 f8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 c#8 o2 f#8 o1 c#8 o2 f#8 o1 e-8 o2 f8 o1 f8 o2 c#8 o1 f8 o2 c#8 o1 {f>e-}8 o2 f8 o1 c#8 o2 f8 o1 c#8 o2 f8 o1 c#8 o2 f8 o1 c#8 o2 f8 o1 f8 o2 a-8 o1 f8 o2 a-8 o1 {f>>c#}8 o2 a-8 o1 {fb}8 o2 c8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 c8 o1 b-8 o2 c8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 d8 f8 d8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 d8 o1 b-8 o2 c#8 o1 b8 o2 f#8 f8 c#8 f#8 e8 a8 d8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 c8 o1 b-8 o2 c8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 d8 f8 d8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 d8 o1 b-8 o2 c#8 o1 b8 o2 f#8 f8 c#8 f#8 e8 a8 d8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 c8 o1 b-8 o2 c8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 d8 f8 d8 o1 b8 o2 f#8 f8 d8 o1 b8 o2 d8 o1 b-8 o2 c#8 o1 b8 o2 f#8 f8 c#8 f#8 e8 a8 d8 c8 g8 f#8 e-8 c8 c#8 o1 b8 o2 c#8 c8 g8 f#8 e-8 c8 e-8 f#8 e-8 c8 g8 f#8 e-8 c8 e-8 o1 b8 o2 d8 c8 g8 f#8 d8 g8 f8 b-8 e-8 c8 g8 f#8 e-8 c8 c#8 o1 b8 o2 c#8 c8 g8 f#8 e-8 c8 e-8 f#8 e-8 c8 g8 f#8 e-8 c8 e-8 o1 b8 o2 d8 c8 g8 f#8 d8 g8 f8 b-8 e-8 c8 g8 f#8 e-8 c8 c#8 o1 b8 o2 c#8 c8 g8 f#8 e-8 c8 e-8 f#8 e-8 c8 g8 f#8 e-8 c8 e-8 o1 b8 o2 d8 c8 g8 f#8 d8 g8 f8 b-8 e-8 c8 g8 f#8 e-8 c8 c#8 o1 b8 o2 c#8 c8 g8 f#8 e-8 c8 e-8 f#8 e-8 c8 g8 f#8 e-8 c8 e-8 o1 b8 o2 d8 c8 g8 f#8 d8 g8 f8 b-8 e-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8 o1 e-8 o2 a-8
D @5 v6 o2 c16 r4. r16 c16 r4. r16 c16 r4. r16 c16 r8. c16 r8. c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {cb-}16 c16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {c>c#}16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 c16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 d16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 r16 {db-}16 r16 c16 c16 c16 c16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 {c>a}16 r16 b-16 r16 c16 r16 {b->c#}16 r16 c16 r16 b-16 r16 {c>a}16 r16 b-16 r16 c16 r16 {b->c#}16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 {c>a}16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 c16 r16 b-16 r16 {c>c#}16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 c16 c16 c16 {cd}16 r16 {db-}16 d16 {cd}16 r16 {db-}16 r16 {cd}16 d16 {db-}16 r16 {cd}16 r16 {db-}16 d16
E r1 r2. r8 @11 v8 o2 a-16 a-16 o3 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r4 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r4 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r4 e-8 r8 c#8 r4 c#8 r4 c#8 r4 c#8 r4 c#8 r8 c#8 r8 o2 b8 r4 b8 r4 b8 r4 b8 r4 b8 r8 b8 r8 o3 c#8 r4 c#8 r4 c#8 r4 c#8 r4 c#8 r8 c#8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r4 e-8 r8 c#8 r4 c#8 r4 c#8 r4 c#8 r4 c#8 r8 c#8 r8 o2 b8 r4 b8 r4 b8 r4 b8 r4 b8 r8 b8 r8 o3 c#8 r4 c#8 r4 c#8 r4 c#8 r4 c#8 r8 c#8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r4 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r4 e-8 r8 e-8 r4 e-8 r4 e-8 r4 e-8 r4 e-8 r8 e-8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r8 e-8. r8. e-8. r8. e-8. r8. e-8. r16 e-8. r8. e-8. r16 e-8. r8. e-8. r8. e-8. r8. e-8. r8. e-8. r16 e-8. r16 e-8. r8. e-8. r8. e-8. r8. e-8. r16 e-8. r8. e-8. r16 e-8. r8. e-8. r8. e-8. r8. e-8. r8. e-8. r16 e-8. r16 e-8. r8. e-8. r8. e-8. r8. e-8. r16 e-8. r8. e-8. r16 d8. r8. d8. r8. d8. r8. c#8. r8. c#8. r16 c#8. r16 e-8 r4 e-8 r4 e-8
F @8 v10 o5 c#1^1 o3 {a->a->a-}4. r1 r1 r1 r2 r8 {a->a->a-}4. r1 r1 r1 r1 r1 r1 r1 r1 r4 b8 o4 e8 a-8 a8 a-8 a8 b-8 b2 f#2^8 c#8 f#8 b-8 b8 b-8 b8 o5 c8 c#2 r1 r1 r1 r1 r2 r8 o3 b8 o4 e8 a-8 a8 a-8 a8 b-8 b2 f#2^8 c#8 f#8 b-8 b8 b-8 b8 o5 c8 c#2 o4 a-2^8 e-8 a-8 o5 c8 c#8 c8 c#8 d8 e-2 c2^8 o4 e-8 a-8 o5 c8 c#8 c8 c#8 d8 e-2 o4 e-2 c#2 a-4. f4. c#4 a-4. f4. c#4 o3 a-1 o5 e-2 c#2 o4 a-4. b-4. a-4 o5 c#4. f4. e4 f1 o2 {b>b>b}4. r1 r2 r8 {f#>f#>f#}4. r1 r2 r8 {g>g>g}4. r1 r2 r8 o3 {c>c>c}4. r1 r2 r8 o2 {b>b>b}4. r1 r2 r8 {g>g>g}4. r1 r2 r8 o3 {c>c>c}4. r1 r2 r8 {c>c>c}4. r1 r1 r1 r2 r8 o2 {b>b>b}4 r8 {b>b>b}4 r8 {b>b>b}4 r8 {b>b>b}4 r8 o4 {d>d}4 {c>c}4 o2 {b>b>b}4 r1 r1 r1 r2. o5 e-8 d1^1^1^2.^8 o3 {a->a-}4.
G @13 v9 o5 {e-a-}8 o4 {a>e-}8 a8 a-8 e-8 o3 b8 a-8 b8 o4 c8 e-8 a8 o5 c8 c#16 e-16 r16 f#16 a-16 a16 r16 b16 r1 r1 r1 r1 r8 o6 a-16 r16 a-16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 r8. e-8 d8 e-8 r4 e8 r8 e-8 r1 c#8 c8 c#8 r4 d8 r8 c#8 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 r8 f#8 r8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 o5 e8 o4 f#8 b8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 r8 f#8 r8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 o5 e8 o4 f#8 b8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 r8 f#8 r8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 o5 e8 o4 f#8 b8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 r8 f#8 r8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 o5 e8 o4 f#8 b8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 r8 f#8 r8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 o5 e8 o4 f#8 b8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 r8 f#8 r8 o3 b8 o4 f#8 o3 b8 o4 f#8 b8 o5 e8 o4 f#8 b8 c8 g8 c8 g8 o5 c8 r8 o4 g8 r8 c8 g8 c8 g8 o5 c8 f8 o4 g8 o5 c8 o4 c8 g8 c8 g8 o5 c8 r8 o4 g8 r8 c8 g8 c8 g8 o5 c8 f8 o4 g8 o5 c8 o4 b8 f#8 o5 c8 o6 c8 o5 d8 o6 d8 o5 f#8 a8 o6 a8 f#8 c8 d8 c8 o5 a-8 f#8 d8 o2 b16 b16 b16 b16 b16 r16 b4^16 r16 b16 b16 b16 b16 b16 b16 b4. {f>g}8 o3 f8 o2 {a>b-}8 o3 e-8 o5 b4.^16 r16 b4.^16 r16 b4.^16 r1 r1 r2 r16 o4 c8 g8 f#8 e-8 c8 c#8 o3 b8 o4 c#8 c8 g8 f#8 e-8 c8 e-8 f#8 e-8 c8 g8 f#8 e-8 c8 e-8 o3 b8 o4 d8 c8 g8 f#8 d8 g8 f8 b-8 e-8 r8 o6 a-16 r16 a-16
H r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 @11 v8 o5 d16 e16 f#16 a16 o6 c#16 e16 g16 a-16 o7 c#16 d16 c#16 c16 o6 a16 g16 e16 d16 o5 a16 o6 c16 d16 e-16 f#16 a-16 o7 c16 d16 c#16 e-16 c16 o6 a-16 o7 c16 o6 b16 f16 f#16`,
  },
  route209: {
    title: "Route 209 (Pokémon)",
    text: `; Route 209: Pokémon Diamond and Pearl (DS, 2006)
; 4/4 at 85, the tempo in the file. From a note-for-note
; rip of the game's own sequence data (vgmusic.com).
; One intro bar plays once, then the 26-bar body loops,
; marked by the L; the rip states the body twice and
; the first statement is kept. Channels follow the
; rip's own instruments: A the piano and electric piano
; track on the piano sample, B the strings, C the
; electric bass on triangle, D the drums on noise,
; E the harp with the tubular bells folded in, F the
; flute, G the trombone and trumpet on brass, and
; H the cello line on the cello sample. Note lengths
; were capped at the next onset in each channel, and
; chord partners share the longest length in their
; group.
A @11 t85 v9 o6 b16 a16 e16 a16 b16 a16 e16 a16 b16 a16 e16 a16 e16 o5 b16 a16 e16 L a8 e8 a8 o6 c#16 d16 e8. f#16 e16 d16 c#16 o5 b16 o6 c#8 d8 c#8 o5 b8 a8 e8 a8 o6 c#16 d16 e8 o5 a8 e8 o6 c#16 d16 e16 d16 c#16 o5 b16 a8 e8 o6 c8 o5 b8 a16 e16 c16 d16 e8 a8 b8 a8 o6 a16 e16 e16 o5 a16 a16 e16 e16 o4 a16 a16 o5 e8 o4 a8 o5 e16 a16 o6 e16 a16 d16 d16 o5 a16 a16 d16 d16 a8 d4 d16 a16 o6 d16 a16 e16 {ef#a}16 o5 a16 {a>ea-}16 e16 {e>a}16 o4 a16 {a>a>c#}16 {e>e}16 {e>e>e}16 a16 {a>>b}16 o5 e16 {a>>e}16 o6 e16 {ab}16 d16 {df#a}16 o5 a16 {a>a-}16 d16 {d>a}16 o4 a16 {a>a>d}16 {d>f#}16 {d>>e}16 a16 {a>>b}16 o5 d16 {a>>e}16 o6 d16 o4 a8 r8 e8 o5 c#16 d16 e16 r16 f#8 e16 d16 c#16 o4 b16 a8 e8 a8 b4 o5 d8 c#8 o4 a8 b8 a8 e8 o5 c#16 d16 e8 f#8 e16 d16 c#16 o4 b16 a8 e8 a8 b4 o5 d8 c#8 o4 a8 a-8 a16 o5 f#16 a16 o6 c#16 o4 a-16 f#16 a-8 a16 o5 f16 a16 o6 c#16 o4 a-16 f#16 a-8 a16 o5 e16 e16 o6 c#16 o5 {a>e}16 o6 a8 r1 r1 r2 r16 o5 e8 b16 a8. e16 a16 b16 a8. e8 r1 r8. o6 b16 a16 e16 o7 c#16 d16 e16 o6 e16 a16 o7 e16 d16 c#16 o6 a16 e16 o4 {df#a>>d}16 o6 c#16 o5 a16 o4 {df#a>e}16 o5 d16 c#16 o4 a16 e16 a16 e16 o5 c#16 d16 e16 o4 {ea-b>a}16 o5 b16 o6 c#16 r8 o4 {c#ea}16 r8 {c#ea}16 r4 {ea-b}16 r8 {ea-b}16 r4 {f#a>c#}16 r8 {f#a>c#}16 r4 {ab>e}16 r16 {ab>e}16 {ab>e}16 r16 {c#ea}16 r16 {c#ea}16 r8 {c#ea}16 {c#ea}16 r16 {egb}16 r16 {egb}16 r8 {ef#a}16 {ef#a}16 r16 {f#a>d}16 r16 {df#a}16 r8 {df#a}16 {df#a}16 r16 {eab}16 r16 {ab>e}16 r16 {eab}16 {eab}16 {eab}16 r16 {c#ea}16 o6 b16 a16 e16 a16 b16 a16 e16 a16 b16 a16 e16 a16 e16 o5 b16 a16 e16 o6 b16 a16 d16 a16 b16 a16 d16 a16 b16 a16 d16 a16 d16 o5 b16 a16 e16
B r1 @8 v10 o4 a16 e16 a16 o5 e16 d16 c#16 o4 a16 e16 a16 e16 a16 o5 e16 d16 c#16 o4 a16 e16 a16 e16 a16 o5 e16 d16 c#16 o4 a16 e16 a16 e16 a16 o5 e16 d16 c#16 o4 a16 e16 a16 e16 a16 o5 e16 d16 c#16 o4 a16 e16 a16 e16 a16 o5 e16 d16 c#16 o4 a16 e16 f16 c16 f16 a16 o5 c16 f16 c16 a16 o4 g16 d16 g16 b16 o5 d16 g16 d16 b16 r1 r1 r1 r1 r4 o3 e4 a4 b8 a4. d4 a4 b8 a4. e4 a4 b8 o4 c#4. o3 a4 a-4 o4 c#8 a-8 {f#a>c#}8 {f#a>c#}8 r4 {fa>c#}8 {fa>c#}8 r4 {ea>c#}8 {ea>c#}8 r8 {f#a>c#}8 r2 {a>d}16 r16 {a>d}16 {a>d}16 {f#a}16 {a>d}16 r16 {f#a}16 {b>e}16 r16 {b>e}16 {b>e}16 {a-b}16 {b>e}16 {ea-}16 {a-b}16 o5 {cf}16 r16 {cf}16 {cf}16 o4 {a>c}16 o5 {cf}16 r16 o4 {a>c}16 o5 {dg}16 r16 {dg}16 {dg}16 o4 {b>d}16 o5 {dg}16 r16 {e-a-}16 {ea}4 o4 b8 a4 e8 a16 e8. r1 r1 r1 r1 r1 r1 r1 r1 r4. o3 a8 d8 o2 b8 a8 e8
C r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 @4 v11 o1 a16 a8 r4 r16 o2 c#16 c#8 r4 r16 d16 d8 r4 r16 e16 e8 r4. o1 a16 a16 a16 r16 a16 o2 c#16 o1 a16 r16 o2 c#16 c#16 c#16 r16 e16 f#16 e16 r16 d16 d16 d16 r16 d16 a16 f#16 r16 e16 e16 e16 r16 e16 b16 a-16
D @5 v10 o2 d8 d8 d8 d16 d16 d8 d8 d8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 d8 d8 {d>a}8 d16 d16 {c>a}8. c16 d8 a-4 {da-}8 c16 d16 a-16 c16 {c>a}8. c16 d8 a-4 {da-}8 c16 d16 a-16 c16 c8 b-8 o3 c16 c16 o2 a-16 d16 b16 b16 a-16 d16 f16 f16 a-16 d16 c8 d8 o3 d16 o2 d16 a-16 d16 o3 c16 o2 d16 a-16 d16 g16 b16 a-16 g16 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 o4 a4 o2 c8 c8 f#8 o1 a8 o2 c8 c8 f#8 o1 a8 o2 c8 c8 d16 d16 {cb-}4. d16 d8 d16 c4 o3 a8 o2 f#16 d16 c4 o3 a8 o2 f#16 d16 c4 o3 a8 o2 f#16 d16 c4 o3 a8 o2 f#16 d16 c8. o3 c#8. r4. o2 d16 d8. c8 c8 d16 c8. o1 a8 o2 c8 d16 c8. c8 c8 d8 c8 c8 c8 d8 c8 r8 c8 d8 c8 a-8 {db-}8 {ca-}16 {db-}16 o1 a16 a16 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 o1 b16 o2 a-16 o1 a16 o2 a-16 f#16 a-16 o1 a16 o2 a-16 d8 d8 d8 d16 d16 d8 d8 d8 d16 d16 d8 d8 d8 d16 d16 d8 d8 d8 d16 d16
E r8 @10 v9 o3 e8 a8 b8 o4 c#8 e8 a8 o5 c#8 a2 o6 c#4 e8 o5 a2^8 o6 c#4 e8 o5 a2^8 o6 c#4 e8 o5 a2^8 o6 c4 o5 b4 r8 o3 {e>>c#}16 e16 {a>>e}16 a16 o4 {c#>a}16 c#16 {e>b}16 e16 {a>>c#}16 a16 {b>>e}16 b16 o5 {c#>a}16 c#16 r8 o3 {f#>>d}16 f#16 {a>>f#}16 a16 o4 {d>a}16 d16 {f#>b}16 f#16 {a>>d}16 a16 {b>>f#}16 b16 o5 {d>a}16 d16 c#1 r1 r4 o4 {ea-}4 r4 {a-b}4 r4 {a>c#}4 r4 {b>c#}4 r4 {ea-}4 r4 {a-b}4 r4 {a>c#}4 r4 {a->c#}4 r1 r1 r1 r1 o5 a1 a8 o3 {a>e}8 r16 {a>e}16 r4 o4 {df#}8 r16 {df#}16 r8 {ea}8 r16 {ea}16 r1 r1 r1 r1 r1 r2. r8 o3 e8 a8 b8 o4 c#8 e8 a8 o5 c#8 r8 o3 f#8 a8 o4 d8 f#8 a8 b8 o5 d8
F r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 @7 v10 o5 a8 e8 a8 o6 c4 o5 b8 a8 b4 b8 a2 r1 r4 a16 e16 r16 a16 r8 o6 c#16 d16 e16 f#16 r16 e16 r16 d16 c#16 o5 b16 a16 e16 r16 a16 r8 o6 d16 c#16 r16 o5 a16 r16 e16 e16 a16 b16 a16 r16 e16 r16 a16 r8 o6 c#16 d16 c#16 o5 b16 a16 e16 r16 a16 o6 c#16 d16 e16 e16 r16 o5 a16 r8 o6 f#16 e16 c#16 o5 a16 r16 e16 r16 o6 d16 c#16 o5 a16 b16 a1^4^16
G r1 @16 v9 o3 {a>c#}8 {a>c#}16 {a>c#}16 {ea>c#}8 {a>c#}16 {a>c#}16 {a->c#}8 {a->c#d}16 {a->c#}16 {a->c#e}8 {a->c#a}8 {a>c#}16 r16 {a>c#}16 {a>c#}16 {a>c#e}8 {a>c#}16 {a>c#}16 {a>c#}8 {a>c#d}16 {a>c#}16 {a>c#e}8 {a>c#a}8 {a>d}16 r16 {a>d}16 {a>d}16 {a>de}8 {a>d}16 {a>d}16 {a>e>c#}8 {a>e>d}16 {a>e}16 {a>e>e}8 {a>ea}8 {a>c}16 r16 {a>c}16 {a>c}16 {a>ce}8 {a>c}16 {a>c}16 {b>db}8 {b>d>c}16 {b>d}16 {b>db}8 {b>da}1^2^8 r1 r1 r1 r1 r1 r1 r1 r1 r8 o4 e8 a8 a-8 {da}8 o3 {a>e}16 o4 d16 a16 o3 a16 o4 {da-}8 e16 r16 o3 {b>a}16 o4 e16 b16 o3 b16 o4 {e>c}8 f16 r16 {cb}16 f16 o5 c16 o4 c16 {f>d}8 g16 r16 {d>c}16 g16 o5 d16 o4 d16 {g>e}1^8
H r1 @9 v10 o2 a4 a4 a-4 a-4 f#4 f#4 e4 e4 d4 d4 c#4 c#4 f4 f4 g4 g4 o1 a1^2. r4 a4. r2 r8 a4. r2 r8 a16 r16 a16 r8. a16 r16 o2 c#16 r16 c#16 r8. c#16 r16 d16 r16 d16 r8. d16 r16 e16 r16 e16 r8. e16 r16 o1 a16 r16 a16 r8. a16 r16 o2 c#16 r16 c#16 r8. c#16 r16 d16 r16 d16 r8. d16 r16 c#16 r16 c#16 r8. c#16 r4 r16 f#4 r4 f4 e8 e8 r8 e-8 r2 d8 d8 r16 a16 r16 o3 d16 o2 e8 e8 r16 b16 r16 o3 e16 o2 f8 f8 r16 o3 c16 r16 f16 o2 g8 g8 r16 o3 d16 r16 a-16 o1 a2.^16 o2 a8. o1 a8 r16 a4.^16 o2 d4 e8 o1 a8 r16 a4.^16 r4. a8 r16 a4.^16 r8. o2 e16`,
  },
  eterna: {
    title: "Eterna City (Pokémon)",
    text: `; Eterna City: Pokémon Diamond and Pearl (DS, 2006)
; 6/8, from the NinSheetMusic piano arrangement
; (ninsheetmusic.org), split at middle C: both hands
; on the piano sample, since the arrangement is
; written for piano. The sheet is marked at a dotted
; quarter of 87, which is 130.5 per quarter note; the
; song is written at t130. The arrangement's second
; half is a varied restatement of the first; the first
; statement, 65 bars, is kept, and it loops. The file
; is a human-playback export, so note starts were
; snapped to the step grid. Lengths were capped at the
; next onset in each channel, and chord partners share
; the longest length in their group.
A r1 r1 r1 @11 t130 v9 o5 f#4 a8 b4 o6 d8 e-16 e4^16 f#4. a8 e1 r4. e8 f16 f#8. e8 f8 f#8 a4. o7 c16 c#4^16 o6 b8 f#8 f8 o4 {d>>f#}2^8 d8 r4 {d>>a}16 o6 b-16 b8 d8 r8 d2. o5 b8 o6 d8 e8 a-16 a4^16 g8 a8 g8 f16 f#16 f8 f#8 o4 e-8 r4 o6 d4. o5 b8 o6 c#8 d8 c#16 d4^16 f8 e8 d8 e-16 e16 e-8 e8 o4 d8 r4 c#2. r4 {ea}8 {df#b}4 {a>d}8 {b>e}16 {b->e-}16 {b>e}8 o5 f#16 e16 o4 {ea>d}4 {b>e}8 o5 {ea}8 o4 {b>e}8 o5 {c#f#}16 o4 c#16 {f#a}4. r4. {eg}8 {c#f#}8 e8 o5 {c#f#}8 {c#f#}4 o4 {c#f#b>e}8 o5 {cf}8 {c#f#}8 {c#b-}4. o4 {c#f#>e>c#}4. o5 {f#b}8 o4 {b>f#}8 {db->f}8 {b>f#}2^8. f#16 {b>d}4 o5 a16 b-16 {gb}8 o4 {b>d}8 r8 {dgb>d}16 {b->c#}16 {b>d}2^8 {c#egb}8 {a>c#}8 o5 {c#e}8 {a-a}16 {ea}4^16 {dg}8 {ea}8 {dg}8 {ff#}16 o4 {b>f#}4^16 {d>da-b}8 {b>f#}8 {a>e}8 {b>d}4. {gb}8 {a>c#}8 {g>d}8 {f#>c#}16 o5 d16 o4 e8 d8 {b->f}8 {a>e}8 {gb->d}8 {f#a>d}4. g4 a8 {dg}4. {cd}16 e16 f#16 g16 a-16 a16 b-2. o5 c4. o4 c8 b-16 a16 g8 a8 d4 a8 o5 f#8 r8. o4 {cda}16 r8 {cda}8 {eg}8 {df#}8 a16 g16 {ab-}2. o5 c4. o4 c8 b-16 a16 g8 a8 o5 f16 f#4^16 o4 f#8 r16 g16 {a-a}16 f#16 r16 d16 r4 c16 d16 e16 g16 {ab-}2. o5 c4. o4 c8 b-16 a16 g8 a8 g16 o5 f#8. g8 o4 {f#>f#}8 o5 e8 d16 o4 {c>e-}8. c8 {c>c}8 b8 a8 {db}16 d16 g8 o5 g16 o4 d16 r8 c#4 d16 d16 r8 c#8 g16 a16 f#16 g16 e16 g16 {ab-}8 a8 g8 o5 g8 o4 c#16 r4 r16 d16 r16 d8 r8 d16 r16 {d>f#}16 {e>g}16 o5 {dea}4. o4 {dea}8 {dea}16 r4. r16 d16 {de}16 {eg}16 {ga}16 {a>d}16 o5 {de}16 {eg}16 {da-}16 {c#a}4. o4 {c#e}4 r8 o5 a-16 g16 f#8 e8 o4 {c#>c#}8 b8 a4 r2 d8 e-16 e8. f#16 {de}16 e4 f#8 a8 b8 f#8 e8 e-8 e2.^16 d16 {ef#}8 e8 d8 c#16 d1 d16 {ef}8 e8 d8 r2. c4 d8 d2.
B @11 v8 o2 d4 a8 o3 {df#}8 r8 o2 a8 d4 a8 {b>f#}8 b-8 a8 d4 a8 o3 {df#}8 r8 o2 a8 d4 a8 {b>f#}8 b-8 a8 d4 a8 o3 {df#}8 r8 o2 a8 d4 a8 {b>f#}8 b-8 a8 e4 b8 o3 {eg}8 r8 o2 b8 e8 b8 o3 e8 {eg}8 r8 o2 e8 f#4 o3 c#8 {f#a}8 r8 c#8 o2 f#4 o3 c#8 {f#a}8 r8 c#8 o2 b4 o3 f#8 b8 r8 f#8 o2 b8 o3 f#8 b8 o2 a4 o3 b8 o2 g4 o3 d8 {gb}8 r8 d8 o2 e4 b8 o3 {eg}8 r8 o2 b8 f#4 o3 c#8 {f#a}8 r8 c#8 o2 b8 o3 f#8 a8 b8 r8 f#8 o2 e4 b8 o3 {eg}8 r8 o2 b8 g8 o3 d8 g8 {gb-}8 r8 o2 g8 a8 o3 d8 e8 a8 r8 e16 o2 a16 o3 {ea}2. o2 d8 a8 o3 d8 a4. o2 e8 b8 o3 e16 g16 b4. o2 f#8 o3 c#8 f#8 r4. o2 e8 b8 o3 e16 b8. r8 b8 o2 f#8 o3 c#8 f#16 a4^16 c#8 o2 f#8 b-8 o3 e16 b-4.^16 o2 b8 o3 f#8 b8 o2 a4 o3 e8 o2 a-8 o3 d8 b8 r4 o2 e8 g8 o3 d8 g16 b4^16 d8 o2 g8 o3 c#8 a8 r4 c#8 o2 a8 o3 e8 g16 o2 b-16 o3 {egb-}4^16 o2 b16 o3 {df#a}4^16 e16 {a-b}4. o2 g8 o3 d8 g8 b2. o2 g8 o3 d8 g8 o2 d4. o3 g4 e16 d16 a4. f#4. o2 g8 o3 {dgb-}8 {dgb-}8 o2 g8 o3 {dgb-}8 {dgb-}8 o2 g8 o3 {egb-}8 {egb-}8 {egb-}8 o2 a8 g8 d8 a8 d4. d8 c16 o3 c16 r8 c8 b-8 a8 {cga}8 o2 g8 o3 {dgb-}8 {dgb-}8 o2 g8 o3 {dgb-}8 {dgb-}8 o2 g8 o3 {egb-}8 {egb-}8 {egb-}8 o2 b-8 o3 c8 o2 d8 a8 o3 d8 a8 r8 o2 d8 c16 o3 c16 r8 {ca}16 f#16 {egb-}16 a16 {df#}8 {cga}8 o2 g8 o3 {dgb-}8 {dgb-}8 o2 g8 o3 {dgb-}8 {dgb-}8 o2 g8 o3 {egb-}8 {egb-}8 {egb-}8 o2 a8 a8 d8 a8 o3 d8 a8 r8 d8 e-16 {f#a}16 r8 {f#a}8 a8 {gb}8 {f#a}8 {gb}16 {gb}16 e8 r16 {gb}16 e8 {gb}4 {egb}16 o2 {e>gb}16 r8 {e>gb}8 o3 d8 o2 e8 o3 {dgb}8 o2 g8 o3 {egb-}16 d16 g16 b-16 o2 g8 o3 {gb-}16 d16 b-8 o2 g8 o3 {gb-}16 d16 {gb-}8 o2 g8 o3 b16 g16 b16 r16 o2 a8 o3 a16 o2 a16 o3 a16 o2 a16 a8 o3 g16 o2 {a>a}16 o3 g16 o2 a16 {a>d}16 o3 e16 {eg}16 {ga}16 a16 r4. r16 o2 a8 o3 e8 a8 r4 {ea}8 o2 a8 o3 c#8 e8 a8 r8 o2 {a>e}8 d8 o3 f#8 o2 {a>a}8 o3 {df#b}4 o2 a8 d4 a8 {b>f#}8 b-8 a8 e4 b8 o3 {eg}8 r8 o2 b8 e8 b8 o3 e8 {eg}8 r8 o2 e8 g4 o3 d8 {gb}8 r8 d8 o2 g8 o3 d8 g8 {gb}8 r8 d8 o2 g4 o3 d8 {gb-}8 g8 {db-}8 o2 g8 b-8 o3 e8 {gb-}8 r8 o2 g8 d4 a8 o3 {df#}8 r8 o2 a8`,
  },
  canalave: {
    title: "Canalave City (Pokémon)",
    text: `; Canalave City: Pokémon Diamond and Pearl (DS, 2006)
; 4/4 at 94, the tempo the arrangement is marked
; (Magico, quarter = 94). From the NinSheetMusic piano
; arrangement (ninsheetmusic.org), split at middle C:
; both hands on the piano sample, since the arrangement
; is written for piano. After a one-bar opening the
; arrangement states its form twice; the opening and
; the first statement are kept, and it loops. The file
; is a human-playback export, so note starts were
; snapped to the step grid. Lengths were capped at the
; next onset in each channel, and chord partners share
; the longest length in their group.
A r1 r16 @11 t94 v9 o4 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 o4 c#16 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 o4 c#8 e8 a8 b16 e16 {a>c#}4 {a-b}8 {a>c#}8 c#8 {b>d}8. a-16 o5 {c#e}8 o4 a-4 {c#f#}8 {e-a-}8 e8 {c#e}8 {e->c#}8 {c#d>d}8 {gb>e}4 f#8 e8 c#8 o5 e8 o4 {df#>f#}8 {c#>c#}16 {ef#}16 {a>c#e}4 {da>d}4 {c#f#>c#}4 {a>e}4 {fa>d}4. {b>e}8 c8 r8 {ca>d}8. c#16 {ea>c#}4^16 a16 o5 {c#ea}8 o4 {c#a-}8. a8 f#8. {e-f#b}4^16 b16 o5 {e-f#a}8 o4 {e-a-}8. a16 b16 f#8. a8 a-8 f#8 a-8 e8 e8 {d>e}8 o5 d16 o4 c#16 {ea>c#}4 {a-b}8 {a>c#}8 c#8 {b>d}8. a-16 o5 {c#e}8 o4 a-4 {c#f#}8 {e-a-}8 e8 {c#e}8 {e->c#}8 {c#>d}8 {gb>e}4 b8 b-8 {c#>c#}8 {b>e}8 {d>df#}8 {c#a>c#}16 f#16 {a>c#e}4 {f#>d}4 {df#>c#}8 c#16 {a>e}16 e16 {f>d}16 d16 f16 {a>d}8 {fa}8 {a>d}8 {b>e}8 {c>df}8. {b>e}8. {a>d}16 e16 {a>c#}4 {ea}8 o5 {da-}8 o4 c#8 o5 {ea}4^16 o4 e-16 {f#b}4. {e-f#}8 {b>a-}8. o5 {e-a}8 o4 {a>f#}8. {f#a}4. {ea-}16 {e-f#}16 {ea-}4 r16 c#16 {e-ef}16 {f#a-}16 a8 c16 e16 g16 e16 c16 r16 d16 r16 b8 g16 f8 g4 d4 {df}16 r16 {df}16 {ce}16 r16 {df}16 {ce}8 c16 f8. c16 f16 c16 r4 g16 a16 g16 f8 d16 {c#e}16 {df}8 f#16 g8 b-8 c#16 c#16 r8. g8 a-16 {cea}16 {ce}16 r16 c8. e-16 {ce}16 {ce}8 {d>d}16 o5 e16 o4 {f>d}16 o5 c16 o4 {db}16 o5 d16 o4 {ce>c}8. {cd}8. {cd}16 r4. b16 a16 b16 {cg>c}8. {cf}8. e16 {cf}16 e8. d16 o5 c16 o4 b16 a16 b16 {g>c}8. f8. e16 {fg}16 {eg}8 d8 c#16 d16 g16 b16 {cf>c}16 {cf}8 c8. {fb}16 {cf#>c}16 {dg>d}4. b16 g16 b16 {ea}16 {a>c#}16 o5 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 o4 c#16 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 r16 o4 {ea}16 o5 c#16 {c#b}16 o4 c#16 {a>e}16 o5 b16 {a>c#}16 c#16 o4 {b>e}16 a16 {e>c#}16
B r2. r8 @11 v8 o2 e8 {a>a}8 o3 e8 a8 b8 r8 a8 b8 e8 o2 a8 o3 e8 a8 b8 r8 a8 b8 e8 o2 a8 o3 e8 a8 b8 r8 a8 b8 e8 c#8 a-8 r2. o2 g8 o3 d8 b8 b-8 r8 b8 r4 o2 f#8 o3 d8 a8 b8 r8 b8 {ab}8 d16 a16 o2 f8 o3 d8 a8 b4 b8 a8 d8 o2 e8 o3 e8 a8 b8 r8 b8 a8 e16 b16 o2 e-8 b8 o3 f#8 b8 r8 b8 f#8 a8 o2 e8 b8 o3 f#8 e8 a-8 f#8 a8 a-8 o2 a8 o3 e8 a8 b8 r8 a8 b8 e8 c#8 a-8 r2. o2 g8 o3 d8 b8 b-8 r8 b8 r4 o2 f#8 o3 d8 a8 b8 r2 o2 f8 o3 d8 a8 b8 r8. b8. a8 o2 e8 o3 e8 a8 b8 r8 b8 a8 e8 o2 e-8 b8 o3 f#8 f8 a-8 f#8 b8 a8 o2 e8 b8 o3 f#8 e8 a-8 f#8 o2 {dg>a}16 o3 b16 r8 o2 {f>f}16 {f>fa}16 r16 {c>c}8. {f>f}16 {f>fa}16 r16 o3 b16 o2 {f>g}16 o3 d16 o2 b8 {f>eg}16 b16 {f#>e-f#b-}16 {g>egb}16 r16 {e>egb}4 {g>gb-}16 r16 {g>gb-}16 {c>cb-}16 r16 {g>gb-}16 {c>cgb-}8. {d>d}16 {d>df}16 o3 a16 o1 {a>a}8. o2 {c#>c#a}16 {d>df}16 o3 b16 {fg}16 o2 {g>g}16 o3 {df}16 f16 o2 {g>d}8. o3 {cb-}16 {cb}16 r16 {f#b-}16 {gb}16 r16 {ce-f#}16 {ceg}16 {c#gb-}16 {c#gb-}16 {gb-}16 o2 {g>gb-}8. {e>e}8 {f>f}16 {f>f}16 r16 {c>ca}8. {f>fa-b}16 {f>fg}16 {f>fa}8 o3 {db}8 {a-b}8 {ea-}8 o2 {a>a}8. o3 {cf#}8. o2 {g>g}16 o3 {df#a}8. {f#a}8 {f#a}8 {dfab}8 {da}8. o2 {a>a}8. o3 {c#a-b}16 {da}16 {a-b}8. {fa}4^16 {egb}8. o2 {b>gb}8. o3 {e-f#b-}16 {egb}16 {gb}8 {gb}8 {f#b-}16 {gb}8. o2 {f>a}16 {f>a}8 o3 {cfa}8. {fgb}16 {ga}16 {db}2 o2 a8 o3 e8 a8 b8 r8 a8 b8 e8 o2 a8 o3 e8 a8 b8 r8 a8 b8 e8`,
  },
  snowpoint: {
    title: "Snowpoint City (Pokémon)",
    text: `; Snowpoint City: Pokémon Diamond and Pearl (DS, 2006)
; 4/4 at 104, the tempo the arrangement is marked
; (Distant, quarter = 104). From the NinSheetMusic
; piano arrangement (ninsheetmusic.org): the file's
; main voice on A, its accompaniment on B, and its
; two sparse upper voices together on C, all on the
; piano sample, since the arrangement is written for
; piano. The arrangement states its form twice; one
; statement is kept, and it loops. The file is a
; human-playback export, so note starts were snapped
; to the step grid. Lengths were capped at the next
; onset in each channel, and chord partners share the
; longest length in their group.
A @11 t104 v9 o5 a-8 r4. a8 r4. d8 r4. e-8 r4. b8 r4. o6 c#8 r4. o5 g8 r4. a-8 r4. a8 r2. r8 e-8 r2. r8 a-2 a2 d2 e-2 b2 o6 c#2 o5 g2 a-2 a2 c#2 e2 e-2 b2 o6 c2 o5 g2 a-2 a2 c#2 e2 f#2 r4 o6 e16 e16 o5 {eb}16 {eb}16 {a>e}16 {a>e}16 {eb}16 {eb>e}16 {eb}16 {eb}16 {a>e}16 {a>e}16 {eb}16 {eb}16 {a>e}16 a16 {ea>e}16 {ea>e}16 {eb}16 {eb}16 {a>e}16 {a>e}16 {eb}16 {eb}4^16 r8 o6 e16 e16 c16 r16 o5 a16 a16 f#8 e16 r16 c16 c16 o4 a16 r8. o5 b16 b16 a16 r16 e16 e16 o4 b8 a16 r16 e16 e16 o3 b16 r8. o6 e16 e16 c#16 r16 o5 a16 a16 a-8 e16 r16 c#16 c#16 o4 a16 r8. o5 b16 b16 a16 r16 e16 e16 o4 b8 a16 r16 e16 e16 o3 b16 r8. o6 e16 e16 o5 b16 r16 g16 g16 o6 e16 e16 o5 b16 r16 g16 g16 f#16 r8. o6 c16 c16 o5 a16 r16 f#16 f#16 o6 c16 c16 o5 a16 r16 f#16 f#16 e16 r8. o4 e16 e16 o3 {b>f#}16 r16 o4 {ea}16 {ea}16 {f#b}16 r16 {a>e}16 a16 {b>f#}16 {b>f#}16 {a>e}16 {a>e}16 r8 b16 b16 {a->e-}16 r16 {b>e}16 {b>e}16 o5 {ea-}16 r16 {eb}16 e16 {a->e-}16 {a->e-}16 {eb}16 r16 o7 e16 c#16 o6 b16 a-4^16 e16 c#16 o5 b16 a-4^16 o6 b16 a-16 f#16 e-4^16 o5 b16 a-16 f#16 e-4^16 o7 e-16 c16 o6 b-16 g4^16 e-16 c16 o5 b-16 g4^16 o6 b-16 g16 f16 d4^16 o5 b-16 g16 f16 d4^16 o7 c#16 o6 b-16 f#16 f16 c#16 o5 b-16 f#16 f2^16 o7 c#16 o6 b-16 f#16 f16 c#16 o5 b-16 f#16 f2^16 o7 e-16 c16 o6 a-16 g16 e-16 c16 o5 a-16 g2^16 o7 e-16 c#16 o6 b-16 f#16 f16 c#16 o5 b-16 f#2^16 o7 c16 o6 b-16 f16 e-2.^16 o5 a4 r2. o4 {a->e}4 r2. {a>f#}4 r2. o5 e4 r1 r2. r8 o6 e16 e16 r8 e16 e16 r8 e16 r16 e16 e16 r4 e16 e16 r8 e16 e16 r8 e16 r16 e16 e16 r4 e16 e16 r8 e16 e16 r8 e16 r16 e16 e16 r8 e8 r16 e16 e8 r16 e16 r16 e16 e16 r4 e16 e8 r16 e16 e8 r16 e16 r16 e16 e16 r4 e16 e8 r16 e16 e8 r8. e16 e16 r4 e16 e8 r16 e16 e8 r16 e16 r16 e16 e16 r4 e16 e16 e16 r16 e16 e16 e16 r16 e16 r16 e16 e16 r4 e16
B r1 r1 r1 r1 r1 r1 r8 @11 v8 o4 {f#a>c#e}16 {f#a>c#e}16 r8 {f#a>c#e}16 {f#a>c#e}16 r8 {f#a>c#e}16 r16 {f#a>c#e}16 {f#a>c#e}16 r4 o3 {ab>e-f#}16 {ab>e-f#}16 r8 {ab>e-f#}16 {ab>e-f#}16 r8 {ab>e-f#}16 r16 {ab>e-f#}16 {ab>e-f#}16 r4 {a-b>df}16 {a-b>df}16 r8 {a-b>df}16 {a-b>df}16 r8 {a-b>df}16 r16 {a-b>df}16 {a-b>df}16 r4 o4 {c#fa-b}16 {c#fa-b}16 r8 {c#fa-b}16 {c#fa-b}16 r8 {c#fa-b}16 r16 {c#fa-b}16 {c#fa-b}16 r4 o3 {f#a>c#e}16 {f#a>c#e}16 r8 {f#a>c#e}16 {f#a>c#e}16 r8 {f#a>c#e}16 r16 {f#a>c#e}16 {f#a>c#e}16 r4 {ab>e-f#}16 {ab>e-f#}16 r8 {ab>e-f#}16 {ab>e-f#}16 r8 {ab>e-f#}16 r16 {ab>e-f#}16 {ab>e-f#}16 r4 {a-b>e-f}16 {a-b>e-f}16 r8 {a-b>e-f}16 {a-b>e-f}16 r8 {a-b>e-f}16 r16 {a-b>e-f}16 {a-b>e-f}16 r4 o4 {c#fa-b}16 {c#fa-b}16 r8 {c#fa-b}16 {c#fa-b}16 r8 {c#fa-b}16 r16 {c#fa-b}16 {c#fa-b}16 r4 o3 {f#a>c#e}16 {f#a>c#e}16 r8 {f#a>c#e}16 {f#a>c#e}16 r8 {f#a>c#e}16 r16 {f#a>c#e}16 {f#a>c#e}16 r4 {ab>e-f#}16 {ab>e-f#}16 r8 {ab>e-f#}16 {ab>e-f#}16 r8 {ab>e-f#}16 r16 {ab>e-f#}16 {ab>e-f#}16 r8 o5 e2 r2 o4 b2 o5 e2 o3 {a>cef#}2 r2 {eab>e}2 r2 {a>c#ea-}2 r2 {a-b>e-e}2 r2 {gb>ef#}2 r2 {f#a>ce}2 r2 o2 {b>ef#a}2 r2 o3 {a-b>e-e}2 r2 o5 {c#ea-b}8 o4 {b>c#ea-}4. {b>c#ea-}8 {a-b>c#e}4. {a-b>e-f#}8 {f#a-b>e-}4. {f#a-b>e-}8 {e-f#a-b}4. o5 {ce-gb-}8 o4 {b->ce-g}4. {b->ce-g}8 {gb->ce-}4. {gb->df}8 {fgb->d}4. {fgb->d}8 {dfgb-}4. o3 {ff#b->c#}1 o4 f#2 a-4.^16 o3 a-16 o4 {ce-b-}1 o3 {b->c#f}2.^8. {e-f}16 {b->cf}1 {a>c#ea-}4 r2. {eb>e-}4 r2. {eb>e-}4 r2. {a-b>e-e}4 r2. o4 b8 r4. o5 a8 r4. a-8 r4. e8 r4. o4 a8 r4. o5 e8 r4. o4 b8 r4. o5 f#8 r4. e4 r2. e16 e16 o4 b16 r16 o5 b16 r4 r16 b16 r16 e16 e16 r8 o4 b16 r16 o5 b16 b16 e16 r16 e16 e16 o4 b16 r16 o5 b16 r16 b16 b16 e16 r16 e16 e16 o4 b16 r16 o5 b16 r4 r16 b16 r16 e16 e16 o4 b16 r16 o5 e8
C r8 @11 v9 o5 a-4. r8 a4. r8 d4. r8 e-4. r8 b4. r8 o6 c#4. r8 o5 g4. r8 a-4. r8 a4. r2 r8 e-4. r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2 a2 a-2 e2 o4 b2 o5 a2 a-2 e2 o4 b2 o5 e2 o4 b8 o5 e8 g8 f#8 f#2 e8 c8 o4 a8 f#8 r1 r1 r1 r1 r1 r1 r2 c#2 r1 r1 c#2 f#2 r1 r1 r1 r1 r1 r8 b4. r8 o5 a4. r8 a-4. r8 e4. r8 o4 a4. r8 o5 e4. r8 o4 b4. r8 o5 f#4. r8 b16 b16 e16 r16 e16 e16 o4 b16 r16 o5 b16 r16 b16 b16 e16`,
  },
  hearthome: {
    title: "Hearthome City (Pokémon)",
    text: `; Hearthome City: Pokémon Diamond and Pearl (DS, 2006)
; 4/4 at 150, the tempo the arrangement is marked.
; From the NinSheetMusic piano arrangement
; (ninsheetmusic.org), split at middle C: both hands
; on the piano sample, since the arrangement is
; written for piano. The arrangement states its form
; twice with a short ending; the first statement is
; kept, and it loops. The file is a human-playback
; export, so note starts were snapped to the step
; grid. Lengths were capped at the next onset in each
; channel, and chord partners share the longest length
; in their group.
A @11 t150 v9 o4 c8 c8 o6 c8 o4 {c>c}8 r8 {c>>c}8 o5 c8 r4. o6 c8 o5 c8 r8 o6 c8 o5 c8 r8 o4 {d>>c}8 r4 {d>>c}8 r4 {d>>c}8 r4 g8 {b>e-g}4. g8 a8 g8 o5 c8 o4 g8 o5 d8 c8 r8 {ce}8 o4 {g>f}8 {f#>f#}8 {g>g}8 {a>a}8 g8 {ga>c}8 r8 c8 r4 {ce>g}8 {ce}8 o5 c8 o4 a8 o5 {cd}8 o4 {a>c}8 r8 o5 c8 o4 {ce->g}8 o5 c8 o4 {f>d}8 o5 c8 r8 o4 {b>e-g}8 g8 o5 c8 c8 o4 g8 o5 d8 c8 r8 {ce}8 f8 f#8 g8 {cda}8 r8 c8 r8 d8 o4 {d>c}8 a-8 {g>e}8 r8 {e>c}8 r8 o5 d8 o4 {g>c}8 c8 {e>c}8 o5 g8 {cf}8 o4 {g>ce}8 o5 f8 r8 o4 {gb>dg}8 o5 c8 d8 a8 r4 o4 {a>a}8 o5 {cg}8 o4 {d>a}8 g8 {a>e}8 r8 o5 {eb}8 r8 a8 o4 {a>cg}8 o5 f8 o4 {g>ce}8 o5 d8 o4 {fa>c}8 r8 o5 f8 e8 r8 o4 {g>c}8 {a>d}8 {g>c}8 g8 o5 {cb}8 e8 a8 g8 {cf}8 o4 {a>e}16 a-16 {g>d}8 {c>c}8 g8 o5 d8 o4 {g>c}8 a8 {b>d}8 o5 {ce}8 {df}8 o4 {gb>g}8 {gb>a}8 o5 {gb}8 {ce>c}8 r8 o4 {g>e}8 e16 f16 {g>f}8 o5 {cg}4 o4 {a>ce-g}4 {a>ce-g}8 {a>ce-a}8 g8 o5 {cg}8 g8 {c>c}8 b8 {cg}8 o4 b8 {ce}8 {df}8 {e-f#}8 {eg}8 c8 {e>c}8 g8 o5 {cd}8 o4 {c>c}8 r8 {c>c}8 r8 {eg}8 r8 o5 c8 o4 {b>d}8 o5 c8 o4 {b>d}8 o5 {ce-}8 o4 {f#>e}8 a8 {c>c}8 e8 o5 d8 o4 {f#>c}8 a8 {c>c}8 d8 o5 e8 o4 e8 {e>c}8 {f#>d}8 {a>c}8 {f#b}8 {a>c}8 {eg}8 c8 {d>c}8 c8 o5 d8 o4 {c>c}8 g8 {c>c}8 r8 o5 {ce}8 o4 g8 {c>c}8 {a->d}8 {d>d}8 r8 {f>c}8 o5 e8 o4 e8 o5 d8 o4 d8 o5 {ce}8 {df}8 r8 {eg}8 r8 {g>d}8 r8 {b->e}8 {a>d}8 {g>c}8 r4 o6 {ce}8 r8 o5 {a>c}8 r8 {fg}8 {a>d}8 r8 {f>c}8 r8 o6 {ce}8 {ce}8 o5 {a->c}8 {f>d}8 {a->c}8 r4 o6 {ce}8 r8 o5 {g>c}8 r8 {eg}8 {g>d}8 r8 {e>c}8 r8 {b->e}8 {b->e}8 {g>c}8 {e>d}8 {g>c}8 r4 {a>cf}8 r8 {a>e}8 r8 {a>c}8 {fa}8 r8 {a>c}8 r8 {b>g}4 {g>e-}8 {e-b}8 o4 {b>g}8 o6 e-8 d8 o4 {cegb}8 r8 {cegb}8 r4 {cegb}8 r8 {cegb}8 r8 {c#fa->c}8 r8 {c#fa->c}8 {c#fa->c}8 r8 {c#fa->c}8 r8 {cegb}8 r8 {cegb}8 r4 {cegb}8 r8 {cegb}8 r4 {gb>e-}4. g8 a8 g8
B @11 v8 o3 {df}8 {df}8 r8 {df}8 r8 {df}8 r4 {c#fb}8 {c#fb}8 r8 {c#fb}8 r8 {c#fb}8 r4 {cg}8 r4 {cg}8 r4 {cg}8 r4. o2 g2. c8 g8 o3 {ceg}8 r8 o2 d8 o3 d8 r4 o2 e8 o3 {ceg}8 r2 e8 o2 e8 o3 {fa}8 {fa}8 r8 f8 r2 {fa-}8 r8 f8 f8 r8 g4 o2 g8 o3 c8 o2 c8 r8 c8 r8 d8 o3 d8 r8 o2 e8 o3 a-8 e8 r8 o2 e8 a-4 r8 f8 r8 f8 r8 o3 c8 o2 f8 r8 f8 r8 o3 c8 o2 f8 r4 g4 r8 f8 o3 c8 {fa}8 o2 f8 r8 o3 {gb}8 r8 o2 g8 e8 r8 o3 {egb}8 o2 a8 o3 {ea}8 o2 a8 o3 {eg}8 o2 g8 f8 o3 c8 {fa}8 {fa}8 b8 o2 g8 r8 g8 r8 c8 o3 {ce}8 r4. o2 g8 f#8 f8 r8 o3 {cfa}8 o2 f8 r8 {g>dg}8 r8 g8 {e>e}8 {e>e}8 r8 {a>a}8 r2 f4 f4 r8 f8 r8 f8 r8 {g>dg}8 r8 {g>dg}8 {g>dg}8 c8 d8 e-8 c8 r8 c8 r8 g8 c8 o3 b8 o2 c8 r8 c8 r8 c8 g8 c8 g8 a-8 a8 r8 d8 r8 a8 d8 r8 d8 r8 {a>a}8 r8 d8 a8 g8 f#8 g8 d8 r8 g8 r8 a8 g8 r8 g8 r8 g8 r8 f8 e8 e8 r8 a-8 b-8 r8 g8 r8 b-8 o3 c8 r8 e8 r8 o2 g8 r8 o3 c8 o2 g8 c8 d8 e8 f8 r4 f8 r8 c8 r8 c8 r8 f8 r8 f8 c8 r8 c8 r8 e8 r4 e8 r8 g8 r8 g8 r8 a8 r8 a8 c#8 r8 c#8 r8 d8 d8 r8 a8 r8 d8 a8 r4. c#8 b2^8 c8 r4 c8 g8 r4 g8 c#8 r4 c#8 a-8 r4 a-8 c8 r4 c8 g8 r4 g8 r8 o1 b8 o2 g2.`,
  },
  pokecenter: {
    title: "Pokémon Center (Pokémon)",
    text: `; Pokémon Center: Pokémon Diamond and Pearl (DS, 2006)
; 4/4 at 116, the tempo the arrangement is marked.
; From the NinSheetMusic piano arrangement of the
; daytime center theme (ninsheetmusic.org), split at
; middle C: both hands on the piano sample, since the
; arrangement is written for piano. The file states
; its 20-bar form twice; one statement is kept, and
; it loops. The file is a human-playback export, so
; note starts were snapped to the step grid. Lengths
; were capped at the next onset in each channel, and
; chord partners share the longest length in their
; group.
A @11 t116 v10 o4 e8 r8 e8 b8 r8 a8 r16 a-8 r16 f#8 e-8 r2. e-8 r8 e-8 a-8 r8 f#8 r16 e-8 r16 e8 a-8 r8 e-16 e16 r2 e8 r8 e16 b8 r8. a8 r8 a-8 f#16 e-8 r4 c16 c#8 r4. e-8 r8 e-16 a-8 r8. f#8 r8 e-8 e-16 e8 r4. e16 a-16 b16 e16 a-16 b16 o5 e16 a-8 o4 {a-b}16 r8 {a-b}8. o5 b8 o4 {a-b}16 r8 {a-b}8. o5 a8 o4 {a>c#b}8 o5 a16 o4 {a>c#}16 o5 a-8 f#8 o4 {a>c}16 r8 {a>c}8. {b>e-}16 b16 r16 {f#b}16 r16 {f#b}8. {f#>cf#}16 {f#>c}16 r16 o5 {e-f#}16 r16 {e-f#}8. {c#ea-}16 {c#e}16 a16 o4 {a->c#}16 o5 a-16 o4 {a->c#}16 o5 f#8 o4 {a->de}16 {a->d}16 r16 {eb}16 r16 {eb}16 r16 {a->e}16 o5 a-8 a-8 r8 b8 r8 b4 r8 a8 a-8 a8 b8 o4 {b->e>c#}16 {g>c#}16 {eb-}16 e16 c#8 r8 o5 b16 b8 r16 a8 a-8 a4 r4 a-8 a8 a-8 f#8 e8 a-8 o4 {a->b}16 b16 o5 {e>e}16 a-16 {a>e}8 r16 {e>c#}16 r8 {e>c#}8 r8 {e>c#}8 {a>e}8 {a>e}8 {a->e}8 r16 {eb}16 r8 {eb}8 r8 {eb}8 r16 {a->e}16 r16 {a->e}16 {f#>e-}8 {f#>e-}8 {f>d}8 {e>c#}8 r8 {eb}8 r8 {ea-}8 {e-a}8 {f#b}8 {b>e-}8 {a->e}8 r8 b8. o4 b8.
B @11 v8 o2 e8 {e>b}8 f#16 a-16 r16 e16 r16 e16 b8 r16 c#8 o1 b16 o2 e-8 e-8 f#16 b16 r16 e-16 r16 e-16 {b>f#b}8 r16 {c#>f#b}8 o1 b16 o2 f#8 o3 b16 o2 f#16 a16 b16 r16 f#16 r16 e-16 b8 r16 o1 b8 o2 e-16 e8 e8 a-16 b16 o3 b-16 o2 {e>b}16 r16 {e>gb-}16 {b>a-b}16 o1 b16 o3 {e-g}16 o2 {e>ea-}8 o1 b16 o2 e8 {e>b}8 a-16 b16 r16 e16 r8 e8 r16 e16 c#16 o1 b16 o2 e8 e8 a16 o3 c#16 r16 o2 {e>a-}16 o3 a8 o2 {e>e-a-}16 o3 {ea}16 r16 o2 {e>ce}16 {c#>c#}16 o1 {a>a}16 o2 f#8 o1 {b>>b}8 o2 a16 b16 r16 o1 b16 o2 e-8 o1 b8 o2 a16 b16 r16 o1 b16 o2 e16 e16 r16 f#16 r16 a-8 e16 o3 b16 o2 e16 b8 b16 c#8 e-16 e16 r8 e16 b16 r8 b16 f16 r8 f16 b16 r16 o3 f16 o2 b16 f#16 r8 f#16 o3 c#16 r8 c#16 o2 e16 r8 e16 o3 c16 r16 e16 c16 o1 b16 b16 o3 e-16 o2 f#16 o3 e-16 o2 f#16 o1 b16 o3 e-16 o2 c16 c16 o3 e-16 o2 f#16 o3 e-16 o2 f#16 c16 o3 e-16 o2 c#16 c#16 o3 e16 o2 a-16 o3 e16 o2 a-16 c#16 o3 e16 o1 b16 o2 d16 e16 b16 e16 a-16 b16 o3 d16 e16 e16 r16 o2 b16 r16 e8 r16 o3 d16 d16 r16 o2 b16 r16 e8 r16 a16 a16 e16 e16 a16 a16 o3 c#16 c#16 o2 b-8 r16 o3 b-16 g16 e16 c#16 o2 b-16 b8 b8 o3 e16 f#16 r16 o2 b16 r16 a16 o1 b16 o2 f#16 o1 b16 o2 e16 o1 b16 o2 a16 b8 b8 a16 b16 r16 f#16 e16 e16 o1 b16 o3 e16 r16 o2 b16 e16 b16 a16 a16 r16 o3 c#16 r8 o2 e8 a16 a16 r16 o3 c#16 r8 o2 e8 a-16 a-16 r16 b16 r8 e8 a-16 a-16 r16 b16 r8 o3 e8 o2 {b>b}8 {b>b}8 {b->b-}8 {a>a}8 r8 {a->a-}8 r16 e8 e16 b16 b16 r8 f#16 b16 r16 e16 r16 e16 r16 o3 e16 r16 o2 b16 o1 b16 o2 b16`,
  },
  wildbattle: {
    title: "Battle! (Wild Pokémon) (Pokémon)",
    text: `; Battle! (Wild Pokémon): Pokémon Diamond and Pearl (DS, 2006)
; G minor, 4/4 at 184. The wild battle theme, transcribed
; from the vgmusic.com MIDI: the lead on the synth lead
; voice, the riff on soft square, the bass on triangle,
; the kit on noise. Full form, the way the file plays it.
A t184 @12 v9 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 c8 r8 e8 r4 c8 g8 >c8 r8 <c8 g8 e8 c8 e8 g8 >c8 {<c#>c#}8 r4 {<c#f}8 r8 {<c#a-}8 r8 {<c#>c}8 {<c#>c#}8 r8 {<c#>c#}8 r8 {<c#a-}8 r8 {<c#f}8 <<a-8 >c8 r8 e8 r4 c8 g8 >c8 r8 <c8 g8 e8 c8 e8 g8 >c8 {<c#>c#}8 r4 {<c#f}8 r8 {<c#a-}8 r8 {<c#>c}8 {<c#>c#}8 r8 {<c#>c#}8 r8 {<c#a-}8 r8 {<c#f}8 <<a-8 >d8 r8 f#8 r4 d8 a8 >d8 r8 <d8 a8 f#8 d8 f#8 a8 >d8 {<e->e-}8 r4 {<e-g}8 r8 {<e-b-}8 r8 {<e->d}8 {<e->e-}8 r8 {<e->e-}8 r8 {<e-b-}8 r8 {<e-g}8 <<b-8 >d8 r8 f#8 r4 d8 a8 >d8 r8 <d8 a8 f#8 d8 f#8 a8 >d8 {<e->e-}8 r4 {<e-g}8 r8 {<e-b-}8 r8 {<e->d}8 {<e->e-}8 r8 {<e->e-}8 r8 {<e-b-}8 r8 {<e-g}8 <<b-8 {>gb->b-}8 {>gb->e-}8 {>gb->b-}8 {>gb->>e-}8 {>gb->b-}8 {>gb->e-}8 {>fa->>e-}8 {>e-g>b-}8 {b->e->e-}8 {b->e->b-}8 {b->e->>e-}8 {gb->>b-}8 {gb->>>e-}8 {gb->>>g}8 {gb->>>e-}8 {gb->>b-}8 {>c#f>c#}8 {>c#f>f}8 {>c#f>a-}4 {>fa->c#}8 {>fa->f}8 {>fa->>c#}4 {>a->c#>f}4 {>a->c#>e-}4 {>a->c>c#}4 {>a->c>f}4 {>gb->b-}8 {>fa->e-}8 {>e-g>b-}8 {>fa->>e-}8 {>gb->b-}8 {>gb->e-}8 {>c#gb->>e-}8 {>gb->b-}8 {>e-gb->e-}8 {>c#gb->b-}8 {>cgb->>e-}8 {>c#gb->b-}8 {>e-gb->>e-}8 {>e-gb->>g}8 {>e-gb->>e-}8 {>e-gb->b-}8 {>gb->b-}8 {>fa->e-}8 {>e-g>b-}8 {>fa->>e-}8 {>gb->b-}8 {>gb->e-}8 {>e-gb->>e-}8 {>fgb->b-}8 {>gb->e-}8 {>fgb->b-}8 {>e-gb->>e-}8 {>fgb->b-}8 {>gb->>e-}8 {>gb->>b-}8 {>gb->>e-}8 {>gb->b-}8 {>>fa->a-}8 {>>fa->c#}8 {>>fa->a-}8 {>>fa->>c#}8 {>>fa->a-}8 {>>fa->c#}8 {>>fa->>c#}8 {>>fa->a-}8 {>>f#a>a}8 {>>f#a>d}8 {>>f#a>a}8 {>>f#a>>d}8 {>>f#a>a}8 {>>f#a>d}8 {>>f#a>>d}8 {>>f#a>a}8 {>>gb->b-}8 {>>gb->e-}8 {>>gb->b-}8 {>>gb->>e-}8 {>>gb->b-}8 {>>gb->e-}8 {>>gb->b-}8 {>>gb->>e-}8 {>>gb->b-}8 {>>gb->e-}8 {>>gb->b-}8 {>>gb->>e-}8 {>>gb->b-}8 {>>gb->e-}8 {>>gb->>e-}8 {>>gb->b-}8 >>>c8 <f8 g8 c#8 e-8 <b-8 >c8 <g8 b-8 f8 a-8 e-8 f8 c#8 e-8 c8 >>c8 <f8 g8 c#8 e-8 <b-8 >c8 <g8 b-8 f8 a-8 e-8 f8 c#8 e-8 c8 >>e8 a8 >c8 <e8 a8 e8 f8 d8 e8 c8 d8 <b-8 >c8 <a8 b-8 g8 >e8 a8 >c8 <e8 a8 e8 f8 d8 e8 c8 d8 <b-8 >c8 <a8 b-8 g8 {<e>g}2. {<e>f}8 {<c>e}8 {<<g>>c}4. {<<g>g}2 ^8 {<f>a-}2. {<f>f#}8 {<c#>f}8 {<<a->>c#}4. {<<a->a-}2 ^8 {<f#>a}2. {<f#>g}8 {<d>f#}8 {<<a>>d}4. {<<a>a}2 ^8 r1 {<<a>>d}2 r2
B @13 v8 o6 c16 <b16 b-16 a16 b-16 a16 a-16 g16 a-16 g16 f#16 f16 f#16 f16 e16 e-16 e16 e-16 d16 c#16 d16 c#16 c16 <b16 >c16 <b16 b-16 a16 b-16 a16 a-16 g16 <<c8 g8 c8 g8 c8 g8 c8 g8 c8 g8 c4 g8 f8 e-8 g8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#4 a-8 g8 f8 a-8 c8 g8 c8 g8 c8 g8 c8 g8 c8 g8 c4 g8 f8 e-8 g8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#4 a-8 g8 f8 a-8 c8 <g8 >c8 g4. c8 g8 c8 <g8 >c8 f4 g4 f8 c#8 a-8 >e-8 c#4 <a-8 f8 a-8 c#8 a-8 >f8 c#4 <a-8 f8 a-8 c8 <g8 >c8 g4. c8 g8 c8 <g8 >c8 f4 g4 f8 c#8 a-8 >e-8 c#4 <a-8 f8 a-8 c#8 a-8 >f8 c#4 <a-8 f8 a-8 d8 <a8 >d8 a4. d8 a8 d8 <a8 >d8 g4 a4 g8 e-8 b-8 >f8 e-4 <b-8 g8 b-8 e-8 b-8 >g8 e-4 <b-8 g8 b-8 d8 <a8 >d8 a4. d8 a8 d8 <a8 >d8 g4 a4 g8 e-8 b-8 >f8 e-4 <b-8 g8 b-8 e-8 b-8 >g8 e-4 <b-8 g8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 a-8 c#8 >c#4 <a-8 c#8 >f4 <a-8 c#8 >f8 <a-8 >c#8 c8 <b-8 a-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 c8 g8 c8 g8 c8 g8 c8 g8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 b-8 e-8 b-8 >e-8 <b-8 e-8 b-8 >e-8 <b-8 e-8 b-8 >e-8 <b-8 c8 <b-8 >c4 g8 c8 g4 c8 g8 c8 c#8 a-8 c#8 a-4 c#4 a-8 c8 g8 c8 g4 c8 g8 c8 c#8 a-8 c#8 a-4 c#4 a-8 d8 a8 d8 a4 d8 a8 d8 e-8 b-8 e-8 b-4 e-4 b-8 d8 a8 d8 a4 d8 a8 d8 e-8 b-8 e-8 b-4 e-4 b-8 r1 r1 r1 r1 r1 r1 r1 r1
C @4 v9 o2 r1 r2 f16 e16 e-16 d16 e-16 d16 c#16 c8. g8 c8 g8 c8 g8 c8 g8 c8 g8 c4 g8 f8 e-8 g8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#4 a-8 g8 f8 a-8 c8 g8 c8 g8 c8 g8 c8 g8 c8 g8 c4 g8 f8 e-8 g8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 c#4 a-8 g8 f8 a-8 c8 <g8 >c8 g4. c8 g8 c8 <g8 >c8 f4 g4 f8 c#8 a-8 >e-8 c#4 <a-8 f8 a-8 c#8 a-8 >f8 c#4 <a-8 f8 a-8 c8 <g8 >c8 g4. c8 g8 c8 <g8 >c8 f4 g4 f8 c#8 a-8 >e-8 c#4 <a-8 f8 a-8 c#8 a-8 >f8 c#4 <a-8 f8 a-8 d8 <a8 >d8 a4. d8 a8 d8 <a8 >d8 g4 a4 g8 e-8 b-8 >f8 e-4 <b-8 g8 b-8 e-8 b-8 >g8 e-4 <b-8 g8 b-8 d8 <a8 >d8 a4. d8 a8 d8 <a8 >d8 g4 a4 g8 e-8 b-8 >f8 e-4 <b-8 g8 b-8 e-8 b-8 >g8 e-4 <b-8 g8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 a-8 c#8 >c#4 <a-8 c#8 >f4 <a-8 c#8 >f8 <a-8 >c#8 c8 <b-8 a-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 e-8 b-8 c8 g8 c8 g8 c8 g8 c8 g8 c#8 a-8 c#8 a-8 c#8 a-8 c#8 a-8 b-8 e-8 b-8 >e-8 <b-8 e-8 b-8 >e-8 <b-8 e-8 b-8 >e-8 <b-8 c8 <b-8 >c4 g8 c8 g4 c8 g8 c8 c#8 a-8 c#8 a-4 c#4 a-8 c8 g8 c8 g4 c8 g8 c8 c#8 a-8 c#8 a-4 c#4 a-8 d8 a8 d8 a4 d8 a8 d8 e-8 b-8 e-8 b-4 e-4 b-8 d8 a8 d8 a4 d8 a8 d8 e-8 b-8 e-8 b-4 e-4 b-8 c8 <g8 >c8 g4. c8 g8 c8 <g8 >c8 f4 g8 f8 c8 c#8 a-8 >f8 c#4 <a-8 f8 a-8 c#8 a-8 >c#8 <a-8 f8 c#8 a-8 >c#8 <d8 a8 >f#8 d4 <a8 f#8 a8 d8 a8 >d8 <a8 f#8 d8 a8 >d8 <d8 a8 >f#8 d4 <a8 f#8 a8 d8 a8 >d8 <a8 >d8 <f#8 a8 f#8
D @5 v5 o2 r1 r1 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r8. c16 r8. c16 r16 c16 r16 c16 r4. r16 c16 r4. r16 c16 r1 r1 r16 c8 r1 r1 r1 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16
E @12 v5 o3 r1 r1 {g>c}8 r4 {g>g}8 r4 {a->f}8 r2 r8 {g>c}8 r4. {a->c#}8 r4 {a->a-}8 r4 {>c#g}8 r2 r8 {a->c#}2 {g>c>c}8 r4 {g>g>g}8 r4 {a->f>f}8 r2 r8 {g>c>c}8 r4. {a->c#>c#}8 r4 {a->a->a-}8 r4 {>c#g>c#g}8 r2 r8 {a->c#>c#>c#}2 {>e>c}2 ^8 {>cg}8 {>e>c}8 {>g>g}8 {>g>f}8 {>f>e}8 {>e>d}8 {>d>c}8 {>g>f}8 {>f>e}8 {>g>f}8 {>>cg}8 {>>c#a-}1 ^1 {>e>c}2 ^8 {>cg}8 {>e>c}8 {>g>g}8 {>g>f}8 {>f>e}8 {>e>d}8 {>d>c}8 {>g>f}8 {>f>e}8 {>e>d}8 {>d>c}8 {>c#b-}1 ^2. {>f>c#}4 {>f#>d}2 ^8 {>da}8 {>f#>d}8 {>a>a}8 {>a>g}8 {>g>f#}8 {>f#>e}8 {>e>d}8 {>a>g}8 {>g>f#}8 {>a>g}8 {>>da}8 {>>e-b-}1 ^1 {>f#>d}4. {>da}4. {>f#>d}8 {>a>a}8 {>a>g}8 {>g>f#}8 {>f#>e}8 {>e>d}8 {>a>g}8 {>g>f#}8 {>f#>e}8 {>e>d}8 {>e->c}1 ^2. {>g>e-}4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 {g>c}4. {>cg}4. {b->cf}4 {a->c#}1 {g>c}4. {>cg}4. {b->f}4 {>c#a-}1 {b>e}4. {>eb}4. {>dea}4 {>cf}1 {b>e}4. {>eb}4. {>da}4 {>f>c}2. {>f#>e-}4 r1 r1 r1 r1 r1 r1 r1 r1`,
  },
  trainerbattle: {
    title: "Battle! (Trainer Battle) (Pokémon)",
    text: `; Battle! (Trainer Battle): Pokémon Diamond and Pearl (DS, 2006)
; F minor, 4/4 at 190. The trainer battle theme,
; transcribed from the vgmusic.com MIDI: an eleven-bar
; intro, then the loop the battle settles into, marked
; with L. Lead on synth lead, bass on triangle, kit on
; noise.
A t190 @12 v13 o7 r1 c8 <b16 >c16 c#4. c16 c#16 d4 e-8 d16 e-16 e4. e-16 e16 f4 <<c8 r4 c8 r4 c8 r8 c8 r8 <g8 r8 >c8 c#8 <b-8 >c#8 c8 r4 c8 r4 c8 r8 c8 r8 <g8 r8 >c8 c#8 e-8 e8 g8 r4 g8 r4 g8 r8 g8 r8 c8 r8 g8 a-8 f8 a-8 g8 r4 g8 r4 g8 r8 g8 r8 c8 r8 g8 a-8 b-8 b8 L {<<ce}1 {<<<b->f}1 {<<eg}1 {<<df}1 {<<ce}1 {<<<b->f}1 {<<eg}1 {<<fb-}2 {<<fa}4 {<<fb-}4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 c1 ^2 <b-8. >c8. <b-8 a1 f1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 >>c4. c#4 c8 <b-8 >c#8 c4. c#4 c8 <b-8 >c#8 c4. c#4 c8 <b-8 >c#8 c4. c#4 c8 <b-8 >c#8 c4. c#4 c8 <b-8 >c#8 c8 c#8 e-8 f8 f#8 c8 c#8 <b-8 r1 r1 r1 r1 r1 r1 r1 r1
B @13 v9 o4 r1 r1 b-16 a16 a-16 g16 a-16 g16 f#16 f16 f#16 f16 e16 e-16 e16 e-16 d16 c#16 <c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 L r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 >d16 r16 d16 r16 d16 r4. r16 d16 r8 e16 f2 d2 e16 r16 e16 r16 e16 r4. r16 e16 r8 f16 g2 e2 f16 r16 f16 r16 f16 r4. r16 f16 r8 g16 a-2 f2 g16 r16 g16 r16 g16 r4. r16 g16 r8 a16 b-2 g4 b-4 {ca>c}1 {fa}1 {cfa>c}1 {ca>cf}1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 >f4. f#4 f8 e-8 f#8 f4. f#4 f8 e-8 f#8 f4. f#4 f8 e-8 f#8 f4. f#4 f8 e-8 f#8 <<c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8 c8 f8 a-8 g8 c8 g8 c#8 f8
C @4 v12 o4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 c16 r16 <g16 r16 g16 r16 >c16 r16 <g16 r16 g16 r16 >c16 r16 <g16 r1 r16 >c#16 r16 <a-16 r16 a-16 r16 >c#16 r16 <a-16 r16 a-16 r16 >c#16 r16 <a-16 r1 r16 b-16 r16 f16 r16 f16 r16 b-16 r16 f16 r16 f16 r16 b-16 r16 f16 r1 r16 >c#16 r16 <a-16 r16 a-16 r16 >c#16 r16 <a-16 r16 a-16 r16 >c#16 r16 <a-16 r1 r16 >c16 r16 <g16 r16 g16 r16 >c16 r16 <g16 r16 g16 r16 >c16 r16 <g16 r1 r16 >c#16 r16 <a-16 r16 a-16 r16 >c#16 r16 <a-16 r16 a-16 r16 >c#16 r16 <a-16 r1 r16 >e-16 r16 <b-16 r16 b-16 r16 >e-16 r16 <b-16 r16 b-16 r16 >e-16 r16 <b-16 r1 r16 >f#16 r16 c#16 r16 c#16 r16 f#16 r16 c#16 r16 c#16 r16 f#16 r16 c#16 r2 r16 <f4 <f4 r2 >f#4 <f#4 r2 >a-4 <a-4 r2 >b-4 <b-4 r2 >f4 <f4 r2 >f#4 <f#4 r2 >a-4 <a-4 r2 >b-4 <b-4 >c4 r1 r1 r1 r1 r1 r1 r1 r2. >c1 ^2 <g4. >c16 <g16 >c1 ^2 <g2
D @5 v6 o2 r1 r1 c16 r8. c16 r8. c16 r8. c4 c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r16 c16 r16 c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r16 c16 r16 c16 r8. c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 L c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r8. c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r4. r16 c16 r4. r16 c16 r8. c16 r8. c16 r8. c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r1 r1 r1 r1 r1 r1 r1 r16 c16 r8. c16 r8. c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r8. c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16
E @8 v8 o6 r1 e8 e-16 d16 e-8 d16 c#16 d8 c#16 c16 c#8 c16 <b16 >c8 <b16 b-16 b8 b-16 a16 b-8 a16 a-16 a8 a-16 g16 <g8 r4 g8 r4 g8 r8 g8 r4. g8 a-4. g8 r4 g8 r4 g8 r8 g8 r4. g8 a-4. >c8 r4 c8 r4 c8 r8 c8 r4. c8 c#4. c8 r4 c8 r4 c8 r8 c8 r4. c8 c#4. L <<g4. >c4. g2 f4 e4 c8 d8 c16 r8 d16 e2 d16 r8 e16 f4 a-4 g4 f4 <g4. >c4. g2 f4 e4 c8 d8 c16 r8 d16 e2 g16 r8 a16 b-2 a4 b-4 <g16 r8 e4 ^16 >c8 r16 <g4 ^16 >e16 r8 c2. ^16 <b-16 r8 f4 ^16 >d16 r8 <b-4 ^16 >f16 r8 d2. ^16 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1`,
  },
  dialgapalkia: {
    title: "Battle! (Dialga / Palkia) (Pokémon)",
    text: `; Battle! (Dialga / Palkia): Pokémon Diamond and Pearl (DS, 2006)
; C minor, 4/4 at 180. The legendary battle at the top
; of Mt. Coronet, transcribed from PsytroniX's MIDI
; (vgmusic.com): the opening statement of the arrangement,
; with every part the transcription carries. Lead on
; synth lead, the figure on strings, bass on triangle,
; kit on noise. E, F and G are the three string parts,
; all on strings; H is the trumpet, on the synth brass
; (the table has no trumpet sample); I is the timpani,
; on marimba, the table's struck pitched voice, each hit
; capped at the next so the hits re-articulate. Volumes
; are set for the original's balance: the strings carry
; their share and the bass sits under them.
A t180 @12 v13 o6 c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-4 r1 r1 r1 r2. r8 <g4 a-4 g4 >c#4 c4 <a2 a-4. r1 r2. r8 >c4 c#4 c4 f#4 f4 e2 e-4 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. r8 >>c8 <g8 e8 g8 >c2 ^8 <g8 e8 g8 >c2 ^8 <g8 e8 g8 >c2 ^8 <g8 e8 g8 r1 r1 r1 r1 r1 r2. <<c8 e-8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 a-8 e-8 c8 e-8 >c8 <g8 e8 g8
B @8 v14 o5 c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-8 >c#8 <a-8 f8 a-8 f8 a-8 >c#8 <a-4 r1 r1 r1 r1 r1 r1 r1 r1 r1 r2. r8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g4 r1 r1 r1 r1 r1 r1 >>c4. e2 c4. e2. c4. e2 c#4. f2. c4. e2 <b4. >e-2 ^8 <c4 c#4 f#2 f4 d2 f4 c#1 c1 r2 <c#2 c4 <a2 >c4 c#2 <c#8 f8 a-8 >c#8 d2 <c8 g8 b8 >d8 e1 ^1 ^1 ^2 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 r1 >c8 c#8 <b-8 >c#8 c4. c#8 <b-8 >c#8 c4. c#8 e-8 f8 e-8 c#8 c8 <b-8 a-8 a8 f#8 a8 a-4. a8 f#8 a8 a-4. a8 b8 >c#8 <b8 a4 b8 >c8 c#8 <b-8 >c#8
C @4 v3 o2 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 <b-8 >e-8 <b-8 >e-8 <b-8 >e-8 <b-8 >e-8 <b-8 >e-8 <b-8 >e-8 <b-8 >e-8 <b-8 >e-8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 a-8 f8 e8 c#8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c8 e8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c8 e8 c8 e8 c8 e8 c8 e8 <b8 >e-8 <b8 >e-8 <b8 >e-8 <b8 >e-8 c8 e8 c8 e8 c8 e8 c8 e8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c8 e8 c8 e8 c8 e8 c8 e8 <b8 >e-8 <b8 >e-8 <b8 >e-8 <b8 >e-8 c8 e8 c8 e8 c8 e8 c8 e8 c#8 f8 c#8 f8 c#8 f8 c#8 f8 c8 e8 c8 e8 c8 e8 c8 e8 <b8 >e-8 <b8 >e-8 c8 e8 g8 b8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 >c8 <g8 e8 g8 e8 g8 >c8 <g8 >f8 d8 <b8 a-8 f#8 f8 d8 c#8 c8 c#8 <b-8 >c#8 c4. c#8 <b-8 >c#8 c4. c#8 e-8 f8 e-8 c#8 c8 <b-8 a-8 a8 f#8 a8 a-4. a8 f#8 a8 a-4. a8 b8 >c#8 <b8 a4 b8 >c8 c#8 <b-8 >c#8 c4. c#8 <b-8 >c#8 c4. c#8 e-8 f8 e-8 c#8 c8 <b-8 a-8 a8 f#8 a8 a-4. a8 f#8 a8 a-4. a8 b8 >c#8 <b8 a4 b8 >c8 c#8 <b-8 >c#8 c4. c#8 <b-8 >c#8 c4. c#8 e-8 f8 e-8 c#8 c8 <b-8 a-8 a8 f#8 a8 a-4. a8 f#8 a8 a-4. a8 b8 >c#8 <b8 a4 b8 >c8 c#8 <b-8 >c#8
D @5 v10 o2 r1 r1 r1 r2. r8 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r16 c16 r4. r16 c16 r4. r16 c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8. c16 r8.
E @8 v15 o4 c1 ^1 ^1 ^1 ^1 ^1 c#1 ^1 ^1 ^1 a-1 c#1 <c4 c#4 c4 g4 f#4 d2 c#4 e-2. ^8 d16 c#16 c1 >c4 c#4 c4 g4 f#4 d2 c#4 e-1 e1 ^1 ^1 <g1 ^1 a-4 g4 f4. e8 f4 g4 a-8 b-8 >c#8 <b-8 >c1 ^1 <f4 g4 f4. e8 f8 g8 b-8 >c#8 <a-8 b-8 >c#8 f8 g1 ^1 <c1 c#1 c1 <b1 >c1 c#1 c1 <b1 >c1 c#1 c1 <b2. ^8 >g1 ^1 ^1 ^1 ^2 ^8 >c1 ^1 ^2 <a-1 ^1 ^2 >c1 ^1 ^2 <a-1 ^1 ^2 >c1 ^1 ^2 <a-1 ^1 ^2 >c2
F @8 v15 o3 g1 ^1 ^1 ^1 ^1 ^1 a-1 ^1 ^1 ^1 >f1 <a-1 <g4 a-4 g4 >c#4 c4 <a2 a-4 b-2. ^8 a16 a-16 g1 >>g4 a-4 g4 >c#4 c4 <a2 a-4 b-1 b1 >c1 ^1 <c1 ^2. ^8. <b16 >c#4 e-4 f4. g8 a-4 b-4 >c#8 <b-4 a-8 g1 e1 c#2 ^8 e-8 f8 g8 a-4 b-4 >c#8 <b-4 >c#8 c1 e1 <<g1 a-1 g1 f#1 g1 a-1 g1 f#1 g1 a-1 g1 f#1 ^1 ^1 ^1 ^1 ^2 g1 ^1 ^2 e-1 ^1 ^2 g1 ^1 ^2 e-1 ^1 ^2 g1 ^1 ^2 e-1 ^1 ^2 g2
G @8 v13 o4 c1 ^1 ^1 ^1 ^1 ^1 c#1 ^1 ^1 ^1 {c#a-}1 c#2. ^8. r16 g4 a-4 g4 >c#4 c4 <a2 a-4 b-2. ^8 a16 a-16 g1 ^4 a-4 g4 >c#4 c4 <a2 a-4 b-1 b1 >c1 ^1 <c1 ^2. ^8. r16 {<b>c#}16 c#8. e-4 f4. g8 a-4 b-4 >c#8 <b-4 a-8 g1 e1 c#2 ^8 e-8 f8 g8 a-4 b-4 >c#8 <b-4 >c#8 c1 e1 <<g1 a-4 r2. g1 f#4 r2. >>c4 c#4 f#2 f4 d2 f4 c#1 c1 <c4 c#4 f#2 f4 d2 f4 f#1 g2 ^8 r4. e1 ^1 ^1 ^2 r1 c1 ^1 ^2 <a-1 ^1 ^2 >c1 ^1 ^2 <a-1 ^1 ^2 >c1 ^1 ^2 <a-1 ^1 ^2 >c2
H @16 v15 o3 e1 ^1 ^1 ^1 ^1 ^1 f1 ^1 ^1 ^1 >c#1 <f1 r1 r1 r1 r1 a4 b-4 a4 >e4 e-4 <b2 a-4 >c1 c#1 c1 ^1 r1 r1 r1 r1 r1 r1 r1 r1 e1 >c1 <<e1 f4 r2. e1 e-4 r2. r8 >g4 a-4 >c#4. c4 <a2 >c4. <a-1 g2. ^8 c4 c#4 f#2 f4 d2 f4 f#1 g2 ^8 r4 r16 c1 ^1 ^1 ^2 ^16 r1 <e1 ^1 ^2 c1 ^1 ^2 e1 ^1 ^2 c1 ^1 ^2 e1 ^1 ^2 c1 ^1 ^2 e2
I @14 v12 o3 r1 r1 r1 r1 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2 c2. c2. c2. c2. c2. c2. c2. c2. c2. c2. c2. c2. c2. r4 c2. c2. c2. c2. c2. c2. c2. c4`,
  },
  goldenrod: {
    title: "Goldenrod City (Pokémon)",
    text: `; Goldenrod City: Pokémon HeartGold and SoulSilver (DS, 2009)
; 4/4 at 136. Johto's big city, transcribed from
; MetaKnightMK's HGSS MIDI (vgmusic.com): the Gold and
; Silver melody in its DS arrangement, all three parts
; on piano and cello, the way the other towns here play.
A t136 @11 v10 o5 r1 r1 r1 r1 r8 {c#f}16 r8. {<a->c#}16 r16 {<a->e-}16 r8. {<a->c}8. r16 {<f>c#}8 {<f>cc#}16 r16 {<fb-}8 {<fb->c}16 r16 {<fa-}4. ^16 r8. {<f#b-}16 r8. {<a->c#}16 r16 {<f#b-}16 r16 {c#b-}16 r16 {ca-}8 {<b->cf#a-}16 r16 {<b->f}8 {<b->cff#}16 r16 {ca-}8 {cfa-}16 r16 {<a->e-}4. ^16 r8. {<f>c#}4 ^16 r16 {<e->c}16 r8. {<a->e-}16 r4 r16 {<f>c#}16 r4 r16 {<e->c}16 {<db}16 {<c#b-}16 r16 {<ca-}4 r8 {<<b->f#}16 r4 r16 {<<b->f#}4 {<c#b-}4 {<ca-}16 r8. {<ca-}8. r16 {<c#b-}4 {<e->c}8. r16 c#4. {c#f}16 r8. c#4 ^16 r16 c4. {ce-}16 r8. c4 ^16 r16 <b-4. {b->c#}16 r8. b-4 ^16 r16 >c16 r8. <a-4 b-4 a-16 b-16 >c16 r16 c#4. {c#f}16 r8. c#4 ^16 r16 c4. {ce-}16 r8. c16 r16 e-16 c#16 c16 r16 <b-4. {b->c#}16 r8. b-4 ^16 r16 >c16 r8. <a-4 b-4 >c8. r1 r1 r1 r1 r16
B @11 v8 o4 c#16 r8 a-16 {>c#f}16 r8 a-16 <a-16 r8 >a-16 {>c#f}16 r8 a-16 e-16 r8 b-16 {>c#f#}16 b-16 r16 {>c#f#}16 <a-16 r8 >b-16 {>c#f#}16 r8 b-16 c#16 r8 a-16 {>c#f}16 r8 a-16 <a-16 r8 >a-16 {>c#f}16 r8 a-16 {e-b->c#f#}16 r4. r16 {<a->a>cf}4 {<a->a>ce-}4 c#16 a-16 r16 >c#16 f16 r8. <c16 a-16 r16 >c16 e-16 r8. <<b-16 >f16 r16 a-16 >c#16 r8. <<a-16 >e-16 r16 a-16 >c16 r8. <<f#16 >c#16 r16 f#16 b-16 r8. <e-16 >c#16 r16 f#16 b-16 r8. {<a->>c}16 r8. {<a->>c}16 e-16 r16 >c16 {<<b->>c#}16 <f16 r16 >c#16 {<c>e-}16 <a-16 r16 >e-16 <c#16 r8 a-16 {>c#f}16 r8. c16 r8 a-16 {>ce-}16 r8. <b-16 r8 >f16 {b->c#}16 r8. <a-16 r8 >e-16 {a->c}16 r8. <f#16 r8 >f16 {b->c#}16 r8. <e-16 r8 >f#16 {b->c#}16 r8. {<a->a->c}16 r8. {<a->a->c}16 r8. {<b->b->c#}16 r8. {c>ce-}16 r8. {f>c#}4. ^16 {a->f}16 r8. {f>c#}4 ^16 {e->c}4. r16 {a->e-}16 r8. {e->c}4 ^16 {c#b-}4. r16 {f#>c#}16 r8. {c#b-}4 ^16 {a->c}16 r8. {e-a-}8. r16 {e-b-}8. r16 {e->c}8. r4 f16 {>c#f}16 f16 r16 {>c#f}16 r8. f16 {>c#f}16 f16 r16 {>c#f}16 r8. e-16 {>ce-}16 e-16 r16 {>ce-}16 r8. e-16 {a->c}16 e-16 r16 {a->c}16 r8. c#16 {f#b-}16 c#16 r16 {f#b-}16 r8. f16 {b->c#}16 f16 r16 {b->c#}16 {a->c}8 r8 {e-a-}4 {fb-}4 {e->c}4 c#16 r8 a-16 {>c#f}16 r8 a-16 <a-16 r8 >a-16 {>c#f}16 r8 a-16 e-16 r8 b-16 {>c#f#}16 b-16 r16 {>c#f#}16 <a-16 r8 >b-16 {>c#f#}16 r8 b-16 c#16 r8 a-16 {>c#f}16 r8 a-16 <a-16 r8 >a-16 {>c#f}16 r8 a-16 {e-b->c#f#}16 r4. r16 {<a->a>cf}4 {<a->a>ce-}4
C @9 v9 o4 c#16 r4. r16 <a-16 r4. r16 >e-16 r4. r16 <a-16 r4. r16 >c#16 r4. r16 <a-16 r4. r16 >e-16 r4. r16 <a-4 <a-16 b-16 r16 >c16 c#16 r8 c#16 f16 r8 c#16 c16 r8. a-16 r8 c16 <b-16 r8. >b-16 r8 <b-16 a-16 r8. >a-16 r8 <a-16 f#16 r8. >f#16 r8 c#16 e-16 r8. b-16 r8 e-16 <a-16 r8. a-16 r8. b-16 r8. a-16 b-16 r16 >c16 c#16 r8 c#16 f16 r8 c#16 c16 r8. a-16 r8 c16 <b-16 r8. >b-16 r8 <b-16 a-16 r8. >a-16 r8 <a-16 f#16 r8. >f#16 r8 c#16 e-16 r8. b-16 r8 e-16 <a-16 r8. a-16 r8. b-16 r8. a-16 b-16 r16 >c16 c#16 r8 c#16 f16 r8 c#16 <a-16 r8 >c#16 f16 r8 c#16 c16 r8. a-16 r8 c16 <a-16 r8. >a-16 r8 <a-16 b-16 r8. >f#16 r8 <b-16 f#16 r8. >f#16 r8 e-16 <a-16 r8. a-16 r8. b-16 r8. a-16 b-16 r16 >c16 c#16 r8 c#16 f16 r8 c#16 <a-16 r8 >c#16 f16 r8 c#16 c16 r8. a-16 r8 c16 <a-16 r8. >e-16 r8 <a-16 b-16 r8. >f#16 r8 c#16 <f#16 r8. >f#16 r8 c#16 <a-16 r8. a-16 r8. b-16 r8. a-16 b-16 r16 >c16 >c#16 r4. r16 <a-16 r4. r16 >e-16 r4. r16 <a-16 r4. r16 >c#16 r4. r16 <a-16 r4. r16 >e-16 r4. r16 <a-4 r4`,
  },
  newbark: {
    title: "New Bark Town (Pokémon)",
    text: `; New Bark Town: Pokémon HeartGold and SoulSilver (DS, 2009)
; D major, 4/4 at 100. The town where the Johto games
; start, transcribed from the vgmusic.com MIDI: the
; Gold and Silver melody HeartGold and SoulSilver kept.
; A one-bar intro, then the loop, marked with L.
A t100 @11 v10 o5 r2. d8 e8 L f#4 a4 g8 f#8 e8 g8 f#4. d8 <a4. g16 a16 b4 >d4 e8 d8 c#8 d8 e4. f#8 e4 r8 d16 e16 f#4 a4 b-8 a8 g8 b-8 a4. >c#8 d4. <e16 f#16 g4. a8 b2 a4. g16 f#16 e4 r1 r1 r1 r1 r1 r1 r1 r1 r8 d16 e16
B @11 v8 o4 r1 L f#16 r16 d16 r16 a8 d16 r16 f#16 r16 d16 r16 b-8 g16 r16 f#16 r16 d16 r16 b8 f#16 r16 f#16 r16 d16 r16 >c8 <f#16 r16 <b16 r16 g16 r16 >d8 <g16 r16 g16 r16 f#16 r16 >e8 <a-16 r16 b16 r16 g16 r16 >g8 f#8 r2 f#16 r16 d16 r16 a8 d16 r16 f#16 r16 d16 r16 b-8 g16 r16 f#16 r16 d16 r16 b8 d16 r16 f#16 r16 d16 r16 >c8 <f#16 r16 <b16 r16 g16 r16 >e8 <g16 r16 a16 r16 f#16 r16 >e-8 <a-16 r16 a16 r16 f#16 r16 >e8 <b16 r1 r1 r1 r1 r1 r1 r1 r1 r2 r16
C @9 v9 o5 r1 r1 r1 r1 r1 r1 r1 r1 r1 d8 <b8 >d8 f#4 g4 d8 c#8 <a8 >c#8 g4 a4 e8 d8 <b8 >d8 f#4 g4 d8 c#8 <a8 >c#8 g4 a4 b8 d8 <b8 >d8 f#4 g4 d8 c#8 <a8 >c#8 g4 a4 e8 d8 <b8 >d8 f#4 g4 d8 c#8 <a8 >c#8 g4 a4 b8`,
  },
};

/* ---------- MML parser ---------- */

// The subset, whole: one line per channel, starting with its
// letter A-L. Notes a-g, # or + sharp, - flat, an optional length
// (1, 2, 4, 8, 16) and dots; r rests; ^ ties the next length onto
// the last note; o sets the octave, < and > move it; l sets the
// default length; v volume 0-15; @ instrument; t tempo; [ ]n
// repeats a passage; L marks where the loop restarts (everything
// before it plays once, as an intro). { } sounds its notes
// together, as one chord with one length: {ceg}4. Inside the
// braces only note letters, accidentals, and < > octave steps
// (local to the chord) may appear, and a tone may carry a
// length of its own, ties and all: {c2.^16 e}8 sounds c for
// 13 steps and e for 2, and the next note starts 2 steps on.
// That is how a note that starts while another still sounds
// keeps its place. ; starts a comment.
// Lengths land on a 16th-note grid: that grid is the single source
// of truth for time, which is what lets the grid view and the text
// stay two views of one song.

const NOTE_PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const PC_NAME = ["c", "c#", "d", "e-", "e", "f", "f#", "g", "a-", "a", "b-", "b"];
const LENGTH_STEPS = { 1: 16, 2: 8, 4: 4, 8: 2, 16: 1 };

function tokenizeMML(body, letter, errors) {
  const tokens = [];
  let i = 0;
  const fail = (msg) => errors.push(`Channel ${letter}: ${msg}`);
  while (i < body.length) {
    const ch = body[i];
    if (ch === " " || ch === "\t" || ch === "|") { i++; continue; }
    if (ch === ";") break;
    if (ch === "[") { tokens.push({ k: "[" }); i++; continue; }
    if (ch === "]") {
      i++;
      let n = "";
      while (i < body.length && /\d/.test(body[i])) n += body[i++];
      tokens.push({ k: "]", n: n ? parseInt(n, 10) : 2 });
      continue;
    }
    if (ch === "<" || ch === ">") { tokens.push({ k: ch }); i++; continue; }
    if (ch === "L") { tokens.push({ k: "L" }); i++; continue; }
    if (ch === "{") {
      // A chord: the notes inside the braces sound together and
      // share the one length written after the closing brace,
      // which is also how far the channel moves on. A tone may
      // carry its own length (with ^ ties) right after its
      // letter, and then sounds for that long instead.
      // < and > inside step the octave for the notes after them
      // in that chord only; the channel's octave is untouched.
      i++;
      const tones = [];
      let off = 0, closed = false;
      while (i < body.length) {
        const c = body[i];
        if (c === "}") { closed = true; i++; break; }
        if (c === " " || c === "\t") { i++; continue; }
        if (c === "<") { off--; i++; continue; }
        if (c === ">") { off++; i++; continue; }
        const nc = c.toLowerCase();
        if (NOTE_PC[nc] !== undefined) {
          i++;
          let acc = 0;
          if (body[i] === "#" || body[i] === "+") { acc = 1; i++; }
          else if (body[i] === "-") { acc = -1; i++; }
          let lens = null;
          const own = readLength(body, () => i, (v) => { i = v; });
          if (own) {
            lens = [own];
            while (body[i] === "^") {
              i++;
              const more = readLength(body, () => i, (v) => { i = v; });
              if (more) lens.push(more);
              else fail("a ^ inside a chord needs a length after it");
            }
          }
          tones.push({ pc: NOTE_PC[nc], acc, off, lens });
          continue;
        }
        fail(`"${c}" cannot sit inside a chord`);
        i++;
      }
      if (!closed) { fail("a { is never closed"); continue; }
      if (!tones.length) { fail("a chord needs a note inside its braces"); continue; }
      const len = readLength(body, () => i, (v) => { i = v; });
      tokens.push({ k: "chord", tones, len });
      continue;
    }
    if (ch === "}") { fail("a } with no {"); i++; continue; }
    if (ch === "^") {
      i++;
      const len = readLength(body, () => i, (v) => { i = v; });
      tokens.push({ k: "^", len });
      continue;
    }
    const cmd = ch.toLowerCase();
    if (cmd === "t" || cmd === "v" || cmd === "o" || cmd === "l" || ch === "@") {
      i++;
      let n = "";
      while (i < body.length && /\d/.test(body[i])) n += body[i++];
      let dots = 0;
      while (body[i] === ".") { dots++; i++; }
      if (!n) { fail(`"${ch}" needs a number after it`); continue; }
      tokens.push({ k: ch === "@" ? "@" : cmd, n: parseInt(n, 10), dots });
      continue;
    }
    if (NOTE_PC[cmd] !== undefined || cmd === "r") {
      i++;
      let acc = 0;
      if (body[i] === "#" || body[i] === "+") { acc = 1; i++; }
      else if (body[i] === "-") { acc = -1; i++; }
      const len = readLength(body, () => i, (v) => { i = v; });
      tokens.push({ k: cmd === "r" ? "r" : "n", pc: NOTE_PC[cmd], acc, len });
      continue;
    }
    fail(`I do not know "${ch}"`);
    i++;
  }
  return tokens;
}

// Reads "4", "8.", "2.." after a note. Returns {n, dots} or null
// when the note carries no length of its own.
function readLength(body, get, set) {
  let i = get();
  let n = "";
  while (i < body.length && /\d/.test(body[i])) n += body[i++];
  let dots = 0;
  while (body[i] === ".") { dots++; i++; }
  set(i);
  if (!n && !dots) return null;
  return { n: n ? parseInt(n, 10) : null, dots };
}

function lengthSteps(len, def, warnings, letter) {
  const n = len ? (len.n ?? def.n) : def.n;
  const dots = len ? len.dots : def.dots;
  const base = LENGTH_STEPS[n];
  if (base === undefined) {
    warnings.push(`Channel ${letter}: length ${n} is not one of 1, 2, 4, 8, 16; read as a quarter`);
    return 4 * (dots ? 1.5 : 1);
  }
  const steps = base * (dots === 1 ? 1.5 : dots === 2 ? 1.75 : 1);
  if (!Number.isInteger(steps)) {
    warnings.push(`Channel ${letter}: a dotted length fell between steps and was rounded`);
    return Math.max(1, Math.round(steps));
  }
  return steps;
}

// Repeats are expanded before the linear pass, so the note builder
// never has to think about them.
function expandTokens(tokens, depth, errors, letter) {
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.k === "[") {
      let d = 1, j = i + 1;
      while (j < tokens.length && d > 0) {
        if (tokens[j].k === "[") d++;
        if (tokens[j].k === "]") d--;
        j++;
      }
      if (d > 0) { errors.push(`Channel ${letter}: a [ is never closed`); return out; }
      const closer = tokens[j - 1];
      if (depth >= 4) {
        errors.push(`Channel ${letter}: repeats nested too deep`);
        return out;
      }
      const inner = expandTokens(tokens.slice(i + 1, j - 1), depth + 1, errors, letter);
      for (let r = 0; r < closer.n; r++) out.push(...inner);
      i = j;
      continue;
    }
    if (tok.k === "]") { errors.push(`Channel ${letter}: a ] with no [`); i++; continue; }
    out.push(tok);
    i++;
  }
  return out;
}

function parseSong(text) {
  const errors = [], warnings = [];
  const lines = text.split("\n");
  const header = [];
  const bodies = new Map();
  let seenChannel = false;
  for (const raw of lines) {
    const m = raw.match(/^\s*([A-L])\s+(.*)$/) || raw.match(/^\s*([A-L])\s*$/);
    if (m) {
      seenChannel = true;
      const letter = m[1];
      bodies.set(letter, (bodies.get(letter) || "") + " " + (m[2] || ""));
    } else if (!seenChannel) {
      header.push(raw);
    } else if (raw.trim() && !raw.trim().startsWith(";")) {
      warnings.push(`A line that is not a channel line was ignored: "${raw.trim().slice(0, 24)}…"`);
    }
  }
  if (!bodies.size) errors.push("No channel lines. Start a line with a letter, A to L, then the music.");

  let tempo = null, loopStep = null;
  const channels = [];
  for (const letter of [...bodies.keys()].sort()) {
    const tokens = expandTokens(
      tokenizeMML(bodies.get(letter), letter, errors), 0, errors, letter);
    const st = { oct: 4, def: { n: 4, dots: 0 }, vol: 12, inst: 1 };
    const notes = [];
    const ownLen = new Set();
    let step = 0, lastGroup = null;
    for (const tok of tokens) {
      if (tok.k === "t") {
        if (tempo === null) tempo = tok.n;
        else if (tempo !== tok.n) warnings.push(`Channel ${letter}: tempo ${tok.n} ignored, the song is already at ${tempo}`);
      } else if (tok.k === "v") {
        if (tok.n < 0 || tok.n > 15) { errors.push(`Channel ${letter}: volume ${tok.n} is outside 0-15`); }
        st.vol = Math.max(0, Math.min(15, tok.n));
      } else if (tok.k === "o") {
        if (tok.n < 1 || tok.n > 7) errors.push(`Channel ${letter}: octave ${tok.n} is outside 1-7`);
        st.oct = Math.max(1, Math.min(7, tok.n));
      } else if (tok.k === "l") {
        if (!LENGTH_STEPS[tok.n]) errors.push(`Channel ${letter}: default length ${tok.n} is not one of 1, 2, 4, 8, 16`);
        else st.def = { n: tok.n, dots: tok.dots || 0 };
      } else if (tok.k === "@") {
        if (tok.n < 0 || tok.n >= INSTRUMENTS.length) {
          errors.push(`Channel ${letter}: there is no instrument @${tok.n} (the table runs @0 to @${INSTRUMENTS.length - 1})`);
        } else st.inst = tok.n;
      } else if (tok.k === "<") st.oct = Math.max(1, st.oct - 1);
      else if (tok.k === ">") st.oct = Math.min(7, st.oct + 1);
      else if (tok.k === "L") {
        if (loopStep === null) loopStep = step;
        else if (loopStep !== step) warnings.push(`Channel ${letter}: its L sits at a different step and was ignored`);
      } else if (tok.k === "r") {
        step += lengthSteps(tok.len, st.def, warnings, letter);
        lastGroup = null;
      } else if (tok.k === "^") {
        // A tie extends the last event, one note or a whole
        // chord, and the cursor moves on with it. Chord tones
        // that carry their own length keep it: the tie belongs
        // to the chord's shared length.
        if (lastGroup) {
          const extra = lengthSteps(tok.len, st.def, warnings, letter);
          for (const n of lastGroup) if (!ownLen.has(n)) n.len += extra;
          step += extra;
        } else warnings.push(`Channel ${letter}: a ^ tie with no note before it`);
      } else if (tok.k === "n") {
        const len = lengthSteps(tok.len, st.def, warnings, letter);
        const midi = (st.oct + 1) * 12 + tok.pc + tok.acc;
        const note = { step, len, midi, inst: st.inst, vol: st.vol };
        notes.push(note);
        lastGroup = [note];
        step += len;
      } else if (tok.k === "chord") {
        const len = lengthSteps(tok.len, st.def, warnings, letter);
        const group = [];
        for (const tone of tok.tones) {
          const midi = (st.oct + 1 + tone.off) * 12 + tone.pc + tone.acc;
          const own = tone.lens
            ? tone.lens.reduce((sum, l) => sum + lengthSteps(l, st.def, warnings, letter), 0)
            : null;
          const note = { step, len: own ?? len, midi, inst: st.inst, vol: st.vol };
          if (own !== null) ownLen.add(note);
          notes.push(note);
          group.push(note);
        }
        lastGroup = group;
        step += len;
      }
      if (step > 8192) { errors.push(`Channel ${letter}: the song runs past 8192 steps`); break; }
    }
    notes.sort((a, b) => a.step - b.step || a.midi - b.midi);
    // A channel with no notes yet (a new song's empty line)
    // is kept, with the instrument, volume and octave it set,
    // so a note placed on its grid takes that voice. end is
    // where the channel's text runs to, rests included; steps
    // is where its last note stops.
    channels.push({
      letter, notes, end: step,
      inst: st.inst, vol: st.vol, oct: st.oct,
      steps: notes.reduce((mx, n) => Math.max(mx, n.step + n.len), 0),
    });
  }

  if (tempo === null) { tempo = 120; warnings.push("No tempo anywhere; playing at 120"); }
  if (tempo < 30 || tempo > 300) errors.push(`Tempo ${tempo} is outside 30-300`);
  // A song made here carries its length in its header, as
  // "; length: 128 steps", so its empty bars survive until
  // notes fill them. The catalogue songs carry no such line:
  // their length is where their last note stops, as always.
  let minSteps = 0;
  for (const l of header) {
    const lm = l.match(/^\s*;\s*length:\s*(\d+)\s*steps\b/i);
    if (lm) minSteps = Math.min(8192, Number(lm[1]));
  }
  const steps = Math.max(minSteps,
    channels.reduce((mx, c) => Math.max(mx, c.steps), 0));
  // A channel that stops early only by its own rests is
  // fine; the warning is for one whose text really ends
  // before the song does.
  // A song with a length header sets its own end, so a
  // channel that stops before it is a song in progress, not
  // a mistake.
  for (const c of channels) {
    if (!minSteps && c.notes.length && Math.max(c.end, c.steps) < steps) {
      warnings.push(`Channel ${c.letter} ends early, at step ${Math.max(c.end, c.steps)} of ${steps}`);
    }
  }
  if (!steps) errors.push("The channels hold no notes.");
  return {
    ok: errors.length === 0, errors, warnings, header,
    tempo, loopStep: loopStep ?? 0, steps, minSteps, channels,
  };
}

/* ---------- canonical text ---------- */

// The grid edits notes, not letters, so after a grid edit the text
// is rewritten from the notes: one line per channel, every length
// spelled out, octaves set absolutely when they change. What a
// person typed by hand is left exactly as typed until then.
const STEP_TOKENS = [[16, "1"], [12, "2."], [8, "2"], [6, "4."], [4, "4"], [3, "8."], [2, "8"], [1, "16"]];

function lengthChunks(steps) {
  const out = [];
  let rest = steps;
  while (rest > 0) {
    const [size, tok] = STEP_TOKENS.find(([s]) => s <= rest);
    out.push(tok);
    rest -= size;
  }
  return out;
}

function channelToMML(letter, ch, tempo, withTempo, loopStep = 0) {
  const parts = [letter];
  let curOct = null, curInst = null, curVol = null;
  let cursor = 0;
  const emitLen = (base, steps, tie) => {
    const chunks = lengthChunks(steps);
    let s = base + chunks[0];
    for (let i = 1; i < chunks.length; i++) s += tie ? `^${chunks[i]}` : ` ${base}${chunks[i]}`;
    return s;
  };
  // Notes are written out one onset at a time: everything that
  // starts on the same step is one event, spelled as a chord
  // when it holds more than one pitch. The event moves the
  // channel on to the next onset (or to its own end, if that
  // comes first, with a rest after). A tone that sounds longer
  // or shorter than that move carries its own length inside the
  // braces, so a note that starts while another still sounds
  // is written exactly where it is, and every note keeps its
  // own start and length through any number of rewrites.
  const sorted = [...ch.notes].sort((a, b) => a.step - b.step || a.midi - b.midi);
  // The loop point, when the song has one past its start, is
  // written as L on this line, so it survives the rewrite: it
  // counts as a boundary like an onset, so an event never
  // straddles it.
  const onsets = [...new Set(sorted.map((n) => n.step))];
  let loopLeft = loopStep > 0;
  const toLoop = () => {
    if (!loopLeft || cursor > loopStep) return;
    if (loopStep > cursor) {
      parts.push(emitLen("r", loopStep - cursor, false));
      cursor = loopStep;
    }
    parts.push("L");
    loopLeft = false;
  };
  onsets.forEach((step, oi) => {
    const group = sorted.filter((n) => n.step === step);
    const longest = Math.max(...group.map((n) => n.len));
    const gap = oi + 1 < onsets.length ? onsets[oi + 1] - step : Infinity;
    const toL = loopLeft && loopStep > step ? loopStep - step : Infinity;
    const adv = Math.min(gap, longest, toL);
    if (loopLeft && loopStep <= step) toLoop();
    if (step > cursor) {
      parts.push(emitLen("r", step - cursor, false));
      cursor = step;
    }
    const first = group[0];
    if (first.inst !== curInst) { parts.push(`@${first.inst}`); curInst = first.inst; }
    if (withTempo && tempo !== null) { parts.push(`t${tempo}`); tempo = null; }
    if (first.vol !== curVol) { parts.push(`v${first.vol}`); curVol = first.vol; }
    if (group.length === 1 && first.len === adv) {
      const oct = Math.floor(first.midi / 12) - 1;
      if (oct !== curOct) { parts.push(`o${oct}`); curOct = oct; }
      parts.push(emitLen(PC_NAME[first.midi % 12], adv, true));
    } else {
      // The chord's home octave is its lowest tone's; the tones
      // ascend from there, stepping octaves inside the braces.
      // The channel's own octave is the home octave afterwards:
      // in-brace steps are local, as the parser reads them.
      const baseOct = Math.floor(group[0].midi / 12) - 1;
      if (baseOct !== curOct) { parts.push(`o${baseOct}`); curOct = baseOct; }
      let inner = "", prevOct = baseOct;
      for (const n of group) {
        const oct = Math.floor(n.midi / 12) - 1;
        while (prevOct < oct) { inner += ">"; prevOct++; }
        while (prevOct > oct) { inner += "<"; prevOct--; }
        if (/[\d.]$/.test(inner)) inner += " ";
        inner += PC_NAME[n.midi % 12];
        if (n.len !== adv) inner += lengthChunks(n.len).join("^");
      }
      parts.push(emitLen(`{${inner}}`, adv, true));
    }
    cursor = step + adv;
  });
  toLoop();
  if (!ch.notes.length) {
    // An empty channel still says which voice it is, so a
    // new song's lines keep their instruments through every
    // rewrite until the first note lands.
    parts.push(`@${ch.inst ?? 1}`);
    if (withTempo && tempo !== null) parts.push(`t${tempo}`);
    parts.push(`v${ch.vol ?? 12}`, `o${ch.oct ?? 4}`);
  }
  return parts.join(" ");
}

function songToText(song) {
  const lines = [...song.header];
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  song.channels.forEach((ch, i) => {
    lines.push(channelToMML(ch.letter, ch, i === 0 ? song.tempo : null, i === 0,
      i === 0 ? song.loopStep || 0 : 0));
  });
  return lines.join("\n") + "\n";
}

/* ---------- samples ---------- */

// Loaded once, lazily, and decoded with a throwaway offline
// context so the buffers can serve every render. Each entry is
// [rootMidi, buffer]; a voice picks the nearest root and shifts.
const sampleSets = new Map();
let samplesPromise = null;
let samplesReady = false;

function loadSamples() {
  if (samplesPromise) return samplesPromise;
  const decoder = new OfflineAudioContext(1, 1, 44100);
  const jobs = [];
  // The one sample load reports itself to the corner loader,
  // registered here where the memoised promise is created:
  // its share is the fraction of files settled, and it
  // completes when the load does. The loader only observes;
  // the load below runs exactly as it did.
  const work = registerTask("loading samples");
  let settledFiles = 0;
  INSTRUMENTS.forEach((inst, idx) => {
    if (inst.kind !== "sample") return;
    sampleSets.set(idx, []);
    for (const [root, file] of inst.files) {
      jobs.push(
        fetch(AUDIO_BASE + file)
          .then((r) => { if (!r.ok) throw new Error(file); return r.arrayBuffer(); })
          .then((ab) => decoder.decodeAudioData(ab))
          .then((buf) => sampleSets.get(idx).push([root, shapeSample(decoder, buf, inst.name)]))
          .catch(() => { /* a missing sample silences its notes, nothing more */ })
      );
    }
  });
  for (const job of jobs) {
    job.then(() => {
      settledFiles += 1;
      work.update(jobs.length ? settledFiles / jobs.length : 1);
    });
  }
  samplesPromise = Promise.all(jobs).then(() => {
    for (const set of sampleSets.values()) set.sort((a, b) => a[0] - b[0]);
    samplesReady = true;
    work.complete();
  });
  samplesPromise.catch(() => work.fail("samples failed to load"));
  return samplesPromise;
}

/* ---------- voices ---------- */

function dutyWave(ctx, duty) {
  const N = 96;
  const real = new Float32Array(N + 1), imag = new Float32Array(N + 1);
  for (let k = 1; k <= N; k++) {
    real[k] = (2 / (Math.PI * k)) * Math.sin(2 * Math.PI * k * duty);
    imag[k] = (2 / (Math.PI * k)) * (1 - Math.cos(2 * Math.PI * k * duty));
  }
  return ctx.createPeriodicWave(real, imag);
}

// The NES triangle is not a smooth triangle: it is a 32-step,
// 4-bit staircase. Its wave is the DFT of that exact sequence.
function triWave(ctx) {
  const seq = [];
  for (let i = 0; i < 16; i++) seq.push(15 - i);
  for (let i = 0; i < 16; i++) seq.push(i);
  const N = seq.length, H = 16;
  const real = new Float32Array(H + 1), imag = new Float32Array(H + 1);
  for (let k = 1; k <= H; k++) {
    let re = 0, im = 0;
    for (let n = 0; n < N; n++) {
      const v = seq[n] / 7.5 - 1, a = (2 * Math.PI * k * n) / N;
      re += v * Math.cos(a);
      im += v * Math.sin(a);
    }
    real[k] = (2 / N) * re;
    imag[k] = (-2 / N) * im;
  }
  return ctx.createPeriodicWave(real, imag);
}

// A square wave whose odd harmonics roll off past a knee
// instead of running flat to the 96th partial: the shape of a
// sampled synth lead rather than an ideal pulse. knee is the
// harmonic where the rolloff reaches half strength.
function shapedWave(ctx, knee) {
  const N = 48;
  const real = new Float32Array(N + 1), imag = new Float32Array(N + 1);
  for (let k = 1; k <= N; k += 2) {
    imag[k] = -(4 / (Math.PI * k)) / (1 + (k / knee) * (k / knee));
  }
  return ctx.createPeriodicWave(real, imag);
}

// GB/NES noise is an LFSR bit-stream, not white noise: brighter
// and more metallic, and it loops like the hardware's does.
function noiseBuffer(ctx) {
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let lfsr = 0x7fff;
  for (let i = 0; i < len; i++) {
    const bit = ((lfsr ^ (lfsr >> 1)) & 1) * 2 - 1;
    data[i] = bit * 0.7;
    lfsr = (lfsr >> 1) | (((lfsr ^ (lfsr >> 1)) & 1) << 14);
    if (i % 3 === 2) data[i] = data[i - 1]; // hold samples: lowers the rattle
  }
  return buf;
}

function makeImpulse(ctx, seconds, decay) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  return buf;
}

const freqOf = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

function chipEnvelope(gain, t, dur, peak, attack = 0.004) {
  const p = gain.gain;
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(peak, t + attack);
  if (dur > 0.15) {
    // Stepped, the way the hardware envelopes step: a few flat
    // levels on the way down, never a smooth ramp.
    const steps = 4;
    for (let s = 1; s <= steps; s++) {
      p.setValueAtTime(peak * (1 - 0.07 * s), t + (dur * s) / (steps + 1));
    }
  }
  p.setValueAtTime(peak * 0.72, Math.max(t + attack, t + dur - 0.012));
  p.linearRampToValueAtTime(0, t + dur);
}

// A plucked envelope for a lead voice: the chip envelope's
// attack and release, but instead of holding near the peak
// it decays toward a low sustain, the way a picked string
// or a struck bar settles. sustain is the fraction of peak
// it settles to, reached within about 150 ms. Cynthia's
// soft square (@13) is the only voice that asks for it:
// its sources are an agogo and a guitar, and both decay.
function pluckEnvelope(gain, t, dur, peak, attack, sustain) {
  const p = gain.gain;
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(peak, t + attack);
  p.setTargetAtTime(peak * sustain, t + attack, 0.045);
  p.cancelAndHoldAtTime(Math.max(t + attack, t + dur - 0.012));
  p.linearRampToValueAtTime(0, t + dur);
}

function scheduleChip(ctx, out, kit, n, t, dur) {
  const inst = INSTRUMENTS[n.inst];
  const peak = (n.vol / 15) * 0.4;
  if (inst.kind === "noise") {
    const src = ctx.createBufferSource();
    src.buffer = kit.noise;
    src.loop = true;
    src.playbackRate.value = Math.pow(2, (n.midi - 76) / 12);
    const g = ctx.createGain();
    const p = g.gain;
    p.setValueAtTime(peak, t);
    p.exponentialRampToValueAtTime(0.001, t + Math.max(dur, 0.03));
    src.connect(g).connect(out);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
    return;
  }
  if (inst.kind === "lead") {
    // Shaped wave, a low-pass, a slower attack, and (on the
    // lead) a second oscillator a few cents off for body: the
    // sampled-synth character the pulse waves are too raw for.
    const g = ctx.createGain();
    if (inst.pluck) pluckEnvelope(g, t, dur, peak * (inst.level ?? 1), inst.attack ?? 0.004, inst.pluck);
    else chipEnvelope(g, t, dur, peak * (inst.level ?? 1), inst.attack ?? 0.004);
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = inst.cutoff;
    flt.Q.value = 0.4;
    const voice = (detune, trim) => {
      const o = ctx.createOscillator();
      o.setPeriodicWave(kit.waves[inst.wave]);
      o.frequency.value = freqOf(n.midi);
      o.detune.value = detune;
      const og = ctx.createGain();
      og.gain.value = trim;
      o.connect(og).connect(flt);
      o.start(t);
      o.stop(t + dur + 0.05);
    };
    if (inst.detune) { voice(-inst.detune, 0.72); voice(inst.detune, 0.5); }
    else voice(0, 1);
    flt.connect(g).connect(out);
    return;
  }
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(inst.kind === "tri" ? kit.tri : kit.duties[inst.duty]);
  osc.frequency.value = freqOf(n.midi);
  const g = ctx.createGain();
  if (inst.kind === "tri") {
    // The hardware triangle has no volume control. Volume in the
    // text only nudges it.
    const p = g.gain, pk = 0.22 + 0.3 * (n.vol / 15);
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(pk, t + 0.004);
    p.setValueAtTime(pk, Math.max(t + 0.004, t + dur - 0.006));
    p.linearRampToValueAtTime(0, t + dur);
  } else {
    chipEnvelope(g, t, dur, peak);
  }
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/* ----- synthesised voices ----- */

// One plucked-string buffer per pitch and sample rate, built
// once and shared by every render: a seeded noise burst one
// period long, fed round an averaging loop that loses a little
// each pass, the way a plucked string loses its brightness.
const pluckCache = new Map();
function pluckBuffer(ctx, midi) {
  const sr = ctx.sampleRate;
  const k = `${midi}@${sr}`;
  if (pluckCache.has(k)) return pluckCache.get(k);
  const f = freqOf(midi);
  const period = Math.max(2, Math.round(sr / f));
  const len = Math.round(sr * 2.2);
  const buf = ctx.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const rnd = mulberry32(midi * 7919 + 13);
  const ring = new Float32Array(period);
  for (let i = 0; i < period; i++) ring[i] = rnd() * 2 - 1;
  // Higher strings ring shorter.
  const loss = 0.5 - Math.min(0.004, 0.0007 * Math.pow(2, (midi - 48) / 12));
  let idx = 0, prev = 0;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx];
    d[i] = cur;
    ring[idx] = (cur + prev) * loss;
    prev = cur;
    idx = (idx + 1) % period;
  }
  let peak = 0;
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
  if (peak > 0) for (let i = 0; i < len; i++) d[i] /= peak;
  pluckCache.set(k, buf);
  return buf;
}

function scheduleSynth(ctx, outs, n, t, dur) {
  const inst = INSTRUMENTS[n.inst];
  const f = freqOf(n.midi);
  const peak = (n.vol / 15) * 0.5;
  const g = ctx.createGain();
  const p = g.gain;
  let stopAt = t + dur + 0.1;
  const osc = (type, freq, start = t) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.start(start);
    return o;
  };
  if (inst.voice === "marimba") {
    // The bar rings on past the written note, shorter up high.
    const ring = Math.max(0.25, Math.min(1.2, 0.9 * Math.pow(2, -(n.midi - 60) / 24)));
    const fund = osc("sine", f), over = osc("sine", f * 4);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.35, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + ring * 0.25);
    fund.connect(g);
    over.connect(og).connect(g);
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(peak, t + 0.003);
    p.exponentialRampToValueAtTime(0.001, t + ring);
    stopAt = t + ring + 0.05;
    fund.stop(stopAt); over.stop(stopAt);
  } else if (inst.voice === "pluck") {
    const src = ctx.createBufferSource();
    src.buffer = pluckBuffer(ctx, n.midi);
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = Math.min(6000, f * 8);
    src.connect(tone).connect(g);
    const ring = Math.min(src.buffer.duration, dur + 0.35);
    p.setValueAtTime(peak * 1.3, t);
    p.setValueAtTime(peak * 1.3, Math.max(t, t + ring - 0.12));
    p.linearRampToValueAtTime(0, t + ring);
    stopAt = t + ring + 0.05;
    src.start(t);
    src.stop(stopAt);
  } else if (inst.voice === "brass") {
    const a = osc("sawtooth", f), b = osc("sawtooth", f);
    b.detune.value = 7;
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = 1.2;
    const lo = Math.min(4000, f * 1.5), hi = Math.min(7000, f * 6);
    flt.frequency.setValueAtTime(lo, t);
    flt.frequency.linearRampToValueAtTime(hi, t + 0.06);
    flt.frequency.setTargetAtTime(hi * 0.6, t + 0.06, 0.2);
    const mix = ctx.createGain();
    mix.gain.value = 0.5;
    a.connect(mix); b.connect(mix);
    mix.connect(flt).connect(g);
    const pk = peak * 0.55;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(pk, t + 0.04);
    p.setValueAtTime(pk, Math.max(t + 0.04, t + dur - 0.03));
    p.linearRampToValueAtTime(0, t + dur + 0.08);
    stopAt = t + dur + 0.12;
    a.stop(stopAt); b.stop(stopAt);
  } else {
    // bell: a sine carrier, its tone set by a sine modulator at
    // a bell's inharmonic 3.5 ratio whose depth dies away.
    const car = osc("sine", f), mod = osc("sine", f * 3.5);
    const idx = ctx.createGain();
    idx.gain.setValueAtTime(f * 2.2, t);
    idx.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.9);
    mod.connect(idx).connect(car.frequency);
    car.connect(g);
    const ring = Math.max(0.8, Math.min(2.4, dur + 1.2));
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(peak * 0.8, t + 0.002);
    p.exponentialRampToValueAtTime(0.001, t + ring);
    stopAt = t + ring + 0.05;
    car.stop(stopAt); mod.stop(stopAt);
  }
  g.connect(outs.dry);
  if (inst.verb) {
    const send = ctx.createGain();
    send.gain.value = inst.verb;
    g.connect(send).connect(outs.verb);
  }
}

/* ----- one song piano cap ----- */

// Battle! (Champion Cynthia) is the one song whose piano ring
// is capped. Its figure pulses: eighth-note strikes, about
// 0.16 s each, every four to six steps (0.32 to 0.49 s), and
// under the long-press ring every strike rings for the full
// 3.6 s of the recording, so as many as nine rings sound at
// once and the figure smears into a wash. There the ring is
// released 0.25 s after the written note ends instead: a
// pulse is done by about 0.41 s, inside the usual six-step
// period, and only the quiet end of the fade overlaps the
// tightest four-step pairs. The cap keys on the header line
// the song carries in its own text, so it follows the song
// through text and grid edits and reaches no other song.
// The same @11 piano serves every song in the table; the
// slow songs, Snowpoint included, keep the full ring.
function pianoRingCap(song) {
  return song.header.some((l) => l.includes("Champion Cynthia"))
    ? 0.25 : null;
}

// The sampled voices live in sample-voice.js, shared with the
// home page demo so both render a song the same way.
function scheduleSample(ctx, outs, n, t, dur, ringCap = null) {
  playSample(ctx, outs, INSTRUMENTS[n.inst], sampleSets.get(n.inst), n, t, dur, ringCap);
}

/* ---------- renderer ---------- */

// The whole loop, rendered once. Playback is then a single
// looping buffer source: nothing is scheduled live, ever.
//
// One graph builder serves both render paths: it wires the
// chain (master gain, one convolver send, the chip kit) and
// schedules the given channels' notes, in order. The single
// render builds it with every channel; the parallel render
// builds it once per bin of channels, in separate contexts.
//
// beforeChannel, when given, is called with a channel's
// index and the count of noise draws accounted for so far,
// and returns how many further draws it consumed; the
// parallel builder uses it to keep the seeded draw sequence
// aligned with the single render's (see buildBinGraph).
function buildOfflineGraph(song, chanIdxs, sr, beforeChannel) {
  const stepDur = 60 / song.tempo / 4;
  const dur = song.steps * stepDur;
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * sr), sr);
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const verb = ctx.createConvolver();
  verb.buffer = makeImpulse(ctx, 1.8, 2.8);
  const verbOut = ctx.createGain();
  verbOut.gain.value = 0.5;
  verb.connect(verbOut).connect(master);
  const kit = {
    duties: {
      0.125: dutyWave(ctx, 0.125), 0.25: dutyWave(ctx, 0.25),
      0.5: dutyWave(ctx, 0.5), 0.75: dutyWave(ctx, 0.75),
    },
    waves: { lead: shapedWave(ctx, 9), soft: shapedWave(ctx, 8) },
    tri: triWave(ctx),
    noise: noiseBuffer(ctx),
  };
  const outs = { dry: master, verb };
  const ringCap = pianoRingCap(song);
  let noiseAccounted = 0;
  for (const ci of chanIdxs) {
    if (beforeChannel) noiseAccounted += beforeChannel(ci, noiseAccounted);
    for (const n of song.channels[ci].notes) {
      const t = n.step * stepDur, d = n.len * stepDur;
      if (INSTRUMENTS[n.inst].kind === "sample") scheduleSample(ctx, outs, n, t, d, ringCap);
      else if (INSTRUMENTS[n.inst].kind === "synth") scheduleSynth(ctx, outs, n, t, d);
      else scheduleChip(ctx, master, kit, n, t, d);
      if (INSTRUMENTS[n.inst].kind === "noise") noiseAccounted++;
    }
  }
  return ctx;
}

function renderResult(song, buffer, renderMs) {
  const stepDur = 60 / song.tempo / 4;
  const dur = song.steps * stepDur;
  return {
    buffer, dur, stepDur,
    loopStart: song.loopStep * stepDur,
    loopDur: dur - song.loopStep * stepDur,
    renderMs,
  };
}

// A no-op task handle for quiet renders. A caller that
// reports a render as one loader line of its own can mute
// the render's per-step tasks (the single render, the
// bins, the verification) through this handle, so they
// stand down rather than flood the batch with the render's
// internals. The render itself runs exactly as it did;
// only its reporting is muted.
const QUIET_TASK = {
  update() {},
  status() {},
  complete() {},
  fail() {},
};

async function renderSong(song, quiet = false) {
  const sr = 44100;
  const ctx = buildOfflineGraph(
    song, song.channels.map((_, i) => i), sr, null);
  const t0 = performance.now();
  // The single render is one render, so it reports itself to
  // the corner loader as one task, however it was reached:
  // a light song on the plain path, the parallel path's
  // fallback, or the verification retry. The loader only
  // observes; the render runs exactly as it did, and a
  // failure reaches the handle before it propagates.
  const work = quiet ? QUIET_TASK : registerTask("rendering " + songName(song));
  try {
    const buffer = await ctx.startRendering();
    work.complete();
    return renderResult(song, buffer, performance.now() - t0);
  } catch (err) {
    work.fail(err && err.message ? err.message : "render failed");
    throw err;
  }
}

/* ----- channel-parallel rendering, for heavy songs ----- */

// The chain is linear (gains and one convolution, nothing
// that squashes), so a song's channels can be rendered in
// separate offline contexts at the same time and summed:
// the mix is the same audio, summed in a different order.
// Splitting is gated to heavy songs, because each context
// pays for its own full-length convolver and the light
// songs measure flat or slower split. Channels are packed
// into balanced bins by note count, at most one context
// per hardware thread (capped at 8), so no context carries
// much more than its share. Each finished bin is mixed
// with the running mixdown on arrival, pairwise, by the
// audio engine rather than sample by sample in JS, which
// keeps peak memory near the mixdown plus a bin or two
// instead of every bin, and keeps the per-sample adds off
// the main thread entirely.
const PARALLEL_MIN_NOTES = 1000;
const PARALLEL_SEED = 0x9e3779b9;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// How many Math.random draws the single render has spent on
// noise-note offsets by the time it reaches channel chanIdx:
// one per noise note in the channels before it. (The reverb
// impulse is the only other draw, and it comes first.)
function noiseDrawsBefore(song, chanIdx) {
  let c = 0;
  for (let i = 0; i < chanIdx; i++) {
    for (const n of song.channels[i].notes) {
      if (INSTRUMENTS[n.inst].kind === "noise") c++;
    }
  }
  return c;
}

function planBins(song) {
  const maxBins = Math.max(1, Math.min(
    navigator.hardwareConcurrency || 4, 8, song.channels.length));
  const bins = Array.from({ length: maxBins }, () => ({ chans: [], notes: 0 }));
  const bySize = song.channels
    .map((ch, i) => ({ i, n: ch.notes.length }))
    .sort((a, b) => b.n - a.n);
  for (const c of bySize) {
    let lightest = bins[0];
    for (const b of bins) if (b.notes < lightest.notes) lightest = b;
    lightest.chans.push(c.i);
    lightest.notes += c.n;
  }
  return bins
    .filter((b) => b.chans.length)
    .map((b) => b.chans.sort((a, b) => a - b));
}

// One bin's graph, built under a seeded Math.random, the
// method the render-lab harness verified: with the seed
// reset per bin, the reverb impulse is drawn identically in
// every bin (and as in a seeded single render), and before
// each channel the generator is fast-forwarded past the
// noise draws of the channels that precede it in the song
// but are not in this bin, so every noise note's offset
// lands where the single render put it. The result is that
// the parallel mix matches the single render to float
// rounding, and a heavy song renders the same way every
// time. Math.random is restored before this returns; graph
// building is synchronous, so nothing else can interleave.
function buildBinGraph(song, bin, sr) {
  const realRandom = Math.random;
  Math.random = mulberry32(PARALLEL_SEED);
  try {
    return buildOfflineGraph(song, bin, sr, (ci, accounted) => {
      const skip = noiseDrawsBefore(song, ci) - accounted;
      for (let i = 0; i < skip; i++) Math.random();
      return skip;
    });
  } finally {
    Math.random = realRandom;
  }
}

// Two rendered buffers summed by the audio engine in its
// own offline context, rather than sample by sample in JS:
// the same addition, but the main thread never runs the
// per-sample loop (measured at roughly 300 ms of adds for
// the heaviest song). The summation order changes, which
// moves the result by float rounding only.
function mixBuffers(a, b, frames, sr) {
  const ctx = new OfflineAudioContext(2, frames, sr);
  for (const buf of [a, b]) {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start();
  }
  return ctx.startRendering();
}

// A bin's loader label: the song's name, then the channel
// or channels the bin carries, by their letters, so the
// boot view reads as the steps the render really took.
function binLabel(song, bin) {
  const letters = bin.map((ci) => song.channels[ci].letter);
  return songName(song) + " · channel" +
    (letters.length > 1 ? "s " : " ") + letters.join("+");
}

async function renderSongParallel(song, quiet = false) {
  const sr = 44100;
  const stepDur = 60 / song.tempo / 4;
  const frames = Math.ceil(song.steps * stepDur * sr);
  const bins = planBins(song);
  const ctxs = bins.map((bin) => buildBinGraph(song, bin, sr));
  const t0 = performance.now();
  // Each bin reports itself to the corner loader as its own
  // task, registered once every graph is built, so a build
  // failure registers nothing and falls back clean. A bin
  // render has no internal progress to report, so its task
  // sits at zero while the render runs and completes when
  // the render settles; a failed bin fails its task with
  // the reason and rethrows, so renderSongBest's fallback
  // sees the failure exactly as it did.
  const binWork = bins.map((bin) =>
    quiet ? QUIET_TASK : registerTask(binLabel(song, bin)));
  // The pairwise mixdown chain: mixes run one at a time, in
  // arrival order, so the buffers alive at once stay at the
  // mixdown, the arriving bin and the mix being rendered. A
  // mix failure is held and rethrown once the bins have
  // settled, so renderSongBest's single-render fallback
  // sees it exactly as it saw a failed context.
  let mixdown = null;
  let mixError = null;
  let chain = Promise.resolve();
  const mixIn = (buf) => {
    chain = chain.then(async () => {
      if (mixError) return;
      try {
        mixdown = mixdown === null
          ? buf
          : await mixBuffers(mixdown, buf, frames, sr);
      } catch (err) {
        mixError = err;
      }
    });
  };
  await Promise.all(ctxs.map((ctx, i) =>
    ctx.startRendering().then(
      (buf) => {
        ctxs[i] = null; // release the bin as soon as it has rendered
        binWork[i].complete();
        mixIn(buf);
      },
      (err) => {
        binWork[i].fail(
          err && err.message ? err.message : "render failed");
        throw err;
      }
    )
  ));
  await chain;
  if (mixError) throw mixError;
  return renderResult(song, mixdown, performance.now() - t0);
}

// The render entry point everywhere below: parallel for
// heavy songs, the plain single render otherwise, and the
// single render again if anything in the parallel path
// fails.
async function renderSongBest(song, quiet = false) {
  const notes = song.channels.reduce((a, c) => a + c.notes.length, 0);
  if (notes >= PARALLEL_MIN_NOTES && planBins(song).length > 1) {
    try {
      return await renderSongParallel(song, quiet);
    } catch {
      // A failed context or a refused buffer falls back to
      // the single render for this song, as if never split.
    }
  }
  return renderSong(song, quiet);
}


function songName(song) {
  const head = (song.header || [])
    .map((l) => l.replace(/^;\s*/, "").trim())
    .filter((l) => l.length);
  return (head[0] || "song").split(":")[0].trim() || "song";
}

export {
  AUDIO_BASE,
  INSTRUMENTS,
  LENGTH_STEPS,
  NOTE_PC,
  PARALLEL_MIN_NOTES,
  PARALLEL_SEED,
  PC_NAME,
  QUIET_TASK,
  SONGS,
  STEP_TOKENS,
  binLabel,
  buildBinGraph,
  buildOfflineGraph,
  channelToMML,
  chipEnvelope,
  dutyWave,
  expandTokens,
  freqOf,
  lengthChunks,
  lengthSteps,
  loadSamples,
  makeImpulse,
  mixBuffers,
  mulberry32,
  noiseBuffer,
  noiseDrawsBefore,
  parseSong,
  pianoRingCap,
  planBins,
  pluckBuffer,
  pluckCache,
  pluckEnvelope,
  readLength,
  renderResult,
  renderSong,
  renderSongBest,
  renderSongParallel,
  sampleSets,
  samplesPromise,
  samplesReady,
  scheduleChip,
  scheduleSample,
  scheduleSynth,
  shapedWave,
  songName,
  songToText,
  tokenizeMML,
  triWave,
};
