{
const O = generate(SPEC);
const FFL = SPEC.datum.FFL_A;
const LAYERS = [
  { id: "site", name: "Site (ground, foundations)", life: "permanent" },
  { id: "drain", name: "Drainage (cut-off drain, roof water, foul, basin)", life: "permanent", off: true }, // Omar 10 Dec: off at start
  { id: "garden", name: "Landscape & site (rill, drive, planting, barn)", life: "permanent" }, // Omar 27 Dec: on by default
  { id: "structure", name: "Structure (beams, joists, deck, posts)", life: "30–300 yrs" },
  { id: "skin", name: "Skin (insulation, boards)", life: "~20 yrs" },
  { id: "services", name: "Services (PV, rainwater, MVHR, pipes, wiring)", life: "7–15 yrs" },
  { id: "space", name: "Space plan (floors, internal walls, stair)", life: "3–30 yrs" },
  { id: "stuff", name: "Stuff (furniture & fittings)", life: "daily" }
];
const COL = { elcu: 0x50565c, eltails: 0x222222, elsock: 0xf4f2ec, ellight: 0xffe58a, elspur: 0xdedbd2, elalarm: 0xffffff, elscab: 0xd4a017, ellcab: 0x8e6cc4, elccab: 0xa0522d, elrcab: 0x3aa65a, plbhot: 0xd23c2c, plbcold: 0x2a5fbf, plbcyl: 0x6f9fc0, plbprim: 0x7a1d1d, plbcap: 0x333333, ufhpipe: 0xe0607e, ufhtail: 0xb8445f, ufhman: 0x8d949b, ufhprim: 0x7a1d1d, mvhrceil: 0xf3efe6, mvhrman: 0x9aa3ab, mvhrtrunk: 0x5d646b, mvhrterm: 0x1e1e1e, mvhrsup: 0x3d8fd6, mvhrext: 0xe0782f, mvhrvsup: 0xdbe9f7, mvhrvext: 0xf7e2d2, pstrip: 0xb3aea5, pblock: 0x8d8f93, pstone: 0xb8916c, pbase: 0x8a7563, pvent: 0xa9aeb3, hatch: 0x2e3236, pad1200: 0x9c978e, pad600: 0x9c978e, strip: 0xb3aea5, pier: 0xb4532a, postpier: 0xb4532a, dpc: 0x222222,
  drive: 0x9d9384, treeTrunk: 0x6b5a44, treeCanopy: 0x7fa35a, fruitCanopy: 0x93b866, treeShelter: 0xd8d6c8, plantBed: 0x55683a, barnWall: 0x7f8b80, barnRoof: 0x9a9a94, bplinth: 0x8d8f93, flashing: 0x2b2b2b, skirtCap: 0xc4ad7e, rillStone: 0x7d7062, rillCoping: 0x958a79, rillBed: 0x5e564b, rillWater: 0x3b6e8f, rillSpout: 0x5d5347, gbeam: 0xd49a4c, drainStone: 0xb9b2a5, drainPipe: 0x2b2b2b, pondPipe: 0xb5651d, swPipe: 0x2a6f9e, crossing: 0xc4b391, foulPipe: 0x7a4a24, risingMain: 0xb86b2b, plant: 0x3f4a3c, plantLid: 0x2f5a2f, fieldStone: 0xb9b2a5, fieldMound: 0x6f8048, foulCh: 0x5a4a3a, basin: 0x6fa8d6, headwall: 0x9a9a92, tanker: 0xaa3333, rodEye: 0x555555, chamber: 0x6b6b6b, trough: 0x7a4a2a, pondWater: 0x3b6e8f, astrip: 0xb3aea5, ablock: 0xc9c6bf, ablockD: 0x8d8f93, apier: 0x8d8f93, aplate: 0xc9a46a, arim: 0xd9b77f, joist: 0xe8c993, noggin: 0xc9a46a, deckjoist: 0x9e7246, deckbeam: 0x87603a, post: 0x7b5232,
  insul: 0xd8cfbd, curtain: SPEC.interior.curtain ? SPEC.interior.curtain.colour : 0x9c8f78, curtainTrack: 0x3b3b3b, boardPanel: 0xd9b77f, underside: 0x8f8a7a, deckboard: 0xc4ad7e, deckboards: 0xa9875c, finish: 0xd8b98a,
  bskin: 0xa8492a, bblock: 0x8d8f93, bscreed: 0xd9d2c3, bslab: 0xa7a39b, bdpm: 0x222222, bpir: 0xe2cf5a, bsand: 0xd8c79a, btype1: 0x8b8378, ffjoist: 0xd9b77f, window: 0x3b3b3b, door: 0x2b2b2b, doorLeaf: 0x1d1c1a, glass: 0x8fc3dd, reveal: 0xd9c08f, wstud: 0xe6c891, wplate: 0xc9a46a, wlintel: 0xb07a3e, gusset: 0x9c7a4c, wply: 0xc8a86e, wclad: SPEC.exteriorFinish ? SPEC.exteriorFinish.cladColour : 0xa9744a, wins: 0xe0d8c4, wpro: 0xd8b4a6, bcelcon: 0xb9bcc0, bcore: 0xe8e3a0, bstone: 0x8e8c88, beps: 0xe9e6dc, bhardcore: 0x8b8378, fbatten: 0xcdb48a, rafterA: 0xe2b871, ridgeA: 0xc98a3a, truss: 0x9a5f2c, canopyRafter: 0xa8754a, eavesBeam: 0x87603a, purlin: 0x87603a, brace: 0x7b5232, rafterB: 0xe2b871, ridgeB: 0xc98a3a, plateB: 0xb08850, ledger: 0xb07a3e, wstone: 0x8a8378, wcladBk: 0x1e1e1e, pv: 0x1d2a3a, battube: 0x3a3632, partition: 0xf1ece2, kitchen: 0x5f6b55, worktop: 0xe9e4da, appliance: 0x222222, table: 0x9c7650, chair: 0x6e5a46, sofa: 0x8b8578, bed: 0xe8e1d4, bedHead: 0x7a6a58, sanitary: 0xf7f7f5, wardrobe: 0xcdb89a, ceilingB: 0xefebe4, partStruct: 0xe6dccb, partScreen: 0xbcd3dc, stair: 0xc9a27a, ffdeck: 0xd9c49a, revealExtB: 0x1a1a1a, revealExtA: 0x9c7a52, sillOut: 0x1a1a1a, roofSheet: 0x1c1c1c, roofBatten: 0xc9a36b, roofCounter: 0xb48e5c, roofOSB: 0xd6b673, roofIns: 0xe3dbc4, roofPro: 0xd8b4a6, ridgeCap: 0x111111, gutter: 0x2a2a2a, downpipe: 0x2a2a2a };
const OPA = { treeCanopy: 0.45, fruitCanopy: 0.45, treeShelter: 0.7, pondWater: 0.75, drainStone: 0.8, plant: 0.3, chamber: 0.45, foulCh: 0.45, basin: 0.5, fieldMound: 0.35, fieldStone: 0.8, tanker: 0.35, insul: 0.55, deckboard: 0.85, finish: 0.9, underside: 0.8, bscreed: 0.4, wply: 0.55, wclad: 0.45, wins: 0.35, wpro: 0.5, glass: 0.45, partScreen: 0.45, roofOSB: 0.7, roofIns: 0.35, roofPro: 0.5 };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (v, d = 0) => Number(v).toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });

// KPIs
const pads = O.members.filter(m => m.group === "pad1200"), piers = O.members.filter(m => m.group === "pier");
const conc = O.takeoff.filter(t => /^Pads|^Strip 750|^Strip A/.test(t.item)).reduce((s, t) => s + t.qty, 0);
document.getElementById("kpis").innerHTML = [
  ["Frame footprint", `${fmt(SPEC.frame.lengthX / 1000, 2)} × ${fmt((SPEC.frame.widthY - (SPEC.frame.y0 || 0)) / 1000, 2)} m`],
  [SPEC.substructure.A && SPEC.substructure.A.type === "strips" ? "Concrete (A strips + B strip)" : "Concrete (A pads + B strip)", `${fmt(conc, 1)} m³`],
  ["Pier heights", piers.length ? `${fmt(Math.min(...piers.map(p => p.h)) / 1000, 2)}–${fmt(Math.max(...piers.map(p => p.h)) / 1000, 2)} m` : "none"],
  ["Phase B strip steps", fmt(O.stripSteps)],
  ["Members modelled", fmt(O.members.length)],
  ["Assumed lines in takeoff", `${O.takeoff.filter(t => t.status === "assumed").length} of ${O.takeoff.length}`]
].map(([k, v]) => `<div>${esc(k)}<b>${esc(v)}</b></div>`).join("");
document.getElementById("warn").innerHTML = `Lines marked <span class="tag assumed">assumed</span> are not on any drawing yet: they are placeholders so the quantities add up, each tied to a gap in the register. <span class="tag drawn">drawn</span> lines come straight from Jengo's drawings or calcs. Waste allowances are mine and adjustable.`;
// Origin of each takeoff line, read from its source: the consultant's original, updated by Omar, proposed by Omar (to confirm), or assumed
const ORIGINS = [[/Jengo|Andy|\bJ[VC]\b/, "Jengo (Andy)"], [/Folia|\bFA\b|\b(?:DD|GA)\d{3}/, "Folia (Matt)"], [/H\+H/, "H+H drainage"], [/Arbor|\bPL\d{3}/, "Arbor"], [/PLAN Design/, "PLAN Design"],
  [/Broadaxe|\bBA\b/, "Broadaxe quote"], [/Idealcombi|\bIC\b/, "Idealcombi"], [/21 ?Degrees|21°/, "21 Degrees"], [/SP Associates|\bGI\b/, "Site investigation"], [/DGA/, "DGA survey"]];
const originOf = t => { const s = `${t.src || ""} ${t.note || ""}`, base = (ORIGINS.find(([re]) => re.test(s)) || [])[1];
  if (/Omar, proposed/.test(s)) return ["prop", "Proposed by Omar (to confirm)", base];
  if (/\bOmar\b/.test(s)) return ["upd", "Updated by Omar", base];
  if (base) return ["orig", base, base];
  return ["asm", /assumed|gap/.test(t.status) ? "Assumed" : "Other", null]; };
const originTag = t => { const [k, txt] = originOf(t); return `<span class="org org-${k}">${esc(txt)}</span>`; };
document.getElementById("takeoff").innerHTML = `<thead><tr><th>Phase</th><th>Layer</th><th>Item</th><th>Origin</th><th>Spec</th><th>Qty</th><th>Unit</th><th>Waste</th><th>Order</th><th>Status</th><th>Source / note</th></tr></thead><tbody>` +
  O.takeoff.map((t, i) => `<tr id="to${i}" data-g="${(t.groups || []).join(" ")}"><td>${esc(t.phase)}</td><td>${esc(t.layer)}</td><td>${esc(t.item)}</td><td>${originTag(t)}</td><td>${esc(t.spec)}</td><td class="n">${fmt(t.qty, 2)}</td><td>${esc(t.unit)}</td><td class="n">${t.waste}%</td><td class="n">${fmt(t.order, 2)}</td><td><span class="tag ${/assumed|gap/.test(t.status) ? "assumed" : t.status === "later" ? "later" : "drawn"}">${esc(t.status)}</span></td><td>${esc(t.src)}${t.note ? " · " + esc(t.note) : ""}</td></tr>`).join("") + `</tbody>`;
