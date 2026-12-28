// Buskwood Farm — Phase A parametric spec (single source of truth)
// Units: mm. Origin: X east from inside face of west wall line (Jengo unrotated y=771),
// Y north from south external frame face, Z up from Phase A FFL 148.510 (Z=0).
// src codes: JV = Jengo vector geometry (J1340-JSD-1000/1001, scaled 1:50), JC = Jengo calcs CA-2000 p.n,
// FA = Folia drawing, IC = Idealcombi quote 562436-1, Omar = Omar stated, ASM = assumed (needs confirming), GAP = see gap register id
const SPEC = {
  rev: "v1 · floor + foundations pilot · 29 Nov 2026",
  datum: { FFL_A: 148.510, FFL_B: 148.954, src: "FA GA800/GA801" },

  frame: { // external timber-frame line
    lengthX: 13547, widthY: 9328, wall: 320, y0: -50, westOwnWallFromY: 6655, decision: "Omar 1 Dec: double-stud walls, Warmcel fill 320 for now (TBC); outer face kept on the 29 Nov line (footprint as before), inner face 30 in from the 350 version",
    src: "JV 1001 wall lines (688.9/706.0/1197.8/1214.9/1519.2/1536.2pt)"
  },

  // Existing ground below FFL (mm, positive = below). From GA801 vectors, 1:100.
  ground: {
    mesh: { x0: -15000, x1: 19000, y0: -9000, y1: 13000, nx: 68, ny: 44 }, // section-based site ground: where the survey takes over
    viewMesh: { x0: -16000, x1: 56000, y0: -22000, y1: 52000, nx: 144, ny: 148 }, // see-through ground drawn in the viewer (Omar 10 Dec: wide enough to see the drainage layer below ground)
    sec7_alongX: [[-12750,-1950],[-7550,-709],[71,455],[7038,455],[9314,695],[11798,956],[14800,956],[16500,956]], // at Y≈1500
    sec6_alongY: [[-1500,744],[14,744],[2290,829],[3970,917],[4184,914],[9840,1274]],    // at X≈10900
    sec6_refY: 1500,
    finished: { // PLAN Design's finished landscape levels, shown as a third ground option ("finished, PLAN Design")
      src: "PLAN Design PLA 0119 SD 100 R01 Illustrative Landscape Plan: proposed levels (+xxx.xxx) and existing levels retained (+[xxx.xxx])",
      how: "label positions read from the PDF text layer; existing-retained levels fit the DGA survey spots to 0.1-0.9 m (68.9 mm/pt, -27.8 deg); proposed levels then shifted 74.5/35 pt so they sit on our house (their house is drawn ~5.7 m off the survey position, as for the pond)",
      reach: 8000, // mm: how far each level bends the ground round it before existing ground takes over
      // [X, Y, AOD m, kind]: kind "gl" = finished ground, "ffl" = floor level written inside the house (shown, not used as ground)
      spots: [[15751,8728,147.91,"gl"],[13528,9330,148.51,"gl"],[13653,4713,148.51,"gl"],[-1163,9349,148.95,"gl"],[15793,-1649,147.91,"gl"],[15476,-3099,148.05,"gl"],[19738,-5898,148.1,"gl"],[-8053,7395,148.95,"gl"],[1240,1166,148.51,"ffl"],[29877,-14124,148.15,"gl"],[8078,-4795,148.05,"gl"],[-8008,-937,148.95,"gl"],[3595,-6898,148.5,"gl"],[-439,-5173,148.95,"gl"],[11084,-13680,148.5,"gl"],[-7046,-5846,148.95,"gl"],[-4031,-11895,148.95,"gl"]],
      // existing levels retained: [X, Y, AOD m] at their survey positions; they hold the existing ground where the plan says it stays
      retained: [[-8962,15186,148.67],[22232,-3406,147.73],[26985,-6390,146.82],[-18623,14907,150.23],[29380,-12074,147],[30363,-15863,147.14],[28728,-16075,147.92],[-29181,11634,152.18],[30080,-22069,147.6],[-21915,1045,151.18],[8695,-18388,149.55],[-31214,-1807,153.29],[-4353,-17806,149.55],[-17394,-11358,151.29],[-3140,-27875,150.57],[-14876,-24060,152.66],[853,-39158,151.12],[5693,-48889,151.12],[14964,-54292,151.37],[22560,-58532,150.8],[11416,-54375,151.87],[4874,-52887,152.75]],
      mesh: { x0: -16000, x1: 34000, y0: -20000, y1: 15000, step: 500 } }, // area drawn for the finished option (beyond the site mesh only where it differs from existing)
    survey: { // landscape beyond the site mesh: spot levels from the AIA plan's topo base (DGA, Feb 2025, from TOPO-J517-01), positions taken from the PDF vectors
      // plan -> model: house outline at 27.8 deg on the sheet; X = u - 33913, Y = v + 65887 (mm, u/v along the house axes). Fits FA roof outlines to ~0.3 m.
      spots: [[39691,22730,143.02],[48379,18068,143.2],[14448,35517,145.25],[31519,24124,143.66],[25431,23615,144.28],[-12580,43077,148.76],[1867,33914,146.75],[42956,9460,143.99],[50644,4598,143.73],[13768,22255,145.73],[32690,10905,144.73],[-25397,39363,150.39],[54545,-3987,144.63],[-9353,29372,148.75],[2689,19941,147.04],[46000,-3565,144.8],[25607,9533,145.43],[-34031,36612,151.62],[52964,-11208,145.33],[34310,-2100,145.69],[-21723,26897,150.58],[-8416,15382,148.67],[14922,1005,147.7],[21577,-3030,147.73],[46917,-16568,145.46],[56780,-21979,145.35],[-31899,23800,151.83],[-39158,26134,153.5],[36066,-13484,146.51],[-18290,15098,150.23],[24343,-10074,148.05],[17730,-7167,148.15],[-9258,6067,149.63],[3904,-1911,148.13],[24615,-13817,148.15],[8150,-6873,148.26],[47326,-27538,146.25],[1925,-5055,148.48],[-15493,4454,150.26],[17642,-13361,148.45],[14860,-13618,148.56],[25365,-19510,148.36],[27705,-20792,148.25],[11349,-13025,148.62],[6055,-10248,148.56],[-2295,-5898,149.32],[-11486,-717,149.9],[-10109,151,149.78],[55544,-28817,145.67],[37556,-26680,147.3],[58734,-38798,146.86],[1162,-9798,148.92],[6588,-12769,148.7],[6373,-13158,148.69],[3322,-12200,148.89],[-21740,975,151.18],[25254,-24233,148.42],[25827,-25133,148.32],[-13534,-4165,150.39],[16759,-26636,148.56],[-736,-18345,149.408],[31148,-33495,148.4],[4061,-19305,149.46],[5452,-20316,149.98],[20553,-26732,148.51],[-31198,-2022,153.29],[48715,-40527,147.01],[22640,-26784,148.53],[-2683,-13940,149.37],[-12690,-8157,150.52],[24803,-26321,148.3],[2879,-14819,149.02],[4522,-16432,148.93],[4099,-16755,149.12],[-219,-13052,149.16],[57420,-41599,146.91],[-6189,-9335,149.47],[-9571,-7733,149.71],[-3329,-10436,149.3],[23464,-31076,148.44],[14030,-26566,149.01],[60154,-51028,147.5],[15506,-27924,148.63],[38158,-40206,148.02],[4621,-22763,149.98],[-18304,-11179,151.29],[-426,-20715,149.61],[-6874,-19857,151.96],[49197,-49089,147.66],[9259,-29071,149.69],[1382,-26191,150.14],[2714,-29076,150.3],[-1911,-27943,150.57],[23634,-37852,149.22],[39609,-50544,148.71],[-1987,-34235,151.23],[16744,-49649,150.76],[12794,-46203,150.813],[-10760,-37857,153.79],[-22947,-31197,154.87],[35144,-52659,149.83],[25744,-47957,149.76],[8401,-39076,150.85],[-25769,-21218,153.55],[33360,-44114,148.98],[13773,-36840,150.65],[-14447,-24824,152.66],[5348,-26349,150.03],[13182,-28148,149.12],[9486,-26453,149.61],[14028,-50988,150.88],[14796,-51584,150.85],[22970,-56995,150.75],[-7600,-49028,154.53],[-17893,-49071,156.35],[-2907,-65626,155.63],[11202,-55859,153.1],[28161,-61564,150.57],[8127,-46714,150.98],[-13746,-63735,157.68],[-10878,-3350,149.95],[-15093,-1142,150.48],[2813,-10233,148.68],[-29115,11741,152.18]],
      // Omar 10 Dec: 36 more spot levels from Arbor PL051 (same DGA topo, wider extent; registered on the shared spots to ~0.01 m): the north of the site (drainage field area) and the east were missing
      spotsPL051: [[33067,53061,142.38],[23412,54233,143.34],[8169,56203,145.2],[32502,45851,142.73],[43610,39651,141.93],[21699,47875,143.88],[-2029,57361,146.2],[15033,46762,144.72],[-7502,56659,146.65],[22959,37990,144.06],[32014,36626,142.95],[45222,28657,142.43],[1350,47229,146.45],[-26168,51115,149.28],[50482,9217,142.91],[-39256,43038,151.62],[13153,9243,146.65],[22971,793,146.52],[24708,-6829,147.84],[27719,-6041,146.82],[30188,-11917,147],[27975,-14382,147.92],[31107,-16815,147.14],[30861,-22213,147.6],[-6768,-12374,149.53],[-983,-39673,151.99],[17858,-38385,149.47],[37999,-59686,149.58],[50176,-56698,148.17],[333,-43820,152.13],[32023,-58868,149.75],[5852,-49510,151.12],[14145,-54904,151.37],[31784,-63597,150.09],[5852,-53625,152.75],[23467,-64376,151.13]], // [X, Y, AOD m]
      method: "tin",      // Omar 10 Dec (drainage levels): triangulated through the spot levels so every surveyed level is honoured; IDW (below) only outside the surveyed area
      power: 2,           // IDW exponent
      smooth: 6000,       // mm added to IDW distance; removes spikes at each spot (6 m: steepest modelled slope ~1 in 5)
      fadeFrom: 4000,     // mm beyond the site ground mesh edge where the survey starts taking over from the section-based ground
      fadeOver: 20000,    // mm over which it blends from section ground to survey
      src: "DGA AIA plan Feb 2025 (1:200 @ A1) text layer + building outline", status: "ASM: label positions approx +-0.3 m; DWG not read (G-08)" },
    viewOpacity: 0.3, // site ground in the viewer: 1 = solid, < 1 = see-through (Omar 9 Dec: wants to see everything underground; 0.3 keeps the foundations close to their own colours)
    src: "FA GA801 S6 & S7 ground lines/fills vs FFL datum (Phase B west from S7 fill); existing land, no cut & fill",
    status: "ASM", gap: "G-08"
  },

  substructure: {
    formationBelowGL: 1000, src: "GI report SP Associates (1.0m min, 140kPa); Jengo calcs assume 450 cover = 900", gap: "G-06",
    pad1200: { b: 1200, h: 450, mix: "GEN1 mass", src: "JC p24 Annex 2030 / JV 1000" },
    pad600:  { b: 600,  h: 450, mix: "GEN1 mass", src: "JC p24 Annex 2031 / JV 1000" },
    minVoid: 150, src_void: "ASM: Building Regs C2 ventilated void min 150 below timber",
    dpc: 10,
    brickPerM3: 580, brickSrc: "ASM 215x102.5x65 + 10mm joints",
    // Phase A foundation scheme. "strips" (Omar 9 Dec) or "piers" (Jengo JV 1000: 15 brick piers on 1200 pads under glulam ring beams)
    A: { type: "piers", typeSrc: "Omar 26 Dec: back to Jengo's pads, brick piers and glulam ground beams (JV 1000/1001); the strip option below is kept for reference only",
      src: "Omar 9 Dec: Phase A on three E-W strips (south, spine, north) instead of piers; GI SP Associates Jun 2026: firm-stiff low-plasticity clay (Moor Cliffs), no groundwater, 1.0 m min, 140 kPa allowable; Andy to confirm", gap: "G-06",
      // type "trenchfill" (Omar 9 Dec: just pour concrete below ground): mass concrete from formation to just below ground, blockwork only above;
      // type "strip": 600x250 strip with trench blocks up to ground. b = trench/strip width; the north run widens outward by what the stone facing needs.
      strip: { type: "strip", b: 600, h: 250, /* for "trenchfill" use b: 450 */ topBelowGL: 150, topRound: 75, stepRound: 225,
        mix: { strip: "C25/30, A142 mesh in the bottom (50 cover), 2 No. H12 lapped across each step", trenchfill: "GEN1 mass concrete (FND class to suit the sulfate result), unreinforced; A142 across each step" }, meshPerStep: 1500,
        src: "Omar 9 Dec: trench fill to 150 below ground, no blocks below ground; 450 bucket width (bearing well inside 140 kPa); 1.0 m min (GI); deeper only near removed trees; steps overlap ≥ 2x step and ≥ 300 (AD A)" },
      // axis X runs at y; axis Y runs at x. a0/a1 = strip ends, w0/w1 = block wall ends (along the run). E-W strips stop at the east strip's inner edge.
      runs: [ { id: "S", name: "South", axis: "X", out: -1, at: 125, a0: 355, a1: 13072, w0: 268, w1: 13222 },
              { id: "M", name: "Spine", axis: "X", at: 5251, a0: 355, a1: 13072, w0: 268, w1: 13222 },
              { id: "N", name: "North", axis: "X", out: 1, at: 9153, a0: 355, a1: 13072, w0: 268, w1: 13222 },
              { id: "E", name: "East", axis: "Y", out: 1, at: 13372, a0: -175, a1: 9453, w0: -25, w1: 9303, src: "Omar 9 Dec: east strip + wall replaces the east glulam ring beam (GB2-E); carries the east gable and the ridge end" } ],
      wall: { t: 300, below: "300 aircrete trench block 7N (below ground)", above: "2 x 140 dense block 7.3N collar-jointed (above ground)", aircrete: 6.5, dense: 20,
        src: "ASM: trench blocks to ground, dense above (weather-exposed until any skirt goes up)" },
      // stone skirt all round: on the north there's no deck, so the stone faces the north wall itself, on a ledge cast with the strip
      facing: { runs: ["N"], t: 150, gap: 25, ledge: 175, startBelowGL: 150, minShow: 100, ties: 4.5, clearPost: 10,
        name: "Herefordshire stone facing 150, NHL lime mortar, stainless ties to the wall",
        leaf: { t: 140, name: "140 dense block (7.3N) under the stone facing, strip to 150 below ground" },
        src: "Omar 9 Dec: stone skirt all the way round, height following the slope; north strip widened 175 outward now as the ledge (can't be added later)" },
      plate: { b: 300, d: 50, name: "47x300 C24 wall plate, treated, on DPC", src: "ASM: replaces Jengo's south, north and spine glulam ring beams (GB1-S, GB1-N, GB3-M); joists sit on the plate" },
      rim: { t: 47, name: "300x47 I-joist rim board", src: "ASM: closes the joist ends on the south and north edges" },
      keepBeams: [], keepBeamsSrc: "Omar 9 Dec: no glulam ring beams left; all four edges on strip walls",
      keepPierRows: [], keepPierSrc: "Omar 9 Dec: Jengo's single core pier (x 3491, y 3599) removed; no reason found for it with the floor on strips (asked Andy)",
      postWing: { reach: 600, b: 700, src: "ASM: north post bases cast as wings on the north strip (replace their 600/1200 pads)",
        pier: { b: 215, name: "215 dense block (440x215x215, 7.3N), toothed into the wall", src: "Omar 9 Dec: post piers built into the north wall (stiffer, one masonry element)" } },
      vents: { perM: 1500, src: "AD C 4.21: 1500 mm² per m run on opposite walls; periscope vents where the wall shows < 150 above ground; open perpends in the spine wall for cross-flow" },
      loads: { edgeFloorTrib: 0.4, ridgeSpread: 2000, roofDead: 0.95, snow: 0.4, wallDead: 0.7, floorDead: 0.65, floorImposed: 1.5, partitions: 0.5, deckDead: 0.5, deckImposed: 1.5, contFactor: 1.25, concrete: 24, allow: 140,
        src: "ASM characteristic loads (kN/m²): roof 0.95 on slope (metal sheet, OSB, 300 I-joists + Warmcel, plaster), snow 0.4 on plan (s_k 0.5 x 0.8), walls 0.7 (double stud, Warmcel, ply, larch, plaster) to eaves 2320 + 370 floor zone, floor 0.65 + 1.5 imposed + 0.5 partitions, deck 0.5 + 1.5; spine x 1.25 for continuity; roof all to S and N (truss feet take the ridge), except the ridge end at the east gable: a point load (ridge from the nearest truss) spread over 2 m of strip; east wall: gable wall at average height, 0.4 m edge strip of floor, half the east deck; vs GI 140 kPa allowable" } },
    stripB: { b: 750, h: 450, src: "JC p23 Annex 2029 / JV 1000 (Phase B, cast with Phase A)",
      // centreline rectangle + north extension, mm in this frame
      rect: [[-7072,-4980],[-20,6637]], ext: [[-20,7015],[-20,9852]] }
  },

  // Brick piers under ground beams (centre X, centre Y, sizeX, sizeY)
  piers: {
    rows: {
      south: { y: 126,  xs: [3502,6734,8843,11132,13373], size:[[440,350],[440,350],[440,350],[440,350],[350,350]] },
      mid:   { y: 5251, xs: [3492,6735,9966,13373],       size:[[440,215],[440,215],[440,215],[350,440]] },
      north: { y: 9151, xs: [3502,6734,8843,11132,13373], size:[[440,350],[440,350],[440,350],[440,350],[350,350]] },
      wc:    { y: 3599, xs: [3491],                       size:[[440,215]] }
    },
    src: "JV 1000 pier/pad rectangles; spans match JC p20 (3.4/3.2/2.1/2.3/2.2)"
  },

  // Canopy/deck posts 150x150 on 215 brick piers on 600 pads (unless on 1200 pad / strip)
  posts: {
    section: [150,150], grade: "C18 (Folia: Douglas fir, OSMO TBC)", topZ: 2400,
    list: [
      [556,-1147,"pad600"],[4555,-1147,"pad600"],[8956,-1147,"pad600"],[12955,-1147,"pad600"],[15990,-1147,"pad600"],
      [15990,2454,"pad600"],[15990,5950,"pad600"],[15990,9551,"pad600"],
      [156,9551,"strip"],[4555,9551,"pad600"],[8957,9551,"pad1200"],[12956,9551,"pad1200"]
    ],
    src: "JV 1000/1001 (P markers, 215 piers, 600 pads)", topSrc: "ASM ≈ eaves, FA GA800 scaled"
  },

  floor: {
    build: [ // top down from FFL - FA DD100
      { name: "Solid ash boards (finish zone 20)", t: 20, src: "Omar stated (ash); FA DD100 20 finish zone TBC", status:"Omar" },
      { name: "38x50 battens - service zone", t: 38, src: "FA DD100", status:"drawn" },
      { name: "12 Propassiv board, taped (airtight deck)", t: 12, src: "FA DD100", status:"drawn" }
    ],
    joistDepth: 350, joistDepthSrc: "Omar 26 Dec: back to Jengo 350x47 to match the 350 glulam ground beams (was Omar 1 Dec: 300 I-joists filled with Warmcel (JC JoistMaster checked 300x47, cut 4.95 m; JV 1001 / Annex 2022 drew 350x47)", gap: "G-03",
    joistB: 47,
    southBay: { spacing: 400, xs: [97,497,897,1297,1697,2097,2497,2897,3297,3697,4097,4497,4897,5297,5697,6155,6555,6955,7355,7755,8155,8611,9011,9411,9811,10211,10611,11011,11411,11811,12211,12611,13010], src:"JV 1001 (33 No.) / JC p19" },
    northBay: { spacing: 600, xs: [354,954,1553,2154,2211,2753,3354,3953,4554,5153,5755,6354,6411,7011,7611,8211,8811,8868,9467,10068,10667,11268,11867,12469,13068], src:"JV 1001 (22 + 3 doubled under stabilising walls)" },
    noggins: { rule: "1 row at mid-span ≤4.5m; 2 rows at third points >4.5m", src: "Jengo note 27" },
    insulation: { name: "Warmcel or mineral wool fill (TBC)", short: "Warmcel or mineral wool (TBC)", density: 45, src: "Omar 26 Dec, proposed: Warmcel or mineral wool (blown, e.g. Supafil Frame, or slabs), TBC on price; mineral wool doesn't take up water over the damp void (was FA DD100 Warmcel full fill)", gap: "G-06" },
    underside: { name: "12 cement-bonded particleboard (Viroc / Cembrit) under joists, non-combustible, + Solitex Plus above", t: 12, src: "Omar 30 Nov: non-combustible underside for fire safety (replaces FA DD100 unlabelled 13 board); product ASM", gap: "G-45" },
    plinth: { // Omar 30 Nov / 4 Dec: skirt round the Phase A platform, Herefordshire STONE (Omar 4 Dec: back to stone, works better / ties in with Phase B), 175 in from the deck edge; ground to underside of deck joists/floor; replaces the Tricoya fascia (fire risk)
      material: "stone", // "stone" | "earth blocks" (alternative kept below: earthSrc, block, baseAboveGL)
      layout: "proud", // Omar 27 Dec: "proud" = the skirt stands out past the deck edge like the Phase B stone (deck beam sits on it, metal flashing on top); "setback" = the earlier runs, 175 in under the deck
      proudRuns: [ // Omar 27 Dec: proud of the deck, OUTSIDE the deck posts (they stay on their own pads, clear of the stone): 200 thick, 25 gap to the post piers; top at the deck-beam soffit; the flashing runs back over the gap to the deck beam (notched round the posts); flashTo = where it stops
        { side: "S, outside the posts", ax: "X", at: -1380, t: 200, from: 361, to: 16323, top: "deck", flashTo: -1197 },
        { side: "E, outside the posts", ax: "Y", at: 16223, t: 200, from: -1480, to: 9884, top: "deck", flashTo: 16040 },
        { side: "N house wall", ax: "X", at: 9784, t: 200, from: -200, to: 16323, top: "deck", flashTo: 9328 }, // Omar 27 Dec: same as the other sides, outside the north posts too (no deck there doesn't matter); shelf back to the house wall
        { side: "W end, north of Phase B", ax: "Y", at: -100, t: 200, from: 7167, to: 9884, top: "deck", flashTo: 0 } ],
      flashing: { over: 25, t: 20, src: "Omar 27 Dec: metal flashing on top, as Phase B's stone; drip on the outside" },
      cap: { t: 45, fall: 1 / 30, src: "Omar 27 Dec: the shelf over the skirt is the same deck boards as the deck (not black flashing), sloping slightly outwards so water runs off; boards on battens over a hidden flashing/DPC so the timber stays off the stone" },
      stoneSrc: "Omar 4 Dec: Herefordshire rubble stone, 300 thick, NHL lime mortar, from footing to underside of the deck joists/floor; DPC 150 above ground",
      baseAboveGL: 200, earthSrc: "Omar 2 Dec: Omar-made stabilised compressed/rammed earth blocks (site soil + sharp sand, ~7% cement or NHL), about 290x140x90, two blocks wide, earth-lime mortar, built after the house on a stone base course 200 above ground with DPC; mix to be tested", block: { l: 290, w: 140, h: 90, joint: 10 },
      t: 300, footing: { b: 300, d: 150, topBelowGL: 50 },
      runs: [ // centre line of the 300 wall; set 175 in from the deck edge (Omar 2 Dec: 6-8 in under the deck for shelter). top: "joists" = under the deck joists (FFL-170), "floor" = under the ring beam (FFL-420)
        { side: "S, under deck", ax: "X", at: -872, from: 0, to: 15865, top: "joists" },
        { side: "E, under deck", ax: "Y", at: 15715, from: -1022, to: 9426, top: "joists" },
        { side: "N, under deck (NE)", ax: "X", at: 9276, from: 13547, to: 15865, top: "joists" },
        { side: "N house wall", ax: "X", at: 9178, from: 270, to: 13547, top: "floor" } ],
      vents: { n: 10, w: 215, h: 140, net: 6500, src: "Approved Doc C 1.12: ≥1500 mm²/m of wall or ≥500 mm²/m² of floor, whichever greater → ≈63,500 mm²; 10 No. 215x140 SS louvre + 3 mm mesh ASM" },
      hatch: { on: false /* Omar 28 Dec: no door in the skirt; if he ever needs under the house he takes out some stone */, side: "N house wall", x0: 11700, x1: 12400, h: 650, src: "Omar 30 Nov: locked access door for Omar; steel, size/position ASM" },
      src: "Omar 30 Nov / 4 Dec: stone skirt from ground to underside of the deck/floor, set 175 in from the deck edge, replaces Tricoya fascia (fire safety, G-45)",
      footSrc: "Omar, proposed (26 Dec): very basic footing, carries only a few courses of stone; paving slabs or a small 300x150 strip, laid after the house", gap: "G-45" },
    hangerPerJoistEnd: 1
  },

  groundBeams: [ // FA DD100: the 2 plies are separate ring beams under each stud leaf, 120 apart, Warmcel between
    { id:"GB1-S out", name:"350x90 GL28 ring beam (outer ply)", b:90, d:350, axis:"X", from:0, to:13547, at:-5, src:"JC Annex 2023 / JV 1001 / FA DD100" },
    { id:"GB1-S in",  name:"350x90 GL28 ring beam (inner ply)", b:90, d:350, axis:"X", from:0, to:13497, at:255, src:"JC Annex 2023 / JV 1001 / FA DD100" },
    { id:"GB1-N out", name:"350x90 GL28 ring beam (outer ply)", b:90, d:350, axis:"X", from:0, to:13547, at:9283, src:"JC Annex 2023 / JV 1001 / FA DD100" },
    { id:"GB1-N in",  name:"350x90 GL28 ring beam (inner ply)", b:90, d:350, axis:"X", from:0, to:13497, at:9023, src:"JC Annex 2023 / JV 1001 / FA DD100" },
    { id:"GB2-E out", name:"350x90 GL28 ring beam (outer ply)", b:90, d:350, axis:"Y", from:300, to:8978, at:13502, src:"JC Annex 2024 / JV 1001 / FA DD100" },
    { id:"GB2-E in",  name:"350x90 GL28 ring beam (inner ply)", b:90, d:350, axis:"Y", from:300, to:8978, at:13242, src:"JC Annex 2024 / JV 1001 / FA DD100" },
    { id:"GB3-M", name:"1 No. 350x100 GL28 glulam", b:100, d:350, axis:"X", from:0, to:13197, at:5251, src:"JC p20 Annex 2025 / JV 1001" }
  ],

  deck: {
    joist: { b:50, d:150, name:"150x50 C18 decking joist", src:"JC p21 Annex 2028 / JV 1001" },
    beam:  { b:100, d:200, name:"200x100 C18 deck beam", src:"JC p21 Annex 2026/2027 / JV 1001" },
    boardT: 20, boardSrc: "FA DD100: 20 Chestnut or Douglas decking, top at FFL, laid to falls / 5mm gaps",
    south: { joistXs:[390,990,1590,2190,2790,3390,3990,4590,5189,5790,6390,6991,7590,8190,8790,9390,9990,10590,11190,11790,12390,12990,13590,14190,14791,15390], y0:-1068, y1:-24 },
    east:  { joistYs:[26,85,626,1226,1825,2426,3025,3625,4225,4825,5425,6025,6626,7226,7826,8426,9026], x0:13547, x1:15929 },
    beamS: { y:-1147, x0:0, x1:16065 }, beamE: { x:15990, y0:-1068, y1:9488 }, beamN: { y:9551, x0:12955, x1:15990 }
  },

  context: { wallH: 2320, ridgeZ: 4495, pitch: 20, src: "FA GA801 S6 roof outline (top of roof) / JC wind calc 20°; walls & roof not yet modelled",
    B: { eavesZ: 5183, ridgeZ: 7748, src: "FA GA801 S7 roof outline; GA601" } },

  // ---------------- PHASE B (two-storey west wing) ----------------
  phaseB: {
    FFLrel: 444, src_ffl: "FA GA800/GA801: 148.954 vs 148.510",
    outer: [[-7354,-5262],[268,6918]],  // outer face of 370 brick/block outer skin (JV 1000)
    skinT: 362, blockT: 100,             // JV 1000: 362 outer skin, 102 thermal block
    blockSrc: "JV 1000: 370 brick/block outer skin (carries 200 stone + outer stud); 100 thermal block 3.6N (carries inner stud)",
    westOwnBlock: { x0:-200, x1:-101, y0:6556, y1:9175, src:"JV 1000: 100 thermal block under Phase A's own short west wall, on strip extension" },
    internalBlocks: [ { y0:-302, y1:-203 }, { y0:1870, y1:1969 } ], internalSrc: "JV 1000/1001: 100 thermal block under internal loadbearing stud walls (no foundation drawn)", internalGap: "G-22",
    dpcBelowFFL: 150,
    screed: { t: 75, src: "Omar 29 Nov: concrete screed finished floor in B (overrides DD101 power-floated slab); 75 sand-cement with UFH pipes ASM" },
    platform: { z: 135, apron: 1500, batter: 3, terrace: { on: true, grade: 6, bank: 3, src: "Omar 27 Dec: uphill (west and south) the cut runs out at a gentle 1 in 6 to the cut-off drain, 3 m off B; the bank above the drain is steeper (1 in 3). Cut with the foundations" }, src: "FA DD101 external level 148.645 (FFL B −309); 1:3 batter as GA600; 1.5 m apron W/S/N ASM; Omar: level the ground under B" },
    slab: { // FA DD101: 150 slab top = FFL B, DPM, 250 EPS70, sand blinding, hardcore; strip top FFL B -705
      rc: 150, eps: 250, sand: 50, hardcore: 150, stripTopBelowFFL: 780, // DD101 705 + 75 screed (slab dropped for screed)
      src: "FA DD101 (slab finish = FFL, DPM, 250 EPS70 Jabfloor HP, sand, hardcore); JC p22 (150 RC20/25 A193)",
      status: "later" },
    dd101: { celcon: 100, core: 120, cavity: 62, stone: 200, stoneAboveFFL: 40, src: "FA DD101: 2 x 100 Celcon thermal block (3.6) with EPS core under the twin studs; 12 + 50 Surecav cavity; 200 stone/blockwork below ground" },
    ffJoists: { depth: 300, topRel: 3288, src: "JV 1003 (300x72 metal web @600) vs JC Annex 2011 (300x47)", gap: "G-26",
      list: [ // [X0,X1,Y0,Y1] from JV 1003 vectors
        [-6414,-6366,-4699,-203],[-5813,-5767,-4699,-203],[-5214,-5165,-4699,-203],
        [-4626,-4554,-4699,756],[-4568,-4497,-4699,756],
        [-4145,-4073,-4699,6355],[-3546,-3474,-4699,6355],[-2945,-2873,-4699,6355],[-2346,-2274,-4699,6355],[-1745,-1673,-4699,6355],[-1146,-1074,-4699,6355],[-545,-473,-4699,6355],
        [-4088,-4016,-302,1969],
        [-6545,-6473,1869,6355],[-5946,-5874,1869,6355],[-5345,-5273,1869,6355],[-4746,-4674,1869,6355],
        [-4590,-4135,709,756] ] },
    stepRound: 225
  },

  // ---------------- ROOF STRUCTURE (Andy / Jengo 1003, 1005, 1006 + calcs) ----------------
  roofA: {
    pitch: 20, ridgeY: 4636, topAtRidge: 4420, src: "JV 1003 plan positions; JV 1006 truss elevations (scaled 1:50); pitch 20° (JC wind calc); top-of-structure from GA801 S6 roof line",
    rafters: { b: 60, d: 300, name: "300x60 I-joist rafter @600 (Omar 1 Dec; JC JoistMaster checked 300x63; to manufacturer's design)", y0: -199, y1: 9477, xs: [444,1044,1644,2244,2843,4043,4644,5243,5844,6443,7044,7643,8243,8637,9444,10044,10644,11244,11844,12444,13044], src: "JV 1003 / JC Annex 2002; Omar 6 Dec: truss 1 takes the place of the rafter at 3444; 8637 added so spacing stays <= 600 next to truss 2 (ASM, Jengo to confirm)" },
    ridge: { b: 90, d: 400, name: "400x90 GL28 glulam ridge beam", x0: -299, x1: 13696, src: "JV 1003 / JC Annex 2003 (span 5.3, 225 spreaders)",
      // Omar 9 Dec: with two trusses the ridge goes in three lengths, butt-jointed over the trusses, 300 deep (flush with the 300 rafters, nothing hangs below the vault)
      split: { d: 300, b: [90, 140, 90], grade: "GL28", src: "Omar 9 Dec: three glulam lengths delivered together, jointed over truss 1 and truss 2; widths ASM for spans 3.7 / 5.6 / 4.7 m, Andy to size" } },
    intTruss: { at: [ /* Omar 6 Dec 2-bed proposal: two trusses, symmetric bays 3.85 / 5.18 / 3.85 */
      { x: 3444, open: true, name: "Truss 1 (in the shower/utility east wall)", src: "Omar 6 Dec: new, on the rafter line 3444, inside the east wall of the shower/utility block (3329-3494); S end on the entrance-glazing jamb, N end on solid wall (Bedroom 1 window moved east) – Jengo to confirm (G-55)" },
      { x: 9030, open: false, name: "Truss 2 (closed gable)", src: "JV 1006 truss moved from x 8844 to 9030 (Omar 6 Dec), over the Bedroom 2 / kitchen wall" } ],
      /* Omar 29 Nov: rafters lined in with the vault, tie beam exposed below the ceiling */ y0: -199, y1: 9477, tie: { b: 90, d: 300, topZ: 2596, name: "300x90 GL28 tie beam" }, rafter: { b: 90, d: 350, name: "350x90 GL28 truss rafter" }, src: "JV 1006 internal feature truss; JC Annex 2004 (section sizes conflict, G-16)" },
    canopyS: { b: 50, d: 125, y0: -1223, y1: -199, xs: [555,955,1355,1755,2155,2556,2956,3356,3756,4156,4556,4956,5356,5756,6156,6556,6956,7355,7755,8155,8555,8955,9355,9755,10155,10556,10956,11356,11756,12156,12556,12956,13356], name: "125x50 C18 canopy rafter @400", src: "JV 1003 / JC Annex 2005" },
    canopyN: { b: 50, d: 125, y0: 9477, y1: 10478, xs: [-246,555,955,1355,1755,2155,2556,2956,3356,3756,4156,4956,5356,5756,6156,6556,6956,7355,7755,8155,8555,9355,9755,10155,10556,10956,11356,11756,12156,12556,13356], name: "125x50 C18 canopy rafter @400", src: "JV 1003" },
    canopyE: { b: 50, d: 125, y0: -1223, y1: 10478, xs: [13756,14156,14556,14956,15356,15756], name: "125x50 C18 canopy rafter @400", src: "JV 1003" },
    braces: { xs: [155,4555,8956,12955], y0: 9551, y1: 10478, b: 100, d: 125, drop: 700, name: "125x100 C18 cantilever brace & rafter", src: "JV 1003/1006 cantilever brace elevation (drop ASM)" },
    eavesS: { y: -1148, x0: 281, x1: 15915, name: "200x100 C18 canopy eaves beam", src: "JV 1003 / JC Annex 2006-07" },
    eavesN: { y: 10428, x0: -371, x1: 15991, name: "200x100 C18 canopy eaves beam", src: "JV 1003 / JC Annex 2006" },
    purlinsE: { ys: [1739, 4637, 7515], x0: 13696, x1: 15991, names: ["200x100 C18 canopy purlin", "200x100 C18 canopy ridge beam", "200x100 C18 canopy purlin"], src: "JV 1003/1006 (hung onto external truss)" },
    extTruss: { x: 15990, y0: -1223, y1: 10478, sec: { b: 100, d: 175 }, tieTopZ: 2229, strutTo: [1739, 7515], name: "175x100 C18 exposed local timber", src: "JV 1006 external feature truss / JC Annex 2008" }
  },
  roofB: {
    pitch: 30, ridgeX: -3546, topAtRidge: 7650, src: "JV 1005 plan; pitch 30° from GA801 S7 roof line (BA also 30°)",
    rafters: { b: 47, d: 300, x0: -7353, x1: 111, trimNote: "clipped flush with cladding both eaves (JV 1005 tails to 255 on east trimmed, G-40)", ys: [-5233,-4632,-4033,-3432,-2833,-2232,-1632,-1032,-432,168,568,1088,1488,2088,2688,3288,3888,4489,5088,5689,6288,6888], name: "300 deep I-joist rafter @600 (Omar 1 Dec)", src: "JV 1005 / JC Annex 2000" },
    ridge: { b: 90, d: 350, y0: -5255, y1: 6911, name: "350x90 GL28 glulam ridge beam", src: "JV 1005 / JC Annex 2001 (span 4.5)" },
    ridgeLintels: { ys: [-250, 1908], x0: -4266, x1: -3087, b: 180, d: 150, name: "4 No. 150x45 C24 lintel under ridge", src: "JV 1004/1005 / JC Annex 2009" },
    plates: { xs: [-7323, 233], b: 45, d: 90, y0: -5232, y1: 6888, name: "wall plate (size ASM)", src: "JV 1005 outline" }
  },

  // ---------------- INTERIOR (Folia GA100 / GA101, Stage 4 initial – walls likely to move, Omar 29 Nov) ----------------
  // site drainage (Omar 10 Dec). One drainage layer: cut-off drain, roof water to the attenuation basin and out to the ditch, foul water to the treatment plant and drainage field.
  // Sources: H+H Drainage strategy 4 Jun 2025 (system, sizes, rules); Arbor PL051 Service Plan (Feb 2025: positions; registered on the DGA survey levels to ~0.01 m); OS refs of H+H's test holes (via survey stations IG1/IG2).
  // Levels: laid on the survey ground (triangulated). Where a decision was taken that the sources leave open, the item carries a question (q) and shows highlighted.
  // landscape and garden features (Omar 27 Dec): own layer, on by default
  garden: {
    rill: { on: true, route: [[11388, -6806], [20465, -7455]], inner: 700, bed: 100, footing: 150, water: 100, fall: 1 / 200, spout: 30, springAt: 0.6,
      // Omar 27 Dec (option 2): moved ~5 m east onto the flat, lower part of the courtyard so the water sits ~0.3 m below it; wider; edges raised, water stays where gravity puts it
      north: { wall: 450, top: 450, cap: { w: 480, t: 100, over: 30 }, name: "sitting wall" },   // courtyard side: a level seat 450 above the courtyard, facing south into the sun
      south: { wall: 250, top: 150, cap: { w: 300, t: 75, over: 30 }, name: "low edge" },        // planting side: a low kerb the planting runs up to
      ends: { wall: 300 },
      name: "Stone rill: one still sheet of water held level by a sawn stone lip at the east end; drain water drops in at the west end (a small cascade), the spring part-way along. Courtyard side a level stone sitting wall, planting side a low edge",
      src: "Omar 27 Dec: water channel where PLAN's corten trough was, in Herefordshire stone (no corten); fed by the cut-off drain and the spring; then option 2: wider, raised edges, ~5 m further east where the courtyard is lower. Alexander (sitting wall at the water's edge, sound of water) meets Ando (one level water plane, level datum lines)", q: ["D12"] },
    drive: { on: true, width: 3200, routes: [[[28510,-59840],[25640,-55840],[21920,-51070],[18330,-46060],[14740,-41050],[11280,-35800],[8180,-31050],[6280,-27560],[4510,-23820],[2770,-21220],[1050,-18570],[-850,-15080],[-2260,-11840],[-3320,-9720]], [[4740,-24570],[4940,-21240],[5740,-18550],[7510,-16360]], [[6180,-26570],[10060,-26310],[14320,-26500]]], head: [[-4820,-4880],[-430,-7190],[-630,-10520],[-3490,-11810],[-6530,-9900],[-6840,-6930]], build: "20 natural stone chippings (pink/grey) on 150 Type 1 sub-base",
      name: "Gravel drive", src: "PLAN SD 100: 20mm natural stone chippings to the driveway; line traced from the plan (registered on the house and the proposed levels, about ±1 m)" },
    planting: { on: true, trees: [[3570,-3380],[160,-6070],[1830,-11190],[19880,-3880],[24550,-9460],[7200,-20500]], orchard: [[-12790,-20000],[-7840,-21480],[-16940,-23730],[-11550,-25320],[-6270,-26550],[-15470,-28860],[-10320,-30330],[-4980,-31780],[-19470,-32670],[-14130,-34120],[-8980,-35590],[-3780,-36590],[-22950,-36320],[-18000,-37810],[-12810,-39300],[-7710,-40740],[-2470,-42140],[-21810,-41600],[-16360,-42730],[-11440,-44380],[-6290,-45850]], beds: [[[9630,-9380],[26520,-12810],[26300,-13300],[9500,-10300]],[[1810,-1500],[5480,-1900],[5770,-5480],[3290,-6040],[750,-3770]],[[-7830,-6100],[-7900,-10730],[-4800,-15480],[-2130,-17510],[-1720,-15550],[-4500,-13150],[-6400,-9650],[-6820,-6320]]], tree: { h: 2400, d: 900 }, fruit: { h: 1800, d: 700 }, shelter: { h: 1500, d: 110 }, // Omar 27 Dec: young whips and maidens (grown or bought small), not big stock; in deer shelters
      src: "PLAN SD 100: proposed trees round the house and courtyard, new orchard, ornamental shrub/grass/perennial beds (traced, about ±1 m); planting per PLAN SD 1001 (condition 7: first planting season)" },
    barn: { on: true, c: [19782, -19144], L: 18300, W: 12100, rot: -3, eaves: 3100, ridge: 5670, overhang: 150,
      name: "Existing agricultural barn (kept as it is): steel portal frame, corrugated metal sides, cement-fibre roof",
      src: "Omar 27 Dec: barn stays exactly as it is, in agricultural use (none of the outbuilding proposals done, so Class Q stays open). Massing only. Size and heights from Arbor PL102/PL605/PL607 (18.3 x 12.1 m, eaves ~3.1 m, ridge ~5.7 m above the east-end ground); position from PLAN SD 100" } },

  siteDrain: {
    src: "Omar 10 Dec: drainage layer from H+H strategy + PL051, worked through against the current house and survey levels; questions D1-D11 open",
    cutoff: { route: [[-10354, 6918], [-10354, -8262], [5000, -8262]], endDepth: 500 /* Omar 27 Dec: the south leg comes up to 500 deep at its east end so it can run into the stone rill (the west leg stays ≥ 1.0 m) */, crossing: null /* Omar 27 Dec: south leg now runs inside the tanker stands and the drive head, so the drive no longer crosses it (was a 4.5 m slab at [2548, -15000]) */, depth: 1000, minFall: 0.01, trench: 600, bed: 50, cap: 150, pipe: 110,
      name: "Cut-off French drain: 110 perforated pipe on 50 bed, 20-40 clean stone, geotextile wrap, 150 topsoil/gravel cap",
      src: "Omar 27 Dec: both legs brought in close, 3 m off Phase B's outer walls (were 10 m west and 9.7 m south), so the cut west of B stays small; invert stays near or above B's formation (1.0 m below ground), Andy to confirm. Was (Omar 10 Dec): moved off the drive, so both PL051 tanker stands and the drive head sit inside it; 1.0 m min below ground, ≥ 1:100 fall; rodding eye at each end and corner", q: ["D7"] },
    chamber: { at: [21100, -7900], name: "450 inspection chamber: rill outlet (cut-off drain + spring water) on its way to the outfall", src: "ASM" },
    // gravity and pumped runs, laid in this order. start: { below } = depth of invert below ground at the first point; from = start at the end invert of earlier run(s) (minus drop)
    runs: [
      { id: "rillFeed", from: ["cutoff"], route: [[5000, -8262], [11388, -6806]], pipe: 110, cover: 200 /* under the courtyard, slab-protected, so the water can sit as high as the drain allows */, minFall: 0.01, kind: "sw",
        name: "110 solid pipe: cut-off drain into the head of the stone rill", src: "Omar 27 Dec: the cut-off drain and the spring both feed the rill" },
      { id: "carrier", from: ["rill"], route: [[20465, -7455], [21100, -7900], [31000, -12500], [47000, -19800], [51100, -15400]], pipe: 110, cover: 600, minFall: 0.01, kind: "sw",
        name: "110 solid pipe: rill outlet (cut-off drain + spring water) to the outfall, joining below the flow control", src: "Omar 27 Dec: from the rill outlet. Omar, proposed: groundwater bypasses the basin's storage (it is not new run-off)", q: ["D6"] },
      { id: "roof", start: { below: 600 }, route: [[500, -4500], [14000, -4500], /* Omar 27 Dec: moved north from -6600 to clear the stone rill */ [33900, -350]], pipe: 110, cover: 450, minFall: 1 / 60, kind: "sw", floor: "basin",
        name: "110 uPVC roof-water collector to the basin inlet (gullies and branches from downpipes not drawn)", src: "H+H: roof water via roddable gullies to the basin, 110 uPVC BS EN 1401; route after PL051 (house to basin)" },
      { id: "orifice", start: { basin: 150 }, route: [[51470, -16920], [51100, -15400]], pipe: 150, cover: 300, minFall: 0.01, kind: "sw",
        name: "150 pipe from the flow-control chamber", src: "H+H: 2 l/s protected orifice chamber at the basin outlet" },
      { id: "outfall", from: ["carrier", "orifice"], drop: 20, route: [[51100, -15400], [50300, -2000], [49300, 4800]], pipe: 150, cover: 600, minFall: 0.01, kind: "sw",
        name: "150 outfall to the boundary ditch at the site's low north-east side", src: "Omar, proposed: PL051 sends the outfall south-east to the watercourse, but the survey there is ~147.7, above the basin (~145.5); the ditch at the north-east is the low side (~143.8)", q: ["D5", "D4"] },
      { id: "foul", start: { below: 600 }, route: [[3000, 9778], [10170, 9778], [19299, 10500]], pipe: 110, cover: 600, minFall: 1 / 60, kind: "foul",
        name: "110 uPVC foul drain: house to treatment plant (internal runs to the exits not drawn)", src: "H+H: 110 uPVC BS EN 1401, ICs at ≤30 m and changes of direction; exits ASM from the GA100 fixtures (shower room/en-suite at the west, kitchen at the north)" },
      { id: "treated", from: ["plant"], route: [[21901, 10500], [22800, 10500]], pipe: 110, cover: 600, minFall: 1 / 60, kind: "foul",
        name: "110 treated-effluent pipe: plant to Phos-Lite", src: "H+H: Phos-Lite P1 immediately downstream of the plant", q: ["D2"] },
      { id: "effluent", from: ["treated"], drop: "phosLite", route: [[24000, 10900], [30000, 22000], [37837, 37273]], pipe: 110, cover: 600, minFall: 1 / 60, kind: "foul", floor: "field",
        name: "110 uPVC effluent pipe: Phos-Lite to the drainage-field distribution chamber (falls ~3.5 m; shallow at the field so it feeds the 100-deep pipes)", src: "Omar, proposed: gravity throughout (field ~142.5, plant outlet ~146.2)", q: ["D1"] } ],
    plant: { at: [20600, 10500], L: 2602, W: 1650, H: 1935, inlet: 550, outlet: 625, name: "Marsh Ensign EN6 package treatment plant (6pe, gravity outlet), 230 V + clean water supply", src: "H+H: EN6 + Phos-Lite P1 (6pe); Marsh data: 2602x1650x1935, inlet invert 550, outlet 625", q: ["D1", "D10"] },
    phosLite: { at: [23400, 10900], d: 1200, H: 1500, drop: 150, name: "Marsh Phos-Lite P1 after-treatment unit", src: "H+H; size and inlet-outlet drop ASM", q: ["D2"] },
    tanker: { at: [1936, -12777], reach: 30000, name: "Tanker stand (PL051: plant within 30 m)", src: "PL051 30 m circle", q: ["D7"] },
    field: { chamber: [37837, 37273], trenches: [[[36237, 37698], [31156, 58075]], [[39050, 38400], [33970, 58776]]], width: 900, pipeBelowGL: 100, stoneBelowGL: 300, stoneAboveGL: 100, mound: 500, moundSide: 1000,
      name: "Drainage field: 2 trenches 21 m x 0.9 m along the contour, 2 m apart, fed from one chamber; pipe 100 below ground, 500 spoil mound over",
      src: "H+H: ≥37 m², 2 x 21 m x 0.9 m trenches along the contours, invert 100 below ground, 500 cover, ≥15 m from the house, ≥5 m from the boundary; ADH: ≥2 m between trenches; at PL051's field, nudged 4 m north; straight trenches on the best-fit contour (ground varies ±0.4 m along them on the survey: set out with a level on site); stone depths ASM", q: ["D3", "D4"] },
    basin: { c: [42500, -8800], dir: [0.653, -0.758], l: 24000, w: 2000, dig: 600, depth: 500, topsoil: 100,
      name: "Attenuation basin 24 x 2 x 0.5 m (≥23.95 m³), grassed, unlined, along the contour", src: "H+H: 2 x 24 x 0.5 m, dig 600, 100 topsoil back; at PL051's basin position, nudged 2.3 m off the boundary", q: ["D9"] },
    orificeCh: { at: [51470, -16920], name: "Protected orifice flow-control chamber, 2 l/s", src: "H+H" },
    junctionCh: { at: [51100, -15400], name: "Inspection chamber: cut-off drain joins the outfall below the flow control", src: "Omar, proposed", q: ["D6"] },
    headwalls: [ { at: [33900, -350], name: "Mitred concrete headwall: roof water into the basin", src: "H+H" }, { at: [49300, 4800], name: "Mitred concrete headwall: outfall to the ditch", src: "H+H (headwalls); position: Omar, proposed", q: ["D5"] } ],
    questions: [
      { id: "D1", who: "H+H", text: "Treatment plant north-east of Phase A, 7 m off the house and 29.8 m from the tanker stand, gravity throughout: the drains reach it at ~146.25 (a 280 riser) and it falls ~3.5 m to the field (~142.5). PL051's west spot is 1.2 m uphill of where Phase A's drains leave; its east spot is 5.7 m from the current house. OK?" },
      { id: "D2", who: "H+H / Marsh", text: "Phos-Lite P1: size, depth and the drop from inlet to outlet (150 assumed)." },
      { id: "D3", who: "H+H", text: "Drainage field at PL051's spot as two parallel 21 m trenches, 2 m apart, fed from one chamber at the south end (the contour there runs roughly north-south). It is 36 m from the basin (Natural England: 40 m from any drain or watercourse; PL051 itself shows ~38 m) and ~9 m from the north-east boundary. Slope ~10% (limit 15%). OK, and should the basin move south to give 40 m?" },
      { id: "D4", who: "H+H / Matt", text: "PL051 shows a long blue dashed line along the north-east boundary, from the drainage field's corner past the basin to the watercourse. Is it the seasonal ditch or a pipe? If it is the ditch, the field is about 1 m from it (Natural England asks 40 m)." },
      { id: "D5", who: "H+H", text: "Outfall: PL051 sends it south-east to the watercourse, but the ground there (~147.7) is higher than the basin (~145.5). Drawn instead to the boundary ditch at the low north-east side (~143.8). Which ditch, and how deep is its bed at the headwall?" },
      { id: "D6", who: "H+H", text: "The cut-off drain joins the outfall below the 2 l/s flow control, so groundwater does not use the basin's storage. Acceptable for the planning condition?" },
      { id: "D7", who: "Omar", text: "Cut-off drain: both legs brought in to 3 m off Phase B (Omar 27 Dec; were 10 m west and 9.7 m south) to keep the cut west of B small. The tanker stands and the drive head now sit outside it, so the drive no longer crosses it and the crossing slab is gone. Does the drive stop at the tanker stands, or run on up to the house (then it needs a crossing again)?" },
      { id: "D8", who: "Omar / network operator", text: "An overhead power line crosses the site between the house and the basin (PL051, OHL). Clearances for the digger, tanker and plant install." },
      { id: "D9", who: "Omar", text: "Basin built now as H+H's grassed strip. A pond later can only replace it with ≥24 m³ of space above its top water and the 2 l/s control, and must stay 40 m from the drainage field." },
      { id: "D11", who: "Omar", text: "Ground levels: 36 spot levels on PL051 were missing from the model (the drainage-field area and the east). Now added; the field area is ~4.5 m below the house, not level with it. Worth a few site levels along the field and outfall before digging." },
      { id: "D12", who: "Omar", text: "Stone rill in the courtyard (PLAN's trough position, in Herefordshire stone, no corten): fed by the cut-off drain at its west end and by the spring part-way along. The spring pipe's route from the spouts by the barn, and its level, are still to be worked out (it must arrive above the rill's water). The rill sits ~0.5 m below the courtyard: coping and a crossing where people walk." },
      { id: "D10", who: "Omar", text: "Plant needs a 230 V supply and a clean water tap at it (H+H maintenance terms); plus annual desludge and service contract." } ],
    pond: { water: 145.000, depth: 1500, bank: 3, outline: [[39651, 1116], [45200, -900], [50373, -2186], [51451, -9760], [44277, -9336], [39991, -4902]], future: true, name: "Pond (future, location TBC; not built with Phase A)", src: "PLAN Design SD 101 R01: water level 145.000; depth and 1:3 banks ASM. Omar 10 Dec: Phase A first, pond later and maybe elsewhere" } },
  view: { home: { pos: [-12, 15, 24], target: [3.5, -0.3, -2.5] } }, // viewer start / "Reset view" camera (three.js metres: x east, y up, z = -north)
  drainKey: { // the Drainage layer's part toggles; "q: true" items are highlighted while "Highlight questions" is ticked
    parts: [ { name: "Cut-off drain (stone, pipe, rodding eyes)", colour: "#b9b2a5", groups: ["drainStone", "drainPipe", "rodEye", "crossing"] },
             { name: "Roof water: collector, basin, flow control, outfall", colour: "#3b6e8f", groups: ["swPipe", "chamber", "basin", "headwall"] },
             { name: "Foul: treatment plant, Phos-Lite, drainage field", colour: "#7a5c3a", groups: ["foulPipe", "plant", "plantLid", "fieldStone", "fieldMound", "foulCh"] },
             { name: "Tanker stand (30 m reach)", colour: "#a33", groups: ["tanker"], off: true },
             { name: "Pond (future, location TBC)", colour: "#3b6e8f", groups: ["pondWater"], off: true } ] },
  foundationKey: {
    // Omar 18 Dec: below-ground parts shown at the start (as in version 1), seen dimly through a mostly solid ground; untick "Faint" for see-through ground, untick "Foundations (below ground)" to hide them and make the ground solid
    showAtStart: true, groundWhenFaint: 1, // Omar 18 Dec: grass stays grass (solid) by default; orbit below ground to see the foundations, or untick "Faint" for see-through ground
    belowGround: ["astrip", "ablock", "afaceblk", "pad600", "pad1200", "strip", "bstone", "bsand", "bhardcore", "pstrip"], // how the model draws foundations: concrete smooth and warm, blockwork cool grey with block joints (440x215 + 10)
    concrete: { colour: "#c4b391", groups: ["astrip", "pad1200", "pad600", "strip", "pstrip"], name: "Concrete (strips, pads)" },
    aircrete: { colour: "#d3d4d6", groups: ["ablock"], name: "Trench block (aircrete, below ground)" },
    dense: { colour: "#7f8489", groups: ["ablockD", "apier", "afaceblk"], name: "Dense block (above ground, post piers)" },
    block: { l: 440, h: 215, joint: 10 },
    // panel toggles, one per foundation part (Site layer must be on)
    parts: [ { name: "Concrete strips + post wings", colour: "#c4b391", groups: ["astrip"] },
             { name: "Concrete pads (posts, core)", colour: "#c4b391", groups: ["pad600", "pad1200"] },
             { name: "Trench block (aircrete, below ground)", colour: "#d3d4d6", groups: ["ablock"] },
             { name: "Dense block (above ground, post piers, leaf under the north stone)", colour: "#7f8489", groups: ["ablockD", "apier", "afaceblk"] },
             { name: "Brick piers (south + east posts, core)", colour: "#b4532a", groups: ["postpier", "pier"] },
             { name: "DPC + wall plates", colour: "#c9a46a", groups: ["dpc", "aplate"] },
             { name: "Skirt footing (concrete, option)", colour: "#c4b391", groups: ["pstrip"] },
             { name: "Phase B strip, masonry + slab base", colour: "#8d8f93", groups: ["strip", "bskin", "bblock", "bcelcon", "bcore", "bstone", "bsand", "bhardcore"] } ],
    src: "Omar 9 Dec: show concrete vs blockwork, each part toggleable" },
  exteriorFinish: { cladColour: 0xa9744a, sameAsCladding: { groups: ["deckboards", "skirtCap"], labels: ["^External feature truss"] }, lit: 0.3, glow: 0.6, // share of the colour from the light vs constant, so sunlit tops don't blow out against the (vertical, semi-transparent) cladding
    src: "Omar 9 Dec: exterior feature truss and deck boards in the same colour as the cladding" },
  interior: {
    src: "FA GA100 / GA101 (Stage 4 initial, 23 Jun 25), traced from vectors; Folia building ~1.5% larger than JV frame, fitted to frame faces",
    partition: { stud: "89x38 C16 @600", board: 12.5, note: "stud size, boards and acoustic fill ASM" },
    ceilingZoneA: 377, ceilingZoneB: 443, /* 300 rafters + 12 Propassiv + 50 battens + plaster (Omar 1 Dec: was 350 rafters) */ ffDeck: { t: 22, src: "22 T&G chipboard/ply deck on FF joists ASM" },
    stair: { x0: -6881, xTop: -4268, xStart1: -4481, landingX: -5981, yS: [-194, 806], yN: [860, 1860], risers: 15, landingAfter: 7, width: 1000,
      src: "FA GA100: half-turn stair, up westward on the north side, landing at the west wall (lit by W2), up eastward to the FF landing; going/rise ASM (15 x 191)" },
    link: { src: "FA GA100: opening in the B/A party wall, Entrance (Upper) down to Entrance (Lower); Omar 27 Dec: 3 shallow, long steps (148 rise; going 380: 2R+G 676, Part K 550-700)", steps: 3, going: 380 },
    walls: [{"lv": "A", "box": [1959, 6286, 2124, 8916], "name": "En-suite / Bedroom 1", "kind": "partition"}, {"lv": "A", "box": [5524, 5334, 5686, 8916], "name": "Bedroom 1 / Bedroom 2", "kind": "partition", "src": "Omar 6 Dec 2-bed proposal: moved ~0.7 m west (was 6208-6370)"}, {"lv": "A", "box": [8948, 5174, 9113, 8916], "name": "Bedroom 2 / Kitchen (full height, acoustic)", "kind": "partition", "src": "Omar 6 Dec 2-bed proposal: full height under truss 2 (was stub 8708-8873, to y 7210)"}, {"lv": "A", "box": [62, 5174, 3666, 5334], "name": "Corridor wall west (En-suite, Plant)", "kind": "partition"}, {"lv": "A", "box": [4530, 5174, 7900, 5334], "name": "Corridor wall east (Bedroom 1, Bedroom 2)", "kind": "partition"}, {"lv": "A", "box": [8800, 5174, 8948, 5334], "name": "Bedroom 2 door nib (door 7900-8800 off the living room)", "kind": "partition", "src": "Omar 6 Dec 2-bed proposal"}, {"lv": "A", "box": [969, 3517, 3329, 3677], "name": "Plant & utility / Shower room", "kind": "partition"}, {"lv": "A", "box": [1278, 1542, 3329, 1701], "name": "Shower room / Entrance", "kind": "partition", "src": "Omar 6 Dec 2-bed proposal: 400 further south (was 1942-2101)"}, {"lv": "A", "box": [3329, 1542, 3494, 5174], "name": "Utility & shower room / Living", "kind": "partition", "src": "Omar 6 Dec 2-bed proposal: extended 400 south"}, {"lv": "A", "box": [1278, 3202, 1439, 3517], "name": "Shower room west (by door)", "kind": "partition"}, {"lv": "A", "box": [1278, 1701, 1439, 2424], "name": "Shower room west (by door)", "kind": "partition"}, {"lv": "BG", "box": [-6954, 1860, -1908, 2026], "name": "Snug / Stair", "kind": "partition"}, {"lv": "BG", "box": [-1908, 1911, -456, 1975], "name": "Snug / Entrance glazed sliding screen", "kind": "screen"}, {"lv": "BG", "box": [-6954, -356, -1828, -194], "name": "Stair / Study & Cloaks", "kind": "partition"}, {"lv": "BG", "box": [-3564, -3755, -3397, -356], "name": "Study / Cloaks & Entrance", "kind": "partition"}, {"lv": "BG", "box": [-1992, -742, -1828, -356], "name": "Cloaks east (by door)", "kind": "partition"}, {"lv": "BG", "box": [-1992, -2003, -1828, -1607], "name": "Cloaks east (by curve)", "kind": "partition"}, {"lv": "BG", "box": [-2816, -2166, -1908, -2003], "name": "Cloaks curved wall (faceted)", "kind": "partition"}, {"lv": "BG", "box": [-3397, -2670, -2743, -2508], "name": "Cloaks curved wall (faceted)", "kind": "partition"}, {"lv": "BG", "box": [-2907, -2670, -2743, -2003], "name": "Cloaks curved wall (faceted)", "kind": "partition"}, {"lv": "BF", "box": [-5201, 5100, -5056, 6398], "name": "En-suite 2 / Bedroom 2", "kind": "partition"}, {"lv": "BF", "box": [-5201, 2145, -5056, 4019], "name": "En-suite 2 / Bedroom 2", "kind": "partition"}, {"lv": "BF", "box": [-6961, 1819, -4275, 1998], "name": "En-suite 2 / Stair – ridge support wall", "kind": "structural"}, {"lv": "BF", "box": [-6961, -340, -4275, -161], "name": "Stair / En-suite 1 – ridge support wall", "kind": "structural"}, {"lv": "BF", "box": [-5201, -2739, -5056, -468], "name": "En-suite 1 / Bedroom 1", "kind": "partition"}, {"lv": "BF", "box": [-5201, -4721, -5056, -3820], "name": "En-suite 1 / Bedroom 1", "kind": "partition"}, {"lv": "BF", "box": [-3277, 3208, -427, 3352], "name": "Bedroom 2 / Dressing 2", "kind": "partition"}, {"lv": "BF", "box": [-3277, -522, -3113, 2217], "name": "Landing / Dressing rooms", "kind": "partition"}, {"lv": "BF", "box": [-3113, 739, -427, 920], "name": "Dressing 2 / Dressing 1", "kind": "partition"}, {"lv": "BF", "box": [-3277, -1693, -427, -1531], "name": "Dressing 1 / Bedroom 1", "kind": "partition"}],
    finishes: { walls: "lime plaster", ceilings: "lime plaster", bathrooms: "clay plaster", src: "Omar 29 Nov: lime plaster to all walls and ceilings, clay plaster in bathrooms; timber boarding only to close the void above the internal truss tie; Omar 6 Dec: timber-boarded wall panels where they help wood and plaster read as one (truss 2 wall, service core)", panels: [
      { name: "Kitchen face of the Bedroom 2 / kitchen wall, floor to vault (continues the truss 2 gable down to the floor)", lv: "A", face: [9113, 5174, 9113, 8916], side: "E" },
      { name: "Living face of the service core (shower room + utility), floor to vault: truss 1 sits in this wall", lv: "A", face: [3494, 1542, 3494, 5174], side: "E" },
      { name: "Entrance face of the shower room, to 2.35 m", lv: "A", face: [1278, 1542, 3494, 1542], side: "S", zTop: 2350 } ], panelT: 20 /* zTop: panel stops there (Omar 6 Dec: core boarded to its own 2.35 m ceiling height so truss 1 reads open) */ },
    roomDims: { inset: 450, /* mm from the wall to each dimension line */ lift: 15, line: 18, tick: 250, colour: 0xb3261e, textH: 330, /* mm, height of each size tag */ src: "Room inside dimensions, wall face to wall face, from interior.electrics.rooms rects (Omar 6 Dec)" },
    scalePerson: { height: 1830, shoulder: 460, colour: 0x5a6b7d, src: "6 ft (1.83 m), normal build, for judging scale (Omar 6 Dec)" },
    concreteFloors: { // Omar 6 Dec: polished concrete-look floor (Tadao Ando style: smooth, pale grey) in the kitchen and every bathroom; ash elsewhere
      t: 20, colour: "#9e9c97", bathrooms: true, rooms: [ { lv: "A", name: "A Kitchen", rect: [9113, 5174, 13227, 8916] } ],
      src: "Omar 6 Dec: concrete-look floors (microcement or polished screed, ASM) in kitchen and bathrooms; within the 20 mm finish zone" },
    curtain: { // Omar 6 Dec: heavy curtain to close living from kitchen/dining, track under the truss 2 tie
      x: 9030, y0: 270, y1: 5174, /* inner face of the S wall to the Bedroom 2 / kitchen wall */ gapUnderTie: 15, floorGap: 10,
      pleat: 150, depth: 90, thick: 20, /* folds when drawn */ stackLen: 450, stackDepth: 200, /* parked at both ends when open */
      colour: 0x9c8f78, name: "Heavy interlined wool curtain on a track under the truss 2 tie", src: "Omar 6 Dec: drawable curtain, fabric ~2x run (about 10-11 m), colour ASM" },
    bathrooms: [
      { lv: "A", name: "A En-suite", rect: [62, 5334, 1959, 8916], doors: [["E", 5334, 6286]] },
      { lv: "A", name: "A Shower room", rect: [1439, 1701, 3329, 3517], doors: [["W", 2424, 3202]] },
      { lv: "BF", name: "B first En-suite 2", rect: [-6954, 1998, -5201, 6394], doors: [["E", 4019, 5100]] },
      { lv: "BF", name: "B first En-suite 1", rect: [-6954, -4738, -5201, -340], doors: [["E", -3820, -2739]] } ],
    mvhr: { // INDICATIVE layout pending 21 Degrees' design (quote 21° MVHR-307-26: Zehnder ComfoAir Q450, radial semi-rigid ducts assumed)
      src: "Indicative only: layout from the GA100/GA101 room plan, pending 21 Degrees' duct design (G-50, G-51)", tube: 90, trunk: 160,
      manifold: { x: 900, y: 4300, z: 2450, w: 600, d: 300, h: 250 },
      unitTop: 1800, unitPorts: [[300, 4864], [600, 4864]], roofPorts: [[250, 5000], [600, 5000]], terminalUp: 300,
      runZ: { A: 2480, Abulk: 2720, B: 3140 }, /* A runs sit in the voids above the flat ceilings; Abulk inside the bedroom-side bulkhead */
      flatCeilings: [ // flat ceilings under the vault, at FFL + z. 2350 is a working choice (just under where the vault meets the outside walls, ~2460), not a requirement: centre block could go to ~2900, en-suite/pantry part-flat at ~2900 (Omar 1 Dec: leave at 2350 for now)
        { name: "A plant, utility & shower room", lv: "A", rect: [62, 2101, 3329, 5174], z: 2350 }, { name: "A shower room (south extension)", lv: "A", rect: [1439, 1701, 3329, 2101], z: 2350 },
        { name: "A en-suite", lv: "A", rect: [62, 5334, 1959, 8916], z: 2350 },
        { name: "A bedroom 2", lv: "A", rect: [5686, 5334, 8948, 8916], z: 2350 } ],
      bulkheads: [ { name: "A bulkhead on the bedroom side of the corridor wall, between en-suite and pantry partitions (walls at both ends)", rect: [2124, 5334, 5524, 5534], z0: 2620, z1: 2820, faceSide: "N" /* Omar 6 Dec 2-bed proposal: raised over the truss 1 tie (2296-2596); was 2380-2580 */ /* underside 2.38 m; ducts pass straight through from the en-suite void to the pantry void at the void height, no ups and downs */ } ],
      valves: [ // type: supply / extract; mount: ceiling, wall, floor; path: waypoints [x, y, runZ key] from the manifold
        { room: "A Shower room", type: "extract", mount: "ceiling", at: [2384, 2809, 2350], path: [[900, 2809, "A"], [2384, 2809, "A"]] },
        { room: "A En-suite", type: "extract", mount: "ceiling", at: [1010, 7125, 2350], path: [[900, 7125, "A"], [1010, 7125, "A"]] },
        { room: "A Bedroom 1", type: "supply", mount: "wall", face: "E", at: [2124, 7600, 2250], path: [[900, 7600, "A"], [2050, 7600, "A"]] },
        { room: "A Living", type: "supply", mount: "wall", face: "E", at: [3494, 4300, 2250], path: [[3420, 4300, "A"]] },
        { room: "A Bedroom 2", type: "supply", mount: "ceiling", at: [7317, 7125, 2350], path: [[900, 5394, "A"], [1900, 5394, "A"], [2050, 5394, "Abulk"], [5600, 5394, "Abulk"], [5750, 5394, "A"], [7317, 5394, "A"], [7317, 7125, "A"]] },
        { room: "A Kitchen (grease-filter extract)", type: "extract", mount: "wall", face: "E", at: [9113, 6500, 2250], path: [[860, 5434, "A"], [1900, 5434, "A"], [2050, 5434, "Abulk"], [5600, 5434, "Abulk"], [5750, 5434, "A"], [7400, 5434, "A"], [7400, 6500, "A"], [9040, 6500, "A"]] },
        { room: "A Living / Dining (east)", type: "supply", mount: "wall", face: "S", at: [7500, 5174, 2250], path: [[820, 5474, "A"], [1900, 5474, "A"], [2050, 5474, "Abulk"], [5600, 5474, "Abulk"], [5750, 5474, "A"], [7500, 5474, "A"], [7500, 5254, "A"]] },
        { room: "B Snug", type: "supply", mount: "ceiling", at: [-2747, 4300, 2976], path: [[900, 4300, "B"], [-2747, 4300, "B"]] },
        { room: "B Entrance (Upper)", type: "supply", mount: "ceiling", at: [-1200, -3715, 2976], path: [[900, 4340, "B"], [-760, 4340, "B"], [-760, -3715, "B"], [-1200, -3715, "B"]] },
        { room: "B Study / Guest", type: "supply", mount: "ceiling", at: [-4997, -3326, 2976], path: [[900, 4380, "B"], [-840, 4380, "B"], [-840, -3326, "B"], [-4997, -3326, "B"]] },
        { room: "B Cloaks", type: "extract", mount: "ceiling", at: [-2598, -1275, 2976], path: [[900, 4420, "B"], [-920, 4420, "B"], [-920, -1275, "B"], [-2598, -1275, "B"]] },
        { room: "B FF Bedroom 1", type: "supply", mount: "floor", at: [-3665, -3500, 3330], path: [[900, 4460, "B"], [-1000, 4460, "B"], [-1000, -3500, "B"], [-3665, -3500, "B"]] },
        { room: "B FF Bedroom 2", type: "supply", mount: "floor", at: [-3647, 5300, 3330], path: [[900, 4500, "B"], [-1080, 4500, "B"], [-1080, 5300, "B"], [-3647, 5300, "B"]] },
        { room: "B FF En-suite 1", type: "extract", mount: "wall", face: "W", at: [-5350, -600, 5530], riser: true, path: [[900, 4540, "B"], [-1160, 4540, "B"], [-1160, -600, "B"], [-5350, -600, "B"]] },
        { room: "B FF En-suite 2", type: "extract", mount: "wall", face: "W", at: [-5350, 2300, 5530], riser: true, path: [[900, 4260, "B"], [-5350, 4260, "B"], [-5350, 2300, "B"]] } ] },
    plumbing: { // PROVISIONAL hot & cold water and Phase B underfloor heating (Omar 1 Dec). Heat source not chosen yet (G-52)
      src: "Provisional layout from the GA100/GA101 fixtures; heat source TBC; to be designed by plumber/heating designer (G-52)",
      cylinder: { name: "Unvented hot water cylinder ~210 L (size TBC with heat source)", x: 1240, y: 4110, d: 580, h: 1650 },
      heatStub: { x: 1240, y: 3790, z: 300, note: "primary flow/return capped for the future heat source (ASHP or other, TBC)" },
      zRun: 250, /* low-level runs behind the skirting, in the 50 service batten zone inside the Propassiv (never through the airtight layer) */ zB: 3060, /* B pipes in the FF joist zone (inside the envelope) */
      aRoutes: { // Phase A: waypoints [x, y] along the wall service zones (party wall x≈40, north wall y≈8960, south wall y≈307, partitions at their centre lines)
        "En-suite basin": [[40, 4110], [40, 5822]], "En-suite WC": [[40, 4110], [40, 6742]], "En-suite bath": [[40, 4110], [40, 8960], [1600, 8960]],
        "Kitchen sink (double), under the north window": [[40, 4110], [40, 8960], [10170, 8960]], "Shower room: basin": [[1240, 3597], [2085, 3597]], "Shower room: WC": [[1240, 3597], [3411, 3597], [3411, 2955]], "Shower room: shower 800x800": [[1240, 3597], [3411, 3597], [3411, 2101]],
        "Outside tap (east end of south deck)": [[40, 4110], [40, 307], [13150, 307], [13150, -60]] },
      airtightNote: "Passivhaus approach: all pipes in the service zones on the warm side of the Propassiv; only the outside tap, the mains entry and the A/B party-wall crossing pass through the airtight layer, each in a taped grommet/sleeve",
      riserAtoB: [400, 3800], /* rise in the plant room, cross the party wall in the B FF joist zone */
      conn: { sink: 600, basin: 600, bath: 500, shower: 1000, wc: 300 },
      outsideTap: { x: 13400, y: -60, z: 600, name: "Outside tap (east end of south deck)" },
      ufh: { /* Omar 2 Dec: no UFH in the snug or the study/guest bedroom */ zones: [ 
                      { name: "Entrance (Upper) + Cloaks", rect: [-3397, -4800, -350, -356] }, { name: "Hall east of stair", rect: [-4268, -194, -350, 1860] } ],
        pipe: 16, spacing: 200, edge: 150, maxLoop: 90000, zInScreedBelowFFL: 45,
        manifold: { x: -6840, y0: 1250, y1: 1800, z0: 300, z1: 900, name: "UFH manifold (5-6 port), under the stair" },
        primaryDrop: [-6700, 1940], src: "16 mm PE-RT @200 in the 75 screed (Omar screed + UFH, G-06); loops and spacing to be designed from a heat-loss calc" } },
    electrics: { // PROVISIONAL small-power and lighting layout (Omar 1 Dec: "a decent number for a modern house, not over the top"). Positions are indicative; electrician to design to BS 7671
      src: "Provisional electrical layout (room-by-room allowance, positions indicative); electrician to design and certify (G-53)",
      cu: { name: "Consumer unit, 18-way dual-RCD / RCBO board (A cloaks, inside the envelope)", x: 3290, y: 4400, z0: 1500, z1: 1900 },
      meter: { name: "Meter box, recessed in the north wall under the canopy (Omar 2 Dec: not on the south or west; position TBC with the DNO)", side: "N", x: 2450, y: 9439, yIn: 9178, z0: 500, z1: 1100 },
      sockZ: 300, worktopZ: 1100, runLow: 250, crossZ: 3000, crossY: 4400,
      rooms: [ // rect [x0,y0,x1,y1]; open = sides with no wall (open plan / stair), no sockets there; sk = double sockets (wall, low), wt = double sockets over the worktop, lt = ceiling lights, circuit names below
        { n: "A Entrance (Lower)", lv: "A", rect: [62, 270, 3329, 1542], sk: 2, lt: 2, c: ["A sockets 1", "A lights"] },
        { n: "A Shower room", lv: "A", rect: [1439, 1701, 3329, 3517], sk: 0, lt: 1, c: ["A sockets 1", "A lights"] },
        { n: "A Plant & utility", lv: "A", rect: [62, 3677, 3329, 5174], sk: 3, lt: 1, c: ["A sockets 1", "A lights"] },
        { n: "A Living", open: ["E"], lv: "A", rect: [3494, 270, 8800, 5174], sk: 6, lt: 4, c: ["A sockets 1", "A lights"] },
        { n: "A Dining", open: ["W", "N"], lv: "A", rect: [8800, 270, 13227, 5174], sk: 3, lt: 3, c: ["A sockets 1", "A lights"] },
        { n: "A Kitchen", open: ["S"], lv: "A", rect: [9113, 5334, 13227, 8916], sk: 2, wt: 4, lt: 4, c: ["A kitchen sockets", "A lights"] },
        { n: "A Bedroom 2", lv: "A", rect: [5686, 5334, 8948, 8916], sk: 3, lt: 1, c: ["A sockets 2", "A lights"] },
        { n: "A Bedroom 1", lv: "A", rect: [2124, 5334, 5524, 8916], sk: 4, lt: 2, c: ["A sockets 2", "A lights"] },
        { n: "A En-suite", lv: "A", rect: [62, 5334, 1959, 8916], sk: 0, lt: 2, c: ["A sockets 2", "A lights"] },
        { n: "B Snug", lv: "BG", rect: [-6892, 2026, -350, 6456], sk: 5, lt: 4, c: ["B ground sockets", "B ground lights"] },
        { n: "B Stair hall", open: ["W"], lv: "BG", rect: [-4268, -194, -350, 1860], sk: 1, lt: 2, c: ["B ground sockets", "B ground lights"] },
        { n: "B Study / Guest", lv: "BG", rect: [-6892, -4800, -3564, -356], sk: 4, lt: 2, c: ["B ground sockets", "B ground lights"] },
        { n: "B Cloaks", lv: "BG", rect: [-3397, -2003, -1992, -356], sk: 1, lt: 1, c: ["B ground sockets", "B ground lights"] },
        { n: "B Entrance (Upper)", lv: "BG", rect: [-3397, -4800, -350, -2003], sk: 2, lt: 3, c: ["B ground sockets", "B ground lights"] },
        { n: "B Bedroom 1", lv: "BF", rect: [-5056, -4800, -350, -1693], sk: 4, lt: 2, c: ["B first sockets", "B first lights"] },
        { n: "B En-suite 1", lv: "BF", rect: [-6954, -4738, -5201, -340], sk: 0, lt: 2, c: ["B first sockets", "B first lights"] },
        { n: "B Dressing 1", lv: "BF", rect: [-3113, -1531, -427, 739], sk: 1, lt: 1, c: ["B first sockets", "B first lights"] },
        { n: "B Landing", open: ["W", "N", "S"], lv: "BF", rect: [-4268, -468, -3277, 2145], sk: 1, lt: 2, c: ["B first sockets", "B first lights"] },
        { n: "B Dressing 2", lv: "BF", rect: [-3113, 920, -427, 3208], sk: 1, lt: 1, c: ["B first sockets", "B first lights"] },
        { n: "B Bedroom 2", lv: "BF", rect: [-5056, 3352, -350, 6456], sk: 4, lt: 2, c: ["B first sockets", "B first lights"] },
        { n: "B En-suite 2", lv: "BF", rect: [-6954, 1998, -5201, 6394], sk: 0, lt: 2, c: ["B first sockets", "B first lights"] } ],
      spurs: [ // fixed appliances on their own radial (fused spur or isolator)
        { n: "Induction hob 32A radial", lv: "A", at: [11420, 6866], z: 900, c: "A hob 32A" },
        { n: "Oven / appliances spur (kitchen run)", lv: "A", at: [9300, 8940], z: 600, c: "A kitchen sockets" },
        { n: "MVHR unit fused spur (party wall beside the unit)", lv: "A", at: [80, 4450], z: 1950, c: "A spurs (MVHR, cylinder, alarms)" },
        { n: "Cylinder immersion / controls spur (plant-room south wall)", lv: "A", at: [1240, 3695], z: 1200, c: "A spurs (MVHR, cylinder, alarms)" },
        { n: "UFH manifold wiring centre", lv: "BG", at: [-6870, 1525], z: 1100, c: "B ground sockets" },
        { n: "Outside lights + outdoor socket (deck), on the wall between the living-room windows", lv: "A", at: [4600, 290], z: 1800, c: "A lights" },
        { n: "Outside light (B entrance), on the stone beside the door", lv: "BG", at: [-2300, -4820], z: 2200, c: "B ground lights" } ],
      alarms: [ { n: "Smoke alarm, A entrance", lv: "A", at: [1700, 1100] }, { n: "Smoke alarm, A by bedroom", lv: "A", at: [4000, 5000] }, { n: "Heat alarm, A kitchen", lv: "A", at: [10500, 7000] },
                { n: "Smoke alarm, B entrance", lv: "BG", at: [-1800, -3400] }, { n: "Smoke alarm, B landing", lv: "BF", at: [-3800, 800] } ],
      circuits: { "A sockets 1": "ring", "A sockets 2": "ring", "A kitchen sockets": "ring", "A lights": "light", "A hob 32A": "cooker", "A spurs (MVHR, cylinder, alarms)": "radial",
                  "B ground sockets": "ring", "B first sockets": "ring", "B ground lights": "light", "B first lights": "light" } },
    stuffSrc: "Folia GA100/GA101 furniture & fittings, traced (indicative, not specified); heights ASM",
    stuff: [{"lv": "A", "name": "Kitchen run along north wall (base units + worktop)", "kind": "unit", "box": [9113, 8318, 13137, 8916]}, {"lv": "A", "name": "Kitchen sink (double), under the north window", "kind": "sink", "box": [9776, 8406, 10565, 8866]}, {"lv": "A", "name": "Kitchen island with hob (2.0 m, Omar 6 Dec)", "kind": "unit", "box": [10070, 6247, 12070, 7203]}, {"lv": "A", "name": "Hob", "kind": "hob", "box": [11100, 6672, 11746, 7061]}, {"lv": "A", "name": "Bar stool 1", "kind": "stool", "box": [10450, 5928, 10772, 6211]}, {"lv": "A", "name": "Bar stool 2", "kind": "stool", "box": [10910, 5928, 11232, 6211]}, {"lv": "A", "name": "Bar stool 3", "kind": "stool", "box": [11370, 5928, 11692, 6211]}, {"lv": "A", "name": "Dining table (6 seats)", "kind": "table", "box": [10440, 1999, 11444, 4123], "h": 750}, {"lv": "A", "name": "Dining chair", "kind": "chair", "box": [10153, 3415, 10404, 3840], "back": "W"}, {"lv": "A", "name": "Dining chair", "kind": "chair", "box": [11480, 3415, 11731, 3840], "back": "E"}, {"lv": "A", "name": "Dining chair", "kind": "chair", "box": [10153, 2813, 10404, 3238], "back": "W"}, {"lv": "A", "name": "Dining chair", "kind": "chair", "box": [11480, 2813, 11731, 3238], "back": "E"}, {"lv": "A", "name": "Dining chair", "kind": "chair", "box": [10153, 2211, 10404, 2636], "back": "W"}, {"lv": "A", "name": "Dining chair", "kind": "chair", "box": [11480, 2211, 11731, 2636], "back": "E"}, {"lv": "A", "name": "Living corner sofa", "kind": "sofa", "box": [5061, 4158, 7930, 5079], "back": "N"}, {"lv": "A", "name": "Living corner sofa (chaise)", "kind": "sofa", "box": [5061, 3309, 6029, 4158], "back": "W"}, {"lv": "A", "name": "Living coffee table", "kind": "table", "box": [6459, 2565, 7643, 3167], "h": 400}, {"lv": "A", "name": "Living armchair", "kind": "armchair", "box": [5168, 1574, 6137, 2565], "back": "S"}, {"lv": "A", "name": "Living armchair", "kind": "armchair", "box": [7679, 1716, 8611, 2636], "back": "S"}, {"lv": "A", "name": "Bedroom 1 bed (double)", "kind": "bed", "box": [2192, 6884, 4164, 8406], "head": "W"}, {"lv": "A", "name": "Bedside table", "kind": "table", "box": [2192, 8442, 2551, 8831], "h": 550}, {"lv": "A", "name": "En-suite bath", "kind": "bath", "box": [1260, 7273, 1941, 8866]}, {"lv": "A", "name": "En-suite WC", "kind": "wc", "box": [62, 6530, 507, 6955], "back": "W"}, {"lv": "A", "name": "En-suite basin", "kind": "basin", "box": [62, 5610, 399, 6034]}, {"lv": "A", "name": "Shower room: WC", "kind": "wc", "box": [2802, 2601, 3329, 3309], "back": "E"}, {"lv": "A", "name": "Shower room: basin", "kind": "basin", "box": [1869, 3096, 2300, 3517]}, {"lv": "A", "name": "MVHR unit Zehnder ComfoAir Q450 (21 Degrees quote; about 722 wide x 570 deep, confirm)", "kind": "mvhr", "box": [76, 4579, 798, 5149]}, {"lv": "BG", "name": "Snug armchair", "kind": "armchair", "box": [-6373, 5133, -5357, 6070], "back": "N"}, {"lv": "BG", "name": "Snug coffee table", "kind": "table", "box": [-5103, 4448, -3941, 5061], "h": 400}, {"lv": "BG", "name": "Snug sofa (2-seat)", "kind": "sofa", "box": [-2925, 3799, -2017, 5673], "back": "E"}, {"lv": "BG", "name": "Snug corner sofa", "kind": "sofa", "box": [-6555, 2430, -3651, 3439], "back": "S"}, {"lv": "BG", "name": "Snug corner sofa (chaise)", "kind": "sofa", "box": [-6555, 3439, -5538, 4196], "back": "W"}, {"lv": "BG", "name": "Snug stove / media (TBC)", "kind": "stove", "box": [-1291, 4232, -1001, 4952]}, {"lv": "BG", "name": "Study / Guest bed (double)", "kind": "bed", "box": [-5647, -2508, -3723, -994], "head": "E"}, {"lv": "BG", "name": "Study desk along west wall", "kind": "desk", "box": [-6954, -4670, -6337, -706]}, {"lv": "BF", "name": "En-suite 2 bath", "kind": "bath", "box": [-6943, 5731, -5310, 6344]}, {"lv": "BF", "name": "En-suite 2 basin", "kind": "basin", "box": [-6943, 4181, -6508, 4578]}, {"lv": "BF", "name": "En-suite 2 WC", "kind": "wc", "box": [-6943, 3460, -5963, 3821], "back": "W"}, {"lv": "BF", "name": "En-suite 2 shower", "kind": "shower", "box": [-6943, 2163, -5237, 3100]}, {"lv": "BF", "name": "Bedroom 2 bed (double)", "kind": "bed", "box": [-2769, 3496, -1171, 5370], "head": "S"}, {"lv": "BF", "name": "Bedroom 1 bed (double)", "kind": "bed", "box": [-2769, -3748, -1171, -1838], "head": "N"}, {"lv": "BF", "name": "En-suite 1 shower", "kind": "shower", "box": [-6943, -1405, -5237, -468]}, {"lv": "BF", "name": "En-suite 1 WC", "kind": "wc", "box": [-6943, -2090, -5963, -1729], "back": "W"}, {"lv": "BF", "name": "En-suite 1 basin", "kind": "basin", "box": [-6943, -2811, -6508, -2450]}, {"lv": "BF", "name": "En-suite 1 bath", "kind": "bath", "box": [-6943, -4721, -5310, -4000]}, {"lv": "BF", "name": "Dressing room 2 wardrobes", "kind": "wardrobe", "box": [-1063, 974, -427, 3172]}, {"lv": "BF", "name": "Dressing room 1 wardrobes", "kind": "wardrobe", "box": [-1063, -1477, -427, 721]}, {"lv": "A", "name": "Shower room: shower 800x800", "kind": "shower", "box": [2529, 1701, 3329, 2501]}, {"lv": "A", "name": "Bedroom 2 bed (small double 1350, head on the west wall)", "kind": "bed", "box": [5686, 6425, 7686, 7775]}, {"lv": "A", "name": "Bedroom 2 bedside table", "kind": "table", "box": [5686, 7810, 6086, 8210]}, {"lv": "A", "name": "Utility: washer + dryer stack", "kind": "wardrobe", "box": [1780, 4574, 2380, 5174]}, {"lv": "A", "name": "Utility: coat & boot rail / bench", "kind": "wardrobe", "box": [2380, 4774, 3329, 5174]}, {"lv": "A", "name": "Fridge-freezer (tall, 600 wide), in the corner where the curtain parks (Omar 6 Dec)", "kind": "tall", "box": [9113, 5174, 9763, 5774]}],
    rooms: [{"lv": "A", "name": "Shower room", "area": "3.4 m²", "x": 2150, "y": 2950}, {"lv": "A", "name": "Plant & utility", "area": "5 m²", "x": 1700, "y": 4427}, {"lv": "A", "name": "En-suite", "area": "7 m²", "x": 1213, "y": 6803}, {"lv": "A", "name": "Bedroom 1", "area": "12.5 m²", "x": 4500, "y": 6417}, {"lv": "A", "name": "Living", "area": "25 m²", "x": 6183, "y": 1224}, {"lv": "A", "name": "Dining", "area": "20 m²", "x": 10967, "y": 1224}, {"lv": "A", "name": "Kitchen", "area": "15 m²", "x": 11000, "y": 7840}, {"lv": "A", "name": "Bedroom 2", "area": "11.4 m²", "x": 7317, "y": 6417}, {"lv": "A", "name": "Entrance (Lower)", "area": "7 m²", "x": 1565, "y": 1188}, {"lv": "BG", "name": "Snug", "area": "27 m²", "x": -2747, "y": 3204}, {"lv": "BG", "name": "Cloaks", "area": "3 m²", "x": -2598, "y": -1275}, {"lv": "BG", "name": "Entrance (Upper)", "area": "23 m²", "x": -1883, "y": -3715}, {"lv": "BG", "name": "Study / Guest", "area": "14 m²", "x": -4997, "y": -3326}, {"lv": "BF", "name": "Bedroom 1", "area": "15 m²", "x": -3665, "y": -3034}, {"lv": "BF", "name": "En-suite", "area": "7 m²", "x": -5934, "y": -3034}, {"lv": "BF", "name": "Dressing Room", "area": "6 m²", "x": -2043, "y": -937}, {"lv": "BF", "name": "Dressing Room", "area": "6 m²", "x": -2043, "y": 2599}, {"lv": "BF", "name": "Bedroom 2", "area": "15 m²", "x": -3647, "y": 4794}, {"lv": "BF", "name": "En-suite", "area": "7 m²", "x": -5934, "y": 4794}, {"lv": "BF", "name": "Landing", "area": "7 m²", "x": -4166, "y": 530}]
  },

  // ---------------- ROOF FINISH (FA DD150/151/152) ----------------
  roofFinish: {
    osb: { t: 15, src: "FA DD150/151/152: 15 OSB3 sheathing, Solitex Plus taped" },
    counter: { b: 50, d: 25, src: "FA DD150/151: 25x50 treated SW counter batten on each rafter" },
    batten: { b: 50, d: 25, at: 600, src: "FA DD152: 25x50 treated SW batten @600" },
    sheet: { t: 18, cover: 990, src: "FA DD150/151/152: Tata Sinus 18W.990 corrugated, Colourcoat RAL 9005 black (cover width from profile name, verify)" },
    ridge: { src: "FA DD152: pre-formed metal ridge cap + Accord foam filler vent strip with mesh" },
    gutter: { src: "FA DD151: Lindab gutter TBC (125 half-round + 87 downpipes ASM)" }, downpipesA: [ // Omar 1 Dec: downpipes fixed to the outer face of a canopy post, never free-standing
      { post: [556, -1147], face: "S", src: "south gutter, west end, on post K1 (position ASM)" }, { post: [15990, -1147], face: "S", src: "south gutter, east end, on the SE corner post (ASM)" },
      { post: [156, 9551], face: "N", src: "north gutter, west end: offset under the cantilevered soffit to the post (ASM)" }, { post: [15990, 9551], face: "N", src: "north gutter, east end: offset under the soffit to the NE corner post (ASM)" } ],
    pv: { x0: 2310, x1: 12600, fromRidge: 920, down: 3480, t: 40, panelM2: 1.95, src: "FA GA600 south elevation 'I – PV panels' + Arbor PL201 (in-roof on A south slope); extent scaled, panel count ASM" },
    ins: { t: 300, src: "Omar 1 Dec: Warmcel filling 300 I-joist rafters (A and B); Propassiv 12 + 50 service battens under (FA DD150)" },
    A: { x0: 0, x1: 16140, xNorthWest: -371, northWestFromY: 6806, y0: -1223, y1: 10478, warm: { x0: 0, x1: 13547, y0: -50, y1: 9328 }, src: "edges: rafter/canopy ends (JV 1003); verge 150 past external truss ASM" },
    B: { x0: -7373, x1: 131, y0: -5291, y1: 6947, warm: { x0: -7242, x1: 0, y0: -5150, y1: 6806 }, src: "edges: JV 1005 rafter ends; clipped verge ~50 past cladding (DD151)" }
  },

  // ---------------- WALLS (Omar decision 29 Nov: 350 twin stud, ply outside) ----------------
  walls: {
    src: "Twin stud per JV notes (90x38 C16 @600 max, 300x150x12 ply gussets @750 → 350x150x12) and FA DD100; width 350 & ply = Omar decision",
    stud: { b: 38, d: 90, grade: "C16" }, spacing: 600, stagger: false, staggerSrc: "Omar 1 Dec: back to Jengo aligned studs with ply gussets (staggering gains little with the 140 gap); more insulation later = widen the gap", gap: 140, /* 90 + 140 + 90 = 320 (Omar 1 Dec, fill TBC) */ plates: { bottom: 2, top: 2 },
    gusset: { w: 320, h: 150, t: 12, vc: 750, faces: 2, src: "JV note (300x150x12 @750) scaled to wall depth 320; both faces ASM" },
    layersOut: [ { name: "12 structural plywood sheathing", t: 12, src: "Omar (instead of OSB/Medite vent)" }, { name: "Solitex Fronta breather membrane", t: 1, src: "FA DD100" },
                 { name: "38x50 battens", t: 38, src: "FA DD100" }, { name: "38x50 counter battens", t: 38, src: "FA DD100" }, { name: "Untreated larch vertical cladding", t: 22, src: "Omar (larch, self-fit); thickness ASM" } ],
    layersIn: [ { name: "12 Smartply Propassiv, taped", t: 12, src: "JV / FA / BA all agree" }, { name: "50 service batten zone", t: 50, src: "FA DD100 / BA 50x25" } ],
    warmcelDensity: 55, headClear: 2120, headSrc: "structural opening head at FFL + 2120 (2100 frame + 10 + 10) ASM", frameSet: 50, frameSetSrc: "frame outer face 50 behind ply outer face, in the insulation zone ASM (no window detail supplied, G-20)",
    // openings from JV 1002 lintel plan (lintel ends incl. 2 jamb studs each end); heights from Idealcombi schedule

    // Phase B: frame line per FA DD101 (inner face on Celcon inner face), 350 grown outward; openings along-wall from JV 1002 (GF) / 1004 (FF) lintels;
    // units from Idealcombi 562436-1 (W1–W7, W12–W15, W18, W19, D3); heads above FFL B scaled from GA600/GA601 (ASM)
    Bmeta: { stoneTopRel: 2275, stoneOff: [161, 361] /* stone wall back and front faces from the frame's outer face: 12 ply + 76 battens + 22 cladding + 50 gap + 200 stone (Omar 27 Dec) */, cladSrc: "Omar 29 Nov: Phase B cladding black (species and finish TBC)", stoneSrc: "Omar 27 Dec: a separate stone wall outside the black cladding (cladding continues behind), 50 gap, metal flashing on top, tied back to the frame. Omar: Herefordshire stone; ground floor per Arbor PL200/PL201 + FA GA600/GA601: stone to ~first-floor level (scaled, ASM); 12 ply + 50 cavity behind (DD101)", ffDeck: 22,
      frameSrc: "FA DD101 frame line (JV 1002 lines sit 100 further in, G-36); balloon frame with FF ledger per DD110 (platform vs balloon TBC, G-37)" },
    B: {
      S: { axis: "X", from: -7242, to: 0, outer: -5150, dir: 1, stone: [-7504, 262], env: [-7353, 111], openings: [
        { c: -5587, w: 1452, head: 2120, ref: "W15 (pos 13) GF", units: [ { pos: 13, w: 1100, h: 1100, kind: "top", name: "Top-guided Futura+" } ] },
        { c: -1283.5, w: 1507, head: 2120, door: true, ref: "D3 GF", units: [ { pos: "–", w: 1300, h: 2100, kind: "door", bespoke: true, name: "Bespoke (Omar): solid hardwood door, 1200 leaf (Omar 27 Dec: wider, 1300 doorset in the existing 1507 framed opening), matte black (black stain or oil, grain showing; to go with the black cladding); pivot or 4 heavy hinges TBC" } ] },
        { c: -5480, w: 832, head: 3900, ref: "W18 (pos 18) FF, bath window", src: "FA GA101: opening ends on the En-suite 1 / Bedroom 1 partition, over the bath (Omar: designed to look out from the bath); head re-scaled from GA600 against W15 so the glass starts just above the bath rim. JV 1004 lintel centre -5276.5 runs into the partition (G-54)", units: [ { pos: 18, w: 500, h: 500, kind: "fixed", name: "Fixed Futura+" } ] },
        { c: -2621, w: 1516, head: 5270, ref: "W19 (pos 19) FF", units: [ { pos: 19, w: 1100, h: 1900, kind: "fixed", name: "Fixed Futura+" } ] } ] },
      N: { axis: "X", from: -7242, to: 0, outer: 6806, dir: -1, stone: [-7504, 0], env: [-7353, 0], openings: [
        { c: -5695.5, w: 1831, head: 2120, ref: "W13 (pos 12) GF", units: [ { pos: 12, w: 1488, h: 1500, kind: "top", name: "Top-guided Futura+ (max width)" } ] },
        { c: -1933, w: 1516, head: 2120, ref: "W12 (pos 11) GF", units: [ { pos: 11, w: 1200, h: 1900, kind: "fixed", name: "Fixed Futura+" } ] },
        { c: -1933, w: 1516, head: 4930, ref: "W14 (pos 9) FF", units: [ { pos: 9, w: 1200, h: 1200, kind: "top", name: "Top-guided Futura+" } ] } ] },
      W: { axis: "Y", from: -4800, to: 6456, outer: -7242, dir: 1, stone: [-5412, 7068] /* to the S/N stone outer faces so the corners close */, env: [-5261, 6917], openings: [
        { c: -1218, w: 1530, head: 2120, ref: "W4 (pos 4) GF", units: [ { pos: 4, w: 1200, h: 1800, kind: "fixed", name: "Fixed Futura+" } ] },
        { c: 4715.5, w: 1831, head: 2120, ref: "W1 (pos 1) GF", units: [ { pos: 1, w: 1400, h: 1400, kind: "top", name: "Top-guided Futura+" } ] },
        { c: -3359, w: 1232, head: 4240, ref: "W3 (pos 3) FF", units: [ { pos: 3, w: 900, h: 1000, kind: "side", name: "Side-hung L Futura+" } ] },
        { c: 829, w: 1530, head: 4500, ref: "W2 (pos 2) FF, lights stair", units: [ { pos: 2, w: 1100, h: 1800, kind: "side", name: "Side-hung R Futura+" } ] },
        { c: 5016, w: 1230, head: 4240, ref: "W5 (pos 5) FF", units: [ { pos: 5, w: 900, h: 1000, kind: "side", name: "Side-hung R Futura+" } ] } ] },
      E: { axis: "Y", from: -4800, to: 6456, outer: 0, dir: -1, stone: [-5412, -50], env: [-5261, 6917], openings: [
        { c: -3765, w: 1532, head: 2120, ref: "W6 (pos 6) GF", units: [ { pos: 6, w: 1200, h: 1200, kind: "top", name: "Top-guided Futura+" } ] },
        { c: 1150, w: 1480, head: 2120, door: true, opening: true, ref: "Link to Phase A (GA100)", units: [] },
        { c: -2459, w: 1232, head: 4240, ref: "W7 (pos 5) FF", units: [ { pos: 5, w: 900, h: 1000, kind: "side", name: "Side-hung R Futura+" } ] } ] }
    },
    A: {
      S: { axis: "X", from: 0, to: 13547, outer: -50, dir: 1, openings: [
        { c: 2380, w: 2064, sill: null, lint: 150, ref: "door 1100x2100 + fixed 800x2100 (pos 14, 15)", units: [ { pos: 14, w: 1100, h: 2100, kind: "door", name: "Entrance door NATION IC, PAS24" }, { pos: 15, w: 800, h: 2100, kind: "fixed", name: "Fixed Futura+" } ] },
        { c: 6676, w: 2064, sill: null, lint: 150, ref: "1900x2100 (pos 16)", units: [ { pos: 16, w: 1900, h: 2100, kind: "fixed", mull: [1100], name: "Fixed Futura+, mullion 108", asm: "pos 16 vs 17 placement TBC" } ] },
        { c: 10971, w: 2064, sill: null, lint: 150, ref: "1900x2100 (pos 17)", units: [ { pos: 17, w: 1900, h: 2100, kind: "side", mull: [800], name: "Side-hung L + fixed Futura+, mullion 108", asm: "pos 16 vs 17 placement TBC" } ] } ] },
      N: { axis: "X", from: -350, to: 13547, outer: 9328, dir: -1, openings: [
        { c: 1043, w: 1279, sill: 890, lint: 100, ref: "1200x1200 (pos 9)", units: [ { pos: 9, w: 1200, h: 1200, kind: "top", name: "Top-guided Futura+" } ] },
        { c: 4200, w: 1279, sill: 890, lint: 100, ref: "1200x1200 (pos 9)", src: "Omar 6 Dec: moved east from c 3846 so truss 1 (x 3444) lands on solid wall", units: [ { pos: 9, w: 1200, h: 1200, kind: "top", name: "Top-guided Futura+" } ] },
        { c: 7317, w: 1279, sill: 890, lint: 100, ref: "1200x1200 (pos 10, widened for Bedroom 2)", src: "Omar 6 Dec 2-bed proposal: was 600x1200 at c 7603; side-hung so it can be an escape window (Part B)", units: [ { pos: 10, w: 1200, h: 1200, kind: "side", name: "Side-hung Futura+ (escape casement)" } ] },
        { c: 10172, w: 1279, sill: 890, lint: 100, ref: "1200x1200 (pos 9)", units: [ { pos: 9, w: 1200, h: 1200, kind: "top", name: "Top-guided Futura+" } ] } ] },
      E: { axis: "Y", from: 300, to: 8978, outer: 13547, dir: -1, gable: true, openings: [
        { c: 2630, w: 2435, sill: null, lint: 150, ref: "2300x2100 sliding (pos 7)", units: [ { pos: 7, w: 2300, h: 2100, kind: "slide", mull: [1150], name: "IC sliding door, alu cover" } ] },
        { c: 6640, w: 2417, sill: null, lint: 150, ref: "2300x2100 sliding (pos 8, was fixed; Omar 27 Dec: sliding door like A-E1)", units: [ { pos: 8, w: 2300, h: 2100, kind: "slide", mull: [1150], name: "Sliding door (was Fixed Futura+)" } ] } ] },
      W: { axis: "Y", from: 6655, to: 8978, outer: -350, dir: 1, gable: true, openings: [] }
    },
    // Phase A built alone (Omar 27 Dec): the west face that Phase B's east wall closes is built as a temporary wall and gable,
    // to the same standard as the rest, made to come down and be reused when Phase B goes up (could be years).
    // Shown only while Phase B is off. Sits on Phase B's east strip (all foundations cast at once).
    Atemp: {
      note: "Temporary west wall, Phase A built alone (Omar 27 Dec): built properly, screwed to Phase A at the corners and head, own sole plate on DPC, airtight tape joint that can be cut and re-taped, larch and battens on stainless screws, no services. Insulated with mineral wool batts (comes out whole for reuse); Warmcel everywhere else.",
      insulation: "mineral wool batts", insSrc: "Omar 27 Dec: batts in the temporary wall so it can be taken down and reused",
      foundSrc: "Omar 27 Dec: sits on Phase B's east strip, cast with all the foundations (Andy to confirm)",
      walls: {
        S: { name: "S temp", axis: "X", from: -350, to: 0, outer: -50, dir: 1, openings: [] },
        W: { name: "W temp", axis: "Y", from: -50, to: 6655, outer: -350, dir: 1, gable: true,
          openings: [ { c: 2530, w: 1279, sill: 890, lint: 100, ref: "W6 (Phase A alone; moved from Phase B's east wall, lights the hall by the shower room and coat rail)", moved: "W6", units: [ { pos: 6, w: 1200, h: 1200, kind: "top", name: "Top-guided Futura+" } ] } ] } },
      roof: { x0: -371, src: "Omar 27 Dec: Phase A roof carried out to the temporary west wall (as at the NW corner), with a verge" },
      // ground west of Phase A while it stands alone (Omar 27 Dec): existing ground (no Phase B platform yet), regraded along the west face.
      // A level strip ('apron') beside the wall at or below 'maxZ' (150+ below the sole plate), following the existing fall along the wall,
      // then a gentle bank (1 in 'bank') back up to the existing slope. Set on: false to go back to the plain existing ground.
      regrade: { on: true, wallX: -461, y0: -50, y1: 9328, maxZ: -270, apron: 1500, bank: 4, reach: 9000,
        src: "Omar 27 Dec: flatter, lower ground west of Phase A so water isn't directed onto the wall; drain at the foot (cut-off drain uphill); Andy to confirm strip depths" } }
  },

  // ---------------- BROADAXE quotes (BA) — proposals, not design ----------------
  ba: {
    src: "Broadaxe quotes ref 2582, 17 Apr 2026 (Opt 1 full / Opt 2 Phase A); priced from Folia PL (planning) drawings, BA's own structural design",
    price: { A: { frame: 88472, warmcel: 7962, total: 96434 }, AB: { frame: 132959, warmcel: 17442, total: 150401 }, featureTimberPC: 14000 },
    wall: ["DPC to foundation", "90x38 sole plates & head binders each leaf", "90x38 outer leaf", "12 Meditevent breathable board", "Tyvek or similar", "300 Warmcel", "90x38 inner leaf", "12 Smartply Propassiv, Tescon Vana taped (airtight)", "50x25 service battens"],
    wallName: "350 Larsen twin-truss wall, U 0.11",
    roof: ["Metal web rafters + glulam ridge (internal bearing points)", "11 OSB3 sheathing/racking", "Tyvek or similar", "Warmcel 373 (A 20°, B 30°)", "Intello membrane, Tescon Vana (airtight)", "50x25 service battens"],
    floorB: ["Metal web joists + hangers", "22 Egger Protect P5 TG4E", "Intello perimeter airtight strip to Propassiv"],
    porch: "Douglas fir (green): 1 feature truss, 10 posts, 1 eaves beam — £14k PC",
    airtight: "sub 0.6 ACH target",
    excludes: "cladding & battens, plasterboard, roof covering & battens, fascia/soffit, windows, stairs, decking, insect mesh, fire stops, scaffold, power, welfare"
  },

  // OPEN QUESTIONS FOR ANDY (26 Dec): highlighted in the model; sel = parts to light up: { groups, near: [[x, y, radius]] }
  // SECTION CUT (26 Dec): slide a plane through the model to see every layer edge-on; also opened from /sections (?cut=ns&at=6000)
  sectionCut: { ns: { min: -7600, max: 16200, start: 6000, label: "Across the house (north–south), at x" }, ew: { min: -5600, max: 10600, start: 4600, label: "Along the house (east–west), at y" }, viewDist: 11 },
  questionsHighlightAtStart: false, // Omar 26 Dec: highlighting off at start, tick to turn on
  // Windows & doors schedule (Omar 27 Dec): supplier-neutral spec for every unit. Sizes come from the walls' openings; these are the
  // spec lines and the rules the schedule checks each unit against. Idealcombi positions are kept only as "quoted as" references.
  openingsSpec: {
    glazing: "Triple glazed, low-e, warm-edge spacers, argon", glazingSrc: "Assumed: what the U-value targets below need",
    uw: { window: [0.7, 0.9], door: [0.8, 1.0], slide: [0.8, 1.0] }, uwSrc: "Target ranges, Omar to confirm (good triple glazing; was Idealcombi Futura+)",
    regs: { limit: 1.6, notionalWindow: 1.2, notionalDoor: 1.0, src: "ADL1 2021 (2023 amd): limiting Uw/Ud 1.6; notional dwelling 1.2 windows and glazed doors over 60% glass, 1.0 doors under 60%" },
    frame: "Timber or timber-alu; inside natural timber, clear lacquer (Omar); outside colour TBC",
    install: "Set 50 in from the sheathing; taped airtight to the Propassiv inside, breather tape outside",
    security: { rule: "PAS 24 (Approved Document Q): all external doors and ground-floor opening windows", src: "ADQ" },
    safety: { sill: 800, rule: "Safety glass (Approved Document K): glass within 800 of the floor, and doors and their side panels", src: "ADK" },
    guarding: { sill: 800, rule: "Guarding or opening restrictor (Approved Document K): first-floor opening windows with the sill under 800", src: "ADK" },
    escape: { rule: "Escape window (Approved Document B) if it serves a habitable room upstairs: clear opening at least 0.33 m², 450 wide and high, bottom at most 1100 above the floor", src: "ADB vol 1" },
    inward: { walls: ["S"], rule: "Opens inward: external shutters on the south side (Omar)" },
    vents: "MVHR: no trickle vents expected (Approved Document F), to confirm",
    bespokeDoor: [ ["Ud ≤ 1.6", "Building regs limit for doors (ADL1 2021). A plain 54 mm hardwood door is about 2-3; aim for 68-80 mm laminated timber of a lighter species"],
      ["Part Q", "Bespoke timber doorset route (Approved Document Q, Appendix B): solid or laminated timber, density at least 600 kg/m³, multipoint lock or BS 3621 mortice lock"],
      ["Seals", "Rebated frame with two lines of compression seals (weather and airtight), multipoint lock pulling the leaf onto them, drop-down seal or proper threshold, frame taped into the membranes"],
      ["Doorset", "Built as a complete doorset (leaf, frame, threshold), sealed and taped into the wall like the windows"] ],
    kinds: { door: "Door", fixed: "Fixed", side: "Side-hung", top: "Top-guided", slide: "Sliding door", tilt: "Tilt-turn" } },
  // Labour: its own section on the model page, a reminder that labour still has to be estimated (Omar 27 Dec: not at that stage yet).
  // Rows, when added: { stage: "F" | "A" | "B", task, who (e.g. "Omar", "carpenter", "Kevin", "installer"), days, rate (£/day, 0 for Omar's own time), src }
  labour: {
    note: "Not estimated yet. Still to decide: which work to cover, who does it (Omar, a carpenter, a labourer, contractors), day rates, and whether Broadaxe supply-and-erect or fabricate-only sit alongside the self-build figures.",
    rows: [] },
  openQuestions: [
    { id: "S1", who: "Andy", text: "Two-bed layout (Omar, proposed): the Bedroom 1 / Bedroom 2 wall moves to about 5.6 m. Check the doubled joists under the stabilising walls and the wall bracing.",
      sel: [ { groups: ["joist"], near: [[2182, 7160, 120], [6382, 7160, 120], [8840, 7160, 120]] }, { groups: ["partition"], near: [[5605, 7125, 300]] } ] },
    { id: "S2", who: "Andy", text: "Second truss (Omar, proposed) at x 3444, and truss 2 moved to x 9030: Jengo's piers at x 3502 and 8843 sit 60 and 190 mm off the truss lines. Centre the piers under the trusses? Size the ridge in three lengths.",
      sel: [ { groups: ["pier", "pad1200"], near: [[3502, 126, 400], [3502, 9151, 400], [8843, 126, 400], [8843, 9151, 400]] }, { groups: ["truss"] } ] },
    { id: "S3", who: "Andy", text: "The single pad and pier near the WC (x 3491, y 3599): what does it carry, and can it help support truss 1?",
      sel: [ { groups: ["pier", "pad1200"], near: [[3491, 3599, 400]] } ] },
    { id: "S4", who: "Andy", text: "Brick for the piers is not specified: Class B engineering brick, or F2 frost-resistant facing brick?", sel: [ { groups: ["pier"] } ] },
    { id: "S5", who: "Andy", text: "The ground report gives 140 kPa against the 75 assumed: can the 1200 pads be made smaller? Check pad depth against the felled poplar and nearby trees (NHBC 4.2), and any heave precautions.", sel: [ { groups: ["pad1200", "pad600"] } ] },
    { id: "S6", who: "Omar", text: "Phase A floor fill: Warmcel or mineral wool (TBC). Mineral wool doesn't take up water or slump if the floor gets damp from the void or a leak; get prices for blown (Supafil Frame) and slabs. Walls and roof stay Warmcel.",
      sel: [ { groups: ["insul"] } ] },
    { id: "S7", who: "Omar / Andy", text: "Phase A alone, west side: the ground rises to the west (about 330 below Phase A's floor at the temporary wall, level with it about 3 m out), so water runs onto that wall. Regrade it gentler and lower next to the wall (falling away, at least 150 below the sole plate), put the cut-off drain in with the groundworks, a gravel strip or French drain at the wall foot, and no Phase B platform fill there yet. Phase B's east base stops at Phase A's level until Phase B. Andy: strip depth where the ground is lowered.",
      sel: [ { groups: ["wplate", "wply", "wclad"], near: [[-200, 3300, 3600]] } ] },
    { id: "S8", who: "Andy", text: "Phase B stone wall: it stands outside the black cladding (50 gap), so its front face is ~360 from the frame instead of ~260 as drawn in DD101. Does the 750 strip still carry it, or widen the strip on the outside (cheap now, all poured together)? Which ties, fixed through the cladding into the studs, and should tie points go in while the frame is open?", sel: [ { groups: ["wstone", "flashing"], near: [[-7700, 0, 4000]] } ] },  ],

  // MATERIALS & QUOTE LISTS (18 Dec): how buying lines are grouped on the page. Edit here, not in the viewer code.
  materials: {
    // stages, in the order they are built; foundations for A and B are done at once
    stages: [["F", "Foundations (A+B)"], ["A", "Phase A"], ["B", "Phase B"], ["all", "All"]],
    startStage: "F",
    // the model's Build stage to switch to for each materials stage, and back (model value -> materials stage)
    modelStage: { F: "all", A: "s1", B: "all", all: "all" }, stageFromModel: { s1: "A", all: "all" },
    // a buying line goes to Foundations when "category|item" matches this; anything else stays in its phase
    foundations: /^(Drainage|Site)\||C25\/30|A142|Aircrete trench|440x215x140|440x215x215|DPC 300 mm \(A strip|Airbricks|GEN1 mass|GEN1 – skirt wall footing|Gravel \/ 20 mm|Celcon|440x215x100, 7\.3N|EPS 120|brick \(F2\)|DPC 100\/215|Building sand|NHL 5 lime|RC20|A193|Type 1|Sharp sand|DPM|EPS70/,
    // families, in table order: [name, test on "category|item"]
    families: [
      ["Framing timber", /^Sawn timber\|/], ["Engineered timber", /^Engineered timber\|/], ["Boards", /^Sheet materials\|/],
      ["Cladding & decking", /^Cladding\|/], ["Insulation", /^Insulation\|/], ["Membranes, DPC & tape", /^Membranes\||DPC/],
      ["Masonry & stone", /^Masonry\|/], ["Concrete, aggregates & earthworks", /^(Concrete|Aggregates|Site)\|/],
      ["Roofing & rainwater", /^(Roofing|Rainwater)\|/], ["Windows & doors", /^Windows/], ["Metalwork", /^Metalwork\|/],
      ["Drainage", /^Drainage\|/], ["Services", /^Services\|/], ["Finishes & fit-out", /./]],
    // who to ask for a price: [name, test on "category|item"], first match wins
    suppliers: [
      ["Groundworker (dig & earthworks)", /^Site\|/], ["Ready-mix concrete", /Ready-mix|screed/i],
      ["Aggregates", /^Aggregates\||Clean stone|Building sand|Sharp sand/], ["Stone supplier", /Herefordshire stone/],
      ["Timber merchant", /^(Sawn timber|Engineered timber|Sheet materials|Cladding)\||ash flooring|T&G boards/],
      ["Roofing & rainwater", /^(Roofing|Rainwater)\|/], ["Windows & doors (Idealcombi)", /^Windows/], ["Drainage merchant", /^Drainage\|/],
      ["Steel fabricator", /truss plates/], ["MVHR (21 Degrees)", /MVHR/], ["Electrical", /^Services\|.*(socket|light|switch|spur|alarm|Back boxes|Cable|Consumer|Meter|PV)/i],
      ["Plumbing & heating", /^Services\|/], ["Kitchen, sanitaryware & joinery", /^Fit-out\|/], ["Builders' merchant", /./]],
    // lines bought as one product: [product name, test on item, "used for" when the item names none]
    merge: [
      ["CLS / C16 89x38 (Jengo 90x38)", /^CLS \/ C16 89x38/, "external walls"],
      ["Structural plywood 12 mm, BS EN 636-2S", /^(Structural plywood|Plywood) 12 mm/, "sheathing"]],
    // buying line -> parts in the model, for "Show", where the takeoff does not link them: [test on buying item, member groups]
    show: [
      [/89x38 – internal partitions/, ["partition", "partStruct"]], [/cladding battens/, ["wclad"]],
      [/^Idealcombi/, ["window", "wins", "glass", "door"]], [/sills/, ["sillOut"]], [/ash flooring/, ["finish"]],
      [/^I-joist 300x47 \(floor/, ["joist"]], [/^I-joist rafter/, ["rafterA", "rafterB"]],
      [/^Kitchen/, ["kitchen", "worktop"]], [/^Sanitaryware/, ["sanitary"]], [/wardrobes/, ["wardrobe"]], [/^Stair/, ["stair"]],
      [/sliding screen/, ["partScreen"]], [/curtain/i, ["curtain", "curtainTrack"]], [/Clay plaster/, ["clay"]], [/truss infill/, ["boardInfill"]],
      [/^DPC 100|^DPC 300 mm \(A/, ["dpc"]],
      [/^PEX/, ["plbhot", "plbcold", "plbprim", "plbcap"]], [/cylinder/, ["plbcyl"]], [/^UFH pipe/, ["ufhpipe", "ufhtail"]], [/^UFH manifold/, ["ufhman", "ufhprim"]],
      [/^Consumer unit/, ["elcu"]], [/^Meter box/, ["eltails"]], [/socket/, ["elsock"]], [/light point/, ["ellight"]], [/spur/, ["elspur"]],
      [/alarm/, ["elalarm"]], [/^Cable/, ["elscab", "ellcab", "elccab", "elrcab"]],
      [/^MVHR/, ["mvhrceil", "mvhrman", "mvhrtrunk", "mvhrterm", "mvhrext", "mvhrvext", "mvhrsup", "mvhrvsup"]], [/^PV/, ["pv"]],
      [/land drain/, ["drainPipe"]], [/distribution pipe/, ["fieldStone"]], [/solid twinwall|150 solid/, ["swPipe"]], [/uPVC drain pipe/, ["foulPipe"]],
      [/^Clean stone 20-40|geotextile/, ["drainStone", "fieldStone"]], [/rodding eye/, ["rodEye"]], [/inspection chamber/, ["chamber", "foulCh"]],
      [/headwall/, ["headwall"]], [/treatment plant/, ["plant", "plantLid"]]],
    // buying line -> takeoff lines it is measured from: [test on buying item, test on takeoff item]
    maps: [
 [/land drain|drain pipe|distribution pipe|rising main|Clean stone 20-40|Non-woven geotextile|rodding eye|450 inspection chamber|orifice|headwall|treatment plant/,/^Perforated drain pipe|^Solid drain pipe|^Solid pipe 150|^uPVC 110|^MDPE 50|^Clean stone 20-40|^Geotextile wrap|^Rodding eyes|^Inspection chamber|^Protected orifice|^Mitred concrete|^Package treatment|^Drainage field|^Excavation – cut-off|^Excavation – surface|^Excavation – foul|^Attenuation basin/],
 [/C25\/30|trench fill|A142|Aircrete trench|440x215x140|440x215x215|north stone facing|DPC 300|47x300 wall plate|rim board|Airbricks/,/^Strip A|^Post piers bonded|^Dense blockwork 140 under|^Stainless wall ties \(stone|^A142|^Trench blockwork|^Dense blockwork 2×140|^DPC 300|^Wall plates \(A|^Rim boards|^Airbricks|^Excavation – Phase A strips/],
 [/89x38.*external walls/,/studs, plates, cripples/],[/internal partitions/,/internal partitions/],[/150x45|100x45/,/lintels/],[/300x47/,/ledgers/],
 [/25x50/,/roof battens|roof counter battens/],[/125x50/,/Canopy rafters/],[/150x50/,/Deck joists/],[/200x100/,/Deck beams|eaves beams|purlins/],[/150x150/,/^Posts/],[/175x100/,/External feature truss/],[/125x100/,/cantilever braces/],
 [/cladding battens/,/Cladding battens|black cladding/],[/service battens/,/service battens|Service battens|Airtight board|airtight board/],
 [/Joist hangers/,/Joist hangers/],[/I-joist/,/Floor joists/],[/Metal-web/,/First-floor joists/],[/Engineered rafter/,/rafters$/],[/ground beams/,/Ground beam/],[/ridge beam/,/ridge beam/],[/internal feature truss|truss plates/,/Internal feature truss/],[/Joist hangers/,/Joist hangers/],
 [/plywood 12 mm, BS/,/Plywood sheathing|plywood sheathing/],[/gussets/,/gussets/],[/Propassiv/,/Airtight|airtight/],[/OSB3/,/roof sheathing/],[/reveal linings/,/eveal linings/],[/Cement-bonded/,/Board under joists/],[/plinth|Plinth|access door|louvre vent|skirt|Skirt|rammed|Earth block|Block mix|Block press|for blocks|blend with site clay/,/Plinth/],[/skirt wall footing/,/Skirt wall footing/],[/22 mm T&G/,/First-floor deck/],
 [/Warmcel/,/^(Wall|B wall|A roof|B roof|.*roof) insulation/i],[/Floor fill/,/^Floor insulation/],[/EPS 120/,/EPS core/],[/EPS70/,/EPS70/],[/Fronta/,/reather membrane/],[/Solitex Plus/,/roof membrane|Board under joists/],[/Tescon/,/Airtight|airtight/],[/DPM/,/DPM/],[/DPC/,/DPC/],
 [/brick \(F2\)/,/Brick piers/],[/Celcon/,/Celcon/],[/Dense concrete block/,/Dense blockwork/],[/B east wall/,/East wall masonry/],[/Building sand|NHL 5/,/Brick piers|Celcon|Dense blockwork/],
 [/GEN1/,/^Pads|^Strip 750/],[/Gravel/,/Ground cover/],[/RC20/,/RC slab/],[/A193/,/RC slab/],[/screed \(/i,/^Concrete screed/],[/hardcore/i,/Hardcore/],[/blinding/,/Sand blinding/],
 [/Herefordshire stone|wall ties|mortar for stone/,/Herefordshire stone/],[/Larch/,/Larch cladding/],[/Decking/,/External decking/],[/Tricoya/,/Plinth fascia/],[/Black-finished/,/black cladding/],
 [/Tata Sinus|screws with EPDM/,/roof sheets/],[/Ridge cap/,/ridge cap/],[/Eaves profile/,/eaves foam/],[/Verge/,/verge trims/],[/Abutment/,/abutment/],
 [/gutter/,/gutters/],[/downpipe|Outlets/,/downpipes/],[/^Idealcombi/,/^Window\/door/],[/sills/,/xternal sills/],
 [/Lime plaster|carrier/,/Lime plaster/],[/Clay plaster/,/Clay plaster/],[/ash flooring/,/ash flooring/],[/truss infill/,/Boarded infill/],
 [/Kitchen/,/Kitchen/],[/Sanitaryware/,/Sanitaryware/],[/Internal doors/,/Internal doors/],[/wardrobes/,/wardrobes/],[/sliding screen/,/sliding screen/],[/Stair/,/Stair/],
 [/^PV/,/PV array/],[/Marsh/,/treatment plant/],[/uPVC/,/pipe runs/],[/bat tubes/,/Bat tubes/]]
  },

  drainage: { // H+H Drainage strategy 4 Jun 2025 — system and sizes only; no layout/inverts
    src: "H+H Drainage Foul & Surface Water Strategy, 4 Jun 2025",
    ptp: "Marsh EN6 package treatment plant + Phos-Lite P1 after-treatment (6pe)",
    field: { trenches: 2, len: 21000, width: 900, area: 37, invertBelowGL: 100, moundCover: 500 },
    basin: { w: 2000, l: 24000, dig: 600, depth: 500, vol: 23.95 },
    pipe: "110mm uPVC BS EN1401; ICs at ≤30m and changes of direction"
  }
};
if (typeof module !== "undefined") module.exports = SPEC;
