// Generator: spec -> members (axis-aligned boxes) + quantity takeoff. Runs in node and browser.
function generate(S) {
  const M = []; // {layer, group, label, box:[x0,y0,z0,x1,y1,z1], len, src, status, extra}
  const lerp = (pts, v) => {
    if (v <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) {
      const [a, fa] = pts[i - 1], [b, fb] = pts[i]; return fa + (fb - fa) * (v - a) / (b - a);
    }
    return pts[pts.length - 1][1];
  };
  const G = S.ground;
  const below = (x, y) => lerp(G.sec7_alongX, x) + (lerp(G.sec6_alongY, y) - lerp(G.sec6_alongY, G.sec6_refY));
  const GL = (x, y) => -below(x, y); // Z of existing ground
  const add = (o) => { if (!o.phase) o.phase = 'A'; M.push(o); return o; };
  const box = (cx, cy, sx, sy, z0, z1) => [cx - sx / 2, cy - sy / 2, z0, cx + sx / 2, cy + sy / 2, z1];

  const F = S.floor, SB = S.substructure, PB = S.phaseB; let O_rooms = [], O_drain = null;
  // proposed ground: level platform round Phase B (west of Phase A's wall line), 1:n batters back to existing ground
  const PF = PB.platform, PR = { x0: PB.outer[0][0] - PF.apron, x1: 0, y0: PB.outer[0][1] - PF.apron, y1: PB.outer[1][1] + PF.apron };
  // terrace (Omar 27 Dec, PF.terrace): on the uphill west and south sides the cut runs out at a gentle 1 in 'grade' to the cut-off drain,
  // and the bank above the drain is steeper (1 in 'bank'); the drain divides the flatter cut ground from the slope. North side keeps the batter.
  const TR = PF.terrace, CDR = S.siteDrain && S.siteDrain.cutoff, dX = CDR ? Math.max(...CDR.route.map(p => p[0]).filter(v => v < PR.x0)) : null, dY = CDR ? Math.max(...CDR.route.map(p => p[1]).filter(v => v < PR.y0)) : null;
  const upZ = (x, y) => { const w = Math.max(PR.x0 - x, 0), s = Math.max(PR.y0 - y, 0), n = Math.max(y - PR.y1, 0);
    if (!TR || !TR.on || dX === null) return PF.z + Math.hypot(Math.max(w, x - PR.x1, 0), Math.max(s, n)) / PF.batter;
    const run = (v, lim) => Math.min(v, lim) / TR.grade + Math.max(0, v - lim) / TR.bank;
    return PF.z + run(w, PR.x0 - dX) + run(s, PR.y0 - dY) + n / PF.batter; };
  const PGL = (x, y) => { const g = GL(x, y); if (x >= 0) return g;
    const dx = Math.max(PR.x0 - x, 0, x - PR.x1), dy = Math.max(PR.y0 - y, 0, y - PR.y1), d = Math.hypot(dx, dy);
    if (d === 0) return PF.z; return g > PF.z ? Math.min(g, upZ(x, y)) : Math.max(g, PF.z - d / PF.batter); };
  // survey ground (IDW over AIA topo spot levels), Z mm vs FFL A; used for the landscape beyond the site mesh
  // survey ground as a triangulated surface through the spot levels (honours every spot); IDW only outside the survey's hull
  const tin = (() => { const SV = G.survey; if (!SV || SV.method !== "tin") return null; const big = 1e7;
    // ring of IDW points round the survey so the triangulated surface covers everything without a step at the survey's edge
    const idw = (x, y) => { let ws = 0, vs = 0; for (const [sx, sy, aod] of SV.spots.concat(SV.spotsPL051 || [])) { const w = 1 / Math.pow((x - sx) ** 2 + (y - sy) ** 2 + SV.smooth ** 2, SV.power / 2); ws += w; vs += w * aod; } return vs / ws; };
    const cx = SV.spots.reduce((a, p) => a + p[0], 0) / SV.spots.length, cy = SV.spots.reduce((a, p) => a + p[1], 0) / SV.spots.length, ring = [];
    for (const R of [120000, 250000, 600000]) for (let k = 0; k < 24; k++) { const x = cx + R * Math.cos(k * Math.PI / 12), y = cy + R * Math.sin(k * Math.PI / 12); ring.push([x, y, idw(x, y)]); }
    const P = SV.spots.concat(SV.spotsPL051 || [], ring);
    const pts = P.map(p => [p[0], p[1]]).concat([[-big, -big], [big, -big], [0, big]]), n = P.length;
    const circ = (a, b, c) => { const [ax, ay] = pts[a], [bx, by2] = pts[b], [cx, cy] = pts[c], d = 2 * (ax * (by2 - cy) + bx * (cy - ay) + cx * (ay - by2));
      const ux = ((ax * ax + ay * ay) * (by2 - cy) + (bx * bx + by2 * by2) * (cy - ay) + (cx * cx + cy * cy) * (ay - by2)) / d, uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by2 * by2) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
      return [ux, uy, (ax - ux) ** 2 + (ay - uy) ** 2]; };
    let tris = [[n, n + 1, n + 2, circ(n, n + 1, n + 2)]];
    for (let i = 0; i < n; i++) { const [x, y] = pts[i], bad = tris.filter(t => (x - t[3][0]) ** 2 + (y - t[3][1]) ** 2 < t[3][2]), edges = [];
      bad.forEach(t => [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].forEach(e => { const k = edges.findIndex(f => (f[0] === e[1] && f[1] === e[0]) || (f[0] === e[0] && f[1] === e[1])); k >= 0 ? edges.splice(k, 1) : edges.push(e); }));
      tris = tris.filter(t => !bad.includes(t)); edges.forEach(([a, b]) => tris.push([a, b, i, circ(a, b, i)])); }
    tris = tris.filter(t => t[0] < n && t[1] < n && t[2] < n);
    return (x, y) => { for (const [a, b, c] of tris) { const [ax, ay] = pts[a], [bx, by2] = pts[b], [cx, cy] = pts[c], d = (by2 - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      const l1 = ((by2 - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d, l3 = 1 - l1 - l2;
      if (l1 >= -1e-9 && l2 >= -1e-9 && l3 >= -1e-9) return l1 * P[a][2] + l2 * P[b][2] + l3 * P[c][2]; } return null; }; })();
  const surveyGL = (x, y) => { const SV = G.survey; if (!SV) return GL(x, y); if (tin) { const z = tin(x, y); if (z !== null) return (z - S.datum.FFL_A) * 1000; } let ws = 0, vs = 0;
    for (const [sx, sy, aod] of SV.spots) { const d2 = (x - sx) ** 2 + (y - sy) ** 2 + SV.smooth ** 2;
      const w = 1 / Math.pow(d2, SV.power / 2); ws += w; vs += w * aod; }
    return (vs / ws - S.datum.FFL_A) * 1000; };
  // the ground as drawn: PGL on and round the site mesh, blending to the survey surface further out
  // the pond, dug in: bed `depth` below top water inside the outline, 1:bank slopes out to meet the ground
  const pondZ = (() => { const PD = S.siteDrain && S.siteDrain.pond; if (!PD || PD.future) return () => Infinity; const ol = PD.outline, w = (PD.water - S.datum.FFL_A) * 1000;
    const inside = (x, y) => { let c = false; for (let i = 0, j = ol.length - 1; i < ol.length; j = i++) { const [xi, yi] = ol[i], [xj, yj] = ol[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const dist = (x, y) => { let m = Infinity; for (let i = 0; i < ol.length; i++) { const [ax, ay] = ol[i], [bx, by2] = ol[(i + 1) % ol.length], vx = bx - ax, vy = by2 - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); m = Math.min(m, Math.hypot(x - ax - t * vx, y - ay - t * vy)); } return m; };
    return (x, y) => inside(x, y) ? w - PD.depth : w + dist(x, y) / PD.bank; })();
  const landGL = (x, y) => { const SV = G.survey, GM = G.mesh; if (!SV || !GM) return Math.min(PGL(x, y), pondZ(x, y));
    const d = Math.hypot(Math.max(GM.x0 - x, 0, x - GM.x1), Math.max(GM.y0 - y, 0, y - GM.y1)), t = Math.min(Math.max((d - SV.fadeFrom) / SV.fadeOver, 0), 1), k = t * t * (3 - 2 * t);
    return Math.min(k ? PGL(x, y) * (1 - k) + surveyGL(x, y) * k : PGL(x, y), pondZ(x, y)); };
  // finished ground (PLAN Design SD 100): the ground as drawn, bent to each proposed level within `reach`; retained levels hold the existing ground
  const FN = G.finished, finSpots = FN ? FN.spots.map(([x, y, aod, kind]) => ({ x, y, aod, kind, ex: (landGL(x, y) / 1000 + S.datum.FFL_A) })) : [];
  const finCorr = (() => { if (!FN) return () => 0; const R2 = FN.reach ** 2, pts = finSpots.filter(p => p.kind === "gl").map(p => [p.x, p.y, (p.aod - p.ex) * 1000]).concat(FN.retained.map(([x, y]) => [x, y, 0]));
    return (x, y) => { let ws = 0, vs = 0; for (const [px, py, d] of pts) { const r2 = (x - px) ** 2 + (y - py) ** 2; if (r2 >= R2) continue; const w = (1 - r2 / R2) ** 2 / (r2 + 250000); ws += w; vs += w * d; } return ws ? vs / (ws + 2e-8) : 0; }; })(); // IDW that honours each level, fading to nothing at `reach`
  const FGL = (x, y) => landGL(x, y) + finCorr(x, y);
  const landEx = (x, y) => { const SV = G.survey, GM = G.mesh; if (!SV || !GM) return GL(x, y); // existing ground: sections near the house, survey further out
    const d = Math.hypot(Math.max(GM.x0 - x, 0, x - GM.x1), Math.max(GM.y0 - y, 0, y - GM.y1)), t = Math.min(Math.max((d - SV.fadeFrom) / SV.fadeOver, 0), 1), k = t * t * (3 - 2 * t);
    return k ? GL(x, y) * (1 - k) + surveyGL(x, y) * k : GL(x, y); };
  // Phase A alone (Omar 27 Dec, S.walls.Atemp.regrade): existing ground west of Phase A (Phase B's platform not built yet), with a strip along the
  // west face lowered to a level that follows the existing fall along the wall (never above maxZ), then a bank at 1 in 'bank' back up to the slope
  const RG = S.walls.Atemp && S.walls.Atemp.regrade;
  const landA = (x, y) => { const base = x < 0 ? Math.min(landEx(x, y), landGL(x, y)) : landGL(x, y); if (!RG || !RG.on) return base; // west of A: the platform/terrace cut is done with the foundations, its fill waits for Phase B
    const d = RG.wallX - x; if (d < 0 || d > RG.reach) return base;
    const yy = Math.max(RG.y0, Math.min(RG.y1, y)), dy = Math.max(RG.y0 - y, y - RG.y1, 0), zt = Math.min(RG.maxZ, landEx(RG.wallX - 100, yy));
    return Math.min(base, zt + (Math.max(0, d - RG.apron) + dy) / RG.bank); };
  const regradeCut = (() => { if (!RG || !RG.on) return 0; let v = 0; const st = 100;
    for (let x = RG.wallX - RG.reach; x < RG.wallX; x += st) for (let y = RG.y0 - RG.reach; y < RG.y1 + RG.reach; y += st) { const px = x + st / 2, py = y + st / 2; v += Math.max(0, Math.min(landEx(px, py), landGL(px, py)) - landA(px, py)); } // only what the regrade takes below the platform/terrace cut (that is counted in the B cut row)
    return v * st * st / 1e9; })();
  const digGL = (x, y) => Math.min(GL(x, y), PGL(x, y)); // ground you dig from after levelling (fill is never a bearing stratum)
  const finishT = F.build.reduce((a, b) => a + b.t, 0);
  const joistTop = -finishT, joistBot = joistTop - F.joistDepth;
  const beamTop = joistTop, beamSoffit = joistTop - 350; // 350 deep glulam ring beams (Jengo)
  const WD = S.frame.wall;
  const T_plb = [], T_ufh = []; let O_el = null; // external wall depth (stud zone, Warmcel fill)
  const pierTop = beamSoffit - SB.dpc;

  // ---- Foundations + piers (SITE layer) ----
  const FA = SB.A || { type: "piers" }, STRIPS = FA.type === "strips";
  const pierList = [];
  for (const [row, r] of Object.entries(S.piers.rows)) if (!STRIPS || FA.keepPierRows.includes(row)) r.xs.forEach((x, i) => pierList.push({ row, x, y: r.y, s: r.size[i] }));
  pierList.forEach((p, i) => {
    const gl = GL(p.x, p.y), form = gl - SB.formationBelowGL, padTop = form + SB.pad1200.h;
    add({ layer: "site", group: "pad1200", label: `Pad P${i + 1} 1200x1200x450 GEN1`, box: box(p.x, p.y, 1200, 1200, form, padTop), src: SB.pad1200.src, status: "drawn", gl, form });
    add({ layer: "site", group: "pier", label: `Brick pier P${i + 1} ${p.s[0]}x${p.s[1]}`, box: box(p.x, p.y, p.s[0], p.s[1], padTop, pierTop), src: S.piers.src, status: "drawn", h: pierTop - padTop });
    add({ layer: "site", group: "dpc", label: "DPC on pier", box: box(p.x, p.y, p.s[0], p.s[1], pierTop, beamSoffit), src: "ASM", status: "assumed" });
  });
  // ---- Phase A strips (SB.A.type "strips"): stepped 1 m runs under the south, spine and north walls; block wall up to a wall plate ----
  const aStrips = [], blockTop = pierTop;
  // run-axis box: along = [a0,a1] on the run axis, half = half-width across it, centred on R.at
  const rbox = (R, a0, a1, half, z0, z1, off = 0) => R.axis === "Y" ? [R.at + off - half, a0, z0, R.at + off + half, a1, z1] : [a0, R.at + off - half, z0, a1, R.at + off + half, z1];
  const rxy = (R, a) => R.axis === "Y" ? [R.at, a] : [a, R.at];
  const TF = STRIPS && FA.strip.type === "trenchfill";
  const ledOf = R => { const FC = FA.facing; if (!FC || !FC.runs.includes(R.id)) return 0; return TF ? Math.max(0, FA.wall.t / 2 + FC.gap + FC.t - FA.strip.b / 2) : FC.ledge; };
  if (STRIPS) {
    const ST = FA.strip, W = FA.wall;
    FA.runs.forEach(R => {
      const n = Math.max(1, Math.round((R.a1 - R.a0) / 1000));
      for (let k = 0; k < n; k++) {
        const s0 = R.a0 + (R.a1 - R.a0) * k / n, s1 = R.a0 + (R.a1 - R.a0) * (k + 1) / n, [cx, cy] = rxy(R, (s0 + s1) / 2), gl = digGL(cx, cy);
        const form = Math.floor((gl - SB.formationBelowGL) / ST.stepRound) * ST.stepRound, top = TF ? Math.max(form + ST.h, Math.floor((gl - ST.topBelowGL) / ST.topRound) * ST.topRound) : form + ST.h;
        aStrips.push({ R, s0, s1, form, top, gl });
        const led = ledOf(R), bw = ST.b + led;
        add({ layer: "site", group: "astrip", label: `Phase A ${R.name.toLowerCase()} ${TF ? `trench fill run ${k + 1}, ${bw} wide, ${Math.round(top - form)} deep, mass concrete` : `strip run ${k + 1} ${bw}x${ST.h} C25/30 + A142`}${led ? " (incl. " + led + " ledge for the stone)" : ""}`, box: rbox(R, s0, s1, bw / 2, form, top, (R.out || 0) * led / 2), len: s1 - s0, run: R.id, src: R.src || ST.src, status: "assumed", gl, form });
      }
      // block wall: same 1 m pieces, over the wall extent, sitting on the strip below each piece (deepest where pieces straddle a step)
      const m = Math.max(1, Math.round((R.w1 - R.w0) / 1000));
      for (let k = 0; k < m; k++) {
        const w0 = R.w0 + (R.w1 - R.w0) * k / m, w1 = R.w0 + (R.w1 - R.w0) * (k + 1) / m, [cx, cy] = rxy(R, (w0 + w1) / 2);
        const under = aStrips.filter(a => a.R === R && a.s1 > w0 && a.s0 < w1), under2 = under.length ? under : aStrips.filter(a => a.R.axis !== R.axis && Math.abs((R.axis === "Y" ? cy : cx) - a.R.at) < 400 && a.s1 > R.at - 300 && a.s0 < R.at + 300);
        const top = under2.length ? Math.max(...under2.map(a => a.top)) : null; if (top === null) continue;
        const g = TF ? top : Math.min(Math.max(GL(cx, cy), top), blockTop);
        if (g - top > 5) add({ layer: "site", group: "ablock", label: `${R.name} wall: ${W.below}`, box: rbox(R, w0, w1, W.t / 2, top, g), len: w1 - w0, h: g - top, area: (w1 - w0) * (g - top) / 1e6, run: R.id, kind: "below", src: W.src, status: "assumed" });
        if (blockTop - g > 5) add({ layer: "site", group: "ablockD", label: `${R.name} wall: ${W.above}`, box: rbox(R, w0, w1, W.t / 2, g, blockTop), len: w1 - w0, h: blockTop - g, area: (w1 - w0) * (blockTop - g) / 1e6, run: R.id, kind: "above", src: W.src, status: "assumed", show: blockTop - g });
        // stone facing on the ledge (north): block leaf to just below ground, stone above, stopping either side of the post piers
        const FC = FA.facing; if (FC && FC.runs.includes(R.id)) {
          const gl = GL(cx, cy), sTop = blockTop + SB.dpc, sBot = TF ? top : gl - FC.startBelowGL; if (sTop - gl < FC.minShow) continue;
          const offL = R.out * (W.t / 2 + FC.gap + FC.leaf.t / 2), offS = R.out * (W.t / 2 + FC.gap + FC.t / 2);
          const posts = S.posts.list.filter(([px, py]) => R.axis === "X" ? Math.abs(py - R.at) < 700 : Math.abs(px - R.at) < 700).map(([px, py]) => R.axis === "X" ? px : py), hw = 215 / 2 + FC.clearPost;
          let segs = [[w0, w1]]; posts.forEach(p => { segs = segs.flatMap(([a, b]) => p + hw <= a || p - hw >= b ? [[a, b]] : [[a, p - hw], [p + hw, b]].filter(([u, v]) => v - u > 20)); });
          segs.forEach(([a, b]) => {
            if (sBot - top > 5) add({ layer: "site", group: "afaceblk", label: `${R.name} wall: ${FC.leaf.name}`, box: rbox(R, a, b, FC.leaf.t / 2, top, sBot, offL), len: b - a, h: sBot - top, area: (b - a) * (sBot - top) / 1e6, run: R.id, src: FC.src, status: "assumed" });
            add({ layer: "skin", group: "pstone", label: `${R.name} wall: ${FC.name}`, box: rbox(R, a, b, FC.t / 2, Math.max(sBot, top), sTop, offS), len: b - a, h: sTop - Math.max(sBot, top), face: (b - a) * Math.max(0, sTop - gl) / 1e6, vol: (b - a) * FC.t * (sTop - Math.max(sBot, top)) / 1e9, facing: true, run: R.id, src: FC.src, status: "stated" });
          });
        }
      }
    });
  }
  const stripUnder = (x, y) => aStrips.find(a => a.R.axis === "X" && x >= a.s0 && x < a.s1 && Math.abs(y - a.R.at) <= FA.strip.b / 2 + FA.postWing.reach);
  // posts
  S.posts.list.forEach(([x, y, base], i) => {
    const gl = GL(x, y), form = gl - SB.formationBelowGL;
    let top = gl + 150;
    const wing = STRIPS && base !== "strip" ? stripUnder(x, y) : null;
    if (wing) { const PW = FA.postWing, b = PW.b, e = wing.R.at + (y > wing.R.at ? 1 : -1) * (FA.strip.b / 2 + ((y > wing.R.at ? 1 : -1) === wing.R.out ? ledOf(wing.R) : 0)), far = y + (y > wing.R.at ? 1 : -1) * b / 2;
      add({ layer: "site", group: "astrip", label: `Post K${i + 1} wing on the ${wing.R.name.toLowerCase()} strip`, box: [x - b / 2, Math.min(e, far), wing.form, x + b / 2, Math.max(e, far), wing.top], len: 0, wing: true, src: PW.src, status: "assumed", gl, form: wing.form });
      const PP = PW.pier, sgn = y > wing.R.at ? 1 : -1, wf = wing.R.at + sgn * FA.wall.t / 2, far2 = y + sgn * PP.b / 2;
      add({ layer: "site", group: "apier", label: `Post K${i + 1} pier, ${PP.name}`, box: [x - PP.b / 2, Math.min(wf, far2), wing.top, x + PP.b / 2, Math.max(wf, far2), top], h: top - wing.top, src: PP.src, status: "assumed" });
      add({ layer: "structure", group: "post", label: `150x150 post K${i + 1}`, box: box(x, y, 150, 150, top, S.posts.topZ), len: S.posts.topZ - top, src: S.posts.src, status: "drawn" });
      return; }
    if (base === "pad600") add({ layer: "site", group: "pad600", label: `Post pad K${i + 1} 600x600x450`, box: box(x, y, 600, 600, form, form + 450), src: SB.pad600.src, status: "drawn", gl, form });
    const pierBase = base === "strip" ? GL(x, y) - SB.formationBelowGL + 450 : base === "pad1200" ? GL(x, y) - SB.formationBelowGL + 450 : form + 450;
    add({ layer: "site", group: "postpier", label: `215x215 brick pier K${i + 1}`, box: box(x, y, 215, 215, pierBase, top), src: S.posts.src, status: "drawn", h: top - pierBase });
    add({ layer: "structure", group: "post", label: `150x150 post K${i + 1}`, box: box(x, y, 150, 150, top, S.posts.topZ), len: S.posts.topZ - top, src: S.posts.src, status: "drawn" });
  });
  // Phase B strip (cast with Phase A) — stepped in ~1 m runs to follow the ground
  const st = SB.stripB, [[ax, ay], [bx, by_]] = st.rect;
  const segs = [[ax, ay, bx, ay], [bx, ay, bx, by_], [bx, by_, ax, by_], [ax, by_, ax, ay], [st.ext[0][0], st.ext[0][1], st.ext[1][0], st.ext[1][1]]];
  let stripSteps = 0;
  segs.forEach(([x0, y0, x1, y1], si) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 1000)), ext = si < 4 ? 375 : 0, horiz = y0 === y1;
    let prev = null;
    for (let k = 0; k < n; k++) {
      const a = k / n, b = (k + 1) / n, cx = x0 + (x1 - x0) * (a + b) / 2, cy = y0 + (y1 - y0) * (a + b) / 2;
      const gl = digGL(cx, cy), form = Math.min(Math.floor((gl - SB.formationBelowGL) / PB.stepRound) * PB.stepRound, PB.FFLrel - PB.slab.stripTopBelowFFL - 450);
      if (prev !== null && prev !== form) stripSteps++; prev = form;
      const p0 = horiz ? Math.min(x0 + (x1 - x0) * a, x0 + (x1 - x0) * b) : Math.min(y0 + (y1 - y0) * a, y0 + (y1 - y0) * b);
      const p1 = horiz ? Math.max(x0 + (x1 - x0) * a, x0 + (x1 - x0) * b) : Math.max(y0 + (y1 - y0) * a, y0 + (y1 - y0) * b);
      const e0 = k === 0 ? ext : 0, e1 = k === n - 1 ? ext : 0;
      add({ phase: "Bf", layer: "site", group: "strip", label: `Phase B strip run ${si + 1}.${k + 1} 750x450 GEN1 (conventional strip)`, box: horiz ? [p0 - e0, cy - 375, form, p1 + e1, cy + 375, form + 450] : [cx - 375, p0 - e0, form, cx + 375, p1 + e1, form + 450], len: (p1 - p0), src: st.src, status: "drawn", gl, form, note: "cast with Phase A" });
    }
  });

  // ---- Phase B substructure masonry up to DPC ----
  const dpcB = PB.FFLrel - PB.dpcBelowFFL;
  const [[ox0, oy0], [ox1, oy1]] = PB.outer, sk = PB.skinT, bk = PB.blockT;
  const stripTopAt = (x, y) => { let best = null, bd = 1e9; M.filter(m => m.group === "strip").forEach(m => { const cx = (m.box[0] + m.box[3]) / 2, cy = (m.box[1] + m.box[4]) / 2, d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; best = m.box[5]; } }); return best; };
  const ring = (x0, y0, x1, y1, t, grp, lbl, src) => {
    const sides = [[x0, y0, x1, y0 + t], [x0, y1 - t, x1, y1], [x0, y0 + t, x0 + t, y1 - t], [x1 - t, y0 + t, x1, y1 - t]];
    sides.forEach(([a, b, c, d], i) => {
      const along = (c - a) > (d - b), L = along ? c - a : d - b, n = Math.max(1, Math.round(L / 1000));
      for (let k = 0; k < n; k++) {
        const s0 = along ? a + (c - a) * k / n : b + (d - b) * k / n, s1 = along ? a + (c - a) * (k + 1) / n : b + (d - b) * (k + 1) / n;
        const cx = along ? (s0 + s1) / 2 : (a + c) / 2, cy = along ? (b + d) / 2 : (s0 + s1) / 2, z0 = stripTopAt(cx, cy);
        add({ phase: "Bf", layer: "site", group: grp, label: lbl, box: along ? [s0, b, z0, s1, d, dpcB] : [a, s0, z0, c, s1, dpcB], h: dpcB - z0, len: s1 - s0, src, status: "drawn" });
      }
    });
  };
  { const D = PB.dd101, iX0 = ox0 + sk + bk, iX1 = ox1 - sk - bk, iY0 = oy0 + sk + bk, iY1 = oy1 - sk - bk, eastX = ox1 - sk - bk;
    const bands = [[0, D.celcon, "bcelcon", "100 Celcon thermal block (inner leaf)", PB.FFLrel], [D.celcon, D.celcon + D.core, "bcore", "EPS insulation core", PB.FFLrel], [D.celcon + D.core, 2 * D.celcon + D.core, "bcelcon", "100 Celcon thermal block (outer leaf)", PB.FFLrel], [2 * D.celcon + D.core + D.cavity, 2 * D.celcon + D.core + D.cavity + D.stone, "bstone", "Dense concrete blockwork below ground (stone starts at ground level)", PB.platform.z]];
    const piece = (x0, y0, x1, y1, grp, lbl, top) => { const along = (x1 - x0) > (y1 - y0), L = along ? x1 - x0 : y1 - y0, n = Math.max(1, Math.round(L / 1000));
      for (let k = 0; k < n; k++) { const s0 = (along ? x0 : y0) + L * k / n, s1 = (along ? x0 : y0) + L * (k + 1) / n, cx = along ? (s0 + s1) / 2 : (x0 + x1) / 2, cy = along ? (y0 + y1) / 2 : (s0 + s1) / 2, z0 = stripTopAt(cx, cy);
        add({ phase: "Bf", layer: "site", group: grp, label: lbl, box: along ? [s0, y0, z0, s1, y1, top] : [x0, s0, z0, x1, s1, top], h: top - z0, len: s1 - s0, src: D.src, status: "drawn" }); } };
    bands.forEach(([a, b, grp, lbl, top]) => {
      piece(iX0 - b, iY0 - b, iX0 - a, iY1 + b, grp, lbl + " – west", top);
      piece(iX0 - a, iY0 - b, eastX, iY0 - a, grp, lbl + " – south", top);
      piece(iX0 - a, iY1 + a, eastX, iY1 + b, grp, lbl + " – north", top);
    });
    // shared east side under Phase A's bearing: Jengo 370 outer skin + 100 thermal block (junction not detailed, G-01/G-10)
    { let gMin = Infinity; for (let y = oy0; y <= S.frame.y0; y += 250) gMin = Math.min(gMin, PGL(ox1, y)); // the stone runs down to 150 below ground here, so the skin stops under it
      piece(ox1 - sk, oy0, ox1, S.frame.y0, "bskin", "Phase B east outer skin 365 (Jengo), south of Phase A – stone faced down to ground", Math.min(PB.platform.z, gMin - 150)); }
    piece(ox1 - sk, S.frame.y0, ox1, oy1, "bskin", "Phase B east outer skin 365 (Jengo; carries Phase A beams)", PB.FFLrel - PB.dpcBelowFFL);
    piece(ox1 - sk - bk, oy0 + sk, ox1 - sk, oy1 - sk, "bblock", "Phase B east 100 thermal block (Jengo)", PB.FFLrel);
  }
  { const w = PB.westOwnBlock, z0 = stripTopAt((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2);
    add({ phase: "A", layer: "site", group: "bblock", label: "100 thermal block under Phase A's own west wall", box: [w.x0, w.y0, z0, w.x1, w.y1, -42 - 10], h: -52 - z0, len: w.y1 - w.y0, src: w.src, status: "drawn" }); }

  // ---- Phase B slab build-up (deferred) — FA DD101 ----
  const iX0 = ox0 + sk + bk, iX1 = ox1 - sk - bk, iY0 = oy0 + sk + bk, iY1 = oy1 - sk - bk, Sl = PB.slab;
  let z = PB.FFLrel;
  [["bscreed", `${PB.screed.t} concrete screed + UFH (finished floor, Omar)`, PB.screed.t, "space"], ["bslab", "150 RC20/25 slab, A193", Sl.rc, "structure"], ["bdpm", "1200g DPM", 0, "skin"], ["beps", "250 EPS70 (Jabfloor HP)", Sl.eps, "skin"], ["bsand", "Sand blinding", Sl.sand, "site"], ["bhardcore", "Hardcore", Sl.hardcore, "site"]].forEach(([grp, lbl, t, layer]) => {
    const tt = Math.max(t, 2); add({ phase: "B", layer, group: grp, label: lbl + " (Phase B, later)", box: [iX0, iY0, z - tt, iX1, iY1, z], src: grp === "bscreed" ? PB.screed.src : Sl.src, status: grp === "bscreed" ? "stated" : "later", later: grp !== "bscreed" }); z -= t; });
  const slabFormation = z;
  PB.internalBlocks.forEach((w, i) => add({ phase: "Bf", layer: "site", group: "bblock", label: `Internal 100 thermal block wall ${i + 1} (no foundation drawn)`, box: [iX0, w.y0, slabFormation, iX1, w.y1, PB.FFLrel], h: PB.FFLrel - slabFormation, len: iX1 - iX0, src: PB.internalSrc, status: "assumed" }));

  // ---- Phase B first-floor joists ----
  const FJ = PB.ffJoists;
  FJ.list.forEach(([x0, x1, y0, y1], i) => add({ phase: "B", layer: "structure", group: "ffjoist", label: `B first-floor joist ${i + 1} 300 metal-web (${Math.round(x1 - x0) > 60 ? "72" : "47"} wide)`, box: [x0, y0, FJ.topRel - FJ.depth, x1, y1, FJ.topRel], len: Math.max(x1 - x0, y1 - y0), src: FJ.src, status: "drawn" }));

  // ---- Levelling round Phase B + reduce-level under the slab, on a 250 grid ----
  let bCut = 0, bFill = 0, pCut = 0, pFill = 0; const bCells = [];
  for (let x = Math.min(PR.x0 - 6000, (dX ?? 0) - 9000); x < 0; x += 250) for (let y = Math.min(PR.y0 - 4000, (dY ?? 0) - 9000); y < PR.y1 + 4000; y += 250) {
    const cx = x + 125, cy = y + 125, g0 = GL(cx, cy), inside = cx > iX0 && cx < iX1 && cy > iY0 && cy < iY1, a = 0.0625;
    const tgt = inside ? slabFormation : PGL(cx, cy), d = (g0 - tgt) / 1000 * a;
    if (inside) { if (d > 0) bCut += d; else bFill -= d; } else { if (d > 0) pCut += d; else pFill -= d; }
    if (d > 0.005 && x % 500 === 0 && y % 500 === 0) bCells.push([x, y, g0]);
  }
  const wCut = pCut;

  // ---- Ground beams (STRUCTURE) ----
  S.groundBeams.filter(b => !STRIPS || FA.keepBeams.includes(b.id)).forEach(b => {
    const bb = b.axis === "X" ? [b.from, b.at - b.b / 2, beamSoffit, b.to, b.at + b.b / 2, beamTop] : [b.at - b.b / 2, b.from, beamSoffit, b.at + b.b / 2, b.to, beamTop];
    add({ layer: "structure", group: "gbeam", label: `${b.id} ${b.name}`, box: bb, len: b.to - b.from, src: b.src, status: "drawn", spec: b.name });
  });
  const gb = id => S.groundBeams.find(b => b.id === id);
  let sIn = gb("GB1-S in").at + 45, mS = gb("GB3-M").at - 50, mN = gb("GB3-M").at + 50, nIn = gb("GB1-N in").at - 45;
  if (STRIPS) { // joists sit on the wall plates, rim boards close the ends, the two bays butt over the spine wall
    const P = FA.plate, RM = FA.rim, y0 = S.frame.y0 || 0, mid = FA.runs.find(r => r.id === "M").at, pz0 = joistBot - P.d;
    sIn = y0 + RM.t; nIn = S.frame.widthY - RM.t; mS = mid - 5; mN = mid + 5;
    const EX = S.frame.lengthX; // east frame face
    FA.runs.forEach(R => {
      const p0 = R.axis === "X" ? 0 : y0, p1 = R.axis === "X" ? R.w1 : S.frame.widthY; // E-W plates run from the B wall to the east wall; the east plate runs full depth
      add({ layer: "structure", group: "aplate", label: `${R.name} ${P.name}`, box: rbox(R, p0, p1, P.b / 2, pz0, joistBot), len: p1 - p0, run: R.id, src: P.src, status: "assumed" });
      add({ layer: "site", group: "dpc", label: `DPC on the ${R.name.toLowerCase()} wall`, box: rbox(R, R.w0, R.w1, FA.wall.t / 2, blockTop, pz0), len: R.w1 - R.w0, adpc: true, src: "ASM", status: "assumed" });
    });
    [[y0, y0 + RM.t, "south"], [nIn, nIn + RM.t, "north"]].forEach(([a, b, nm]) => add({ layer: "structure", group: "arim", label: `${RM.name}, ${nm}`, box: [0, a, joistBot, EX - RM.t, b, joistTop], len: EX - RM.t, src: RM.src, status: "assumed" }));
    add({ layer: "structure", group: "arim", label: `${RM.name}, east (edge joist under the gable)`, box: [EX - RM.t, y0, joistBot, EX, S.frame.widthY, joistTop], len: S.frame.widthY - y0, src: RM.src, status: "assumed" });
  }

  // ---- Floor joists ----
  const joists = (xs, y0, y1, bay) => xs.forEach((x, i) => {
    add({ layer: "structure", group: "joist", label: `${bay} joist J${i + 1} ${F.joistDepth}x${F.joistB} I-joist`, box: [x - F.joistB / 2, y0, joistBot, x + F.joistB / 2, y1, joistTop], len: y1 - y0, bay, src: F[bay + "Bay"].src, status: "drawn" });
  });
  joists(F.southBay.xs, sIn, mS, "south"); joists(F.northBay.xs, mN, nIn, "north");
  // noggins
  const nog = (xs, y0, y1, bay) => {
    const span = y1 - y0, rows = span > 4500 ? [1 / 3, 2 / 3] : [1 / 2];
    rows.forEach(f => { const y = y0 + span * f; for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + F.joistB / 2, b = xs[i + 1] - F.joistB / 2; if (b - a < 20) continue; add({ layer: "structure", group: "noggin", label: `${bay} noggin`, box: [a, y - 23, joistBot + 50, b, y + 23, joistTop - 50], len: b - a, src: F.noggins.src, status: "drawn-rule" }); } });
  };
  nog(F.southBay.xs, sIn, mS, "south"); nog(F.northBay.xs, mN, nIn, "north");

  // ---- Floor build-up (SKIN / SPACE) ----
  const inX0 = 0, inX1 = S.frame.lengthX - S.frame.wall, inY0 = (S.frame.y0 || 0) + S.frame.wall, inY1 = S.frame.widthY - S.frame.wall;
  const bays = [[0, sIn, 13197, mS], [0, mN, 13197, nIn]];
  bays.forEach(([x0, y0, x1, y1], i) => {
    add({ layer: "skin", group: "insul", label: `Floor insulation bay ${i ? "N" : "S"} (${F.insulation.short})`, box: [x0, y0, joistBot, x1, y1, joistTop], src: F.insulation.src, status: "assumed" });
    add({ layer: "skin", group: "underside", label: `Underside closure board bay ${i ? "N" : "S"}`, box: [x0, y0, joistBot - F.underside.t, x1, y1, joistBot], src: F.underside.src, status: "assumed" });
  });
  // ---- Stone skirt round the Phase A platform edge (Omar 30 Nov, G-45) ----
  const PL = F.plinth;
  if (PL) {
    const proud = PL.layout === "proud" && PL.proudRuns, RUNS = proud ? PL.proudRuns : PL.runs, stoneSk = PL.material !== "earth blocks", T = PL.t, deckSoffit = -(S.deck.boardT + S.deck.beam.d), obst = proud ? [] : S.posts.list.map(([x, y]) => ({ x, y, sx: 215, sy: 215 })); // stone runs past the ground-beam piers (built round them); stops either side of the post piers so the posts stay clear of the stone
    const vents = [];
    RUNS.forEach(R => {
      const Tr = R.t || T, lo = R.at - Tr / 2, hi = R.at + Tr / 2, topZ = R.top === "deck" ? deckSoffit : R.top === "joists" ? -(S.deck.boardT + S.deck.joist.d) : beamSoffit;
      const obR = R.top === "floor" && !proud ? [...obst, ...pierList.map(p => ({ x: p.x, y: p.y, sx: p.s[0], sy: p.s[1] }))] : obst; // under the house the brick piers are part of the wall line
      const blk = obR.filter(p => R.ax === "X" ? Math.abs(p.y - R.at) < p.sy / 2 + T / 2 && p.x + p.sx / 2 > R.from && p.x - p.sx / 2 < R.to : Math.abs(p.x - R.at) < p.sx / 2 + T / 2 && p.y + p.sy / 2 > R.from && p.y - p.sy / 2 < R.to)
        .map(p => R.ax === "X" ? [p.x - p.sx / 2, p.x + p.sx / 2] : [p.y - p.sy / 2, p.y + p.sy / 2]).sort((u, v) => u[0] - v[0]);
      let pieces = [], s0 = R.from; blk.forEach(([p0, p1]) => { if (p0 > s0) pieces.push([s0, p0]); s0 = Math.max(s0, p1); }); if (R.to > s0) pieces.push([s0, R.to]);
      const inward = Math.sign(R.ax === "X" ? 4600 - R.at : 6700 - R.at), fc = R.top === "joists" && !proud ? R.at + inward * (PL.footing.b - T) / 2 : R.at; // under the deck the footing steps inward, clear of the post piers
      const bx = (z0, z1, w0, w1, q, w) => R.ax === "X" ? [q, w0, z0, w, w1, z1] : [w0, q, z0, w1, w, z1];
      const glAt = u => R.ax === "X" ? GL(u, R.at) : GL(R.at, u);
      pieces.forEach(([p0, p1]) => { for (let u = p0; u < p1 - 1; u += 1000) { const v = Math.min(p1, u + 1000), gl = glAt((u + v) / 2);
        const fTop = gl - PL.footing.topBelowGL, fBot = fTop - PL.footing.d;
        add({ layer: "site", group: "pstrip", label: `Skirt footing ${R.side} ${PL.footing.b}x${PL.footing.d} (Omar, proposed: basic, laid after the house)`, box: bx(fBot, fTop, fc - PL.footing.b / 2, fc + PL.footing.b / 2, u, v), len: v - u, src: PL.footSrc, status: "assumed" });
        if (topZ - fTop < 20) continue;
        const hz = PL.hatch && PL.hatch.on !== false ? PL.hatch : null; let segs = [[u, v]];
        if (hz && R.side === hz.side && hz.x1 > u && hz.x0 < v) { const d0 = Math.max(u, hz.x0), d1 = Math.min(v, hz.x1), glH = glAt((hz.x0 + hz.x1) / 2), dTop = Math.min(topZ - 150, glH + 50 + hz.h);
          segs = [[u, d0], [d1, v]].filter(([q, w]) => w - q > 5);
          add({ layer: "skin", group: "pstone", label: stoneSk ? "Stone over access door (on a lintel)" : "Earth blocks over access door (on a lintel)", box: bx(dTop, topZ, lo, hi, d0, d1), len: d1 - d0, src: PL.src, status: "stated", face: (d1 - d0) * (topZ - dTop) / 1e6 });
          add({ layer: "skin", group: stoneSk ? "pstone" : "pbase", label: "Stone under access door", box: bx(fTop, glH + 50, lo, hi, d0, d1), len: d1 - d0, src: PL.src, status: "stated", face: (d1 - d0) * Math.max(0, glH + 50 - fTop) / 1e6 });
          if (hz.x0 >= u && hz.x0 < v) add({ layer: "skin", group: "hatch", label: `Locked steel access door ${hz.x1 - hz.x0}x${Math.round(dTop - glH - 50)} (Omar's way under)`, box: bx(glH + 50, dTop, lo - 5, lo + 35, hz.x0, hz.x1), src: hz.src, status: "stated" }); }
        if (proud && PL.flashing) { const FL = PL.flashing, out = R.ax === "X" ? (R.at < 4000 ? -1 : 1) : (R.at < 14000 ? -1 : 1), inn = R.flashTo !== undefined ? R.flashTo : (out < 0 ? hi : lo), w0 = out < 0 ? lo - FL.over : Math.min(lo, inn), w1 = out < 0 ? Math.max(hi, inn) : hi + FL.over;
          const CAP = PL.cap, deckCap = CAP && R.top !== "floor"; // Omar 27 Dec: the shelf is deck boards (as the deck), falling slightly outwards over a hidden flashing; under the house wall the plain flashing stays
          segs.forEach(([q, w]) => { if (!deckCap) return add({ layer: "skin", group: "flashing", label: `Skirt top ${R.side}: metal flashing, drip on the outside`, box: bx(topZ, topZ + FL.t, w0, w1, q, w), len: w - q, src: FL.src, status: "stated" });
            const zIn = topZ + CAP.t, zOut = zIn - (w1 - w0) * CAP.fall, axis = R.ax === "X" ? "y" : "x", lowFirst = out < 0; // slope runs across the shelf, low at the outer edge
            add({ layer: "skin", group: "skirtCap", label: `Skirt top ${R.side}: deck boards (as the deck) on battens over a hidden flashing/DPC, falling ~1:${Math.round(1 / CAP.fall)} outwards`, box: bx(topZ, zIn, w0, w1, q, w), slope: [axis, lowFirst ? zOut : zIn, lowFirst ? zIn : zOut], len: w - q, src: CAP.src, status: "stated" }); }); }
        if (stoneSk) { segs.forEach(([q, w]) => add({ layer: "skin", group: "pstone", label: `Herefordshire stone skirt, ${R.side}, ${Tr} thick`, box: bx(fTop, topZ, lo, hi, q, w), len: w - q, h: topZ - fTop, src: PL.stoneSrc || PL.src, status: "stated", face: (w - q) * (topZ - fTop) / 1e6, vol: (w - q) * Tr * (topZ - fTop) / 1e9 })); vents.push({ R, u, v, out: R.ax === "X" ? (R.at < 4000 ? lo : hi) : hi, h: topZ - gl, topZ }); continue; }
        const zb = Math.min(topZ, gl + (PL.baseAboveGL || 0));
        segs.forEach(([q, w]) => { if (zb - fTop > 5) add({ layer: "skin", group: "pbase", label: `Skirt stone base course + DPC, ${R.side}`, box: bx(fTop, zb, lo, hi, q, w), len: w - q, h: zb - fTop, src: PL.src, status: "assumed", face: (w - q) * Math.max(0, zb - gl) / 1e6, vol: (w - q) * T * (zb - fTop) / 1e9 });
          if (topZ - zb > 5) add({ layer: "skin", group: "pstone", label: `Earth-block skirt, ${R.side}, ${T} thick (2 blocks wide)`, box: bx(zb, topZ, lo, hi, q, w), len: w - q, h: topZ - zb, src: PL.earthSrc || PL.src, status: "stated", face: (w - q) * (topZ - zb) / 1e6, vol: (w - q) * T * (topZ - zb) / 1e9 }); });
        vents.push({ R, u, v, out: R.ax === "X" ? (R.at < 4000 ? lo : hi) : hi, h: topZ - gl, topZ });
      } });
    });
    const hz = PL.hatch && PL.hatch.on !== false ? PL.hatch : null, vc = vents.filter(v => v.h > PL.vents.h + 150 && !(hz && v.R.side === hz.side && v.v > hz.x0 - 300 && v.u < hz.x1 + 300)), step = vc.length / PL.vents.n;
    for (let i = 0; i < PL.vents.n && vc.length; i++) { const v = vc[Math.floor(i * step + step / 2)], m = (v.u + v.v) / 2, w = PL.vents.w / 2, z1 = v.topZ - 60, z0 = z1 - PL.vents.h;
      add({ layer: "skin", group: "pvent", label: "215x140 stainless louvre vent + 3 mm mesh", box: v.R.ax === "X" ? [m - w, v.out - 15, z0, m + w, v.out + 15, z1] : [v.out - 15, m - w, z0, v.out + 15, m + w, z1], src: PL.vents.src, status: "assumed" }); }
  }
  add({ layer: "skin", group: "deckboard", label: "12 Propassiv airtight deck, taped (to frame line)", box: [0, S.frame.y0 || 0, joistTop, S.frame.lengthX, S.frame.widthY, joistTop + F.build[2].t], src: F.build[2].src, status: "drawn" });
  { const z0 = joistTop + F.build[2].t; for (let x = 200; x < inX1; x += 400) add({ layer: "space", group: "fbatten", label: "38x50 floor batten (service zone)", box: [x - 25, inY0, z0, x + 25, inY1, z0 + 38], len: inY1 - inY0, src: F.build[1].src, status: "drawn-rule" }); }
  add({ layer: "space", group: "finish", label: "Solid ash floor (inside walls)", box: [inX0, inY0, -F.build[0].t, inX1, inY1, 0], src: F.build[0].src, status: "stated" });

  // ---- Deck subframe ----
  const D = S.deck, dTop = -D.boardT, djBot = dTop - D.joist.d;
  D.south.joistXs.forEach((x, i) => add({ layer: "structure", group: "deckjoist", label: `S deck joist ${i + 1} 150x50`, box: [x - 25, D.south.y0, djBot, x + 25, D.south.y1, dTop], len: D.south.y1 - D.south.y0, src: D.joist.src, status: "drawn" }));
  D.east.joistYs.forEach((y, i) => add({ layer: "structure", group: "deckjoist", label: `E deck joist ${i + 1} 150x50`, box: [D.east.x0, y - 25, djBot, D.east.x1, y + 25, dTop], len: D.east.x1 - D.east.x0, src: D.joist.src, status: "drawn" }));
  const bz0 = dTop - D.beam.d;
  add({ layer: "structure", group: "deckbeam", label: "S deck beam 200x100", box: [D.beamS.x0, D.beamS.y - 50, bz0, D.beamS.x1, D.beamS.y + 50, dTop], len: D.beamS.x1 - D.beamS.x0, src: D.beam.src, status: "drawn" });
  add({ layer: "structure", group: "deckbeam", label: "E deck beam 200x100", box: [D.beamE.x - 50, D.beamE.y0, bz0, D.beamE.x + 50, D.beamE.y1, dTop], len: D.beamE.y1 - D.beamE.y0, src: D.beam.src, status: "drawn" });
  add({ layer: "structure", group: "deckbeam", label: "N deck edge 200x100", box: [D.beamN.x0, D.beamN.y - 50, bz0, D.beamN.x1, D.beamN.y + 50, dTop], len: D.beamN.x1 - D.beamN.x0, src: D.beam.src, status: "drawn" });
  add({ layer: "skin", group: "deckboards", label: "Deck boards S", box: [0, -1222, dTop, 16065, S.frame.y0 || 0, 0], src: D.boardSrc, status: "assumed" });
  add({ layer: "skin", group: "deckboards", label: "Deck boards E", box: [S.frame.lengthX, S.frame.y0 || 0, dTop, 16065, 9551, 0], src: D.boardSrc, status: "assumed" });

  // ---- Reduce-level dig under floor (SITE) on a 500 grid ----
  const voidZ = joistBot - F.underside.t - SB.minVoid; let digVol = 0, digArea = 0; const digCells = [];
  for (let x = 0; x < S.frame.lengthX; x += 500) for (let y = 0; y < S.frame.widthY; y += 500) {
    const g = GL(x + 250, y + 250); if (g > voidZ) { digVol += (g - voidZ) / 1000 * 0.25; digArea += 0.25; digCells.push([x, y, g]); }
  }


  // ---- ROOF STRUCTURE (Jengo 1003/1005/1006) ----
  // seg members: p0,p1 = top-centre line of the member (mm); b = width (horizontal), d = depth (perpendicular)
  const seg = (o) => { const [a, b2] = [o.p0, o.p1]; o.len = Math.hypot(b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]);
    const xs = [a[0], b2[0]], ys = [a[1], b2[1]], zs = [a[2], b2[2]]; o.box = [Math.min(...xs) - o.b / 2, Math.min(...ys) - o.b / 2, Math.min(...zs) - o.d, Math.max(...xs) + o.b / 2, Math.max(...ys) + o.b / 2, Math.max(...zs)]; o.seg = true; return add(o); };
  const RA = S.roofA, tA = Math.tan(RA.pitch * Math.PI / 180), topA = y => RA.topAtRidge - tA * Math.abs(y - RA.ridgeY);
  const ra = RA.rafters;
  ra.xs.forEach((x, i) => { seg({ layer: "structure", group: "rafterA", label: `A rafter R${i + 1} (S slope) ${ra.name}`, p0: [x, ra.y0, topA(ra.y0)], p1: [x, RA.ridgeY - 45, topA(RA.ridgeY - 45)], b: ra.b, d: ra.d, src: ra.src, status: "drawn" });
    seg({ layer: "structure", group: "rafterA", label: `A rafter R${i + 1} (N slope) ${ra.name}`, p0: [x, RA.ridgeY + 45, topA(RA.ridgeY + 45)], p1: [x, ra.y1, topA(ra.y1)], b: ra.b, d: ra.d, src: ra.src, status: "drawn" }); });
  { const r = RA.ridge, sp = r.split;
    if (!sp) add({ layer: "structure", group: "ridgeA", inVault: true /* Omar 6 Dec: not to be seen from inside (G-56) */, label: r.name, box: [r.x0, RA.ridgeY - r.b / 2, RA.topAtRidge - r.d, r.x1, RA.ridgeY + r.b / 2, RA.topAtRidge], len: r.x1 - r.x0, src: r.src, status: "drawn" });
    else { const cuts = [r.x0, ...RA.intTruss.at.map(t => t.x).sort((a, b) => a - b), r.x1]; // lengths butt-jointed on each truss centreline
      for (let k = 0; k < cuts.length - 1; k++) { const b = sp.b[k] ?? sp.b[sp.b.length - 1], x0 = cuts[k], x1 = cuts[k + 1];
        add({ layer: "structure", group: "ridgeA", inVault: true, label: `Ridge length ${k + 1} of ${cuts.length - 1}: ${b}x${sp.d} ${sp.grade} glulam, ${((x1 - x0) / 1000).toFixed(2)} m long, jointed over ${k === 0 ? "truss 1" : k === cuts.length - 2 ? "truss 2" : "trusses 1 and 2"}`, box: [x0, RA.ridgeY - b / 2, RA.topAtRidge - sp.d, x1, RA.ridgeY + b / 2, RA.topAtRidge], len: x1 - x0, b, d: sp.d, src: sp.src, status: "assumed" }); } } }
  { const T = RA.intTruss; T.at.forEach(t => { const lbl = `Internal feature truss – ${t.name}`, src = `${T.src}; ${t.src}`;
    add({ layer: "structure", group: "truss", label: `${lbl} – ${T.tie.name}`, box: [t.x - T.tie.b / 2, T.y0, T.tie.topZ - T.tie.d, t.x + T.tie.b / 2, T.y1, T.tie.topZ], len: T.y1 - T.y0, src, status: "drawn" });
    // Omar 29 Nov (revised): truss rafters sit in the rafter zone, lined over with the vault; only the tie beam shows below the ceiling (as JV 1006)
    [[T.y0, RA.ridgeY - 45], [RA.ridgeY + 45, T.y1]].forEach(([a, b], k) => seg({ layer: "structure", group: "truss", label: `${lbl} – ${T.rafter.name} (${k ? "N" : "S"}), within rafter zone`, p0: [t.x, a, topA(a)], p1: [t.x, b, topA(b)], b: T.rafter.b, d: T.rafter.d, src, status: "drawn", inVault: true /* hidden in walk mode: the lined ceiling covers it */ })); }); }
  const cz = 125 / Math.cos(RA.pitch * Math.PI / 180);
  [["canopyS", "S"], ["canopyN", "N"]].forEach(([k, side]) => { const c = RA[k]; c.xs.forEach((x, i) => seg({ layer: "structure", group: "canopyRafter", label: `${side} canopy rafter ${i + 1} ${c.name}`, p0: [x, c.y0, topA(c.y0)], p1: [x, c.y1, topA(c.y1)], b: c.b, d: c.d, src: c.src, status: "drawn" })); });
  { const c = RA.canopyE; c.xs.forEach((x, i) => { seg({ layer: "structure", group: "canopyRafter", label: `E canopy rafter ${i + 1} (S slope) ${c.name}`, p0: [x, c.y0, topA(c.y0)], p1: [x, RA.ridgeY - 50, topA(RA.ridgeY - 50)], b: c.b, d: c.d, src: c.src, status: "drawn" });
    seg({ layer: "structure", group: "canopyRafter", label: `E canopy rafter ${i + 1} (N slope) ${c.name}`, p0: [x, RA.ridgeY + 50, topA(RA.ridgeY + 50)], p1: [x, c.y1, topA(c.y1)], b: c.b, d: c.d, src: c.src, status: "drawn" }); }); }
  // eaves beams & purlins sit under the canopy rafters
  [RA.eavesS, RA.eavesN].forEach(e => add({ layer: "structure", group: "eavesBeam", label: e.name, box: [e.x0, e.y - 50, topA(e.y) - cz - 200, e.x1, e.y + 50, topA(e.y) - cz], len: e.x1 - e.x0, src: e.src, status: "drawn" }));
  RA.purlinsE.ys.forEach((y, i) => add({ layer: "structure", group: "purlin", label: RA.purlinsE.names[i], box: [RA.purlinsE.x0, y - 50, topA(y) - cz - 200, RA.purlinsE.x1, y + 50, topA(y) - cz], len: RA.purlinsE.x1 - RA.purlinsE.x0, src: RA.purlinsE.src, status: "drawn" }));
  // external feature truss (175x100): tie, rafters, king post, 2 struts
  { const E = RA.extTruss, b = E.sec.b, d = E.sec.d, x = E.x, under = y => topA(y) - cz;
    add({ layer: "structure", group: "truss", label: "External feature truss – tie beam " + E.name, box: [x - b / 2, E.y0, E.tieTopZ - d, x + b / 2, E.y1, E.tieTopZ], len: E.y1 - E.y0, src: E.src, status: "drawn" });
    [[E.y0, RA.ridgeY - 50], [RA.ridgeY + 50, E.y1]].forEach(([a, c], k) => seg({ layer: "structure", group: "truss", label: `External feature truss – rafter (${k ? "N" : "S"})`, p0: [x, a, under(a)], p1: [x, c, under(c)], b, d, src: E.src, status: "drawn" }));
    add({ layer: "structure", group: "truss", label: "External feature truss – king post", box: [x - b / 2, RA.ridgeY - d / 2, E.tieTopZ, x + b / 2, RA.ridgeY + d / 2, under(RA.ridgeY) - d], len: under(RA.ridgeY) - d - E.tieTopZ, src: E.src, status: "drawn" });
    E.strutTo.forEach((y, k) => seg({ layer: "structure", group: "truss", label: `External feature truss – strut ${k + 1}`, p0: [x, RA.ridgeY + (y < RA.ridgeY ? -d / 2 : d / 2), E.tieTopZ + d], p1: [x, y, under(y) - d], b, d, src: E.src, status: "drawn" })); }
  // north cantilever braces (arm + diagonal)
  { const Bc = RA.braces, armTop = topA(RA.eavesN.y) - cz - 200;
    Bc.xs.forEach((x, i) => { add({ layer: "structure", group: "brace", label: `N cantilever arm ${i + 1} ${Bc.name}`, box: [x - Bc.b / 2, Bc.y0 - 75, armTop - Bc.d, x + Bc.b / 2, Bc.y1, armTop], len: Bc.y1 - Bc.y0, src: Bc.src, status: "drawn" });
      seg({ layer: "structure", group: "brace", label: `N cantilever diagonal ${i + 1}`, p0: [x, Bc.y0 + 75, armTop - Bc.d - Bc.drop], p1: [x, Bc.y1 - 100, armTop - Bc.d], b: Bc.b, d: Bc.d, src: Bc.src, status: "assumed" }); }); }
  // posts run up to what they carry
  { const armTop = topA(RA.eavesN.y) - cz - 200, sSoff = y => topA(y) - cz - 200;
    M.filter(m => m.group === "post").forEach(m => { const x = (m.box[0] + m.box[3]) / 2, y = (m.box[1] + m.box[4]) / 2;
      const top = x > 15900 ? RA.extTruss.tieTopZ - RA.extTruss.sec.d : y < 0 ? sSoff(RA.eavesS.y) : armTop - RA.braces.d;
      m.box[5] = top; m.len = top - m.box[2]; m.src = S.posts.src + "; top set by roof member it carries"; }); }

  // ---- WALLS: Phase A twin-stud framing, stud by stud ----
  const W = S.walls, rafD = RA.rafters.d / Math.cos(RA.pitch * Math.PI / 180), wallZ0 = joistTop; // sole plate on ring beam top
  const leafTop = (y) => topA(y) - rafD; // underside of rafter plane above that point
  const cut = []; // cutting list entries
  const C = (label, sec, len) => cut.push({ label, sec, len: Math.round(len) });
  // Phase A walls, then the temporary west wall used while Phase A stands alone (W.Atemp, Omar 27 Dec): same build, flagged temp
  [...Object.entries(W.A), ...Object.entries((W.Atemp && W.Atemp.walls) || {}).map(([k, v]) => [k, { ...v, temp: true }])].forEach(([side, w0]) => {
    const nm = w0.name || side, INS = w0.temp ? W.Atemp.insulation : "Warmcel", m0 = M.length;
    // gable walls (Y axis) butt between the S and N walls: their frame runs between the S/N inner faces (follows the wall depth),
    // and their outer layers (ply, cladding) wrap the corner out to the S/N outer faces so the corners are closed
    const w = { ...w0 }; let cornerLo = null, cornerHi = null;
    if (w.axis === "Y") { const sO = W.A.S.outer, nO = W.A.N.outer;
      if (Math.abs(w.from - (sO + WD)) < 400) { w.from = sO + WD; cornerLo = sO; }
      if (Math.abs(w.to - (nO - WD)) < 400) { w.to = nO - WD; cornerHi = nO; } }
    const xCornerHi = w.axis === "X" && Math.abs(w.to - W.A.E.outer) < 5, xCornerLo = w.axis === "X" && Math.abs(w.from - W.A.W.outer) < 5;
    const isX = w.axis === "X", leaves = [[0, 90, "outer"], [90 + W.gap, 180 + W.gap, "inner"]], ops = w.openings.map(o => { const cw = o.units && o.units.length ? o.units.reduce((s, u) => s + u.w, 0) + 20 : o.w; return { ...o, lw: o.w, w: cw, a0: o.c - cw / 2, a1: o.c + cw / 2 }; }); // structural opening = Idealcombi units + 10 fixing gap each side (Jengo lintel length kept)
    const P = (along, across, z) => isX ? [along, across, z] : [across, along, z];
    const bx = (a0, a1, c0, c1, z0, z1) => { const p = P(Math.min(a0, a1), Math.min(c0, c1), z0), q = P(Math.max(a0, a1), Math.max(c0, c1), z1); return [p[0], p[1], p[2], q[0], q[1], q[2]]; };
    leaves.forEach(([o0, o1, leaf]) => {
      const c0 = w.outer + w.dir * o0, c1 = w.outer + w.dir * o1, cm = (c0 + c1) / 2;
      const topAt = a => isX ? leafTop(cm) : leafTop(a); // long walls level; gables follow the roof
      const plateZ1 = wallZ0 + 38 * W.plates.bottom;
      // bottom plates
      for (let k = 0; k < W.plates.bottom; k++) { add({ layer: "structure", group: "wplate", label: `${nm} wall ${leaf} ${k ? "bottom binder" : "sole plate"} 90x38`, box: bx(w.from, w.to, c0, c1, wallZ0 + 38 * k, wallZ0 + 38 * (k + 1)), len: w.to - w.from, src: W.src, status: "drawn-rule" }); C(`${nm} ${leaf} ${k ? "bottom binder" : "sole plate"}`, "90x38 C16", w.to - w.from); }
      // top plates (raking on gables)
      for (let k = 0; k < W.plates.top; k++) {
        if (isX) { const z1 = topAt(0) - 38 * k; add({ layer: "structure", group: "wplate", label: `${nm} wall ${leaf} ${k ? "head binder" : "head plate"} 90x38`, box: bx(w.from, w.to, c0, c1, z1 - 38, z1), len: w.to - w.from, src: W.src, status: "drawn-rule" }); C(`${nm} ${leaf} head plate`, "90x38 C16", w.to - w.from); }
        else { const segs = RA.ridgeY > w.from && RA.ridgeY < w.to ? [[w.from, RA.ridgeY], [RA.ridgeY, w.to]] : [[w.from, w.to]];
          segs.forEach(([a, b]) => { const o = seg({ layer: "structure", group: "wplate", label: `${nm} gable ${leaf} raking ${k ? "binder" : "head plate"} 90x38`, p0: P(a, cm, topAt(a) - 38 * k), p1: P(b, cm, topAt(b) - 38 * k), b: 90, d: 38, src: W.src, status: "drawn-rule" }); C(`${nm} ${leaf} raking head plate`, "90x38 C16", o.len); }); }
      }
      // stud positions: regular grid, skip openings, add king+jack each side
      const inOp = a => ops.find(o => a > o.a0 - 76 - 19 && a < o.a1 + 76 + 19);
      const studs = []; const grid = [];
      const off = W.stagger && leaf === "inner" ? W.spacing / 2 : 0; // staggered double stud: inner leaf offset half a bay
      if (off) grid.push(w.from + 19);
      for (let a = w.from + 19 + off; a <= w.to - 19 + 1; a += W.spacing) grid.push(a);
      if (grid[grid.length - 1] < w.to - 19 - 1) grid.push(w.to - 19);
      grid.forEach(a => { const o = inOp(a); if (!o) studs.push({ a, kind: "stud" }); });
      ops.forEach(o => { [[o.a0 - 57, "king"], [o.a0 - 19, "jack"], [o.a1 + 19, "jack"], [o.a1 + 57, "king"]].forEach(([a, kind]) => studs.push({ a, kind, o })); });
      studs.forEach(st => {
        const top = (isX ? topAt(0) : topAt(st.a)) - 38 * W.plates.top;
        let zt = top;
        if (st.kind === "jack") zt = W.headClear;
        add({ layer: "structure", group: "wstud", label: `${nm} wall ${leaf} ${st.kind} 90x38`, box: bx(st.a - 19, st.a + 19, c0, c1, plateZ1, zt), len: zt - plateZ1, src: W.src, status: "drawn-rule" });
        C(`${nm} ${leaf} ${st.kind}`, "90x38 C16", zt - plateZ1);
      });
      // lintels, cripples, sills
      ops.forEach((o, i) => {
        const lz0 = W.headClear, lz1 = lz0 + o.lint, L = o.w + 2 * 38;
        for (let k = 0; k < 2; k++) { add({ layer: "structure", group: "wlintel", label: `${nm} opening ${i + 1} ${leaf} lintel ${o.lint}x45 C24 (${o.ref})`, box: bx(o.a0 - 38, o.a1 + 38, c0 + (w.dir > 0 ? 45 * k : -45 * k), c0 + (w.dir > 0 ? 45 * (k + 1) : -45 * (k + 1)), lz0, lz1), len: L, src: "JV 1002 Lintel " + (o.lint === 100 ? "1: 4 No. 100x45" : "2: 4 No. 150x45") + " C24", status: "drawn" }); C(`${nm} lintel ${i + 1}`, `${o.lint}x45 C24`, L); }
        grid.filter(a => a > o.a0 && a < o.a1).forEach(a => { const top = (isX ? topAt(0) : topAt(a)) - 38 * W.plates.top; if (top - lz1 > 40) { add({ layer: "structure", group: "wstud", label: `${nm} ${leaf} cripple over opening ${i + 1}`, box: bx(a - 19, a + 19, c0, c1, lz1, top), len: top - lz1, src: W.src, status: "drawn-rule" }); C(`${nm} ${leaf} cripple (head)`, "90x38 C16", top - lz1); }
          if (o.sill) { add({ layer: "structure", group: "wstud", label: `${nm} ${leaf} cripple under sill ${i + 1}`, box: bx(a - 19, a + 19, c0, c1, plateZ1, o.sill - 38), len: o.sill - 38 - plateZ1, src: W.src, status: "drawn-rule" }); C(`${nm} ${leaf} cripple (sill)`, "90x38 C16", o.sill - 38 - plateZ1); } });
        if (o.sill) { add({ layer: "structure", group: "wplate", label: `${nm} opening ${i + 1} ${leaf} sill trimmer 90x38`, box: bx(o.a0, o.a1, c0, c1, o.sill - 38, o.sill), len: o.w, src: W.src, status: "drawn-rule" }); C(`${nm} sill trimmer ${i + 1}`, "90x38 C16", o.w); }
      });
      w["_" + leaf] = { studs, grid, c0, c1 };
    });

    // ---- windows & doors (Idealcombi quote 562436-1) + 12.5 ply reveal linings (Jengo note) ----
    ops.forEach((o, i) => {
      const tot = o.units.reduce((s, u) => s + u.w, 0); let a = o.c - tot / 2;
      const fo = w.outer + w.dir * W.frameSet, fi = fo + w.dir * 149, zTop = W.headClear - 10;
      o.units.forEach(u => {
        const z0 = zTop - u.h, a1 = a + u.w, F = 50;
        const lbl = `${nm} opening ${i + 1}: pos ${u.pos} ${u.w}x${u.h} ${u.name}`;
        const fr = (aa0, aa1, zz0, zz1, part) => add({ layer: "skin", group: u.kind === "door" ? "door" : "window", label: `${lbl} – ${part}`, box: bx(aa0, aa1, fo, fi, zz0, zz1), src: "Idealcombi 562436-1 pos " + u.pos + (u.asm ? " (" + u.asm + ")" : ""), status: u.asm ? "assumed" : "drawn", unit: u });
        fr(a, a1, zTop - F, zTop, "head"); fr(a, a1, z0, z0 + F, u.kind === "door" || u.kind === "slide" ? "threshold" : "sill");
        fr(a, a + F, z0 + F, zTop - F, "jamb"); fr(a1 - F, a1, z0 + F, zTop - F, "jamb");
        (u.mull || []).forEach(mo => fr(a + mo - 54, a + mo + 54, z0 + F, zTop - F, "mullion 108"));
        if (u.bespoke) add({ layer: "skin", group: "doorLeaf", label: `${lbl} – solid hardwood leaf, matte black`, box: bx(a + F, a1 - F, fo + w.dir * 40, fo + w.dir * 108, z0 + F, zTop - F), src: "Omar 27 Dec: bespoke solid timber door (made or bought separately)", status: "assumed", unit: u });
        else add({ layer: "skin", group: "glass", label: `${lbl} – triple glazing`, box: bx(a + F, a1 - F, fo + w.dir * 60, fo + w.dir * 104, z0 + F, zTop - F), area: (u.w - 2 * F) * (u.h - 2 * F) / 1e6, src: "Idealcombi 562436-1", status: "drawn", unit: u });
        a = a1;
      });
      // reveal linings 12.5 ply, full wall depth, round the structural opening
      const r0 = fi, r1 = w.outer + w.dir * WD, sillZ = o.sill || wallZ0, headZ = W.headClear, d = Math.abs(r1 - r0);
      { const e0 = w.outer - w.dir * 111, ext = (box, part) => add({ layer: "skin", group: "revealExtA", label: `${nm} opening ${i + 1} external reveal ${part} (larch return + flashing)`, box, src: "detail ASM (window set 50 in from sheathing)", status: "assumed" });
        ext(bx(o.a0, o.a0 + 22, e0, fo, sillZ, headZ), "jamb"); ext(bx(o.a1 - 22, o.a1, e0, fo, sillZ, headZ), "jamb"); ext(bx(o.a0, o.a1, e0, fo, headZ - 22, headZ), "head");
        if (o.sill) add({ layer: "skin", group: "sillOut", label: `${nm} opening ${i + 1} external sill, black aluminium`, box: bx(o.a0, o.a1, e0 - w.dir * 30, fo, sillZ, sillZ + 20), len: o.w, src: "ASM", status: "assumed" }); }
      const lin = (box, part, ar) => add({ layer: "skin", group: "reveal", label: `${nm} opening ${i + 1} 12.5 ply reveal ${part}`, box, area: ar, src: "Jengo note: openings lined with 12.5 plywood", status: "drawn" });
      lin(bx(o.a0, o.a0 + 12.5, r0, r1, sillZ, headZ), "jamb", d * (headZ - sillZ) / 1e6); lin(bx(o.a1 - 12.5, o.a1, r0, r1, sillZ, headZ), "jamb", d * (headZ - sillZ) / 1e6);
      lin(bx(o.a0, o.a1, r0, r1, headZ - 12.5, headZ), "head", d * o.w / 1e6);
      if (o.sill) lin(bx(o.a0, o.a1, r0, r1, sillZ, sillZ + 12.5), "sill", d * o.w / 1e6);
    });
    // gussets at each grid stud pair, both faces, every 750
    const out = w._outer, inn = w._inner, Gs = W.gusset;
    if (!W.stagger) out.studs.filter(s => s.kind === "stud" || s.kind === "king").forEach(s => {
      const top = (isX ? leafTop(out.c0) : leafTop(s.a)) - 76;
      for (let z = wallZ0 + 300; z < top - 100; z += Gs.vc) add({ layer: "structure", group: "gusset", label: `${nm} gusset ${WD}x150x12 ply`, box: bx(s.a + 19, s.a + 19 + Gs.t, w.outer, w.outer + w.dir * Gs.w, z, z + Gs.h), len: Gs.w, src: Gs.src, status: "drawn-rule" });
    });
    // envelope layers as strips per 600 bay (split at openings)
    const outerFace = w.outer, innerFace = w.outer + w.dir * WD;
    const cuts = new Set([w.from, w.to]); for (let a = w.from; a < w.to; a += 600) cuts.add(a); ops.forEach(o => { if (o.a0 > w.from && o.a0 < w.to) cuts.add(o.a0); if (o.a1 > w.from && o.a1 < w.to) cuts.add(o.a1); });
    const cs = [...cuts].sort((p, q) => p - q), bays = []; for (let i = 1; i < cs.length; i++) if (cs[i] - cs[i - 1] > 1) bays.push([cs[i - 1], cs[i]]); // strips break exactly at opening edges
    bays.forEach(([a, b]) => {
      const m = (a + b) / 2, top = isX ? leafTop(w.outer + w.dir * 45) : Math.min(leafTop(a), leafTop(b)), o = ops.find(o => m > o.a0 && m < o.a1); // gables: flat strips stop at the lower end; the raking bands below close up to the roof
      const spans = o ? [[wallZ0, o.sill ? o.sill : null], [W.headClear, top]].filter(([z0, z1]) => z1 !== null && z1 > z0) : [[wallZ0, top]];
      spans.forEach(([z0, z1]) => {
        const aP = a === w.from && cornerLo !== null ? cornerLo : a, bP = b === w.to && cornerHi !== null ? cornerHi : b, aC = aP === a ? (isX && a === w.from && xCornerLo ? a - 111 : a) : aP - 111, bC = bP === b ? (isX && b === w.to && xCornerHi ? b + 111 : b) : bP + 111; // X walls: cladding runs on past the gable outer face to cover its batten zone
        add({ layer: "skin", group: "wply", label: `${nm} wall 12 plywood sheathing`, box: bx(aP, bP, outerFace, outerFace - w.dir * 12, z0, z1), area: (bP - aP) * (z1 - z0) / 1e6, src: W.layersOut[0].src, status: "stated" });
        add({ layer: "skin", group: "wclad", label: `${nm} wall larch cladding (on 38+38 battens)`, box: bx(aC, bC, outerFace - w.dir * 89, outerFace - w.dir * 111, z0, z1), area: (bC - aC) * (z1 - z0) / 1e6, src: W.layersOut[4].src, status: "stated" });
        const rake = !isX && z1 === top, ta = leafTop(a), tb = leafTop(b), zi = rake ? Math.max(ta, tb) : z1, sl = rake ? { slope: ["y", ta, tb] } : {}; // gables: inner layers meet the vault line exactly (no steps, no gaps)
        add({ layer: "skin", group: "wins", label: `${nm} wall ${INS} ${WD}`, ...sl, box: bx(a, b, outerFace, innerFace, z0, zi), area: (b - a) * ((rake ? (ta + tb) / 2 : z1) - z0) / 1e6, src: "FA DD100 / BA", status: "drawn" });
        add({ layer: "skin", group: "wpro", label: `${nm} wall 12 Propassiv (airtight)`, ...sl, box: bx(a, b, innerFace, innerFace + w.dir * 12, z0, zi), area: (b - a) * ((rake ? (ta + tb) / 2 : z1) - z0) / 1e6, src: W.layersIn[0].src, status: "drawn" });
      });
    });
    // eaves walls: the vault rises across the wall thickness, so lift the Warmcel and Propassiv to the vault line at the inner face
    if (isX) bays.forEach(([a, b]) => { const t0 = leafTop(w.outer + w.dir * 45), t1 = leafTop(innerFace + w.dir * 12) + 2; if (t1 - t0 < 2) return;
      add({ layer: "skin", group: "wins", label: `${nm} wall ${INS} ${WD} (top, to the vault)`, box: bx(a, b, outerFace + w.dir * 45, innerFace, t0, t1), area: 0, src: "FA DD100 / BA", status: "drawn" });
      add({ layer: "skin", group: "wpro", label: `${nm} wall 12 Propassiv (top, to the vault)`, box: bx(a, b, innerFace, innerFace + w.dir * 12, t0, t1), area: (b - a) * (t1 - t0) / 1e6, src: W.layersIn[0].src, status: "drawn" }); });
    // gable tops: sloping bands that follow the roof, so every layer meets the roof with no gap
    // (cladding and ply up under the roof sheet, Warmcel up through the rafter zone, Propassiv up to the vault)
    if (!isX) { const sides = []; if (w.from < RA.ridgeY) sides.push([w.from, Math.min(RA.ridgeY, w.to)]); if (w.to > RA.ridgeY) sides.push([Math.max(RA.ridgeY, w.from), w.to]);
      const lx = off => outerFace + w.dir * off - w.dir * 1;
      sides.forEach(([s0, s1]) => {
        const c0 = s0 === w.from && cornerLo !== null ? cornerLo - 111 : s0, c1 = s1 === w.to && cornerHi !== null ? cornerHi + 111 : s1;
        const p0 = s0 === w.from && cornerLo !== null ? cornerLo : s0, p1 = s1 === w.to && cornerHi !== null ? cornerHi : s1;
        const band = (grp, lab, off, b, from, to, zf, d, srcO) => seg({ layer: "skin", group: grp, label: `${nm} gable ${lab} (raking, up to the roof)`, p0: [lx(off), from, zf(from)], p1: [lx(off), to, zf(to)], b, d, area: Math.abs(to - from) * ((zf(from) + zf(to) - leafTop(from) - leafTop(to)) / 2 + 55) / 1e6, src: srcO.src, status: srcO.status });
        band("wclad", "larch cladding", -100, 22, c0, c1, y => topA(y) + 60, 520, { src: W.layersOut[4].src, status: "stated" });
        band("wply", "12 plywood", -6, 12, p0, p1, y => topA(y) + 40, 520, { src: W.layersOut[0].src, status: "stated" });
        band("wins", `${INS} ${WD}`, WD / 2, WD - 2, s0, s1, y => topA(y), rafD + 150, { src: "FA DD100 / BA", status: "drawn" });
        /* Propassiv: the gable strips now run to the vault line with sloped tops, so no raking band */ }); }
    if (w0.temp) M.slice(m0).forEach(m => { m.temp = true; if (m.group === "wins") m.src = W.Atemp.insSrc; });
  });
  // ---- Phase B roof ----
  const RB = S.roofB, tB = Math.tan(RB.pitch * Math.PI / 180), topB = x => RB.topAtRidge - tB * Math.abs(x - RB.ridgeX);
  RB.rafters.ys.forEach((y, i) => { const r = RB.rafters;
    seg({ phase: "B", layer: "structure", group: "rafterB", label: `B rafter ${i + 1} (W slope) ${r.name}`, p0: [r.x0, y, topB(r.x0)], p1: [RB.ridgeX - 45, y, topB(RB.ridgeX - 45)], b: r.b, d: r.d, src: r.src, status: "drawn" });
    seg({ phase: "B", layer: "structure", group: "rafterB", label: `B rafter ${i + 1} (E slope) ${r.name}`, p0: [RB.ridgeX + 45, y, topB(RB.ridgeX + 45)], p1: [r.x1, y, topB(r.x1)], b: r.b, d: r.d, src: r.src, status: "drawn" }); });
  { const r = RB.ridge; add({ phase: "B", layer: "structure", group: "ridgeB", label: r.name, box: [RB.ridgeX - r.b / 2, r.y0, RB.topAtRidge - r.d, RB.ridgeX + r.b / 2, r.y1, RB.topAtRidge], len: r.y1 - r.y0, src: r.src, status: "drawn" });
    const L = RB.ridgeLintels; L.ys.forEach((y, i) => add({ phase: "B", layer: "structure", group: "ridgeB", label: `${L.name} (ridge support ${i + 1})`, box: [L.x0, y - L.b / 2, PB.ffJoists.topRel - L.d + 2400, L.x1, y + L.b / 2, PB.ffJoists.topRel + 2400], len: L.x1 - L.x0, src: L.src, status: "assumed" }));
    // Jengo B wall plates replaced by the twin-stud head plates (walls section)
  }

  // ---- WALLS: Phase B twin-stud, balloon frame over two storeys ----
  { const WB = W.B, BM = W.Bmeta, cB0 = Math.cos(RB.pitch * Math.PI / 180), rafDB = RB.rafters.d / Math.cos(RB.pitch * Math.PI / 180), z0 = PB.FFLrel, plateZ1 = z0 + 38 * W.plates.bottom;
    // stone runs down to 150 below ground where the ground falls below the platform (Omar 10 Dec: no bare block showing)
    const stoneZ0 = PB.platform.z, stoneZ1 = PB.FFLrel + BM.stoneTopRel, FJ = PB.ffJoists;
    const aRoofTop = y => (y > S.roofFinish.A.y0 && y < S.roofFinish.A.y1) ? topA(y) + 140 : null; // Phase A roof finish against B's east wall
    Object.entries(WB).forEach(([side, w]) => {
      const isX = w.axis === "X", nm = "B " + side;
      const P = (along, across, z) => isX ? [along, across, z] : [across, along, z];
      const bx = (a0, a1, c0, c1, zz0, zz1) => { const p = P(Math.min(a0, a1), Math.min(c0, c1), zz0), q = P(Math.max(a0, a1), Math.max(c0, c1), zz1); return [p[0], p[1], p[2], q[0], q[1], q[2]]; };
      const topAt = (a, c) => topB(isX ? a : c) - rafDB; // gables (S/N) follow the 30° roof, eaves walls (W/E) are level
      const ops = w.openings.map(o => { const h = o.units.length ? Math.max(...o.units.map(u => u.h)) : 0, head = z0 + o.head;
        const cw = o.opening ? o.w : o.units.reduce((s, u) => s + u.w, 0) + 20; // structural opening = units + 10 fixing gap each side; lintel keeps Jengo length
        return { ...o, lw: o.w, w: cw, a0: o.c - cw / 2, a1: o.c + cw / 2, head, lint: 150, sill: o.door ? null : head - h - 20 }; });
      const bottomOf = o => o.sill ? o.sill - 38 : plateZ1;
      // split a vertical run [za, zb] at stud position a around the openings that cover it
      const pieces = (list, za, zb) => { const out = []; let cur = za; list.slice().sort((p, q) => p.head - q.head).forEach(o => { if (bottomOf(o) - cur > 40) out.push([cur, bottomOf(o)]); cur = Math.max(cur, o.head + o.lint); }); if (zb - cur > 40) out.push([cur, zb]); return out; };
      [[0, 90, "outer"], [90 + W.gap, 180 + W.gap, "inner"]].forEach(([o0, o1, leaf]) => {
        const c0 = w.outer + w.dir * o0, c1 = w.outer + w.dir * o1, cm = (c0 + c1) / 2;
        for (let k = 0; k < W.plates.bottom; k++) { add({ phase: "B", layer: "structure", group: "wplate", label: `${nm} wall ${leaf} ${k ? "bottom binder" : "sole plate"} 90x38`, box: bx(w.from, w.to, c0, c1, z0 + 38 * k, z0 + 38 * (k + 1)), len: w.to - w.from, src: BM.frameSrc, status: "drawn-rule" }); C(`${nm} ${leaf} ${k ? "bottom binder" : "sole plate"}`, "90x38 C16", w.to - w.from); }
        for (let k = 0; k < W.plates.top; k++) {
          if (!isX) { const zt = topAt(0, cm) - 38 * k; add({ phase: "B", layer: "structure", group: "wplate", label: `${nm} wall ${leaf} ${k ? "head binder" : "head plate"} 90x38`, box: bx(w.from, w.to, c0, c1, zt - 38, zt), len: w.to - w.from, src: BM.frameSrc, status: "drawn-rule" }); C(`${nm} ${leaf} head plate`, "90x38 C16", w.to - w.from); }
          else [[w.from, RB.ridgeX], [RB.ridgeX, w.to]].forEach(([a, b]) => { const o = seg({ phase: "B", layer: "structure", group: "wplate", label: `${nm} gable ${leaf} raking ${k ? "binder" : "head plate"} 90x38`, p0: P(a, cm, topAt(a, cm) - 38 * k), p1: P(b, cm, topAt(b, cm) - 38 * k), b: 90, d: 38, src: BM.frameSrc, status: "drawn-rule" }); C(`${nm} ${leaf} raking head plate`, "90x38 C16", o.len); });
        }
        const stud = (a, za, zb, kind) => { add({ phase: "B", layer: "structure", group: "wstud", label: `${nm} wall ${leaf} ${kind} 90x38`, box: bx(a - 19, a + 19, c0, c1, za, zb), len: zb - za, src: BM.frameSrc, status: "drawn-rule" }); C(`${nm} ${leaf} ${kind}`, "90x38 C16", zb - za); };
        const grid = [], off = W.stagger && leaf === "inner" ? W.spacing / 2 : 0; if (off) grid.push(w.from + 19); for (let a = w.from + 19 + off; a <= w.to - 19 + 1; a += W.spacing) grid.push(a); if (grid[grid.length - 1] < w.to - 20) grid.push(w.to - 19);
        grid.forEach(a => { const near = ops.filter(o => a > o.a0 - 95 && a < o.a1 + 95);
          if (near.some(o => a <= o.a0 || a >= o.a1)) return; // king/jack takes this position
          const top = topAt(a, cm) - 38 * W.plates.top; pieces(near, plateZ1, top).forEach(([za, zb]) => stud(a, za, zb, near.length ? "cripple" : "stud")); });
        ops.forEach(o => {
          [o.a0 - 57, o.a1 + 57].forEach(a => { const others = ops.filter(p => p !== o && a > p.a0 - 19 && a < p.a1 + 19); pieces(others, plateZ1, topAt(a, cm) - 38 * W.plates.top).forEach(([za, zb]) => stud(a, za, zb, "king")); });
          [o.a0 - 19, o.a1 + 19].forEach(a => { const below = ops.filter(p => p !== o && p.head < o.head && a > p.a0 - 95 && a < p.a1 + 95); const zb0 = below.length ? Math.max(...below.map(p => p.head + p.lint)) : plateZ1; stud(a, zb0, o.head, "jack"); });
          for (let k = 0; k < 2; k++) { const L = Math.max(o.lw, o.w + 152); add({ phase: "B", layer: "structure", group: "wlintel", label: `${nm} ${o.ref} ${leaf} lintel 150x45 C24`, box: bx(o.c - L / 2, o.c + L / 2, c0 + w.dir * 45 * k, c0 + w.dir * 45 * (k + 1), o.head, o.head + o.lint), len: L, src: "JV 1002/1004 lintel positions; 2 x 150x45 per leaf ASM", status: "assumed" }); C(`${nm} lintel ${o.ref}`, "150x45 C24", L); }
          if (o.sill) { add({ phase: "B", layer: "structure", group: "wplate", label: `${nm} ${o.ref} ${leaf} sill trimmer 90x38`, box: bx(o.a0, o.a1, c0, c1, o.sill - 38, o.sill), len: o.w, src: BM.frameSrc, status: "drawn-rule" }); C(`${nm} sill trimmer`, "90x38 C16", o.w); }
        });
        if (leaf === "inner" && isX) { const zl = FJ.topRel - FJ.depth, cc = c1 + w.dir * 47; add({ phase: "B", layer: "structure", group: "ledger", label: `${nm} first-floor ledger 300x47 (joists hung off it)`, box: bx(w.from, w.to, c1, cc, zl, FJ.topRel), len: w.to - w.from, src: "FA DD110 joists on ledger; size ASM", status: "assumed" }); C(`${nm} FF ledger`, "300x47 C24", w.to - w.from); }
      });
      // windows & doors + 12.5 ply reveals
      ops.forEach(o => {
        const tot = o.units.reduce((s, u) => s + u.w, 0); let a = o.c - tot / 2; const fo = w.outer + w.dir * W.frameSet, fi = fo + w.dir * 149, zTop = o.head - 10;
        o.units.forEach(u => { const zb = zTop - u.h, a1 = a + u.w, F = 50, lbl = `${nm} ${o.ref}: pos ${u.pos} ${u.w}x${u.h} ${u.name}`;
          const fr = (aa0, aa1, zz0, zz1, part) => add({ phase: "B", layer: "skin", group: u.kind === "door" ? "door" : "window", label: `${lbl} – ${part}`, box: bx(aa0, aa1, fo, fi, zz0, zz1), src: "Idealcombi 562436-1 pos " + u.pos, status: "drawn", unit: u });
          fr(a, a1, zTop - F, zTop, "head"); fr(a, a1, zb, zb + F, u.kind === "door" ? "threshold" : "sill"); fr(a, a + F, zb + F, zTop - F, "jamb"); fr(a1 - F, a1, zb + F, zTop - F, "jamb");
          if (u.bespoke) add({ phase: "B", layer: "skin", group: "doorLeaf", label: `${lbl} – solid hardwood leaf, matte black`, box: bx(a + F, a1 - F, fo + w.dir * 40, fo + w.dir * 108, zb + F, zTop - F), src: "Omar 27 Dec: bespoke solid timber door (made or bought separately)", status: "assumed", unit: u });
          else add({ phase: "B", layer: "skin", group: "glass", label: `${lbl} – triple glazing`, box: bx(a + F, a1 - F, fo + w.dir * 60, fo + w.dir * 104, zb + F, zTop - F), area: (u.w - 2 * F) * (u.h - 2 * F) / 1e6, src: "Idealcombi 562436-1", status: "drawn", unit: u });
          a = a1; });
        const r0 = fi, r1 = w.outer + w.dir * WD, sz = o.sill || z0, d = Math.abs(r1 - r0);
        if (!o.opening) { const inStone = o.head <= stoneZ1 && o.c > w.stone[0] && o.c < w.stone[1], SO = BM.stoneOff, e0 = w.outer - w.dir * (inStone ? SO[1] : 111), grp = inStone ? "wstone" : "revealExtB", t = inStone ? 100 : 22, eIn = inStone ? w.outer - w.dir * SO[0] : fo;
          const ext = (box, part) => add({ phase: "B", layer: "skin", group: grp, label: `${nm} ${o.ref} external reveal ${part} (${inStone ? "Herefordshire stone return" : "black cladding return + flashing"})`, box, src: "detail ASM", status: "assumed", ...(inStone ? { stoneLeaf: true } : {}) });
          ext(bx(o.a0, o.a0 + t, e0, eIn, sz, o.head), "jamb"); ext(bx(o.a1 - t, o.a1, e0, eIn, sz, o.head), "jamb"); ext(bx(o.a0, o.a1, e0, eIn, o.head - (inStone ? 22 : t), o.head), "head");
          if (inStone) { const e1 = w.outer - w.dir * 111, ext2 = (box, part) => add({ phase: "B", layer: "skin", group: "revealExtB", label: `${nm} ${o.ref} external reveal ${part} (black cladding return + flashing, behind the stone)`, box, src: "detail ASM", status: "assumed" });
            ext2(bx(o.a0, o.a0 + 22, e1, fo, sz, o.head), "jamb"); ext2(bx(o.a1 - 22, o.a1, e1, fo, sz, o.head), "jamb"); ext2(bx(o.a0, o.a1, e1, fo, o.head - 22, o.head), "head"); }
          if (o.sill) add({ phase: "B", layer: "skin", group: "sillOut", label: `${nm} ${o.ref} external sill, black aluminium`, box: bx(o.a0, o.a1, e0 - w.dir * 30, fo, sz, sz + 20), len: o.w, src: "ASM", status: "assumed" }); }
        const lin = (box, part, ar) => add({ phase: "B", layer: "skin", group: "reveal", label: `${nm} ${o.ref} 12.5 ply reveal ${part}`, box, area: ar, src: "Jengo note: openings lined with 12.5 plywood", status: "drawn" });
        lin(bx(o.a0, o.a0 + 12.5, r0, r1, sz, o.head), "jamb", d * (o.head - sz) / 1e6); lin(bx(o.a1 - 12.5, o.a1, r0, r1, sz, o.head), "jamb", d * (o.head - sz) / 1e6);
        lin(bx(o.a0, o.a1, r0, r1, o.head - 12.5, o.head), "head", d * o.w / 1e6); if (o.sill) lin(bx(o.a0, o.a1, r0, r1, sz, sz + 12.5), "sill", d * o.w / 1e6);
      });
      // gussets on outer-leaf studs
      if (!W.stagger) M.filter(m => m.phase === "B" && m.group === "wstud" && m.label.startsWith(`${nm} wall outer`) && !/jack|cripple/.test(m.label)).forEach(m => {
        const a = isX ? (m.box[0] + m.box[3]) / 2 : (m.box[1] + m.box[4]) / 2;
        for (let z = m.box[2] + 300; z < m.box[5] - 100; z += W.gusset.vc) add({ phase: "B", layer: "structure", group: "gusset", label: `${nm} gusset ${WD}x150x12 ply`, box: bx(a + 19, a + 19 + W.gusset.t, w.outer, w.outer + w.dir * W.gusset.w, z, z + W.gusset.h), len: W.gusset.w, src: W.gusset.src, status: "drawn-rule" }); });
      // envelope strips per 600 bay
      const outerFace = w.outer, innerFace = w.outer + w.dir * WD;
      const holes = m => ops.filter(o => m > o.a0 && m < o.a1).map(o => [o.sill || z0, o.head]);
      const minus = (za, zb, hs) => { let out = [[za, zb]]; hs.forEach(([h0, h1]) => { out = out.flatMap(([p, q]) => (h1 <= p || h0 >= q) ? [[p, q]] : [[p, h0], [h1, q]].filter(([s, t]) => t - s > 20)); }); return out; };
      const strip = (from, to, f) => { const pts = new Set([from, to]); for (let a = from + 600; a < to; a += 600) pts.add(a); ops.forEach(o => [o.a0, o.a1].forEach(p => { if (p > from && p < to) pts.add(p); }));
        const s = [...pts].sort((p, q) => p - q); for (let i = 0; i < s.length - 1; i++) if (s[i + 1] - s[i] > 1) f(s[i], s[i + 1], (s[i] + s[i + 1]) / 2); }; // bays break at opening edges so nothing shows round the frames
      const A = (a, b, za, zb) => (b - a) * (zb - za) / 1e6;
      // outer layers run up to the roof: gables (S/N) follow the 30° line in 50 mm steps, eaves walls stop under the rafters
      const rise = (S.roofFinish.osb.t + S.roofFinish.counter.d + S.roofFinish.batten.d) / cB0; // cladding tucks under the verge trim, ply to rafter top
      const outerTop = (m, layerTop) => isX ? topB(m) + layerTop : topB(outerFace - w.dir * (layerTop > 0 ? 111 : 0)) + layerTop; // eaves: cladding runs up under the sheets, no fascia
      const fine = (a, b, f) => { if (side === "E") { for (let s = a; s < b - 1; s += 100) { const t = Math.min(s + 100, b); f(s, t, (s + t) / 2, null); } return; } if (!isX) return f(a, b, (a + b) / 2, null); const lo = Math.min(topB(a), topB(b)) - rafDB; f(a, b, (a + b) / 2, lo); for (let s = a; s < b - 1; s += 50) { const t = Math.min(s + 50, b); f(s, t, (s + t) / 2, lo, true); } };
      strip(w.env[0], w.env[1], (A0, B0) => fine(A0, B0, (a, b, m, lo, upper) => { const hs = holes(m);
        const plyTop = outerTop(m, 0), cladTop = outerTop(m, rise), base = upper ? lo : z0;
        const pTop = upper ? plyTop : (lo !== null ? lo : plyTop), cTop = upper ? cladTop : (lo !== null ? lo : cladTop);
        if (pTop > base) minus(base, pTop, hs).forEach(([za, zb]) => add({ phase: "B", layer: "skin", group: "wply", label: `${nm} wall 12 plywood sheathing`, box: bx(a, b, outerFace, outerFace - w.dir * 12, za, zb), area: A(a, b, za, zb), src: W.layersOut[0].src, status: "stated" }));
        const ar = (isX ? null : aRoofTop(m)), cl0 = Math.max(upper ? lo : (m > w.stone[0] && m < w.stone[1] ? stoneZ1 : z0), side === "E" && ar ? ar : -1e9);
        if (cTop > cl0) minus(cl0, cTop, hs).forEach(([za, zb]) => add({ phase: "B", layer: "skin", group: "wcladBk", label: `${nm} wall black cladding (on 38+38 battens)`, box: bx(a, b, outerFace - w.dir * 89, outerFace - w.dir * 111, za, zb), area: A(a, b, za, zb), src: BM.cladSrc, status: "stated" })); }));
      // Omar 27 Dec (as planned): the black cladding runs down to a block plinth ~150 above ground; the stone is a separate wall outside it, capped with a metal flashing
      strip(Math.max(w.stone[0], w.env[0]), Math.min(w.stone[1], w.env[1]), (a, b, m) => { const gq = [a, m, b].map(t => PGL(...P(t, outerFace - w.dir * 162, 0))), pTop = Math.max(...gq) + 150, sBot = Math.min(stoneZ0, Math.min(...gq) - 150);
        minus(pTop, stoneZ1, holes(m)).forEach(([za, zb]) => add({ phase: "B", layer: "skin", group: "wcladBk", label: `${nm} wall black cladding (on 38+38 battens), down to the plinth behind the stone`, box: bx(a, b, outerFace - w.dir * 89, outerFace - w.dir * 111, za, zb), area: A(a, b, za, zb), src: BM.cladSrc, status: "stated" }));
        add({ phase: "B", layer: "skin", group: "bplinth", label: `${nm} plinth: dense block to 150 above ground, under the cladding`, box: bx(a, b, outerFace - w.dir * 12, outerFace - w.dir * 111, sBot, pTop), area: A(a, b, sBot, pTop), src: "Omar 27 Dec; ASM", status: "assumed" });
        if (!holes(m).some(([h0, h1]) => h1 > stoneZ1 - 30 && h0 < stoneZ1)) add({ phase: "B", layer: "skin", group: "flashing", label: `${nm} stone wall top: metal flashing from the cladding over the stone, drip on the outside`, box: bx(a, b, outerFace - w.dir * 100, outerFace - w.dir * (BM.stoneOff[1] + 25), stoneZ1, stoneZ1 + 25), len: b - a, src: "Omar 27 Dec", status: "stated", stoneLeaf: true }); });
      strip(w.stone[0], w.stone[1], (a, b, m) => minus(Math.min(stoneZ0, (([gx, gy]) => Math.min(PGL(gx, gy), PGL(...P(a, outerFace - w.dir * 162, 0)), PGL(...P(b, outerFace - w.dir * 162, 0))))(P((a + b) / 2, outerFace - w.dir * 162, 0)) - 150), stoneZ1, holes(m)).forEach(([za, zb]) => add({ phase: "B", layer: "skin", group: "wstone", label: `${nm} Herefordshire stone wall 200, outside the cladding (50 gap, tied back)`, box: bx(a, b, outerFace - w.dir * BM.stoneOff[0], outerFace - w.dir * BM.stoneOff[1], za, zb), area: A(a, b, za, zb), src: BM.stoneSrc, status: "assumed", stoneLeaf: true })));
      strip(w.from, w.to, (a, b, m) => { const cm = (outerFace + innerFace) / 2, ta = topAt(a, cm), tb = topAt(b, cm), top = Math.max(ta, tb);
        minus(z0, top, holes(m)).forEach(([za, zb]) => { const rake = zb === top && Math.abs(ta - tb) > 1, sl = rake ? { slope: [isX ? "x" : "y", ta, tb] } : {}, ar = rake ? (b - a) * ((ta + tb) / 2 - za) / 1e6 : A(a, b, za, zb); // sloped tops: no steps under the roof
          add({ phase: "B", layer: "skin", group: "wins", label: `${nm} wall Warmcel ${WD}`, ...sl, box: bx(a, b, outerFace, innerFace, za, zb), area: ar, src: "FA DD101 / Omar wall depth", status: "drawn" });
          add({ phase: "B", layer: "skin", group: "wpro", label: `${nm} wall 12 Propassiv (airtight)`, ...sl, box: bx(a, b, innerFace, innerFace + w.dir * 12, za, zb), area: ar, src: W.layersIn[0].src, status: "drawn" }); }); });
    });
  }

  // ---- INTERIOR: partitions, stair, first-floor deck (Folia GA100/GA101) ----
  { const IN = S.interior, cA = Math.cos(RA.pitch * Math.PI / 180), cB = Math.cos(RB.pitch * Math.PI / 180), FJ = PB.ffJoists, ffl = FJ.topRel + IN.ffDeck.t;
    const zr = { A: [0, (x, y) => topA(y) - IN.ceilingZoneA / cA], BG: [PB.FFLrel, () => FJ.topRel - FJ.depth], BF: [ffl, (x) => topB(x) - IN.ceilingZoneB / cB] };
    const TT = RA.intTruss, tieBot = TT.tie.topZ - TT.tie.d, tieTop = TT.tie.topZ; // Omar 6 Dec: ties stay visible full span: walls under a truss stop below the tie and restart above it
    const trussIn = (lv, x0, x1, alongX) => lv === "A" && !alongX && TT.at.some(t => t.x > x0 && t.x < x1);
    IN.walls.forEach(w => { const [x0, y0, x1, y1] = w.box, alongX = (x1 - x0) > (y1 - y0), [zb, top] = zr[w.lv], ph = w.lv === "A" ? "A" : "B", L = alongX ? x1 - x0 : y1 - y0;
      const grp = w.kind === "screen" ? "partScreen" : w.kind === "structural" ? "partStruct" : "partition", lbl = `${w.lv === "A" ? "A" : w.lv === "BG" ? "B ground" : "B first"} floor – ${w.name}`;
      const n = Math.max(1, Math.ceil(L / 150));
      for (let k = 0; k < n; k++) { const a = (alongX ? x0 : y0) + L * k / n, b = (alongX ? x0 : y0) + L * (k + 1) / n, xm = alongX ? (a + b) / 2 : (x0 + x1) / 2, ym = alongX ? (y0 + y1) / 2 : (a + b) / 2;
        const endTop = s => alongX ? Math.min(top(s, y0), top(s, y1)) : Math.min(top(x0, s), top(x1, s)), za = endTop(a), zbt = endTop(b), ztop = Math.max(za, zbt); // sloped top, smooth under the vault
        if (trussIn(w.lv, x0, x1, alongX)) { add({ phase: ph, layer: "space", group: grp, interior: true, label: lbl + " (below the truss tie)", box: [x0, a, zb, x1, b, tieBot], len: b - a, area: (b - a) * (tieBot - zb) / 1e6, src: IN.src, status: "drawn" });
          if (Math.min(za, zbt) > tieTop + 20) add({ phase: ph, layer: "space", group: grp, interior: true, label: lbl + " (above the truss tie)", slope: ["y", za, zbt], box: [x0, a, tieTop, x1, b, ztop], len: b - a, area: (b - a) * ((za + zbt) / 2 - tieTop) / 1e6, src: IN.src, status: "drawn" }); continue; }
        add({ phase: ph, layer: "space", group: grp, interior: true, label: lbl, slope: [alongX ? "x" : "y", za, zbt], box: alongX ? [a, y0, zb, b, y1, ztop] : [x0, a, zb, x1, b, ztop], len: b - a, area: (b - a) * ((za + zbt) / 2 - zb) / 1e6, src: w.kind === "structural" ? IN.src + "; ridge-support wall on JV 1004 lintel line" : IN.src, status: "drawn" }); } });
    // door heads: partitions are traced with full-height gaps at doorways; fill above 2.1 m (door head) so ducts and cables crossing a doorway are inside a wall
    { const W = IN.walls, done = new Set(); W.forEach(a => { const [ax0, ay0, ax1, ay1] = a.box, aX = ax1 - ax0 > ay1 - ay0;
        [-1, 1].forEach(dir => { const end = aX ? (dir < 0 ? ax0 : ax1) : (dir < 0 ? ay0 : ay1); let best = null;
          W.forEach(b => { if (b === a || b.lv !== a.lv) return; const [bx0, by0, bx1, by1] = b.box;
            const crosses = aX ? by1 > ay0 + 10 && by0 < ay1 - 10 : bx1 > ax0 + 10 && bx0 < ax1 - 10; if (!crosses) return;
            const face = aX ? (dir < 0 ? bx1 : bx0) : (dir < 0 ? by1 : by0), gap = dir < 0 ? end - face : face - end;
            if (gap >= 600 && gap <= 1300 && (!best || gap < best.gap)) best = { gap, face }; });
          if (!best) return; const g0 = Math.min(end, best.face), g1 = Math.max(end, best.face), key = `${a.lv}|${aX}|${Math.round(g0)}|${Math.round(g1)}|${Math.round(aX ? ay0 : ax0)}`; if (done.has(key)) return; done.add(key);
          const [zb, top] = zr[a.lv], cx = aX ? (g0 + g1) / 2 : (ax0 + ax1) / 2, cy = aX ? (ay0 + ay1) / 2 : (g0 + g1) / 2, zt = Math.min(top(aX ? g0 : cx, aX ? cy : g0), top(aX ? g1 : cx, aX ? cy : g1)), z0 = zb + 2100;
          if (zt - z0 < 50) return;
          add({ phase: a.lv === "A" ? "A" : "B", layer: "space", group: "partition", interior: true, label: `Door head next to ${a.name}`, box: aX ? [g0, ay0, z0, g1, ay1, zt] : [ax0, g0, z0, ax1, g1, zt], len: g1 - g0, area: (g1 - g0) * (zt - z0) / 1e6, src: IN.src + "; door head at 2.1 m ASM", status: "assumed" }); }); }); }
    // furniture & fittings (Folia plans, indicative) on the Stuff layer
    // ---- MVHR, indicative (own toggle): flat ceilings, bulkhead, manifold, radial ducts, valves, intake/exhaust ----
    if (IN.mvhr) { const V = IN.mvhr, t = V.tube / 2, mf = V.manifold, mz = mf.z + mf.h / 2;
      const ad = (grp, label, box, ph = "A", extra = {}) => add({ phase: ph, layer: "services", group: grp, label, box, src: V.src, status: "assumed", ...extra });
      const run = (grp, label, pts, ph, r = t) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]];
        ad(grp, label, [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r], ph); } };
      const ffB = FJ.topRel + IN.ffDeck.t;
      V.flatCeilings.forEach(c => { const [x0, y0, x1, y1] = c.rect, z = (c.lv === "A" ? 0 : ffB) + c.z;
        ad("mvhrceil", `Flat ceiling for MVHR ducts: ${c.name} (FFL+${c.z})`, [x0, y0, z, x1, y1, z + 15], c.lv === "A" ? "A" : "B", { area: (x1 - x0) * (y1 - y0) / 1e6 }); });
      V.bulkheads.forEach(b => { const [x0, y0, x1, y1] = b.rect, fy = b.faceSide === "N" ? y1 : y0; ad("mvhrceil", `MVHR ${b.name}`, [x0, y0, b.z0, x1, y1, b.z0 + 15], "A", { area: (x1 - x0) * (y1 - y0) / 1e6 }); ad("mvhrceil", `MVHR ${b.name} (face)`, [x0, fy - 15, b.z0, x1, fy, b.z1], "A"); });
      ad("mvhrman", "MVHR radial manifold (supply + extract) in plant-room void", [mf.x - mf.w / 2, mf.y - mf.d / 2, mf.z, mf.x + mf.w / 2, mf.y + mf.d / 2, mf.z + mf.h]);
      V.unitPorts.forEach(([x, y], k) => run("mvhrtrunk", `MVHR trunk ${k ? "extract" : "supply"} 160, unit to manifold`, [[x, y, V.unitTop], [x, y, mz], [mf.x, y, mz], [mf.x, mf.y, mz]], "A", V.trunk / 2));
      V.roofPorts.forEach(([x, y], k) => { const top = topA(y) + 85 + V.terminalUp;
        run("mvhrtrunk", `MVHR ${k ? "exhaust" : "intake"} 160 insulated, to roof terminal`, [[x, y, V.unitTop], [x, y, top]], "A", V.trunk / 2 + 20);
        ad("mvhrterm", `MVHR insulated roof terminal (${k ? "exhaust" : "intake"})`, [x - 110, y - 110, top, x + 110, y + 110, top + 120]); });
      V.valves.forEach(v => { const ph = /^A /.test(v.room) ? "A" : "B", grp = v.type === "supply" ? "mvhrsup" : "mvhrext";
        const zOf = k => V.runZ[k], pts = [[mf.x, mf.y, mz]], p0 = v.path[0];
        pts.push([mf.x, mf.y, zOf(p0[2])]); v.path.forEach(([x, y, k]) => { const last = pts[pts.length - 1]; if (last[2] !== zOf(k)) pts.push([last[0], last[1], zOf(k)]); const l2 = pts[pts.length - 1]; if (l2[0] !== x && l2[1] !== y) pts.push([x, l2[1], zOf(k)]); pts.push([x, y, zOf(k)]); });
        const [ax, ay, az] = v.at, last = pts[pts.length - 1];
        if (v.riser) { pts.push([ax, ay, az]); ad("mvhrceil", `Boxed riser for ${v.room} extract`, [ax - 120, ay - 120, ffB, ax + 120, ay + 120, az + 100], ph); }
        else pts.push([last[0], last[1], az]);
        run(grp, `MVHR ${v.type} duct ø${V.tube} to ${v.room}`, pts, ph);
        const F = v.face, vb = v.mount === "ceiling" ? [ax - 100, ay - 100, az - 30, ax + 100, ay + 100, az] : v.mount === "floor" ? [ax - 150, ay - 50, az, ax + 150, ay + 50, az + 8]
          : F === "E" ? [ax, ay - 90, az - 90, ax + 35, ay + 90, az + 90] : F === "W" ? [ax - 35, ay - 90, az - 90, ax, ay + 90, az + 90] : F === "S" ? [ax - 90, ay - 35, az - 90, ax + 90, ay, az + 90] : F === "N" ? [ax - 90, ay, az - 90, ax + 90, ay + 35, az + 90] : [ax - 90, ay - 90, az - 90, ax + 90, ay + 90, az + 90];
        ad(grp === "mvhrsup" ? "mvhrvsup" : "mvhrvext", `MVHR ${v.type} valve (${v.mount}) – ${v.room}`, vb, ph); });
    }
    // ---- Plumbing (provisional) and Phase B UFH: own toggles ----
    if (IN.plumbing) { const P = IN.plumbing, BFF = PB.FFLrel;
      const ap = (grp, label, box, ph, extra = {}) => add({ phase: ph, layer: "services", group: grp, label, box, src: P.src, status: "assumed", ...extra });
      const pipe = (grp, label, pts, ph, r) => { let L = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]];
        L += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
        ap(grp, label, [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r], ph, { len: Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) }); } return L; };
      const C = P.cylinder; add({ phase: "A", layer: "stuff", group: "plbcyl", round: true, interior: true, label: C.name + " (plant room)", box: [C.x - C.d / 2, C.y - C.d / 2, 0, C.x + C.d / 2, C.y + C.d / 2, C.h], src: P.src, status: "assumed" }); // on the Stuff layer so it shows with the fittings, whatever the pipe tick
      const H = P.heatStub; pipe("plbprim", "Primary flow/return to cylinder coil, capped for future heat source", [[H.x - 60, H.y, H.z], [H.x - 60, H.y + 40, H.z]], "A", 12);
      ap("plbcap", "Capped primary connection – heat source TBC", [H.x - 120, H.y - 80, H.z - 60, H.x + 120, H.y, H.z + 60], "A");
      // fixtures from the furniture list
      const fx = IN.stuff.filter(s => P.conn[s.kind] !== undefined);
      const out = [...fx.map(s => ({ name: s.name, lv: s.lv, kind: s.kind, x: (s.box[0] + s.box[2]) / 2, y: (s.box[1] + s.box[3]) / 2 })), { name: P.outsideTap.name, lv: "A", kind: "tap", x: P.outsideTap.x, y: P.outsideTap.y, zc: P.outsideTap.z }];
      out.forEach((f, k) => { const ph = f.lv === "A" ? "A" : "B", hotToo = f.kind !== "wc" && f.kind !== "tap";
        [["plbcold", "cold", -25], ["plbhot", "hot", 25]].forEach(([grp, w, off]) => { if (w === "hot" && !hotToo) return;
          const sx = C.x + off, sy = C.y + C.d / 2 + 20 + (w === "hot" ? 0 : 40);
          let pts;
          if (ph === "A") { const zc = f.zc ?? P.conn[f.kind], R = P.aRoutes[f.name] || [[f.x, f.y]], z = P.zRun + (w === "hot" ? 40 : 0);
            pts = [[C.x + off, C.y, z]]; R.forEach(([x, y]) => { const l = pts[pts.length - 1]; if (l[0] !== x + off && l[1] !== y + off) pts.push([x + off, l[1], z]); pts.push([x + off, y + off, z]); });
            const l = pts[pts.length - 1]; pts.push([l[0], l[1], zc]); }
          else { const [rx, ry] = P.riserAtoB, zc = BFF + 0, ffl = FJ.topRel + IN.ffDeck.t, zt = ffl + P.conn[f.kind];
            pts = [[sx, sy, 300], [rx + off, sy, 300], [rx + off, ry + off, 300], [rx + off, ry + off, P.zB + off / 5], [f.x + off, ry + off, P.zB + off / 5], [f.x + off, f.y, P.zB + off / 5], [f.x + off, f.y, zt]]; }
          const L = pipe(grp, `${w === "hot" ? "Hot" : "Cold"} water to ${f.name}`, pts, ph, w === "hot" ? 12 : 11);
          T_plb.push({ ph, w, L }); }); });
      // UFH (Phase B ground floor, in the screed)
      const U = P.ufh, zU = BFF - U.zInScreedBelowFFL, M = U.manifold, r = U.pipe / 2;
      ap("ufhman", M.name, [M.x - 60, M.y0, BFF + M.z0, M.x + 60, M.y1, BFF + M.z1], "B");
      const [px, py] = U.primaryDrop; pipe("ufhprim", "UFH primary flow/return from plant room (heat source TBC)", [[C.x, C.y - 200, 300], [C.x, P.riserAtoB[1] - 100, 300], [P.riserAtoB[0] - 80, P.riserAtoB[1] - 100, 300], [P.riserAtoB[0] - 80, P.riserAtoB[1] - 100, P.zB - 40], [P.riserAtoB[0] - 80, py, P.zB - 40], [px, py, P.zB - 40], [px, py, BFF + M.z1], [M.x, py, BFF + M.z1], [M.x, (M.y0 + M.y1) / 2, BFF + M.z1]], "B", 14);
      let port = 0;
      U.zones.forEach(Z => { const [x0, y0, x1, y1] = Z.rect, e = U.edge, w = x1 - x0 - 2 * e, h = y1 - y0 - 2 * e, runsN = Math.floor(h / U.spacing) + 1;
        const total = runsN * w + h, loops = Math.ceil(total / U.maxLoop), per = Math.ceil(runsN / loops);
        for (let l = 0; l < loops; l++) { const pts = []; let first = l * per, last = Math.min(runsN - 1, (l + 1) * per - 1);
          for (let i = first; i <= last; i++) { const y = y0 + e + i * U.spacing, even = (i - first) % 2 === 0; pts.push([even ? x0 + e : x1 - e, y, zU], [even ? x1 - e : x0 + e, y, zU]); }
          const Lr = pipe("ufhpipe", `UFH loop ${Z.name} ${l + 1}/${loops}, 16 mm @${U.spacing}`, pts, "B", r);
          // tails back to the manifold
          const st = pts[0], en = pts[pts.length - 1], py0 = M.y0 + 40 + port * 90, tz = BFF + M.z0;
          const tail = p => [[M.x, py0, tz], [M.x, py0, zU], [M.x + 200, py0, zU], [M.x + 200, p[1], zU], [p[0], p[1], zU]];
          const Lt = pipe("ufhtail", `UFH flow/return tails ${Z.name} ${l + 1}`, tail(st), "B", r) + pipe("ufhtail", `UFH flow/return tails ${Z.name} ${l + 1}`, tail(en).map(p => [p[0], p[1] + (p[2] === zU && p[0] === M.x + 200 ? 0 : 0), p[2]]), "B", r);
          T_ufh.push({ zone: Z.name, L: Lr + Lt, area: (x1 - x0) * (y1 - y0) / 1e6 / loops }); port++; } });
    }
    // ---- Electrics (provisional): consumer unit, sockets, lights, spurs, alarms, circuit runs; own toggle ----
    if (IN.electrics) { const E = IN.electrics, ffB = FJ.topRel + IN.ffDeck.t;
      const ae = (grp, label, box, ph, extra = {}) => add({ phase: ph, layer: "services", group: grp, label, box, src: E.src, status: "assumed", ...extra });
      const phOf = lv => lv === "A" ? "A" : "B", floorZ = lv => lv === "A" ? 0 : lv === "BG" ? PB.FFLrel : ffB;
      const flatA = (x, y) => (IN.mvhr ? IN.mvhr.flatCeilings : []).some(c => c.lv === "A" && x > c.rect[0] && x < c.rect[2] && y > c.rect[1] && y < c.rect[3]);
      const ceil = globalThis.__elCeil = (lv, x, y) => lv === "A" ? (flatA(x, y) ? 2350 : zr.A[1](x, y)) : lv === "BG" ? 2976 : zr.BF[1](x, y);
      const cu = E.cu; ae("elcu", cu.name, [cu.x - 60, cu.y - 230, cu.z0, cu.x + 40, cu.y + 230, cu.z1], "A");
      const mt = E.meter, mo = mt.side === "N" ? 1 : -1; ae("elcu", mt.name, [mt.x - 250, Math.min(mt.y - mo * 140, mt.y + mo * 20), mt.z0, mt.x + 250, Math.max(mt.y - mo * 140, mt.y + mo * 20), mt.z1], "A"); // meter box on the outer face (cladding line), opening outward
      const pts = {}; Object.keys(E.circuits).forEach(k => pts[k] = []);
      const T_el = { A: { dbl: 0, wt: 0, lt: 0, spur: 0, alarm: 0, rooms: 0 }, B: { dbl: 0, wt: 0, lt: 0, spur: 0, alarm: 0, rooms: 0 } };
      // tails meter → CU (in the floor service zone)
      const cab = (grp, label, P, ph, r = 9) => { let L = 0; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]]; const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); L += d;
        ae(grp, label, [Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.min(a[2], b[2]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, Math.max(a[2], b[2]) + r], ph, { len: d }); } return L; };
      cab("eltails", "Meter tails 25 mm² + earth, meter to consumer unit", [[mt.x, mt.y, (mt.z0 + mt.z1) / 2], [mt.x, mt.yIn, (mt.z0 + mt.z1) / 2], [mt.x, mt.yIn, -40], [cu.x + 20, mt.yIn, -40], [cu.x + 20, cu.y, -40], [cu.x + 20, cu.y, cu.z0]], "A", 14);
      // windows, glazed doors and doors: no sockets on or under them (Omar 1 Dec)
      const obst = M.filter(m => /^(glass|window|door)$/.test(m.group) && m.box).map(m => m.box);
      const blocked = (x, y, f, hw) => obst.some(b => f === "S" || f === "N" ? (x + hw + 250 > b[0] && x - hw - 250 < b[3] && y > b[1] - 500 && y < b[4] + 500)   : (y + hw + 250 > b[1] && y - hw - 250 < b[4] && x > b[0] - 500 && x < b[3] + 500));
      // a socket must sit on a real wall: an internal partition (GA100/101) or the inside face of an external wall
      const part = IN.walls.map(w => ({ b: w.box, lv: w.lv })), ext = { A: [62, 270, 13227, 8916], BG: [-6954, -4800, -350, 6456], BF: [-6954, -4800, -350, 6456] };
      const onWall = (x, y, lv) => { const e = ext[lv]; if (Math.abs(x - e[0]) < 120 || Math.abs(x - e[2]) < 120 || Math.abs(y - e[1]) < 120 || Math.abs(y - e[3]) < 120) return true;
        return part.some(p => { if (p.lv !== lv) return false; const [a, b, c, d] = p.b, alongY = d - b > c - a;
          return alongY ? y > b + 90 && y < d - 90 && x > a - 120 && x < c + 120 : x > a + 90 && x < c - 90 && y > b - 120 && y < d + 120; }); };
      E.rooms.forEach(R => { const [x0, y0, x1, y1] = R.rect, ph = phOf(R.lv), fz = floorZ(R.lv), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; T_el[ph].rooms++;
        // double sockets spread round the perimeter (low), worktop sockets along the north wall
        const per = 2 * (x1 - x0 + y1 - y0), along = d => { d = ((d % per) + per) % per; const w = x1 - x0, h = y1 - y0;
          return d < w ? [x0 + d, y0 + 15, "S"] : d < w + h ? [x1 - 15, y0 + d - w, "E"] : d < 2 * w + h ? [x1 - (d - w - h), y1 - 15, "N"] : [x0 + 15, y1 - (d - 2 * w - h), "W"]; };
        const placed = [], free = d0 => { for (let k = 0; k < 200; k++) { const d = d0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 100, [x, y, f] = along(d);
            if (!(R.open || []).includes(f) && onWall(x, y, R.lv) && !blocked(x, y, f, 75) && !placed.some(p => Math.abs(p[0] - x) + Math.abs(p[1] - y) < 400)) return [x, y, f]; } return along(d0); };
        for (let i = 0; i < R.sk; i++) { const [x, y, f] = free(per * (i + 0.5) / R.sk + 400), z = fz + E.sockZ, hz = f === "S" || f === "N"; placed.push([x, y]);
          ae("elsock", `Double socket – ${R.n}`, hz ? [x - 75, y - 20, z - 45, x + 75, y + 20, z + 45] : [x - 20, y - 75, z - 45, x + 20, y + 75, z + 45], ph); pts[R.c[0]].push({ x, y, z, lv: R.lv }); T_el[ph].dbl++; }
        const wtFree = []; for (let x = x0 + 200; x <= x1 - 200; x += 50) if (!blocked(x, y1 - 15, "N", 75)) wtFree.push(x);
        for (let i = 0; i < (R.wt || 0); i++) { const want = x0 + (x1 - x0) * (i + 0.5) / R.wt, x = wtFree.length ? wtFree.reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) && !placed.some(p => Math.abs(p[0] - b) < 400 && Math.abs(p[1] - y1) < 400) ? b : a, wtFree[0]) : want, y = y1 - 15, z = fz + E.worktopZ; placed.push([x, y]);
          ae("elsock", `Double socket over worktop – ${R.n}`, [x - 75, y - 20, z - 45, x + 75, y + 20, z + 45], ph); pts[R.c[0]].push({ x, y, z, lv: R.lv }); T_el[ph].wt++; }
        // ceiling lights on a simple grid
        const n = R.lt, cols = Math.max(1, Math.round(Math.sqrt(n * (x1 - x0) / (y1 - y0)))), rows = Math.ceil(n / cols);
        for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols), x = x0 + (x1 - x0) * (c + 0.5) / cols, y = y0 + (y1 - y0) * (r + 0.5) / rows, z = ceil(R.lv, x, y);
          ae("ellight", `Ceiling light – ${R.n}`, [x - 70, y - 70, z - 40, x + 70, y + 70, z], ph); pts[R.c[1]].push({ x, y, z: z - 20, lv: R.lv, ceil: true }); T_el[ph].lt++; }
        // light switch by the room's door side (indicative: middle of the longest internal wall)
      });
      E.spurs.forEach(s => { const [x, y] = s.at, z = floorZ(s.lv) + s.z; ae("elspur", s.n, [x - 45, y - 45, z - 45, x + 45, y + 45, z + 45], phOf(s.lv)); pts[s.c].push({ x, y, z, lv: s.lv }); T_el[phOf(s.lv)].spur++; });
      (E.alarms || []).forEach(a => { const [x, y] = a.at, z = ceil(a.lv, x, y); ae("elalarm", a.n + " (mains, interlinked)", [x - 60, y - 60, z - 45, x + 60, y + 60, z], phOf(a.lv)); pts[a.lv === "A" ? "A spurs (MVHR, cylinder, alarms)" : a.lv === "BG" ? "B ground lights" : "B first lights"].push({ x, y, z: z - 20, lv: a.lv, ceil: true }); T_el[phOf(a.lv)].alarm++; });
      // circuits: nearest-neighbour chain from the CU, low runs for power (behind skirtings), ceiling runs for lights; B circuits cross the party wall in the FF joist zone
      const T_cab = {}, floorRun = lv => lv === "A" ? -40 : lv === "BG" ? PB.FFLrel - 40 : FJ.topRel - 120;
      Object.entries(E.circuits).forEach(([name, kind]) => { const list = pts[name].slice(); if (!list.length) return;
        const toB = list.some(p => p.lv !== "A"), path = [[cu.x + 20, cu.y, cu.z1]], grp = kind === "light" ? "ellcab" : kind === "cooker" ? "elccab" : kind === "radial" ? "elrcab" : "elscab";
        let cur = { x: cu.x + 20, y: cu.y, z: cu.z1, lv: "A", ceil: false };
        if (toB) { path.push([cur.x, cur.y, E.crossZ], [cur.x, E.crossY, E.crossZ], [-300, E.crossY, E.crossZ]); cur = { x: -300, y: E.crossY, z: E.crossZ, lv: "X", ceil: false }; }
        while (list.length) { let bi = 0, bd = 1e12; list.forEach((p, i) => { const d = Math.abs(p.x - cur.x) + Math.abs(p.y - cur.y) + Math.abs(p.z - cur.z) / 3; if (d < bd) { bd = d; bi = i; } });
          const p = list.splice(bi, 1)[0], l = path[path.length - 1];
          // cables stay in the fabric: along the ceiling surface (stepping with the vault), under the floor, or up/down inside the wall at a wall-mounted item
          const along = (x0, y0, x1, y1, lv) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 100)); for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, z = ceil(lv, x, y) - 30, q = path[path.length - 1];
            if (z > q[2] + 1) path.push([q[0], q[1], z], [x, y, z]); else if (z < q[2] - 1) path.push([x, y, q[2]], [x, y, z]); else path.push([x, y, z]); } }; // vertical steps always on the lower-ceiling side, so they sit in the void or tight to the vault
          if (p.ceil) { const lv = p.lv, z0 = ceil(lv, l[0], l[1]) - 30;
            path.push([l[0], l[1], z0]); // up inside the wall (or already at the ceiling)
            along(l[0], l[1], p.x, l[1], lv); along(p.x, l[1], p.x, p.y, lv); path.push([p.x, p.y, p.z]); }
          else if (cur.ceil) { const lv = cur.lv === "X" ? p.lv : cur.lv; // from a ceiling item to a wall item: along the ceiling, then down inside the wall
            along(l[0], l[1], p.x, l[1], lv); along(p.x, l[1], p.x, p.y, lv); path.push([p.x, p.y, p.z]); }
          else { const runZ = floorRun(p.lv); path.push([l[0], l[1], runZ], [p.x, l[1], runZ], [p.x, p.y, runZ], [p.x, p.y, p.z]); }
          cur = p; }
        if (kind === "ring") { const l = path[path.length - 1]; path.push([l[0], l[1], floorRun(cur.lv)]); }
        T_cab[name] = { kind, ph: toB ? "B" : "A", L: cab(grp, `Circuit: ${name} (${kind})`, path, toB ? "B" : "A", kind === "cooker" ? 12 : 8) * (kind === "ring" ? 1.6 : 1.15) }; });
      O_el = { T_el, T_cab };
    }
    IN.stuff.forEach(s => { const [x0, y0, x1, y1] = s.box, z0 = zr[s.lv][0], ph = s.lv === "A" ? "A" : "B";
      const put = (grp, b, part) => add({ phase: ph, layer: "stuff", group: grp, label: s.name + (part ? " – " + part : ""), box: b, src: IN.stuffSrc, status: "drawn" });
      const side = (d, t) => d === "N" ? [x0, y1 - t, x1, y1] : d === "S" ? [x0, y0, x1, y0 + t] : d === "E" ? [x1 - t, y0, x1, y1] : [x0, y0, x0 + t, y1];
      const lift = (b, za, zb) => [b[0], b[1], z0 + za, b[2], b[3], z0 + zb];
      switch (s.kind) {
        case "unit": put("kitchen", [x0, y0, z0, x1, y1, z0 + 870]); put("worktop", [x0 - 10, y0 - 10, z0 + 870, x1 + 10, y1 + 10, z0 + 910], "worktop"); break;
        case "sink": put("appliance", [x0, y0, z0 + 905, x1, y1, z0 + 912]); break;
        case "hob": put("appliance", [x0, y0, z0 + 910, x1, y1, z0 + 916]); break;
        case "stool": put("chair", [x0, y0, z0, x1, y1, z0 + 650]); break;
        case "table": { const h = s.h || 750; put("table", [x0, y0, z0 + h - 35, x1, y1, z0 + h], "top"); [[x0, y0], [x1 - 50, y0], [x0, y1 - 50], [x1 - 50, y1 - 50]].forEach(([a, b]) => put("table", [a, b, z0, a + 50, b + 50, z0 + h - 35], "leg")); break; }
        case "desk": put("table", [x0, y0, z0 + 705, x1, y1, z0 + 740], "top"); put("table", [x0, y0, z0, x1, y0 + 30, z0 + 705], "end"); put("table", [x0, y1 - 30, z0, x1, y1, z0 + 705], "end"); break;
        case "chair": put("chair", [x0, y0, z0 + 420, x1, y1, z0 + 460], "seat"); put("chair", lift(side(s.back, 40), 0, 880), "back"); put("chair", [x0 + 40, y0 + 40, z0, x1 - 40, y1 - 40, z0 + 420], "legs"); break;
        case "sofa": case "armchair": put("sofa", [x0, y0, z0, x1, y1, z0 + 430], "seat"); put("sofa", lift(side(s.back, 220), 430, 800), "back"); break;
        case "bed": put("bed", [x0, y0, z0, x1, y1, z0 + 500], "bed"); put("bedHead", lift(side(s.head, 70), 0, 1050), "headboard"); break;
        case "bath": put("sanitary", [x0, y0, z0, x1, y1, z0 + 560]); break;
        case "wc": put("sanitary", [x0, y0, z0, x1, y1, z0 + 400], "pan"); put("sanitary", lift(side(s.back, 180), 0, 820), "cistern/frame"); break;
        case "basin": put("sanitary", [x0, y0, z0, x1, y1, z0 + 850]); break;
        case "shower": put("sanitary", [x0, y0, z0, x1, y1, z0 + 40], "tray"); put("partScreen", [x0, y1 - 10, z0 + 40, (x0 + x1) / 2, y1, z0 + 2000], "glass screen"); break;
        case "wardrobe": put("wardrobe", [x0, y0, z0, x1, y1, z0 + 2200]); break;
        case "tall": put("kitchen", [x0, y0, z0, x1, y1, z0 + 2200]); break;
        case "stove": put("appliance", [x0, y0, z0, x1, y1, z0 + 900]); break;
        case "mvhr": put("appliance", [x0, y0, z0 + 1100, x1, y1, z0 + 1800]); break;
      } });
    // clay plaster (10) on bathroom walls
    IN.bathrooms.forEach(bt => { const [rx0, ry0, rx1, ry1] = bt.rect, [zb, top] = zr[bt.lv], ph = bt.lv === "A" ? "A" : "B", t = 10;
      const faces = { N: [rx0, ry1 - t, rx1, ry1, "X"], S: [rx0, ry0, rx1, ry0 + t, "X"], W: [rx0, ry0, rx0 + t, ry1, "Y"], E: [rx1 - t, ry0, rx1, ry1, "Y"] };
      Object.entries(faces).forEach(([fk, [a0, b0, a1, b1, ax]]) => { let spans = [ax === "X" ? [a0, a1] : [b0, b1]];
        bt.doors.filter(d => d[0] === fk).forEach(([, d0, d1]) => { spans = spans.flatMap(([p, q]) => (d1 <= p || d0 >= q) ? [[p, q]] : [[p, d0], [d1, q]].filter(([u, v]) => v - u > 20)); });
        // windows in this face: plaster stops at the reveal (below the sill and above the head only)
        const wins = Object.values(M.filter(m => m.phase === ph && /^(window|glass)$/.test(m.group) && m.box).reduce((acc, m) => { const k = m.label.split(" – ")[0], b = m.box, a = acc[k];
          acc[k] = a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])] : [...b]; return acc; }, {}))
          .filter(b => b[5] > zb + 20 && b[2] < zb + 4000).filter(b => ax === "X" ? b[1] < b1 + 700 && b[4] > b0 - 700 && b[0] < a1 && b[3] > a0 : b[0] < a1 + 700 && b[3] > a0 - 700 && b[1] < b1 && b[4] > b0)
          .map(b => ax === "X" ? [b[0] - 10, b[3] + 10, b[2] - 10, b[5] + 10] : [b[1] - 10, b[4] + 10, b[2] - 10, b[5] + 10]);
        wins.forEach(([w0, w1]) => { spans = spans.flatMap(([p, q]) => [[p, Math.min(q, Math.max(p, w0))], [Math.max(p, w0), Math.min(q, w1)], [Math.max(p, Math.min(q, w1)), q]].filter(([u, v]) => v - u > 1)); });
        spans.forEach(([p, q]) => { const n = Math.max(1, Math.ceil((q - p) / 150)), hole = wins.find(([w0, w1]) => p >= w0 - 1 && q <= w1 + 1); for (let k = 0; k < n; k++) { const u = p + (q - p) * k / n, v = p + (q - p) * (k + 1) / n, xm = ax === "X" ? (u + v) / 2 : (a0 + a1) / 2, ym = ax === "X" ? (b0 + b1) / 2 : (u + v) / 2, zt = top(xm, ym), tu = ax === "X" ? top(u, ym) : top(xm, u), tv = ax === "X" ? top(v, ym) : top(xm, v);
          const zs = hole ? [[zb, Math.min(hole[2], zt)], [Math.max(hole[3], zb), zt]] : [[zb, zt]];
          zs.filter(([z0, z1]) => z1 - z0 > 20).forEach(([z0, z1]) => add({ phase: ph, layer: "space", group: "clay", interior: true, label: `${bt.name} – clay plaster`, ...(z1 === zt ? { slope: [ax === "X" ? "x" : "y", tu, tv] } : {}), box: ax === "X" ? [u, b0, z0, v, b1, z1] : [a0, u, z0, a1, v, z1], area: (v - u) * (z1 - z0) / 1e6, src: IN.finishes.src, status: "stated" })); } }); }); });
    // boarded infill closing the void above the internal truss tie (as Omar's reference photo)
    { const T = RA.intTruss, ceil = y => topA(y) - IN.ceilingZoneA / cA, dy = (RA.topAtRidge - IN.ceilingZoneA / cA - T.tie.topZ) / tA;
      T.at.filter(t => !t.open).forEach(t => { for (let y = RA.ridgeY - dy; y < RA.ridgeY + dy - 1; y += 150) { const y1 = Math.min(y + 150, RA.ridgeY + dy), zt = Math.max(ceil(y), ceil(y1));
        if (Math.min(ceil(y), ceil(y1)) > T.tie.topZ + 20) add({ layer: "space", group: "boardInfill", interior: true, slope: ["y", ceil(y), ceil(y1)], label: `Boarded infill above the ${t.name} tie (closes the void to the vault)`, box: [t.x - 45, y, T.tie.topZ, t.x + 45, y1, zt], area: 2 * (y1 - y) * ((ceil(y) + ceil(y1)) / 2 - T.tie.topZ) / 1e6, src: IN.finishes.src, status: "stated" }); } }); }
    // concrete-look floors (Omar 6 Dec): sit 1 mm proud of the ash so they read on top of it
    if (IN.concreteFloors) { const CF = IN.concreteFloors, flz = { A: 0, BG: PB.FFLrel, BF: ffl };
      [...CF.rooms, ...(CF.bathrooms ? IN.bathrooms.map(b => ({ lv: b.lv, name: b.name, rect: b.rect })) : [])].forEach(r => { const [x0, y0, x1, y1] = r.rect, z = flz[r.lv];
        add({ phase: r.lv === "A" ? "A" : "B", layer: "space", group: "floorConc", interior: true, label: `Concrete-look floor – ${r.name}`, box: [x0, y0, z - CF.t + 1, x1, y1, z + 1], area: (x1 - x0) * (y1 - y0) / 1e6, src: CF.src, status: "assumed" }); }); }
    // curtain under the truss 2 tie (Omar 6 Dec): drawn = square-wave pleats along the run; open = parked stacks at both ends
    if (IN.curtain) { const K = IN.curtain, T = RA.intTruss, zb = zr.A[0] + K.floorGap, zt = T.tie.topZ - T.tie.d - K.gapUnderTie;
      const folds = (a, b, pitch, depth, state) => { let k = 0; for (let y = a; y < b - 1; y += pitch, k++) { const y1 = Math.min(y + pitch, b), off = (k % 2 ? 1 : -1) * depth / 2;
          add({ phase: "A", layer: "stuff", group: "curtain", curtain: state, interior: true, label: `${K.name} (${state === "closed" ? "drawn" : "open"})`, box: [K.x + off - K.thick / 2, y, zb, K.x + off + K.thick / 2, y1, zt], area: (y1 - y) * (zt - zb) / 1e6, src: K.src, status: "assumed" });
          if (y1 < b - 1) add({ phase: "A", layer: "stuff", group: "curtain", curtain: state, interior: true, label: `${K.name} (${state === "closed" ? "drawn" : "open"}) – fold`, box: [K.x - depth / 2 - K.thick / 2, y1 - K.thick / 2, zb, K.x + depth / 2 + K.thick / 2, y1 + K.thick / 2, zt], src: K.src, status: "assumed" }); } };
      folds(K.y0, K.y1, K.pleat, K.depth, "closed");
      folds(K.y0, K.y0 + K.stackLen, K.stackLen / 6, K.stackDepth, "open"); folds(K.y1 - K.stackLen, K.y1, K.stackLen / 6, K.stackDepth, "open");
      add({ phase: "A", layer: "stuff", group: "curtainTrack", interior: true, label: "Curtain track recessed in the truss 2 tie underside", box: [K.x - 15, K.y0, zt, K.x + 15, K.y1, zt + K.gapUnderTie], len: K.y1 - K.y0, src: K.src, status: "assumed" }); }
    // tie casing (Omar 6 Dec): where a truss tie runs inside a wall, timber lining flush with both wall faces so the beam reads full span
    IN.walls.filter(w => trussIn(w.lv, w.box[0], w.box[2], false) && (w.box[3] - w.box[1]) > (w.box[2] - w.box[0])).forEach(w => { const [x0, y0, x1, y1] = w.box, pt = IN.finishes.panelT;
      const pnl = side => (IN.finishes.panels || []).some(P => P.lv === "A" && P.side === side && Math.abs(P.face[0] - (side === "E" ? x1 : x0)) < 1 && Math.abs(P.face[0] - P.face[2]) < 1);
      add({ phase: "A", layer: "structure", group: "truss", interior: true, label: `Internal feature truss – tie casing over ${w.name}`, box: [x0 - (pnl("W") ? pt : 0), y0, tieBot, x1 + (pnl("E") ? pt : 0), y1, tieTop], len: y1 - y0, src: "Omar 6 Dec: timber casing so the tie reads full span over the wall", status: "assumed" }); });
    // timber-boarded wall panels (Omar 6 Dec), floor to ceiling, following the vault
    (IN.finishes.panels || []).forEach(P => { const [x0, y0, x1, y1] = P.face, t = IN.finishes.panelT, [zb, top] = zr[P.lv], alongY = Math.abs(x1 - x0) < 1, a0 = alongY ? y0 : x0, a1 = alongY ? y1 : x1;
      for (let a = a0; a < a1 - 1; a += 150) { const b = Math.min(a + 150, a1), cap = P.zTop || 1e9, ta = Math.min(cap, alongY ? top(x0, a) : top(a, y0)), tb = Math.min(cap, alongY ? top(x0, b) : top(b, y0)), zt = Math.max(ta, tb);
        const box = alongY ? (P.side === "E" ? [x0, a, zb, x0 + t, b, zt] : [x0 - t, a, zb, x0, b, zt]) : (P.side === "S" ? [a, y0 - t, zb, b, y0, zt] : [a, y0, zb, b, y0 + t, zt]);
        const onTruss = alongY && P.lv === "A" && TT.at.some(t => Math.abs(t.x - x0) < 250);
        if (onTruss) { const [bx0, by0, , bx1, by1] = box; add({ phase: "A", layer: "space", group: "boardPanel", interior: true, label: `Timber-boarded panel – ${P.name} (below the tie)`, box: [bx0, by0, zb, bx1, by1, Math.min(tieBot, zt)], area: (b - a) * (Math.min(tieBot, zt) - zb) / 1e6, src: IN.finishes.src, status: "stated" });
          if (Math.min(ta, tb) > tieTop + 20) add({ phase: "A", layer: "space", group: "boardPanel", interior: true, label: `Timber-boarded panel – ${P.name} (above the tie)`, slope: ["y", ta, tb], box: [bx0, by0, tieTop, bx1, by1, zt], area: (b - a) * ((ta + tb) / 2 - tieTop) / 1e6, src: IN.finishes.src, status: "stated" }); continue; }
        add({ phase: P.lv === "A" ? "A" : "B", layer: "space", group: "boardPanel", interior: true, slope: [alongY ? "y" : "x", ta, tb], label: `Timber-boarded panel – ${P.name}`, box, area: (b - a) * ((ta + tb) / 2 - zb) / 1e6, src: IN.finishes.src, status: "stated" }); } });
    // stair: half-turn, 15 risers
    const T = IN.stair, rise = (ffl - PB.FFLrel) / T.risers;
    const step = (xa, xb, ys, i, lbl) => add({ phase: "B", layer: "space", group: "stair", interior: true, label: `Stair ${lbl} – riser ${i}`, box: [Math.min(xa, xb), ys[0], PB.FFLrel + rise * i - 200, Math.max(xa, xb), ys[1], PB.FFLrel + rise * i], src: T.src, status: "assumed" });
    const g1 = (T.xStart1 - T.landingX) / (T.landingAfter - 1); for (let i = 1; i < T.landingAfter; i++) step(T.xStart1 - g1 * (i - 1), T.xStart1 - g1 * i, T.yN, i, "flight 1 (north, up westward)");
    add({ phase: "B", layer: "space", group: "stair", interior: true, label: "Stair half-landing (west wall)", box: [T.x0, T.yS[0], PB.FFLrel + rise * T.landingAfter - 200, T.landingX, T.yN[1], PB.FFLrel + rise * T.landingAfter], src: T.src, status: "assumed" });
    const n2 = T.risers - T.landingAfter, g2 = (T.xTop - T.landingX) / (n2 - 1); for (let i = 1; i < n2; i++) step(T.landingX + g2 * (i - 1), T.landingX + g2 * i, T.yS, T.landingAfter + i, "flight 2 (south, up eastward)");
    // first-floor deck with stair hole
    const fx0 = -6892, fx1 = -350, fy0 = -4800, fy1 = 6456, hy0 = -161, hy1 = 1819;
    [[fx0, fy0, fx1, hy0], [fx0, hy1, fx1, fy1], [T.xTop, hy0, fx1, hy1]].forEach(b => add({ phase: "B", layer: "space", group: "ffdeck", interior: true, label: "B first-floor deck 22 (stair hole left open)", box: [b[0], b[1], FJ.topRel, b[2], b[3], ffl], area: (b[2] - b[0]) * (b[3] - b[1]) / 1e6, src: IN.ffDeck.src, status: "assumed" }));
    // plasterboard ceiling under the FF joists (B ground floor)
    [[fx0, fy0, fx1, hy0], [fx0, hy1, fx1, fy1], [T.xTop, hy0, fx1, hy1]].forEach(b => add({ phase: "B", layer: "space", group: "ceilingB", interior: true, label: "B ground-floor ceiling, lime plaster on carrier under FF joists", box: [b[0], b[1], FJ.topRel - FJ.depth - 12.5, b[2], b[3], FJ.topRel - FJ.depth], area: (b[2] - b[0]) * (b[3] - b[1]) / 1e6, src: "ASM", status: "assumed" }));
    // link steps down from B into Phase A entrance
    const lk = S.walls.B.E.openings.find(o => o.opening), nS = IN.link.steps || 3, gS = IN.link.going || 280, rS = PB.FFLrel / nS; // nS risers: nS - 1 treads inside Phase A
    Array.from({ length: nS - 1 }, (_, k) => [k * gS, (k + 1) * gS, PB.FFLrel - (k + 1) * rS]).forEach(([a, b, zt], i) => add({ phase: "B", layer: "space", group: "stair", interior: true, label: `Link steps B→A, step ${i + 1}`, box: [a, lk.c - lk.w / 2, 0, b, lk.c + lk.w / 2, zt], src: IN.link.src, status: "assumed" }));
    O_rooms = IN.rooms.map(r => ({ ...r, z: r.lv === "A" ? 0 : r.lv === "BG" ? PB.FFLrel : ffl, phase: r.lv === "A" ? "A" : "B" }));
  }

  // ---- Bat tubes: 3 No. Schwegler 1FR built into B's south gable (GA600 key L; positions per Arbor PL200) ----
  { const RBb = S.roofB, rafDb = RBb.rafters.d / Math.cos(RBb.pitch * Math.PI / 180), yF = -5150 - 111, xs = [RBb.ridgeX, -7242 + 450, -450];
    xs.forEach((x, i) => { const zt = topB(x) - rafDb - (i === 0 ? 350 : 250); add({ phase: "B", layer: "skin", group: "battube", label: "Schwegler 1FR bat tube, flush in cladding (ecology mitigation)", box: [x - 100, yF - 5, zt - 475, x + 100, yF + 125, zt], src: "FA GA600 key L (3 x Schwegler 1FR); ATW ecology; positions per PL200", status: "drawn" }); }); }

  // ---- ROOF FINISH, both roofs (FA DD150/151/152) ----
  { const RF = S.roofFinish, cA = Math.cos(RA.pitch * Math.PI / 180), cB = Math.cos(RB.pitch * Math.PI / 180);
    const lay = { osb: [0, RF.osb.t], cb: [RF.osb.t, RF.osb.t + RF.counter.d], bat: [RF.osb.t + RF.counter.d, RF.osb.t + RF.counter.d + RF.batten.d] };
    const sh0 = lay.bat[1], sh1 = sh0 + RF.sheet.t;
    // A roof: slopes run along Y; ph 'A'
    { const R = RF.A, up = (y, off) => topA(y) + off / cA, ry = RA.ridgeY;
      const slopes = [[R.y0, ry, "S"], [ry, R.y1, "N"]];
      slopes.forEach(([ya, yb, sd]) => {
        const xL = sd === "N" ? R.xNorthWest : R.x0;
        // sheets in 990 strips (N slope: west end beyond Phase B only north of it)
        for (let x = R.x0; x < R.x1 - 1; x += RF.sheet.cover) { const x1 = Math.min(x + RF.sheet.cover, R.x1); seg({ layer: "skin", group: "roofSheet", label: `A roof ${sd} slope – black Sinus 18W sheet`, p0: [(x + x1) / 2, ya, up(ya, sh1)], p1: [(x + x1) / 2, yb, up(yb, sh1)], b: x1 - x, d: RF.sheet.t, src: RF.sheet.src, status: "drawn" }); }
        if (sd === "N") { const ya2 = R.northWestFromY; seg({ layer: "skin", group: "roofSheet", label: "A roof N slope – black Sinus 18W sheet (NW corner past Phase B)", p0: [xL / 2, ya2, up(ya2, sh1)], p1: [xL / 2, yb, up(yb, sh1)], b: -xL, d: RF.sheet.t, src: RF.sheet.src, status: "drawn" }); }
        // battens across the slope @600
        const L = (yb - ya) / cA, n = Math.ceil(L / RF.batten.at);
        for (let k = 0; k <= n; k++) { const y = sd === "S" ? ya + 40 + Math.min(k * RF.batten.at * cA, yb - ya - 65) : yb - 40 - Math.min(k * RF.batten.at * cA, yb - ya - 65), x0 = sd === "N" && y > R.northWestFromY ? xL : R.x0;
          seg({ layer: "skin", group: "roofBatten", label: `A roof ${sd} batten 25x50 @600`, p0: [x0, y, up(y, lay.bat[1])], p1: [R.x1, y, up(y, lay.bat[1])], b: RF.batten.b, d: RF.batten.d, src: RF.batten.src, status: "drawn-rule" }); C(`A roof batten`, "25x50 treated SW", R.x1 - x0); }
        // counter battens over every rafter / canopy rafter
        const ry0 = RA.rafters.y0, ry1 = RA.rafters.y1, runs = [[RA.rafters.xs, Math.max(ya, ry0), Math.min(yb, ry1)], [RA.canopyE.xs, ya, yb]];
        if (sd === "S") runs.push([RA.canopyS.xs, ya, ry0]); else runs.push([RA.canopyN.xs, ry1, yb]);
        runs.forEach(([xs, yy0, yy1]) => xs.forEach(x => { seg({ layer: "skin", group: "roofCounter", label: `A roof ${sd} counter batten 25x50 on rafter`, p0: [x, yy0, up(yy0, lay.cb[1])], p1: [x, yy1, up(yy1, lay.cb[1])], b: RF.counter.b, d: RF.counter.d, src: RF.counter.src, status: "drawn-rule" }); C("A roof counter batten", "25x50 treated SW", (yy1 - yy0) / cA); }));
        // OSB + Solitex Plus over the rafter zone (main roof only, not the open canopies)
        const oy0 = Math.max(ya, RA.rafters.y0), oy1 = Math.min(yb, RA.rafters.y1);
        seg({ layer: "skin", group: "roofOSB", label: `A roof ${sd} 15 OSB3 + Solitex Plus`, p0: [(R.x0 + RA.ridge.x1) / 2, oy0, up(oy0, lay.osb[1])], p1: [(R.x0 + RA.ridge.x1) / 2, oy1, up(oy1, lay.osb[1])], b: RA.ridge.x1 - R.x0, d: RF.osb.t, src: RF.osb.src, status: "drawn" });
        // Warmcel in rafter depth + Propassiv under, over the heated footprint
        const wy0 = Math.max(ya, R.warm.y0), wy1 = Math.min(yb, R.warm.y1), xm = (R.warm.x0 + R.warm.x1) / 2, bw = R.warm.x1 - R.warm.x0;
        seg({ layer: "skin", group: "roofIns", label: `A roof ${sd} Warmcel ${RF.ins.t} between rafters`, p0: [xm, wy0, up(wy0, 0)], p1: [xm, wy1, up(wy1, 0)], b: bw, d: RF.ins.t, src: RF.ins.src, status: "drawn" });
        seg({ layer: "skin", group: "roofPro", label: `A roof ${sd} 12 Propassiv under rafters (airtight)`, p0: [xm, wy0, up(wy0, -RF.ins.t)], p1: [xm, wy1, up(wy1, -RF.ins.t)], b: bw, d: 12, src: RF.ins.src, status: "drawn" });
      });
      // Phase A alone (Omar 27 Dec): roof carried out to the temporary west wall south of the NW corner (sheets, battens, OSB), flagged temp
      if (S.walls.Atemp && S.walls.Atemp.roof) { const xT = S.walls.Atemp.roof.x0, yNW = R.northWestFromY, src = S.walls.Atemp.roof.src;
        slopes.forEach(([ya, yb, sd]) => { const yE = sd === "S" ? yb : yNW; if (yE <= ya) return;
          seg({ temp: true, layer: "skin", group: "roofSheet", label: `A roof ${sd} slope – black Sinus 18W sheet (temporary west end, Phase A alone)`, p0: [xT / 2, ya, up(ya, sh1)], p1: [xT / 2, yE, up(yE, sh1)], b: -xT, d: RF.sheet.t, src, status: "assumed" });
          const oy0 = Math.max(ya, RA.rafters.y0), oy1 = Math.min(yE, RA.rafters.y1);
          seg({ temp: true, layer: "skin", group: "roofOSB", label: `A roof ${sd} 15 OSB3 + Solitex Plus (temporary west end)`, p0: [xT / 2, oy0, up(oy0, lay.osb[1])], p1: [xT / 2, oy1, up(oy1, lay.osb[1])], b: -xT, d: RF.osb.t, src, status: "assumed" });
          const Ls = (yb - ya) / cA, n = Math.ceil(Ls / RF.batten.at);
          for (let k = 0; k <= n; k++) { const y = sd === "S" ? ya + 40 + Math.min(k * RF.batten.at * cA, yb - ya - 65) : yb - 40 - Math.min(k * RF.batten.at * cA, yb - ya - 65); if (y > yE) continue;
            seg({ temp: true, layer: "skin", group: "roofBatten", label: `A roof ${sd} batten 25x50 @600 (temporary west end)`, p0: [xT, y, up(y, lay.bat[1])], p1: [R.x0, y, up(y, lay.bat[1])], b: RF.batten.b, d: RF.batten.d, src, status: "assumed" }); } }); }
      { const V = RF.pv, sa = Math.sin(RA.pitch * Math.PI / 180), yt = ry - V.fromRidge * cA, yb = yt - V.down * cA;
        seg({ layer: "services", group: "pv", label: "PV array, in-roof on A south slope (extent scaled from GA600/PL201)", p0: [(V.x0 + V.x1) / 2, yb, up(yb, sh1 + V.t)], p1: [(V.x0 + V.x1) / 2, yt, up(yt, sh1 + V.t)], b: V.x1 - V.x0, d: V.t, src: V.src, status: "assumed" }); }
      add({ layer: "skin", group: "ridgeCap", label: "A roof ridge cap + foam filler vent strip", box: [R.x0, ry - 150, up(ry, sh1), R.x1, ry + 150, up(ry, sh1) + 40], len: R.x1 - R.x0, src: RF.ridge.src, status: "drawn" });
      [[R.y0, R.x0, R.x1], [R.y1, R.xNorthWest, R.x1]].forEach(([y, x0, x1]) => add({ layer: "services", group: "gutter", label: `A ${y < 0 ? "south" : "north"} eaves gutter (Lindab, size ASM)`, box: [x0, y + (y < 0 ? -125 : 0), up(y, 0) - 100, x1, y + (y < 0 ? 0 : 125), up(y, 0) - 25], len: x1 - x0, src: RF.gutter.src, status: "assumed" }));
      (RF.downpipesA || []).forEach(dp => { const [px, py] = dp.post, half = 75, r = 44, S_ = dp.face === "S", gy = S_ ? R.y0 - 62 : R.y1 + 62, gz = up(S_ ? R.y0 : R.y1, 0) - 100;
        const dy = S_ ? py - half - r - 5 : py + half + r + 5, g0 = PGL(px, dy), lab = `A downpipe 87 on the outer face of post at x ${px} (${S_ ? "south" : "north"})`;
        if (Math.abs(dy - gy) > 60) { // north eaves cantilever past the posts: offset (swan neck) under the canopy soffit back to the post
          add({ layer: "services", group: "downpipe", label: lab + " – offset under soffit", box: [px - r, Math.min(dy, gy) - r, gz - 200 - r, px + r, Math.max(dy, gy) + r, gz - 200 + r], len: Math.abs(dy - gy), src: dp.src, status: "assumed" });
          add({ layer: "services", group: "downpipe", label: lab + " – outlet drop", box: [px - r, gy - r, gz - 200, px + r, gy + r, gz], len: 200, src: dp.src, status: "assumed" }); }
        const top = Math.abs(dy - gy) > 60 ? gz - 200 : gz;
        add({ layer: "services", group: "downpipe", label: lab, box: [px - r, dy - r, g0, px + r, dy + r, top], len: top - g0, src: dp.src, status: "assumed" });
        add({ layer: "services", group: "downpipe", label: lab + " – shoe/gully", box: [px - 80, dy - 80, g0 - 50, px + 80, dy + 80, g0 + 60], len: 0, src: dp.src, status: "assumed" }); });
    }
    // B roof: slopes run along X; ph 'B'
    { const R = RF.B, up = (x, off) => topB(x) + off / cB, rx = RB.ridgeX, ym = (R.y0 + R.y1) / 2;
      [[R.x0, rx, "W"], [rx, R.x1, "E"]].forEach(([xa, xb, sd]) => {
        for (let y = R.y0; y < R.y1 - 1; y += RF.sheet.cover) { const y1 = Math.min(y + RF.sheet.cover, R.y1); seg({ phase: "B", layer: "skin", group: "roofSheet", label: `B roof ${sd} slope – black Sinus 18W sheet`, p0: [xa, (y + y1) / 2, up(xa, sh1)], p1: [xb, (y + y1) / 2, up(xb, sh1)], b: y1 - y, d: RF.sheet.t, src: RF.sheet.src, status: "drawn" }); }
        const L = (xb - xa) / cB, n = Math.ceil(L / RF.batten.at);
        for (let k = 0; k <= n; k++) { const x = sd === "W" ? xa + 60 + Math.min(k * RF.batten.at * cB, xb - xa - 85) : xb - 60 - Math.min(k * RF.batten.at * cB, xb - xa - 85);
          seg({ phase: "B", layer: "skin", group: "roofBatten", label: `B roof ${sd} batten 25x50 @600`, p0: [x, R.y0 + 30, up(x, lay.bat[1])], p1: [x, R.y1 - 30, up(x, lay.bat[1])], b: RF.batten.b, d: RF.batten.d, src: RF.batten.src, status: "drawn-rule" }); C("B roof batten", "25x50 treated SW", R.y1 - R.y0); }
        const ca = Math.max(xa, RB.rafters.x0), cbx = Math.min(xb, RB.rafters.x1); RB.rafters.ys.forEach(y => { seg({ phase: "B", layer: "skin", group: "roofCounter", label: `B roof ${sd} counter batten 25x50 on rafter`, p0: [ca, y, up(ca, lay.cb[1])], p1: [cbx, y, up(cbx, lay.cb[1])], b: RF.counter.b, d: RF.counter.d, src: RF.counter.src, status: "drawn-rule" }); C("B roof counter batten", "25x50 treated SW", (xb - xa) / cB); });
        seg({ phase: "B", layer: "skin", group: "roofOSB", label: `B roof ${sd} 15 OSB3 + Solitex Plus`, p0: [ca, ym, up(ca, lay.osb[1])], p1: [cbx, ym, up(cbx, lay.osb[1])], b: R.y1 - R.y0 - 60, d: RF.osb.t, src: RF.osb.src, status: "drawn" });
        const wx0 = Math.max(xa, R.warm.x0), wx1 = Math.min(xb, R.warm.x1), wy = (R.warm.y0 + R.warm.y1) / 2, bw = R.warm.y1 - R.warm.y0;
        seg({ phase: "B", layer: "skin", group: "roofIns", label: `B roof ${sd} Warmcel ${RF.ins.t} between rafters`, p0: [wx0, wy, up(wx0, 0)], p1: [wx1, wy, up(wx1, 0)], b: bw, d: RF.ins.t, src: RF.ins.src, status: "drawn" });
        seg({ phase: "B", layer: "skin", group: "roofPro", label: `B roof ${sd} 12 Propassiv under rafters (airtight)`, p0: [wx0, wy, up(wx0, -RF.ins.t)], p1: [wx1, wy, up(wx1, -RF.ins.t)], b: bw, d: 12, src: RF.ins.src, status: "drawn" });
      });
      add({ phase: "B", layer: "skin", group: "ridgeCap", label: "B roof ridge cap + foam filler vent strip", box: [rx - 150, R.y0, up(rx, sh1), rx + 150, R.y1, up(rx, sh1) + 40], len: R.y1 - R.y0, src: RF.ridge.src, status: "drawn" });
      [[R.x0, "west"], [R.x1, "east"]].forEach(([x, nm]) => add({ phase: "B", layer: "services", group: "gutter", label: `B ${nm} eaves gutter (Lindab, size ASM)${nm === "east" ? " – downpipe at SE corner (PL200)" : ""}`, box: [x + (x < rx ? -125 : 0), R.y0, up(x, 0) - 100, x + (x < rx ? 0 : 125), R.y1, up(x, 0) - 25], len: R.y1 - R.y0, src: RF.gutter.src, status: "assumed" }));
      [[R.x0 - 60, R.y0 + 400], [R.x0 - 60, R.y1 - 400], [R.x1 + 60, R.y0 + 60]].forEach(([x, y]) => add({ phase: "B", layer: "services", group: "downpipe", label: x > rx ? "B downpipe 87 at SE corner (from east gutter, per PL200)" : "B downpipe 87 (position ASM)", box: [x - 44, y - 44, PGL(x, y), x + 44, y + 44, up(x < rx ? R.x0 : R.x1, 0) - 100], len: up(x < rx ? R.x0 : R.x1, 0) - 100 - PGL(x, y), src: RF.gutter.src, status: "assumed" }));
    }
  }


  // ---- landscape (garden layer, Omar 27 Dec): gravel drive, PLAN's planting, the existing barn as massing ----
  const GD = S.garden || {}, gTop = (x, y, hw, nx, ny) => Math.max(landGL(x, y), landGL(x + nx * hw, y + ny * hw), landGL(x - nx * hw, y - ny * hw));
  const gMin = (x, y, hw, nx, ny) => Math.min(landGL(x, y), landGL(x + nx * hw, y + ny * hw), landGL(x - nx * hw, y - ny * hw));
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  let driveArea = 0, bedArea = 0;
  // drive, turning head and beds are smooth surfaces laid on the ground (drawn by the viewer from 'surf'); the box is only their extent
  const bbOf = (P, z0, z1) => [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), z0, Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1])), z1];
  const polyArea = P => Math.abs(P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2e6;
  if (GD.drive && GD.drive.on) { const DV = GD.drive, gz = landGL(...DV.routes[0][DV.routes[0].length - 1]);
    DV.routes.forEach((rt, i) => { const L = rt.slice(1).reduce((a, p, k) => a + Math.hypot(p[0] - rt[k][0], p[1] - rt[k][1]), 0);
      add({ layer: "garden", group: "drive", label: `${DV.name}${i ? ` (spur ${i})` : ""}: ${DV.build}`, surf: { kind: "ribbon", line: rt, w: DV.width, lift: 45 + 10 * i }, box: bbOf(rt, gz - 500, gz + 500), src: DV.src, status: "assumed" });
      driveArea += L * DV.width / 1e6; });
    add({ layer: "garden", group: "drive", label: `${DV.name} turning head: ${DV.build}`, surf: { kind: "area", poly: DV.head, lift: 30, smooth: 2 }, box: bbOf(DV.head, gz - 500, gz + 500), src: DV.src, status: "assumed" });
    driveArea += polyArea(DV.head); }
  if (GD.planting && GD.planting.on) { const PT = GD.planting;
    // young stock: a slim whip, a light wispy crown, in a deer shelter (fallow deer on site)
    const tree = ([x, y], T, nm) => { const g = landGL(x, y), SH = PT.shelter; add({ layer: "garden", group: "treeTrunk", label: `${nm} (whip)`, box: box(x, y, 35, 35, g - 100, g + T.h * 0.85), src: PT.src, status: "assumed" });
      add({ layer: "garden", group: nm.startsWith("Orchard") ? "fruitCanopy" : "treeCanopy", label: `${nm}: young tree, ~${(T.h / 1000).toFixed(1)} m`, box: box(x, y, T.d, T.d, g + T.h * 0.4, g + T.h), sphere: true, src: PT.src, status: "assumed" });
      if (SH) add({ layer: "garden", group: "treeShelter", label: `Deer shelter ${SH.h / 1000} m (fallow deer)`, box: box(x, y, SH.d, SH.d, g, g + SH.h), round: true, src: PT.src, status: "assumed" }); };
    PT.trees.forEach((p, i) => tree(p, PT.tree, `Proposed tree ${i + 1} (PLAN, species per SD 1001)`));
    PT.orchard.forEach((p, i) => tree(p, PT.fruit, `Orchard tree ${i + 1} (PLAN new orchard)`));
    PT.beds.forEach((P, i) => { const g = landGL(...P[0]); bedArea += polyArea(P);
      add({ layer: "garden", group: "plantBed", label: `Planting bed ${i + 1}: ornamental shrubs, grasses and perennials (PLAN)`, surf: { kind: "mound", poly: P, h: 250, ramp: 700, smooth: 3 }, box: bbOf(P, g - 500, g + 500), src: PT.src, status: "assumed" }); }); }
  if (GD.barn && GD.barn.on) { const BN = GD.barn, r = BN.rot * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r), [cx, cy] = BN.c;
    const at = (a, b) => [cx + a * BN.L / 2 * cs - b * BN.W / 2 * sn, cy + a * BN.L / 2 * sn + b * BN.W / 2 * cs];
    const gE = (landEx(...at(1, 1)) + landEx(...at(1, -1))) / 2, z0 = Math.min(...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(p => landEx(...at(...p)))) - 100, ez = gE + BN.eaves, rz = gE + BN.ridge;
    const xs = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(p => at(...p)), bb = [Math.min(...xs.map(p => p[0])), Math.min(...xs.map(p => p[1])), z0, Math.max(...xs.map(p => p[0])), Math.max(...xs.map(p => p[1])), rz];
    add({ layer: "garden", group: "barnWall", label: `${BN.name}: ${BN.L / 1000} x ${BN.W / 1000} m, eaves ${(S.datum.FFL_A + ez / 1000).toFixed(2)}, ridge ${(S.datum.FFL_A + rz / 1000).toFixed(2)} m AOD`, box: bb, prism: { c: [cx, cy, z0], rot: r, L: BN.L, profile: [[-BN.W / 2, 0], [BN.W / 2, 0], [BN.W / 2, ez - z0], [0, rz - z0], [-BN.W / 2, ez - z0]] }, src: BN.src, status: "stated" });
    const o = BN.overhang, sl = (rz - ez) / (BN.W / 2), e2 = ez - o * sl;
    add({ layer: "garden", group: "barnRoof", label: `${BN.name}: roof`, box: bb, prism: { c: [cx, cy, z0], rot: r, L: BN.L + 2 * o, profile: [[-BN.W / 2 - o, e2 - z0], [0, rz - z0], [BN.W / 2 + o, e2 - z0], [BN.W / 2 + o, e2 - z0 + 60], [0, rz - z0 + 60], [-BN.W / 2 - o, e2 - z0 + 60]] }, src: BN.src, status: "stated" }); }
  // ---- Takeoff ----
  const vol = m => (m.box[3] - m.box[0]) * (m.box[4] - m.box[1]) * (m.box[5] - m.box[2]) / 1e9;
  const area = m => (m.box[3] - m.box[0]) * (m.box[4] - m.box[1]) / 1e6;
  // ---- site drainage: cut-off drain uphill of the house, carrier, junction chamber, pipe to the pond, pond ----
  const SDR = S.siteDrain; let drainInfo = null, rillInfo = null;
  if (SDR) { const FFLmm = v => (v - S.datum.FFL_A) * 1000, step = 1000, Q = o => o.q ? { q: o.q } : {};
    const walk = (route, f) => { for (let i = 0; i < route.length - 1; i++) { const [ax, ay] = route[i], [bx, by2] = route[i + 1], L = Math.hypot(bx - ax, by2 - ay), n = Math.max(1, Math.ceil(L / step));
      for (let k = 0; k < n; k++) f(ax + (bx - ax) * k / n, ay + (by2 - ay) * k / n, ax + (bx - ax) * (k + 1) / n, ay + (by2 - ay) * (k + 1) / n, L / n, i, (k + 1) / n); } };
    const BS = SDR.basin, bGL = BS ? landGL(...BS.c) : 0, bFloor = bGL - BS.depth; // basin floor (grassed, after the topsoil goes back)
    const prof = [], ends = {}; // ends[id] = invert at the end of each run
    // gravity: start invert, then fall ≥ minFall and keep ≥ cover (+pipe) below ground; never below `floor`. pumped: follow the ground at cover.
    const lay = (R, i0) => { let inv = i0; walk(R.route, (x0, y0, x1, y1, L, li, lt) => { const g0 = landGL(x0, y0), g1 = landGL(x1, y1), dep = R.depthAt ? R.depthAt(li, lt) : (R.depth || (R.cover + R.pipe));
      const fl = R.floor === "basin" ? bFloor : R.floor === "field" ? landGL(...SDR.field.chamber) - SDR.field.pipeBelowGL : -Infinity, a = inv, bI = R.pumped ? g1 - dep : Math.max(fl, Math.min(a - L * (R.minFall || 0), g1 - dep));
      prof.push({ kind: R.id, x0, y0, x1, y1, L, g0, g1, i0: R.pumped ? g0 - dep : a, i1: bI }); inv = bI; }); ends[R.id] = inv; return inv; };
    const C = SDR.cutoff, nC = C.route.length; lay({ ...C, id: "cutoff", depthAt: C.endDepth ? (li, lt) => li === nC - 2 ? C.depth + (C.endDepth - C.depth) * lt : C.depth : null }, landGL(...C.route[0]) - C.depth);
    // stone rill (S.garden.rill): bed starts feedDrop below the cut-off drain's feed pipe and falls to its outlet, where the carrier picks it up
    const RL = S.garden && S.garden.rill && S.garden.rill.on ? S.garden.rill : null;
    const mkRill = () => { const [a, b] = RL.route, L = Math.hypot(b[0] - a[0], b[1] - a[1]), wl = ends.rillFeed - RL.spout, bed1 = wl - RL.water; return { a, b, L, wl, bed1, bed0: bed1 + L * RL.fall }; }; // water level held by the outlet lip; the feed pipe spouts just above it
    // the plant: inlet invert = the foul drain's arrival (a riser if deeper than standard); outlet 75 lower
    const PL = SDR.plant, plantRun = SDR.runs.find(r => r.id === "foul");
    SDR.runs.forEach(R => { let i0;
      if (R.from) { if (R.from[0] === "plant") { const pg = landGL(...PL.at); i0 = Math.min(ends.foul, pg - PL.inlet) - (PL.outlet - PL.inlet); ends.plantInlet = Math.min(ends.foul, pg - PL.inlet); }
        else { if (R.from.includes("rill") && ends.rill === undefined) { rillInfo = RL ? mkRill() : null; ends.rill = rillInfo ? rillInfo.wl : ends.rillFeed; }
          i0 = Math.min(...R.from.map(k => ends[k])) - (R.drop === "phosLite" ? SDR.phosLite.drop : (R.drop || 0)); } }
      else if (R.start && R.start.basin !== undefined) i0 = bFloor - R.start.basin;
      else i0 = landGL(...R.route[0]) - R.start.below;
      lay(R, i0); });
    const grp = R => R.kind === "foul" ? (R.pumped ? "risingMain" : "foulPipe") : "swPipe";
    prof.forEach(p => { const R = p.kind === "cutoff" ? { ...C, name: `Cut-off drain: ${C.pipe} perforated pipe`, q: C.q } : SDR.runs.find(r => r.id === p.kind), pipe = R.pipe;
      seg({ layer: "drain", group: p.kind === "cutoff" ? "drainPipe" : grp(R), label: R.name, p0: [p.x0, p.y0, p.i0 + pipe], p1: [p.x1, p.y1, p.i1 + pipe], b: Math.max(pipe, 60), d: Math.max(pipe, 60), run: p.kind, src: R.src, status: "assumed", ...Q(R) });
      if (p.kind === "cutoff") seg({ layer: "drain", group: "drainStone", label: C.name, p0: [p.x0, p.y0, p.g0 - C.cap], p1: [p.x1, p.y1, p.g1 - C.cap], b: C.trench, d: Math.max(p.g0, p.g1) - C.cap - Math.min(p.i0, p.i1) + C.bed, dig: ((p.g0 + p.g1) / 2 - (p.i0 + p.i1) / 2 + C.bed), src: C.src, status: "assumed", ...Q(C) }); });
    if (C.crossing) { const X = C.crossing, [x, y] = X.at, g = landGL(x, y); add({ layer: "drain", group: "crossing", label: X.name, box: box(x, y, X.len, C.trench + 600, g - C.cap, g - C.cap + 150), src: X.src, status: "assumed", crossing: true, q: C.q }); }
    C.route.forEach(([x, y], i) => add({ layer: "drain", group: "rodEye", label: `Rodding eye ${i + 1} (cut-off drain)`, box: box(x, y, 150, 150, landGL(x, y) - (i === nC - 1 && C.endDepth ? C.endDepth : C.depth), landGL(x, y)), src: C.src, status: "assumed" }));
    // ---- stone rill (garden layer): level water, a level sitting wall on the courtyard (north) side, a low edge on the planting (south) side ----
    if (rillInfo) { const RI = rillInfo, [ax, ay] = RI.a, ux = (RI.b[0] - ax) / RI.L, uy = (RI.b[1] - ay) / RI.L, nx = -uy, ny = ux, n = Math.ceil(RI.L / 1000), Qr = RL.q ? { q: RL.q } : {}, NS = RL.north, SS = RL.south;
      const off = (x, y, d) => [x + nx * d, y + ny * d], hi = Math.max(...Array.from({ length: n + 1 }, (_, k) => landGL(ax + ux * RI.L * k / n, ay + uy * RI.L * k / n)));
      const seatZ = hi + NS.top, kerbZ = hi + SS.top, bedAt = sv => RI.bed0 - sv * RL.fall, foot = sv => bedAt(sv) - RL.bed - RL.footing; // level datum lines from the highest courtyard point
      RI.seatZ = seatZ; RI.kerbZ = kerbZ;
      for (let k = 0; k < n; k++) { const s0 = RI.L * k / n, s1 = RI.L * (k + 1) / n, sm = (s0 + s1) / 2, p0 = [ax + ux * s0, ay + uy * s0], p1 = [ax + ux * s1, ay + uy * s1], bz = bedAt(sm);
        const piece = (d, top, dz, b2, group, label) => seg({ layer: "garden", group, label, p0: [...off(...p0, d), top], p1: [...off(...p1, d), top], b: b2, d: dz, src: RL.src, status: "assumed", ...Qr });
        piece(0, bz, RL.bed, RL.inner, "rillBed", `Rill bed: ${RL.bed} lime concrete with bedded flat stones, falls 1:${Math.round(1 / RL.fall)} to a plugged drain-down`);
        piece(0, RI.wl, RI.wl - bz, RL.inner - 4, "rillWater", `Rill water: one level sheet at ${(S.datum.FFL_A + RI.wl / 1000).toFixed(2)} m AOD, set by the outlet lip`);
        [[1, NS], [-1, SS]].forEach(([sd, W]) => { const top = sd > 0 ? seatZ : kerbZ, wd = W.wall;
          piece(sd * (RL.inner / 2 + wd / 2), top - W.cap.t, top - W.cap.t - foot(sm), wd, "rillStone", `Rill ${W.name}: Herefordshire stone, ${wd} thick, on a ${RL.footing} lime-concrete footing`);
          piece(sd * (RL.inner / 2 - W.cap.over + W.cap.w / 2), top, W.cap.t, W.cap.w, "rillCoping", `Rill ${W.name} cap: sawn Herefordshire stone ${W.cap.w} x ${W.cap.t}, level, ${W.cap.over} over the water${sd > 0 ? ` (seat ${NS.top} above the courtyard)` : ""}`); }); }
      // end walls (level, at seat height) with their caps; the drain water spouts through the west end, the outlet lip is in the east end
      [[-RL.ends.wall / 2, "west, the drain water drops through it as a small cascade"], [RI.L + RL.ends.wall / 2, "east, with the sawn stone outlet lip that holds the water level"]].forEach(([sv, nm]) => { const [x, y] = [ax + ux * sv, ay + uy * sv], svc = Math.max(0, Math.min(RI.L, sv));
        seg({ layer: "garden", group: "rillStone", label: `Rill end wall (${nm}): Herefordshire stone`, p0: [...off(x, y, -(RL.inner / 2 + SS.wall)), seatZ - NS.cap.t], p1: [...off(x, y, RL.inner / 2 + NS.wall), seatZ - NS.cap.t], b: RL.ends.wall, d: seatZ - NS.cap.t - foot(svc), src: RL.src, status: "assumed", ...Qr });
        seg({ layer: "garden", group: "rillCoping", label: `Rill end cap (${nm.split(",")[0]}): sawn stone`, p0: [...off(x, y, -(RL.inner / 2 + SS.wall)), seatZ], p1: [...off(x, y, RL.inner / 2 + NS.wall), seatZ], b: RL.ends.wall + 60, d: NS.cap.t, src: RL.src, status: "assumed", ...Qr }); });
      { const [x, y] = off(ax + ux * 40, ay + uy * 40, 0); add({ layer: "garden", group: "rillSpout", label: "Drain water spout: stone lip through the west end wall, 30 above the water (a small cascade)", box: box(x, y, 160, 260, RI.wl + RL.spout, RI.wl + RL.spout + 80), src: RL.src, status: "assumed", ...Qr }); }
      { const sm = RI.L * RL.springAt, [x, y] = off(ax + ux * sm, ay + uy * sm, -(RL.inner / 2 + SS.wall / 2));
        add({ layer: "garden", group: "rillSpout", label: "Spring water inlet into the rill (pipe from the spouts by the barn: route and level TBC, D12)", box: box(x, y, 300, SS.wall + 200, RI.wl + 60, RI.wl + 200), src: RL.src, status: "assumed", q: ["D12"] }); }
      RI.dip = (x, y) => { const t = (x - ax) * ux + (y - ay) * uy, d = (x - ax) * nx + (y - ay) * ny; return t < -RL.ends.wall + 30 || t > RI.L + RL.ends.wall - 30 || d > RL.inner / 2 + NS.wall - 30 || d < -(RL.inner / 2 + SS.wall - 30) ? null : RI.wl; };
      RI.g0 = landGL(ax, ay); RI.g1 = landGL(...RI.b);
      { const xs = [ax, RI.b[0]], ys = [ay, RI.b[1]], m = 1500, sn = (v, up) => (up ? Math.ceil : Math.floor)(v / 500) * 500; RI.box = [sn(Math.min(...xs) - m), sn(Math.min(...ys) - m), sn(Math.max(...xs) + m, 1), sn(Math.max(...ys) + m, 1)]; } }
    const invAt = (x, y) => Math.min(...prof.filter(p => Math.hypot(p.x1 - x, p.y1 - y) < 700 || Math.hypot(p.x0 - x, p.y0 - y) < 700).map(p => Math.min(p.i0, p.i1)));
    const chamber = (o, size, grp2) => { const [x, y] = o.at, g = landGL(x, y), dpt = g - invAt(x, y);
      add({ layer: "drain", group: grp2 || "chamber", label: `${o.name}, ${Math.round(dpt)} deep`, box: box(x, y, size, size, g - dpt - 100, g + 30), h: dpt, src: o.src || "ASM", status: "assumed", ...Q(o) }); };
    chamber(SDR.chamber, 450); if (SDR.orificeCh) chamber(SDR.orificeCh, 600); if (SDR.junctionCh) chamber(SDR.junctionCh, 450);
    // inspection chambers at the changes of direction of the roof and foul drains (H+H: ICs at ≤30 m and changes of direction)
    SDR.runs.filter(R => !R.pumped && (R.id === "roof" || R.id === "foul" || R.id === "outfall")).forEach(R => R.route.slice(1, -1).forEach(([x, y], i) => chamber({ at: [x, y], name: `450 inspection chamber (${R.id === "foul" ? "foul" : R.id === "roof" ? "roof water" : "outfall"} ${i + 1})`, src: "H+H: ICs at changes of direction" }, 450, R.kind === "foul" ? "foulCh" : "chamber")));
    (SDR.headwalls || []).forEach(h => { const [x, y] = h.at, g = landGL(x, y); add({ layer: "drain", group: "headwall", label: h.name, box: box(x, y, 900, 900, g - 700, g + 100), src: h.src, status: "assumed", ...Q(h) }); });
    // treatment plant (a riser if the drain arrives deeper than the standard inlet), Phos-Lite, pump chamber
    let plantInfo = null; if (PL) { const [x, y] = PL.at, g = landGL(x, y), inl = ends.plantInlet, riser = Math.max(0, (g - PL.inlet) - inl), base = inl - (PL.H - PL.inlet);
      // tanks sit in the ground: body below, only the access covers at ground level
      seg({ layer: "drain", group: "plant", label: `${PL.name}; inlet invert ${(inl / 1000 + S.datum.FFL_A).toFixed(2)}${riser > 20 ? `, ${Math.round(riser)} riser` : ""} (below ground; covers at ground level)`, p0: [x - PL.L / 2, y, g - 150], p1: [x + PL.L / 2, y, g - 150], b: PL.W, d: g - 150 - base, src: PL.src, status: "stated", ...Q(PL) });
      [-1, 0, 1].forEach(k => add({ layer: "drain", group: "plantLid", label: "Treatment plant access cover (600)", box: box(x + k * PL.L / 3, y, 600, 600, g - 150, g + 30), src: PL.src, status: "stated" }));
      plantInfo = { inlet: inl, riser, base };
      const PH = SDR.phosLite, [px, py] = PH.at, pg = landGL(px, py), pin = ends.plantInlet - (PL.outlet - PL.inlet) - 100;
      add({ layer: "drain", group: "plant", label: `${PH.name}; ${PH.drop} drop ASM (below ground)`, box: box(px, py, PH.d, PH.d, pin - PH.H + 400, pg - 150), src: PH.src, status: "assumed", ...Q(PH) });
      add({ layer: "drain", group: "plantLid", label: "Phos-Lite access cover", box: box(px, py, 600, 600, pg - 150, pg + 30), src: PH.src, status: "assumed" });
      if (SDR.pumpCh) { const PC = SDR.pumpCh, [cx, cy] = PC.at, cg = landGL(cx, cy); add({ layer: "drain", group: "plant", label: PC.name, box: box(cx, cy, PC.d, PC.d, ends.treated - PC.sump, cg + 50), src: PC.src, status: "assumed", ...Q(PC) }); } }
    // drainage field: stone trenches with the distribution pipe 100 below ground, under a 500 spoil mound
    const FD = SDR.field; if (FD) { const [cx, cy] = FD.chamber; chamber({ at: [cx, cy], name: "Distribution chamber (drainage field)", src: FD.src, q: FD.q }, 450, "foulCh");
      const pieces = (p, q, f) => { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1000)); for (let k = 0; k < n; k++) { const u = [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n], v = [p[0] + (q[0] - p[0]) * (k + 1) / n, p[1] + (q[1] - p[1]) * (k + 1) / n]; f(u, v, landGL(...u), landGL(...v), k); } };
      FD.trenches.forEach(([a, b2], i) => {
        pieces(a, b2, (u, v, gu, gv, k) => { seg({ layer: "drain", group: "fieldStone", label: `Drainage field trench ${i + 1}: ${FD.width} wide, stone ${FD.stoneBelowGL} below to ${FD.stoneAboveGL} above ground, perforated pipe 100 below ground`, p0: [...u, gu + FD.stoneAboveGL], p1: [...v, gv + FD.stoneAboveGL], b: FD.width, d: FD.stoneBelowGL + FD.stoneAboveGL, src: FD.src, status: "assumed", piece: k, ...Q(FD) });
          seg({ layer: "drain", group: "foulPipe", label: `Drainage field: 110 perforated distribution pipe, trench ${i + 1}`, p0: [...u, gu - FD.pipeBelowGL + 110], p1: [...v, gv - FD.pipeBelowGL + 110], b: 110, d: 110, src: FD.src, status: "assumed" }); });
        seg({ layer: "drain", group: "foulPipe", label: "Drainage field: 110 solid feed from the distribution chamber", p0: [cx, cy, landGL(cx, cy) - FD.pipeBelowGL + 110], p1: [...a, landGL(...a) - FD.pipeBelowGL + 110], b: 110, d: 110, src: FD.src, status: "assumed" }); });
      const [a1, b1] = FD.trenches[0], [a2, b2] = FD.trenches[1], mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], w = Math.hypot(a1[0] - a2[0], a1[1] - a2[1]) + FD.width + 2 * FD.moundSide;
      pieces(mid(a1, a2), mid(b1, b2), (u, v, gu, gv) => seg({ layer: "drain", group: "fieldMound", label: `Spoil mound over the drainage field, ${FD.mound} cover over the pipes`, p0: [...u, gu + FD.mound - FD.pipeBelowGL + 110], p1: [...v, gv + FD.mound - FD.pipeBelowGL + 110], b: w, d: FD.mound - FD.pipeBelowGL + 110, src: FD.src, status: "assumed" })); }
    // attenuation basin: a grassed strip along the contour (drawn as the stored water volume, top of bank to floor)
    if (BS) { const [ux, uy] = BS.dir, p0 = [BS.c[0] - ux * BS.l / 2, BS.c[1] - uy * BS.l / 2], p1 = [BS.c[0] + ux * BS.l / 2, BS.c[1] + uy * BS.l / 2];
      seg({ layer: "drain", group: "basin", label: `${BS.name}; floor ${(bFloor / 1000 + S.datum.FFL_A).toFixed(2)}`, p0: [...p0, bGL], p1: [...p1, bGL], b: BS.w, d: BS.depth, src: BS.src, status: "stated", ...Q(BS) }); }
    if (SDR.tanker) { const T = SDR.tanker, [x, y] = T.at, g = landGL(x, y); add({ layer: "drain", group: "tanker", label: `${T.name}; plant ${PL ? (Math.hypot(PL.at[0] - x, PL.at[1] - y) / 1000).toFixed(1) : "?"} m away`, box: box(x, y, 3000, 8000, g, g + 60), src: T.src, status: "assumed", ...Q(T) }); }
    const last = prof.filter(p => p.kind === "outfall").pop() || prof[prof.length - 1];
    drainInfo = { prof, ends, plant: plantInfo, bFloor, startInv: prof[0].i0, endInv: last.i1, outlet: last.i1 }; O_drain = drainInfo; }
  let touched = new Set(); const by = g => { touched.add(g); return M.filter(m => m.group === g && !m.noStone); }; // noStone: the no-stone alternative, shown in the viewer only
  const sum = (a, f) => a.reduce((s, m) => s + f(m), 0);
  const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const exA = sum(by("pad1200"), m => 1.44 * SB.formationBelowGL / 1000) + sum(by("pad600"), m => 0.36 * SB.formationBelowGL / 1000);
  const exB = sum(by("strip"), m => (m.box[3] - m.box[0]) * (m.box[4] - m.box[1]) / 1e6 * (m.gl - m.form) / 1000);
  const T = [];
  const row = (phase, layer, item, spec, qty, unit, waste, src, status, note = "") => { T.push({ phase, layer, item, spec, qty: r(qty), unit, waste, order: r(qty * (1 + waste / 100)), src, status, note, groups: layer === "Check" ? [] : [...touched] }); touched = new Set(); };
  const lenList = g => { const c = {}; by(g).forEach(m => { const k = Math.ceil(m.len / 100) * 100; c[k] = (c[k] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[0] - a[0]).map(([k, n]) => `${n}×${(k / 1000).toFixed(1)}m`).join(", "); };
  const vB = gr => sum(by(gr).filter(m => m.phase !== "A"), vol), aB = gr => sum(by(gr).filter(m => m.phase !== "A"), area);
  const faceArea = gr => sum(by(gr), m => m.len * m.h / 1e6);

  // ---- Phase A ----
  if (regradeCut > 0.05) row("A", "Site", "Regrade west of Phase A (Phase A alone)", `strip along the west wall lowered to ≤ ${RG.maxZ} (150+ below the sole plate), ${RG.apron} wide, bank 1:${RG.bank}`, regradeCut, "m³ (solid)", 25, RG.src, "assumed", `${regradeCut.toFixed(1)} m³ cut from the existing ground; spoil reused on site`);
  if (by("pad1200").length + by("pad600").length) row("A", "Site", "Excavation – Phase A pads", `to ${SB.formationBelowGL}mm below existing GL`, exA, "m³ (solid)", 25, "GI 1.0m min", "assumed", "Bulking 25% in order qty");
  row("A", "Site", "Reduce level under Phase A floor", `to ${-voidZ}mm below FFL A (min ${SB.minVoid} void)`, digVol, "m³", 25, "GA801 'pad to be lowered'", "assumed", `${r(digArea, 1)} m² of footprint`);
  row("A", "Site", "Pads 1200×1200×450", "GEN1 mass concrete", sum(by("pad1200"), vol), "m³", 5, SB.pad1200.src, "drawn", `${by("pad1200").length} No.`);
  row("A", "Site", "Pads 600×600×450 (posts)", "GEN1 mass concrete", sum(by("pad600"), vol), "m³", 5, SB.pad600.src, "drawn", `${by("pad600").length} No.`);
  row("A", "Site", "Brick piers under ground beams", "Frost-resistant brick, M12/NHL5 mortar", sum(by("pier"), vol) * SB.brickPerM3, "bricks", 10, S.piers.src, "drawn", `${by("pier").length} No., heights ${r(Math.min(...by("pier").map(m => m.h)) / 1000)}–${r(Math.max(...by("pier").map(m => m.h)) / 1000)} m`);
  row("A", "Site", "Brick piers 215×215 (posts)", "as above", sum(by("postpier"), vol) * SB.brickPerM3, "bricks", 10, S.posts.src, "drawn", `${by("postpier").length} No.`);
  row("A", "Site", "DPC to pier tops", "", by("pier").length + by("postpier").length, "No.", 0, "ASM", "assumed");
  if (STRIPS) { const ST = FA.strip, W = FA.wall, L = FA.loads, runs = by("astrip").filter(m => !m.wing), wings = by("astrip").filter(m => m.wing);
    const runLen = sum(runs, m => m.len) / 1000, exS = sum(by("astrip"), m => (m.box[3] - m.box[0]) * (m.box[4] - m.box[1]) / 1e6 * Math.max(0, m.gl - m.form) / 1000);
    let steps = 0; FA.runs.forEach(R => { const rs = runs.filter(m => m.run === R.id); for (let i = 1; i < rs.length; i++) if (rs[i].form !== rs[i - 1].form) steps++; });
    row("A", "Site", "Excavation – Phase A strips (stepped)", `${ST.b} wide (north ${ST.b + ledOf(FA.runs.find(q => q.id === "N"))}) to ${SB.formationBelowGL} below GL, ${ST.stepRound} steps`, exS, "m³ (solid)", 25, FA.src, "assumed", `${r(runLen, 1)} m of trench, ${steps} steps, ${wings.length} post wings`);
    row("A", "Site", TF ? `Strip A trench fill ${ST.b} wide, to ${ST.topBelowGL} below ground` : `Strip A ${ST.b}×${ST.h} C25/30`, (ST.mix[ST.type] || ST.mix), sum(by("astrip"), vol), "m³", 5, ST.src, "assumed", `${r(runLen, 1)} m run + ${wings.length} post wings` + (FA.facing ? `; ${FA.facing.runs.join(", ")} ${ST.b + ledOf(FA.runs.find(q => q.id === "N"))} wide incl. ${ledOf(FA.runs.find(q => q.id === "N"))} ledge for the stone facing` : ""));
    row("A", "Site", "A142 mesh (A strips)", TF ? "across each step in the trench fill" : "bottom of strip, 50 cover, 200 laps", TF ? steps * ST.meshPerStep / 1000 * (ST.b + 200) / 1000 : sum(by("astrip"), m => (m.box[3] - m.box[0]) * (m.box[4] - m.box[1]) / 1e6), "m²", 15, ST.src, "assumed", "");
    row("A", "Site", "Trench blockwork (A strip walls)", W.below, sum(by("ablock"), m => m.area), "m²", 5, W.src, "assumed", "strip to ground");
    row("A", "Site", "Dense blockwork 2×140 (A strip walls)", W.above, sum(by("ablockD"), m => m.area), "m²", 5, W.src, "assumed", "ground to DPC");
    if (by("afaceblk").length) row("A", "Site", "Dense blockwork 140 under the stone facing", FA.facing.leaf.name, sum(by("afaceblk"), m => m.area), "m²", 5, FA.facing.src, "assumed", "north wall, strip to 150 below ground");
    { const fa = sum(M.filter(m => m.facing), m => m.face || 0); if (fa > 0) row("A", "Site", "Stainless wall ties (stone facing)", `${FA.facing.ties}/m², into the block wall`, Math.ceil(fa * FA.facing.ties), "No.", 10, FA.facing.src, "assumed", `${r(fa, 1)} m² of facing`); }
    if (by("apier").length) row("A", "Site", "Post piers bonded into the north wall", FA.postWing.pier.name, sum(by("apier"), vol), "m³", 5, FA.postWing.pier.src, "assumed", `${by("apier").length} No.`);
    row("A", "Site", "DPC 300 (A strip walls)", "under the wall plates", sum(M.filter(m => m.adpc), m => m.len) / 1000, "m", 10, "ASM", "assumed", "");
    row("A", "Structure", "Wall plates (A strips)", FA.plate.name, sum(by("aplate"), m => m.len) / 1000, "m", 10, FA.plate.src, "assumed", "");
    row("A", "Structure", "Rim boards (A floor edges)", FA.rim.name, sum(by("arim"), m => m.len) / 1000, "m", 10, FA.rim.src, "assumed", "");
    const ventLen = FA.runs.filter(R => R.id === "S" || R.id === "N").reduce((t, R) => t + (R.w1 - R.w0), 0) / 1000, net = (S.floor.plinth && S.floor.plinth.vents && S.floor.plinth.vents.net) || 6500, nV = Math.ceil(ventLen * FA.vents.perM / net / 2) * 2;
    row("A", "Site", "Airbricks / periscope vents (A strip walls)", "south and north walls, cross-ventilating the void", nV, "No.", 0, FA.vents.src, "assumed", `${net} mm² net each`);
    // bearing check per strip (characteristic loads, per m run)
    const RA = S.roofA, posts = S.deck.beamS.y, dk = S.deck.south, wallH = (S.context.wallH + F.joistDepth + finishT) / 1000, cos = Math.cos(RA.pitch * Math.PI / 180);
    const roofQ = L.roofDead / cos + L.snow, floorQ = L.floorDead + L.floorImposed + L.partitions, spanS = (mS - sIn) / 1000, spanN = (nIn - mN) / 1000;
    FA.runs.forEach(R => { const rs = runs.filter(m => m.run === R.id), wl = [...by("ablock"), ...by("ablockD")].filter(m => m.run === R.id);
      const blk = wl.reduce((t, m) => t + (m.kind === "below" ? W.aircrete : W.dense) * W.t / 1000 * m.h / 1000 * m.len, 0) / Math.max(1, sum(rs, m => m.len));
      const isE = R.id === "E", Srun = FA.runs.find(q => q.id === "S"), Nrun = FA.runs.find(q => q.id === "N"), de = S.deck.east;
      const roofT = R.id === "S" ? (RA.ridgeY - (R.at + posts) / 2) / 1000 : R.id === "N" ? (RA.rafters.y1 - RA.ridgeY) / 1000 : 0;
      const floorT = R.id === "S" ? spanS / 2 : R.id === "N" ? spanN / 2 : isE ? L.edgeFloorTrib : (spanS + spanN) / 2 * L.contFactor, deckT = R.id === "S" ? (dk.y1 - dk.y0) / 2000 : isE ? (de.x1 - de.x0) / 2000 : 0;
      const gableH = (S.context.wallH + (RA.topAtRidge - S.context.wallH) / 2 + F.joistDepth + finishT) / 1000;
      const ridgeEnd = isE ? roofQ * ((Nrun.at - Srun.at) / 2000) * ((S.frame.lengthX - Math.max(...RA.intTruss.at.map(t => t.x))) / 2000) : 0; // kN at the gable post
      const led = ledOf(R), bW = ST.b + led, fillH = sum(rs, m => (m.box[5] - m.box[2]) * m.len) / Math.max(1, sum(rs, m => m.len));
      const fac = M.filter(m => m.run === R.id && (m.facing || m.group === "afaceblk")).reduce((t, m) => t + (m.facing ? 22 * FA.facing.t : W.dense * FA.facing.leaf.t) / 1000 * (m.h || 0) / 1000 * m.len, 0) / Math.max(1, sum(rs, m => m.len));
      const parts = { "stone facing": fac, roof: roofQ * roofT, wall: R.id === "M" ? 0 : L.wallDead * (isE ? gableH : wallH), "ridge end": ridgeEnd / (L.ridgeSpread / 1000), floor: floorQ * floorT, deck: (L.deckDead + L.deckImposed) * deckT, blockwork: blk, [TF ? "trench fill" : "strip"]: bW * (TF ? fillH : ST.h) / 1e6 * L.concrete };
      const w = Object.values(parts).reduce((a, b) => a + b, 0), q = w / (bW / 1000);
      row("A", "Check", `Bearing pressure, ${R.name.toLowerCase()} strip`, `${r(w, 1)} kN/m on ${bW} wide`, q, "kPa", 0, L.src, "assumed", `of ${L.allow} allowable (${Math.round(q / L.allow * 100)}%): ` + Object.entries(parts).filter(([, v]) => v > 0.05).map(([k, v]) => `${k} ${r(v, 1)}`).join(", ")); });
  }
  if (SDR && drainInfo) { const C = SDR.cutoff, pr = drainInfo.prof, len = k => pr.filter(p => p.kind === k).reduce((t, p) => t + p.L, 0) / 1000;
    const st = by("drainStone"), digV = sum(st, m => m.len / 1000 * C.trench / 1000 * m.dig / 1000), stoneV = sum(st, m => m.len / 1000 * C.trench / 1000 * (m.dig - C.cap) / 1000), fallTxt = `invert ${(S.datum.FFL_A + drainInfo.startInv / 1000).toFixed(2)} → ${(S.datum.FFL_A + drainInfo.ends.cutoff / 1000).toFixed(2)} m AOD, then the carrier`;
    row("A", "Drainage", "Excavation – cut-off drain trench", `${C.trench} wide, ${C.depth} min deep${C.endDepth ? ` (${C.endDepth} at the rill end)` : ""}, ≥ 1:${Math.round(1 / C.minFall)} fall`, digV, "m³ (solid)", 25, C.src, "assumed", `${r(len("cutoff"), 1)} m; ${fallTxt}`);
    row("A", "Drainage", "Perforated drain pipe 110 (cut-off drain)", "110 twinwall perforated, on 50 stone bed", len("cutoff"), "m", 5, C.src, "assumed", "");
    row("A", "Drainage", "Clean stone 20-40 (cut-off drain)", "single-size washed, to 150 below ground", stoneV, "m³", 10, C.src, "assumed", `≈ ${r(stoneV * 1.6, 1)} t`);
    row("A", "Drainage", "Geotextile wrap (cut-off drain)", "non-woven filter fabric, lapped 300 at the top", len("cutoff") * (2 * (C.depth + C.bed) / 1000 + C.trench / 1000 + 0.3), "m²", 15, C.src, "assumed", "");
    const runLen = id => len(id), R = id => SDR.runs.find(q => q.id === id), trenchV = ids => sum(pr.filter(p => ids.includes(p.kind)), p => p.L / 1000 * 0.45 * Math.max(0, (p.g0 + p.g1 - p.i0 - p.i1) / 2 + 100) / 1000);
    if (SDR.cutoff.crossing) row("A", "Drainage", "Trafficked crossing slab over the cut-off drain", SDR.cutoff.crossing.name, SDR.cutoff.crossing.len / 1000 * (C.trench + 600) / 1000 * 0.15, "m³", 5, SDR.cutoff.crossing.src, "assumed", "C25/30 + A142, under the drive (D7)");
    if (rillInfo) { const RI = rillInfo, RLs = S.garden.rill, NS = RLs.north, SS = RLs.south, L = RI.L / 1000, gm = (RI.g0 + RI.g1) / 2, footZ = (RI.bed0 + RI.bed1) / 2 - RLs.bed - RLs.footing, AOD = v => (S.datum.FFL_A + v / 1000).toFixed(2);
      const wide = RLs.inner + NS.wall + SS.wall + 400, hN = (RI.seatZ - NS.cap.t - footZ) / 1000, hS = (RI.kerbZ - SS.cap.t - footZ) / 1000, hE = (RI.seatZ - NS.cap.t - footZ) / 1000, wE = (RLs.inner + NS.wall + SS.wall) / 1000;
      row("A", "Landscape", "Stone rill: excavation", `${wide} wide (200 working room each side)`, L * wide / 1000 * (gm - footZ) / 1000, "m³ (solid)", 25, RLs.src, "assumed", `${r(L, 1)} m long; water ${AOD(RI.wl)} m AOD, ${Math.round(gm - RI.wl)} below the courtyard and ${Math.round(RI.seatZ - RI.wl)} below the seat (D12)`);
      row("A", "Landscape", "Stone rill: Herefordshire stone walling", `${NS.name} ${NS.wall} thick, ${SS.name} ${SS.wall} thick, ends ${RLs.ends.wall}; lime mortar`, L * (hN * NS.wall + hS * SS.wall) / 1000 + 2 * wE * hE * RLs.ends.wall / 1000, "m³", 10, RLs.src, "assumed", `seat ${AOD(RI.seatZ)} m AOD (level), kerb ${AOD(RI.kerbZ)}`);
      row("A", "Landscape", "Stone rill: sawn stone caps", `seat ${NS.cap.w} x ${NS.cap.t}; kerb ${SS.cap.w} x ${SS.cap.t}; ends`, 2 * L + 2 * wE, "m", 10, RLs.src, "assumed", "long sawn lengths, level");
      row("A", "Landscape", "Stone rill: lime-concrete bed and footings", `${RLs.bed} bed + ${RLs.footing} footings`, L * ((RLs.inner * RLs.bed) + (NS.wall + SS.wall + 200) * RLs.footing) / 1e6, "m³", 5, RLs.src, "assumed", "bed laid with flat stones; plugged drain-down");
      row("A", "Drainage", "Solid drain pipe 110 (cut-off drain into the rill)", R("rillFeed").name, runLen("rillFeed"), "m", 5, R("rillFeed").src, "assumed", ""); }
    if (driveArea) row("A", "Landscape", "Gravel drive and turning head", S.garden.drive.build, driveArea, "m²", 10, S.garden.drive.src, "assumed", `${r(driveArea * 0.15, 1)} m³ Type 1 + ${r(driveArea * 0.02 * 1.6, 1)} t chippings (20 mm)`);
    if (S.garden && S.garden.planting && S.garden.planting.on) { const PT = S.garden.planting; row("A+B", "Landscape", "Trees (PLAN proposed, round the house)", "young whips (grown on or bought small), species per PLAN SD 1001", PT.trees.length, "No.", 0, PT.src, "assumed", "deer protection (1.5 m+ shelters)");
      row("A+B", "Landscape", "Orchard trees (PLAN new orchard)", "maiden fruit trees per PLAN SD 1001", PT.orchard.length, "No.", 0, PT.src, "assumed", "deer protection");
      row("A+B", "Landscape", "Planting beds (shrubs, grasses, perennials)", "per PLAN SD 1001", bedArea, "m²", 0, PT.src, "assumed", ""); }
    row("A", "Drainage", "Rodding eyes (cut-off drain)", "110 rodding eye with cover", by("rodEye").length, "No.", 0, C.src, "assumed", "ends and corner");
    row("A", "Drainage", (rillInfo ? "Solid drain pipe 110 (rill outlet to the outfall)" : "Solid drain pipe 110 (cut-off drain to the outfall)"), R("carrier").name, runLen("carrier"), "m", 5, R("carrier").src, "assumed", "joins below the flow control (D6)");
    row("A", "Drainage", "uPVC 110 roof-water collector", R("roof").name, runLen("roof"), "m", 5, R("roof").src, "assumed", "plus gullies and branches from each downpipe (not drawn)");
    row("A", "Drainage", "Solid pipe 150 (flow control to outfall headwall)", R("outfall").name, runLen("orifice") + runLen("outfall"), "m", 5, R("outfall").src, "assumed", `outfall invert ${r(drainInfo.endInv / 1000 + S.datum.FFL_A)} m AOD (D5)`);
    row("A", "Drainage", "Excavation – surface-water pipe trenches", "450 wide, backfilled", trenchV(["rillFeed", "carrier", "roof", "orifice", "outfall"]), "m³ (solid)", 25, "ASM", "assumed", "");
    { const BS = SDR.basin; row("A", "Drainage", "Attenuation basin: excavation", `${BS.l / 1000} x ${BS.w / 1000} m x ${BS.dig} deep, topsoil kept and ${BS.topsoil} put back, seeded`, BS.l * BS.w * BS.dig / 1e9, "m³ (solid)", 25, BS.src, "stated", `${r(BS.l * BS.w * BS.depth / 1e9, 1)} m³ working volume (H+H counts the full 0.5 m; ≥23.95)`); }
    row("A", "Drainage", "Protected orifice flow-control chamber 2 l/s", SDR.orificeCh.name, 1, "No.", 0, SDR.orificeCh.src, "stated", "manufacturer-designed");
    row("A", "Drainage", "Mitred concrete headwalls", "basin inlet and ditch outfall", (SDR.headwalls || []).length, "No.", 0, "H+H", "stated", "");
    row("A", "Drainage", "Inspection chambers 450 (surface water)", "preformed uPVC BS EN 7158", by("chamber").length, "No.", 0, "H+H", "assumed", "incl. the junction chambers");
    row("A+B", "Drainage", "Package treatment plant + Phos-Lite P1", `${SDR.plant.name}; ${SDR.phosLite.name}`, 1, "set", 0, SDR.plant.src, "stated", (drainInfo.plant && drainInfo.plant.riser > 20 ? `${Math.round(drainInfo.plant.riser)} riser; ` : "") + "gravity outlet (D1); 230 V + water (D10)");
    row("A+B", "Drainage", "uPVC 110 foul drain (house to plant to field)", R("foul").name, runLen("foul") + runLen("treated") + runLen("effluent"), "m", 5, R("foul").src, "assumed", "internal runs to the exits not included");
    row("A+B", "Drainage", "Excavation – foul pipe trenches", "450 wide, backfilled", trenchV(["foul", "treated", "effluent"]), "m³ (solid)", 25, "ASM", "assumed", "");
    { const FD = SDR.field, tl = sum(FD.trenches, ([a, b2]) => Math.hypot(b2[0] - a[0], b2[1] - a[1])) / 1000;
      row("A+B", "Drainage", "Drainage field trenches", FD.name, tl, "m", 0, FD.src, "stated", `${r(tl * FD.width / 1000, 1)} m² (≥37 m²) (D3)`);
      row("A+B", "Drainage", "Drainage field stone 20-40 + perforated 110 + geotextile", `${FD.width} wide, ${FD.stoneBelowGL + FD.stoneAboveGL} deep (ASM)`, tl * FD.width / 1000 * (FD.stoneBelowGL + FD.stoneAboveGL) / 1000, "m³", 10, FD.src, "assumed", `${r(tl, 1)} m perforated pipe`);
      row("A+B", "Drainage", "Spoil mound over the drainage field", `${FD.mound} cover`, sum(by("fieldMound"), m => m.len / 1000 * (m.b / 1000) * FD.mound / 1000) * 0.75, "m³", 0, FD.src, "assumed", "from site spoil (foundations, basin)");
      row("A+B", "Drainage", "Inspection / distribution chambers (foul)", "preformed uPVC", by("foulCh").length, "No.", 0, "H+H", "assumed", ""); } }
  S.groundBeams.filter(b => !STRIPS || FA.keepBeams.includes(b.id)).forEach(b => row("A", "Structure", `Ground beam ${b.id}`, b.name, (b.to - b.from) / 1000 * (b.b === 180 ? 2 : 1), "m (per ply)", 0, b.src, "drawn", `${b.b === 180 ? "2 plies × " : ""}${r((b.to - b.from) / 1000)} m – splices not given`));
  row("A", "Structure", "Floor joists S bay @400", `${F.joistDepth}×${F.joistB} engineered I-joist`, sum(by("joist").filter(m => m.bay === "south"), m => m.len) / 1000, "m", 0, F.southBay.src, "drawn", `33 × ${r(mS - sIn)} mm`);
  row("A", "Structure", "Floor joists N bay @600", `${F.joistDepth}×${F.joistB} engineered I-joist`, sum(by("joist").filter(m => m.bay === "north"), m => m.len) / 1000, "m", 0, F.northBay.src, "drawn", `${by("joist").filter(m => m.bay === "north").length} × ${r(nIn - mN)} mm`);
  row("A", "Structure", "Joist hangers (full depth)", `I-joist hanger ${F.joistB}/${F.joistDepth}; doubles ${2 * F.joistB}/${F.joistDepth}`, STRIPS ? 0 : by("joist").length * 2, "No.", 5, "Jengo note 23", "drawn");
  row("A", "Structure", "Noggins / blocking", `${F.joistDepth} I-joist offcut or solid (TBC)`, sum(by("noggin"), m => m.len) / 1000, "m", 10, F.noggins.src, "drawn-rule", `${by("noggin").length} pieces`);
  row("A", "Structure", "Deck joists", "150×50 C18", sum(by("deckjoist"), m => m.len) / 1000, "m", 10, D.joist.src, "drawn", `${by("deckjoist").length} No.`);
  row("A", "Structure", "Deck beams", "200×100 C18", sum(by("deckbeam"), m => m.len) / 1000, "m", 5, D.beam.src, "drawn");
  row("A", "Structure", "Posts", "150×150 C18 / Douglas fir", sum(by("post"), m => m.len) / 1000, "m", 5, S.posts.src, "drawn", `${by("post").length} No., up to eaves beam / truss tie / cantilever arm`);
  const insVol = sum(by("insul"), vol) - sum(by("joist"), m => m.len * F.joistB * F.joistDepth / 1e9) * 0.55;
  row("A", "Skin", "Floor insulation", F.insulation.short, insVol, "m³", 10, F.insulation.src, "assumed", `${r(insVol, 1)} m³ between the joists (fill TBC: Warmcel would be about ${Math.round(insVol * F.insulation.density)} kg at ${F.insulation.density} kg/m³)`);
  row("A", "Skin", "Board under joists", "12 cement-bonded particleboard + Solitex Plus", sum(by("underside"), area), "m²", 10, F.underside.src, "drawn", "membrane same area + laps");
  row("A", "Skin", "Airtight floor deck", "12 Propassiv, all joints taped", sum(by("deckboard"), area), "m²", 8, F.build[2].src, "drawn");
  row("A", "Space plan", "Floor service battens", "38x50 @400 (direction ASM)", sum(by("fbatten"), m => m.len) / 1000, "m", 10, F.build[1].src, "drawn-rule");
  row("A", "Skin", "External decking", "20 Chestnut or Douglas fir, gapped/falls", sum(by("deckboards"), area), "m²", 10, D.boardSrc, "drawn");
  row("A", "Site", "Ground cover under floor", "compacted gravel, ground laid to fall (75 ASM)", 13.197 * 8.678 * 0.075, "m³", 10, "FA DD100", "drawn", "≈115 m² × 75 mm");
  if (F.plinth) { const P = F.plinth, T = P.t, fa = by("pstone").reduce((s, m) => s + (m.face || 0), 0);
    if (by("flashing").some(m => m.phase !== "B")) row("A", "Skin", "Stone skirt top: metal flashing (north, under the house wall)", "folded metal (black), drip on the outside, as Phase B", sum(by("flashing").filter(m => m.phase !== "B"), m => m.len || 0) / 1000, "m", 10, P.flashing.src, "stated", "elsewhere the top is the deck-board shelf");
    if (by("skirtCap").length) row("A", "Skin", "Stone skirt top: deck-board shelf", "deck boards as the deck, on battens over a hidden flashing/DPC, falling outwards", sum(by("skirtCap"), m => m.len || 0) / 1000, "m", 10, P.cap.src, "stated", `≈${r(sum(by("skirtCap"), m => (m.len || 0) * Math.abs((m.box[3] - m.box[0]) * (m.box[4] - m.box[1]) / Math.max(m.box[3] - m.box[0], m.box[4] - m.box[1])) / 1e6), 1)} m² of boards`);
    row("A", "Site", "Excavation – skirt footing trench (option, G-45)", `${P.footing.b} wide, footing top ${P.footing.topBelowGL} below ground`, sum(by("pstrip"), m => m.len * P.footing.b * (P.footing.d + P.footing.topBelowGL)) / 1e9, "m³ (solid)", 0, P.footSrc, "assumed", `${r(sum(by("pstrip"), m => m.len) / 1000, 1)} m of trench`);
    row("A", "Site", "Skirt wall footing", `${P.footing.b}x${P.footing.d} paving slab or small strip, top ${P.footing.topBelowGL} below ground`, sum(by("pstrip"), vol), "m³", 5, P.footSrc, "assumed", `${r(sum(by("pstrip"), m => m.len) / 1000, 1)} m run`);
    const ev = by("pstone").reduce((s, m) => s + (m.vol || (m.face || 0) * T / 1000), 0), bv = by("pbase").reduce((s, m) => s + (m.vol || 0), 0), bl = sum(by("pbase").filter(m => /^Skirt/.test(m.label)), m => m.len) / 1000;
    if (P.material !== "earth blocks") row("A", "Skin", "Plinth Herefordshire stone skirt (option, G-45)", "300 thick rubble stone, NHL lime mortar, footing to underside of deck/floor", ev, "m³", 10, P.stoneSrc || P.src, "stated", `${r(fa, 1)} m² face`);
    else row("A", "Skin", "Plinth earth-block skirt (option, G-45)", "300 thick, two stabilised earth blocks wide, earth-lime mortar, base course to underside of deck/floor", ev, "m³", 10, P.earthSrc || P.src, "assumed", `${r(fa, 1)} m² face`);
    if (bv > 0) row("A", "Skin", "Plinth skirt stone base course (option, G-45)", "300 wide stone base 200 above ground, DPC on top", bv, "m³", 10, P.src, "assumed", `${r(bl, 1)} m run`);
    row("A", "Skin", "Plinth vents", "215x140 stainless louvre + 3 mm mesh", by("pvent").length, "No.", 0, P.vents.src, "assumed", "net ≈" + by("pvent").length * P.vents.net + " mm²");
    if (by("hatch").length) row("A", "Skin", "Plinth access door", "steel, lockable", by("hatch").length, "No.", 0, P.hatch.src, "stated", ""); }
  else row("A", "Skin", "Plinth fascia", "Medite Tricoya Extreme, painted, + SS insect mesh", 13.497 * 2 + 9.278 + 2.62, "m", 10, "FA DD100", "drawn", "exposed perimeter; height varies with ground");
  row("A", "Space plan", "Solid ash flooring", "20mm (less the concrete-look areas)", sum(by("finish"), area) - M.filter(m => m.group === "floorConc" && m.phase === "A").reduce((s, m) => s + m.area, 0), "m²", 10, F.build[0].src, "stated");
  row("A", "Space plan", "Concrete-look floor (kitchen + bathrooms)", "microcement / polished screed, 20mm zone", M.filter(m => m.group === "floorConc" && m.phase === "A").reduce((s, m) => s + m.area, 0), "m²", 10, S.interior.concreteFloors.src, "assumed");
  // ---- Phase B (foundations cast now; rest later) ----
  row("B now", "Site", "Excavation – Phase B strip (stepped)", `to ${SB.formationBelowGL}mm below GL, ${PB.stepRound} steps`, exB, "m³ (solid)", 25, "GI 1.0m min", "assumed", `${stripSteps} steps in the strip`);
  row("B now", "Site", "Strip 750×450 (cast with A)", "GEN1 mass concrete", sum(by("strip"), vol), "m³", 5, st.src, "drawn", `${r(sum(by("strip"), m => m.len) / 1000, 1)} m run incl. north extension`);
  row("B now", "Site", "Celcon thermal block to FFL B", "2 × 100 Celcon 3.6N leaves (W, S, N sides)", faceArea("bcelcon"), "m² face", 5, PB.dd101.src, "drawn", `≈${Math.round(faceArea("bcelcon") * 10)} blocks 440×215`);
  row("B now", "Site", "EPS core between Celcon leaves", "120 EPS (grade TBC)", vB("bcore"), "m³", 10, PB.dd101.src, "drawn");
  row("B now", "Site", "Dense blockwork below ground (outer leaf)", "200 dense concrete block, frost-resistant mortar", faceArea("bstone"), "m² face", 5, PB.dd101.src + "; Omar: no stone below ground", "stated", "Herefordshire stone starts at ground level (wall stage)");
  row("B now", "Site", "East wall masonry (shared with A)", "365 outer skin + 100 thermal block (Jengo)", faceArea("bskin") + faceArea("bblock"), "m² face", 5, PB.blockSrc, "drawn", "incl. internal 100 blocks (G-22) and A's west wall block");
  row("B now", "Site", "Level platform round Phase B – cut", `to ${(S.datum.FFL_A + PF.z / 1000).toFixed(3)} m AOD, ${PF.apron / 1000} m apron W/S/N, ${PF.terrace && PF.terrace.on ? `then 1 in ${PF.terrace.grade} out to the cut-off drain W and S, 1:${PF.terrace.bank} bank above it, 1:${PF.batter} batter N` : `1:${PF.batter} batters`}`, pCut, "m³ (solid)", 25, PF.src, "assumed", "mostly west of B; no retaining wall assumed (G-25)");
  row("B later", "Site", "Level platform round Phase B – fill", "site-won from the cut, compacted in layers", pFill, "m³", 10, PF.src, "assumed", "mostly east and south of B; held back while Phase A stands alone so no fill sits against its temporary west wall (Omar 27 Dec); net cut/fill " + r(pCut - pFill, 1) + " m³");
  row("B now", "Site", "Reduce level inside Phase B footprint", "to slab formation (under hardcore)", bCut, "m³ (solid)", 25, "FA DD101", "assumed", bFill > 0.05 ? `${r(bFill, 1)} m³ fill where ground is below formation` : "");
  row("B later", "Space plan", "Concrete screed, ground floor B", `${PB.screed.t} sand-cement on slab, UFH pipes cast in (ASM)`, vB("bscreed"), "m³", 5, PB.screed.src, "stated", `${r(aB("bscreed"), 1)} m²`);
  row("B later", "Site", "Hardcore 150", "to SE spec", vB("bhardcore"), "m³", 10, PB.slab.src, "later");
  row("B later", "Site", "Sand blinding 50", "", vB("bsand"), "m³", 10, PB.slab.src, "later");
  row("B later", "Skin", "EPS70 under slab 250", "Jabfloor HP EPS70, 0.033 W/mK (you'd said 200 PIR)", aB("beps"), "m²", 5, PB.slab.src, "later");
  row("B later", "Skin", "DPM 1200g", "later", aB("bdpm") * 1.15, "m²", 10, PB.slab.src, "later", "+15% laps/upstands");
  row("B later", "Structure", "RC slab 150 RC20/25 + A193", "top = FFL B − screed", vB("bslab"), "m³", 5, PB.slab.src, "later", `${r(aB("bslab"), 1)} m² A193 mesh`);
  row("B later", "Structure", "First-floor joists 300 metal-web", "300×72 (JV) or 300×47 (JC)", sum(by("ffjoist"), m => m.len) / 1000, "m", 5, PB.ffJoists.src, "drawn", `${by("ffjoist").length} pieces; walls not modelled yet`);
  // ---- Walls (Phase A) ----
  const byA = g => by(g).filter(m => m.phase !== "B");
  { const ar = gr => sum(byA(gr), m => m.area || 0), Wl = S.walls;
    row("A", "Structure", "Wall studs, plates, cripples", "90x38 C16", sum(byA("wstud").concat(byA("wplate")), m => m.len) / 1000, "m", 10, Wl.src, "drawn-rule", `${byA("wstud").length} studs + ${byA("wplate").length} plates; see Cutting list`);
    row("A", "Structure", "Wall lintels", "2 per leaf, 100x45 (N) / 150x45 (S, E) C24", sum(byA("wlintel"), m => m.len) / 1000, "m", 5, "Jengo dwg 1002", "drawn", `${byA("wlintel").length} pieces`);
    row("A", "Structure", `Ply gussets ${WD}x150x12`, "both faces, @750 vertical", byA("gusset").length * Wl.gusset.faces, "No.", 5, Wl.gusset.src, "drawn-rule");
    row("A", "Skin", "Plywood sheathing 12", "structural ply (your choice)", ar("wply"), "m²", 10, Wl.layersOut[0].src, "stated", `≈${Math.ceil(ar("wply") * 1.1 / 2.977)} sheets 2440x1220; vapour check G-33`);
    row("A", "Skin", "Breather membrane", "Solitex Fronta, taped", ar("wply") * 1.1, "m²", 10, Wl.layersOut[1].src, "drawn");
    row("A", "Skin", "Cladding battens + counter battens", "38x50 + 38x50 treated? (untreated larch: battens TBC)", ar("wclad") / 0.6 * 2, "m", 10, Wl.layersOut[2].src, "drawn-rule", "both layers @600");
    row("A", "Skin", "Larch cladding", "untreated larch, vertical", ar("wclad"), "m²", 15, Wl.layersOut[4].src, "stated", "net of openings");
    { const arW = sum(byA("wins").filter(m => !m.temp), m => m.area || 0), arT = sum(byA("wins").filter(m => m.temp), m => m.area || 0);
      row("A", "Skin", "Wall insulation", `Warmcel ${WD}`, arW * WD / 1000 * Wl.warmcelDensity * 0.93, "kg", 10, "Folia DD100 / BA", "drawn", `${r(arW * WD / 1000 * 0.93, 1)} m³ (7% timber) @ ${Wl.warmcelDensity} kg/m³ (density assumed)`);
      if (arT) row("A", "Skin", "Temporary west wall insulation", `${Wl.Atemp.insulation}, ${WD} (e.g. 140 + 140 + 40)`, arT, "m²", 10, Wl.Atemp.insSrc, "assumed", `${r(arT, 1)} m² of wall at ${WD} deep, ${r(arT * WD / 1000 * 0.93, 1)} m³; Phase A alone only, reused in Phase B`); }
    row("A", "Skin", "Airtight board inside", "12 Smartply Propassiv, taped", ar("wpro"), "m²", 10, Wl.layersIn[0].src, "drawn", `≈${Math.ceil(ar("wpro") * 1.1 / 2.977)} sheets`);
    row("A", "Space plan", "Service battens inside", "50 batten zone @600", ar("wpro") / 0.6, "m", 10, Wl.layersIn[1].src, "drawn-rule"); }
    { const units = []; Object.values(S.walls.A).forEach(w => w.openings.forEach(o => o.units.forEach(u => units.push(u))));
      const byPos = {}; units.forEach(u => { const k = u.pos; byPos[k] = byPos[k] || { u, n: 0 }; byPos[k].n++; });
      Object.values(byPos).sort((a, b) => a.u.pos - b.u.pos).forEach(({ u, n }) => row("A", "Skin", `Window/door pos ${u.pos}`, `${u.w}x${u.h} ${u.name}`, n, "No.", 0, "Idealcombi 562436-1", u.asm ? "drawn/assumed" : "drawn", u.asm || "triple glazed; Idealcombi supplies"));
      row("A", "Skin", "External sills", "black aluminium, 30 projection", sum(byA("sillOut"), m => m.len) / 1000, "m", 10, "ASM", "assumed");
      row("A", "Skin", "Reveal linings", "12.5 plywood, behind the frame", sum(byA("reveal"), m => m.area), "m²", 15, "Jengo dwg note", "drawn", `${byA("reveal").length} pieces; window fixings 'TBC by window supplier'`);
      row("A", "Skin", "Glazed area (check)", "triple glazing, visible lites", sum(byA("glass"), m => m.area), "m²", 0, "Idealcombi 562436-1", "drawn", "for energy model / overheating"); }

  // ---- Roof structure ----
  const roofRow = (ph, grp, filt, item, spec, src, note = "") => { const ms = by(grp).filter(filt); if (!ms.length) return; row(ph, "Structure", item, spec, sum(ms, m => m.len) / 1000, "m", 5, src, ms.some(m => m.status === "assumed") ? "drawn/assumed" : "drawn", `${ms.length} pieces${note ? "; " + note : ""}`); };
  roofRow("A", "rafterA", m => 1, "Main roof rafters", RA.rafters.name, RA.rafters.src, `${RA.rafters.xs.length} pairs`);
  if (!RA.ridge.split) roofRow("A", "ridgeA", m => 1, "Main ridge beam", RA.ridge.name, RA.ridge.src, "14.0 m – splice/support positions per Andy");
  else [...new Set(RA.ridge.split.b)].forEach(b => roofRow("A", "ridgeA", m => m.b === b, `Main ridge beam ${b}x${RA.ridge.split.d}`, `${b}x${RA.ridge.split.d} ${RA.ridge.split.grade} glulam, lengths jointed over the trusses`, RA.ridge.split.src, "delivered together"));
  roofRow("A", "truss", m => /Internal/.test(m.label), `Internal feature trusses (${RA.intTruss.at.length})`, "each: 300x90 tie + 2 × 350x90 rafters GL28; 2 × 8mm S275 plates, M16 bolts", RA.intTruss.src + "; " + RA.intTruss.at.map(t => `${t.name} at x ${t.x}`).join(", "));
  roofRow("A", "truss", m => /External/.test(m.label), "External feature truss", RA.extTruss.name, RA.extTruss.src, "tie, 2 rafters, king post, 2 struts; recessed steel plate tension joints");
  roofRow("A", "canopyRafter", m => 1, "Canopy rafters", "125x50 C18 @400", RA.canopyS.src);
  roofRow("A", "eavesBeam", m => 1, "Canopy eaves beams", "200x100 C18", RA.eavesS.src);
  roofRow("A", "purlin", m => 1, "Canopy purlins & canopy ridge", "200x100 C18", RA.purlinsE.src);
  roofRow("A", "brace", m => 1, "North cantilever braces", RA.braces.name, RA.braces.src, "diagonal geometry assumed");
  roofRow("B later", "rafterB", m => 1, "Phase B rafters", RB.rafters.name, RB.rafters.src, `${RB.rafters.ys.length} pairs`);
  roofRow("B later", "ridgeB", m => /ridge beam/.test(m.label), "Phase B ridge beam", RB.ridge.name, RB.ridge.src);
  roofRow("B later", "ridgeB", m => /lintel/.test(m.label), "Phase B ridge-support lintels", RB.ridgeLintels.name, RB.ridgeLintels.src, "level assumed");
  // ---- Drainage (H+H strategy — no layout yet) ----
  // H+H items now come from the drainage layer (Drainage rows above)

  // ---- Phase B walls & windows ----
  { const BB = g => by(g).filter(m => m.phase === "B"), arB = gr => sum(BB(gr), m => m.area || 0), Wl = S.walls;
    row("B later", "Structure", "B wall studs, plates, cripples", "90x38 C16, balloon frame (G-37)", sum(BB("wstud").concat(BB("wplate")), m => m.len) / 1000, "m", 10, Wl.Bmeta.frameSrc, "drawn-rule", `${BB("wstud").length} studs + ${BB("wplate").length} plates; see Cutting list`);
    row("B later", "Structure", "B wall lintels", "2 per leaf, 150x45 C24 (ASM)", sum(BB("wlintel"), m => m.len) / 1000, "m", 5, "JV 1002/1004 positions", "assumed", `${BB("wlintel").length} pieces`);
    row("B later", "Structure", "B first-floor ledgers", "300x47 on S & N inner leaves", sum(BB("ledger"), m => m.len) / 1000, "m", 5, "FA DD110", "assumed");
    row("B later", "Structure", `B ply gussets ${WD}x150x12`, "both faces, @750", BB("gusset").length * Wl.gusset.faces, "No.", 5, Wl.gusset.src, "drawn-rule");
    row("B later", "Skin", "B plywood sheathing 12", "structural ply BS EN 636-2S", arB("wply"), "m²", 10, Wl.layersOut[0].src, "stated", `≈${Math.ceil(arB("wply") * 1.1 / 2.977)} sheets`);
    row("B later", "Skin", "B breather membrane", "Solitex Fronta, taped", arB("wply") * 1.1, "m²", 10, Wl.layersOut[1].src, "drawn");
    row("B later", "Skin", "B Herefordshire stone wall 200 (outside the cladding)", "to ~first floor, W/S/N + exposed E; 50 gap, ties through the cladding into the studs (S8)", arB("wstone"), "m² face", 10, Wl.Bmeta.stoneSrc, "assumed", `≈${r(arB("wstone") * 0.2, 1)} m³ stone`);
    row("B later", "Skin", "B stone wall top: metal flashing", "folded metal (black), from the cladding over the stone, drip outside", sum(BB("flashing"), m => m.len || 0) / 1000, "m", 10, "Omar 27 Dec", "stated", "");
    row("B later", "Skin", "B plinth under the cladding", "dense block to 150 above ground", arB("bplinth"), "m² face", 10, "Omar 27 Dec; ASM", "assumed", "");
    row("B later", "Skin", "B black cladding (down to the plinth, behind the stone too)", "vertical boards, black finish (species/finish TBC), on 38+38 battens", arB("wcladBk"), "m²", 15, Wl.Bmeta.cladSrc, "stated", `battens ≈${Math.round(arB("wcladBk") / 0.6 * 2)} m`);
    row("B later", "Skin", "B wall insulation", `Warmcel ${WD}`, arB("wins") * WD / 1000 * Wl.warmcelDensity * 0.93, "kg", 10, "FA DD101 / Omar", "drawn", `${r(arB("wins") * WD / 1000 * 0.93, 1)} m³`);
    row("B later", "Skin", "B airtight board inside", "12 Propassiv, taped", arB("wpro"), "m²", 10, Wl.layersIn[0].src, "drawn", `≈${Math.ceil(arB("wpro") * 1.1 / 2.977)} sheets`);
    const units = []; Object.values(Wl.B).forEach(w => w.openings.forEach(o => o.units.forEach(u => units.push({ ...u, ref: o.ref }))));
    units.forEach(u => row("B later", "Skin", `Window/door ${u.ref.split(" (")[0]} pos ${u.pos}`, `${u.w}x${u.h} ${u.name}`, 1, "No.", 0, "Idealcombi 562436-1", "drawn", "head height scaled from GA600/601 (ASM)"));
    row("B later", "Skin", "B external sills", "black aluminium, 30 projection", sum(BB("sillOut"), m => m.len) / 1000, "m", 10, "ASM", "assumed");
    row("B later", "Skin", "B external reveal returns (cladding zone)", "black cladding return + flashing", BB("revealExtB").length, "No. pieces", 0, "ASM", "assumed", "stone-zone openings get stone returns (in stone area)");
    row("B later", "Skin", "B reveal linings", "12.5 plywood, behind the frame", sum(BB("reveal"), m => m.area), "m²", 15, "Jengo dwg note", "drawn"); }
  // ---- Interior ----
  { const IN = S.interior;
    [["A", "A", m => m.phase === "A"], ["B later", "B", m => m.phase === "B"]].forEach(([P, ph, f]) => { const ws = M.filter(m => /^part/.test(m.group) && f(m)), ar = sum(ws.filter(m => m.group !== "partScreen"), m => m.area), ln = sum(ws.filter(m => m.group !== "partScreen" && m.box[2] <= (ph === "A" ? 0 : PB.FFLrel + 10) || true), m => 0);
      row(P, "Space plan", `${ph} internal partitions`, IN.partition.stud + " (lime/clay plaster both faces, see plaster rows)", ar, "m² (one face)", 10, IN.src, "drawn", `studs ≈${Math.round(ar / 0.6 * 1.2)} m incl. plates/noggins; boards ≈${Math.ceil(ar * 2 * 1.1 / 2.88)} sheets; layout Stage 4, likely to move`); });
    { const ar = (grp, f) => sum(M.filter(m => m.group === grp && f(m)), m => m.area || m.b * m.len / 1e6), isB = m => m.phase === "B", isA = m => m.phase !== "B";
      const part = f => 2 * sum(M.filter(m => /^part(ition|Struct)$/.test(m.group) && f(m)), m => m.area);
      const limeA = ar("wpro", isA) + part(isA) - ar("clay", isA), ceilA = ar("roofPro", isA), limeB = ar("wpro", isB) + part(isB) - ar("clay", isB), ceilB = ar("roofPro", isB) + ar("ceilingB", isB);
      row("A", "Space plan", "Lime plaster – walls & partitions", "lime plaster on carrier (wood-fibre board / lath TBC)", limeA, "m²", 10, IN.finishes.src, "stated", "net of clay-plastered bathroom walls");
      row("A", "Space plan", "Lime plaster – vaulted ceiling", "lime plaster on carrier under service battens", ceilA, "m²", 10, IN.finishes.src, "stated");
      row("A", "Space plan", "Clay plaster – bathrooms", "En-suite + WC walls", ar("clay", isA), "m²", 10, IN.finishes.src, "stated");
      row("A", "Space plan", "Boarded infill above internal truss tie", "T&G boards both faces on light frame", ar("boardInfill", isA), "m² (both faces)", 12, IN.finishes.src, "stated", "closes the void between tie and vault");
      row("A", "Space plan", "Timber-boarded wall panels", "T&G boards on battens (truss 2 wall kitchen face, service core)", ar("boardPanel", isA), "m²", 12, IN.finishes.src, "stated", "Omar 6 Dec proposal");
      if (IN.curtain) row("A", "Stuff", "Drawable curtain + track (living / dining)", "heavy interlined wool, ~2x fullness", (IN.curtain.y1 - IN.curtain.y0) / 1000, "m run", 0, IN.curtain.src, "assumed", "fabric about 2x the run");
      row("B later", "Space plan", "Lime plaster – walls & partitions", "lime plaster on carrier (TBC)", limeB, "m²", 10, IN.finishes.src, "stated", "net of clay-plastered en-suite walls");
      row("B later", "Space plan", "Lime plaster – ceilings", "FF vault + GF ceiling under FF joists", ceilB, "m²", 10, IN.finishes.src, "stated");
      row("B later", "Space plan", "Clay plaster – en-suites", "2 first-floor en-suites", ar("clay", isB), "m²", 10, IN.finishes.src, "stated"); }
    row("B later", "Space plan", "B glazed sliding screen, Snug / Entrance", "size and type TBC", 1, "No.", 0, IN.src, "drawn");
    row("B later", "Space plan", "Stair, half-turn", "15 risers ≈191, goings ≈250–290, 1000 flights (ASM)", 1, "No.", 0, IN.stair.src, "assumed");
    row("B later", "Space plan", "First-floor deck", "22 T&G on FF joists", sum(by("ffdeck"), m => m.area), "m²", 10, IN.ffDeck.src, "assumed");
    row("A", "Stuff", "Kitchen base units + worktop (run, island)", "lengths from GA100; spec TBC", sum(IN.stuff.filter(s => s.kind === "unit"), s => Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1])) / 1000, "m run", 0, IN.stuffSrc, "drawn", "sink, hob on island");
    row("A", "Stuff", "Kitchen tall unit (fridge-freezer)", "600 wide, 2.2 m tall", IN.stuff.filter(s => s.kind === "tall").reduce((n, s) => n + Math.round(Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1]) / 600), 0), "No.", 0, IN.stuffSrc, "assumed", "Omar 6 Dec: in the corner where the curtain parks");
    row("A", "Stuff", "Sanitaryware Phase A", "En-suite: bath, WC, basin · Shower room: shower, WC, basin", 6, "No.", 0, IN.stuffSrc, "drawn");
    row("B later", "Stuff", "Sanitaryware Phase B", "2 en-suites: bath, shower, WC, basin each", 8, "No.", 0, IN.stuffSrc, "drawn");
    row("B later", "Stuff", "Dressing-room wardrobes", "600 deep, full height (layout ASM)", 2, "rooms", 0, IN.stuffSrc, "assumed");
    row("A", "Space plan", "Internal doors (count from plans)", "A: Bedroom 1, Bedroom 2, En-suite, Plant & utility, Shower room", 5, "No.", 0, IN.src, "drawn");
    row("B later", "Space plan", "Internal doors (count from plans)", "B GF: Study, Cloaks; FF: En-suite ×2, Dressing ×2, Bedroom ×2", 8, "No.", 0, IN.src, "drawn"); }
  // ---- Roof finish ----
  { const RF = S.roofFinish;
    [["A", "A"], ["B", "B later"]].forEach(([ph, P]) => { const R = g => by(g).filter(m => (m.phase === "B") === (ph === "B")), ar = g => sum(R(g), m => m.b * m.len / 1e6), ln = g => sum(R(g), m => m.len) / 1000;
      row(P, "Skin", `${ph} roof sheets`, "Tata Sinus 18W.990, Colourcoat RAL 9005 black", ar("roofSheet"), "m² (on slope)", 10, RF.sheet.src, "drawn", `≈${Math.ceil(ar("roofSheet") / (RF.sheet.cover / 1000) * 1.1)} m run of sheet at 990 cover; fixings + closures`);
      row(P, "Skin", `${ph} roof battens`, "25x50 treated SW @600", ln("roofBatten"), "m", 10, RF.batten.src, "drawn-rule");
      row(P, "Skin", `${ph} roof counter battens`, "25x50 treated SW on every rafter", ln("roofCounter"), "m", 10, RF.counter.src, "drawn-rule");
      row(P, "Skin", `${ph} roof sheathing`, "15 OSB3 (EN 300)", ar("roofOSB"), "m²", 10, RF.osb.src, "drawn", `≈${Math.ceil(ar("roofOSB") * 1.1 / 2.977)} sheets`);
      row(P, "Skin", `${ph} roof membrane`, "Solitex Plus, taped", ar("roofOSB") * 1.1, "m²", 10, RF.osb.src, "drawn");
      row(P, "Skin", `${ph} roof insulation`, `Warmcel ${RF.ins.t} between rafters`, ar("roofIns") * RF.ins.t / 1000 * S.walls.warmcelDensity * 0.93, "kg", 10, RF.ins.src, "drawn", `${r(ar("roofIns"), 1)} m² on slope`);
      row(P, "Skin", `${ph} roof airtight layer`, "12 Propassiv under rafters + 50 service battens", ar("roofPro"), "m²", 10, RF.ins.src, "drawn");
      row(P, "Skin", `${ph} ridge cap + foam filler vent`, "pre-formed metal, black", ln("ridgeCap"), "m", 10, RF.ridge.src, "drawn");
      row(P, "Skin", `${ph} eaves foam fillers + insect mesh`, "profiled, both eaves", ln("gutter"), "m", 10, RF.ridge.src, "drawn");
      row(P, "Skin", `${ph} verge trims`, "metal verge flashing, black", ph === "A" ? 2 * (RF.A.y1 - RF.A.y0) / Math.cos(20 * Math.PI / 180) / 1000 : 2 * (RF.B.x1 - RF.B.x0) / Math.cos(30 * Math.PI / 180) / 1000, "m", 10, "ASM", "assumed");
      row(P, "Services", `${ph} gutters`, "Lindab half-round (size TBC)", ln("gutter"), "m", 5, RF.gutter.src, "assumed", ph === "B" ? "east gutter drops at B SE corner (PL200)" : "");
      row(P, "Services", `${ph} downpipes`, "Lindab 87 (positions ASM)", ln("downpipe"), "m", 10, RF.gutter.src, "assumed", `${R("downpipe").filter(m => !/ – /.test(m.label)).length} No.`); });
    row("A", "Services", "PV array, in-roof", "A south slope, flashing kit (panel make TBC)", sum(by("pv"), m => m.b * m.len / 1e6), "m²", 0, RF.pv.src, "assumed", `≈${Math.floor(sum(by("pv"), m => m.b * m.len / 1e6) / RF.pv.panelM2)} panels at ${RF.pv.panelM2} m²; sheets still counted under it`);
    row("B later", "Stuff", "Bat tubes", "Schwegler 1FR, built flush into south gable cladding", by("battube").length, "No.", 0, "FA GA600 key L; ATW ecology", "drawn", "positions per PL200: apex + both eaves corners");
    row("B later", "Skin", "A/B roof abutment flashing", "stepped/soaker flashing where A roof meets B east wall", (6806 - RF.A.y0) / Math.cos(20 * Math.PI / 180) / 1000, "m", 10, "ASM", "assumed"); }
  if (S.interior.plumbing) { const P = S.interior.plumbing, sm = (ph, w) => T_plb.filter(t => t.ph === ph && t.w === w).reduce((s, t) => s + t.L, 0) / 1000;
    row("A", "Services", "Hot water cylinder (provisional)", P.cylinder.name, 1, "No.", 0, P.src, "assumed");
    ["A", "B"].forEach(ph => { const lab = ph === "A" ? "A" : "B later";
      row(lab, "Services", `${ph} hot water pipe (to fixtures)`, "15/22 PEX or copper, lagged; sizes by plumber", sm(ph, "hot"), "m", 15, P.src, "assumed");
      row(lab, "Services", `${ph} cold water pipe (to fixtures)`, "15/22 PEX or copper; sizes by plumber", sm(ph, "cold"), "m", 15, P.src, "assumed"); });
    const U = P.ufh, Lu = T_ufh.reduce((s, t) => s + t.L, 0) / 1000;
    row("B later", "Services", "UFH pipe in B ground-floor screed", `16 mm PE-RT @${U.spacing}, ${T_ufh.length} loops`, Lu, "m", 5, U.src, "assumed", T_ufh.map(t => `${t.zone} ${Math.round(t.L / 1000)} m`).join("; "));
    row("B later", "Services", "UFH manifold", `${T_ufh.length}-port with actuators/pump pack (heat source TBC)`, 1, "No.", 0, U.src, "assumed"); }
  if (O_el) { const E = S.interior.electrics;
    row("A", "Services", "Consumer unit + meter tails", "18-way dual RCD / RCBO, surge protection (feeds both phases)", 1, "No.", 0, E.src, "assumed");
    ["A", "B"].forEach(ph => { const t = O_el.T_el[ph], lab = ph === "A" ? "A" : "B later", L = k => Object.values(O_el.T_cab).filter(x => x.kind === k && x.ph === ph).reduce((s, x) => s + x.L, 0) / 1000;
      row(lab, "Services", `${ph} double sockets`, "13A twin switched, incl. worktop", t.dbl + t.wt, "No.", 0, E.src, "assumed", `${t.dbl} low + ${t.wt} over worktops`);
      row(lab, "Services", `${ph} ceiling light points`, "fittings TBC", t.lt, "No.", 0, E.src, "assumed");
      row(lab, "Services", `${ph} light switches`, "est. 1 per room + 2-way where needed", t.rooms + 2, "No.", 0, E.src, "assumed");
      row(lab, "Services", `${ph} fused spurs / isolators`, "MVHR, cylinder, UFH, outside, appliances", t.spur, "No.", 0, E.src, "assumed");
      row(lab, "Services", `${ph} smoke / heat alarms`, "mains, interlinked", t.alarm, "No.", 0, E.src, "assumed");
      row(lab, "Services", `${ph} cable 2.5 mm² T&E (power)`, "rings, radials, drops", L("ring") + L("radial"), "m", 10, E.src, "assumed");
      row(lab, "Services", `${ph} cable 1.5 mm² T&E lighting`, "incl. switch drops (+60%)", L("light") * 1.6, "m", 10, E.src, "assumed");
      if (L("cooker")) row(lab, "Services", `${ph} cable 6 mm² T&E (hob)`, "", L("cooker"), "m", 10, E.src, "assumed"); }); }
  (S.openQuestions || []).forEach(Qn => Qn.sel.forEach(sl => M.forEach(m => { if (!sl.groups.includes(m.group) || !m.box) return;
    const cx = (m.box[0] + m.box[3]) / 2, cy = (m.box[1] + m.box[4]) / 2;
    if (sl.near && !sl.near.some(([x, y, r]) => Math.hypot(cx - x, cy - y) <= r)) return;
    m.q = [].concat(m.q || [], Qn.id); })));
  return { rillDip: rillInfo && rillInfo.dip, rillBox: rillInfo && rillInfo.box, rooms: O_rooms, drain: O_drain, PGL, surveyGL, landGL, landEx, landA, regradeCut, FGL, finCorr, finSpots, pCut, pFill, cut, stripSteps, bCut, bFill, wCut, bCells, members: M, takeoff: T, levels: { finishT, joistTop, joistBot, beamSoffit, pierTop, voidZ }, GL, digCells, digArea, digVol, pierList };
}
if (typeof module !== "undefined") module.exports = generate;
