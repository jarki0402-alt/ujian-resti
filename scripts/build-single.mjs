// Menggabungkan proyek menjadi satu file HTML (untuk dibuka offline atau dibagikan).
// Jalankan: node scripts/build-single.mjs  ->  hasil di dist/latihan-mcq-blok-farmasi.html
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let html = read('index.html');
html = html.replace(/<link rel="stylesheet" href="assets\/styles\.css(\?[^"]*)?">/, () => `<style>\n${read('assets/styles.css')}</style>`);
html = html.replace(/<script src="(?!https?:)([^"]+)"><\/script>/g, (_, src) => {
  let code = read(src.split('?')[0]);
  code = code.replace(/"assets\/img\/([^"]+)"/g, (m, f) => {
    const ext = f.split('.').pop().replace('jpg', 'jpeg');
    const b64 = readFileSync(new URL('../assets/img/' + f, import.meta.url)).toString('base64');
    return `"data:image/${ext};base64,${b64}"`;
  });
  return `<script>\n${code}</script>`;
});
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/latihan-mcq-blok-farmasi.html', import.meta.url), html);
console.log('Selesai: dist/latihan-mcq-blok-farmasi.html');