document.getElementById("levels").innerHTML = `<thead><tr><th>Pad</th><th>Position X, Y (mm)</th><th>Existing GL (m AOD)</th><th>Formation (m AOD)</th><th>Top of pad (m AOD)</th><th>Pier</th><th>Pier height</th></tr></thead><tbody>` +
  pads.map((p, i) => { const pr = piers[i], cx = (p.box[0] + p.box[3]) / 2, cy = (p.box[1] + p.box[4]) / 2; return `<tr><td>${esc(p.label.split(" ")[1])}</td><td class="n">${fmt(cx)}, ${fmt(cy)}</td><td class="n">${fmt(FFL + p.gl / 1000, 3)}</td><td class="n">${fmt(FFL + p.form / 1000, 3)}</td><td class="n">${fmt(FFL + p.box[5] / 1000, 3)}</td><td>${esc(pr.label.replace(/^Brick pier P\d+ /, ""))}</td><td class="n">${fmt(pr.h)} mm</td></tr>`; }).join("") + `</tbody>`;

// Phase B strip runs
{ const runs = {}; O.members.filter(m => m.group === "strip").forEach(m => { const k = m.label.match(/run (\d+)/)[1]; (runs[k] = runs[k] || []).push(m); });
  const names = { 1: "B south side", 2: "B east side (shared with A)", 3: "B north side", 4: "B west side", 5: "B north extension (under A's west wall)", AS: "A south", AM: "A spine", AN: "A north", AE: "A east" };
  document.getElementById("strips").innerHTML = `<thead><tr><th>Strip</th><th>Length</th><th>Existing GL (m AOD)</th><th>Formation (m AOD)</th><th>Steps</th></tr></thead><tbody>` +
    [...Object.entries(runs), ...(SPEC.substructure.A && SPEC.substructure.A.type === "strips" ? SPEC.substructure.A.runs.map(R => ["A" + R.id, O.members.filter(m => m.group === "astrip" && m.run === R.id)]) : [])].map(([k, ms]) => { const L = ms.reduce((s, m) => s + m.len, 0), gl = ms.map(m => FFL + m.gl / 1000), fo = ms.map(m => FFL + m.form / 1000); let st = 0; for (let i = 1; i < ms.length; i++) if (ms[i].form !== ms[i - 1].form) st++;
      return `<tr><td>${esc(names[k])}</td><td class="n">${fmt(L / 1000, 1)} m</td><td class="n">${fmt(Math.min(...gl), 2)}–${fmt(Math.max(...gl), 2)}</td><td class="n">${fmt(Math.min(...fo), 3)}–${fmt(Math.max(...fo), 3)}</td><td class="n">${st}</td></tr>`; }).join("") + `</tbody>`; }
// Layer toggles
const on = Object.fromEntries(LAYERS.map(l => [l.id, !l.none && !l.off]));
const phaseOn = { A: true, Bf: true, B: true };
document.getElementById("layers").innerHTML = LAYERS.map(l => `<label class="t"><input type="checkbox" data-l="${l.id}" ${l.none ? "disabled" : l.off ? "" : "checked"}><span>${esc(l.name)}</span><small class="r">${l.none ? "not yet" : esc(l.life)}</small></label>`).join("");
const fOff = new Set(); // foundation parts switched off in the panel
// drainage layer key: toggles per part (some start off) + the open questions, highlighted in the model
const DK = SPEC.drainKey, DQ = [...(SPEC.openQuestions || []), ...((SPEC.siteDrain && SPEC.siteDrain.questions) || [])];
if (DK) { DK.parts.forEach(p => { if (p.off) p.groups.forEach(g => fOff.add(g)); });
  document.querySelector('#layers input[data-l="drain"]').closest("label").insertAdjacentHTML("afterend", `<details class="sub"><summary>Drainage parts &amp; open questions</summary><div class="fkey">${DK.parts.map((p, i) => `<label class="t"><input type="checkbox" data-dpart="${i}"${p.off ? "" : " checked"}><i style="background:${p.colour}"></i><span>${esc(p.name)}</span></label>`).join("")}`
    + `</div></details>`); }
if (SPEC.foundationKey) document.getElementById("layers").insertAdjacentHTML("beforeend", `<div class="fkey"><label class="t"><input type="checkbox" id="fndOn"${SPEC.foundationKey.showAtStart ? " checked" : ""}><span><b>Foundations (below ground)</b></span></label><label class="t" style="margin-left:22px"><input type="checkbox" id="fndFaint" checked><span>Grass solid (orbit below ground to see them); untick to see through the ground</span></label><details class="sub"><summary>Foundation parts (${SPEC.foundationKey.parts.length})</summary><div>${SPEC.foundationKey.parts.map((p, i) => `<label class="t"><input type="checkbox" data-fpart="${i}" checked><i style="background:${p.colour}"></i><span>${esc(p.name)}</span></label>`).join("")}</div></details></div>`);
if (DQ.length) document.getElementById("layers").insertAdjacentHTML("beforeend", `<details class="sub" id="qBlock"><summary>Open questions (${DQ.length}): Andy, H+H, Matt</summary><div class="fkey">` + `<label class="t"><input type="checkbox" id="qHi"${SPEC.questionsHighlightAtStart ? " checked" : ""}><i style="background:#c026d3"></i><span>Highlight open questions (${DQ.length})</span></label><details style="margin:2px 0 0 0"><summary>Open questions: click one to zoom to it</summary><div><ol id="qList" style="margin:4px 0 0 18px;padding:0;font-size:14px;line-height:1.4">${DQ.map(q => `<li data-q="${q.id}" style="cursor:pointer;margin-bottom:4px"><b>${esc(q.id)}</b> <span style="opacity:.7">(${esc(q.who)})</span> ${esc(q.text)}</li>`).join("")}</ol></div></details>`  + `</div></details>`);

// ---- three.js ----
const fig = document.getElementById("fig");
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.localClippingEnabled = true;
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); // capped: a 2x canvas on a retina screen uses ~80% more GPU memory
// if the browser drops the WebGL context (GPU memory pressure), re-upload textures and recompile materials when it comes back
renderer.domElement.addEventListener("webglcontextlost", e => e.preventDefault());
renderer.domElement.addEventListener("webglcontextrestored", () => { scene.traverse(o => { const ms = o.material ? [].concat(o.material) : []; ms.forEach(mt => { if (mt.map) mt.map.needsUpdate = true; mt.needsUpdate = true; }); }); });
fig.prepend(renderer.domElement);
const scene = new THREE.Scene();
const dark = matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light" || document.documentElement.dataset.theme === "dark";
scene.background = new THREE.Color(dark ? 0x211e1b : 0xf6f4f0);
const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 1500);
const ctl = new THREE.OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true;
const home = () => { const H = SPEC.view.home; cam.position.set(...H.pos); ctl.target.set(...H.target); ctl.update(); };
home();
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7f70, 0.75); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 0.75); sun.position.set(-10, 25, 12); scene.add(sun);
// world: x=X, y=Z, z=-Y ; metres
const toW = (x, y, z) => new THREE.Vector3(x / 1000, z / 1000, -y / 1000);
const groups = Object.fromEntries(LAYERS.map(l => [l.id, new THREE.Group()])); groups.mep = new THREE.Group(); // MVHR, plumbing, UFH, electrics: Services layer, then own ticks
Object.values(groups).forEach(g => scene.add(g));
const meshes = [];
const edgeMat = new THREE.LineBasicMaterial({ color: 0x2a2520, transparent: true, opacity: 0.35 });
// "Take the first floor off Phase B": a horizontal clipping plane, applied to Phase B materials only, just under the ground-floor ceiling
const cutB = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6), edgeMatB = edgeMat.clone(); edgeMatB.clippingPlanes = [cutB];
const ceilB = O.members.filter(m => m.group === "ceilingB").reduce((z, m) => Math.min(z, m.box[2]), Infinity), CUT_B_Z = (isFinite(ceilB) ? ceilB : 2950) - 20;
// procedural textures: Herefordshire rubble stone (1 m x 1 m tile) and vertical black boarding
const makeTex = (draw) => { const c = document.createElement("canvas"); c.width = c.height = 1024; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stoneTex = makeTex(k => { k.fillStyle = "#4f4338"; k.fillRect(0, 0, 1024, 1024);
  let y = 0; while (y < 1024) { const h = 70 + rnd() * 110; let x = -rnd() * 300;
    while (x < 1024) { const w = 150 + rnd() * 330, g = 6 + rnd() * 8, sh = 150 + rnd() * 60, warm = rnd() * 28;
      k.fillStyle = `rgb(${sh + warm},${sh + warm * 0.55 - 6},${sh - 18})`;
      const r = 14 + rnd() * 18, x0 = x + g, y0 = y + g, ww = w - 2 * g, hh = Math.min(h, 1024 - y) - 2 * g;
      k.beginPath(); k.moveTo(x0 + r, y0); k.lineTo(x0 + ww - r, y0 + rnd() * 6); k.quadraticCurveTo(x0 + ww, y0, x0 + ww, y0 + r); k.lineTo(x0 + ww - rnd() * 6, y0 + hh - r); k.quadraticCurveTo(x0 + ww, y0 + hh, x0 + ww - r, y0 + hh); k.lineTo(x0 + r, y0 + hh - rnd() * 5); k.quadraticCurveTo(x0, y0 + hh, x0, y0 + hh - r); k.lineTo(x0 + rnd() * 5, y0 + r); k.quadraticCurveTo(x0, y0, x0 + r, y0); k.fill();
      k.fillStyle = "rgba(255,255,255,0.10)"; k.fillRect(x0 + 4, y0 + 3, ww - 8, 6); k.fillStyle = "rgba(0,0,0,0.12)"; k.fillRect(x0 + 4, y0 + hh - 8, ww - 8, 6);
      x += w; }
    y += h; } });
// compressed / rammed earth blocks (Omar-made), 290 long x 90 high courses, 10 mm earth-lime joints, half-bond; 1024 px = 1 m
const earthTex = makeTex(k => { k.fillStyle = "#9c8466"; k.fillRect(0, 0, 1024, 1024); const L = 307, H = 102, J = 10;
  for (let r = 0; r * H < 1024; r++) { const off = r % 2 ? L / 2 : 0;
    for (let x = -off; x < 1024; x += L) { const base = 150 + rnd() * 30, red = 16 + rnd() * 22;
      k.fillStyle = `rgb(${base + red},${base - 2},${base - 28})`; k.fillRect(x + J / 2, r * H + J / 2, L - J, H - J);
      for (let s = 0; s < 3; s++) { k.fillStyle = `rgba(${rnd() < 0.5 ? "60,36,20" : "255,236,200"},${0.05 + rnd() * 0.07})`; k.fillRect(x + J / 2, r * H + J / 2 + rnd() * (H - J), L - J, 2 + rnd() * 5); }
      k.fillStyle = "rgba(255,240,210,0.14)"; k.fillRect(x + J / 2, r * H + J / 2, L - J, 3); k.fillStyle = "rgba(50,30,15,0.18)"; k.fillRect(x + J / 2, r * H + H - J / 2 - 4, L - J, 4); } }
  for (let i = 0; i < 7000; i++) { const c = rnd() < 0.5 ? 40 : 235; k.fillStyle = `rgba(${c},${c - 15},${c - 35},${0.05 + rnd() * 0.08})`; k.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 3, 1 + rnd() * 2); } });
