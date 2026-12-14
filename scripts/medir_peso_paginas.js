// Mide el peso de cada pagina como en el informe: telefono de 390 px, todo lo que descarga al abrir.
// Uso (desde la raiz del repositorio, con Playwright disponible):
//   PW=<ruta a node_modules/playwright> node scripts/medir_peso_paginas.js [url]
// Por omision mide produccion. EXE permite usar el Chrome instalado:
//   EXE="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
// DET=/recoleccion lista, para esa ruta, lo que mas pesa.
const { chromium } = require(process.env.PW || "playwright");
const base = process.argv[2] || "https://www.grillosia.com";
const rutas = [["Portada","/"],["Arme su caja","/caja"],["Conozca sus grillos","/grillos"],["Busque sus grillos","/recoleccion"],["Consulta","/consulta"],["Asistente","/chat"]];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || undefined });
  for (const [nombre, ruta] of rutas) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    const por = {}; let n = 0; const det = [];
    p.on("requestfinished", async (r) => {
      try { const s = await r.sizes(); const t = s.responseBodySize + s.responseHeadersSize; const ty = r.resourceType();
        por[ty] = (por[ty] || 0) + t; n++; det.push([t, ty, r.url().replace(base,"").slice(0,90)]); } catch {}
    });
    await p.goto(base + ruta, { waitUntil: "networkidle" });
    await p.waitForTimeout(1500);
    const tot = Object.values(por).reduce((a, c) => a + c, 0);
    console.log(`${nombre.padEnd(20)} ${(tot/1024).toFixed(0).padStart(4)} KB  pet=${n}  ` + Object.entries(por).map(([k,v])=>`${k}:${(v/1024).toFixed(0)}`).join(" "));
    if ((process.env.DET || "").split(",").includes(ruta)) det.sort((a,b)=>b[0]-a[0]).slice(0,25).forEach(d=>console.log("   ",(d[0]/1024).toFixed(1).padStart(6),d[1].padEnd(10),d[2]));
    await ctx.close();
  }
  await b.close();
})();
