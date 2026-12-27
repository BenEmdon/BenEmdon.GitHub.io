/*
  The Long Road to Dawnspire: the big moments, each picture the whole screen.

  COMIC.<id>(view, { panel, age, all, who, fade }): panel is which picture
  (from 1), age is frames since it came, all is frames since the moment began.
  The words and the order are in story.js (PAGES), and ui.js writes them over
  the bottom. A tap goes on to the next. Any moment that isn't here yet gets a
  plain picture from cuts.js.

  A picture is 480x440 dots, in layers (tools/dawnspire-art/lift/moments.py), and the
  screen shows the middle of it: about 195x422 on a phone, 480x271 on a
  computer. It holds still, but the fire, the light, the hair and the sky
  don't, and the camera drifts a little.
*/

const W = 480, H = 440;
// ART: made by tools/dawnspire-art/lift/moments.py js. q: [x, y, w, h in the sheet, x, y in the picture].
const ART = /*ART*/{"opening":[{"sky":[[0,0,480,440,0,0]],"round":[[0,735,479,17,0,76],[0,677,479,57,0,56],[322,441,479,105,0,32],[481,0,321,129,80,20],[480,571,3,81,238,44],[0,441,321,129,80,20],[0,571,479,105,0,32],[480,677,479,57,0,56],[0,735,479,17,0,76],[0,677,479,57,0,56],[322,441,479,105,0,32],[481,0,321,129,80,20],[480,571,3,81,238,44],[0,441,321,129,80,20],[0,571,479,105,0,32],[480,677,479,57,0,56]],"tip":[239,84],"stars":[[245,66],[69,66],[149,31],[397,31],[263,5],[361,39],[158,56],[145,33],[64,30],[97,21],[360,22],[232,68],[461,51],[259,22],[77,68],[247,11],[299,55],[294,64],[19,38],[220,8],[307,60],[284,21],[403,37],[245,53],[71,58],[327,55]]},{"body":[[0,0,480,440,0,0]],"lit":[[481,0,439,427,39,0]],"smoke":[[0,441,46,95,238,0],[47,441,45,94,239,0],[93,441,45,92,239,0],[139,441,45,91,239,0],[185,441,45,90,239,0],[231,441,44,89,240,0],[276,441,44,88,241,0],[321,441,44,75,241,0]],"stars":[[245,190],[69,189],[149,86],[397,84],[263,9],[361,109],[158,158],[145,92],[64,83],[97,55],[360,58],[232,196],[461,146],[259,58],[77,194],[247,26],[299,156],[294,183],[19,107],[220,16],[307,171],[284,54],[403,103],[245,151],[71,164],[327,158],[91,161],[91,19],[410,172],[420,96],[131,5],[309,145],[401,59],[103,129],[386,192],[72,98],[429,86],[282,8],[323,184],[396,177],[316,52],[368,45],[399,16],[396,36],[180,66],[331,39],[190,5],[125,86],[50,128],[182,146],[313,88],[416,127],[388,70],[260,42],[478,51],[123,18],[123,153],[334,29],[180,86],[319,93],[281,168],[348,75],[215,76],[52,43],[136,65],[150,117],[466,155],[379,152],[286,183],[331,102]],"tip":[241,92]},{"back":[[0,0,480,440,0,0]],"fig":[[762,0,91,194,198,208],[0,441,89,194,198,208],[179,441,87,194,199,208],[90,441,88,194,199,208],[854,0,90,194,199,208],[669,0,92,194,199,208],[481,0,93,194,199,208],[575,0,93,194,198,208]],"stars":[[245,190],[69,189],[149,86],[397,84],[263,9],[361,109],[158,158],[145,92],[64,83],[97,55],[360,58],[232,196],[461,146],[259,58],[77,194],[247,26],[299,156],[294,183],[19,107],[220,16],[307,171],[284,54],[403,103],[245,151],[71,164],[327,158],[91,161],[91,19],[410,172],[420,96],[131,5],[309,145],[401,59],[103,129],[386,192],[72,98],[429,86],[282,8],[323,184],[396,177],[316,52],[368,45],[399,16],[396,36],[180,66],[331,39],[190,5],[125,86],[50,128],[182,146]],"tip":[270,368],"tips":[0,0,-2,0,-3,0,-2,0,0,0,2,0,3,0,2,0]},{"back":[[0,0,480,440,0,0]],"king":[[592,0,80,206,132,198]],"paper":[[819,0,46,59,209,253],[771,0,47,59,209,253],[673,0,48,59,209,253],[722,0,48,59,209,253]],"queen":[[481,0,110,212,263,196]],"tip":[240,204]}],"freed":[{"back":[[0,0,480,440,0,0]],"shaft":[[481,0,397,439,4,0]],"robe":[[0,441,110,144,185,264],[111,441,115,103,183,305],[227,441,128,66,178,342],[0,586,149,40,164,368],[150,586,159,28,160,380]],"hat":[[356,441,74,54,207,326],[431,441,74,51,207,329],[655,441,73,47,208,333],[802,441,72,44,208,336],[729,441,72,47,208,333],[581,441,73,49,208,331],[506,441,74,51,207,329]]},{"back":[[0,0,480,440,0,0]],"shaft":[[481,0,361,439,0,0]],"body":[[0,441,233,260,126,180],[234,441,233,260,123,180],[468,441,233,260,123,180],[702,441,233,260,126,180]],"face":[[362,702,16,14,228,265],[362,702,16,14,228,265],[379,702,16,14,228,265],[379,702,16,14,228,265]],"lids":[[275,702,58,14,209,239],[186,702,58,16,209,239]],"breath":[[396,702,25,12,259,281],[334,702,27,14,262,278],[245,702,29,15,266,276],[152,702,33,18,270,272],[116,702,35,19,274,270],[78,702,37,19,278,268],[0,702,39,23,282,264],[40,702,37,21,288,264],[0,0,1,1,0,0]]},{"back":[[0,0,480,440,0,0]],"dark":[[0,441,241,73,120,286],[652,0,249,77,116,284],[652,0,249,77,116,284],[0,441,241,73,120,286],[242,441,225,69,128,288],[242,441,225,69,128,288]],"hat":[[481,0,170,105,159,216]],"smile":[[752,441,25,6,228,302],[708,441,43,8,219,302],[646,441,61,10,210,302],[566,441,79,11,201,302],[468,441,97,14,192,302]]},{"back":[[0,0,480,440,0,0]],"shade":[[481,0,296,392,42,0]],"body":[[464,441,230,260,132,180],[0,441,231,260,129,180],[232,441,231,260,129,180],[695,441,230,260,132,180]],"face":[[58,702,16,12,234,267],[75,702,16,12,234,267]],"lids":[[0,702,57,16,215,240]]}],"change":[{"back":[[0,0,480,440,0,0]],"sweep":[[0,1108,480,17,0,76],[0,976,480,65,0,52],[0,636,479,121,0,24],[452,441,197,145,140,12],[650,441,197,145,140,12],[480,636,479,121,0,24],[0,1042,480,65,0,52],[0,1108,480,17,0,76],[0,976,480,65,0,52],[0,636,479,121,0,24],[452,441,197,145,140,12],[650,441,197,145,140,12],[480,636,479,121,0,24],[0,1042,480,65,0,52]],"ground":[[0,758,480,108,0,332],[0,867,480,108,0,332]],"fig":[[152,441,74,194,199,234],[637,0,76,194,198,234],[481,0,77,194,198,234],[714,0,76,194,199,234],[227,441,74,194,200,234],[0,441,75,194,199,234]],"edge":[[302,441,74,194,199,234],[791,0,76,194,198,234],[559,0,77,194,198,234],[868,0,76,194,199,234],[377,441,74,194,200,234],[76,441,75,194,199,234]],"tip":[239,84]},{"back":[[0,0,480,440,0,0]],"yours":[[0,441,237,163,28,276],[631,0,245,171,24,268],[0,441,237,163,28,276],[238,441,221,159,36,280]],"shadow":[[481,0,74,259,203,172]],"hem":[[556,0,74,176,203,0]],"tip":[146,392]},{"back":[[0,0,480,440,0,0]],"yours":[[0,1509,237,163,28,276],[529,1331,245,171,24,268],[0,1509,237,163,28,276],[238,1509,221,159,36,280]],"arms":[[615,441,300,177,103,263],[298,619,292,177,107,263],[288,797,284,177,111,263],[565,975,275,177,116,263],[271,1153,269,177,118,263],[0,1153,270,177,111,263],[541,1153,267,177,107,263],[285,975,279,177,93,263],[573,797,284,177,83,263],[0,975,284,177,77,263],[0,797,287,177,77,263],[591,619,288,177,80,263],[0,619,297,177,84,263],[308,441,306,177,88,263],[556,0,310,177,92,263],[0,441,307,177,97,263]],"sprout":[[775,1331,133,166,175,263],[257,1331,196,177,147,263],[0,1331,256,177,121,263]],"shadow":[[481,0,74,259,203,172]],"hem":[[454,1331,74,176,203,0]],"tip":[146,392]},{"back":[[0,0,480,440,0,0]],"murk":[[591,441,293,420,120,18],[0,441,295,420,120,18],[481,0,296,420,120,18],[0,862,293,420,123,18],[296,441,294,420,122,18]],"eye":[[546,1283,181,19,150,159],[364,1283,181,49,150,144],[182,1283,181,85,150,126],[294,862,181,113,150,112],[476,862,181,113,150,112],[658,862,181,113,150,112],[294,862,181,113,150,112],[0,1283,181,113,150,112]]},{"back":[[0,0,480,440,0,0]],"demon":[[384,441,405,369,54,4],[481,0,389,380,67,0],[0,441,383,370,72,10],[387,1178,388,349,48,23],[374,812,388,362,40,0],[0,812,373,365,42,0],[0,1178,386,357,19,5],[422,1536,417,342,14,25],[0,1883,417,324,24,50],[0,2208,415,307,24,73],[418,1883,435,315,25,65],[0,1536,421,346,46,25]],"fire":[[496,2208,21,21,244,348],[518,2208,21,21,244,348],[540,2208,21,21,244,348],[562,2208,21,21,244,348],[584,2208,21,21,244,348],[606,2208,21,21,244,348],[628,2208,21,21,244,348],[650,2208,21,21,244,348]],"her":[[459,2208,36,91,222,297]],"him":[[416,2208,42,102,219,286]],"tip":[254,356]}],"cure":[{"back":[[0,0,480,440,0,0]],"strip":[[134,441,60,440,0,0],[767,0,69,440,46,0],[625,0,70,440,97,0],[837,0,68,440,153,0],[481,0,71,440,203,0],[0,441,68,440,259,0],[553,0,71,440,309,0],[696,0,70,440,362,0],[69,441,64,440,416,0]],"plain":[[134,441,60,440,0,0],[767,0,69,440,46,0],[625,0,70,440,97,0],[837,0,68,440,153,0],[481,0,71,440,203,0],[0,441,68,440,259,0],[553,0,71,440,309,0],[696,0,70,440,362,0],[69,441,64,440,416,0]]},{"back":[[0,0,480,440,0,0]],"sleeper":[[0,690,192,78,154,284],[0,690,192,78,154,284],[0,690,192,78,154,284],[0,690,192,78,154,284]],"scrap":[[193,690,19,13,321,264],[213,690,16,11,329,245],[230,690,15,11,336,225],[246,690,13,9,344,206],[260,690,12,9,351,186],[273,690,11,7,358,167],[285,690,9,7,366,147],[295,690,8,5,373,128],[304,690,7,5,380,108],[312,690,5,3,388,89]],"grass":[[0,441,475,82,1,337],[476,441,475,82,1,337],[0,524,475,82,1,337],[476,524,475,82,1,337],[0,607,475,82,1,337],[476,607,475,82,1,337]],"her":[[586,0,100,134,142,166],[586,0,100,134,142,166],[586,0,100,134,142,166],[586,0,100,134,142,166]],"him":[[481,0,104,142,140,158],[481,0,104,142,140,158],[481,0,104,142,140,158],[481,0,104,142,140,158]]},{"back":[[0,0,480,440,0,0]],"face":[[481,0,232,260,112,180],[714,0,232,260,109,180],[0,441,232,260,109,180],[233,441,232,260,112,180]],"laugh":[[466,441,232,260,112,180],[699,441,232,260,109,180]],"glad":[[466,441,232,260,112,180],[0,702,232,260,109,180],[233,702,232,260,109,180],[466,702,232,260,112,180]],"grass":[[475,963,480,63,0,377],[0,1169,480,63,0,377],[0,1233,480,63,0,377],[0,1297,480,63,0,377],[0,1361,480,63,0,377],[0,1425,480,63,0,377]],"her":[[133,963,170,202,263,238],[133,963,170,202,263,238],[304,963,170,201,263,239],[304,963,170,201,263,239]],"him":[[699,702,132,206,282,234],[699,702,132,206,282,234],[0,963,132,205,282,235],[0,963,132,205,282,235]]}],"home":[{"back":[[0,0,480,440,0,0]],"flags":[[346,585,95,41,188,205],[442,585,95,41,188,205],[538,585,95,41,188,205],[249,585,96,41,187,205],[634,585,95,41,187,205],[730,585,95,41,187,205]],"crowd":[[481,0,407,144,49,274],[481,0,407,144,49,274],[414,441,411,140,28,277],[414,441,411,140,28,277],[0,441,413,143,35,274],[0,441,413,143,35,274]],"hats":[[826,585,17,12,232,292],[844,585,17,12,232,292],[862,585,17,12,232,292],[880,585,17,12,232,292]],"her":[[85,585,81,98,200,340],[167,585,81,97,200,341],[85,585,81,98,200,340],[167,585,81,97,200,341]],"him":[[0,585,84,102,197,336],[826,441,84,103,197,335],[0,585,84,102,197,336],[826,441,84,103,197,335]]},{"back":[[0,0,480,440,0,0]],"king":[[481,0,80,206,186,228],[481,0,80,206,186,228],[481,0,80,206,186,228],[481,0,80,206,186,228]],"cup":[[807,0,38,33,263,311]],"steam":[[747,0,29,61,268,248],[777,0,29,59,268,250],[685,0,30,61,268,248],[652,0,32,61,266,248],[562,0,32,65,266,244],[716,0,30,61,268,248],[624,0,27,65,269,244],[595,0,28,65,268,244]]},{"back":[[0,0,480,440,0,0]],"father":[[592,0,80,206,118,186],[592,0,80,206,118,186],[592,0,80,206,118,186],[592,0,80,206,118,186]],"mother":[[481,0,110,212,279,182],[481,0,110,212,279,182],[481,0,110,212,279,182],[481,0,110,212,279,182]],"glad":[[673,0,84,192,198,204],[843,0,84,191,198,206],[758,0,84,192,198,204],[758,0,84,192,198,204],[758,0,84,192,198,205],[758,0,84,192,198,205]],"table":[[0,441,480,113,0,327]],"steam":[[481,441,32,49,220,290],[514,441,32,49,220,290],[689,441,30,43,222,296],[547,441,30,49,224,290],[634,441,24,49,224,290],[607,441,26,49,223,290],[578,441,28,49,222,290],[659,441,29,45,222,294]],"wisp":[[720,441,32,41,124,298],[753,441,32,41,124,298],[786,441,30,41,128,298],[876,441,26,41,128,298],[932,441,26,35,127,304],[847,441,28,41,126,298],[903,441,28,39,126,300],[817,441,29,41,126,298]]},{"sky":[[0,0,480,440,0,0]],"round":[[27,735,479,17,0,76],[0,677,479,57,0,56],[322,441,479,105,0,32],[481,0,321,129,80,20],[480,571,3,81,238,44],[0,441,321,129,80,20],[0,571,479,105,0,32],[480,677,479,57,0,56],[27,735,479,17,0,76],[0,677,479,57,0,56],[322,441,479,105,0,32],[481,0,321,129,80,20],[480,571,3,81,238,44],[0,441,321,129,80,20],[0,571,479,105,0,32],[480,677,479,57,0,56]],"her":[[14,735,12,31,11,2],[14,735,12,31,11,1],[14,735,12,31,11,2],[14,735,12,31,11,1],[514,735,5,13,5,1],[514,735,5,13,5,0]],"him":[[0,735,13,31,11,2],[0,735,13,31,11,1],[0,735,13,31,11,2],[0,735,13,31,11,1],[507,735,6,13,4,1],[507,735,6,13,4,0]],"tip":[239,84],"stars":[[386,57],[247,22],[25,29],[196,6],[23,69],[313,19],[208,68],[430,59],[188,36],[324,8],[266,21],[422,8],[326,61],[109,63],[418,5],[339,4],[241,32],[97,25],[386,24],[71,50],[215,56],[113,25],[383,37],[243,19],[6,65],[41,59],[176,66],[191,65],[266,19],[355,48],[328,34],[106,46],[51,49],[304,28],[383,16],[187,56],[182,51],[294,66],[476,51],[388,14]],"path":[238,436,2,0,236,429,2,0,234,422,2,0,233,414,2,0,233,407,2,0,234,400,2,0,236,392,2,0,240,387,2,0,245,381,2,0,249,375,2,0,254,371,2,0,259,366,2,0,264,362,2,0,269,357,2,0,274,354,2,0,279,351,2,0,284,348,2,0,289,346,2,0,295,343,2,0,300,340,2,0,304,338,2,0,309,335,2,0,314,333,2,0,314,330,1,0,311,326,1,0,307,322,1,0,304,320,1,0,299,319,1,0,294,318,1,0,290,317,1,0,285,316,1,0,281,316,1,0,276,315,1,0,271,314,1,0,267,313,1,0,263,312,1,0,259,311,1,0,254,310,1,0,250,308,1,0,246,307,1,0,241,306,1,0,237,305,1,0,233,305,1,0,229,304,1,0,225,303,1,0,221,302,1,0,217,301,1,0,213,300,1,0,215,298,1,0,218,297,1,0,222,295,1,0,225,293,1,0,228,291,1,0,224,290,1,0,221,288,1,0,217,287,1,0,214,286,1,0,210,285,1,0,207,284,1,0,204,283,1,0,200,283,1,0,197,282,1,0,194,282,1,0,191,281,1,0,187,281,1,0,184,280,1,0,181,279,1,0,177,279,1,0,174,278,1,0,171,276,1,0,168,275,1,0,165,274,1,0,162,273,1,0,160,272,1,0,163,271,1,0,166,269,1,0,168,268,1,0,171,267,1,0,174,266,1,0,177,265,1,0,177,263,1,0,175,262,1,0,172,261,0,0,170,259,0,0,168,258,0,0,165,257,0,0,163,257,0,0,161,256,0,0,158,256,0,0,156,255,0,0,154,255,0,0,151,255,0,0,149,254,0,0,147,254,0,0,144,253,0,0,142,253,0,0,144,252,0,0,146,251,0,0,148,250,0,0,150,249,0,0,153,249,0,0,155,248,0,0,157,247,0,0,159,246,0,0,161,245,0,0,163,244,0,0,165,243,0,0,167,243,0,0,169,242,0,0,170,241,0,0,172,240,0,0,174,239,0,0,176,239,0,0,177,238,0,0,179,237,0,0,181,236,0,0,182,235,0,0,184,235,0,0,186,234,0,0,188,233,0,0,189,232,0,0,191,232,0,0,192,231,0,0,194,231,0,0,195,230,0,0,197,230,0,0,198,229,0,0,199,229,0,0,201,229,0,0,202,228,0,0,204,228,0,0,205,227,0,0,207,227,0,0,208,226,0,0,210,226,0,0,211,225,0,0,212,225,0,0,214,225,0,0,215,224,0,0,217,224,0,0,218,223,0,0,220,223,0,0,221,222,0,0,222,222,0,0,223,221,0,0,224,220,0,0,224,219,0,0,225,218,0,0,226,217,0,0,225,217,0,0,224,217,0,0,223,217,0,0,222,216,0,0,221,216,0,0,220,216,0,0,218,216,0,0,217,216,0,0,216,216,0,0,215,215,0,0,214,215,0,0,213,215,0,0,212,215,0,0,210,215,0,0,209,214,0,0,208,214,0,0,207,214,0,0,206,214,0,0,207,213,0,0,208,213,0,0,209,212,0,0,210,212,0,0,211,211,0,0,212,211,0,0,213,210,0,0,214,210,0,0,215,209,0,0,216,209,0,0,217,208,0,0,218,208,0,0,219,207,0,0,220,207,0,0,221,206,0,0,223,206,0,0,224,206,0,0,225,205,0,0,226,205,0,0,227,204,0,0,228,204,0,0,229,203,0,0,230,203,0,0]}],"tower":[{"room":[[0,0,480,440,0,0]],"fire":[[77,441,37,33,188,256],[115,441,37,33,188,256],[153,441,37,33,188,256],[191,441,37,33,188,256],[229,441,37,33,188,256],[267,441,37,33,188,256],[305,441,37,33,188,256],[343,441,37,33,188,256]],"her":[[565,0,76,160,139,248],[642,0,76,160,139,248],[719,0,76,160,139,248],[796,0,76,160,139,248],[873,0,76,160,139,248],[0,441,76,160,139,248]],"him":[[481,0,83,166,133,245],[481,0,83,166,133,245],[481,0,83,166,133,245],[481,0,83,166,133,245],[481,0,83,166,133,245],[481,0,83,166,133,245]],"tip":[206,272],"stars":[[165,73],[294,130],[166,105],[236,60],[282,52],[220,119],[227,131],[282,192],[201,141],[275,82],[150,195],[203,86],[310,131],[234,162],[155,151],[217,49],[268,188],[187,138],[203,157],[279,70],[299,143],[272,170],[227,159],[308,50],[302,99],[236,58],[275,82],[306,79],[251,100],[260,66],[182,157],[285,128],[315,68],[303,62],[323,137],[259,195],[291,165],[159,95],[165,66],[188,176]]},{"back":[[0,0,480,440,0,0]],"fire":[[164,441,73,77,240,252],[801,0,81,77,236,252],[0,441,81,77,236,252],[82,441,81,77,236,252],[238,441,73,77,240,252],[312,441,73,77,240,252],[386,441,73,77,240,252],[460,441,73,77,240,252]],"her":[[648,0,152,198,142,242]],"him":[[481,0,166,204,130,236]],"tip":[276,290]},{"back":[[0,0,480,440,0,0]],"burst":[[0,441,480,440,0,0],[0,882,480,440,0,0],[0,1323,480,440,0,0],[0,1764,480,440,0,0],[0,2205,480,440,0,0],[0,2646,480,440,0,0]],"fire":[[753,3384,176,188,212,96],[0,3384,186,198,207,91],[556,3384,196,189,202,96],[187,3384,182,194,209,93],[199,3583,192,180,204,100],[370,3384,185,190,208,95],[392,3583,188,176,206,102],[0,3583,198,186,201,97]],"her":[[552,3087,181,296,141,144],[734,3087,180,296,142,144],[369,3087,182,296,140,144],[648,2646,184,296,138,144],[0,3087,184,296,138,144],[185,3087,183,296,139,144]],"him":[[481,2646,166,304,154,136],[481,2646,166,304,154,136],[481,2646,166,304,154,136],[481,2646,166,304,154,136],[481,2646,166,304,154,136],[481,2646,166,304,154,136]],"tip":[300,190]},{"back":[[0,0,480,440,0,0]],"body":[[481,0,233,260,126,180],[715,0,233,260,123,180],[0,441,233,260,123,180],[234,441,233,260,126,180]],"face":[[586,441,16,14,228,265],[586,441,16,14,228,265],[603,441,16,14,228,265],[603,441,16,14,228,265]],"lids":[[527,441,58,14,209,239],[468,441,58,16,209,239]]},{"dark":[[0,0,480,440,0,0]],"gold":[[0,441,480,440,0,0]],"stars":[[245,66],[69,66],[149,31],[397,31],[263,5],[361,39],[158,56],[145,33],[64,30],[97,21],[360,22],[232,68],[461,51],[259,22],[77,68],[247,11],[299,55],[294,64],[19,38],[220,8],[307,60],[284,21],[403,37],[245,53],[71,58],[327,55],[91,56],[91,9],[410,60],[420,35],[131,4],[309,51],[401,22],[103,46],[386,67],[72,35],[429,31],[282,5],[323,64],[396,62]]}]}/*END*/;

