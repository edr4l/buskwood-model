// MATERIALS & QUOTE LISTS (18 Dec). Buying lines (BUY, from buy.js) grouped by product, family and supplier, split into
// Foundations (A+B) / Phase A / Phase B. Grouping lives in SPEC.materials. "Show" isolates the parts in the 3D view.
(() => {
  const MC = SPEC.materials, $ = id => document.getElementById(id), E = s => esc(s == null ? "" : String(s));
  const STG = Object.fromEntries(MC.stages), STAGES = MC.stages.map(s => s[0]).filter(s => s !== "all");
  const famIx = k => MC.families.findIndex(([, re]) => re.test(k));
  const supOf = k => MC.suppliers.find(([, re]) => re.test(k))[0];
  const NOTE = { assumed: "Qty assumed – to confirm", stated: "As specified", gap: "Not yet quantified", measured: "Measured from the model" };
  const r2 = x => Math.round(x * 100) / 100, fq = x => (Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : r2(x)).toLocaleString("en-GB");

  // every buying line, with stage, family, supplier, product and the takeoff lines it is measured from
  const raw = [];
  for (const ph of ["A", "B"]) (BUY.rows[ph] || []).forEach(r => raw.push({ ...r, ph }));
  (BUY.site || []).forEach(s => raw.push({ cat: "Site", item: s.item, size: "", qty: s.qty, unit: s.unit, status: "measured", ph: s.phase === "B now" || s.phase === "B later" ? "B" : "A", site: true }));
  const LINES = raw.filter(r => r.qty > 0).map(r => {
    const k = `${r.cat}|${r.item}`, mg = MC.merge.find(([, re]) => re.test(r.item)), dash = r.item.split(" – ");
    const tm = MC.maps.find(([a]) => a.test(r.item));
    const tos = r.site ? O.takeoff.filter(t => t.item === r.item) : tm ? O.takeoff.filter(t => tm[1].test(t.item) && (r.ph === "B" ? t.phase === "B later" : t.phase !== "B later")) : [];
    return { ...r, stage: MC.foundations.test(k) ? "F" : r.ph, fam: famIx(k), sup: supOf(k), name: mg ? mg[0] : r.item,
      use: mg ? (dash.length > 1 ? dash.slice(1).join(" – ").replace(/^for /, "") : mg[2]) : "", tos };
  });
  const FAMS = MC.families.map(f => f[0]), SUPS = MC.suppliers.map(s => s[0]);

  // members drawn for a set of lines (phase-aware), and how much of the takeoff behind them is drawn
  const lineHits = l => l._h || (l._h = (() => { const hit = new Set(); let d = 0; const sm = (MC.show || []).find(([re]) => re.test(l.item));
    if (sm) { const g = new Set(sm[1]); meshes.forEach(m => { const p = m.userData.phase; if (g.has(m.userData.group) && (l.ph === "B" ? p === "B" : p !== "B")) hit.add(m); }); return { hit, n: 1, d: hit.size ? 1 : 0 }; }
    l.tos.forEach(t => { const g = new Set(t.groups || []); let any = false;
      meshes.forEach(m => { const p = m.userData.phase; if (g.has(m.userData.group) && (l.ph === "B" ? p === "B" : p !== "B")) { hit.add(m); any = true; } }); if (any) d++; });
    return { hit, n: l.tos.length, d }; })());
  const hitsOf = lines => { const hit = new Set(); let n = 0, d = 0;
    lines.forEach(l => { const h = lineHits(l); h.hit.forEach(m => hit.add(m)); n += h.n; d += h.d; });
    return { hit, pct: n ? Math.round(100 * d / n) : 0 }; };

  // product rows for a stage
  const packs = ls => { const c = {}; let n = 0;
    for (const l of ls) { const s = String(l.size || ""), mm = [...s.matchAll(/(\d+) × ([\d.]+) m/g)];
      if (mm.length) mm.forEach(m => { c[m[2]] = (c[m[2]] || 0) + +m[1]; n += +m[1]; });
      else if (/^[\d.]+ m$/.test(s)) { c[parseFloat(s)] = (c[parseFloat(s)] || 0) + l.qty; n += l.qty; } else return null; }
    return n === ls.reduce((a, l) => a + l.qty, 0) ? Object.keys(c).sort((a, b) => b - a).map(k => `${c[k]} × ${(+k).toFixed(1)} m`).join(", ") : null; };
  const products = stage => { const P = new Map();
    LINES.filter(l => stage === "all" || l.stage === stage).forEach(l => { const key = `${l.fam}|${l.name}|${l.unit}`;
      if (!P.has(key)) P.set(key, { key, name: l.name, fam: l.fam, sup: l.sup, unit: l.unit, lines: [], q: { F: 0, A: 0, B: 0 } });
      const p = P.get(key); p.lines.push(l); p.q[l.stage] += l.qty; });
    return [...P.values()].map(p => { const ls = p.lines, sizes = [...new Set(ls.map(l => l.size).filter(Boolean))];
      p.total = p.q.F + p.q.A + p.q.B; p.size = (/lengths/.test(p.unit) && packs(ls)) || sizes.join(" / ");
      p.use = [...new Set(ls.map(l => l.use).filter(Boolean))].join(", ");
      p.note = [...new Set(ls.map(l => l.status === "measured" && /m³ \(solid\)/.test(l.unit) ? "Solid volume, before bulking" : NOTE[l.status]).filter(Boolean))].join("; ");
      return p; }).sort((a, b) => a.fam - b.fam || a.name.localeCompare(b.name)); };

  // ---- markup
  const sec = document.createElement("div"); sec.id = "materials"; sec.className = "matsec";
  $("tables").prepend(sec);
  let stage = MC.startStage, view = "mat", sel = "";
  sec.innerHTML = `<h2>Buying list</h2>
    <p class="sub">What to order, grouped by product, with waste and rounding to stock sizes included. Foundations for both phases are one stage, done at once; Phase A and Phase B start at the damp-proof course. <b>Show</b> picks the parts out in the model; the % says how much of each item is drawn. ▸ on a line shows the workings behind it.</p>
    <div class="matbar"><div class="seg" id="matStage" role="group" aria-label="Stage">${MC.stages.map(([k, n]) => `<button type="button" data-s="${k}">${E(n)}</button>`).join("")}</div>
      <div class="seg" id="matView" role="group" aria-label="Group by"><button type="button" data-v="mat">By material</button><button type="button" data-v="sup">Quote lists, by supplier</button></div>
      <select id="matOnly" class="mb" aria-label="Family">${["<option value=\"\">All materials</option>", ...MC.families.map(([f], i) => `<option value="${i}">${E(f)} only</option>`)].join("")}</select>
      <button type="button" class="mb" id="matCsv">Download CSV</button><button type="button" class="mb" id="matPrint">Print / save PDF</button></div>
    <div id="matBody"></div>`;
  const qCols = () => stage === "all" ? STAGES.map(s => `<th class="n">${E(STG[s].replace(" (A+B)", ""))}</th>`).join("") + `<th class="n">Total</th>` : `<th class="n">Qty</th>`;
  const qCells = p => stage === "all" ? STAGES.map(s => `<td class="n">${p.q[s] ? fq(p.q[s]) : ""}</td>`).join("") + `<td class="n"><b>${fq(p.total)}</b></td>` : `<td class="n"><b>${fq(p.total)}</b></td>`;
  const showBtn = (kind, id, lines) => { const { pct } = hitsOf(lines);
    return pct ? `<button type="button" class="mshow" data-${kind}="${E(id)}">Show <small>${pct}% drawn</small></button>` : `<span class="mnot">not drawn</span>`; };
  const detail = p => p.lines.map(l => `<div class="mline"><b>${E(STG[l.stage])}</b> · ${E(l.item)} · ${fq(l.qty)} ${E(l.unit)}${l.basis ? ` <small>(${E(l.basis)})</small>` : ""}
      ${l.tos.length ? `<ul>${l.tos.map(t => `<li><button type="button" class="mlink" data-to="${O.takeoff.indexOf(t)}">${E(t.item)}</button> — ${fq(t.qty)} ${E(t.unit)} ${typeof originTag === "function" ? originTag(t) : ""}</li>`).join("")}</ul>` : `<div class="mnone">No workings line: quantity set in the buying list${l.basis ? "" : ""}.</div>`}</div>`).join("");
  let PR = [];

  // ---- one shared selection: stage + material. The Materials list, the takeoff table, the Show-material picker,
  // the model's build stage and the isolated parts in the model all follow it.
  const famOf = s => s ? +(s[0] === "f" ? s.slice(1) : s.slice(1).split("|")[0]) : null;
  const labelOf = s => s[0] === "f" ? FAMS[famOf(s)] : (products(stage).find(p => p.key === s.slice(1)) || {}).name;
  const linesOf = s => s[0] === "f" ? products(stage).filter(p => p.fam === famOf(s)).flatMap(p => p.lines) : (products(stage).find(p => p.key === s.slice(1)) || { lines: [] }).lines;
  let shown = "";
  const setState = (ch, from) => {
    if ("stage" in ch) stage = ch.stage; if ("sel" in ch) sel = ch.sel || "";
    const all = products(stage);
    if (sel[0] === "p" && !all.some(p => p.key === sel.slice(1))) sel = all.some(p => p.fam === famOf(sel)) ? "f" + famOf(sel) : "";
    if (sel[0] === "f" && !all.some(p => p.fam === famOf(sel))) sel = "";
    if ("stage" in ch && from !== "model" && MC.modelStage) { const ms = MC.modelStage[stage], s = $("stage"); if (ms && s && s.value !== ms) { s.value = ms; setStage(ms); } }
    render(); syncModel(); syncTakeoff();
  };
  const render = () => {
    PR = products(stage).filter(p => !sel || p.fam === famOf(sel)); $("matOnly").value = sel ? famOf(sel) : "";
    sec.querySelectorAll("#matStage button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === stage));
    sec.querySelectorAll("#matView button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === view));
    const head = `<th>Item</th><th>Size / spec</th>${qCols()}<th>Unit</th>`, op = sel ? " open" : "", hi = p => sel === "p" + p.key ? ` class="msel"` : "";
    let h = "";
    if (view === "mat") FAMS.forEach((f, fi) => { const ps = PR.filter(p => p.fam === fi); if (!ps.length) return;
      h += `<details class="mfam"${op}><summary><span class="mft">${E(f)}</span> <small>${ps.length} item${ps.length > 1 ? "s" : ""}</small> ${showBtn("fam", fi, ps.flatMap(p => p.lines))}</summary>
        <div class="mscroll"><table class="mat"><thead><tr>${head}<th>Used for</th><th>Supplier</th><th></th></tr></thead><tbody>${ps.map(p => `<tr${hi(p)}><td><button type="button" class="mx" aria-expanded="false" aria-label="Show the lines behind this">▸</button> ${E(p.name)}</td><td>${E(p.size)}</td>${qCells(p)}<td>${E(p.unit)}</td><td>${E(p.use)}</td><td>${E(p.sup)}</td><td>${showBtn("prod", p.key, p.lines)}</td></tr><tr class="mdet" hidden><td colspan="12">${detail(p)}</td></tr>`).join("")}</tbody></table></div></details>`; });
    else SUPS.forEach(s => { const ps = PR.filter(p => p.sup === s); if (!ps.length) return;
      h += `<details class="mfam"${op}><summary><span class="mft">${E(s)}</span> <small>${ps.length} line${ps.length > 1 ? "s" : ""}</small> <button type="button" class="mb mprint" data-sup="${E(s)}">Print this list</button> <button type="button" class="mb mcsv" data-sup="${E(s)}">CSV</button></summary>
        <div class="mscroll"><table class="mat"><thead><tr>${head}<th>Family</th><th>Notes</th></tr></thead><tbody>${ps.map(p => `<tr${hi(p)}><td>${E(p.name)}${p.use ? ` <small>(${E(p.use)})</small>` : ""}</td><td>${E(p.size)}</td>${qCells(p)}<td>${E(p.unit)}</td><td>${E(FAMS[p.fam])}</td><td>${E(p.note)}</td></tr>`).join("")}</tbody></table></div></details>`; });
    $("matBody").innerHTML = h || `<p class="sub">Nothing to buy at this stage.</p>`;
    fillPick();
  };
  sec.addEventListener("change", e => { if (e.target.id === "matOnly") setState({ sel: e.target.value === "" ? "" : "f" + e.target.value }); });
  sec.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s) return setState({ stage: b.dataset.s });
    if (b.dataset.v) { view = b.dataset.v; return render(); }
    if (b.dataset.to !== undefined) { const r = $("to" + b.dataset.to); if (r) { document.querySelectorAll("#takeoff tr.hl").forEach(x => x.classList.remove("hl")); r.hidden = false; r.classList.add("hl"); goTo(r); } return; }
    if (b.classList.contains("mx")) { const d = b.closest("tr").nextElementSibling, o = d.hidden; d.hidden = !o; b.textContent = o ? "▾" : "▸"; b.setAttribute("aria-expanded", o); return; }
    if (b.dataset.fam !== undefined || b.dataset.prod !== undefined) { e.preventDefault(); setState({ sel: b.dataset.fam !== undefined ? "f" + b.dataset.fam : "p" + b.dataset.prod }); return window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (b.id === "matCsv") return csv(PR, "");
    if (b.classList.contains("mcsv")) { e.preventDefault(); return csv(PR.filter(p => p.sup === b.dataset.sup), b.dataset.sup); }
    if (b.id === "matPrint") return print(view === "sup" ? SUPS : null);
    if (b.classList.contains("mprint")) { e.preventDefault(); return print([b.dataset.sup]); }
  });

  // ---- CSV and print
  const fname = s => s.replace(/[^A-Za-z0-9 ._-]/g, "").replace(/\s+/g, " ").trim();
  const csv = (ps, sup) => { const q = v => { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const qh = stage === "all" ? [...STAGES.map(s => STG[s]), "Total"] : ["Qty"];
    const L = [["Stage", "Supplier", "Family", "Item", "Used for", "Size / spec", ...qh, "Unit", "Price (ex VAT)", "Notes"].map(q).join(",")];
    ps.forEach(p => L.push([STG[stage], p.sup, FAMS[p.fam], p.name, p.use, p.size, ...(stage === "all" ? [...STAGES.map(s => p.q[s] ? r2(p.q[s]) : ""), r2(p.total)] : [r2(p.total)]), p.unit, "", p.note].map(q).join(",")));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/csv" }));
    a.download = fname(`Buskwood ${sup || (view === "sup" ? "quote lists" : "materials")} - ${STG[stage]}.csv`); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const print = sups => {
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const sets = sups ? sups.map(s => [s, PR.filter(p => p.sup === s)]) : FAMS.map((f, i) => [f, PR.filter(p => p.fam === i)]);
    const qh = stage === "all" ? STAGES.map(s => `<th class="n">${E(STG[s].replace(" (A+B)", ""))}</th>`).join("") + `<th class="n">Total</th>` : `<th class="n">Qty</th>`;
    const pages = sets.filter(([, ps]) => ps.length).map(([t, ps]) => `<section class="pp"><h1>House for Buskwood Farm</h1>
      <p class="pm"><b>${sups ? "Quote request: " : ""}${E(t)}</b> · ${E(STG[stage])} · ${E(date)}</p>
      ${sups ? `<p class="pm">Delivery to: ______________________________ &nbsp; Required by: ____________ &nbsp; Contact: ______________________</p>` : ""}
      <table><thead><tr><th>#</th><th>Item</th><th>Size / spec</th>${qh}<th>Unit</th>${sups ? `<th class="pr">Price (ex VAT)</th>` : ""}<th>Notes</th></tr></thead>
      <tbody>${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${E(p.name)}${p.use ? ` <small>(${E(p.use)})</small>` : ""}</td><td>${E(p.size)}</td>${stage === "all" ? STAGES.map(s => `<td class="n">${p.q[s] ? fq(p.q[s]) : ""}</td>`).join("") : ""}<td class="n"><b>${fq(p.total)}</b></td><td>${E(p.unit)}</td>${sups ? `<td class="pr"></td>` : ""}<td>${E(p.note)}</td></tr>`).join("")}</tbody></table>
      <p class="pf">Quantities are measured from the project model and drawings and include waste and rounding to stock sizes. Please quote for the quantities shown and note any alternative products or pack sizes.</p></section>`).join("");
    let box = $("matPrintBox"); if (!box) { box = document.createElement("div"); box.id = "matPrintBox"; document.body.appendChild(box); }
    box.innerHTML = pages; document.body.classList.add("mprinting");
    const done = () => { document.body.classList.remove("mprinting"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); window.print(); };


  // ---- isolate in the 3D view
  const ghost = new THREE.MeshBasicMaterial({ color: 0x8d969b, transparent: true, opacity: 0.07, depthWrite: false });
  const ISO = { hit: null };
  const MS = new Set(meshes), save = o => { if (o.userData._v0 === undefined) o.userData._v0 = o.visible; };
  const apply = () => { if (!ISO.hit) return;
    const keep = new Set(); ISO.hit.forEach(m => { for (let p = m.parent; p && p !== scene; p = p.parent) keep.add(p); });
    meshes.forEach(m => { if (m.userData._m0 === undefined) m.userData._m0 = m.material;
      const on = ISO.hit.has(m); m.children.forEach(c => { save(c); c.visible = on && c.userData._v0; });
      if (on) { m.material = m.userData._m0; m.visible = true; } else { m.visible = m.visible && !!m.parent && m.parent.visible; m.material = ghost; } });
    scene.traverse(o => { if (o === scene || MS.has(o) || MS.has(o.parent)) return;
      if (keep.has(o)) { save(o); o.visible = true; } else if (o.isMesh || o.isLine || o.isSprite || o.isPoints) { save(o); o.visible = false; } }); };
  const clearIso = () => { if (!ISO.hit) return; ISO.hit = null;
    meshes.forEach(m => { if (m.userData._m0 !== undefined) m.material = m.userData._m0; });
    scene.traverse(o => { if (o.userData && o.userData._v0 !== undefined) { o.visible = o.userData._v0; delete o.userData._v0; } });
    layout(); $("gnd").dispatchEvent(new Event("change")); };
  const banner = document.createElement("div"); banner.id = "matBanner"; banner.hidden = true; banner.className = "matbanner";
  $("fig").appendChild(banner);
  const syncModel = () => {
    if (ISO.hit) clearIso();
    if (!sel) { banner.hidden = true; shown = ""; return; }
    const { hit, pct } = hitsOf(linesOf(sel));
    banner.innerHTML = `<span>Showing <b>${E(labelOf(sel))}</b> · ${E(STG[stage])} · ${hit.size ? pct + "% drawn" : "not drawn"}</span><button type="button" id="matList">List</button><button type="button" id="matClear">Clear</button>`; banner.hidden = false;
    if (!hit.size) { shown = sel + stage; return; }
    ISO.hit = hit; apply();
    if (shown !== sel + stage) { shown = sel + stage; const bx = new THREE.Box3(); hit.forEach(m => bx.expandByObject(m)); const c = bx.getCenter(new THREE.Vector3()), r = bx.getSize(new THREE.Vector3()).length();
      const dir = cam.position.clone().sub(ctl.target).normalize(); ctl.target.copy(c); cam.position.copy(c).add(dir.multiplyScalar(Math.max(r * 1.1, 6))); ctl.update(); }
  };
  // takeoff table: only the lines behind the selected material
  const toTable = $("takeoff"), toNote = document.createElement("p"); toNote.className = "matTo"; toNote.hidden = true;
  if (toTable) (toTable.closest(".scroll") || toTable).before(toNote);
  const syncTakeoff = () => { if (!toTable) return;
    const ix = new Set(sel ? linesOf(sel).flatMap(l => l.tos.map(t => O.takeoff.indexOf(t))) : []);
    toTable.querySelectorAll("tbody tr[id^=to], tr[id^=to]").forEach(r => r.hidden = !!sel && !ix.has(+r.id.slice(2)));
    toNote.hidden = !sel;
    if (sel) toNote.innerHTML = `Takeoff filtered to <b>${E(labelOf(sel))}</b> · ${E(STG[stage])} · ${ix.size ? ix.size + " line" + (ix.size > 1 ? "s" : "") : "no takeoff lines; its quantity comes from the buying list"} <button type="button" class="mb" data-mclear="1">Show all</button>`; };
  toNote.addEventListener("click", e => { if (e.target.dataset.mclear) setState({ sel: "" }); });
  banner.addEventListener("click", e => { if (e.target.id === "matClear") setState({ sel: "" });
    if (e.target.id === "matList") { view = "mat"; render(); goTo(sec); } });
  $("side").addEventListener("change", e => { if (ISO.hit && !e.target.closest("#matPick")) setTimeout(apply); });
  if ($("stage")) $("stage").addEventListener("change", e => { const m = MC.stageFromModel && MC.stageFromModel[e.target.value]; if (m && m !== stage) setState({ stage: m }, "model"); });
  if ($("resetAll")) $("resetAll").addEventListener("click", () => { view = "mat"; shown = ""; setState({ stage: MC.startStage, sel: "" }, "model"); });

  // ---- picker in the Layers & key panel
  const pick = document.createElement("details"); pick.id = "matPick";
  pick.innerHTML = `<summary>Show material</summary><div>
    <label class="t">Stage <select id="matPStage" style="font:inherit;margin-left:6px">${MC.stages.map(([k, n]) => `<option value="${k}">${E(n)}</option>`).join("")}</select></label>
    <label class="t">Material <select id="matSel" style="font:inherit;margin-left:6px;max-width:100%"></select></label>
    <button type="button" id="matPClear" style="margin-top:4px">Clear</button></div>`;
  $("side").insertBefore(pick, $("side").querySelector(".foot"));
  function fillPick() { const s = $("matSel"); if (!s) return; $("matPStage").value = stage; const all = products(stage);
    s.innerHTML = `<option value="">— none —</option>` + FAMS.map((f, fi) => { const ps = all.filter(p => p.fam === fi); if (!ps.length) return "";
      return `<optgroup label="${E(f)}"><option value="f${fi}">All ${E(f.toLowerCase())}</option>${ps.map(p => `<option value="p${E(p.key)}">${E(p.name)}${hitsOf(p.lines).pct ? "" : " (not drawn)"}</option>`).join("")}</optgroup>`; }).join("");
    s.value = sel; }
  pick.addEventListener("change", e => { if (e.target.id === "matPStage") setState({ stage: e.target.value }); if (e.target.id === "matSel") setState({ sel: e.target.value }); });
  pick.addEventListener("click", e => { if (e.target.id === "matPClear") setState({ sel: "" }); });

  // header links scroll by script (hash links don't move the page inside some frames)
  const tl = document.querySelector('.tools a[href="#tables"]');
  const toBlock = toTable && (toTable.closest(".scroll") || toTable).parentElement;
  if (toBlock) { const w = document.createElement("div"); w.id = "workings"; w.className = "wkhead";
    w.innerHTML = `<h2>Workings</h2><p class="sub">How each quantity in the buying list was measured: every element, with its spec, waste, origin and source. "Bought as" names the buying-list line it goes into.</p>`; toBlock.before(w);
    // labour: own section between the buying list and the workings; empty until rows are added in SPEC.labour
    const LB = SPEC.labour || { rows: [] }, lb = document.createElement("div"); lb.id = "labour"; lb.className = "wkhead";
    const lr = LB.rows || [], lt = lr.reduce((s, r) => s + (r.days || 0) * (r.rate || 0), 0);
    lb.innerHTML = `<h2>Labour</h2>` + (lr.length ? `<div class="scroll"><table class="mtab"><thead><tr><th>Stage</th><th>Task</th><th>Who</th><th>Days</th><th>£/day</th><th>Cost</th><th>Source</th></tr></thead><tbody>${lr.map(r => `<tr><td>${E(r.stage)}</td><td>${E(r.task)}</td><td>${E(r.who)}</td><td>${r.days ?? ""}</td><td>${r.rate ?? ""}</td><td>${r.days && r.rate ? "£" + Math.round(r.days * r.rate).toLocaleString() : ""}</td><td>${E(r.src)}</td></tr>`).join("")}</tbody></table></div><p class="sub">Total £${Math.round(lt).toLocaleString()}</p>`
      : `<p class="labtodo">${E(LB.note || "Not estimated yet.")}</p>`);
    w.before(lb); }
  if (tl) { tl.textContent = "Workings"; tl.href = "#workings";
    const a = document.createElement("a"); a.className = "tb"; a.href = "#materials"; a.textContent = "Buying list"; tl.before(a);
    const m = document.createElement("a"); m.className = "tb"; m.href = "#top"; m.textContent = "Model"; a.before(m);
    const sx = document.createElement("a"); sx.className = "tb"; sx.href = "sections/"; sx.textContent = "Sections"; tl.after(sx);
    const lk = document.createElement("a"); lk.className = "tb"; lk.href = "#labour"; lk.textContent = "Labour"; a.after(lk);
    m.addEventListener("click", e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }); }
  function goTo(el) { const sd = $("sideDone"); if (sd) sd.click(); const top = el.getBoundingClientRect().top + window.scrollY - (document.querySelector("header.top")?.offsetHeight || 0) - 8; window.scrollTo({ top, behavior: "smooth" }); }
  document.querySelector(".tools")?.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = document.querySelector(a.getAttribute("href")); if (el) { e.preventDefault(); goTo(el); } });
  // workings -> buying list: each takeoff line names the products it goes into
  const keyOf = l => `${l.fam}|${l.name}|${l.unit}`, into = new Map();
  LINES.forEach(l => l.tos.forEach(t => { const i = O.takeoff.indexOf(t), k = l.stage + "/" + keyOf(l); if (!into.has(i)) into.set(i, new Map()); into.get(i).set(k, l); }));
  into.forEach((m, i) => { const r = $("to" + i), c = r && r.cells[2]; if (!c) return;
    c.insertAdjacentHTML("beforeend", `<div class="mbought">Bought as: ${[...m.values()].map(l => `<button type="button" class="mlink" data-bs="${l.stage}" data-bk="${E(keyOf(l))}">${E(l.name)}</button> <small>(${E(STG[l.stage])})</small>`).join(", ")}</div>`); });
  toTable && toTable.addEventListener("click", e => { const b = e.target.closest("button[data-bk]"); if (!b) return;
    view = "mat"; setState({ stage: b.dataset.bs, sel: "p" + b.dataset.bk }); goTo(sec); });
  setState({ stage, sel: "" }, "model");
})();
