// Memeriksa konsistensi seluruh bank soal: node scripts/validate.js
const fs=require('fs');const B={};global.ASSETS={};global.addBank=(id,l)=>B[id]=l;
require('../data/_assets.js');
for(const f of fs.readdirSync(__dirname+'/../data').filter(f=>f!=='_assets.js'))require('../data/'+f);
let bad=0,tot=0,sc=0;
for(const [id,l] of Object.entries(B)){const ns=new Set();for(const q of l){tot++;
 if(ns.has(q.n)){console.log('nomor ganda',id,q.n);bad++}ns.add(q.n);
 const o=q.o||[],a=q.a==null?[]:[].concat(q.a);
 if(a.some(i=>i<0||i>=o.length)){console.log('kunci di luar opsi',id,q.n);bad++}
 if(o.length&&(!q.d||q.d.length!==o.length)){console.log('bedah opsi tidak lengkap',id,q.n);bad++}
 if(q.img&&!ASSETS[q.img]){console.log('gambar hilang',id,q.n);bad++}
 if(!q.e||!q.q||!q.t){console.log('field kosong',id,q.n);bad++}
 if(!o.length&&!q.m){console.log('uraian tanpa jawaban model',id,q.n);bad++}
 if(o.length&&!q.x&&q.a!=null)sc++;
 if(new Set(o).size!==o.length){console.log('opsi kembar',id,q.n)}}
 console.log(id.padEnd(22),String(l.length).padStart(3))}
console.log('TOTAL',tot,'butir;',sc,'dinilai; masalah:',bad);process.exit(bad?1:0);
