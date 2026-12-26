// SECTIONS PAGE (26 Dec): labelled build-ups of every floor, wall and roof, read from SPEC so they can't drift from the model.
// Each layer: name, thickness (mm, null = varies/TBC), purpose, source; kind sets the colour. q = open question (SPEC.openQuestions).
(() => {
  const S = SPEC, E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const F = S.floor, B = S.phaseB, W = S.walls, R = S.roofFinish, FIN = (S.interior && S.interior.finishes) || { walls: "lime plaster", ceilings: "lime plaster", src: "" };
  const gbSrc = S.groundBeams[0].src, wallT = W.stud.d * 2 + W.gap;
  const L = (name, t, purpose, src, kind, q) => ({ name, t, purpose, src, kind, q });
  const plaster = L(`${FIN.walls[0].toUpperCase()}${FIN.walls.slice(1)} on a carrier board`, null, "Inside finish; breathable, takes humidity swings", FIN.src || "Omar 29 Nov", "finish");
  const timberWallOut = [...W.layersOut].reverse().map(l => L(l.name, l.t, ({ "Untreated larch vertical cladding": "Weather skin; lets the wall dry outwards", "38x50 counter battens": "Ventilated, drained cavity behind the cladding", "38x50 battens": "Fixing for the cladding", "Solitex Fronta breather membrane": "Wind and rain barrier that lets vapour out", "12 structural plywood sheathing": "Braces the frame (racking); outer face of the insulation" })[l.name] || "", l.src, /membrane/i.test(l.name) ? "membrane" : "timber"));
  const core = [
    L(`Twin ${W.stud.d}×${W.stud.b} ${W.stud.grade} studs @${W.spacing}, ply gussets, Warmcel full fill`, wallT, "Structure and insulation; the gap stops studs bridging the cold", W.src, "insulation"),
    ...W.layersIn.map(l => L(l.name, l.t, /Propassiv/.test(l.name) ? "Airtight and vapour-control layer; every joint taped" : "Service zone: cables and pipes without piercing the airtight layer", l.src, /Propassiv/.test(l.name) ? "membrane" : "void")),
    plaster ];
  const SECTIONS = [
    { id: "floorA", title: "Phase A floor", note: "Suspended timber floor on Jengo's pads and brick piers. Top to bottom.", cut: "ns&at=6000",
      layers: [
        ...F.build.map(l => L(l.name, l.t, /boards/i.test(l.name) ? "Finished floor" : /batten/i.test(l.name) ? "Service zone for cables and pipes" : "Airtight layer; every joint taped", l.src, /Propassiv/.test(l.name) ? "membrane" : "timber")),
        L(`I-joists ${F.joistDepth}×${F.joistB}, Warmcel full fill`, F.joistDepth, "Structure and insulation", F.joistDepthSrc + "; " + F.insulation.src, "insulation", "S1"),
        L(F.underside.name, F.underside.t, "Fire protection under the floor; wind and vermin barrier", F.underside.src, "finish"),
        L("Ventilated void, gravel on the ground", 150, "Keeps the timber dry; at least 150 high", "Folia DD100", "void"),
        L("Glulam ground beams GL28 350 deep, in hangers flush with the joists", 350, "Carry the joists between the piers", gbSrc, "timber", "S2"),
        L("DPC on the pier tops", null, "Stops damp rising into the beams", "Folia DD100", "membrane"),
        L("Brick piers (440×300, 440×215, 300×300)", null, "Lift the floor clear of the ground; height follows the slope", S.piers.src, "masonry", "S4"),
        L("Pads 1200×1200×450 GEN1 mass concrete", 450, "Spread the load onto firm clay; bottom at least 1 m below ground", "Jengo calcs Annex 2030; SP Associates GI Jun 2026", "concrete", "S5") ] },
    { id: "floorB", title: "Phase B floor", note: "Ground-bearing slab inside the strips. Top to bottom.", cut: "ns&at=-3600",
      layers: [
        L("Sand-cement screed with UFH pipes", B.screed.t, "Finished floor and underfloor heating", B.screed.src, "concrete"),
        L("RC20/25 slab, A193 mesh", B.slab.rc, "Structural floor; thermal mass", B.slab.src, "concrete"),
        L("DPM 1200 gauge", null, "Stops ground moisture rising", "Jengo dwg 1001", "membrane"),
        L("EPS70 (Jabfloor HP)", B.slab.eps, "Floor insulation", "Folia DD101", "insulation"),
        L("Sand blinding", B.slab.sand, "Smooth bed that protects the EPS", "Folia DD101 / Jengo dwg 1001", "void"),
        L("Type 1 hardcore, compacted", B.slab.hardcore, "Firm base", "Jengo dwg 1001", "masonry"),
        L("Edge: Celcon thermal block inner leaf", B.dd101.celcon, "Carries the inner stud; cuts the cold bridge at the slab edge", B.dd101.src, "insulation"),
        L("Edge: stone or block outer leaf below ground", B.dd101.stone, "Carries the stonework and outer stud", B.blockSrc, "masonry"),
        L("Strip foundation 750×450 GEN1", 450, "Spreads the wall loads onto firm clay; at least 1 m below ground", "Jengo calcs Annex 2029; SP Associates GI Jun 2026", "concrete") ] },
    { id: "wallA", title: "Timber-clad wall", note: "Phase A walls, and Phase B above the stone. Outside to inside.", cut: "ns&at=6000",
      layers: [...timberWallOut, ...core] },
    { id: "wallB", title: "Phase B wall, stone base", note: "Phase B ground storey. Outside to inside.", cut: "ns&at=-3600",
      layers: [
        L("Herefordshire stone, lime mortar", B.dd101.stone, "Weather skin and plinth", B.dd101.src, "masonry"),
        L("Ventilated cavity (Surecav)", B.dd101.cavity, "Drains and ventilates behind the stone", B.dd101.src, "void"),
        L("12 structural plywood sheathing + breather membrane", 12, "Braces the frame; wind barrier that lets vapour out", W.layersOut[0].src, "timber"),
        ...core ] },
    { id: "roof", title: "Roof", note: "Phase A and Phase B roofs. Outside to inside.", cut: "ns&at=6000",
      layers: [
        L("Tata Sinus corrugated sheet, black", R.sheet.t, "Weather skin", R.sheet.src, "metal"),
        L(`${R.batten.d}×${R.batten.b} battens @${R.batten.at}`, R.batten.d, "Fixing for the sheets", R.batten.src, "timber"),
        L(`${R.counter.d}×${R.counter.b} counter battens`, R.counter.d, "Ventilated gap under the sheets", R.counter.src, "timber"),
        L("Solitex Plus membrane, taped", null, "Wind and rain barrier that lets vapour out", R.osb.src, "membrane"),
        L(`${R.osb.t} OSB3 sheathing`, R.osb.t, "Braces the roof (racking)", R.osb.src, "timber"),
        L(`I-joist rafters ${R.ins.t} deep, Warmcel full fill`, R.ins.t, "Structure and insulation", R.ins.src, "insulation"),
        L("12 Smartply Propassiv, taped", 12, "Airtight and vapour-control layer", "Jengo dwg / Folia / Broadaxe all agree", "membrane"),
        L("50 service battens", 50, "Service zone for cables", "Folia DD150", "void"),
        L(`${FIN.ceilings ? FIN.ceilings[0].toUpperCase() + FIN.ceilings.slice(1) : "Lime plaster"} on a carrier board`, null, "Ceiling finish", FIN.src || "Omar 29 Nov", "finish") ] } ];

  const origin = s => /Omar[^;]*propos|proposed/i.test(s) ? ["prop", "Omar, proposed"] : /\bOmar\b/.test(s) ? ["upd", "Updated by Omar"] : /\b(JV|JC|Jengo)\b/.test(s) ? ["orig", "Jengo (Andy)"] : /\b(FA|Folia)\b/.test(s) ? ["orig", "Folia (Matt)"] : /SP Associates|H\+H|PLAN/i.test(s) ? ["orig", "Consultant"] : /\bASM\b/.test(s) ? ["asm", "Assumed"] : ["asm", "Other"];
  const Q = Object.fromEntries((S.openQuestions || []).map(q => [q.id, q]));
  const h = t => t ? Math.max(14, Math.min(120, t * 0.32)) : 10;
  const nav = document.getElementById("secNav"), main = document.getElementById("secMain");
  nav.innerHTML = SECTIONS.map(s => `<a href="#${s.id}">${E(s.title)}</a>`).join("");
  main.innerHTML = SECTIONS.map(s => { const tot = s.layers.reduce((a, l) => a + (l.t || 0), 0);
    return `<section class="sec" id="${s.id}"><div class="sechead"><h2>${E(s.title)}</h2><a class="tb" href="../?cut=${s.cut}">See it cut in the model</a></div><p class="note">${E(s.note)} Bands are roughly to thickness.</p>
      <ol class="stack">${s.layers.map(l => { const [oc, ol] = origin(l.src); return `<li><span class="band k-${l.kind}" style="height:${h(l.t)}px"></span>
        <div class="txt"><b>${E(l.name)}</b>${l.t ? ` <span class="mm">${l.t} mm</span>` : ""}<br><span>${E(l.purpose)}</span>
        <div class="meta"><span class="org org-${oc}">${E(ol)}</span>${l.q && Q[l.q] ? ` <span class="qtag" title="${E(Q[l.q].text)}">Open question ${E(l.q)}</span>` : ""}</div></div></li>`; }).join("")}</ol>
      <p class="note">Listed thicknesses add up to about ${tot} mm.</p></section>`; }).join("")
    + `<section class="sec" id="questions"><h2>Open questions</h2><ol class="qs">${(S.openQuestions || []).map(q => `<li><b>${E(q.id)}</b> (${E(q.who)}) ${E(q.text)}</li>`).join("")}</ol></section>`;
})();
