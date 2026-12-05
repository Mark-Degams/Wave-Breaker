"use strict";

/* ============================================================================
   Wave Breaker — 16x16 Pixel Art Sprite Atlas (js/sprites.js)
   Each sprite is a 16x16 ASCII grid pre-rendered to an offscreen canvas once
   at startup for crisp, zero-blur 60fps rendering on a 45x45 reserve map.
   Edit any character below to customize the pixel art!
   ============================================================================ */

const PIXEL_PALETTE = {
  ".": null,       // transparent
  "K": "#1e242b",  // dark ink outline
  "d": "#374151",  // charcoal / road / shadow
  "h": "#94a3b8",  // light slate / metal
  "M": "#4a5160",  // mountain rock
  "m": "#353b47",  // mountain shadow
  "D": "#2d333d",  // deep cliff shadow
  "g": "#c8d6b9",  // savanna grass A
  "G": "#bfd0ae",  // savanna grass B
  "L": "#d6e2c7",  // sunlit grass / sand highlight
  "s": "#e8c97a",  // desert sand / bank
  "S": "#c9a652",  // desert dune shadow
  "i": "#f1f5f9",  // snow / white highlight / tusks
  "I": "#cbd5e1",  // snow shadow / wire
  "u": "#a68a64",  // wetland mud
  "U": "#826949",  // mud puddle
  "f": "#6b9e78",  // forest floor
  "T": "#3b6e4c",  // forest tree canopy / teal dark
  "t": "#2a9d8f",  // lookout teal / bright leaf
  "r": "#2f6fb0",  // river deep blue
  "R": "#5ea0db",  // river mid ripple
  "w": "#3da5d9",  // waterhole turquoise
  "W": "#7fc8eb",  // waterhole shimmer
  "H": "#475569",  // wildlife silhouette (rhino/elephant)
  "b": "#9c6b3e",  // timber bridge / wood
  "B": "#6d4827",  // dark wood / leather / poacher khaki
  "c": "#4d6332",  // camo olive (supply crate & high-evasion cloak)
  "p": "#2b6cb0",  // patrol post blue
  "P": "#3b82f6",  // patrol bright blue
  "a": "#d97706",  // net launcher safety amber
  "A": "#f59e0b",  // net launcher highlight
  "y": "#facc15",  // gold badge / road stripe / radar beacon
  "C": "#06b6d4",  // surveillance drone cyan optics
  "e": "#8c2f2f",  // saboteur cloak
  "E": "#ef4444",  // saboteur highlight
  "x": "#2b2b2b",  // kingpin coat
  "n": "#22c55e",  // repair green
  "N": "#15803d",  // repair green shadow
  "k": "#f2c9a0"   // ranger skin
};