// How each one moves. from, to: the middle of the screen, at the start and once it's drifted. over: how long that takes, in frames.
// l: [layer, pictures a second, how near it is (1 goes with the camera, more is nearer)].
// light: [from, dx, dy, how wide, colour, how strong]. swell: it breathes in and out this slowly, in place of a flicker.
// out: the lit layer goes, from and to, in seconds. come: when the smoke does. shake: which picture of the paper, and when.
const PLAY = {
  opening: [
    { from: [236, 236], to: [242, 166], over: 520, l: [["sky", 0, 1], ["round", 4, 1]], light: [["tip", 0, 0, 58, "#f8a860", 0.3], ["tip", 0, 0, 26, "#ffe098", 0.45]], swell: 1.15, stars: 0.5 },
    { from: [240, 190], to: [240, 146], over: 480, hold: 60, l: [["body", 0, 1], ["lit", 0, 1], ["smoke", 5, 1]], out: [0.95, 1.7], come: 1.9 },
    { from: [240, 236], to: [240, 268], over: 420, l: [["back", 0, 0.94], ["fig", 6, 1]], light: [["tip", 0, 0, 84, "#a86850", 0.3], ["tip", 0, 0, 40, "#f0a858", 0.45]], stars: 0.5, first: "back" },
    { from: [240, 226], to: [240, 268], over: 360, l: [["back", 0, 0.94], ["queen", 0, 1], ["king", 0, 1], ["paper", 0, 1]], shake: true, air: 10 },
  ],
  freed: [
    { from: [240, 216], to: [240, 274], over: 330, l: [["back", 0, 0.95], ["shaft", 0, 0.95], ["robe", 0, 1], ["hat", 0, 1]], veil: [0.42, 0.5], air: 22, drop: 138 },
    { from: [240, 282], to: [240, 250], over: 380, l: [["back", 0, 0.94], ["shaft", 0, 0.94], ["body", 3, 1], ["face", 4, 1], ["breath", 8, 1]], veil: [0.3, 0.6], wake: 1.5, air: 10 },
    { from: [240, 244], to: [240, 276], over: 420, l: [["back", 0, 0.95], ["dark", 5, 1], ["hat", 0, 1], ["smile", 0, 1]] },
    { from: [176, 214], to: [240, 246], over: 460, hold: 40, l: [["back", 0, 1], ["shade", 0, 1], ["body", 3, 1], ["face", 3, 1]] },
  ],
  change: [
    { from: [240, 170], to: [240, 204], over: 400, l: [["back", 0, 1], ["sweep", 5, 1], ["ground", 0, 1], ["fig", 6, 1]], round: 5.4 },
    { from: [240, 300], to: [240, 170], over: 260, hold: 30, l: [["back", 0, 1], ["yours", 7, 1], ["shadow", 0, 1], ["hem", 0, 1]], light: [["tip", 0, 0, 120, "#f09848", 0.2]], under: "shadow" },
    { from: [240, 170], to: [240, 256], over: 300, l: [["back", 0, 1], ["yours", 7, 1], ["arms", 5, 1], ["shadow", 0, 1], ["hem", 0, 1]], light: [["tip", 0, 0, 120, "#f09848", 0.2]], under: "arms" },
    { from: [240, 200], to: [240, 176], over: 300, hold: 70, l: [["back", 0, 1], ["murk", 3, 1], ["eye", 0, 1]] },
    { from: [240, 300], to: [240, 210], over: 260, hold: 24, l: [["back", 0, 0.92], ["demon", 6, 1], ["who", 0, 1.05], ["fire", 11, 1.05]], light: [["tip", 0, 0, 40, "#f0a050", 0.34], ["tip", 0, 0, 18, "#ffd880", 0.4]] },
  ],
  cure: [
    { from: [240, 210], to: [240, 226], over: 360, l: [["back", 0, 1], ["strip", 0, 1]], bits: 40 },
    { from: [236, 200], to: [246, 270], over: 420, l: [["back", 0, 0.94], ["who", 0, 1], ["sleeper", 3, 1], ["scrap", 0, 1], ["grass", 5, 1.08]], air: 12 },
    { from: [222, 256], to: [282, 246], over: 420, hold: 90, l: [["back", 0, 0.92], ["mood", 4, 1], ["who", 3, 1.04], ["grass", 5, 1.1]], air: 26 },
  ],
  home: [
    { from: [240, 180], to: [240, 306], over: 460, hold: 40, l: [["back", 0, 1], ["flags", 7, 1], ["crowd", 0, 1], ["walk", 5, 1]] },
    { from: [238, 190], to: [246, 282], over: 420, hold: 30, l: [["back", 0, 0.92], ["king", 0, 1], ["steam", 7, 1], ["cup", 0, 1]], air: 14 },
    { from: [232, 240], to: [246, 286], over: 460, l: [["back", 0, 0.94], ["father", 0, 1], ["mother", 0, 1], ["glad", 4, 1], ["steam", 7, 1.05], ["wisp", 7, 1.05], ["table", 0, 1.05]], air: 18 },
    { from: [240, 310], to: [240, 146], over: 780, hold: 60, l: [["sky", 0, 1], ["round", 4, 1], ["going", 0, 1]], stars: 0.5 },
  ],
  tower: [
    { from: [234, 206], to: [240, 268], over: 330, l: [["room", 0, 1], ["who", 6, 1], ["fire", 11, 1]], light: [["tip", 0, 0, 50, "#f08c40", 0.3], ["tip", 0, 0, 22, "#ffd880", 0.36]], sparks: ["tip", 7, 14, 90], stars: 0.5, first: "room" },
    { from: [234, 222], to: [240, 250], over: 260, l: [["back", 0, 0.9], ["who", 0, 1], ["fire", 11, 1]], light: [["tip", 0, -20, 120, "#f8a048", 0.2]], sparks: ["tip", 34, 60, 230], air: 16 },
    { from: [258, 316], to: [252, 206], over: 150, l: [["back", 0, 1], ["burst", 9, 1], ["who", 8, 1], ["fire", 11, 1]], sparks: ["tip", 26, 40, 200] },
    { from: [232, 260], to: [240, 246], over: 420, l: [["back", 0, 0.94], ["body", 3, 1], ["face", 4, 1]], air: 12 },
    { from: [184, 160], to: [272, 148], over: 420, hold: 40, l: [["land", 0, 1]], beam: [239, 84], after: 1 },
  ],
};