const boardTex = makeTex(k => { for (let x = 0; x < 1024; x += 154) { const s = 28 + rnd() * 10; k.fillStyle = `rgb(${s},${s - 2},${s - 4})`; k.fillRect(x, 0, 154, 1024); k.fillStyle = "#0b0b0b"; k.fillRect(x, 0, 6, 1024);
  for (let i = 0; i < 40; i++) { k.fillStyle = `rgba(255,255,255,${0.015 + rnd() * 0.02})`; k.fillRect(x + 8 + rnd() * 140, rnd() * 1024, 2, 60 + rnd() * 200); } } });
const floorTex = makeTex(k => { const bw = 140 * 1.024; let y = 0; while (y < 1024) { let x = -rnd() * 600;
    while (x < 1024) { const L = 500 + rnd() * 900, t = rnd(); k.fillStyle = `rgb(${196 + t * 30},${160 + t * 28},${112 + t * 22})`; k.fillRect(x, y, L, bw);
      for (let i = 0; i < 6; i++) { k.fillStyle = `rgba(110,75,40,${0.05 + rnd() * 0.07})`; k.fillRect(x, y + rnd() * bw, L, 1 + rnd() * 2); }
      k.fillStyle = "rgba(70,45,20,0.55)"; k.fillRect(x, y, 2, bw); x += L; }
    k.fillStyle = "rgba(70,45,20,0.6)"; k.fillRect(0, y, 1024, 2); y += bw; } });
const screedTex = makeTex(k => { k.fillStyle = "#b9b4aa"; k.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 4000; i++) { const g = 150 + rnd() * 60; k.fillStyle = `rgba(${g},${g - 3},${g - 8},${0.08 + rnd() * 0.12})`; const r = 4 + rnd() * 40; k.beginPath(); k.arc(rnd() * 1024, rnd() * 1024, r, 0, 7); k.fill(); } });
const liningTex = (vert) => makeTex(k => { const bw = 120 * 1.024; for (let p = 0; p < 1024; p += bw) { const t = rnd(); k.fillStyle = `rgb(${196 + t * 30},${160 + t * 28},${112 + t * 22})`; /* same timber colour as the ash floor */ vert ? k.fillRect(p, 0, bw, 1024) : k.fillRect(0, p, 1024, bw);
    for (let i = 0; i < 14; i++) { k.fillStyle = `rgba(150,110,60,${0.04 + rnd() * 0.06})`; const o = p + rnd() * bw; vert ? k.fillRect(o, 0, 1 + rnd() * 2, 1024) : k.fillRect(0, o, 1024, 1 + rnd() * 2); }
    k.fillStyle = "rgba(90,60,30,0.45)"; vert ? k.fillRect(p, 0, 2, 1024) : k.fillRect(0, p, 1024, 2); } });
const plasterTex = (base, spot) => makeTex(k => { k.fillStyle = base; k.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1400; i++) { const r = 6 + rnd() * 40; k.fillStyle = spot(rnd()); k.beginPath(); k.arc(rnd() * 1024, rnd() * 1024, r, 0, 7); k.fill(); } });
const concTex = makeTex(k => { const CF = SPEC.interior.concreteFloors; k.fillStyle = CF ? CF.colour : "#b8b6b1"; k.fillRect(0, 0, 1024, 1024); // fair-faced concrete: pale, smooth, soft clouding
  for (let i = 0; i < 900; i++) { const g = 165 + rnd() * 40, r = 20 + rnd() * 90; k.fillStyle = `rgba(${g},${g - 1},${g - 4},${0.03 + rnd() * 0.05})`; k.beginPath(); k.arc(rnd() * 1024, rnd() * 1024, r, 0, 7); k.fill(); }
  for (let i = 0; i < 2500; i++) { k.fillStyle = `rgba(90,88,84,${0.08 + rnd() * 0.12})`; k.fillRect(rnd() * 1024, rnd() * 1024, 1.5, 1.5); } });
// foundations: concrete smooth with a fine speckle; blockwork with stretcher-bond joints at true size (1024 px = 1 m)
const FK = SPEC.foundationKey;
const fConcTex = makeTex(k => { k.fillStyle = FK.concrete.colour; k.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { const c = rnd() < 0.5 ? 90 : 245; k.fillStyle = `rgba(${c},${c},${c - 10},${0.05 + rnd() * 0.08})`; k.fillRect(rnd() * 1024, rnd() * 1024, 1 + rnd() * 2, 1 + rnd() * 2); } });
const blockTex = col => makeTex(k => { const B = FK.block, L = (B.l + B.joint) * 1.024, H = (B.h + B.joint) * 1.024, J = B.joint * 1.024; k.fillStyle = "#5b5e62"; k.fillRect(0, 0, 1024, 1024);
  for (let r = 0; r * H < 1024; r++) { const off = r % 2 ? L / 2 : 0; for (let x = -off; x < 1024; x += L) { const t = (rnd() - 0.5) * 16, c = new THREE.Color(col); k.fillStyle = `rgb(${Math.round(c.r * 255 + t)},${Math.round(c.g * 255 + t)},${Math.round(c.b * 255 + t)})`; k.fillRect(x + J / 2, r * H + J / 2, L - J, H - J); } } });
const airTex = blockTex(FK.aircrete.colour), denseTex = blockTex(FK.dense.colour);
const linV = liningTex(true), limeTex = plasterTex("#f1ece3", t => `rgba(${205 + t * 40},${195 + t * 40},${178 + t * 40},0.035)`), clayTex = plasterTex("#d2bba3", t => `rgba(${170 + t * 50},${135 + t * 45},${105 + t * 40},0.05)`);
// one shared texture per finish; UVs are set in world metres so nothing is cloned
const texFor = (m) => { const g = m.group;
  if (FK) { if (FK.concrete.groups.includes(g)) return fConcTex; if (FK.aircrete.groups.includes(g)) return airTex; if (FK.dense.groups.includes(g)) return denseTex; }
  if (/^(wpro|partition|partStruct|ceilingB|roofPro)$/.test(g)) return limeTex;
  if (g === "clay") return clayTex; if (g === "boardInfill" || g === "boardPanel") return linV;
  if (/^(finish|ffdeck|truss|ridgeA)$/.test(g)) return floorTex;
  if (g === "floorConc") return concTex; if (g === "bscreed") return screedTex; if (g === "wstone" || g === "pbase") return stoneTex; if (g === "pstone") return SPEC.floor.plinth && SPEC.floor.plinth.material === "earth blocks" ? earthTex : stoneTex; if (g === "wcladBk") return boardTex; return null; };