const PIXEL_GRIDS = {
  "openA": [
    "gggggggggggggggg",
    "gggggggggggggggg",
    "ggGggggggggggggg",
    "gggggggggggggggg",
    "ggggggggggGggggg",
    "gggggggggggggggg",
    "gggggggggggggggg",
    "gggggLgggggggggg",
    "gggggggggggggggg",
    "ggggggggggggGggg",
    "gggggggggggggggg",
    "gggGgggggggggggg",
    "gggggggggggggggg",
    "ggggggggLggggggg",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ],
  "openB": [
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGgGGGGGGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGgGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGgGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGgGGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGLGGGGGGGGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGgGGG",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGG"
  ],
  "mountain": [
    "mmmmmmmmmmmmmmmm",
    "mmmmmmmKmmmmmmmm",
    "mmmmmmKIKmmmmmmm",
    "mmmmmKIIIKmmmmmm",
    "mmmmKIIIIIKmmmmm",
    "mmmmKIIhIIKmmmmm",
    "mmmKIIhhhIIKmmmm",
    "mmmKhMhhhMMKmmmm",
    "mmKhhMMhMMMDKmmm",
    "mmKhMMMMMMMDDKmm",
    "mKhMMMMMMDDDDDKm",
    "mKMMMMMMMDDDDDKm",
    "KMMMMMMMDDDDDDDK",
    "KMMMMMMDDDDDDDDK",
    "KKKKKKKKKKKKKKKK",
    "mmmmmmmmmmmmmmmm"
  ],
  "desert": [
    "ssssssssssssssss",
    "ssssssSsssssssss",
    "ssssssssssssssss",
    "ssSsssssssssSsss",
    "ssssssssssssssss",
    "ssssssssSsssssss",
    "sssssLssssssssss",
    "ssssssssssssssss",
    "sssssssssssSssss",
    "sssSssssssssssss",
    "ssssssssssssssss",
    "sssssssSssssssss",
    "sssssssssssssSss",
    "ssSsssssssssssss",
    "sssssssssLssssss",
    "ssssssssssssssss"
  ],
  "snow": [
    "iiiiiiiiiiiiiiii",
    "iiiIiiiiiiiiiiii",
    "iiiiiiiiiiiiIiii",
    "iiiiiiiiiiiiiiii",
    "iiiiiiIIiiiiiiii",
    "iiiiiiiiiiiiiiii",
    "iiIiiiiiiiiiiiii",
    "iiiiiiiiiiiIIiii",
    "iiiiiiiiiiiiiiii",
    "iiiiiiiIiiiiiiii",
    "iiiiiiiiiiiiiiii",
    "iiiIIiiiiiiiiiii",
    "iiiiiiiiiiiiIiii",
    "iiiiiiiiiiiiiiii",
    "iiiiiiiiiIiiiiii",
    "iiiiiiiiiiiiiiii"
  ],
  "mud": [
    "uuuuuuuuuuuuuuuu",
    "uuUUuuuuuuuuuuuu",
    "uUUUUuuuuuuuUUuu",
    "uuUUuuuuuuuUUUUu",
    "uuuuuuuuuuuuUUuu",
    "uuuuuuUUuuuuuuuu",
    "uuuuuUUUUuuuuuuu",
    "uuuuuUUUUuuGguuu",
    "uuuuuuUUuuuuuuuu",
    "uuuuuuuuuuuuuuuu",
    "uuuUUuuuuuUUuuuu",
    "uuUUUUuuuUUUUuuu",
    "uuUUUUuuuuUUuuuu",
    "uuuUUuuuuuuuuuuu",
    "uuuuuuuuuuuuuuuu",
    "uuuuuuuuuuuuuuuu"
  ],
  "forest": [
    "ffffffffffffffff",
    "ffffKKKKffffffff",
    "fffKTTTTKfffffff",
    "ffKTTttTTKffKKff",
    "ffKTTttTTKfKTTKf",
    "ffKTTTTTTKKTTtKf",
    "fffKTTTTKTTTTTKf",
    "ffffKbbKKTTTTKfK",
    "fKKKfKbKffKbbKKT",
    "KTTKfKbKffKbbKTT",
    "KTtTKKKKfffKKKTt",
    "KTTTTTTKffKTTTTK",
    "fKTTTTKffffKTTKf",
    "ffKbbKffffffKbbK",
    "ffKbbKffffffKbbK",
    "ffffffffffffffff"
  ],
  "river": [
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrRRrrrrrrrrrRRr",
    "rRwwRrrrrrrrRwwR",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrRRrrrrrrr",
    "rrrrrrRwwRrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrRRrr",
    "rrRRrrrrrrrRwwRr",
    "rRwwRrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrRRrrrrrrrr",
    "rrrrrRwwRrrrrrrr",
    "rrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrr"
  ],
  "bridge": [
    "rrKKKKKKKKKKKKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKBBBBBBBBBBKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKKKKKKKKKKKKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKBBBBBBBBBBKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKKKKKKKKKKKKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKBBBBBBBBBBKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKKKKKKKKKKKKrr",
    "rrKbbbbbbbbbbKrr",
    "rrKBBBBBBBBBBKrr",
    "rrKKKKKKKKKKKKrr"
  ],
  "water": [
    "gggggssssssggggg",
    "gggssKKKKssggggg",
    "ggssKHHHHKsggggg",
    "ggsKHHwwwHKssggg",
    "gsKHwwwwwwHKssgg",
    "gsKwwWWWWwwHKsgg",
    "gsKwWWiiWWwwKsgg",
    "gsKwwwwwwwwWKsgg",
    "gsKwwwwwwwwwKsgg",
    "ggsKwwwwwwwKssgg",
    "ggssKwwwwwKsKKgg",
    "gggssKKKKKsKMMKg",
    "gggggssssssKMMKg",
    "gggggggggggKIKKg",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ],
  "waterRaided": [
    "gggggssssssggggg",
    "gggssKKKKssggggg",
    "ggssKwwwwKsggggg",
    "ggsKwwwwwwwssggg",
    "gsKwwwwwwwwwssgg",
    "gsKwwWWWWwwwKsgg",
    "gsKwWWiiWWwwKsgg",
    "gsKwwwwwwwwWKsgg",
    "gsKwwwwwwwwwKsgg",
    "ggsKwwwwwwwKssgg",
    "ggssKwwwwwKssggg",
    "gggssKKKKKssgggg",
    "gggggssssssggggg",
    "gggggggggggggggg",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ],
  "food": [
    "gggggggggggggggg",
    "gggggggggggggggg",
    "gggKKKKKKKKKKggg",
    "ggKccccBBccccKgg",
    "ggKccccBBccccKgg",
    "ggKccccBBccccKgg",
    "ggKBBBBBBBBBBKgg",
    "ggKBBBByyBBBBKgg",
    "ggKBBBBBBBBBBKgg",
    "ggKccccBBccccKgg",
    "ggKccccBBccccKgg",
    "ggKccccBBccccKgg",
    "gggKKKKKKKKKKggg",
    "ggggKddddKKggggg",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ],
  "border": [
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "ddyyyyddddyyyydd",
    "ddyyyyddddyyyydd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd"
  ],
  "borderV": [
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddyyddddddd",
    "dddddddyyddddddd",
    "dddddddyyddddddd",
    "dddddddyyddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddyyddddddd",
    "dddddddyyddddddd",
    "dddddddyyddddddd",
    "dddddddyyddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd"
  ],
  "borderCorner": [
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddyyyyyyddddd",
    "dddddyddddyddddd",
    "dddddyddddyddddd",
    "dddddyddddyddddd",
    "dddddyddddyddddd",
    "dddddyyyyyyddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd",
    "dddddddddddddddd"
  ],
  "coin": [
    "................",
    ".....KKKKKK.....",
    "...KKyyyyyyKK...",
    "..KyiiyyyyyyaK..",
    "..KyiyyyyyyyaK..",
    "..KyyyyaayyyaK..",
    "..KyyyyaayyyaK..",
    "..KyyyyaayyyaK..",
    "..KyyyyaayyyaK..",
    "..KyyyyaayyyaK..",
    "..KyyyyyyyyyaK..",
    "..KyaaaaaaaaaK..",
    "...KKaaaaaaKK...",
    ".....KKKKKK.....",
    "................",
    "................"
  ],
  "inspect": [
    "................",
    "...KKKKKKK......",
    "..KhhhhhhhK.....",
    ".KhWWwwwwwhK....",
    ".KhWwwwwwwhK....",
    ".KhwwwwwwwhK....",
    ".KhwwwwwwwhK....",
    ".KhwwwwwwwhK....",
    ".KhwwwwwwwhK....",
    "..KhhhhhhhhK....",
    "...KKKKKKKbbK...",
    "..........KbbK..",
    "...........KbbK.",
    "............KBBK",
    "............KKKK",
    "................"
  ],
  "post": [
    "................",
    "..KKKKKKKKKKKK..",
    ".KppppppppppppK.",
    ".KppPPPPPPPPppK.",
    ".KpPPKKiiKKPPpK.",
    ".KpPKiiiiiiKPpK.",
    ".KpPKiiyyiiKPpK.",
    ".KpPKiiiiiiKPpK.",
    ".KpPPKiiiiKPPpK.",
    ".KpPPPKiiKPPPpK.",
    ".KpPPPPKKPPPPpK.",
    ".KppPPPPPPPPppK.",
    ".KppppppppppppK.",
    "..KKKKKKKKKKKK..",
    "...dddddddddd...",
    "................"
  ],
  "watch": [
    "................",
    "....KKKKKKKK....",
    "..KKttttttttKK..",
    ".KttTTTTTTTTttK.",
    ".KtTTKKKKKKTTtK.",
    "KtTTKttttttKTTtK",
    "KtTKttKyyKttKTtK",
    "KtTKttKyyKttKTtK",
    "KtTTKttttttKTTtK",
    ".KtTTKKKKKKTTtK.",
    ".KttTTTTTTTTttK.",
    "..KKttttttttKK..",
    "....KKKKKKKK....",
    ".....dddddd.....",
    "................",
    "................"
  ],
  "cannon_0": [
    "................",
    "......KKKK......",
    ".....KiiiiK.....",
    "....KiiyyiiK....",
    "...KaaaaaaaaK...",
    "..KaaAAAAAAaaK..",
    "..KaAAKiiKAAaK..",
    "..KaAKiiiiKAaK..",
    "..KaAKiiiiKAaK..",
    "..KaAAKKKKAAaK..",
    "..KaaAAAAAAaaK..",
    "..KaaaaaaaaaaK..",
    "..KKKKKKKKKKKK..",
    "...dddddddddd...",
    "................",
    "................"
  ],
  "cannon_1": [
    "................",
    "................",
    "..KKKKKKKKKK....",
    "..KaaaaaaaaaK...",
    "..KaAAAAAAAaaK..",
    "..KaAAKKAAaaaK..",
    "..KaAKiiKAAiiK..",
    "..KaAKiiiKiyyK..",
    "..KaAKiiiKiyyK..",
    "..KaAKiiKAAiiK..",
    "..KaAAKKAAaaaK..",
    "..KaAAAAAAAaaK..",
    "..KaaaaaaaaaK...",
    "..KKKKKKKKKK....",
    "................",
    "................"
  ],
  "cannon_2": [
    "................",
    "................",
    "..KKKKKKKKKKKK..",
    "..KaaaaaaaaaaK..",
    "..KaaAAAAAAaaK..",
    "..KaAAKKKKAAaK..",
    "..KaAKiiiiKAaK..",
    "..KaAKiiiiKAaK..",
    "..KaAAKiiKAAaK..",
    "..KaaAAAAAAaaK..",
    "...KaaaaaaaaK...",
    "....KiiyyiiK....",
    ".....KiiiiK.....",
    "......KKKK......",
    "................",
    "................"
  ],
  "cannon_3": [
    "................",
    "................",
    "....KKKKKKKKKK..",
    "...KaaaaaaaaaK..",
    "..KaaAAAAAAAaK..",
    "..KaaaAAKKAAaK..",
    "..KiiAAKiiKAaK..",
    "..KyyiKiiiKAaK..",
    "..KyyiKiiiKAaK..",
    "..KiiAAKiiKAaK..",
    "..KaaaAAKKAAaK..",
    "..KaaAAAAAAAaK..",
    "...KaaaaaaaaaK..",
    "....KKKKKKKKKK..",
    "................",
    "................"
  ],
  "sniper": [
    "................",
    ".KKKK......KKKK.",
    "KhhhK......KhhhK",
    "KhhK.K....K.KhhK",
    ".KK..KK..KK..KK.",
    "......KKKK......",
    ".....KddddK.....",
    "....KdCiiCdK....",
    "....KdCiiCdK....",
    ".....KddddK.....",
    "......KKKK......",
    ".KK..KK..KK..KK.",
    "KhhK.K....K.KhhK",
    "KhhhK......KhhhK",
    ".KKKK......KKKK.",
    "................"
  ],
  "wall": [
    "................",
    ".KK..........KK.",
    ".KhKiiiiiiiiKhK.",
    ".KhK.i....i.KhK.",
    ".KhK..i..i..KhK.",
    ".KhK...ii...KhK.",
    ".KhKiiiiiiiiKhK.",
    ".KhK...ii...KhK.",
    ".KhK..i..i..KhK.",
    ".KhK.i....i.KhK.",
    ".KhKiiiiiiiiKhK.",
    ".KK..........KK.",
    "................",
    "................",
    "................",
    "................"
  ],
  "caught": [
    "................",
    "................",
    "....KKKKKKKK....",
    "...KyyyyyyyyK...",
    "..KyppppppppyK..",
    "..KypPPPPPPpyK..",
    "..KypPPiiPPpyK..",
    "..KypPiiiiPpyK..",
    "..KypPPiiPPpyK..",
    "..KypPPPPPPpyK..",
    "..KypppppppKyK..",
    "...KyyyyyyyyK...",
    "....KKKKKKKK....",
    "................",
    "................",
    "................"
  ],
  "aborted": [
    "................",
    "....KK..........",
    "....KiiiiiKK....",
    "....KiiiiiiiK...",
    "....KiiiiiiiK...",
    "....KiiiiiiiK...",
    "....KiiiiiKK....",
    "....KK..........",
    "....KK..........",
    "....KK..........",
    "....KK..........",
    "....KK..........",
    "...KKKK.........",
    "................",
    "................",
    "................"
  ],
  "truck": [
    "................",
    "................",
    "................",
    "..KKKKKKKKKKKK..",
    ".KdddddKiiiiiiK.",
    ".KdddddKiiiiiiK.",
    ".KdddddKddddddK.",
    ".KddddddddddddK.",
    ".KddddddddddddK.",
    "..KKKddddddKKK..",
    "...K.KKKKKK.K...",
    "................",
    "................",
    "................",
    "................",
    "................"
  ],
  "medic": [
    "................",
    "................",
    "..KKKKKKKKKKKK..",
    "..KiiiiiiiiiiK..",
    "..KiiiinniiiiK..",
    "..KiiiinniiiiK..",
    "..KiinnnnnniiK..",
    "..KiinnnnnniiK..",
    "..KiiiinniiiiK..",
    "..KiiiinniiiiK..",
    "..KiiiiiiiiiiK..",
    "..KKKKKKKKKKKK..",
    "..KddddddddddK..",
    "..KKKKKKKKKKKK..",
    "................",
    "................"
  ],
  "repair": [
    "................",
    "................",
    ".....KKKKKK.....",
    ".....KnnnnK.....",
    ".....KnNNnK.....",
    "..KKKKnNNnKKKK..",
    "..KnnnnNNnnnnK..",
    "..KnNNNNNNNNnK..",
    "..KnNNNNNNNNnK..",
    "..KnnnnNNnnnnK..",
    "..KKKKnNNnKKKK..",
    ".....KnNNnK.....",
    ".....KnnnnK.....",
    ".....KKKKKK.....",
    "................",
    "................"
  ],
  "ranger": [
    "................",
    "................",
    "......KKKK......",
    ".....KttttK.....",
    "....KTttttTK....",
    "...KTTTTTTTTK...",
    "....KKkkkkKK....",
    ".....KkkkkK.....",
    "...KKKpPPpKKK...",
    "..KkKpPPPPpKkK..",
    "..KkKppyyppKkK..",
    "...KKBBBBBBKK...",
    "....KddKKddK....",
    "....KddKKddK....",
    ".....KKKKKK.....",
    "................"
  ],
  "rangerA": [
    "................",
    "................",
    "......KKKK......",
    ".....KttttK.....",
    "....KTttttTK....",
    "...KTTTTTTTTK...",
    "....KKkkkkKK....",
    ".....KkkkkK.....",
    "...KKKpPPpKKK...",
    "..KkKpPPPPpKkK..",
    "..KkKppyyppKkK..",
    "...KKBBBBBBKK...",
    "....KddKKKK.....",
    "....KddKdddK....",
    ".....KKKKKKK....",
    "................"
  ],
  "rangerB": [
    "................",
    "................",
    "......KKKK......",
    ".....KttttK.....",
    "....KTttttTK....",
    "...KTTTTTTTTK...",
    "....KKkkkkKK....",
    ".....KkkkkK.....",
    "...KKKpPPpKKK...",
    "..KkKpPPPPpKkK..",
    "..KkKppyyppKkK..",
    "...KKBBBBBBKK...",
    ".....KKKKddK....",
    "....KdddKddK....",
    "....KKKKKKK.....",
    "................"
  ],
  "rangerFight": [
    "................",
    "................",
    "......KKKK......",
    ".....KttttK.....",
    "....KTttttTK....",
    "...KTTTTTTTTK...",
    "....KKkkkkKK....",
    ".....KkkkkK.....",
    "...KKKpPPpKKKKK.",
    "..KkKpPPPPpKkIIK",
    "..KkKppyyppKKKKK",
    "...KKBBBBBBKK...",
    "....KddKKddK....",
    "....KddKKddK....",
    ".....KKKKKK.....",
    "................"
  ],
  "e_hunter": [
    "................",
    "................",
    "......KKKK......",
    ".....KddddK.....",
    "....KddddddK....",
    "..KKddddddddKK..",
    "....KKkkkkKK....",
    ".....KkkkkK.....",
    "...KKKBBBBKKK...",
    "..KkKBccccBKkK..",
    "..KkKBBccBBKkK..",
    "...KKddddddKK...",
    "....KBBKKBBK....",
    "....KBBKKBBK....",
    ".....KKKKKK.....",
    "................"
  ],
  "e_runner": [
    "................",
    "................",
    "......KKKK......",
    ".....KBBBBK.....",
    "....KBBBBBBK....",
    "....KyyyyyyK....",
    ".....KkkkkK.....",
    ".....KkkkkK.....",
    "....KKssssKK....",
    "...KkKssssKkK...",
    "...KkKssSsKkK...",
    "....KKBBBBKK....",
    ".....KddddK.....",
    ".....KdKKdK.....",
    ".....KKKKKK.....",
    "................"
  ],
  "e_porter": [
    "................",
    "....KKKKKKKK....",
    "...KccccccccK...",
    "..KccccccccccK..",
    "..KKKKKKKKKKKK..",
    "....KkkkkkkK....",
    ".....KkkkkK.....",
    "..KKKKBBBBKKKK..",
    ".KccKBBBBBBKccK.",
    ".KccKBBddBBKccK.",
    ".KccKBBBBBBKccK.",
    "..KKKdddddKKKK..",
    "...KBBKKKKBBK...",
    "...KBBKKKKBBK...",
    "...KKKKKKKKKK...",
    "................"
  ],
  "e_saboteur": [
    "................",
    "................",
    "......KKKK......",
    ".....KeeeeK.....",
    "....KeEeeEeK....",
    "...KeeKKKKeeK...",
    "...KeeKEEKeeK...",
    "....KKeeeeKK....",
    "...KKeeeeeeKK...",
    "..KeeKByyBKeeK..",
    "..KeEeBBBBeEeK..",
    "...KeeeeeeeeK...",
    "....KeeKKeeK....",
    "....KddKKddK....",
    ".....KKKKKK.....",
    "................"
  ],
  "e_boss": [
    "................",
    "......KKKK......",
    ".....KxxxxK.....",
    ".....KyyyyK.....",
    ".KKKxxxxxxxxKKK.",
    "....KkkkkkkK....",
    "....KkEkkEkK....",
    "....KkkkkkkK....",
    "..KKKxyxxyxKKK..",
    ".KkKxxxyyxxxKkK.",
    ".KkKxyxxxxyxKkK.",
    "..KKxxyyyyxxKK..",
    "...KxxKKKKxxK...",
    "...KddKKKKddK...",
    "...KKKKKKKKKK...",
    "................"
  ],
  "drone_base": [
    "................",
    "..KKKKKKKKKKKK..",
    ".KddddddddddddK.",
    ".KdyddddddddydK.",
    ".KddhhddddhhddK.",
    ".KddhhddddhhddK.",
    ".KddhhhhhhhhddK.",
    ".KddhhhhhhhhddK.",
    ".KddhhddddhhddK.",
    ".KddhhddddhhddK.",
    ".KdyddddddddydK.",
    ".KddddddddddddK.",
    "..KKKKKKKKKKKK..",
    "................",
    "................",
    "................"
  ],
  "drone_small": [
    "................",
    "................",
    "................",
    "................",
    "...KKK....KKK...",
    "..KhhhK..KhhhK..",
    "...KKKKKKKKKK...",
    ".....KddddK.....",
    ".....KdCCdK.....",
    ".....KddddK.....",
    "...KKKKKKKKKK...",
    "..KhhhK..KhhhK..",
    "...KKK....KKK...",
    "................",
    "................",
    "................"
  ],
  "waterDry": [
    "gggggssssssggggg",
    "gggssKKKKssggggg",
    "ggssKSSSSKsggggg",
    "ggsKSSsssSKssggg",
    "gsKSssssssSKssgg",
    "gsKssLLLLssSKsgg",
    "gsKsLLSSLLssKsgg",
    "gsKssssssssLKsgg",
    "gsKsssssssssKsgg",
    "ggsKsssssssKssgg",
    "ggssKsssssKsKKgg",
    "gggssKKKKKsKMMKg",
    "gggggssssssKMMKg",
    "gggggggggggKIKKg",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ]
};

const SPRITES = (() => {
  const cache = {};

  function bake(name, grid) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const g = c.getContext("2d");
    for (let y = 0; y < 16; y++) {
      const row = grid[y];
      for (let x = 0; x < 16; x++) {
        const col = PIXEL_PALETTE[row[x]];
        if (col) {
          g.fillStyle = col;
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    cache[name] = c;
  }

  for (const [name, grid] of Object.entries(PIXEL_GRIDS)) {
    bake(name, grid);
  }

  return {
    cache,
    draw(ctx, name, x, y, size = TILE) {
      const img = cache[name];
      if (!img) return;
      ctx.drawImage(img, x, y, size, size);
    }
  };
})();