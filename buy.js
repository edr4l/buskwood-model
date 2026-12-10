const S=require('./spec.js');const G=require('./gen.js');const o=(G.generate||G)(S.SPEC||S);
const M=o.members, T=o.takeoff;
const phOf=m=>m.phase==="B"?"B":"A";            // Bf (B foundations) and A+B drainage bought with A
const tq=(re,ph)=>T.filter(t=>re.test(t.item)&&(ph==="B"?t.phase==="B later":t.phase!=="B later")).reduce((s,t)=>s+t.qty,0);
const len=m=>m.len||Math.max(m.box[3]-m.box[0],m.box[4]-m.box[1],m.box[5]-m.box[2]);
const STOCK=[2.4,3.0,3.6,4.2,4.8,5.4,6.0];
function pack(pieces,bin=4.8,max=6.0,kerf=0.005){ // pieces in m -> {len:count}
  const P=[];pieces.forEach(p=>{while(p>max){P.push(bin);p-=bin;} if(p>0.05)P.push(p);});
  P.sort((a,b)=>b-a); const bins=[];
  P.forEach(p=>{ if(p>bin){bins.push({cap:max,used:p});return;} const b=bins.find(b=>b.cap-b.used>=p+kerf); if(b)b.used+=p+kerf; else bins.push({cap:bin,used:p}); });
  const c={}; bins.forEach(b=>{const s=STOCK.find(s=>s>=b.used-1e-6)||max; c[s]=(c[s]||0)+1;}); return c; }
