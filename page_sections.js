// SECTIONS PAGE (26 Dec): labelled build-ups of every floor, wall and roof, read from SPEC so they can't drift from the model.
// Each layer: name, thickness (mm, null = varies/TBC), purpose, source; kind sets the colour. q = open question (SPEC.openQuestions).
// Each section also has a drawn cut. Floors and walls are drawn from the model's own parts (generate(SPEC)) at a real cut;
// the roof is drawn from spec values (its parts are sloped). Anything the model or spec doesn't give is listed under the drawing.
(() => {
  const S = SPEC, E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const F = S.floor, B = S.phaseB, W = S.walls, R = S.roofFinish, FIN = (S.interior && S.interior.finishes) || { walls: "lime plaster", ceilings: "lime plaster", src: "" };
  const O = generate(S), MM = O.members.filter(m => !m.noStone);
  const gbSrc = S.groundBeams[0].src, wallT = W.stud.d * 2 + W.gap;
  const L = (name, t, purpose, src, kind, q) => ({ name, t, purpose, src, kind, q });
  const piers = MM.filter(m => m.group === "pier"), pH = piers.map(m => m.h);
  const pierSizes = [...new Set(Object.values(S.piers.rows).flatMap(r => r.size.map(s => `${s[0]}×${s[1]}`)))].join(", ");
  const plaster = L(`${FIN.walls[0].toUpperCase()}${FIN.walls.slice(1)} on a carrier board`, null, "Inside finish; breathable, takes humidity swings", FIN.src || "Omar 29 Nov", "finish");
  const outPurpose = { "Untreated larch vertical cladding": "Weather skin; lets the wall dry outwards", "38x50 counter battens": "Horizontal; the vertical cladding is fixed to these", "38x50 battens": "Vertical, on the studs; ventilated, drained cavity behind the cladding", "Solitex Fronta breather membrane": "Wind and rain barrier that lets vapour out", "12 structural plywood sheathing": "Braces the frame (racking); outer face of the insulation" };
  const timberWallOut = [...W.layersOut].reverse().map(l => L(l.name, l.t, outPurpose[l.name] || "", l.src, /membrane/i.test(l.name) ? "membrane" : "timber"));
  const core = [
    L(`Twin ${W.stud.d}×${W.stud.b} ${W.stud.grade} studs @${W.spacing}, ply gussets, Warmcel full fill`, wallT, "Structure and insulation; the gap stops studs bridging the cold", W.src, "insulation"),
    ...W.layersIn.map(l => L(l.name, l.t, /Propassiv/.test(l.name) ? "Airtight and vapour-control layer; every joint taped" : "Service zone: cables and pipes without piercing the airtight layer", l.src, /Propassiv/.test(l.name) ? "membrane" : "void")),
    plaster ];
  const D = B.dd101;
  const SECTIONS = [
    { id: "floorA", title: "Phase A floor", note: "Suspended timber floor on Jengo's pads and brick piers. Top to bottom.",
      layers: [
        ...F.build.map(l => L(l.name, l.t, /boards/i.test(l.name) ? "Finished floor" : /batten/i.test(l.name) ? "Service zone for cables and pipes" : "Airtight layer; every joint taped", l.src, /Propassiv/.test(l.name) ? "membrane" : "timber")),
        L(`I-joists ${F.joistDepth}×${F.joistB}, ${F.insulation.short} full fill`, F.joistDepth, "Structure and insulation", F.insulation.src + "; " + F.joistDepthSrc, "insulation", ["S1", "S6"]),
        L(F.underside.name, F.underside.t, "Fire protection under the floor; wind and vermin barrier", F.underside.src, "finish"),
        L(`Ventilated void, gravel on the ground`, S.substructure.minVoid, `Keeps the timber dry; at least ${S.substructure.minVoid} high (ground lowered where it's higher)`, "Folia DD100", "void"),
        L("Glulam ground beams GL28 350 deep, in hangers flush with the joists", 350, "Carry the joists between the piers", gbSrc, "timber", "S2"),
        L("DPC on the pier tops", S.substructure.dpc, "Stops damp rising into the beams", "Folia DD100", "membrane"),
        L(`Brick piers (${pierSizes})`, null, `Lift the floor clear of the ground; ${Math.round(Math.min(...pH))}–${Math.round(Math.max(...pH))} high as the ground falls`, S.piers.src, "masonry", "S4"),
        L("Pads 1200×1200×450 GEN1 mass concrete", 450, "Spread the load onto firm clay; bottom at least 1 m below ground", "Jengo calcs Annex 2030; SP Associates GI Jun 2026", "concrete", "S5") ] },
    { id: "floorB", title: "Phase B floor", note: "Ground-bearing slab inside the strips, with the wall foot at the edge. Top to bottom, then the edge from inside out.",
      layers: [
        L("Sand-cement screed with UFH pipes", B.screed.t, "Finished floor and underfloor heating", B.screed.src, "concrete"),
        L("RC20/25 slab, A193 mesh", B.slab.rc, "Structural floor; thermal mass", B.slab.src, "concrete"),
        L("DPM 1200 gauge", null, "Stops ground moisture rising", "Jengo dwg 1001", "membrane"),
        L("EPS70 (Jabfloor HP)", B.slab.eps, "Floor insulation", "Folia DD101", "insulation"),
        L("Sand blinding", B.slab.sand, "Smooth bed that protects the EPS", "Folia DD101 / Jengo dwg 1001", "void"),
        L("Type 1 hardcore, compacted", B.slab.hardcore, "Firm base", "Jengo dwg 1001", "masonry"),
        L("Edge: Celcon thermal block, inner leaf", D.celcon, "Carries the inner stud; cuts the cold bridge at the slab edge", D.src, "insulation"),
        L("Edge: EPS core", D.core, "Insulates between the leaves, under the Warmcel", D.src, "insulation"),
        L("Edge: Celcon thermal block, outer leaf", D.celcon, "Carries the outer stud", D.src, "insulation"),
        L("Edge: cavity", D.cavity, "Continues the drained cavity behind the stone", D.src, "void"),
        L("Edge: dense concrete block below ground", D.stone, "Carries the stonework up to ground level", D.src + "; Omar: no stone below ground", "masonry"),
        L("Strip foundation 750×450 GEN1", 450, "Spreads the wall loads onto firm clay; at least 1 m below ground", "Jengo calcs Annex 2029; SP Associates GI Jun 2026", "concrete") ] },
    { id: "wallA", title: "Timber-clad wall", note: "Phase A walls, and Phase B above the stone. Outside to inside.",
      layers: [...timberWallOut, ...core] },
    { id: "wallB", title: "Phase B wall, stone base", note: "Phase B ground storey. Outside to inside.",
      layers: [
        L("Herefordshire stone, lime mortar", D.stone, "Weather skin and plinth", D.src, "masonry"),
        L("Ventilated cavity (Surecav)", D.cavity, "Drains and ventilates behind the stone", D.src, "void"),
        L("12 structural plywood sheathing + breather membrane", 12, "Braces the frame; wind barrier that lets vapour out", W.layersOut[0].src, "timber"),
        ...core ] },
    { id: "roof", title: "Roof", note: "Phase A and Phase B roofs. Outside to inside.",
      layers: [
        L("Tata Sinus corrugated sheet, black", R.sheet.t, "Weather skin", R.sheet.src, "metal"),
        L(`${R.batten.d}×${R.batten.b} battens @${R.batten.at}`, R.batten.d, "Across the rafters; the sheets fix to these", R.batten.src, "timber"),
        L(`${R.counter.d}×${R.counter.b} counter battens`, R.counter.d, "Along the rafters; ventilated gap under the sheets", R.counter.src, "timber"),
        L("Solitex Plus membrane, taped", null, "Wind and rain barrier that lets vapour out", R.osb.src, "membrane"),
        L(`${R.osb.t} OSB3 sheathing`, R.osb.t, "Braces the roof (racking)", R.osb.src, "timber"),
        L(`I-joist rafters ${R.ins.t} deep @600, Warmcel full fill`, R.ins.t, "Structure and insulation", R.ins.src, "insulation"),
        L("12 Smartply Propassiv, taped", 12, "Airtight and vapour-control layer", "Jengo dwg / Folia / Broadaxe all agree", "membrane"),
        L("50 service battens", 50, "Service zone for cables", "Folia DD150", "void"),
        L(`${FIN.ceilings ? FIN.ceilings[0].toUpperCase() + FIN.ceilings.slice(1) : "Lime plaster"} on a carrier board`, null, "Ceiling finish", FIN.src || "Omar 29 Nov", "finish") ] } ];

  // ---------- drawing ----------
  // A cut: a = axis cut through (0 x, 1 y, 2 z) at `at`; hu/hv = model axes drawn across/down; flip = model axis increases upwards (z).
  // win = [u0, u1, v0, v1] in model mm. Everything is drawn in mm; k = mm per screen pixel at a 560 px wide drawing.
  const inP = (m, a, v) => m.box && m.box[a] <= v && m.box[a + 3] >= v;
  const ST = { timber: ["#e9c48b"], tcut: ["#e9c48b", "x"], osb: ["#efd9a8", "osb"], ins: ["#f7d0bd", "dots"], eps: ["#f4d7ca", "diag"], conc: ["#d2cec6", "conc"], screed: ["#dedad2", "fine"],
    brick: ["#cf9f86", "brick"], block: ["#bdb6ab", "cross"], celcon: ["#e8e3d9", "diag"], stone: ["#a99f93", "stone"], earth: ["#dccfb6", "earth"], hard: ["#cdc5b6", "hard"], sand: ["#f0e4c6", "fine"],
    green: ["#3fb68b"], board: ["#d8d1c3"], plaster: ["#f2ece1"], steel: ["#5a6068"], metal: ["#3d4248"], void: ["#ffffff"], glass: ["#cfe6ee"] };
  let uid = 0;
  const draw = (cut, body) => {
    const [u0, u1, v0, v1] = cut.win, w = u1 - u0, h = v1 - v0, k = w / 560, id = "d" + (++uid), out = [], callW = 60 * k;
    const X = u => u - u0, Y = v => cut.flip ? v1 - v : v - v0;
    const pats = { dots: `<circle cx="${2 * k}" cy="${2 * k}" r="${0.9 * k}" fill="#b86f52"/><circle cx="${6 * k}" cy="${6 * k}" r="${0.9 * k}" fill="#b86f52"/>`, fine: `<circle cx="${2 * k}" cy="${2 * k}" r="${0.5 * k}" fill="#8c8270"/><circle cx="${5 * k}" cy="${6 * k}" r="${0.5 * k}" fill="#8c8270"/>`,
      diag: `<path d="M0 ${8 * k}L${8 * k} 0" stroke="#9a8f80" stroke-width="${0.5 * k}"/>`, cross: `<path d="M0 ${8 * k}L${8 * k} 0M0 0L${8 * k} ${8 * k}" stroke="#7d756a" stroke-width="${0.5 * k}"/>`,
      brick: `<path d="M0 ${5 * k}L${5 * k} 0" stroke="#8a5a45" stroke-width="${0.6 * k}"/>`, osb: `<path d="M${k} ${2 * k}h${3 * k}M${5 * k} ${6 * k}h${2 * k}" stroke="#b9925a" stroke-width="${0.5 * k}"/>`,
      conc: `<circle cx="${3 * k}" cy="${3 * k}" r="${0.6 * k}" fill="#6f6a62"/><path d="M${9 * k} ${8 * k}l${2 * k} ${-3 * k}l${1.4 * k} ${3 * k}z" fill="none" stroke="#6f6a62" stroke-width="${0.4 * k}"/><circle cx="${11 * k}" cy="${12 * k}" r="${0.4 * k}" fill="#6f6a62"/>`,
      earth: `<path d="M${2 * k} ${6 * k}l${3 * k} ${-3 * k}M${5 * k} ${7 * k}l${3 * k} ${-3 * k}M${8 * k} ${8 * k}l${3 * k} ${-3 * k}" stroke="#9c8661" stroke-width="${0.5 * k}"/>`,
      hard: `<path d="M${2 * k} ${4 * k}l${3 * k} ${-2 * k}l${2 * k} ${3 * k}z M${9 * k} ${10 * k}l${3 * k} -${k}l${-k} ${3 * k}z" fill="none" stroke="#7d7464" stroke-width="${0.5 * k}"/>`,
      stone: `<path d="M0 ${7 * k}h${7 * k}M${3 * k} 0v${7 * k}M0 ${14 * k}h${14 * k}M${10 * k} ${7 * k}v${7 * k}" stroke="#6e655a" stroke-width="${0.6 * k}"/>` };
    const psz = { conc: 14, earth: 11, hard: 13, stone: 14 };
    const defs = Object.entries(pats).map(([n, p]) => `<pattern id="${id}${n}" width="${(psz[n] || 8) * k}" height="${(psz[n] || 8) * k}" patternUnits="userSpaceOnUse">${p}</pattern>`).join("");
    const clip = (a, b, c, d) => [Math.max(Math.min(a, b), u0), Math.min(Math.max(a, b), u1), Math.max(Math.min(c, d), v0), Math.min(Math.max(c, d), v1)];
    const ctx = {
      k, cut,
      // rectangle from model ranges; opt: dash (part beyond the cut), noStroke
      rect(ua, ub, va, vb, st, opt = {}) { const [a, b, c, d] = clip(ua, ub, va, vb); if (b <= a || d <= c) return; const s = ST[st] || ST.void;
        const x = X(a), y = Math.min(Y(c), Y(d)), ww = b - a, hh = Math.abs(Y(d) - Y(c)), sw = (opt.sw || 0.7) * k;
        out.push(`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${opt.dash ? "none" : s[0]}"${opt.noStroke ? "" : ` stroke="${opt.dash ? "#7a7064" : "#5d554b"}" stroke-width="${sw}"`}${opt.dash ? ` stroke-dasharray="${4 * k} ${3 * k}"` : ""}/>`);
        if (s[1] && s[1] !== "x" && !opt.dash) out.push(`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="url(#${id}${s[1]})" pointer-events="none"/>`);
        if (s[1] === "x") out.push(`<path d="M${x} ${y}L${x + ww} ${y + hh}M${x + ww} ${y}L${x} ${y + hh}" stroke="#8a6a3a" stroke-width="${0.5 * k}"/>`); },
      box(m, st, opt) { const b = m.box; this.rect(b[cut.hu], b[cut.hu + 3], b[cut.hv], b[cut.hv + 3], st, opt); },
      line(ua, va, ub, vb, col = "#3fb68b", wpx = 2.2, dash) { out.push(`<path d="M${X(ua)} ${Y(va)}L${X(ub)} ${Y(vb)}" stroke="${col}" stroke-width="${wpx * k}"${dash ? ` stroke-dasharray="${dash * k} ${dash * k}"` : ""} fill="none"/>`); },
      path(d, fill, stroke, wpx = 0.8) { out.push(`<path d="${d}" fill="${fill || "none"}" stroke="${stroke || "#5d554b"}" stroke-width="${wpx * k}"/>`); },
      X, Y,
      text(u, v, t, anchor = "start", size = 10, col = "#5d554b") { out.push(`<text x="${X(u)}" y="${Y(v)}" font-size="${size * k}" text-anchor="${anchor}" fill="${col}">${E(t)}</text>`); },
      // dimension along the drawing's vertical (dimV) or horizontal (dimH), in model coords
      dimV(u, va, vb, t) { const x = X(u), ya = Y(va), yb = Y(vb), tk = 4 * k; out.push(`<path d="M${x} ${ya}V${yb}M${x - tk} ${ya + tk}L${x + tk} ${ya - tk}M${x - tk} ${yb + tk}L${x + tk} ${yb - tk}" stroke="#2c5f8a" stroke-width="${0.7 * k}" fill="none"/><text x="${x - 5 * k}" y="${(ya + yb) / 2}" font-size="${9.5 * k}" fill="#2c5f8a" text-anchor="middle" transform="rotate(-90 ${x - 5 * k} ${(ya + yb) / 2})">${E(t)}</text>`); },
      dimH(v, ua, ub, t) { const y = Y(v), xa = X(ua), xb = X(ub), tk = 4 * k; out.push(`<path d="M${xa} ${y}H${xb}M${xa - tk} ${y + tk}L${xa + tk} ${y - tk}M${xb - tk} ${y + tk}L${xb + tk} ${y - tk}" stroke="#2c5f8a" stroke-width="${0.7 * k}" fill="none"/><text x="${(xa + xb) / 2}" y="${y - 4 * k}" font-size="${9.5 * k}" fill="#2c5f8a" text-anchor="middle">${E(t)}</text>`); }
    };
    const targets = body(ctx) || [];
    // callouts: numbered circles in a column right of the drawing, in the order of their targets, spaced so they never overlap
    const gap = 21 * k, r = 8.5 * k, cx = w + callW * 0.62;
    const tg = targets.map((t, i) => t && { n: i + 1, x: X(t[0]), y: Y(t[1]) }).filter(Boolean).sort((a, b) => a.y - b.y);
    let y = -Infinity; tg.forEach(t => { t.ly = Math.max(t.y, y + gap, r + 2 * k); y = t.ly; });
    const over = y - (h - r - 2 * k); if (over > 0) { let lim = h - r - 2 * k; for (let i = tg.length - 1; i >= 0; i--) { tg[i].ly = Math.min(tg[i].ly, lim); lim = tg[i].ly - gap; } }
    const calls = tg.map(t => `<path d="M${t.x} ${t.y}L${w + 6 * k} ${t.ly}H${cx - r}" stroke="#14121099" stroke-width="${0.7 * k}" fill="none"/><circle cx="${t.x}" cy="${t.y}" r="${1.8 * k}" fill="#141210"/>
      <circle cx="${cx}" cy="${t.ly}" r="${r}" fill="#141210"/><text x="${cx}" y="${t.ly + 3.6 * k}" font-size="${10.5 * k}" text-anchor="middle" fill="#fff" font-weight="600">${t.n}</text>`).join("");
    return `<svg viewBox="0 0 ${w + callW} ${h}" role="img" aria-label="Drawn section" xmlns="http://www.w3.org/2000/svg" font-family="Schibsted Grotesk, system-ui, sans-serif">
      <defs>${defs}<clipPath id="${id}c"><rect width="${w}" height="${h}"/></clipPath></defs><rect width="${w}" height="${h}" fill="#fff"/><g clip-path="url(#${id}c)">${out.join("")}</g>
      <rect width="${w}" height="${h}" fill="none" stroke="#cfc8bb" stroke-width="${0.8 * k}"/>${calls}</svg>`;
  };
  const near = (m, a, v) => Math.abs((m.box[a] + m.box[a + 3]) / 2 - v);

  const DRAW = {
    floorA() { // across the joists' run (y), through pier P7 on the middle row and ground beam GB3-M
      const p = piers.find(m => /\bP7\b/.test(m.label)) || piers[0], pc = (p.box[0] + p.box[3]) / 2, yc = (p.box[1] + p.box[4]) / 2;
      const pad = MM.find(m => m.group === "pad1200" && inP(m, 0, pc) && inP(m, 1, yc)), at = 6555;
      const beam = MM.find(m => m.group === "gbeam" && inP(m, 1, yc) && inP(m, 0, at)), gl = pad.gl, form = pad.form;
      const cut = { a: 0, at, hu: 1, hv: 2, flip: true, win: [yc - 900, yc + 900, form - 140, 60] };
      const svg = draw(cut, c => {
        const by0 = beam.box[1], by1 = beam.box[4], top = beam.box[5], bot = beam.box[2], fl = 45; // flange depth: not in spec, drawn 45
        c.rect(cut.win[0], cut.win[1], form - 400, gl, "earth", { noStroke: true });
        c.line(cut.win[0], gl, cut.win[1], gl, "#7a6845", 1);
        for (let u = cut.win[0] + 10; u < cut.win[1]; u += 26 * c.k) if (u < p.box[1] - 10 || u > p.box[4] + 10) c.path(`M${c.X(u)} ${c.Y(gl + 4 * c.k)}m-${3.5 * c.k} 0a${3.5 * c.k} ${3 * c.k} 0 1 0 ${7 * c.k} 0a${3.5 * c.k} ${3 * c.k} 0 1 0 -${7 * c.k} 0`, "#e9e3d6", "#8c8270", 0.5);
        c.box(pad, "conc"); c.box(p, "brick"); MM.filter(m => m.group === "dpc" && inP(m, 0, pc) && inP(m, 1, yc)).forEach(m => c.box(m, "green", { noStroke: true }));
        [[cut.win[0], by0], [by1, cut.win[1]]].forEach(([a, b]) => {
          c.rect(a, b, bot, top, "ins"); // Warmcel in the bay
          c.rect(a + (a < by0 ? 0 : 4), b - (a < by0 ? 4 : 0), top - fl, top, "timber"); c.rect(a + (a < by0 ? 0 : 4), b - (a < by0 ? 4 : 0), bot, bot + fl, "timber"); // joist flanges (joist seen side-on)
          c.line(a, (top + bot) / 2, b - (a < by0 ? 4 : 0), (top + bot) / 2, "#b9925a", 0.8, 3); // web line
          const hx = a < by0 ? by0 - 3 : by1; c.rect(hx, hx + 3, bot - 3, top - 40, "steel", { noStroke: true }); c.rect(a < by0 ? by0 - 60 : by1, a < by0 ? by0 : by1 + 60, bot - 3, bot, "steel", { noStroke: true }); // face-fix hanger
          c.rect(a, b, bot - F.underside.t, bot, "board"); c.line(a, bot, b, bot, "#3fb68b", 1.6); });
        c.box(beam, "tcut");
        c.rect(cut.win[0], cut.win[1], top, top + 12, "green"); // Propassiv
        for (let u = cut.win[0] + 120; u < cut.win[1]; u += 400) c.rect(u, u + 50, top + 12, top + 50, "tcut");
        c.rect(cut.win[0], cut.win[1], -20, 0, "timber");
        c.dimV(cut.win[0] + 70, bot - F.underside.t, gl, `${Math.round(bot - F.underside.t - gl)} void`);
        c.dimV(p.box[1] - 70, p.box[2], p.box[5], `pier ${Math.round(p.h)}`);
        c.dimV(cut.win[0] + 70, gl, form, `${Math.round(gl - form)} to pad base`);
        c.text(cut.win[0] + 110, gl + 30, "ground", "start", 9.5, "#7a6845");
        return [[yc + 820, -10], [yc + 820 - 380, top + 31], [yc + 840, top + 6], [yc + 700, (top + bot) / 2], [yc + 760, bot - 6], [yc + 560, (bot + gl) / 2], [yc + 20, (top + bot) / 2 + 60], [p.box[4] - 20, -425], [p.box[4] - 40, (p.box[2] + p.box[5]) / 2], [pad.box[4] - 120, (pad.box[2] + pad.box[5]) / 2]];
      });
      return { svg, cap: `Cut through pier ${p.label.match(/P\d+/)[0]} on the middle row and beam ${beam.label.split(" ")[0]}, looking along the house. Joists are seen side-on, hung off the beam. At this pier the ground is ${Math.round(-gl)} below the floor; piers run ${Math.round(Math.min(...pH))}–${Math.round(Math.max(...pH))} high across the house.`,
        asm: ["I-joist flange depth (drawn 45)", "floor batten spacing (drawn 400)", "hanger type (drawn as face-fix)", "gravel depth"] };
    },
    floorB() { // across the west wall at y 600: slab, wall foot, leaves, strip
      const at = 600, Bf = g => MM.filter(m => m.group === g && inP(m, 1, at) && m.box[0] < -6300 && m.box[3] > -7700);
      const strip = Bf("strip").sort((a, b) => near(a, 1, at) - near(b, 1, at))[0], plat = B.platform.z;
      const cut = { a: 1, at, hu: 0, hv: 2, flip: true, win: [-7640, -6440, strip.box[2] - 140, 860] };
      const svg = draw(cut, c => {
        c.rect(cut.win[0], cut.win[1], cut.win[2], plat, "earth", { noStroke: true });
        c.rect(cut.win[0], Bf("bstone")[0].box[0], plat - 1, cut.win[3], "void", { noStroke: true }); c.line(cut.win[0], plat, Bf("bstone")[0].box[0], plat, "#7a6845", 1);
        c.box(strip, "conc");
        [["bhardcore", "hard"], ["bsand", "sand"], ["beps", "eps"], ["bslab", "conc"], ["bscreed", "screed"]].forEach(([g, s]) => Bf(g).forEach(m => c.box(m, s)));
        Bf("bdpm").forEach(m => c.line(m.box[0], m.box[5], m.box[3], m.box[5], "#3fb68b", 2));
        Bf("bstone").forEach(m => c.box(m, "block")); Bf("bcelcon").forEach(m => c.box(m, "celcon")); Bf("bcore").forEach(m => c.box(m, "eps"));
        // wall foot above FFL
        Bf("wstone").forEach(m => c.box(m, "stone")); Bf("wply").forEach(m => { c.box(m, "osb"); c.line(m.box[0], m.box[2], m.box[0], cut.win[3], "#3fb68b", 1.6); });
        Bf("wins").forEach(m => c.box(m, "ins")); Bf("wplate").forEach(m => c.box(m, "tcut")); Bf("wstud").forEach(m => c.box(m, "timber"));
        const pro = Bf("wpro")[0]; c.box(pro, "green"); const zf = pro.box[2], xi = pro.box[3];
        c.rect(xi, xi + 50, zf, cut.win[3], "void"); c.rect(xi + 50, xi + 62, zf, cut.win[3], "board"); c.rect(xi + 62, xi + 72, zf, cut.win[3], "plaster");
        c.text(cut.win[1] - 20, B.FFLrel + 14, "FFL", "end", 9.5); c.text(cut.win[0] + 14, plat + 14, "ground", "start", 9.5, "#7a6845");
        c.dimV(strip.box[3] + 60, strip.box[2], B.FFLrel, `${Math.round(B.FFLrel - strip.box[2])} FFL to strip base`);
        const sl = Bf("bslab")[0].box, cel = Bf("bcelcon").sort((a, b) => b.box[0] - a.box[0]), st = Bf("bstone")[0].box, cr = Bf("bcore")[0].box, xs = cut.win[1] - 60;
        return [[xs, B.FFLrel - 35], [xs, (sl[2] + sl[5]) / 2], [xs + 20, Bf("bdpm")[0].box[5]], [xs, (Bf("beps")[0].box[2] + Bf("beps")[0].box[5]) / 2], [xs, (Bf("bsand")[0].box[2] + Bf("bsand")[0].box[5]) / 2], [xs, (Bf("bhardcore")[0].box[2] + Bf("bhardcore")[0].box[5]) / 2],
          [(cel[0].box[0] + cel[0].box[3]) / 2, 100], [(cr[0] + cr[3]) / 2, -100], [(cel[1].box[0] + cel[1].box[3]) / 2, -250], [(st[3] + cel[1].box[0]) / 2, -50], [(st[0] + st[3]) / 2, -300], [strip.box[3] - 80, (strip.box[2] + strip.box[5]) / 2]];
      });
      return { svg, cap: `Cut across the west wall, 600 north of the south-west corner. The slab is laid later, inside the leaves; the strip is cast with Phase A. Outside ground is the levelled platform at ${plat} above Phase A's floor datum.`, asm: ["carrier board and plaster thickness (drawn 12 + 10)"] };
    },
    wallA() { // plan cut at 1000 above the floor, south wall, two stud bays
      const z = 1000, A = g => MM.filter(m => m.group === g && inP(m, 2, z) && m.box[0] < 5300 && m.box[3] > 4100 && m.box[1] < 400 && m.box[4] > -300 && /^S /.test(m.label));
      const cut = { a: 2, at: z, hu: 0, hv: 1, flip: false, win: [4100, 5300, -205, 380] };
      const ply = A("wply")[0].box, clad = A("wclad")[0].box, pro = A("wpro")[0].box;
      const svg = draw(cut, c => {
        c.rect(cut.win[0], cut.win[1], cut.win[2], clad[1], "void", { noStroke: true }); c.text(cut.win[0] + 14, cut.win[2] + 22, "outside", "start", 9.5);
        A("wclad").forEach(m => c.box(m, "timber")); for (let u = 4150; u < 5300; u += 150) c.line(u, clad[1], u, clad[4], "#8a6a3a", 0.6);
        const cb = [clad[4], clad[4] + 38], bt = [cb[1], cb[1] + 38];
        c.rect(cut.win[0], cut.win[1], cb[0], cb[1], "timber", { dash: true });
        A("wstud").filter(m => m.box[1] < 0).forEach(m => { const mid = (m.box[0] + m.box[3]) / 2; c.rect(mid - 25, mid + 25, bt[0], bt[1], "tcut"); });
        c.line(cut.win[0], ply[1] - 0.5, cut.win[1], ply[1] - 0.5, "#3fb68b", 2);
        A("wply").forEach(m => c.box(m, "osb")); A("wins").forEach(m => c.box(m, "ins")); A("wstud").forEach(m => c.box(m, "tcut")); A("gusset").forEach(m => c.box(m, "osb"));
        A("wpro").forEach(m => c.box(m, "green"));
        c.rect(cut.win[0], cut.win[1], pro[4], pro[4] + 50, "void"); c.rect(cut.win[0], cut.win[1], pro[4] + 4, pro[4] + 46, "timber", { dash: true });
        c.rect(cut.win[0], cut.win[1], pro[4] + 50, pro[4] + 62, "board"); c.rect(cut.win[0], cut.win[1], pro[4] + 62, pro[4] + 72, "plaster");
        c.text(cut.win[0] + 14, cut.win[3] - 8, "inside", "start", 9.5);
        c.dimH(ply[4] + 150, 4200, 4800, `${W.spacing} stud centres`);
        const xs = 5240, g = A("gusset")[0];
        return [[xs, (clad[1] + clad[4]) / 2], [xs, (cb[0] + cb[1]) / 2], [4825, (bt[0] + bt[1]) / 2], [xs, ply[1]], [xs, (ply[1] + ply[4]) / 2], [xs - 120, 110], [xs, pro[1] + 6], [xs, pro[4] + 25], [xs, pro[4] + 66]];
      });
      return { svg, cap: `Plan cut through the south wall, ${z} above the floor, looking down. Studs, gussets, sheathing, Warmcel, Propassiv and cladding are the model's parts. Dashed parts run across the cut, just above or below it.`,
        asm: ["service batten direction (drawn horizontal)", "carrier board and plaster thickness (drawn 12 + 10)", "cladding board width (drawn 150)"] };
    },
    wallB() { // plan cut at 1000, west wall, two cripple studs under window W4
      const z = 1000, A = g => MM.filter(m => m.group === g && inP(m, 2, z) && m.box[1] < 1350 && m.box[4] > 450 && m.box[0] < -6800 && m.box[3] > -7600 && /^B W /.test(m.label));
      const cut = { a: 2, at: z, hu: 1, hv: 0, flip: false, win: [450, 1350, -7545, -6795] };
      const st = A("wstone")[0].box, ply = A("wply")[0].box, pro = A("wpro")[0].box;
      const svg = draw(cut, c => {
        c.text(cut.win[0] + 14, cut.win[2] + 26, "outside", "start", 9.5);
        A("wstone").forEach(m => c.box(m, "stone"));
        c.line(cut.win[0], ply[0] - 0.5, cut.win[1], ply[0] - 0.5, "#3fb68b", 2);
        A("wply").forEach(m => c.box(m, "osb")); A("wins").forEach(m => c.box(m, "ins")); A("wstud").forEach(m => c.box(m, "tcut")); A("gusset").forEach(m => c.box(m, "osb"));
        A("wpro").forEach(m => c.box(m, "green"));
        c.rect(cut.win[0], cut.win[1], pro[3], pro[3] + 50, "void"); c.rect(cut.win[0], cut.win[1], pro[3] + 4, pro[3] + 46, "timber", { dash: true });
        c.rect(cut.win[0], cut.win[1], pro[3] + 50, pro[3] + 62, "board"); c.rect(cut.win[0], cut.win[1], pro[3] + 62, pro[3] + 72, "plaster");
        c.text(cut.win[0] + 14, cut.win[3] - 8, "inside", "start", 9.5);
        const xs = 1290;
        return [[xs, (st[0] + st[3]) / 2], [xs, (st[3] + ply[0]) / 2], [xs, (ply[0] + ply[3]) / 2], [xs - 60, -7080], [xs, pro[0] + 6], [xs, pro[3] + 25], [xs, pro[3] + 66]];
      });
      return { svg, cap: `Plan cut through the west wall, ${z} above Phase A's floor datum, under window W4 (the studs here are its cripple studs), looking down.`, asm: ["service batten direction (drawn horizontal)", "carrier board and plaster thickness (drawn 12 + 10)"] };
    },
    roof() { // across two rafters, drawn square to the slope
      const ra = S.roofA.rafters, x0 = ra.xs[1] - 300, fl = 45, sh = R.sheet.t;
      let v = 0; const z = {}; [["sheet", sh], ["bat", R.batten.d], ["cb", R.counter.d], ["mem", 1], ["osb", R.osb.t], ["raf", ra.d], ["pro", 12], ["svc", 50], ["brd", 12], ["pl", 10]].forEach(([n, t]) => { z[n] = [v, v + t]; v += t; });
      const cut = { a: 1, at: 0, hu: 0, hv: 1, flip: false, win: [x0, x0 + 1200, -40, v + 40] };
      const svg = draw(cut, c => {
        let d = `M${c.X(x0)} ${c.Y(z.sheet[1])}`; for (let u = x0; u <= x0 + 1200; u += 4) d += `L${c.X(u)} ${c.Y(z.sheet[0] + sh / 2 - Math.cos((u - x0) / 76 * 2 * Math.PI) * sh / 2)}`;
        c.path(d, "none", "#3d4248", 2.2);
        c.rect(x0, x0 + 1200, z.bat[0], z.bat[1], "timber", { dash: true });
        c.line(x0, z.mem[0] + 0.5, x0 + 1200, z.mem[0] + 0.5, "#3fb68b", 2);
        c.rect(x0, x0 + 1200, z.osb[0], z.osb[1], "osb");
        c.rect(x0, x0 + 1200, z.raf[0], z.raf[1], "ins");
        ra.xs.filter(x => x > x0 - 60 && x < x0 + 1260).forEach(x => {
          c.rect(x - R.counter.b / 2, x + R.counter.b / 2, z.cb[0], z.cb[1], "tcut");
          c.rect(x - ra.b / 2, x + ra.b / 2, z.raf[0], z.raf[0] + fl, "tcut"); c.rect(x - ra.b / 2, x + ra.b / 2, z.raf[1] - fl, z.raf[1], "tcut"); c.rect(x - 5, x + 5, z.raf[0] + fl, z.raf[1] - fl, "osb"); });
        c.rect(x0, x0 + 1200, z.pro[0], z.pro[1], "green");
        c.rect(x0, x0 + 1200, z.svc[0], z.svc[1], "void"); c.rect(x0, x0 + 1200, z.svc[0] + 4, z.svc[1] - 4, "timber", { dash: true });
        c.rect(x0, x0 + 1200, z.brd[0], z.brd[1], "board"); c.rect(x0, x0 + 1200, z.pl[0], z.pl[1], "plaster");
        c.dimH(z.raf[0] + 110, ra.xs[1], ra.xs[2], "600 rafter centres");
        c.text(x0 + 14, -14, "outside", "start", 9.5); c.text(x0 + 14, v + 30, "inside", "start", 9.5);
        const xs = x0 + 1150, m = a => (a[0] + a[1]) / 2;
        return [[xs, z.sheet[0] + 4], [xs, m(z.bat)], [ra.xs[2] + 10, m(z.cb)], [xs, z.mem[0]], [xs, m(z.osb)], [xs - 100, m(z.raf)], [xs, m(z.pro)], [xs, m(z.svc)], [xs, m(z.pl)]];
      });
      return { svg, cap: `Cut across two rafters, drawn square to the slope (the roof pitch is ${S.roofA.pitch}°). Rafters at their real centres along the Phase A roof; dashed battens run across the cut.`,
        asm: ["I-joist flange depth (drawn 45)", "service batten direction (drawn horizontal)", "board and plaster thickness (drawn 12 + 10)", "sheet wave pitch (drawn 76)"] };
    }
  };

  const origin = s => /Omar[^;]*propos|proposed/i.test(s) ? ["prop", "Omar, proposed"] : /\bOmar\b/.test(s) ? ["upd", "Updated by Omar"] : /\b(JV|JC|Jengo)\b/.test(s) ? ["orig", "Jengo (Andy)"] : /\b(FA|Folia)\b/.test(s) ? ["orig", "Folia (Matt)"] : /SP Associ/.test(s) ? ["orig", "SP Associates"] : ["asm", "Assumed"];
  const Q = Object.fromEntries((S.openQuestions || []).map(q => [q.id, q]));
  const h = t => t ? Math.max(12, Math.min(70, t * 0.2)) : 8;
  const nav = document.getElementById("secNav"), main = document.getElementById("secMain");
  nav.innerHTML = SECTIONS.map(s => `<a href="#${s.id}">${E(s.title)}</a>`).join("");
  main.innerHTML = SECTIONS.map(s => { const tot = s.layers.reduce((a, l) => a + (l.t || 0), 0); let d; try { d = DRAW[s.id](); } catch (e) { console.error(s.id, e); d = null; }
    return `<section class="sec" id="${s.id}"><div class="sechead"><h2>${E(s.title)}</h2></div><p class="note">${E(s.note)}</p>
      <div class="secbody"><ol class="stack">${s.layers.map((l, i) => { const [oc, ol] = origin(l.src); return `<li><span class="num">${i + 1}</span><span class="band k-${l.kind}" style="height:${h(l.t)}px"></span>
        <div class="txt"><b>${E(l.name)}</b>${l.t ? ` <span class="mm">${l.t} mm</span>` : ""}<br><span>${E(l.purpose)}</span>
        <div class="meta"><span class="org org-${oc}">${E(ol)}</span>${[].concat(l.q || []).filter(q => Q[q]).map(q => ` <span class="qtag" title="${E(Q[q].text)}">Open question ${E(q)}</span>`).join("")}</div></div></li>`; }).join("")}
        <li class="tot">Listed thicknesses add up to about ${tot} mm.</li></ol>
      ${d ? `<figure class="fig">${d.svg}<figcaption>${E(d.cap)}${d.asm.length ? `<br><span class="asm">Not given in the drawings, drawn as typical: ${E(d.asm.join("; "))}.</span>` : ""}</figcaption></figure>` : `<figure class="fig"><figcaption>Drawing not available.</figcaption></figure>`}</div></section>`; }).join("")
    + `<section class="sec" id="questions"><h2>Open questions</h2><ol class="qs">${(S.openQuestions || []).map(q => `<li><b>${E(q.id)}</b> (${E(q.who)}) ${E(q.text)}</li>`).join("")}</ol></section>`;
})();
