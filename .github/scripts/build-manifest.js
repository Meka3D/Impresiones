/**
 * build-manifest.js
 * Corre durante el deploy (GitHub Actions).
 * Lee productos.json, busca las imágenes en cada carpeta declarada,
 * y reescribe el JSON con el array "imagenes" completo.
 * El sitio estático lee ese JSON ya resuelto.
 */

const fs   = require('fs');
const path = require('path');

const EXTS_VALIDAS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const JSON_PATH    = path.join(__dirname, '../../productos.json');

const productos = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));

for (const p of productos) {
  if (!p.carpeta) {
    p.imagenes = [];
    continue;
  }

  const dir = path.join(__dirname, '../../', p.carpeta);

  if (!fs.existsSync(dir)) {
    console.warn(`⚠  Carpeta no encontrada para "${p.nombre}": ${p.carpeta}`);
    p.imagenes = [];
    continue;
  }

  p.imagenes = fs.readdirSync(dir)
    .filter(f => {
      const ext = path.extname(f).toLowerCase();
      return EXTS_VALIDAS.has(ext) && !f.startsWith('.');
    })
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map(f => `${p.carpeta}/${f}`);

  console.log(`✓  ${p.nombre}: ${p.imagenes.length} imagen(es)`);
}

fs.writeFileSync(JSON_PATH, JSON.stringify(productos, null, 2));
console.log('Manifest generado → productos.json');