const fmtPack=c=>Object.keys(c).sort((a,b)=>b-a).map(k=>`${c[k]} × ${(+k).toFixed(1)} m`).join(", ");
const cnt=c=>Object.values(c).reduce((s,v)=>s+v,0);
const lm=c=>Object.entries(c).reduce((s,[k,v])=>s+k*v,0);
const rows={A:[],B:[]};
const add=(ph,cat,item,size,qty,unit,need,used,basis,status="drawn")=>rows[ph].push({cat,item,size,qty,unit,need,used,basis,status});
const r1=x=>Math.round(x*10)/10, up=(x,s=1)=>Math.ceil(x/s-1e-9)*s;
for(const ph of ["A","B"]){
  const inPh=m=>phOf(m)===ph;
  // ---- sawn timber from cutting list + members
  const cutBy=(sec)=>o.cut.filter(c=>c.sec===sec&&(/^B /.test(c.label)?"B":"A")===ph).map(c=>c.len/1000);
  const timber=(cat,item,pieces,used,extraNote="",status="drawn-rule")=>{ if(!pieces.length)return; const sp=pieces.map(x=>x); const c=pack(sp); const n=cnt(c); const spare=Math.ceil(n*0.05);
    add(ph,cat,item,fmtPack(c)+(spare?` + ${spare} × 4.8 m spare`:""),n+spare,"lengths",r1(lm(c))+" m",used,`${pieces.length} pieces packed into stock lengths (cut list), +5% spare${extraNote}`,status); };
  timber("Sawn timber","CLS / C16 89x38 (Jengo 90x38) – external walls",cutBy("90x38 C16"),"twin-stud walls: studs, plates, cripples, sills");
  const partA=M.filter(m=>/^part(ition|Struct)$/.test(m.group)&&inPh(m)).reduce((s,m)=>s+m.area,0);
  if(partA){ const studs=Math.ceil(partA/0.6*1.25/4.8); add(ph,"Sawn timber","CLS / C16 89x38 – internal partitions","4.8 m",studs,"lengths",r1(partA*2.1)+" m",`internal partitions (${r1(partA)} m² wall)`,"≈2.1 m of stud+plate+noggin per m² of wall, in 4.8 m lengths","assumed"); }
  timber("Sawn timber","C24 150x45 – lintels",cutBy("150x45 C24"),"window/door lintels, ridge-support lintels");
  timber("Sawn timber","C24 100x45 – lintels",cutBy("100x45 C24"),"north-wall lintels");
  timber("Sawn timber","C24 300x47 – first-floor ledgers",cutBy("300x47 C24"),"B first-floor ledgers");
  timber("Sawn timber","Treated SW 25x50 – roof battens & counter battens",cutBy("25x50 treated SW"),"roof");
  const grp=(re,f=()=>true)=>M.filter(m=>re.test(m.group)&&inPh(m)&&f(m)).map(m=>len(m)/1000);
  timber("Sawn timber","C18 125x50 – canopy rafters",grp(/^canopyRafter$/),"open canopies S, N and E","","drawn");
  timber("Sawn timber","C18 150x50 – deck joists",grp(/^deckjoist$/),"deck","","drawn");
  timber("Sawn timber","C18 200x100 – deck beams, canopy eaves beams, purlins",grp(/^(deckbeam|eavesBeam|purlin)$/),"deck & canopy","","drawn");
  timber("Sawn timber","Douglas fir / C18 150x150 – posts",grp(/^post$/),"canopy/deck posts","","drawn");
  timber("Sawn timber","C18 / local 175x100 – external feature truss",grp(/^truss$/,m=>/External/.test(m.label)),"external truss (tie, rafters, king post, struts)","","drawn");
  timber("Sawn timber","C18 125x100 – north cantilever braces",grp(/^brace/),"north canopy braces","","drawn");
  // battens by area
  const ar=(g,f=()=>true)=>M.filter(m=>m.group===g&&inPh(m)&&f(m)).reduce((s,m)=>s+(m.area||0),0);
  const clad=ph==="A"?ar("wclad"):ar("wcladBk");
  if(clad){ const b=Math.ceil(clad/0.6*2*1.1/4.8); add(ph,"Sawn timber","Treated SW 38x50 – cladding battens + counter battens","4.8 m",b,"lengths",r1(clad/0.6*2)+" m","under cladding, both layers @600","from cladding area, +10%","drawn-rule"); }
  const pro=ar("wpro")+(ph==="A"?tq(/Airtight floor deck/,ph):0)+M.filter(m=>m.group==="roofPro"&&inPh(m)).reduce((s,m)=>s+m.b*m.len/1e6,0);
  const svc=(ar("wpro")+M.filter(m=>m.group==="roofPro"&&inPh(m)).reduce((s,m)=>s+m.b*m.len/1e6,0))/0.6+(ph==="A"?tq(/Floor service battens/,ph):0);
  add(ph,"Sawn timber","SW 38x50 – service battens (walls, ceilings, floor)","4.8 m",Math.ceil(svc*1.1/4.8),"lengths",r1(svc)+" m","50 service zone inside the airtight layer; floor battens under boards (A)","@600 walls/ceilings, @400 floor; +10%","drawn-rule");
  // engineered / glulam: supplied cut to length
  const eng=(item,pcs,used,status="drawn")=>{ if(!pcs.length)return; const tot=pcs.reduce((s,x)=>s+x,0); const lens=pcs.map(x=>Math.ceil(x*10)/10); const byL={}; lens.forEach(l=>byL[l]=(byL[l]||0)+1);
    add(ph,"Engineered timber",item,Object.keys(byL).sort((a,b)=>b-a).slice(0,6).map(k=>`${byL[k]} × ${(+k).toFixed(1)} m`).join(", ")+(Object.keys(byL).length>6?", …":""),pcs.length,"pieces",r1(tot)+" m",used,"supplied cut to length (per member in the model)",status); };
  eng(`I-joist ${S.floor.joistDepth}x${S.floor.joistB} (floor joists)`,grp(/^joist$/),"Phase A floor");
  eng("Metal-web joist 300 (first floor)",grp(/^ffjoist$/),"Phase B first floor");
  eng(`I-joist rafter ${S.roofA.rafters.d} deep @600`,grp(/^rafter[AB]$/),"main roof");
  eng("Glulam GL28 350x90 / 350x100 ground beams",grp(/^gbeam$/),"ring beam + GB3");
  eng("Glulam GL28 ridge beam",grp(/^ridge[AB]$/,m=>/glulam/i.test(m.label)),ph==="A"?((SP=>SP.roofA.ridge.split?`${SP.roofA.ridge.split.b.join(" / ")} x ${SP.roofA.ridge.split.d}, three lengths jointed over the trusses`:"400x90 (two lengths meeting on the truss)")(S.SPEC||S)):"350x90");
  eng("Glulam GL28 internal feature truss (300x90 tie, 350x90 rafters)",grp(/^truss$/,m=>/Internal/.test(m.label)),"living-room truss");
  if(ph==="A"){ add(ph,"Metalwork",`Joist hangers I-joist ${S.floor.joistB}/${S.floor.joistDepth} (doubles ${2*S.floor.joistB}/${S.floor.joistDepth})`,"each",Math.ceil(tq(/Joist hangers/,ph)*1.05),"No.",tq(/Joist hangers/,ph),"floor joists","+5%");
    add(ph,"Metalwork","S275 truss plates 8 mm + M16 bolts","fabricated set",1,"set","","internal feature truss connections","per Jengo dwg 1006 / Annex 2004"); }
  // sheets
  const sheets=(item,size,m2,used,per=2.977,w=10,status="drawn")=>{ if(!m2)return; add(ph,"Sheet materials",item,size,Math.ceil(m2*(1+w/100)/per),"sheets",r1(m2)+" m²",used,`net area +${w}% cutting waste`,status); };
  sheets("Structural plywood 12 mm, BS EN 636-2S","2440x1220",ar("wply"),"wall sheathing");
  const gus=M.filter(m=>m.group==="gusset"&&inPh(m)).length*S.walls.gusset.faces; if(gus) add(ph,"Sheet materials","Structural plywood 12 mm – for gussets","2440x1220",Math.ceil(gus*1.05/46),"sheets",gus+` gussets ${S.walls.gusset.w}x${S.walls.gusset.h}`,`twin-stud gussets, both faces`,"≈46 gussets per sheet, +5%","drawn-rule");
  sheets("Smartply Propassiv 12 mm (airtight, taped)","2440x1220",pro,"airtight layer: walls"+(ph==="A"?", floor deck":"")+", ceilings");
  sheets("OSB3 15 mm","2440x1220",M.filter(m=>m.group==="roofOSB"&&inPh(m)).reduce((s,m)=>s+m.b*m.len/1e6,0),"roof sheathing");
  sheets("Plywood 12 mm – reveal linings","2440x1220",ar("reveal"),"window/door reveals",2.977,15);
  if(ph==="A") sheets("Cement-bonded particleboard 12 mm (Viroc / Cembrit) – floor underside","2600x1250",tq(/Board under joists/,ph),"floor underside, non-combustible (fire)",3.25,10,"assumed");
  if(ph==="B") sheets("22 mm T&G deck (chipboard/ply)","2400x600",ar("ffdeck"),"first floor deck",1.44,10,"assumed");
  // insulation
  const wc=T.filter(t=>/insulation/i.test(t.item)&&!/EPS/.test(t.item)&&(ph==="B"?t.phase==="B later":t.phase!=="B later")).reduce((s,t)=>s+t.qty,0);
  add(ph,"Insulation","Warmcel cellulose","12.5 kg bags",Math.ceil(wc*1.1/12.5),"bags",Math.round(wc)+" kg","walls, roof"+(ph==="A"?", floor":""),"dense-pack; densities 45 floor / 55 walls & roof (ASM); usually installer-supplied","assumed");
  if(ph==="A"){ add(ph,"Insulation","EPS 120 mm (core between Celcon leaves)","2400x1200 boards",Math.ceil(tq(/EPS core/,ph)/0.12*1.1/2.88),"boards",r1(tq(/EPS core/,ph))+" m³","B substructure (cast with A)","m³ / 0.12 → m², +10%"); }
  if(ph==="B"){ const e=tq(/EPS70/,ph); add(ph,"Insulation","EPS70 250 mm (Jabfloor HP)","2400x1200 boards",Math.ceil(e*1.05/2.88),"boards",r1(e)+" m²","under B slab","+5%"); }
  // membranes & tapes
  const fronta=ar("wply")*1.1; add(ph,"Membranes","Pro Clima Solitex Fronta (walls)","1.5x50 m roll (75 m²)",Math.ceil(fronta*1.1/75),"rolls",r1(fronta)+" m²","wall breather membrane","area +10% laps, +10%");
  const plus=M.filter(m=>m.group==="roofOSB"&&inPh(m)).reduce((s,m)=>s+m.b*m.len/1e6,0)*1.1+(ph==="A"?tq(/Board under joists/,ph):0);
  add(ph,"Membranes","Pro Clima Solitex Plus (roof"+(ph==="A"?", under floor":"")+")","1.5x50 m roll (75 m²)",Math.ceil(plus*1.1/75),"rolls",r1(plus)+" m²","roof membrane"+(ph==="A"?" + under floor joists":""),"area +10% laps, +10%");
  const tape=pro*1.25; add(ph,"Membranes","Pro Clima Tescon Vana tape 60 mm","30 m roll",Math.ceil(tape*1.1/30),"rolls",Math.round(tape)+" m","Propassiv joints + membrane laps","≈1.25 m of joint per m² of 2440x1220 board, +10%","assumed");
  if(ph==="B"){ add(ph,"Membranes","DPM 1200 gauge","4x25 m roll (100 m²)",Math.ceil(tq(/DPM/,ph)*1.1/100),"rolls",r1(tq(/DPM/,ph))+" m²","under B slab","+15% laps already in qty"); }
  if(ph==="A"){ add(ph,"Membranes","DPC 100/215 mm","30 m roll",2,"rolls",tq(/DPC to pier tops/,ph)+" pier tops","pier tops","ASM","assumed"); }
  // masonry, concrete, aggregates
  if(ph==="A"){
    const br=tq(/Brick piers/,ph); add(ph,"Masonry","Frost-resistant facing/engineering brick (F2)","packs of 400",Math.ceil(br*1.1/400),"packs",Math.round(br)+" bricks","piers under ground beams and posts","+10% breakage");
    const cel=tq(/Celcon/,ph)*9.88; add(ph,"Masonry","Celcon thermal block 440x215x100, 3.6N","each",Math.ceil(cel*1.05),"blocks",r1(tq(/Celcon/,ph))+" m²","B substructure (cast with A)","9.88 blocks/m², +5%");
    const dense=tq(/Dense blockwork/,ph)*9.88; add(ph,"Masonry","Dense concrete block 440x215x100, 7.3N","each",Math.ceil(dense*1.05),"blocks",r1(tq(/Dense blockwork/,ph))+" m²","B outer leaf below ground","9.88 blocks/m², +5%");
    const ew=tq(/East wall masonry/,ph); add(ph,"Masonry","B east wall: 365 brick/block skin + 100 thermal block","make-up TBC (Jengo)",Math.ceil(ew*1.05),"m² of wall",r1(ew)+" m²","B east wall carrying Phase A's beams","Jengo gives thickness only; confirm bricks/blocks before ordering","assumed");
    const mort=br/1000*0.55+(tq(/Celcon/,ph)+tq(/Dense blockwork/,ph)+ew*4.6+tq(/^Trench blockwork/,ph)*2.5+tq(/^Dense blockwork 2×140/,ph)*2)*0.012;
    add(ph,"Masonry","Building sand (mortar)","bulk bag ≈0.85 t",Math.ceil(mort*1.6*1.1/0.85),"bulk bags",r1(mort)+" m³ mortar","all masonry","≈0.55 m³ mortar per 1000 bricks, 0.012 m³/m² block; 1.6 t/m³","assumed");
    add(ph,"Masonry","NHL 5 lime / cement (mortar binder)","25 kg bags",Math.ceil(mort*1.6/4*1000/25),"bags","1:4 binder:sand","all masonry","by volume ≈ 1:4","assumed");
    if(tq(/^Strip A/,ph)>0){ const sa=tq(/^Strip A/,ph);
      const tfill=T.some(t=>/^Strip A trench fill/.test(t.item)); add(ph,"Concrete",tfill?"Ready-mix GEN1 – Phase A trench fill":"Ready-mix C25/30 – Phase A strips","per m³ (order in 0.5 m³)",up(sa*1.05,0.5),"m³",r1(sa)+" m³",tfill?"A trench fill + north post wings (one pour)":"A strips + north post wings","+5%, rounded up to 0.5 m³","assumed");
      add(ph,"Concrete","A142 mesh (A strips)","4.8x2.4 m sheet",Math.ceil(tq(/^A142 mesh/,ph)*1.15/(4.8*2.4)),"sheets",r1(tq(/^A142 mesh/,ph))+" m²","bottom of A strips, cut to width","+15% laps","assumed");
      const tb=tq(/^Trench blockwork/,ph); if(tb>0) add(ph,"Masonry","Aircrete trench block 440x215x300, 7N","each",Math.ceil(tb*10.5*1.05),"blocks",r1(tb)+" m²","A strip walls, strip to ground","10.5 blocks/m², +5%","assumed");
      const db=tq(/^Dense blockwork 2×140/,ph); add(ph,"Masonry","Dense concrete block 440x215x140, 7.3N","each",Math.ceil(db*2*9.88*1.05),"blocks",r1(db)+" m² (2 leaves)","A strip walls, ground to DPC","2 x 9.88 blocks/m², +5%","assumed");
      const fb=tq(/^Dense blockwork 140 under the stone/,ph); if(fb>0) add(ph,"Masonry","Dense concrete block 440x215x140, 7.3N – leaf under north stone","each",Math.ceil(fb*9.88*1.05),"blocks",r1(fb)+" m²","north wall, strip to 150 below ground","9.88 blocks/m², +5%","assumed");
      const tie=tq(/^Stainless wall ties \(stone facing/,ph); if(tie>0) add(ph,"Masonry","Stainless wall ties – north stone facing","each",Math.ceil(tie*1.1),"No.",tie+" No.","tie the stone to the block wall","+10%","assumed");
      const pv=tq(/^Post piers bonded/,ph); if(pv>0) add(ph,"Masonry","Dense concrete block 440x215x215 solid, 7.3N","each",Math.ceil(pv/(0.45*0.225*0.215)*1.05),"blocks",r1(pv)+" m³","north post piers, toothed into the wall","incl. 10 joints, +5%","assumed");
      add(ph,"Membranes","DPC 300 mm (A strip walls)","30 m roll",Math.ceil(tq(/^DPC 300/,ph)/30),"rolls",r1(tq(/^DPC 300/,ph))+" m","under A wall plates","+10% in qty","assumed");
      add(ph,"Sawn timber","C24 47x300 wall plate, treated","4.8 m lengths",Math.ceil(tq(/^Wall plates \(A/,ph)*1.1/4.8),"lengths",r1(tq(/^Wall plates \(A/,ph))+" m","A strip walls","+10%","assumed");
      add(ph,"Engineered timber","300x47 I-joist rim board","per m",Math.ceil(tq(/^Rim boards/,ph)*1.1),"m",r1(tq(/^Rim boards/,ph))+" m","A floor edges, south and north","+10%","assumed");
      add(ph,"Masonry","Airbricks / periscope vents 215x140","each",tq(/^Airbricks/,ph),"No.",tq(/^Airbricks/,ph)+" No.","A strip walls, void cross-ventilation","AD C","assumed"); }
    if(tq(/^Perforated drain pipe 110/,ph)>0){ // the drainage layer: cut-off drain, roof water to basin and ditch, foul to plant and field
      const pp=tq(/^Perforated drain pipe 110/,ph), sp=tq(/^Solid drain pipe 110/,ph), pu=tq(/^uPVC 110/,ph), p150=tq(/^Solid pipe 150/,ph), rm=tq(/^MDPE 50 rising main/,ph), fl=tq(/^Drainage field trenches/,ph);
      const st=tq(/^Clean stone 20-40/,ph)+tq(/^Drainage field stone/,ph), gx=tq(/^Geotextile wrap/,ph)+fl*0.9*1.5;
      add(ph,"Drainage","110 perforated twinwall land drain","6 m lengths + couplers",Math.ceil(pp*1.05/6),"lengths",r1(pp)+" m","cut-off drain","+5%","assumed");
      if(fl>0) add(ph,"Drainage","110 perforated uPVC distribution pipe (drainage field)","6 m lengths",Math.ceil(fl*1.05/6),"lengths",r1(fl)+" m","drainage field, holes down","+5%","assumed");
      if(sp>0) add(ph,"Drainage","110 solid twinwall drain pipe","6 m lengths",Math.ceil(sp*1.05/6),"lengths",r1(sp)+" m","cut-off drain to the outfall","+5%","assumed");
      if(pu>0) add(ph,"Drainage","110 uPVC drain pipe BS EN 1401 + bends","6 m lengths",Math.ceil(pu*1.1/6),"lengths",r1(pu)+" m","roof-water collector + foul drain","+10% (bends, offcuts)","assumed");
      if(p150>0) add(ph,"Drainage","150 solid drain pipe","6 m lengths",Math.ceil(p150*1.05/6),"lengths",r1(p150)+" m","flow control to the ditch outfall","+5%","assumed");
      if(rm>0) add(ph,"Drainage","50 MDPE rising main + fittings","50 m coil",Math.ceil(rm*1.1/50),"coils",r1(rm)+" m","pump chamber to drainage field","+10%","assumed");
      add(ph,"Drainage","Clean stone 20-40 (single size, washed)","per tonne (bulk bag ≈ 0.85 t)",Math.ceil(st*1.6*1.1),"t",r1(st)+" m³","cut-off drain + drainage field","1.6 t/m³, +10%","assumed");
      add(ph,"Drainage","Non-woven geotextile","4.5 x 100 m roll",Math.max(1,Math.ceil(gx*1.15/450)),"rolls",r1(gx)+" m²","cut-off wrap + field top","+15% laps","assumed");
      add(ph,"Drainage","110 rodding eye with cover","each",tq(/^Rodding eyes/,ph),"No.",tq(/^Rodding eyes/,ph)+" No.","cut-off drain ends and corner","","assumed");
      const ic=tq(/^Inspection chambers 450/,ph)+tq(/^Inspection \/ distribution chambers/,ph);
      add(ph,"Drainage","450 inspection chamber + cover","each",ic,"No.",ic+" No.","changes of direction, junctions, field distribution","","assumed");
      if(tq(/^Protected orifice/,ph)>0) add(ph,"Drainage","Protected orifice flow-control chamber 2 l/s","manufacturer-designed",1,"No.","1 No.","basin outlet","H+H","stated");
      if(tq(/^Mitred concrete headwalls/,ph)>0) add(ph,"Drainage","Mitred concrete headwall 110/150","each",tq(/^Mitred concrete headwalls/,ph),"No.",tq(/^Mitred concrete headwalls/,ph)+" No.","basin inlet + ditch outfall","H+H","stated"); }
    const conc=tq(/^Pads|^Strip 750/,ph); add(ph,"Concrete","Ready-mix GEN1 mass concrete","per m³ (order in 0.5 m³)",up(conc*1.05,0.5),"m³",r1(conc)+" m³",tq(/^Pads/,ph)>0?"pads + B strip":"B strip (+ core pad, post pads)","+5%, rounded up to 0.5 m³");
    const gv=tq(/Ground cover/,ph); add(ph,"Aggregates","Gravel / 20 mm clean stone (ground cover)","loose, per tonne",up(gv*1.7*1.1,0.5),"t",r1(gv)+" m³","under A floor void","1.7 t/m³ +10%","assumed");
  } else {
    const rc=tq(/RC slab/,ph); add(ph,"Concrete","Ready-mix RC20/25","per m³ (order in 0.5 m³)",up(rc*1.05,0.5),"m³",r1(rc)+" m³","B ground slab","+5%");
    add(ph,"Concrete","A193 mesh","4.8x2.4 m sheet",Math.ceil(tq(/EPS70/,ph)/9.5),"sheets",r1(tq(/EPS70/,ph))+" m²","B slab","≈9.5 m² effective per sheet with 200 laps");
    const sc=tq(/^Concrete screed/,ph); add(ph,"Concrete","Sand-cement screed (ready-mix or bagged)","per m³",up(sc*1.05,0.5),"m³",r1(sc)+" m³","B ground floor, UFH pipes in","+5%");
    add(ph,"Aggregates","Type 1 hardcore","loose, per tonne",Math.ceil(tq(/Hardcore/,ph)*2.0*1.1),"t",r1(tq(/Hardcore/,ph))+" m³","under B slab","2.0 t/m³ compacted, +10%");
    add(ph,"Aggregates","Sharp sand blinding","bulk bag ≈0.85 t",Math.ceil(tq(/Sand blinding/,ph)*1.6*1.1/0.85),"bulk bags",r1(tq(/Sand blinding/,ph))+" m³","under B slab","1.6 t/m³, +10%");
    const st=tq(/Herefordshire stone/,ph); add(ph,"Masonry","Herefordshire stone (walling)","loose, per tonne",Math.ceil(st*0.2*2.3*1.15),"t",r1(st)+" m² face","B ground-floor stone leaf, 200 thick","0.2 m³/m² × 2.3 t/m³, +15% selection/waste","assumed");
    add(ph,"Masonry","Stainless wall ties + Surecav cavity","per m² of stone",Math.ceil(st),"m²",r1(st)+" m²","tie stone to frame","≈4–5 ties/m²","assumed");
    const mort=st*0.06; add(ph,"Masonry","NHL lime mortar for stone (sand + NHL 3.5)","per m³ mortar",r1(mort*1.1),"m³",r1(mort)+" m³","stone leaf","≈0.06 m³ mortar/m² rubble stone","assumed");
  }
  // cladding & deck
  if(ph==="A"){ add(ph,"Cladding","Larch boards 22x150 (cover ≈140), untreated","4.8 m lengths",Math.ceil(clad/0.14*1.15/4.8),"lengths",r1(clad)+" m²","Phase A walls, vertical","m² ÷ 0.14 m cover, +15%","assumed");
    const dk=tq(/External decking/,ph); add(ph,"Cladding","Decking 20x120 (chestnut / Douglas fir), 5 mm gaps","4.8 m lengths",Math.ceil(dk/0.125*1.1/4.8),"lengths",r1(dk)+" m²","deck","m² ÷ 0.125 m, +10%","assumed");
    const skirtTail=()=>{ add(ph,"Concrete","Ready-mix GEN1 – skirt wall footing (option, G-45)","per m³ (order in 0.5 m³)",up(tq(/Skirt wall footing/,ph)*1.05,0.5),"m³",r1(tq(/Skirt wall footing/,ph))+" m³","450x200 footing under the skirt (steps inward clear of the post piers)","+5%, 0.5 m³ steps (same pour as the pads)","assumed");
      add(ph,"Masonry","Stainless louvre vent 215x140 + 3 mm mesh (skirt option, G-45)","each",tq(/Plinth vents/,ph),"No.","≈65,000 mm² net","void ventilation (Approved Doc C)","≥500 mm²/m² floor","assumed");
      add(ph,"Masonry","Steel access door + frame, lockable, ≈700x650 (skirt option, G-45)","each",tq(/Plinth access door/,ph),"No.","1","Mar's way under the floor","","stated"); };
    if(tq(/Plinth Herefordshire stone skirt/,ph)){ const sv=tq(/Plinth Herefordshire stone skirt/,ph);
      add(ph,"Masonry","Herefordshire stone (walling) – skirt wall (option, G-45)","loose, per tonne",Math.ceil(sv*2.3*1.15),"t",r1(sv)+" m³ of wall","stone skirt, 300 thick, set 175 in from the deck edge","2.3 t/m³, +15% selection/waste","assumed");
      add(ph,"Masonry","NHL lime mortar for skirt stone (sand + NHL 3.5) (option, G-45)","per m³ mortar",r1(sv*0.3*1.1),"m³",r1(sv*0.3)+" m³","stone skirt","≈30% of rubble wall volume","assumed");
      add(ph,"Masonry","DPC 300 wide for skirt, 150 above ground (option, G-45)","30 m roll",Math.ceil(tq(/Skirt wall footing/,ph)/0.45/0.2/30),"rolls","","stone skirt","one roll per 30 m run","assumed");
      skirtTail(); }
    else if(tq(/Plinth earth-block skirt/,ph)){ const ev=tq(/Plinth earth-block skirt/,ph), bv=tq(/Plinth skirt stone base/,ph), BK=S.floor.plinth.block, face=ev/(S.floor.plinth.t/1000);
      const perM2=1/(((BK.l+BK.joint)/1000)*((BK.h+BK.joint)/1000)), nb=Math.ceil(face*perM2*2*1.08), bvol=nb*BK.l*BK.w*BK.h/1e9;
      add(ph,"Masonry","Earth blocks 290x140x90, Mar-made, stabilised (option, G-45)","made on site",nb,"blocks",r1(face)+" m² face, two blocks wide","earth-block skirt, set 175 in from the deck edge; laid after the house is built",Math.round(perM2)+"/m² per skin × 2, +8% breakage/cuts","assumed");
      add(ph,"Masonry","Block mix: site soil (screened) (option, G-45)","from the dig",r1(bvol*1.6*0.65),"m³",r1(bvol)+" m³ of block","earth blocks","≈65% of the mix; ×1.6 loose-to-compressed; site clay to be tested","assumed");
      add(ph,"Aggregates","Sharp sand / crusher run to blend with site clay (option, G-45)","bulk bag ≈0.85 t",Math.ceil(bvol*1.6*0.35*1.7/0.85),"bulk bags",r1(bvol*1.6*0.35)+" m³","earth blocks","≈35% of the mix, 1.7 t/m³; final blend from test blocks","assumed");
      add(ph,"Masonry","Stabiliser for blocks (cement or NHL 5), ~7% by weight (option, G-45)","25 kg bags",Math.ceil(bvol*1950*0.07/25),"bags",Math.round(bvol*1950*0.07)+" kg","earth blocks","1.95 t/m³ × 7%","assumed");
      add(ph,"Masonry","Block press, manual (CINVA-type) – buy or hire (option, G-45)","each",1,"No.","","making the earth blocks","or a steel mould + hand rammer","assumed");
      add(ph,"Masonry","Earth-lime mortar for blocks (sieved soil + NHL 3.5) (option, G-45)","per m³ mortar",r1(face*0.03*1.1),"m³",r1(face*0.03)+" m³","laying the earth blocks","≈0.03 m³ mortar/m² of 300 wall","assumed");
      add(ph,"Masonry","Herefordshire stone – skirt base course (option, G-45)","loose, per tonne",Math.ceil(bv*2.3*1.15),"t",r1(bv)+" m³","stone base course to 200 above ground, under the rammed earth","2.3 t/m³, +15%","assumed");
      add(ph,"Masonry","NHL lime mortar for skirt base course (option, G-45)","per m³ mortar",r1(bv*0.3*1.1),"m³",r1(bv*0.3)+" m³","stone base course","≈30% of rubble volume","assumed");
      add(ph,"Concrete","Ready-mix GEN1 – skirt wall footing (option, G-45)","per m³ (order in 0.5 m³)",up(tq(/Skirt wall footing/,ph)*1.05,0.5),"m³",r1(tq(/Skirt wall footing/,ph))+" m³","450x200 footing under the skirt (steps inward clear of the post piers)","+5%, 0.5 m³ steps (same pour as the pads)","assumed");
      add(ph,"Masonry","Stainless louvre vent 215x140 + 3 mm mesh (skirt option, G-45)","each",tq(/Plinth vents/,ph),"No.","≈65,000 mm² net","void ventilation (Approved Doc C)","≥500 mm²/m² floor","assumed");
      add(ph,"Masonry","Steel access door + frame, lockable, ≈700x650 (skirt option, G-45)","each",tq(/Plinth access door/,ph),"No.","1","Mar's way under the floor","","stated"); }
    else add(ph,"Cladding","Medite Tricoya Extreme plinth fascia + SS insect mesh","2440x1220 sheet (ripped)",Math.ceil(tq(/Plinth fascia/,ph)*0.5*1.15/2.977),"sheets",r1(tq(/Plinth fascia/,ph))+" m","plinth","≈500 mm average depth, +15%","assumed"); }
  else add(ph,"Cladding","Black-finished vertical boards 22x150 (species/finish TBC)","4.8 m lengths",Math.ceil(clad/0.14*1.15/4.8),"lengths",r1(clad)+" m²","Phase B upper walls","m² ÷ 0.14 m cover, +15%","assumed");
  // roofing: sheets cut to length
  const rs=M.filter(m=>m.group==="roofSheet"&&inPh(m)); const byL={}; rs.forEach(m=>{const L=Math.ceil(m.len/50)*50/1000; const k=L.toFixed(2); byL[k]=(byL[k]||0)+Math.ceil(m.b/990-0.01);});
  const nS=Object.values(byL).reduce((s,v)=>s+v,0);
  add(ph,"Roofing","Tata Sinus 18W.990, Colourcoat RAL 9005 black","cut to length: "+Object.keys(byL).sort((a,b)=>b-a).map(k=>`${byL[k]} × ${k} m`).join(", "),nS,"sheets",r1(rs.reduce((s,m)=>s+m.b*m.len/1e6,0))+" m²","roof","sheets of 990 cover, lengths eaves to ridge (+ pieces for NW corner)");
  const ridge=M.filter(m=>m.group==="ridgeCap"&&inPh(m)).reduce((s,m)=>s+len(m),0)/1000;
  add(ph,"Roofing","Ridge cap, black + Accord foam filler vent strip","3.0 m lengths (2.9 m cover)",Math.ceil(ridge/2.9),"lengths",r1(ridge)+" m","ridge","");
  const eav=tq(/eaves foam/,ph); add(ph,"Roofing","Eaves profile fillers + insect mesh","per 990 sheet",Math.ceil(eav/0.99)*1,"pieces",r1(eav)+" m","both eaves","one per sheet per eaves");
  const vg=tq(/verge trims/,ph); add(ph,"Roofing","Verge flashing, black","3.0 m lengths",Math.ceil(vg*1.1/2.9),"lengths",r1(vg)+" m","verges","+10% laps","assumed");
  if(ph==="B"){ const ab=tq(/abutment/,ph); add(ph,"Roofing","Abutment flashing, black","3.0 m lengths",Math.ceil(ab*1.1/2.9),"lengths",r1(ab)+" m","A roof against B east wall","","assumed"); }
  add(ph,"Roofing","Stitching / fixing screws with EPDM washers, black","box of 100",Math.ceil(nS*14/100),"boxes","≈14 per sheet","roof sheets","ASM","assumed");
  // rainwater
  const gt=tq(/gutters/,ph), dp=tq(/downpipes/,ph), ndp=M.filter(m=>m.group==="downpipe"&&inPh(m)&&!/ – /.test(m.label)).length;
  add(ph,"Rainwater","Lindab half-round gutter (size TBC)","4.0 m lengths",Math.ceil(gt/3.9),"lengths",r1(gt)+" m","eaves","");
  add(ph,"Rainwater","Lindab gutter brackets","each",Math.ceil(gt/0.8),"No.",r1(gt)+" m","eaves","@800");
  add(ph,"Rainwater","Lindab 87 downpipe","3.0 m lengths",Math.ceil(dp*1.1/3),"lengths",r1(dp)+" m",ndp+" downpipes","+10%");
  add(ph,"Rainwater","Outlets, stop ends, bends, shoes","set per downpipe",ndp,"sets","","per downpipe","");
  // windows/doors & sills
  T.filter(t=>/^Window\/door/.test(t.item)&&(ph==="B"?t.phase==="B later":t.phase!=="B later")).forEach(t=>add(ph,"Windows & doors","Idealcombi "+t.item.replace("Window/door ",""),t.spec,t.qty,"No.",t.qty,"as quote 562436-1","Idealcombi quote"));
  const sl=M.filter(m=>m.group==="sillOut"&&inPh(m)); add(ph,"Windows & doors","Black aluminium sills (made to size)",sl.length+" sills",sl.length,"No.",r1(sl.reduce((s,m)=>s+m.len,0)/1000)+" m","window sills","per opening","assumed");
  // finishes
  const lime=tq(/Lime plaster/,ph), clay=tq(/Clay plaster/,ph);
  if(lime) add(ph,"Finishes","Lime plaster (base + finish coats, premixed)","25 kg bags",Math.ceil(lime*29*1.1/25),"bags",r1(lime)+" m²","walls & ceilings","≈29 kg/m² for ~18 mm in 2–3 coats, +10%; carrier board TBC","assumed");
  if(lime+clay) add(ph,"Finishes","Plaster carrier: wood-fibre board or lath (product TBC)","per m²",up((lime+clay)*1.1,1),"m²",r1(lime+clay)+" m²","behind all lime and clay plaster","+10%; choose product (G-44)","assumed");
  if(clay) add(ph,"Finishes","Clay plaster (base + finish)","25 kg bags",Math.ceil(clay*22*1.1/25),"bags",r1(clay)+" m²","bathroom walls","≈22 kg/m² for ~15 mm, +10%","assumed");
  if(ph==="A"){ const ash=tq(/ash flooring/,ph); add(ph,"Finishes","Solid ash flooring 20 mm","per m²",up(ash*1.1,0.5),"m²",r1(ash)+" m²","Phase A floor","+10%","stated");
    const bi=tq(/Boarded infill/,ph); add(ph,"Finishes","T&G boards for truss infill","per m²",up(bi*1.12,0.5),"m²",r1(bi)+" m² (both faces)","above truss tie","+12%","stated"); }
  // fit-out
  T.filter(t=>t.layer==="Stuff"&&!/Bat tubes/.test(t.item)&&(ph==="B"?t.phase==="B later":t.phase!=="B later")).forEach(t=>add(ph,"Fit-out",t.item.replace(/ \(count from plans\)/,""),t.spec,t.qty,t.unit,t.qty,"from plans",""));
  T.filter(t=>/Internal doors|sliding screen|Stair, half-turn/.test(t.item)&&(ph==="B"?t.phase==="B later":t.phase!=="B later")).forEach(t=>add(ph,"Fit-out",t.item.replace(/ \(count from plans\)/,""),t.spec,t.qty,t.unit,t.qty,"from plans",""));
  // services / ecology / drainage
  { const hot=tq(new RegExp(ph+" hot water pipe"),ph), cold=tq(new RegExp(ph+" cold water pipe"),ph);
    if(hot+cold){ add(ph,"Services","PEX barrier pipe 15/22 mm (hot & cold, split by plumber) – provisional","50 m coils",Math.ceil((hot+cold)*1.15/50),"coils",r1(hot+cold)+" m","hot & cold to fixtures, in wall service zones","+15% for drops and offcuts","assumed");
      add(ph,"Services","Pipe lagging 15/22 mm (hot runs)","1 m lengths",Math.ceil(hot*1.1),"lengths",r1(hot)+" m","hot water pipes","+10%","assumed");
      add(ph,"Services","Fittings, valves, grommets/sleeves through airtight layer – allowance","set",1,"set","","plumbing","allowance only","assumed"); } }
  { const P=ph, n=re=>tq(new RegExp(P+" "+re),ph); const ds=n("double sockets"), lp=n("ceiling light points");
    if(ds+lp){ if(ph==="A"){ add(ph,"Services","Consumer unit 18-way, dual RCD/RCBO + SPD – provisional","each",1,"No.","1","A cloaks (feeds both phases)","","assumed"); add(ph,"Services","Meter box + 25 mm² tails/earth","each",1,"set","1","outside wall, position TBC with DNO","","assumed"); }
      add(ph,"Services","13A double switched socket – provisional","each",Math.ceil(ds),"No.",ds,"all rooms incl. worktops","room-by-room allowance","assumed");
      add(ph,"Services","Ceiling light point (rose/fitting TBC) – provisional","each",Math.ceil(lp),"No.",lp,"all rooms","room-by-room allowance","assumed");
      add(ph,"Services","Light switch (1-gang/2-way) – provisional","each",Math.ceil(n("light switches")),"No.",n("light switches"),"one per room + 2-way","estimate","assumed");
      add(ph,"Services","Fused spur / isolator – provisional","each",Math.ceil(n("fused spurs")),"No.",n("fused spurs"),"fixed appliances, MVHR, cylinder, UFH, outside","","assumed");
      add(ph,"Services","Smoke / heat alarm, mains interlinked – provisional","each",Math.ceil(n("smoke / heat alarms")),"No.",n("smoke / heat alarms"),"hall/landing/kitchen","Approved Doc B","assumed");
      add(ph,"Services","Back boxes 35 mm (sockets, switches, spurs)","each",Math.ceil((ds+n("light switches")+n("fused spurs"))*1.05),"No.","","in the 50 service zone (no airtight-layer cuts)","+5%","assumed");
      add(ph,"Services","Cable 2.5 mm² T&E – provisional","100 m drums",Math.ceil(n("cable 2.5")*1.1/100),"drums",r1(n("cable 2.5"))+" m","power circuits","+10%","assumed");
      add(ph,"Services","Cable 1.5 mm² T&E (+3-core) – provisional","100 m drums",Math.ceil(n("cable 1.5")*1.1/100),"drums",r1(n("cable 1.5"))+" m","lighting incl. switch drops","+10%","assumed");
      const c6=n("cable 6"); if(c6) add(ph,"Services","Cable 6 mm² T&E (hob) – provisional","per metre",Math.ceil(c6*1.1),"m",r1(c6)+" m","induction hob radial","+10%","assumed"); } }
  if(ph==="A") add(ph,"Services","Unvented hot water cylinder, approx. 210 L – provisional","each",tq(/Hot water cylinder/,ph),"No.","1","plant room; heat source TBC","size depends on heat source (G-52)","assumed");
  if(ph==="B"){ const u=tq(/UFH pipe in B/,ph); if(u){ add(ph,"Services","UFH pipe 16 mm PE-RT – provisional","200 m coils",Math.ceil(u*1.05/200),"coils",r1(u)+" m","B ground floor screed: entrance + cloaks and hall only (none in snug or study/guest)","+5%","assumed");
      add(ph,"Services","UFH manifold + pump/mixing pack – provisional","each",1,"No.","1","under the B stair","port count from the loop design","assumed");
      add(ph,"Services","UFH edge insulation strip + clip rail/staples","allowance",1,"set","","B ground floor","allowance only","assumed"); } }
  if(ph==="A"){ add(ph,"Services","MVHR: 21° design, supply & commissioning – Zehnder ComfoAir Q450 + ducts, valves, silencers","quote 21° MVHR-307-26 (21 May 2026), £8,700 ex VAT",1,"quote","whole house, 252 m² GIFA","both phases (B ducts to be stubbed in)","£525 design + £7,350 supply + £825 commissioning; installation, duct supports, duct insulation in cold voids, condensate drain and electrics by others","stated"); rows[ph][rows[ph].length-1].price=8700; }
  if(ph==="A"){ const pv=tq(/PV array/,ph); add(ph,"Services","PV panels, in-roof kit","≈1.95 m² panels",Math.floor(pv/1.95),"panels",r1(pv)+" m²","A south slope","extent scaled from GA600","assumed");
    add(ph,"Drainage","Marsh Ensign EN6 treatment plant (gravity outlet) + Phos-Lite P1","set",1,"No.",1,"foul drainage; riser to suit","H+H strategy (D1, D2)","assumed");
    add(ph,"Drainage","Roof-water gullies (roddable) + downpipe connectors","each",0,"No.","per downpipe","roof water","count from downpipes","gap"); }
  if(ph==="B") add(ph,"Ecology","Schwegler 1FR bat tubes","each",3,"No.",3,"south gable","GA600 key L");
}
// excavation (site work, not a purchase)
const site=T.filter(t=>/^Excavation|Reduce level|Level platform|Attenuation basin|Drainage field/.test(t.item));
require('fs').writeFileSync('buy.json',JSON.stringify({rows,site:site.map(t=>({item:t.item,qty:t.qty,unit:t.unit,phase:t.phase}))}));
for(const ph of ["A","B"]) { console.log("==",ph,rows[ph].length); rows[ph].forEach(r=>console.log(r.cat,"|",r.item,"|",r.size,"|",r.qty,r.unit)); }
// ---- sources per buying line
const MAPS=[
 [/land drain|drain pipe|distribution pipe|rising main|Clean stone 20-40|Non-woven geotextile|rodding eye|450 inspection chamber|orifice|headwall|treatment plant/,/^Perforated drain pipe|^Solid drain pipe|^Solid pipe 150|^uPVC 110|^MDPE 50|^Clean stone 20-40|^Geotextile wrap|^Rodding eyes|^Inspection chamber|^Protected orifice|^Mitred concrete|^Package treatment|^Drainage field|^Excavation – cut-off|^Excavation – surface|^Excavation – foul|^Attenuation basin/],
 [/C25\/30|trench fill|A142|Aircrete trench|440x215x140|440x215x215|north stone facing|DPC 300|47x300 wall plate|rim board|Airbricks/,/^Strip A|^Post piers bonded|^Dense blockwork 140 under|^Stainless wall ties \(stone|^A142|^Trench blockwork|^Dense blockwork 2×140|^DPC 300|^Wall plates \(A|^Rim boards|^Airbricks|^Excavation – Phase A strips/],
 [/89x38.*external walls/,/studs, plates, cripples/],[/internal partitions/,/internal partitions/],[/150x45|100x45/,/lintels/],[/300x47/,/ledgers/],
 [/25x50/,/roof battens|roof counter battens/],[/125x50/,/Canopy rafters/],[/150x50/,/Deck joists/],[/200x100/,/Deck beams|eaves beams|purlins/],[/150x150/,/^Posts/],[/175x100/,/External feature truss/],[/125x100/,/cantilever braces/],
 [/cladding battens/,/Cladding battens|black cladding/],[/service battens/,/service battens|Service battens|Airtight board|airtight board/],
 [/Joist hangers/,/Joist hangers/],[/I-joist/,/Floor joists/],[/Metal-web/,/First-floor joists/],[/Engineered rafter/,/rafters$/],[/ground beams/,/Ground beam/],[/ridge beam/,/ridge beam/],[/internal feature truss|truss plates/,/Internal feature truss/],[/Joist hangers/,/Joist hangers/],
 [/plywood 12 mm, BS/,/Plywood sheathing|plywood sheathing/],[/gussets/,/gussets/],[/Propassiv/,/Airtight|airtight/],[/OSB3/,/roof sheathing/],[/reveal linings/,/eveal linings/],[/Cement-bonded/,/Board under joists/],[/plinth|Plinth|access door|louvre vent|skirt|Skirt|rammed|Earth block|Block mix|Block press|for blocks|blend with site clay/,/Plinth/],[/skirt wall footing/,/Skirt wall footing/],[/22 mm T&G/,/First-floor deck/],
 [/Warmcel/,/insulation/i],[/EPS 120/,/EPS core/],[/EPS70/,/EPS70/],[/Fronta/,/reather membrane/],[/Solitex Plus/,/roof membrane|Board under joists/],[/Tescon/,/Airtight|airtight/],[/DPM/,/DPM/],[/DPC/,/DPC/],
 [/brick \(F2\)/,/Brick piers/],[/Celcon/,/Celcon/],[/Dense concrete block/,/Dense blockwork/],[/B east wall/,/East wall masonry/],[/Building sand|NHL 5/,/Brick piers|Celcon|Dense blockwork/],
 [/GEN1/,/^Pads|^Strip 750/],[/Gravel/,/Ground cover/],[/RC20/,/RC slab/],[/A193/,/RC slab/],[/screed \(/i,/^Concrete screed/],[/hardcore/i,/Hardcore/],[/blinding/,/Sand blinding/],
 [/Herefordshire stone|wall ties|mortar for stone/,/Herefordshire stone/],[/Larch/,/Larch cladding/],[/Decking/,/External decking/],[/Tricoya/,/Plinth fascia/],[/Black-finished/,/black cladding/],
 [/Tata Sinus|screws with EPDM/,/roof sheets/],[/Ridge cap/,/ridge cap/],[/Eaves profile/,/eaves foam/],[/Verge/,/verge trims/],[/Abutment/,/abutment/],
 [/gutter/,/gutters/],[/downpipe|Outlets/,/downpipes/],[/^Idealcombi/,/^Window\/door/],[/sills/,/xternal sills/],
 [/Lime plaster|carrier/,/Lime plaster/],[/Clay plaster/,/Clay plaster/],[/ash flooring/,/ash flooring/],[/truss infill/,/Boarded infill/],
 [/Kitchen/,/Kitchen/],[/Sanitaryware/,/Sanitaryware/],[/Internal doors/,/Internal doors/],[/wardrobes/,/wardrobes/],[/sliding screen/,/sliding screen/],[/Stair/,/Stair/],
 [/^PV/,/PV array/],[/Marsh/,/treatment plant/],[/uPVC/,/pipe runs/],[/bat tubes/,/Bat tubes/]];
const human=s=>s.replace(/\bJV\b/g,"Jengo dwg").replace(/\bJC\b/g,"Jengo calcs").replace(/\bFA\b/g,"Folia").replace(/\bMAR\b/g,"Mar").replace(/\bASM\b/g,"assumed").replace(/\bBA\b/g,"Broadaxe");
for(const ph of ["A","B"]) rows[ph].forEach(r=>{ const m=MAPS.find(([a])=>a.test(r.item)); let s="";
  if(m){ const ts=T.filter(t=>m[1].test(t.item)&&(ph==="B"?t.phase==="B later":t.phase!=="B later")); s=[...new Set(ts.map(t=>t.src))].join("; "); }
  r.src=human(s||"model")+" · quantities measured from the 3D model"+(/lengths|sheets|bags|rolls|boards|packs|bulk/.test(r.unit)?" · stock sizes: typical UK merchant sizes (assumed)":""); });
{ const s45=rows.A.find(r=>/^(Earth blocks|Herefordshire stone \(walling\) – skirt)/.test(r.item)); if(s45) rows.A.forEach(r=>{ if(/G-45/.test(r.item)) r.src=s45.src; }); }
for(const p of ["A","B"]) rows[p].forEach(r=>{ if(/provisional|lagging|UFH|airtight layer – allowance/.test(r.item)&&!/^MVHR:/.test(r.item)) r.src="Provisional plumbing/UFH layout (Claude, from GA100/GA101 fixtures, 1 Dec) · lengths measured from the 3D model · heat source TBC (G-52)"; if(/socket|Consumer unit|Meter box|light point|Light switch|Fused spur|alarm|Back boxes|Cable [0-9]/.test(r.item)) r.src="Provisional electrical layout (Claude, room-by-room allowance, 1 Dec) · lengths measured from the 3D model · electrician to design to BS 7671 (G-53)"; });
for(const p of ["A","B"]) rows[p].forEach(r=>{ if(/^MVHR:/.test(r.item)) r.src="21 Degrees quote 21° MVHR-307-26 (21 May 2026)"; });
require('fs').writeFileSync('buy.json',JSON.stringify({rows,site:site.map(t=>({item:t.item,qty:t.qty,unit:t.unit,phase:t.phase}))}));
