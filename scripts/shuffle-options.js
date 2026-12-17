// Mengacak urutan opsi secara deterministik agar kunci jawaban tersebar merata (A–E).
// Pakai: node scripts/shuffle-options.js [--balance] data/m2-*.js
// --balance menyebar kunci merata di A–E (dipakai untuk bank Blok 21).
const fs=require('fs'),path=require('path');
function rng(seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%100000)/100000}}
const pinned=/^(semua|tidak ada|a dan b|a, b|benar semua)/i;
const BAL=process.argv.includes('--balance');
for(const f of process.argv.slice(2).filter(a=>a!=='--balance')){
  const banks=[];global.addBank=(i,l)=>banks.push([i,l]);delete require.cache[path.resolve(f)];require(path.resolve(f));
  let out='';for(const [id,list] of banks){
  const tally=[0,0,0,0,0];
  for(const q of list){
    if(!q.o||!q.o.length||Array.isArray(q.a)||q.a==null||q.o.some(t=>pinned.test(t))){if(typeof q.a==='number')tally[q.a]++;continue}
    const r=rng(id+'#'+q.n),idx=q.o.map((_,i)=>i);
    for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
    if(BAL){ // --balance: letakkan kunci di posisi yang paling jarang dipakai sejauh ini (seri diputus acak)
      const n=idx.length,min=Math.min(...tally.slice(0,n)),cand=[...Array(n).keys()].filter(i=>tally[i]===min);
      const t=cand[Math.floor(r()*cand.length)],cur=idx.indexOf(q.a);[idx[cur],idx[t]]=[idx[t],idx[cur]];
    }
    q.o=idx.map(i=>q.o[i]);if(q.d)q.d=idx.map(i=>q.d[i]);q.a=idx.indexOf(q.a);tally[q.a]++;
  }
  out+="addBank("+JSON.stringify(id)+",[\n"+list.map(q=>JSON.stringify(q)).join(",\n")+"\n]);\n";
  console.log(id.padEnd(28),'A-E:',tally.join(' '));}
  fs.writeFileSync(f,out);
}