const make = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 + 1 / 32), masks = [];
const mask = (ctx, n) => { if (!masks[n]) { const c = make(4, 4), x = c.getContext("2d"); B4.forEach((b, i) => { if (b < n / 16) x.fillRect(i & 3, i >> 2, 1, 1); }); masks[n] = c; } return ctx.createPattern(masks[n], "repeat"); };
const ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const grain = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- the sheets, one ahead ---------- */

const pics = new Map();
function picture(id, n) {
  const key = `${id}-${n}`;
  if (!ART[id] || !ART[id][n - 1]) return null;
  if (!pics.has(key)) { const im = new Image(); im.src = new URL(`../../img/game/moment-${key}.png?v=k3`, import.meta.url).href; pics.set(key, im); im.decode().then(() => createImageBitmap(im)).then((b) => { im.bits = b; im.ok = true; }, () => { im.ok = im.complete && im.naturalWidth > 0; }); }
  return pics.get(key);
}
export const ready = (id) => { picture(id, 1); picture(id, 2); };

/* ---------- light, in dots ---------- */

const glows = new Map();
function glow(r, color, al) {
  const key = `${r}${color}${al}`; if (glows.has(key)) return glows.get(key);
  const c = make(r * 2, r * 2), x = c.getContext("2d"), d = x.createImageData(r * 2, r * 2), [R, G, B] = rgb(color);
  for (let j = 0; j < r * 2; j += 1) for (let i = 0; i < r * 2; i += 1) if ((1 - Math.hypot(i + 0.5 - r, j + 0.5 - r) / r) * al * 1.6 > B4[(i & 3) + (j & 3) * 4]) d.data.set([R, G, B, 120], (j * r * 2 + i) * 4);
  x.putImageData(d, 0, 0); glows.set(key, c); return c;
}