const worldUV = (geo, off) => { const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + off.x, y = p.getY(i) + off.y, z = p.getZ(i) + off.z, ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ay > 0.5) uv.setXY(i, x, z); else if (ax > 0.5) uv.setXY(i, z, y); else uv.setXY(i, x, y); }
  uv.needsUpdate = true; };
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1), UNIT_EDGES = new THREE.EdgesGeometry(UNIT_BOX), UNIT_SPHERE = new THREE.SphereGeometry(0.5, 18, 12);
// smooth surfaces laid on the ground (drive ribbons, the turning head, planting mounds): no blocks, no steps
const surfGZ = (x, y) => O.landGL(x, y);
const chaikin = (P, n) => { let Q = P; for (let k = 0; k < n; k++) { const R = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; R.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); }); Q = R; } return Q; };
const surfGeo = S2 => { const pos = [];
  const V = (x, y, z) => pos.push(x / 1000, z / 1000, -y / 1000);
  if (S2.kind === "ribbon") { const c = new THREE.CatmullRomCurve3(S2.line.map(p => new THREE.Vector3(p[0], p[1], 0)), false, "centripetal"), L = c.getLength(), n = Math.max(2, Math.ceil(L / 400)), P = c.getSpacedPoints(n), hw = S2.w / 2, ks = [-1, -0.5, 0, 0.5, 1];
    const rows = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
      return [[p.x - nx * hw, p.y - ny * hw, -120], ...ks.map(k => [p.x + nx * k * hw, p.y + ny * k * hw, 0]), [p.x + nx * hw, p.y + ny * hw, -120]].map(([x, y, dz]) => [x, y, surfGZ(x, y) + S2.lift + dz]); });
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < rows[i].length - 1; k++) { const a = rows[i][k], b = rows[i][k + 1], c2 = rows[i + 1][k], d = rows[i + 1][k + 1]; [a, c2, b, b, c2, d].forEach(v => V(...v)); } }
  else { const P = chaikin(S2.poly, S2.smooth || 0), tris = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []);
    const edgeD = (x, y) => Math.min(...P.map((p, i) => { const q = P[(i + 1) % P.length], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy); }));
    const lift = (x, y) => S2.kind === "mound" ? S2.h * (1 - Math.pow(1 - Math.min(1, edgeD(x, y) / S2.ramp), 2)) : S2.lift, Z = (x, y) => surfGZ(x, y) + lift(x, y) + (S2.kind === "mound" ? 20 : 0);
    tris.forEach(([i0, i1, i2]) => { const A = P[i0], B = P[i1], C = P[i2], n = Math.max(1, Math.ceil(Math.max(Math.hypot(A[0] - B[0], A[1] - B[1]), Math.hypot(B[0] - C[0], B[1] - C[1]), Math.hypot(C[0] - A[0], C[1] - A[1])) / 350));
      const pt = (u, v) => { const x = A[0] + (B[0] - A[0]) * u / n + (C[0] - A[0]) * v / n, y = A[1] + (B[1] - A[1]) * u / n + (C[1] - A[1]) * v / n; return [x, y, Z(x, y)]; };
      for (let u = 0; u < n; u++) for (let v = 0; v < n - u; v++) { [pt(u, v), pt(u + 1, v), pt(u, v + 1)].forEach(q => V(...q)); if (u + v < n - 1) [pt(u + 1, v), pt(u + 1, v + 1), pt(u, v + 1)].forEach(q => V(...q)); } });
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], zp = Z(...p), zq = Z(...q), gp = surfGZ(...p) - 120, gq = surfGZ(...q) - 120; [[...p, zp], [...p, gp], [...q, zq], [...q, zq], [...p, gp], [...q, gq]].forEach(v => V(...v)); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
O.members.forEach(m => {
  if (m.surf) { const mat = new THREE.MeshLambertMaterial({ color: COL[m.group] || 0x999999, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 - (m.surf.lift || 0) / 30, polygonOffsetUnits: -1 });
    const mesh = new THREE.Mesh(surfGeo(m.surf), mat); mesh.userData = m; mesh.userData.baseColor = mat.color.getHex(); groups[m.layer].add(mesh); meshes.push(mesh); return; }
  const [x0, y0, z0, x1, y1, z1] = m.box;
  let g, segPos = null, segQ = null, segSize = null;
  if (m.seg) {
    const A = toW(...m.p0), B = toW(...m.p1), u = B.clone().sub(A).normalize();
    let w = new THREE.Vector3().crossVectors(u, new THREE.Vector3(0, 1, 0)).normalize(); const v = new THREE.Vector3().crossVectors(w, u).normalize();
    g = null; segSize = [m.len / 1000, m.d / 1000, m.b / 1000];
    segQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, w));
    segPos = A.clone().add(B).multiplyScalar(0.5).add(v.clone().multiplyScalar(-m.d / 2000));
  }
  const size = segSize || [Math.max(x1 - x0, 1) / 1000, Math.max(z1 - z0, 1) / 1000, Math.max(y1 - y0, 1) / 1000];
  const op = m.later ? 0.32 : (OPA[m.group] || 1);
  const XF = SPEC.exteriorFinish, asClad = XF && (XF.sameAsCladding.groups.includes(m.group) || XF.sameAsCladding.labels.some(re => new RegExp(re).test(m.label)));
  const map = asClad ? null : texFor(m), tint = { boardInfill: 0xcfc3b0, boardPanel: 0xcfc3b0, floorConc: 0xffffff, finish: 0xcfc3b0, ffdeck: 0xcfc3b0, truss: 0xcfc3b0, ridgeA: 0xcfc3b0, bscreed: 0x9c978e, wstone: 0xeeeeee, pstone: SPEC.floor.plinth && SPEC.floor.plinth.material === "earth blocks" ? 0xffffff : 0xeeeeee, pbase: 0xeeeeee };
  const mat = new THREE.MeshLambertMaterial({ color: asClad ? XF.cladColour : map ? (tint[m.group] || 0xffffff) : (COL[m.group] || 0x999999), map, transparent: op < 1, opacity: op, depthWrite: op > 0.5 });
  if (asClad) { const c = new THREE.Color(XF.cladColour); mat.color.copy(c).multiplyScalar(XF.lit); mat.emissive.copy(c).multiplyScalar(XF.glow); m.em = mat.emissive.getHex(); }
  if (/^(roofPro|ceilingB)$/.test(m.group)) { mat.emissive.setHex(0x3a3630); m.em = 0x3a3630; }
  if (!asClad && /^(finish|ffdeck|truss|ridgeA|boardInfill|boardPanel)$/.test(m.group)) { // all interior timber (floor, beams, wall boarding): one look, the same colour whichever way a face points
    const tx = /^board/.test(m.group) ? linV : floorTex; mat.map = tx; mat.color.setScalar(0.04); mat.emissive.setHex(0xffffff); mat.emissiveMap = tx; m.em = 0xffffff; }
  if (m.phase === "B") mat.clippingPlanes = [cutB];
  // GPU memory: untextured members share one unit box (scaled per mesh); only textured ones need their own geometry for world-space UVs
  g = m.round ? new THREE.CylinderGeometry(size[0] / 2, size[0] / 2, size[1], 32) : m.sphere ? UNIT_SPHERE : (map || m.slope) ? new THREE.BoxGeometry(...size) : UNIT_BOX;
  if (m.prism) { // a profile across the width, extruded along the length (the barn): shape x = across, shape y = up, extrusion = along
    const P = m.prism, sh = new THREE.Shape(P.profile.map(([u, v]) => new THREE.Vector2(u / 1000, v / 1000))); g = new THREE.ExtrudeGeometry(sh, { depth: P.L / 1000, bevelEnabled: false }); g.translate(0, 0, -P.L / 2000); }
  if (m.slope) { // sloped top (members under the vault): lift each top corner to its own height so the edge runs smooth, not stepped
    const [ax, za, zb] = m.slope, zc = (z0 + z1) / 2, P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { if (P.getY(i) <= 0) continue; const t = ax === "x" ? P.getX(i) / size[0] + 0.5 : 0.5 - P.getZ(i) / size[2]; P.setY(i, (za + (zb - za) * t - zc) / 1000); }
    P.needsUpdate = true; g.computeVertexNormals(); }
  const mesh = new THREE.Mesh(g, mat); if (!map && !m.slope && !m.round && !m.prism) mesh.scale.set(...size);
  if (m.prism) { const P = m.prism, c = Math.cos(P.rot), s = Math.sin(P.rot); mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-s, 0, -c), new THREE.Vector3(0, 1, 0), new THREE.Vector3(c, 0, -s)));
    mesh.position.copy(toW(...P.c)); mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat)); }
  if (m.seg) { mesh.position.copy(segPos); mesh.quaternion.copy(segQ); } else if (!m.prism) mesh.position.copy(toW((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  if (map) worldUV(g, m.seg ? new THREE.Vector3() : mesh.position);
  mesh.userData = m; mesh.userData.baseColor = mat.color.getHex();
  if (!/insul|deckboard|finish|underside|bscreed|bdpm|wply|wclad|wins|wpro|gusset|glass|reveal|wstone|pstone|pbase|roofSheet|sillOut|partition|partStruct|partScreen|ffdeck|clay|boardInfill|boardPanel|curtain|floorConc/.test(m.group) && !m.later && !m.round && !m.sphere && !m.prism && !/^(drive|plantBed)$/.test(m.group)) mesh.add(new THREE.LineSegments((map || m.slope) ? new THREE.EdgesGeometry(g) : UNIT_EDGES, m.phase === "B" ? edgeMatB : edgeMat));
  groups[/^(mvhr|plb|ufh|el)/.test(m.group) && m.group !== "plbcyl" ? "mep" : m.layer].add(mesh); meshes.push(mesh);
});
// the pond's water: one smooth surface at top water level through the outline in siteDrain.pond (basin dug into O.landGL)
if (SPEC.siteDrain && SPEC.siteDrain.pond) { const PD = SPEC.siteDrain.pond, z = (PD.water - SPEC.datum.FFL_A), pts = new THREE.CatmullRomCurve3(PD.outline.map(([x, y]) => new THREE.Vector3(x / 1000, y / 1000, 0)), true, "centripetal").getPoints(64);
  const shp = new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, p.y))), gw = new THREE.ShapeGeometry(shp); gw.rotateX(-Math.PI / 2); gw.translate(0, z, 0);
  const mw = new THREE.Mesh(gw, new THREE.MeshLambertMaterial({ color: COL.pondWater, transparent: true, opacity: OPA.pondWater, side: THREE.DoubleSide }));
  mw.userData = { group: "pondWater", layer: "drain", phase: "A", label: `${PD.name}, top water ${PD.water.toFixed(3)} m AOD`, src: PD.src, status: "stated", box: [0, 0, 0, 0, 0, 0] }; mw.userData.baseColor = COL.pondWater;
  groups.drain.add(mw); meshes.push(mw); }
// dig zone markers
const digMat = new THREE.MeshBasicMaterial({ color: 0xc8371e, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
const marks = [];
const mark = (cells, ph) => cells.forEach(([x, y]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), digMat); p.rotation.x = -Math.PI / 2; p.position.copy(toW(x + 250, y + 250, Math.max(O.GL(x + 250, y + 250), O.PGL(x + 250, y + 250)) + 15)); p.userData.phase = ph; groups.site.add(p); marks.push(p); });
mark(O.digCells, 'A'); mark(O.bCells, 'Bf');

// ground surfaces: existing and proposed (levelled round Phase B)
const { x0: gx0, x1: gx1, y0: gy0, y1: gy1, nx, ny } = SPEC.ground.viewMesh || SPEC.ground.mesh;
const GOP = SPEC.ground.viewOpacity ?? 0.7;
const gmesh = (fn, col) => { const gg = new THREE.PlaneGeometry((gx1 - gx0) / 1000, (gy1 - gy0) / 1000, nx, ny), pos = gg.attributes.position;
  for (let i = 0; i < pos.count; i++) { const X = gx0 + (pos.getX(i) + (gx1 - gx0) / 2000) * 1000, Y = gy0 + (pos.getY(i) + (gy1 - gy0) / 2000) * 1000; pos.setXYZ(i, X / 1000, fn(X, Y) / 1000, -Y / 1000); }
  gg.computeVertexNormals();
  const m = new THREE.Mesh(gg, new THREE.MeshLambertMaterial({ color: col, transparent: GOP < 1, opacity: GOP, side: THREE.DoubleSide, depthWrite: GOP >= 1 })); window.__gm = (window.__gm || []).concat([[m.material, GOP]]);
  m.add(new THREE.LineSegments(new THREE.WireframeGeometry(gg), new THREE.LineBasicMaterial({ color: 0x3f5530, transparent: true, opacity: 0.05 }))); scene.add(m); return m; };
