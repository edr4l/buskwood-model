import json, openpyxl
from openpyxl.styles import Font, PatternFill
d=json.load(open('buy.json'))
wb=openpyxl.Workbook(); wb.remove(wb.active)
GBP='"£"#,##0.00'; GBP0='"£"#,##0'; FILL=PatternFill("solid",fgColor="EDE9E3")
hdr=["Category","Item (as bought)","Buy qty","Buy unit","Stock size / how it comes","Unit price £","Cost £","Covers (net need)","Used for","Source (who said it)","How the qty was worked out","Status"]
names={"A":("Phase A new","Phase A total (incl. Phase B foundations, skirt option and drainage, done with A)"),"B":("Phase B new","Phase B total")}
for ph in "AB":
  ws=wb.create_sheet(names[ph][0]); ws.append(hdr); rows=d["rows"][ph]
  for i,r in enumerate(rows,start=2):
    ws.append([r["cat"],r["item"],r["qty"],r["unit"],r["size"],r.get("price"),f'=IF(F{i}="","",C{i}*F{i})',r.get("need"),r.get("used"),r.get("src"),r.get("basis"),r.get("status")])
    ws.cell(i,6).number_format=GBP; ws.cell(i,7).number_format=GBP
  n=len(rows)+1; t=n+1
  ws.cell(t,1,"Total"); ws.cell(t,2,names[ph][1]); ws.cell(t,7,f"=SUM(G2:G{n})").number_format=GBP
  for c in range(1,13): ws.cell(t,c).font=Font(bold=True); ws.cell(1,c).font=Font(bold=True); ws.cell(1,c).fill=FILL
  ws.freeze_panes="C2"
  for c,w in zip("ABCDEFGHIJKL",[16,46,9,10,30,11,11,16,30,44,40,10]): ws.column_dimensions[c].width=w
ws=wb.create_sheet("Total new",0); ws.append(["Category","Item (as bought)","Unit","Phase A qty","Phase B qty","Total qty","Phase A £","Phase B £","Total £"])
seen=set(); items=[]
for r in d["rows"]["A"]+d["rows"]["B"]:
  if r["item"] not in seen: seen.add(r["item"]); items.append(r)
cats=[]
for r in items:
  if r["cat"] not in cats: cats.append(r["cat"])
items.sort(key=lambda r:cats.index(r["cat"]))
PA,PB="'Phase A new'","'Phase B new'"
for i,r in enumerate(items,start=2):
  ws.append([r["cat"],r["item"],r["unit"],f"=SUMIF({PA}!B:B,B{i},{PA}!C:C)",f"=SUMIF({PB}!B:B,B{i},{PB}!C:C)",f"=D{i}+E{i}",f"=SUMIF({PA}!B:B,B{i},{PA}!G:G)",f"=SUMIF({PB}!B:B,B{i},{PB}!G:G)",f"=G{i}+H{i}"])
  for c in (7,8,9): ws.cell(i,c).number_format=GBP0
last=len(items)+1; t=last+1
ws.cell(t,1,"Total"); ws.cell(t,2,"Whole house (Phase A + Phase B)")
for c,L in ((7,"G"),(8,"H"),(9,"I")): ws.cell(t,c,f"=SUM({L}2:{L}{last})").number_format=GBP0
for c in range(1,10): ws.cell(t,c).font=Font(bold=True)
r0=t+2; ws.cell(r0,1,"Cost by category").font=Font(bold=True,size=12)
h=r0+1
for c,v in enumerate(["Category","Phase A £","Phase B £","Total £"]): ws.cell(h,c+1,v)
for k,c in enumerate(cats):
  rr=h+1+k; ws.cell(rr,1,c)
  ws.cell(rr,2,f"=SUMIF(A$2:A${last},A{rr},G$2:G${last})"); ws.cell(rr,3,f"=SUMIF(A$2:A${last},A{rr},H$2:H${last})"); ws.cell(rr,4,f"=B{rr}+C{rr}")
  for cc in (2,3,4): ws.cell(rr,cc).number_format=GBP0
ct=h+1+len(cats); ws.cell(ct,1,"Total")
for cc,L in ((2,"B"),(3,"C"),(4,"D")): ws.cell(ct,cc,f"=SUM({L}{h+1}:{L}{ct-1})").number_format=GBP0
for c in range(1,5): ws.cell(ct,c).font=Font(bold=True)
s0=ct+2; ws.cell(s0,1,"Site work (plant and labour, not purchases)").font=Font(bold=True,size=12)
sh=s0+1
for c,v in enumerate(["Item","Qty","Unit","When"]): ws.cell(sh,c+1,v)
for k,s in enumerate(d["site"]): ws.cell(sh+1+k,1,s["item"]); ws.cell(sh+1+k,2,round(s["qty"],1)); ws.cell(sh+1+k,3,s["unit"]); ws.cell(sh+1+k,4,"with Phase A")
for hr,nc in ((1,9),(h,4),(sh,4)):
  for c in range(1,nc+1): ws.cell(hr,c).font=Font(bold=True); ws.cell(hr,c).fill=FILL
ws.freeze_panes="C2"
for c,w in zip("ABCDEFGHI",[18,52,12,11,11,11,12,12,12]): ws.column_dimensions[c].width=w
wb.save('materials.xlsx')
print(json.dumps({"A_footer":len(d["rows"]["A"])+2,"B_footer":len(d["rows"]["B"])+2,"tot":t,"cath":h,"catt":ct,"siteh":sh}))