/* ---------- the tower's own light, going round ---------- */

// Every dot knows which way it is from the lamp. What the light's gone over stays lit.
let sweep = null;
function beamed(o, im, A, at, vw, vh, X, Y, turn) {
  const [lx, ly] = at;
  if (!sweep) { sweep = { a: new Float32Array(W * H), d: new Float32Array(W * H) }; for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { sweep.a[y * W + x] = Math.atan2(y + 0.5 - ly, x + 0.5 - lx); sweep.d[y * W + x] = Math.hypot(x + 0.5 - lx, y + 0.5 - ly); } }
  if (!sweep.c || sweep.c.width !== vw || sweep.c.height !== vh) { sweep.c = make(vw, vh); sweep.b = make(vw, vh); sweep.g = make(vw, vh); }
  const g = sweep.g.getContext("2d"), b = sweep.b.getContext("2d"), q = A.gold[0], lit = b.createImageData(vw, vh), air = b.createImageData(vw, vh), L = new Uint32Array(lit.data.buffer), S = new Uint32Array(air.data.buffer), wide = 0.17;
  for (let j = 0; j < vh; j += 1) {
    const y = j + Y; if (y < 0 || y >= H) continue;
    for (let i = 0; i < vw; i += 1) {
      const x = i + X; if (x < 0 || x >= W) continue;
      const k = y * W + x, a = sweep.a[k], t = B4[(x & 3) + (y & 3) * 4], e = 1 - Math.abs(a - turn) / wide;
      if (y > 190 && (a - turn) * 6 + 1.1 > t) L[j * vw + i] = 0xff000000;
      if (e > 0 && y > 60) { const f = Math.min(1, e * 1.7) * Math.max(0, 1.1 - sweep.d[k] / 460); if (f * (y > 226 ? 0.42 : 0.66) > t) S[j * vw + i] = 0x82a4ecff; }
    }
  }
  b.putImageData(lit, 0, 0); g.globalCompositeOperation = "copy"; g.drawImage(im, q[0], q[1], q[2], q[3], q[4] - X, q[5] - Y, q[2], q[3]); g.globalCompositeOperation = "destination-in"; g.drawImage(sweep.b, 0, 0);
  o.drawImage(sweep.g, 0, 0); b.putImageData(air, 0, 0); sweep.air = sweep.b;
}