const groundEx = gmesh(O.landEx || O.GL, 0x5f7a43), groundPr = gmesh(O.landGL, 0x5f7a43), groundPrA = gmesh(O.landA || O.landGL, 0x5f7a43); // groundPrA: Phase A alone (no Phase B platform, west regrade)
// ---- surroundings: fields and sky (illustrative) ----
const land = new THREE.Group(); scene.add(land);
{ // section-based ground (PGL) on and round the site mesh, fading to the survey surface further out
  const landGL = O.landGL; // shared with the generator (drain levels follow the same ground)
  // finer ground patch round the pond (1 m grid) so the dug basin reads; the 4 m land mesh leaves a hole for it
  const PO = SPEC.siteDrain && SPEC.siteDrain.pond, pb = PO && !PO.future ? (() => { const xs = PO.outline.map(p => p[0]), ys = PO.outline.map(p => p[1]), m = 12000, q = 4000;
    return { x0: Math.floor((Math.min(...xs) - m) / q) * q, x1: Math.ceil((Math.max(...xs) + m) / q) * q, y0: Math.floor((Math.min(...ys) - m) / q) * q, y1: Math.ceil((Math.max(...ys) + m) / q) * q }; })() : null;
  if (pb) { const st2 = 1000, nx2 = (pb.x1 - pb.x0) / st2, ny2 = (pb.y1 - pb.y0) / st2, gp = new THREE.PlaneGeometry((pb.x1 - pb.x0) / 1000, (pb.y1 - pb.y0) / 1000, nx2, ny2), ps = gp.attributes.position;
    for (let i = 0; i < ps.count; i++) { const X = pb.x0 + (ps.getX(i) + (pb.x1 - pb.x0) / 2000) * 1000, Y = pb.y0 + (ps.getY(i) + (pb.y1 - pb.y0) / 2000) * 1000; ps.setXYZ(i, X / 1000, (landGL(X, Y) - 15) / 1000, -Y / 1000); }
    gp.computeVertexNormals(); land.add(new THREE.Mesh(gp, new THREE.MeshLambertMaterial({ color: 0x5f7a43, side: THREE.DoubleSide }))); }
  const R = 420000, st = 4000, n = R * 2 / st + 1, pos = [], col = [], idx = [], c = new THREE.Color();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const X = -R + i * st, Y = -R + j * st;
    pos.push(X / 1000, (landGL(X, Y) - 15) / 1000, -Y / 1000); c.setHSL(0.24 + rnd() * 0.03, 0.26 + rnd() * 0.06, 0.30 + rnd() * 0.04); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const x0 = -R + i * st, y0 = -R + j * st;
    if (x0 >= gx0 && x0 + st <= gx1 && y0 >= gy0 && y0 + st <= gy1) continue; // the site mesh covers this
    if (pb && x0 >= pb.x0 && x0 + st <= pb.x1 && y0 >= pb.y0 && y0 + st <= pb.y1) continue; // the pond patch covers this
    const a = j * n + i; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  land.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  // trees and hedges: removed until Omar supplies real positions
  // sky dome
  const skyG = new THREE.SphereGeometry(900, 32, 16), sc = [], top = new THREE.Color(0x7fa7d6), hor = new THREE.Color(0xdfe8ee);
  for (let i = 0; i < skyG.attributes.position.count; i++) { const t = Math.max(0, skyG.attributes.position.getY(i) / 900); const cc = hor.clone().lerp(top, Math.pow(t, 0.6)); sc.push(cc.r, cc.g, cc.b); }
  skyG.setAttribute("color", new THREE.Float32BufferAttribute(sc, 3));
  const sky = new THREE.Mesh(skyG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; scene.add(sky);
  scene.background = hor; scene.fog = new THREE.Fog(0xdfe8ee, 150, 420);
}
// finished ground (PLAN Design SD 100 R01): spot levels bent into the ground, with each level labelled; source in SPEC.ground.finished.src
const FINS = SPEC.ground.finished, groundFin = new THREE.Group(); scene.add(groundFin);
if (FINS) { const { x0, x1, y0, y1, step } = FINS.mesh, nx2 = Math.round((x1 - x0) / step), ny2 = Math.round((y1 - y0) / step), pos = [], idx = [], dif = [];
  for (let j = 0; j <= ny2; j++) for (let i = 0; i <= nx2; i++) { const X = x0 + i * step, Y = y0 + j * step; pos.push(X / 1000, O.FGL(X, Y) / 1000, -Y / 1000); dif.push(Math.abs(O.finCorr(X, Y)) > 10); }
  const inSite = (X, Y) => X >= gx0 && X <= gx1 && Y >= gy0 && Y <= gy1;
  for (let j = 0; j < ny2; j++) for (let i = 0; i < nx2; i++) { const a = j * (nx2 + 1) + i, q = [a, a + 1, a + nx2 + 1, a + nx2 + 2];
    if (!inSite(x0 + i * step, y0 + j * step) && !q.some(k => dif[k])) continue; // beyond the site mesh, only where PLAN Design change the ground
    idx.push(a, a + 1, a + nx2 + 1, a + 1, a + nx2 + 2, a + nx2 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const fm = new THREE.MeshLambertMaterial({ color: 0x7a8f3c, transparent: GOP < 1, opacity: Math.min(1, GOP + 0.15), side: THREE.DoubleSide, depthWrite: GOP >= 1 }); window.__gm = (window.__gm || []).concat([[fm, Math.min(1, GOP + 0.15)]]); groundFin.add(new THREE.Mesh(g, fm)); }
  const tag = (txt, col) => { const c = document.createElement("canvas"), x = c.getContext("2d"), F = "bold 30px system-ui,sans-serif"; x.font = F; const w = Math.ceil(x.measureText(txt).width) + 20;
    c.width = w; c.height = 44; x.font = F; x.fillStyle = "rgba(255,255,255,0.9)"; x.fillRect(0, 0, w, 44); x.fillStyle = col; x.fillText(txt, 10, 32);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); sp.scale.set(w / 110, 0.4, 1); sp.center.set(0, 0); return sp; };
  O.finSpots.forEach(p => { const z = (p.aod - SPEC.datum.FFL_A) * 1000, pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), new THREE.MeshBasicMaterial({ color: p.kind === "ffl" ? 0x555555 : 0x1f5fa8 }));
    pin.position.copy(toW(p.x, p.y, z + 300)); groundFin.add(pin);
    const t = tag((p.kind === "ffl" ? "FFL " : "+") + p.aod.toFixed(3) + (p.kind === "gl" ? `  (was ${p.ex.toFixed(2)})` : ""), p.kind === "ffl" ? "#555" : "#1f5fa8"); t.position.copy(toW(p.x, p.y, z + 650)); groundFin.add(t); }); }
const setGround = v => { groundEx.visible = v === "ex"; groundPr.visible = v === "pr" && !!phaseOn.B; groundPrA.visible = v === "pr" && !phaseOn.B; groundFin.visible = v === "fin"; const fs = document.getElementById("finSrc"); if (fs) fs.hidden = v !== "fin"; };
if (FINS) document.getElementById("finSrc").textContent = `Blue pins: proposed levels (with existing ground before). Source: ${FINS.src}. ${FINS.how}.`; // fields and sky always stay (the site patch has a hole for the footings)
setGround("pr");
// stone rill (Omar 27 Dec): each ground surface gets a hole round the rill, filled by a fine 100 mm patch that dips into the channel while the garden layer is on
const RB = O.rillBox, patches = [];
if (RB) { const st = 100, nx3 = Math.round((RB[2] - RB[0]) / st), ny3 = Math.round((RB[3] - RB[1]) / st), inR = (X, Y) => X > RB[0] && X < RB[2] && Y > RB[1] && Y < RB[3];
  [[groundPr, O.landGL], [groundPrA, O.landA || O.landGL]].concat(FINS && groundFin.children[0] && O.FGL ? [[groundFin.children[0], O.FGL]] : []).forEach(([m, fn]) => {
    const g = m.geometry, pos = g.attributes.position, ix = g.index.array, keep = [];
    for (let t = 0; t < ix.length; t += 3) { let cx = 0, cy = 0; for (let k = 0; k < 3; k++) { cx += pos.getX(ix[t + k]) * 1000 / 3; cy += -pos.getZ(ix[t + k]) * 1000 / 3; } if (!inR(cx, cy)) keep.push(ix[t], ix[t + 1], ix[t + 2]); }
    g.setIndex(keep);
    const pp = [], id = [];
    // edge vertices follow the coarse 500 grid's straight edges, so the patch meets the surface round it without gaps
    const G = 500, edgeZ = (X, Y) => { const onX = Math.abs(X - RB[0]) < 1 || Math.abs(X - RB[2]) < 1, a0 = onX ? Math.floor(Y / G) * G : Math.floor(X / G) * G, t = ((onX ? Y : X) - a0) / G;
      const f0 = onX ? fn(X, a0) : fn(a0, Y), f1 = onX ? fn(X, a0 + G) : fn(a0 + G, Y); return f0 + (f1 - f0) * t; };
    const zAt = (X, Y, i, j) => (i === 0 || j === 0 || i === nx3 || j === ny3) ? edgeZ(X, Y) : fn(X, Y);
    for (let j = 0; j <= ny3; j++) for (let i = 0; i <= nx3; i++) { const X = RB[0] + i * st, Y = RB[1] + j * st; pp.push(X / 1000, zAt(X, Y, i, j) / 1000, -Y / 1000); }
    for (let j = 0; j < ny3; j++) for (let i = 0; i < nx3; i++) { const a = j * (nx3 + 1) + i; id.push(a, a + 1, a + nx3 + 1, a + 1, a + nx3 + 2, a + nx3 + 1); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pp, 3)); pg.setIndex(id); pg.computeVertexNormals();
    const pm = new THREE.Mesh(pg, m.material); m.add(pm); patches.push([pm, fn, zAt, nx3]); }); }
let dipState = null;
const rillDipSync = () => { const want = !!(O.rillDip && on.garden); if (want === dipState) return; dipState = want;
  patches.forEach(([m, fn, zAt, nx3]) => { const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const X = pos.getX(i) * 1000, Y = -pos.getZ(i) * 1000, z = zAt(X, Y, i % (nx3 + 1), Math.floor(i / (nx3 + 1))), d = want ? O.rillDip(X, Y) : null; pos.setY(i, (d == null ? z : Math.min(z, d)) / 1000); }
    pos.needsUpdate = true; m.geometry.computeVertexNormals(); }); };

// context: walls ghost, roof outline, Phase B footprint
const ctx = new THREE.Group(); scene.add(ctx);
const ghost = new THREE.MeshBasicMaterial({ color: 0x8c857b, transparent: true, opacity: 0.08, depthWrite: false });
const ghostLine = new THREE.LineBasicMaterial({ color: 0x8c857b, transparent: true, opacity: 0.6 });
const C = SPEC.context, Fr = SPEC.frame;
const ghostBox = (x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry((x1 - x0) / 1000, (z1 - z0) / 1000, (y1 - y0) / 1000); const m = new THREE.Mesh(g, ghost); m.position.copy(toW((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), ghostLine)); ctx.add(m); };

const roofPts = [[-300, -1300, C.wallH], [16100, -1300, C.wallH], [16100, Fr.widthY / 2, C.ridgeZ], [-300, Fr.widthY / 2, C.ridgeZ], [-300, -1300, C.wallH], [-300, Fr.widthY / 2, C.ridgeZ], [-300, 9700, C.wallH], [16100, 9700, C.wallH], [16100, Fr.widthY / 2, C.ridgeZ]];

const ctxB = new THREE.Group(); scene.add(ctxB);
{ const [[bx0, by0], [bx1, by1]] = SPEC.phaseB.outer, CB = SPEC.context.B, zf = SPEC.phaseB.FFLrel, xm = (bx0 + bx1) / 2;
  const g = new THREE.BoxGeometry((bx1 - bx0) / 1000, (CB.eavesZ - zf) / 1000, (by1 - by0) / 1000); const m = new THREE.Mesh(g, ghost); m.position.copy(toW(xm, (by0 + by1) / 2, (zf + CB.eavesZ) / 2)); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), ghostLine)); ctxB.add(m);
  const P = [[bx0, by0, CB.eavesZ], [xm, by0, CB.ridgeZ], [bx1, by0, CB.eavesZ], [bx1, by1, CB.eavesZ], [xm, by1, CB.ridgeZ], [bx0, by1, CB.eavesZ], [bx0, by0, CB.eavesZ], [xm, by0, CB.ridgeZ], [xm, by1, CB.ridgeZ]];
}

// labels (sprites)
const label = (txt, x, y, z, grp = ctx) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 96; const k = c.getContext("2d"); k.font = "600 40px Schibsted Grotesk, sans-serif"; k.fillStyle = dark ? "#ece8e2" : "#141210"; k.fillText(txt, 8, 60); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.set(6.4, 0.6, 1); s.position.copy(toW(x, y, z)); s.center.set(0, 0.5); grp.add(s); return s; };
label("Phase B walls (massing only)", -7000, -6000, 3000, ctxB); label("N ↑", 6000, 11600, 300); label("FFL 148.510", 16300, 9700, 0);

