#!/bin/sh
# Rebuilds index.html (the one 3D model, built from these sources) and buy.json/buy.csv (its materials list) from spec.js.
# The one model lives at the root (buskwood.com).
set -e
cd "$(dirname "$0")"
node buy.js >/dev/null
{ cat page_head.html
  echo '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
  echo '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>'
  echo '<script>'
  sed 's/^if (typeof module.*$//' spec.js
  sed 's/^if (typeof module.*$//' gen.js
  awk '/^\/\*MATERIALS\*\/$/{printf "const BUY = "; system("cat buy.json"); print ";"; system("cat page_materials.js"); next} 1' page_app.js
  echo '</script></body></html>'
} > index.html
mkdir -p sections
{ cat page_sections_head.html
  echo '<script>'
  sed 's/^if (typeof module.*$//' spec.js
  cat page_sections.js
  echo '</script></body></html>'
} > sections/index.html
node -e '
const d=require("./buy.json");const q=v=>{v=v==null?"":String(v);return /[",\n]/.test(v)?"\""+v.replace(/"/g,"\"\"")+"\"":v};
const h=["phase","cat","item","size","qty","unit","need","used","src","basis","status"];
const L=[h.join(",")];for(const p of ["A","B"])for(const r of d.rows[p])L.push([p,...h.slice(1).map(k=>r[k])].map(q).join(","));
require("fs").writeFileSync("buy.csv",L.join("\n"));'
echo "Built index.html, buy.json, buy.csv"