/* ---------- a picture ---------- */

function scene(o, id, n, age, who, vw, vh) {
  const P = PLAY[id][n - 1], A = ART[id][n - 1], im = picture(id, n);
  if (!im || !im.ok) { o.fillStyle = "#0d0a1a"; o.fillRect(0, 0, vw, vh); return false; }
  o.fillStyle = "#0d0a1a"; o.fillRect(0, 0, vw, vh);
  const src = im.bits || im, s = age / 60, u = ease((age - (P.hold || 0)) / P.over);
  const spot = (c, size, view) => Math.max(0, Math.min(size - view, Math.round(c - view / 2)));
  const X = spot(P.from[0] + (P.to[0] - P.from[0]) * u, W, vw), Y = spot(P.from[1] + (P.to[1] - P.from[1]) * u, H, vh), X1 = spot(P.to[0], W, vw), Y1 = spot(P.to[1], H, vh);
  // Where a layer is: the near ones go further than the camera, the far ones not so far.
  const off = (f) => { let x = X + Math.round((X - X1) * (f - 1)), y = Y + Math.round((Y - Y1) * (f - 1)); if (f < 1) { x = Math.max(0, Math.min(W - vw, x)); y = Math.max(0, Math.min(H - vh, y)); } return [x, y]; };
  const bit = (q, f, dx = 0, dy = 0) => { const [x, y] = off(f); o.drawImage(src, q[0], q[1], q[2], q[3], q[4] - x + dx, q[5] - y + dy, q[2], q[3]); };
  const tip = A.tip, turn = P.beam ? 3.0 - 2.62 * ease((s - 0.7) / 4.6) + Math.sin(Math.max(0, s - 5.3) * 0.7) * 0.05 : 0;
  for (const [name, fps, f] of P.l) {
    if (name === P.under) lamplight(o, P, A, s, 0, off);
    if (name === "land" && P.beam) { bit(A.dark[0], f); beamed(o, src, A, P.beam, vw, vh, X, Y, turn); continue; }
    if (name === "lids") { const t = age % 250, k = t > 150 && t < 154 ? 0 : t >= 154 && t < 160 ? 1 : t >= 160 && t < 165 ? 0 : -1; if (k >= 0) bit(A.lids[k], f); continue; }
    // The lamp stutters, and goes out.
    if (name === "lit" && P.out) { const [a, b] = P.out; if (s < b && !(s > a - 0.42 && s < a - 0.3) && !(s > a - 0.16 && s < a - 0.08)) { if (s < a) bit(A.lit[0], f); else dots(o, (s - a) / (b - a), () => bit(A.lit[0], f)); } continue; }
    if (name === "smoke") { if (s > P.come) { const g = () => bit(A.smoke[Math.floor(s * fps) % A.smoke.length], f), h = 1 - (s - P.come) / 2.4; if (h > 0) dots(o, h, g); else g(); } if (s > P.come - 0.3) coming(o, A.stars, s - P.come + 0.3, off(0.9), A.stars.length); continue; }
    // Everybody's bouncing, a third of them at a time, and hats go up.
    if (name === "crowd") { for (let i = 0; i < 3; i += 1) { const h = Math.max(0, Math.sin(s * 6.4 + i * 2.1)); bit(A.crowd[i * 2 + (h > 0.2 ? 1 : 0)], f, 0, -Math.round(h * 4)); } for (let i = 0; i < 9; i += 1) { const t = ((s * 0.42 + grain(i, 4)) % 1) * 1.9, q = A.hats[i % A.hats.length]; if (t < 1) bit(q, f, Math.round(240 + (i & 1 ? 1 : -1) * (46 + grain(i, 2) * 76)) + Math.round((t - 0.5) * 12 * (i & 2 ? 1 : -1)), Math.round(292 + grain(i, 6) * 110 - Math.sin(t * Math.PI) * (40 + grain(i, 8) * 26))); } continue; }
    if (name === "walk") { const L = A[who === "him" ? "him" : "her"]; bit(L[Math.floor(s * fps) % L.length], f, 0, 14 - Math.min(64, Math.round(s * 6))); continue; }
    if (name === "cup") { const w = Math.floor(s * 13); bit(A.cup[0], f, (w % 3) - 1, w % 5 === 0 ? 1 : 0); continue; }
    if (name === "glad") { bit(s % 5 < 2.6 ? A.glad[Math.floor(s * 7) & 1] : A.glad[2 + (Math.floor(s * fps) % 4)], f); continue; }
    // Somebody with a torch, over one hill and the next.
    if (name === "going") {
      const n = A.path.length / 4, k = Math.min(n, Math.floor(Math.max(0, s - 0.6) * 11)); if (k >= n) continue;
      const [px, py, z, top] = A.path.slice(k * 4, k * 4 + 4), [x, y] = off(f), L = A[who === "him" ? "him" : "her"], q = z === 2 ? L[Math.floor(s * 6) % 4] : L[4 + (Math.floor(s * 5) & 1)], fx = px - x + (z === 2 ? 11 : z ? 6 : 0), fy = py - y - (z === 2 ? 24 : z ? 10 : 3), r = Math.round((z === 2 ? 30 : z ? 17 : 9) * (1 + (Math.floor(s * 9) % 3) * 0.05)), hid = top - y;
      o.save(); if (py < top + 2 && k > 0 && A.path[k * 4 - 3] < py) { o.beginPath(); o.rect(0, 0, vw, hid); o.clip(); }
      if (z) o.drawImage(src, q[0], q[1], q[2], q[3], q[4] - x + px - (z === 2 ? 17 : 7), q[5] - y + py - (z === 2 ? 33 : 14), q[2], q[3]);
      const g = glow(r, "#f0a050", 0.5); o.drawImage(g, fx - r, fy - r); o.fillStyle = "#ffb848"; o.fillRect(fx - (z ? 1 : 0), fy - (z === 2 ? 2 : z ? 1 : 0), z === 2 ? 3 : z ? 2 : 1, z === 2 ? 4 : z ? 2 : 1); o.fillStyle = "#fff4b4"; o.fillRect(fx, fy, 1, z === 2 ? 2 : 1); o.restore(); continue;
    }
    // The black comes away a strip at a time. Each one shivers first.
    if (name === "strip") { const when = [5, 1, 3, 0, 2, 4, 1.5, 3.5, 5.5].map((k) => s - 1 - k * 0.42); A.strip.forEach((q, i) => { const t = when[i], side = i < 4 ? -1 : 1, near = Math.max(t, when[i - 1] ?? -9, when[i + 1] ?? -9); if (near < -0.5) { bit(A.plain[i], f); return; } if (t > 0) { const up = t * t * 96, out = t * t * 30 * side + Math.sin(t * 7 + i) * 5; if (up < H + 40) bit(q, f, Math.round(out), -Math.round(up)); } else bit(q, f, t > -0.5 && Math.floor(s * 15) & 1 ? side : 0); }); continue; }
    if (name === "scrap") { const k = Math.floor((s - 0.7) * 5); if (k >= 0 && k < A.scrap.length) bit(A.scrap[k], f); continue; }
    // She squints, and then she can't help it.
    if (name === "mood") { const L = s < 1.9 ? A.face : s < 3.9 ? A.laugh : A.glad, v = L === A.laugh ? 7 : fps; bit(L[Math.floor(s * v) % L.length], f); continue; }
    // The tower's light goes round. While it's behind her, her edges burn.
    if (P.round) { const k = Math.floor(((s + 0.4) % P.round) * 5), on = k > 2 && k < 11; if (name === "sweep") { if (k < A.sweep.length) bit(A.sweep[k], f); continue; } if (name === "ground") { bit(A.ground[on ? 1 : 0], f); continue; } if (name === "grass" || name === "fig") { const L = A[on ? { grass: "bright", fig: "edge" }[name] : name]; bit(L[Math.floor(s * fps) % L.length], f); continue; } }
    if (name === "arms") { const k = Math.floor((s - 0.9) * 6); if (k >= 0) bit(k < 3 ? A.sprout[k] : A.arms[Math.floor((s - 1.4) * fps) % A.arms.length], f); continue; }
    // It opens, it looks about, and then it finds you.
    if (name === "eye") { const k = s < 1.3 ? -1 : s < 1.7 ? Math.floor((s - 1.3) * 10) : s < 2.5 ? 4 : s < 3.1 ? 5 : 6 + (Math.floor(s * 7) % 9 === 0 ? 1 : 0); if (k >= 0) bit(A.eye[k], f); continue; }
    // Moonlight, and the cloud going over it.
    if (name === "shaft") { dots(o, P.veil[0] + 0.32 * Math.sin(s * P.veil[1]) * Math.cos(s * 0.23), () => bit(A.shaft[0], f)); continue; }
    // Nobody in it, so down it goes. The hat rocks on top, and stops.
    if (name === "robe") { bit(A.robe[Math.min(A.robe.length - 1, Math.floor(s * 1.5))], f); continue; }
    if (name === "hat" && A.robe) { const t = Math.min(1, Math.floor(s * 1.5) / (A.robe.length - 1)), a = 9.4 * Math.cos(s * 4.6) * Math.exp(-s * 0.55); bit(A.hat[Math.max(0, Math.min(6, Math.round(a / 3) + 3))], f, 0, -Math.round((1 - t) * P.drop)); continue; }
    if (name === "face" && A.lids) { const t = age % 260, w = P.wake || 0; if (s < w) bit(A.lids[1], f); else if (s < w + 0.14 || (s > w + 1 && t > 180 && t < 188)) bit(A.lids[0], f); else bit(A.face[Math.floor(s * fps) % A.face.length], f); continue; }
    if (name === "breath") { const k = Math.floor(((s - P.wake - 0.6) % 3.8) * fps); if (s > P.wake + 0.6 && k < A.breath.length) bit(A.breath[k], f); continue; }
    // It gets a bit wider every time you look.
    if (name === "smile") { bit(A.smile[Math.max(0, Math.min(A.smile.length - 1, Math.floor((s - 1.4) / 1.3)))], f); continue; }
    // Her shadow, a little behind her.
    if (name === "shade") { bit(A.shade[0], f, Math.round(Math.sin(s * 0.75 - 1.2) * 3.4)); continue; }
    if (name === "paper") { const c = s % 3.4; bit(A.paper[c > 2.3 && P.shake ? Math.floor(s * 11) % A.paper.length : 0], f); continue; }
    const L = A[name === "who" ? (who === "him" ? "him" : "her") : name], k = fps ? Math.floor(s * fps) % (name === "look" ? L.length + 1 : L.length) : 0;
    if (name === "look") { if (k) bit(L[k - 1], f); continue; }
    bit(L[k], f, 0, name === "fire" && A.lift ? A.lift[Math.floor(s * 6) % A.lift.length] : 0);
    if (name === (P.first || "sky") && P.stars) { const [x, y] = off(f); A.stars.forEach(([a, b], i) => { if (Math.sin(s * (1.4 + grain(i, 1) * 2.6) + i * 2.4) > 0.45) { o.fillStyle = i & 1 ? "#5464b0" : "#7c8cd0"; o.fillRect(a - x, b - y, 1, 1); } }); }
  }
  if (P.beam) { o.globalAlpha = 1; o.drawImage(sweep.air, 0, 0); const [x, y] = off(P.after), [lx, ly] = P.beam, r = 24 + (Math.floor(s * 5) % 3) * 2, c = glow(r, "#fff4c0", 0.9); o.drawImage(c, lx - r - x, ly - r - y); o.fillStyle = "#fffbe0"; for (let i = 6; i < 30 + (Math.floor(s * 5) % 3) * 3; i += 1) if (i < 18 || i & 1) { o.fillRect(lx + i - x, ly - y, 1, 1); o.fillRect(lx - i - x, ly - y, 1, 1); if (i < 22) { o.fillRect(lx - x, ly - i - y, 1, 1); } } }
  if (P.light && !P.under) lamplight(o, P, A, s, A.tips ? Math.floor(s * 6) % (A.tips.length / 2) : 0, off);
  if (P.sparks) { const [x, y] = off(1), [, m, wide, rise] = P.sparks; for (let i = 0; i < m; i += 1) { const t = (s * (0.28 + grain(i, 3) * 0.3) + grain(i, 7)) % 1, a = tip[0] + (grain(i, Math.floor(s * 0.3)) - 0.5) * wide * 0.4 + Math.sin(s * 2 + i * 1.7) * 4 * t + (grain(i, 5) - 0.5) * wide * t * 2, b = tip[1] - 12 - t * rise * (0.5 + grain(i, 9) * 0.5); if (t > 0.8 && Math.floor(s * 12 + i) & 1) continue; o.fillStyle = t < 0.3 ? "#fff4b0" : t < 0.62 ? "#ffc050" : "#e06c34"; const z = m > 20 && i % 4 === 0 && t < 0.6 ? 2 : 1; o.fillRect(Math.round(a - x), Math.round(b - y), z, z); } }
  if (P.air) for (let i = 0; i < P.air; i += 1) { const t = (s * (0.05 + grain(i, 3) * 0.05) + grain(i, 7)) % 1, a = (grain(i, 2) * vw + Math.sin(s * 0.7 + i) * 9 + vw) % vw, b = vh * (1.05 - t * 1.1); if (Math.sin(s * 2 + i * 2.1) > -0.4) { o.fillStyle = i % 3 ? "#ffd890" : "#fff4d0"; o.fillRect(Math.round(a), Math.round(b), 1, 1); } }
  // What's left of the dark, going up in flakes.
  if (P.bits) for (let i = 0; i < P.bits; i += 1) { const t = (s * (0.12 + grain(i, 3) * 0.14) + grain(i, 7)) % 1, a = (grain(i, 2) * vw * 1.2 + Math.sin(s + i) * 12 + t * 50) % (vw + 12) - 6, z = 1 + Math.round(grain(i, 5) * 2 * (1 - t)); if (s > 1.4) { o.fillStyle = i % 4 ? "#0c0a18" : "#4c4468"; o.fillRect(Math.round(a), Math.round(vh * (1.02 - t * 1.1)), z, z); } }
  // Dust, only where the sun comes in.
  if (P.dust) { const [x, y] = off(1); for (let i = 0; i < P.dust; i += 1) { const t = (s * (0.016 + grain(i, 3) * 0.02) + grain(i, 7)) % 1, b = t * H, a = 372 - b * 0.55 + (grain(i, 2) - 0.5) * 120 + Math.sin(s * 0.6 + i) * 7; if (Math.sin(s * 1.3 + i * 2.1) > -0.3) { o.fillStyle = i % 3 ? "#ffd890" : "#fff8dc"; o.fillRect(Math.round(a - x), Math.round(b - y), 1, 1); } } }
  return true;
}
// Firelight never sits still. A lamp a long way off only breathes.
function lamplight(o, P, A, s, k, off) {
  const [x, y] = off(P.at || P.l[P.l.length - 1][2]), j = P.swell ? 1.5 + 2.6 * Math.sin(s * P.swell) : [0, 2, 1, 3, 1, 2, 0, 3][Math.floor(s * 8) % 8], [dx, dy] = A.tips ? [A.tips[k * 2], A.tips[k * 2 + 1]] : [0, 0];
  P.light.forEach(([, a, b, r, c, al]) => { const g = glow(Math.round(r * (1 + j * (P.swell ? 0.06 : 0.035))), c, al), h = g.width / 2; o.drawImage(g, Math.round(A.tip[0] + a + dx - x - h), Math.round(A.tip[1] + b + dy - y - h)); });
}
// Stars, one after another, once it's dark enough to see them.
function coming(o, L, s, [x, y], n) {
  for (let i = 0; i < n; i += 1) { const t = s - (i / n) * 5; if (t < 0) break; const [a, b] = L[i], big = i % 9 === 0; o.fillStyle = t < 0.3 || Math.sin(s * (1.4 + grain(i, 1) * 2) + i * 2.4) > 0.6 ? "#fff4e0" : "#a8b0e4"; o.fillRect(a - x, b - y, 1, 1); if (big || t < 0.2) { o.fillStyle = "#7c84cc"; o.fillRect(a - x - 1, b - y, 1, 1); o.fillRect(a - x + 1, b - y, 1, 1); o.fillRect(a - x, b - y - 1, 1, 1); o.fillRect(a - x, b - y + 1, 1, 1); } }
}
// Something half there: drawn through the checker. h: how much of it is still to come.
let half = null;
function dots(o, h, fn) {
  const w = o.canvas.width, t = o.canvas.height;
  if (!half || half.width !== w || half.height !== t) half = make(w, t);
  const x = half.getContext("2d"); x.clearRect(0, 0, w, t);
  x.drawImage(o.canvas, 0, 0); fn();
  x.globalCompositeOperation = "destination-in"; x.fillStyle = mask(x, Math.round(h * 16)); x.fillRect(0, 0, w, t); x.globalCompositeOperation = "source-over";
  o.drawImage(half, 0, 0);
}