// room names (Folia GA100/GA101)
const roomsGrp = new THREE.Group(); scene.add(roomsGrp);
O.rooms.forEach(r => { const s = label(`${r.lv === "BF" ? "FF · " : ""}${r.name}${r.area ? "  " + r.area : ""}`, r.x - 1200, r.y, r.z + 1300, roomsGrp); s.userData.phase = r.phase; s.userData.lv = r.lv; s.scale.multiplyScalar(0.55); s.material.depthTest = true; /* hidden behind walls and roofs: names show only where you can see into the room */ });
// room dimensions (Omar 6 Dec): length and width lines on each room's floor, toggled under Look inside
const dimsGrp = new THREE.Group(); dimsGrp.visible = false; scene.add(dimsGrp);
{ const D = SPEC.interior.roomDims, floorZ = {}; O.rooms.forEach(r => { floorZ[r.lv] = r.z; });
  const mat = new THREE.MeshBasicMaterial({ color: D.colour });
  const bar = (x0, y0, x1, y1, z, ph, lv) => { const m = new THREE.Mesh(UNIT_BOX, mat); m.scale.set(Math.max(x1 - x0, D.line) / 1000, D.line / 1000, Math.max(y1 - y0, D.line) / 1000);
    m.position.copy(toW((x0 + x1) / 2, (y0 + y1) / 2, z)); m.userData = { phase: ph, lv }; dimsGrp.add(m); };
  const tag = (txt, x, y, z, ph, lv) => { const c = document.createElement("canvas"); c.width = 256; c.height = 80; const k = c.getContext("2d");
    k.fillStyle = "rgba(255,255,255,0.92)"; k.fillRect(0, 0, 256, 80); k.strokeStyle = "#b3261e"; k.lineWidth = 4; k.strokeRect(2, 2, 252, 76);
    k.font = "700 46px Schibsted Grotesk, sans-serif"; k.fillStyle = "#b3261e"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(txt, 128, 42);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); const h = D.textH / 1000; s.scale.set(h * 3.2, h, 1);
    s.position.copy(toW(x, y, z + D.textH / 2 + 10)); s.userData = { phase: ph, lv }; dimsGrp.add(s); };
  const fmt = mm => (mm / 1000).toFixed(2) + " m";
  SPEC.interior.electrics.rooms.forEach(r => { const [x0, y0, x1, y1] = r.rect, lv = r.lv, ph = lv === "A" ? "A" : "B", z = (floorZ[lv] ?? 0) + D.lift, yL = y0 + D.inset, xW = x0 + D.inset, t = D.tick / 2;
    bar(x0, yL, x1, yL, z, ph, lv); bar(x0, yL - t, x0, yL + t, z, ph, lv); bar(x1, yL - t, x1, yL + t, z, ph, lv); tag(fmt(x1 - x0), (x0 + x1) / 2, yL, z, ph, lv);
    bar(xW, y0, xW, y1, z, ph, lv); bar(xW - t, y0, xW + t, y0, z, ph, lv); bar(xW - t, y1, xW + t, y1, z, ph, lv); tag(fmt(y1 - y0), xW, (y0 + y1) / 2, z, ph, lv); }); }
let dimsOn = false;
document.getElementById("dims").addEventListener("change", e => { dimsOn = e.target.checked; layout(); });
let intOn = true, roomsOn = false; // room names off until ticked
document.getElementById("intw").addEventListener("change", e => { intOn = e.target.checked; layout(); });
document.getElementById("rooms").addEventListener("change", e => { roomsOn = e.target.checked; layout(); });

// interaction
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let picked = null;
// pick on a tap or click: a pointer that goes down and up without moving (works for mouse and touch; OrbitControls can swallow "click" on phones)
let downAt = null;
renderer.domElement.addEventListener("pointerdown", e => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
renderer.domElement.addEventListener("pointerup", e => { if (!downAt) return; const d = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y), dt = performance.now() - downAt.t; downAt = null; if (d < 8 && dt < 500) pickAt(e); });
const pickAt = e => { if (window.__walking) return;
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, cam);
  const hit = ray.intersectObjects(meshes.filter(m => m.parent.visible && m.visible), false)[0];
  if (picked) picked.material.emissive?.setHex(picked.userData.em || 0);
  const info = document.getElementById("info"); document.getElementById("infoCard").hidden = !hit;
  if (!hit) { picked = null; window.toLinks(null); return; }
  picked = hit.object; picked.material.emissive.setHex(0x661100);
  const m = picked.userData, [x0, y0, z0, x1, y1, z1] = m.box;
  const rows = [m.seg ? ["Section", `${fmt(m.b)} × ${fmt(m.d)} mm, sloping`] : ["Size (X × Y × Z)", `${fmt(x1 - x0)} × ${fmt(y1 - y0)} × ${fmt(z1 - z0)} mm`], ["Top / bottom", `${fmt(FFL + z1 / 1000, 3)} / ${fmt(FFL + z0 / 1000, 3)} m AOD`], ["Centre X, Y", `${fmt((x0 + x1) / 2)}, ${fmt((y0 + y1) / 2)} mm`]];
  if (m.len) rows.push(["Length", `${fmt(m.len)} mm`]);
  if (m.gl !== undefined) rows.push(["Existing GL", `${fmt(FFL + m.gl / 1000, 3)} m AOD`]);
  info.innerHTML = `<b>${esc(m.label)}</b><span class="tag ${m.status === "assumed" ? "assumed" : "drawn"}">${esc(m.status)}</span><br>` + rows.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join("<br>") + `<br><span style="color:var(--mute)">Source: ${esc(m.src)}</span>` + (m.q ? m.q.map(id => { const q = DQ.find(z => z.id === id); return q ? `<br><span style="color:#a21caf"><b>${esc(id)} (${esc(q.who)}):</b> ${esc(q.text)}</span>` : ""; }).join("") : "") + window.toLinks(m);
};
let fndOn = !!SPEC.foundationKey.showAtStart, fndFaint = true; const FBG = new Set(SPEC.foundationKey.belowGround || []); // below-ground foundations start hidden, ground solid
const gMats = window.__gm || []; // ground materials: see-through only while foundations or drainage are shown
const seeThrough = () => { const st = fndOn || on.drain, dim = SPEC.foundationKey.groundWhenFaint || 0.8; gMats.forEach(([m, op0]) => { const op = fndFaint ? Math.max(op0, dim) : op0; m.transparent = st && op < 1; m.opacity = st ? op : 1; m.side = m.transparent ? THREE.DoubleSide : THREE.FrontSide; m.depthWrite = !m.transparent; m.needsUpdate = true; }); };
document.getElementById("fndOn").addEventListener("change", e => { fndOn = e.target.checked; layout(); });
document.getElementById("fndFaint").addEventListener("change", e => { fndFaint = e.target.checked; layout(); });
const faintPaint = () => { const op = SPEC.foundationKey.faintOpacity || 0.3; meshes.forEach(m => { if (!FBG.has(m.userData.group)) return; const mt = m.material;
  if (mt.userData.op0 === undefined) mt.userData.op0 = [mt.opacity, mt.transparent, mt.depthWrite];
  const [o0, t0, d0] = mt.userData.op0; if (false) { mt.transparent = true; mt.opacity = Math.min(o0, op); mt.depthWrite = false; } else { mt.opacity = o0; mt.transparent = t0; mt.depthWrite = d0; } mt.needsUpdate = true; }); };
let tempOn = true, stoneOn = true; // temporary west wall (Phase A alone); Phase B stone leaf (off = cladding to a plinth)
let skirtOn = true, mvhrOn = true, pvOn = true, plbOn = true, ufhOn = true, elOn = true, roofOff = false, ffOff = false;
let curtainOn = false; // curtain under truss 2: drawn (closed) or parked (open)
// room names sit on floors (Structure) and are Space plan items
const roomsShown = () => on.space && on.structure;
// controls that show nothing until something else is on: [control id, () => [missing things]]
const LNAME = { site: "Site", structure: "Structure", skin: "Skin", services: "Services", space: "Space plan", stuff: "Stuff" };
const needLayers = (...ids) => () => ids.filter(i => !on[i]).map(i => LNAME[i]);
const DEPS = [
  ["rooms", needLayers("space", "structure")],
  ["intw", needLayers("space")],
  ["curtain", needLayers("stuff")],
  ["skirt", needLayers("site")],
  ["pvrain", needLayers("services")], ["mvhr", needLayers("services")], ["el", needLayers("services")], ["plb", needLayers("services")],
  ["ufh", () => [...needLayers("services")(), ...(phaseOn.B ? [] : ["Phase B slab, walls, floor & roof"])]],
  ["ffoff", () => phaseOn.B ? [] : ["Phase B slab, walls, floor & roof"]],
  ["roofoff", () => on.structure || on.skin ? [] : ["Structure or Skin"]]
];
const showDeps = () => DEPS.forEach(([id, miss]) => {
  const lab = document.getElementById(id).closest("label"); let d = lab.querySelector(".dep");
  if (!d) { d = document.createElement("span"); d.className = "dep"; const sm = lab.querySelector(":scope > small"); lab.insertBefore(d, sm); }
  const m = miss(), layers = m.filter(x => Object.values(LNAME).includes(x));
  d.textContent = !m.length ? "" : `(needs ${m.length === layers.length ? m.join(" and ") + (m.length > 1 ? " layers" : " layer") : m.join(" and ")} on)`;
  lab.classList.toggle("blocked", m.length > 0);
});
let opLblSync = () => {}; // set by the windows & doors schedule (labels in the model)
const layout = () => {
  const ex = +document.getElementById("explode").value / 1000;
  const order = { site: 0, drain: 0, garden: 0, structure: 1, skin: 2, services: 3, mep: 3, space: 4, stuff: 5 };
  for (const [id, g] of Object.entries(groups)) { g.position.y = order[id] * ex; g.visible = id === "mep" ? on.services : on[id]; }
  seeThrough(); faintPaint();
  meshes.forEach(m => m.visible = !(m.userData.temp && (phaseOn.B || !tempOn)) && !(m.userData.stoneLeaf && !stoneOn) && !(m.userData.noStone && stoneOn) && !fOff.has(m.userData.group) && (fndOn || !FBG.has(m.userData.group)) && !!phaseOn[m.userData.phase] && !(window.__walking && m.userData.inVault) && (!m.userData.curtain || m.userData.curtain === (curtainOn ? "closed" : "open")) && (!m.userData.interior || intOn) && (skirtOn || !/^(pstrip|pstone|pbase|pvent|hatch)$/.test(m.userData.group)) && (mvhrOn || !/^mvhr/.test(m.userData.group)) && (pvOn || !/^(pv|gutter|downpipe)$/.test(m.userData.group)) && (plbOn || !/^plb(?!cyl)/.test(m.userData.group)) && (elOn || !/^el/.test(m.userData.group)) && (!roofOff || !/^(rafterA|rafterB|ridgeA|ridgeB|canopyRafter|purlin|brace|roofSheet|roofBatten|roofCounter|roofOSB|roofIns|roofPro|pv|ridgeCap|gutter|boardInfill|mvhrceil)$/.test(m.userData.group)) && !(window.__walking && /^(elscab|ellcab|elccab|elrcab|eltails|plbhot|plbcold|plbprim|ufhprim)$/.test(m.userData.group)) && (ufhOn || !/^ufh/.test(m.userData.group))); roomsGrp.visible = roomsOn && roomsShown() && !window.__walking; dimsGrp.visible = dimsOn; dimsGrp.children.forEach(d => d.visible = !!phaseOn[d.userData.phase] && !(d.userData.lv === "BF" && ffOff)); roomsGrp.children.forEach(s => s.visible = !!phaseOn[s.userData.phase] && !(s.userData.lv === "BF" && ffOff)); marks.forEach(m => m.visible = !!phaseOn[m.userData.phase]);
  cutB.constant = ffOff && !+document.getElementById("explode").value ? CUT_B_Z / 1000 : 1e6; 
  ctx.visible = ctxOn && phaseOn.A; ctxB.visible = ctxOn && (phaseOn.B || phaseOn.Bf);
  opLblSync(); rillDipSync(); setGround(document.getElementById("gnd").value);
  showDeps();
};
document.getElementById("layers").addEventListener("change", e => { const dp = e.target.dataset.dpart; if (dp !== undefined) { DK.parts[+dp].groups.forEach(g => e.target.checked ? fOff.delete(g) : fOff.add(g)); return layout(); } if (e.target.id === "qHi") return qPaint(); const fp = e.target.dataset.fpart; if (fp !== undefined) { SPEC.foundationKey.parts[+fp].groups.forEach(g => e.target.checked ? fOff.delete(g) : fOff.add(g)); return layout(); } on[e.target.dataset.l] = e.target.checked; layout(); });
document.getElementById("explode").addEventListener("input", layout);
document.getElementById("gnd").addEventListener("change", e => setGround(e.target.value));
let ctxOn = false;
document.getElementById("curtain").addEventListener("change", e => { curtainOn = e.target.checked; layout(); });
document.getElementById("ctx").addEventListener("change", e => { ctxOn = e.target.checked; layout(); });
document.querySelectorAll("[data-ph]").forEach(c => c.addEventListener("change", e => { phaseOn[e.target.dataset.ph] = e.target.checked; layout(); }));
const setStage = v => { if (v === "custom") return; const st = { A: true, Bf: true, B: v === "all" };
  Object.keys(st).forEach(k => { phaseOn[k] = st[k]; const c = document.querySelector(`[data-ph="${k}"]`); c.checked = st[k]; c.disabled = false; });
  document.getElementById("phB").checked = true; layout(); };
