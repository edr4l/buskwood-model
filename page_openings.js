
// WINDOWS & DOORS (Omar 27 Dec): a supplier-neutral schedule of every unit, read from the walls' openings in SPEC so it stays in
// step with the model. The spec lines and rule thresholds live in SPEC.openingsSpec. Filter by phase and type; click a heading to sort.
{
  const OS = SPEC.openingsSpec, W = SPEC.walls, PB = SPEC.phaseB, E2 = s => esc(s == null ? "" : String(s));
  const ffRel = PB.ffJoists.topRel + SPEC.interior.ffDeck.t - PB.FFLrel; // Phase B first-floor finish above Phase B's floor
  const U = [], ALL = []; // U: glazing order; ALL: every placed unit (incl. the bespoke D3 in both its places), for the model tags
  const TW = (W.Atemp && W.Atemp.walls) || {};
  [["A", W.A], ["B", W.B], ["A", TW, true]].forEach(([ph, walls, temp]) => Object.entries(walls).forEach(([side, w]) => (w.openings || []).forEach((o, i) => {
    const code = (o.ref || "").match(/^[WD]\d+/), note = (o.ref || "").replace(/^[WD]\d+\s*/, "").replace(/\(pos [\d, ]+[,;]\s*([A-Za-z][^)]*)\)/g, "$1").replace(/\(pos [\d, ]+\)/g, "").trim().replace(/^(GF|FF)\b,?\s*/, "")
      .replace(/\b(door\s+)?\d+x\d+(\s+(fixed|sliding))?/g, "").replace(/^[\s+,]*(fixed|sliding)?[\s+,]*$/, "").replace(/^[\s+,]+|[\s+,]+$/g, "").trim();
    const head = (ph === "A" ? W.headClear : o.head) - 10, hasDoor = o.units.some(u => u.kind === "door" || u.kind === "slide");
    o.units.forEach((u, k) => {
      // first floor if the frame sits mostly above the FF level; a window whose bottom is below the FF finish but whose head is above it lights the stair
      let floor = ph === "B" && head - u.h > ffRel - 200 ? "FF" : "GF"; if (floor === "FF" && head - u.h < ffRel) floor = "Stair";
      const base = floor === "FF" ? ffRel : 0, sill = Math.round(head - u.h - base);
      const opens = !["fixed"].includes(u.kind), isDoor = u.kind === "door" || u.kind === "slide";
      const hand = (u.name.match(/Side-hung (L|R)/) || [])[1], type = (OS.kinds[u.kind] || u.kind) + (hand ? " " + hand : "") + ((u.kind === "side" || u.kind === "tilt") && /fixed/i.test(u.name) ? " + fixed" : "");
      const uw = OS.uw[isDoor ? (u.kind === "slide" ? "slide" : "door") : "window"];
      const req = [];
      if (isDoor || (floor === "GF" && opens)) req.push(["PAS 24", OS.security.rule]);
      if (isDoor || hasDoor || sill < OS.safety.sill) req.push(["Safety glass", OS.safety.rule]);
      if (floor !== "GF" && opens && sill < OS.guarding.sill) req.push(["Guarding", OS.guarding.rule]);
      if (/escape/i.test(u.name)) req.push(["Escape", "Escape casement (as drawn)"]);
      else if (floor === "FF" && opens) req.push(["Escape?", OS.escape.rule]);
      if (floor === "Stair" && opens) req.push(["Guarding", "Stair window: check guarding and safety glass against the stair and landing (Approved Document K)"]);
      if (opens && !isDoor && OS.inward.walls.includes(side)) req.push(["Opens in", OS.inward.rule]);
      const ref = code ? code[0] + (o.units.length > 1 ? String.fromCharCode(97 + k) : "") : `A-${side}${i + 1}${o.units.length > 1 ? String.fromCharCode(97 + k) : ""}`;
      const pre = temp ? `${w.name} opening ${i + 1}: pos ${u.pos} ${u.w}x${u.h}` : ph === "A" ? `${side} opening ${i + 1}: pos ${u.pos} ${u.w}x${u.h}` : `B ${side} ${o.ref}: pos ${u.pos} ${u.w}x${u.h}`;
      const row = { ref, ph, side, floor, type, door: isDoor, w: u.w, h: u.h, area: u.w * u.h / 1e6, sill: isDoor ? 0 : sill, uw, req, note: [note, u.asm].filter(Boolean).join("; "), quoted: u.bespoke ? "" : `Idealcombi pos ${u.pos}: ${u.name}`,
        bespoke: !!u.bespoke, temp: !!temp, name: u.name, where: temp ? "Phase A alone: temporary west wall, in line with the entrance corridor" : `Phase ${ph}, ${side} wall`,
        find: m => (u.bespoke ? m.group === "doorLeaf" : m.group === "glass") && m.phase === ph && m.label.startsWith(pre) };
      if (o.moved) row.moved = o.moved;
      ALL.push(row); if (!u.bespoke && !o.moved) U.push(row);
    });
  })));

  ALL.filter(r => r.moved).forEach(r => { const b = U.find(x => x.ref === r.moved); if (b) b.note = [b.note, "fitted first in Phase A's temporary west wall, moved here when Phase B is built"].filter(Boolean).join("; "); });
  const sec = document.createElement("div"); sec.id = "openings"; sec.className = "matsec";
  sec.innerHTML = `<h2>Windows &amp; doors</h2>
    <p class="sub">Every window and door in the model, with the spec it needs. Supplier not chosen; "Quoted as" is only the Idealcombi reference.</p>
    <ul class="opall"><li><b>Glazing:</b> ${E2(OS.glazing)}</li><li><b>U-value targets (Uw):</b> windows ${OS.uw.window.map(v => v.toFixed(1)).join("–")}, doors ${OS.uw.door.map(v => v.toFixed(1)).join("–")} W/m²K. Building regs: no worse than ${OS.regs.limit}; the notional dwelling uses ${OS.regs.notionalWindow} for windows and glazed doors, ${OS.regs.notionalDoor.toFixed(1)} for doors under 60% glass</li>
      <li><b>Frames:</b> ${E2(OS.frame)}</li><li><b>Fitting:</b> ${E2(OS.install)}</li><li><b>Ventilation:</b> ${E2(OS.vents)}</li></ul>
    <div class="matbar"><div class="seg" role="group" aria-label="Phase">${[["all", "Whole house"], ["A", "Phase A"], ["B", "Phase B"]].map(([k, t]) => `<button type="button" data-oph="${k}" aria-pressed="${k === "all"}">${t}</button>`).join("")}</div>
      <div class="seg" role="group" aria-label="Type">${[["all", "All"], ["win", "Windows"], ["door", "Doors"]].map(([k, t]) => `<button type="button" data-oty="${k}" aria-pressed="${k === "all"}">${t}</button>`).join("")}</div></div>
    <div class="mscroll"><table class="mat optab"><thead><tr></tr></thead><tbody></tbody><tfoot></tfoot></table></div>
    <h3 class="oph3">Doors made or bought separately</h3><p class="sub">Not in the glazing order.</p>
    <div class="mscroll"><table class="mat opbes"><thead><tr><th>Ref</th><th>Type</th><th class="n">Size w×h</th><th>Where</th><th>Needs</th></tr></thead><tbody>${(() => { const seen = {}; return ALL.filter(u => u.bespoke && !seen[u.ref] && (seen[u.ref] = 1)).map(u => { const at = ALL.filter(x => x.bespoke && x.ref === u.ref).sort((x, y) => y.temp - x.temp).map((x, k, arr) => x.temp ? x.where : (arr.length > 1 ? "then " : "") + "Phase B's south entrance, when Phase B is built").join("; "); return `<tr><td class="opref"><b>${E2(u.ref)}</b></td><td>${E2(u.name)}</td><td class="n">${u.w}×${u.h}</td><td>${E2(at)}</td><td>${OS.bespokeDoor.map(([t, r]) => `<span class="optag" title="${E2(r)}" tabindex="0">${E2(t)}</span>`).join(" ")}</td></tr>`; }).join(""); })()}</tbody></table></div>
    <p class="sub">Tags: hover or tap for the rule. Sills are measured from the frame bottom to that floor's finished level; "Stair" windows from the ground floor.</p>`;
  const after = document.getElementById("materials"); if (after) after.after(sec); else document.getElementById("tables").prepend(sec);
  const COLS = [["ref", "Ref"], ["ph", "Phase"], ["side", "Wall"], ["floor", "Floor"], ["type", "Type"], ["w", "Frame w×h", "n"], ["area", "Area m²", "n"], ["sill", "Sill", "n"], ["uw", "Uw target", "n"], ["req", "Needs"], ["note", "Notes"], ["quoted", "Quoted as"]];
  let ph = "all", ty = "all", sortK = "ref", dir = 1;
  const rows = () => U.filter(u => (ph === "all" || u.ph === ph) && (ty === "all" || (ty === "door") === u.door));
  const cmp = (a, b) => { const x = sortK === "uw" ? a.uw[0] : sortK === "req" ? a.req.length : a[sortK], y = sortK === "uw" ? b.uw[0] : sortK === "req" ? b.req.length : b[sortK];
    return (typeof x === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * dir; };
  const render = () => {
    const t = sec.querySelector(".optab"), R = rows().sort(cmp);
    t.tHead.rows[0].innerHTML = COLS.map(([k, l, n]) => `<th${n ? ` class="n"` : ""} aria-sort="${sortK === k ? (dir > 0 ? "ascending" : "descending") : "none"}"><button type="button" class="opsort" data-k="${k}">${l}${sortK === k ? (dir > 0 ? " ▲" : " ▼") : ""}</button></th>`).join("");
    t.tBodies[0].innerHTML = R.map(u => `<tr><td class="opref"><b>${E2(u.ref)}</b></td><td>${u.ph}</td><td>${u.side}</td><td>${u.floor}</td><td>${E2(u.type)}</td><td class="n">${u.w}×${u.h}</td><td class="n">${u.area.toFixed(2)}</td><td class="n">${u.door ? "–" : u.sill}</td>
      <td class="n">${u.uw.map(v => v.toFixed(1)).join("–")}</td><td>${u.req.map(([tg, r]) => `<span class="optag" title="${E2(r)}" tabindex="0">${E2(tg)}</span>`).join(" ")}</td><td>${E2(u.note)}</td><td class="opq">${E2(u.quoted)}</td></tr>`).join("");
    const a = R.reduce((s, u) => s + u.area, 0), nd = R.filter(u => u.door).length;
    t.tFoot.innerHTML = `<tr><td colspan="${COLS.length}">${R.length} unit${R.length === 1 ? "" : "s"}: ${R.length - nd} window${R.length - nd === 1 ? "" : "s"}, ${nd} door${nd === 1 ? "" : "s"}. Frame area ${a.toFixed(1)} m².</td></tr>`;
  };
  sec.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.oph) { ph = b.dataset.oph; sec.querySelectorAll("[data-oph]").forEach(x => x.setAttribute("aria-pressed", x === b)); }
    else if (b.dataset.oty) { ty = b.dataset.oty; sec.querySelectorAll("[data-oty]").forEach(x => x.setAttribute("aria-pressed", x === b)); }
    else if (b.dataset.k) { if (sortK === b.dataset.k) dir = -dir; else { sortK = b.dataset.k; dir = 1; } }
    else return;
    render(); });
  render();
  const bl = document.querySelector('.tools a[href="#materials"]');
  if (bl) { const a = document.createElement("a"); a.className = "tb"; a.href = "#openings"; a.textContent = "Windows & doors"; bl.after(a); }

  // refs on the model (Omar 27 Dec): one tag per unit on its outside face, off until "Window & door refs" is ticked
  const opGrp = new THREE.Group(); opGrp.visible = false; scene.add(opGrp);
  const mid = { A: [6800, 4600], B: [-3700, 800] };
  ALL.forEach(u => { const m = O.members.find(u.find); if (!m) return; const b = m.box;
    const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], thinX = b[3] - b[0] < b[4] - b[1], [mx, my] = mid[u.ph];
    if (thinX) c[0] += Math.sign(c[0] - mx) * 260; else c[1] += Math.sign(c[1] - my) * 260;
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96; const k = cv.getContext("2d");
    k.fillStyle = "rgba(255,255,255,0.95)"; k.fillRect(0, 0, 256, 96); k.strokeStyle = "#1f4e8c"; k.lineWidth = 5; k.strokeRect(3, 3, 250, 90);
    k.font = "700 54px Schibsted Grotesk, sans-serif"; k.fillStyle = "#1f4e8c"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(u.ref, 128, 50);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv) })); sp.scale.set(1.1, 0.41, 1);
    sp.position.copy(toW(...c)); sp.userData = { phase: u.ph, ff: u.floor === "FF", temp: u.temp }; opGrp.add(sp); });
  let opOn = false;
  opLblSync = () => { opGrp.visible = opOn && !window.__walking; opGrp.children.forEach(s => s.visible = !!phaseOn[s.userData.phase] && !(s.userData.ff && ffOff) && !(s.userData.temp && (phaseOn.B || !tempOn))); };
  document.getElementById("oplbl").addEventListener("change", e => { opOn = e.target.checked; layout(); });
}