let el = null, was = null, now = null, bye = 0, last = "";
function show(id, view, cut) {
  const home = view.canvas.closest(".dw") || view.canvas.parentElement; if (!home) return;
  view.ctx.fillStyle = "#0d0a1a"; view.ctx.fillRect(0, 0, view.w, view.h);
  if (!el) { el = make(1, 1); now = make(1, 1); was = make(1, 1); el.className = "dw-comic"; el.setAttribute("aria-hidden", "true"); el.style.cssText = "position:absolute;left:0;top:0;z-index:4;pointer-events:none;image-rendering:pixelated"; }
  if (el.parentElement !== home) home.append(el);
  // The biggest whole dots that leave the picture covering everything.
  const cw = home.clientWidth, ch = home.clientHeight, dpr = window.devicePixelRatio || 1, cover = Math.max(cw / W, ch / H), k = Math.max(Math.ceil(cover * dpr - 0.001), Math.round(Math.max(cover, Math.min(cw / 195, ch / 271)) * dpr)) / dpr, vw = Math.min(W, Math.ceil(cw / k)), vh = Math.min(H, Math.ceil(ch / k));
  if (el.width !== vw || el.height !== vh) { for (const c of [el, now, was]) { c.width = vw; c.height = vh; } el.style.width = `${vw * k}px`; el.style.height = `${vh * k}px`; last = ""; }
  el.hidden = false; el.style.opacity = String(1 - Math.round((cut.fade || 0) / 4) / 4);
  clearTimeout(bye); bye = setTimeout(() => { el.hidden = true; last = ""; home.classList.remove("is-moment"); }, 160); home.classList.add("is-moment");
  picture(id, cut.panel + 1);
  // Fifteen pictures a second is plenty, and it's what the rest of the game's drawn at.
  const sig = `${id}${cut.panel}.${cut.age >> 2}`; if (sig === last) return;
  const x = el.getContext("2d"), come = cut.panel > 1 ? Math.min(8, cut.age >> 2) : 8;
  if (!last.startsWith(`${id}${cut.panel}.`)) { const w = was.getContext("2d"); w.globalCompositeOperation = "copy"; w.drawImage(el, 0, 0); }
  last = sig;
  if (come >= 8) { x.globalCompositeOperation = "source-over"; scene(x, id, cut.panel, cut.age, cut.who, vw, vh); foot(x, vw, vh); return; }
  const n = now.getContext("2d"); scene(n, id, cut.panel, cut.age, cut.who, vw, vh);
  n.globalCompositeOperation = "destination-in"; n.fillStyle = mask(n, come * 2 + 1); n.fillRect(0, 0, vw, vh); n.globalCompositeOperation = "source-over";
  x.globalCompositeOperation = "copy"; x.drawImage(was, 0, 0); x.globalCompositeOperation = "source-over"; x.drawImage(now, 0, 0);
  foot(x, vw, vh);
}
// The dark comes up from the bottom in dots, so the words read on anything.
let deep = 56, read = "";
function foot(x, vw, vh) {
  const w = el.parentElement.querySelector(".dw-words"); if (!w || w.hidden) return;
  const key = `${w.textContent}${vh}`; if (key !== read) { read = key; deep = Math.max(56, Math.ceil((1 - (w.getBoundingClientRect().top - el.getBoundingClientRect().top) / el.offsetHeight) * vh) + 16); }
  const n = Math.ceil(deep / 8); for (let i = 0; i < n; i += 1) { x.fillStyle = "#0d0a1a"; x.fillStyle = mask(x, Math.min(14, 2 + i * 2)); x.fillRect(0, vh - (n - i) * 8, vw, 8); }
}

export const COMIC = Object.fromEntries(Object.keys(PLAY).map((id) => [id, (view, cut) => show(id, view, cut)]));