document.getElementById("ffoff").addEventListener("change", e => { ffOff = e.target.checked; layout(); });
let qOnly = null; // a question picked in the list: only its items glow
function qPaint() { const on = document.getElementById("qHi") && document.getElementById("qHi").checked;
  meshes.forEach(m => { const q = m.userData.q; if (!q) return; const lit = on && (!qOnly || q.includes(qOnly)); if (m.userData.em0 === undefined) m.userData.em0 = m.userData.em || 0; m.userData.em = lit ? 0x8a1f8f : m.userData.em0; if (m !== picked) m.material.emissive.setHex(m.userData.em); }); }
qPaint();
document.getElementById("layers").addEventListener("click", e => { const li = e.target.closest && e.target.closest("li[data-q]"); if (!li) return; const id = li.dataset.q; qOnly = qOnly === id ? null : id;
  document.querySelectorAll("#qList li").forEach(l => l.style.fontWeight = l.dataset.q === qOnly ? "600" : ""); const hb = document.getElementById("qHi"); if (hb) hb.checked = true; qPaint();
  const its = meshes.filter(m => m.userData.q && m.userData.q.includes(id)); if (qOnly && its.length) { const b = new THREE.Box3(); its.forEach(m => b.expandByObject(m)); const c = b.getCenter(new THREE.Vector3()), d = Math.max(8, b.getSize(new THREE.Vector3()).length());
    ctl.target.copy(c); cam.position.copy(c).add(new THREE.Vector3(-0.5, 0.8, 0.9).normalize().multiplyScalar(d * 1.2)); ctl.update(); } });
document.getElementById("roofoff").addEventListener("change", e => { roofOff = e.target.checked; layout(); });
document.getElementById("el").addEventListener("change", e => { elOn = e.target.checked; layout(); });
document.getElementById("plb").addEventListener("change", e => { plbOn = e.target.checked; layout(); });
document.getElementById("ufh").addEventListener("change", e => { ufhOn = e.target.checked; layout(); });
document.getElementById("pvrain").addEventListener("change", e => { pvOn = e.target.checked; layout(); });

document.getElementById("mvhr").addEventListener("change", e => { mvhrOn = e.target.checked; layout(); });
{ const sl = document.getElementById("skirtLbl"); if (sl && SPEC.floor.plinth) sl.textContent = (SPEC.floor.plinth.material === "earth blocks" ? "Earth-block" : "Stone") + " skirt round A platform "; }
document.getElementById("skirt").addEventListener("change", e => { skirtOn = e.target.checked; layout(); });
document.getElementById("tempW").addEventListener("change", e => { tempOn = e.target.checked; layout(); });
document.getElementById("bStone").addEventListener("change", e => { stoneOn = e.target.checked; layout(); });
document.getElementById("stage").addEventListener("change", e => setStage(e.target.value));
document.querySelectorAll("[data-ph],#phB").forEach(c => c.addEventListener("change", () => { document.getElementById("stage").value = "custom"; }));
document.getElementById("phB").addEventListener("change", e => { const on = e.target.checked; ["Bf", "B"].forEach(k => { phaseOn[k] = on; const c = document.querySelector(`[data-ph="${k}"]`); c.checked = on; c.disabled = !on; }); layout(); });
document.getElementById("asm").addEventListener("change", e => { meshes.forEach(m => { const a = e.target.checked && m.userData.status === "assumed"; m.material.color.setHex(a ? 0xc8371e : m.userData.baseColor); }); });
document.getElementById("reset").addEventListener("click", home);
const size = () => { const w = fig.clientWidth, h = fig.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
const ro = new ResizeObserver(size); ro.observe(fig); size(); layout();
// Omar 18 Dec: a trackpad pinch over the header or panel zoomed the whole page (browser pinch-zoom), pushing Tables, Walk and Layers off screen.
// Block page zoom-in; still allow zooming back out if the page is already zoomed. Pinch over the 3D view still zooms the model.
document.addEventListener("wheel", e => { if (!e.ctrlKey) return; const sc = window.visualViewport ? visualViewport.scale : 1; if (e.deltaY < 0 || sc <= 1.001) e.preventDefault(); }, { passive: false });
["gesturestart", "gesturechange"].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
{ const top = document.querySelector("header.top"), setH = () => document.documentElement.style.setProperty("--toph", top.getBoundingClientRect().height + "px");
  new ResizeObserver(setH).observe(top); setH(); } // the panel sits just under the header, which stays pinned
// ---------------- WALK MODE (first person) ----------------
const walk = { on: false, x: 2000, y: -3200, z: 0, vz: 0, yaw: 0, pitch: 0, keys: {}, joy: [0, 0] };
const EYE = 1600, RAD = 230, STEP = 330, SPEED = 1400;
const solidGroups = /^(roof|rafter|ridge|truss|canopy|eavesBeam|purlin|pv|gutter|downpipe|battube)/;
const collidable = () => meshes.filter(m => m.visible && m.parent.visible && !m.userData.seg && !solidGroups.test(m.userData.group) && !(m.userData.group === "glass" && m.userData.unit && /door|slide/.test(m.userData.unit.kind)));
let colCache = [], colAt = 0;
const groundZ = (x, y) => { const v = document.getElementById("gnd").value; return v === "ex" ? (O.landEx || O.GL)(x, y) : v === "pr" ? (phaseOn.B ? O.landGL : (O.landA || O.landGL))(x, y) : v === "fin" ? O.FGL(x, y) : -1e9; };
const climb = /deck|finish|ffdeck|stair|bscreed|bslab|joist|beam|plinth|fascia|batten|bcelcon|bcore|bstone|bskin|bblock|pro|board/i, stepOf = m => climb.test(m.userData.group) ? 620 : STEP;
const floorAt = (x, y, feet) => { let z = groundZ(x, y);
  for (const m of colCache) { const b = m.userData.box; if (x > b[0] - 60 && x < b[3] + 60 && y > b[1] - 60 && y < b[4] + 60 && b[5] <= feet + stepOf(m) && b[5] > z) z = b[5]; }
  return z; };
const blocked = (x, y, feet) => { for (const m of colCache) { const b = m.userData.box; if (b[5] <= feet + stepOf(m) || b[2] >= feet + EYE + 150) continue;
    const cx = Math.max(b[0], Math.min(x, b[3])), cy = Math.max(b[1], Math.min(y, b[4])); if ((cx - x) ** 2 + (cy - y) ** 2 < RAD * RAD) return true; } return false; };
const near = () => { const x = walk.x, y = walk.y; colCache = collidable().filter(m => { const b = m.userData.box; return b[3] > x - 4000 && b[0] < x + 4000 && b[4] > y - 4000 && b[1] < y + 4000; }); };
const wBtn = document.createElement("button"); wBtn.textContent = "Walk"; wBtn.className = "walkbtn"; fig.appendChild(wBtn);
const help = document.createElement("div"); help.className = "walkhelp"; help.innerHTML = "Pick a room top-left, or move with W A S D / arrows · drag to look · walls don't stop you · Esc to leave"; fig.appendChild(help);
const joy = document.createElement("div"); joy.className = "joy"; joy.innerHTML = "<div></div>"; fig.appendChild(joy);
const on_space = () => roomsShown();
const plaster = /^(wpro|roofPro)$/, keepClear = /^(glass|partScreen)$/;
const finishLook = on => meshes.forEach(m => { const mt = m.material, u = m.userData;
  if (on) { u.saved = [mt.opacity, mt.transparent, mt.color.getHex(), mt.depthWrite]; if (keepClear.test(u.group)) return; mt.opacity = 1; mt.transparent = false; mt.depthWrite = true;  }
  else if (u.saved) { [mt.opacity, mt.transparent] = u.saved; mt.color.setHex(u.saved[2]); mt.depthWrite = u.saved[3]; }
  mt.needsUpdate = true; });
const jump = document.createElement("select"); jump.className = "jump"; fig.appendChild(jump);
jump.innerHTML = '<option value="">Go to room…</option>' + O.rooms.map((r, i) => `<option value="${i}">${r.lv === "A" ? "A" : r.lv === "BG" ? "B ground" : "B first"} · ${esc(r.name)}</option>`).join("") + '<option value="out">Outside, south of the deck</option>';
jump.addEventListener("change", e => { const v = e.target.value; if (!v) return; if (!walk.on) setWalk(true);
  if (v === "out") { walk.x = 2000; walk.y = -3200; walk.yaw = 0; } else { const r = O.rooms[+v]; walk.x = r.x; walk.y = r.y; const c = r.lv === "A" ? [6700, 4500] : [-3600, 800]; walk.yaw = Math.atan2(c[0] - r.x, c[1] - r.y); if (Math.hypot(c[0] - r.x, c[1] - r.y) < 1500) walk.yaw = r.lv === "A" ? 0 : Math.PI; walk.z = r.z; }
  walk.pitch = 0; near(); walk.z = floorAt(walk.x, walk.y, walk.z + 50);
  // face the longest open view, standing back a little
  const free = (ang) => { let d = 0; while (d < 9000 && !blocked(walk.x + Math.sin(ang) * (d + 200), walk.y + Math.cos(ang) * (d + 200), walk.z)) d += 200; return d; };
  let best = walk.yaw, bd = -1; for (let i = 0; i < 16; i++) { const ang = i * Math.PI / 8, d = free(ang); if (d > bd) { bd = d; best = ang; } }
  walk.yaw = best; const back = Math.min(1200, free(best + Math.PI)); walk.x -= Math.sin(best) * back * 0.8; walk.y -= Math.cos(best) * back * 0.8; near(); walk.z = floorAt(walk.x, walk.y, walk.z + 50);
  e.target.value = ""; });
const setWalk = on => { hemi.intensity = on ? 1.1 : 0.75; walk.on = on; window.__walking = on; layout(); // cables and pipe runs hide while walking (they are inside walls)
  ctl.enabled = !on; finishLook(on); roomsGrp.visible = !on && roomsOn && on_space(); ctx.visible = !on && ctxOn; wBtn.textContent = on ? "Exit walk" : "Walk"; fig.classList.toggle("walking", on);
  if (on) { document.getElementById("explode").value = 0; layout(); near(); walk.z = floorAt(walk.x, walk.y, 5000); cam.fov = 70; } else { cam.fov = 40; home(); }
  cam.updateProjectionMatrix(); };
wBtn.addEventListener("click", e => { e.stopPropagation(); setWalk(!walk.on); });
addEventListener("keydown", e => { if (!walk.on) return; if (e.key === "Escape") return setWalk(false); walk.keys[e.key.toLowerCase()] = true; if (/^arrow/.test(e.key.toLowerCase())) e.preventDefault(); });
addEventListener("keyup", e => { walk.keys[e.key.toLowerCase()] = false; });
// look: drag anywhere (mouse or finger) outside the joystick
let look = null;
renderer.domElement.addEventListener("pointerdown", e => { if (walk.on) look = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener("pointermove", e => { if (!walk.on || !look || e.pointerId !== look.id) return; walk.yaw += (e.clientX - look.x) * 0.004; walk.pitch = Math.max(-1.3, Math.min(1.3, walk.pitch - (e.clientY - look.y) * 0.004)); look.x = e.clientX; look.y = e.clientY; });
addEventListener("pointerup", e => { if (look && e.pointerId === look.id) look = null; });
// on-screen joystick (touch)
let jid = null; const knob = joy.firstChild;
joy.addEventListener("pointerdown", e => { jid = e.pointerId; joy.setPointerCapture(jid); e.stopPropagation(); });
joy.addEventListener("pointermove", e => { if (e.pointerId !== jid) return; const r = joy.getBoundingClientRect(), dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.min(1, Math.hypot(dx, dy)) / (Math.hypot(dx, dy) || 1);
  walk.joy = [dx * l, -dy * l]; knob.style.transform = `translate(${dx * l * 34}px,${dy * l * 34}px)`; });
joy.addEventListener("pointerup", () => { jid = null; walk.joy = [0, 0]; knob.style.transform = ""; });
let tPrev = performance.now(), nearT = 0;
const walkStep = () => { const t = performance.now(), dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t; if (!walk.on) return;
  if ((nearT += dt) > 0.4) { nearT = 0; near(); }
  const k = walk.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) + walk.joy[1], s = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0) + walk.joy[0];
  const sp = SPEED * (k.shift ? 2.2 : 1) * dt, fx = Math.sin(walk.yaw), fy = Math.cos(walk.yaw);
  const dx = (fx * f + fy * s) * sp, dy = (fy * f - fx * s) * sp;
  walk.x += dx; walk.y += dy; // no collisions: pass through walls and doors
  const fl = floorAt(walk.x, walk.y, walk.z);
  if (fl >= walk.z) { walk.z += Math.min(fl - walk.z, 2500 * dt + 1); walk.vz = 0; } else { walk.vz -= 9810 * dt; walk.z = Math.max(fl, walk.z + walk.vz * dt); }
  cam.position.copy(toW(walk.x, walk.y, walk.z + EYE));
  const dir = new THREE.Vector3(Math.sin(walk.yaw) * Math.cos(walk.pitch), Math.sin(walk.pitch), -Math.cos(walk.yaw) * Math.cos(walk.pitch));
  cam.lookAt(cam.position.clone().add(dir)); };

// person for scale (Omar 6 Dec): stands at the far side of the room you face when walking, else where the view is centred
const person = (() => { const P = SPEC.interior.scalePerson, H = P.height / 1000, k = H / 1.83, g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: P.colour }), skin = new THREE.MeshLambertMaterial({ color: 0xd8b89a });
  const box = (w, h, d, x, y, z, m = mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w * k, h * k, d * k), m); b.position.set(x * k, y * k, z * k); g.add(b); };
  const sh = P.shoulder / 1000 / k;
  box(0.15, 0.86, 0.17, -0.09, 0.43, 0); box(0.15, 0.86, 0.17, 0.09, 0.43, 0);              // legs
  box(sh - 0.04, 0.62, 0.24, 0, 1.17, 0);                                                     // torso
  box(0.09, 0.66, 0.10, -sh / 2 - 0.03, 1.14, 0); box(0.09, 0.66, 0.10, sh / 2 + 0.03, 1.14, 0); // arms
  box(0.11, 0.08, 0.11, 0, 1.52, 0, skin);                                                    // neck
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115 * k, 16, 12), skin); head.position.set(0, 1.68 * k, 0); g.add(head);
  g.visible = false; scene.add(g); return g; })();
const placePerson = () => { let X, Y, z;
  if (walk.on) { near(); const fx = Math.sin(walk.yaw), fy = Math.cos(walk.yaw); let d = 0; // walk to the far side of the room you're facing, stop 0.6 m short of what's there
    const all = collidable(), wallAt = (x, y) => all.some(m => { const b = m.userData.box; return b[5] > walk.z + 1300 && b[2] < walk.z + 1800 && x > b[0] && x < b[3] && y > b[1] && y < b[4]; }); // chest-height things only: walls, tall units; not furniture or beams overhead
    while (d < 12000 && !wallAt(walk.x + fx * (d + 200), walk.y + fy * (d + 200))) d += 200;
    d = Math.max(2000, d - 600); X = walk.x + fx * d; Y = walk.y + fy * d; z = floorAt(X, Y, walk.z + 50); person.rotation.y = -walk.yaw + Math.PI; }
  else { X = ctl.target.x * 1000; Y = -ctl.target.z * 1000; z = floorAt(X, Y, 1e5); person.rotation.y = 0; }
  person.position.set(X / 1000, z / 1000, -Y / 1000); };
document.getElementById("person").addEventListener("change", e => { person.visible = e.target.checked; if (person.visible) placePerson(); });
window.__person = person;
window.__walk = walk; window.__near = near; window.__blk = (x, y, z) => { near(); return colCache.filter(m => { const b = m.userData.box; if (b[5] <= z + STEP || b[2] >= z + EYE + 150) return false; const cx = Math.max(b[0], Math.min(x, b[3])), cy = Math.max(b[1], Math.min(y, b[4])); return (cx - x) ** 2 + (cy - y) ** 2 < RAD * RAD; }).map(m => m.userData.label + " " + m.userData.box.map(Math.round)); };
const loop = () => { if (walk.on) walkStep(); else ctl.update(); renderer.render(scene, cam); requestAnimationFrame(loop); };
loop();
window.__cam = cam; window.__ctl = ctl;

// RESET ALL (9 Dec): every panel control back to how the page opened (captured here, after start-up), then out of Walk and the camera home
{ const ctls = [...document.querySelectorAll("#side input, #side select")];
  const start = new Map(ctls.map(el => [el, el.type === "checkbox" ? el.checked : el.value]));
  document.getElementById("resetAll").addEventListener("click", () => {
    if (walk.on) setWalk(false);
    // selects first (the build-stage select re-ticks the phase boxes), then ticks and sliders
    [...ctls].sort((a, b) => (b.tagName === "SELECT") - (a.tagName === "SELECT")).forEach(el => {
      const v = start.get(el), now = el.type === "checkbox" ? el.checked : el.value; if (v === now) return;
      if (el.type === "checkbox") el.checked = v; else el.value = v;
      el.dispatchEvent(new Event(el.type === "range" ? "input" : "change", { bubbles: true }));
      if (el.type === "range") el.dispatchEvent(new Event("change", { bubbles: true })); });
    document.getElementById("infoCard").hidden = true; if (window.toLinks) window.toLinks(null);
    home(); }); }

// TAKEOFF LINK (9 Dec): the picked member's takeoff lines are highlighted in the table and linked from the info card
window.toLinks = m => { document.querySelectorAll("#takeoff tr.hl").forEach(r => r.classList.remove("hl")); if (!m) return "";
  const hits = [...document.querySelectorAll("#takeoff tr[data-g]")].filter(r => r.dataset.g.split(" ").includes(m.group));
  hits.forEach(r => r.classList.add("hl"));
  const a = r => { const x = document.createElement("a"); x.href = "#" + r.id; x.textContent = r.cells[2].textContent; return x.outerHTML; };
  return hits.length ? `<div class="inTO">In the takeoff: ${hits.map(a).join(", ")}</div>` : ""; };
// LAYOUT (9 Dec): "Layers & key" opens/closes the controls overlay; open by default on wide screens; member info card closes
{ const work = document.getElementById("work"), btn = document.getElementById("ctlBtn"), wide = matchMedia("(min-width: 1200px)");
  const set = open => { work.classList.toggle("panel-off", !open); btn.setAttribute("aria-expanded", String(open)); };
  set(wide.matches); wide.addEventListener("change", e => set(e.matches));
  btn.addEventListener("click", () => set(work.classList.contains("panel-off")));
  document.getElementById("sideDone").addEventListener("click", () => set(false));
  document.getElementById("infoX").addEventListener("click", () => { document.getElementById("infoCard").hidden = true; }); }
// SECTION CUT (26 Dec): one clipping plane for the whole model; cut faces show the layers edge-on
{ const SC = SPEC.sectionCut, dir = document.getElementById("cutDir"), at = document.getElementById("cutAt"), rd = document.getElementById("cutRead");
  const plane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const sides = on => meshes.forEach(m => { if (m.userData._side0 === undefined) m.userData._side0 = m.material.side; m.material.side = on ? THREE.DoubleSide : m.userData._side0; m.material.needsUpdate = true; });
  const apply = () => { const d = dir.value;
    if (d === "off") { renderer.clippingPlanes = []; sides(false); at.disabled = true; rd.firstChild.textContent = "Pick a direction, then slide to move the cut. "; return; }
    const c = SC[d], v = +at.value; at.disabled = false;
    if (d === "ns") plane.set(new THREE.Vector3(-1, 0, 0), v / 1000); else plane.set(new THREE.Vector3(0, 0, -1), -v / 1000);
    renderer.clippingPlanes = [plane]; sides(true); rd.firstChild.textContent = `${c.label} ${(v / 1000).toFixed(2)} m from Phase A's west wall / south face. `; };
  const view = () => { const d = dir.value, v = +at.value / 1000, D = SC.viewDist; if (d === "off") return;
    if (d === "ns") { ctl.target.set(v, 1.2, -4.66); cam.position.set(v + D, 3, -4.66 + 1.5); } else { ctl.target.set(2.5, 1.2, -v); cam.position.set(2.5 + 1.5, 3, -v + D); } ctl.update(); };
  dir.addEventListener("change", () => { const d = dir.value; if (d !== "off") { const c = SC[d]; at.min = c.min; at.max = c.max; at.value = c.start; } else { at.min = 0; at.max = 1; at.value = 0; } apply(); view(); });
  at.addEventListener("input", apply);
  const qs = new URLSearchParams(location.search), qc = qs.get("cut");
  if (qc && SC[qc]) { dir.value = qc; dir.dispatchEvent(new Event("change")); if (qs.get("at")) { at.value = qs.get("at"); apply(); view(); }
    const sd = document.getElementById("cutDir").closest("details"); if (sd) sd.open = true; }
}
/*MATERIALS*/
}

// touch devices: touch wording for the hint
if (matchMedia("(pointer: coarse)").matches) { const h = document.querySelector("#fig .hint"); if (h) h.textContent = "One finger to orbit · pinch to zoom · two fingers to pan · tap a member"; const wh = document.querySelector(".walkhelp"); if (wh) wh.textContent = "Pick a room top-left, or use the joystick to move · drag to look"; }
