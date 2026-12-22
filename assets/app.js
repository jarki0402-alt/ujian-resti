/* ================= PENYIMPANAN ================= */
/* Bila localStorage diblokir (misalnya di pratinjau tersandbox), data disimpan di memori
   selama halaman terbuka, sehingga riwayat dan sesi tetap berfungsi. */
const LS_OK=(()=>{try{const t='__ukai_t';localStorage.setItem(t,'1');localStorage.removeItem(t);return true}catch(e){return false}})();
const MEM={};
const LS={
  get(k,d){try{const v=LS_OK?localStorage.getItem(k):MEM[k];return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){const j=JSON.stringify(v);if(!LS_OK){MEM[k]=j;return true}try{localStorage.setItem(k,j);return true}catch(e){return false}},
  del(k){delete MEM[k];try{if(LS_OK)localStorage.removeItem(k)}catch(e){}}
};
const K={sess:'ukai.v1.session',wrong:'ukai.v1.wrong',hist:'ukai.v1.history',theme:'ukai.v1.theme',blok:'ukai.v1.blok'};
const TARGET=70; // target latihan pribadi, bukan ambang kelulusan resmi
const LETTERS='ABCDEFGHIJ';

/* ================= BANK SOAL ================= */
const BANKS={},Q={},ASSETS={};
function addBank(id,list){BANKS[id]=list.map(q=>{q.qid=id+'#'+q.n;q.bank=id;Q[q.qid]=q;return q})}
const isEssay=q=>!q.o||q.o.length===0;
const isScored=q=>!isEssay(q)&&q.a!==null&&q.a!==undefined&&!q.x;
const correctSet=q=>q.a===null||q.a===undefined?[]:(Array.isArray(q.a)?q.a:[q.a]);

/* ================= BLOK ================= */
/* Paket Blok 21 memakai awalan id "b21-", Blok 2 awalan "b2-"; paket tanpa awalan adalah Blok 20. */
const BLOKS=[2,20,21];
const blokOfBank=id=>/^b21-/.test(id)?21:/^b2-/.test(id)?2:20;
const blokOfQid=qid=>blokOfBank(String(qid).split('#')[0]);
let BLOK=(b=>BLOKS.includes(b)?b:2)(LS.get(K.blok,2));
const blokQs=b=>Object.entries(BANKS).filter(([id])=>blokOfBank(id)===b).flatMap(([,l])=>l);

/* ================= MENU ================= */
const MENU=[
 {id:'jarkom',blok:20,title:'Jarkom',sub:'Soal tahun lalu',ic:'J',icBg:'var(--navy)',icFg:'var(--on-navy)',typed:false,
  desc:'Soal recall asli angkatan sebelumnya, dengan kunci dan pembahasan.',
  items:[
   {id:'jk-cimol1',title:'CIMOL 1 Blok 20 Akt 2022'},
   {id:'jk-cimol2',title:'CIMOL 2 Blok 20 Akt 2022'},
   {id:'jk-mcq1-2021',title:'MCQ 1 Blok 20 Tahun 2021'},
   {id:'jk-mcq2-2021',title:'MCQ 2 Blok 20 Tahun 2021'},
   {id:'jk-mcq1-2020',title:'Soal MCQ 1 Blok 20 2020'},
   {id:'jk-mcq2-2020',title:'Soal MCQ 2 Blok 20 2020'},
   {id:'jk-mcq1-2019',title:'MCQ 1 2019'},
   {id:'jk-mcq2-2019',title:'MCQ 2 2019 Blok 20'}]},
 {id:'mcq1',blok:20,title:'Materi MCQ 1',sub:'Pendalaman PPT',ic:'M1',icBg:'var(--blue-soft)',icFg:'var(--blue-text)',typed:true,
  desc:'Teori dari isi PPT dan studi kasus gaya CBT.',
  items:[
   {id:'m1-konas',title:'Konas dan Kotranas 2026'},
   {id:'m1-obatpublik',title:'Obat Publik 2026'},
   {id:'m1-mutu',title:'Penjaminan Mutu Apotek 2026'},
   {id:'m1-distribusi',title:'Regulasi Distribusi Obat Blok 20'},
   {id:'m1-puskesmas',title:'Standar Pelayanan Kefarmasian Puskesmas 2026'}]},
 {id:'mcq2',blok:20,title:'Materi MCQ 2',sub:'Pendalaman PPT',ic:'M2',icBg:'var(--amber-soft)',icFg:'var(--amber-text)',typed:true,
  desc:'Manajemen, perizinan, pelayanan, harga, pajak, AI, dan etika.',
  items:[
   {id:'m2-pajak',title:'Pajak di Apotek 2026'},
   {id:'m2-resep',title:'Pelayanan Resep, OWA, OB, OBT 2026'},
   {id:'m2-swamedikasi',title:'Pelayanan Swamedikasi di Apotek'},
   {id:'m2-perizinan',title:'Pendahuluan dan Perizinan Apotek 2026'},
   {id:'m2-harga',title:'Penetapan Harga Obat di Apotek'},
   {id:'m2-pengendalian',title:'Pengendalian Apotek 2026'},
   {id:'m2-ai',title:'Penggunaan AI Layanan Kefarmasian'},
   {id:'m2-sumpah',title:'Sumpah Apoteker Perspektif Islam'},
   {id:'m2-uu',title:'Update Per-UU Kefarmasian 2026'},
   {id:'m2-pio',title:'PIO, Konseling, dan Home Pharmacy Care'},
   {id:'m2-perilaku',title:'Perilaku Kesehatan dan Peran Apoteker'}]},
 {id:'pmk',blok:20,title:'Regulasi dan PMK',sub:'Peraturan Menteri Kesehatan',ic:'℞',icBg:'var(--orange-soft)',icFg:'var(--orange-text)',typed:true,
  desc:'Nomor peraturan, tahun, dan pasal yang dirujuk materi.',
  items:[{id:'pmk-kefarmasian',title:'Regulasi Kefarmasian (UU, PP, PMK, Per BPOM)'}]},
 /* ---------- BLOK 2 ---------- */
 {id:'b2-jarkom',blok:2,title:'Jarkom',sub:'Soal tahun lalu',ic:'J',icBg:'var(--navy)',icFg:'var(--on-navy)',typed:false,
  desc:'Soal recall angkatan sebelumnya, dengan kunci dan pembahasan. Soal bersorotan pink diberi label Prediksi keluar.',
  items:[
   {id:'b2-jk-prediksi',title:'Prediksi keluar (sorotan pink)',pool:'prediksi'},
   {id:'b2-jk-mcq1-tandai',title:'MCQ 1 Blok 2 (ditandai)'},
   {id:'b2-jk-mcq2-tandai',title:'MCQ 2 Blok 2 (ditandai)'},
   {id:'b2-jk-lolos',title:'Blok 2 Lolos'},
   {id:'b2-jk-cbt',title:'Blok 2 MCQ CBT Free'},
   {id:'b2-jk-mochie22',title:'Mochie 2.2'},
   {id:'b2-jk-pct1',title:'Paracetamol 1 Blok II'},
   {id:'b2-jk-pct2',title:'Paracetamol 2 Blok II'},
   {id:'b2-jk-pct2023',title:'Paracetamol: tambahan MCQ 2023'},
   {id:'b2-jk-basreng1',title:'Basreng MCQ 1 2023'},
   {id:'b2-jk-basreng2',title:'Basreng MCQ 2 2023'},
   {id:'b2-jk-cimol1-2022',title:'CIMOL 1 Blok 2 2022'}]},
 {id:'b2-kimorg',blok:2,title:'Kimia Organik II',sub:'Pendalaman PPT',ic:'KO',icBg:'var(--amber-soft)',icFg:'var(--amber-text)',typed:true,
  desc:'Reaksi radikal, asam karboksilat dan turunannya, aldehida-keton, substitusi alfa karbonil.',
  items:[
   {id:'b2-ko-radikal',title:'Reaksi Radikal'},
   {id:'b2-ko-karboksilat',title:'Asam Karboksilat dan Nitril'},
   {id:'b2-ko-turunan',title:'Turunan Asam Karboksilat dan Kegunaannya'},
   {id:'b2-ko-aldehid',title:'Aldehida dan Keton: Adisi Nukleofilik'},
   {id:'b2-ko-alfa',title:'Reaksi Substitusi Alfa Karbonil'}]},
 {id:'b2-kimed',blok:2,title:'Kimia Medisinal',sub:'Pendalaman PPT',ic:'KM',icBg:'var(--blue-soft)',icFg:'var(--blue-text)',typed:true,
  desc:'Penemuan obat, reseptor, hubungan struktur-aktivitas, dan metabolisme xenobiotik.',
  items:[
   {id:'b2-km-pendahuluan',title:'Pendahuluan Kimia Medisinal'},
   {id:'b2-km-penemuan',title:'Kimia Medisinal: Penemuan dan Pengembangan Obat'},
   {id:'b2-km-reseptor',title:'Teori dan Topologi Reseptor'},
   {id:'b2-km-akses',title:'Akses Obat pada Reaksi Umum (SAR)'},
   {id:'b2-km-xenobiotik',title:'Reaksi Xenobiotik'},
   {id:'b2-km-fase1',title:'Metabolisme Obat Fase 1'},
   {id:'b2-km-konjugasi',title:'Reaksi Konjugasi (Fase 2)'}]},
 {id:'b2-biokim',blok:2,title:'Biokimia',sub:'Pendalaman PPT',ic:'BK',icBg:'var(--orange-soft)',icFg:'var(--orange-text)',typed:true,
  desc:'Biomolekul, enzim, bioenergetika, dan jalur metabolisme utama.',
  items:[
   {id:'b2-bk-konsep',title:'Ilmu Biokimia: Konsep Dasar dan Desain Metabolisme'},
   {id:'b2-bk-protein',title:'Asam Amino dan Protein'},
   {id:'b2-bk-enzim',title:'Enzim'},
   {id:'b2-bk-bioenergi',title:'Bioenergetika dan Aliran Energi'},
   {id:'b2-bk-karbo',title:'Metabolisme Karbohidrat'},
   {id:'b2-bk-krebs',title:'Siklus Asam Sitrat'},
   {id:'b2-bk-kimialipid',title:'Kimia Lipid'},
   {id:'b2-bk-metlipid',title:'Metabolisme Lipid'},
   {id:'b2-bk-asamamino',title:'Metabolisme Asam Amino'},
   {id:'b2-bk-porfirin',title:'Porfirin dan Pigmen Empedu'},
   {id:'b2-bk-nukleotida',title:'Biosintesis Nukleotida'},
   {id:'b2-bk-sintesisprotein',title:'Sintesis Protein'},
   {id:'b2-bk-hubungan',title:'Hubungan Antar Jalur Metabolisme'}]},
 {id:'b2-halal',blok:2,title:'Bahan Baku Halal',sub:'Pendalaman PPT',ic:'H',icBg:'var(--navy-soft)',icFg:'var(--navy)',typed:true,
  desc:'Konsep halal-haram, titik kritis bahan baku, dan regulasi jaminan produk halal.',
  items:[
   {id:'b2-hl-bahanbaku',title:'Bahan Baku Halal'}]},
 /* ---------- BLOK 21 ---------- */
 {id:'b21-jarkom',blok:21,title:'Jarkom',sub:'Soal tahun lalu',ic:'J',icBg:'var(--navy)',icFg:'var(--on-navy)',typed:false,
  desc:'Soal recall asli angkatan sebelumnya, dengan kunci dan pembahasan.',
  items:[
   {id:'b21-jk-cimol1',title:'CIMOL 1 Blok 21 Akt 2022'},
   {id:'b21-jk-cimol2',title:'CIMOL 2 Blok 21 Akt 2022'},
   {id:'b21-jk-mcq1-2021',title:'MCQ 1 Blok 21 Tahun 2021'},
   {id:'b21-jk-mcq2-2021',title:'MCQ 2 Blok 21 Tahun 2021'},
   {id:'b21-jk-mcq1-2020',title:'MCQ 1 Blok 21 Tahun 2020'},
   {id:'b21-jk-mcq2-2020',title:'MCQ 2 Blok 21 Tahun 2020'},
   {id:'b21-jk-mcq1-2019',title:'MCQ 1 Blok 21 Tahun 2019'},
   {id:'b21-jk-mcq2-2019',title:'MCQ 2 Blok 21 Tahun 2019'},
   {id:'b21-jk-mcq1-2018',title:'MCQ 1 Blok 21 Tahun 2018'},
   {id:'b21-jk-mcq2-2018',title:'MCQ 2 Blok 21 Tahun 2018'},
   {id:'b21-jk-mcq1-2017',title:'MCQ 1 Blok 21 Tahun 2017'}]},
 {id:'b21-mcq1',blok:21,title:'Materi MCQ 1',sub:'Pendalaman PPT',ic:'M1',icBg:'var(--blue-soft)',icFg:'var(--blue-text)',typed:true,
  desc:'Manajemen farmasi rumah sakit: siklus pengelolaan obat sampai SDM dan SIM RS.',
  items:[
   {id:'b21-m1-ifrs',title:'Pendahuluan, Klasifikasi RS, IFRS, dan Sistem Satu Pintu'},
   {id:'b21-m1-dmc',title:'Pendahuluan Drug Management Cycle'},
   {id:'b21-m1-perencanaan',title:'Perencanaan Obat'},
   {id:'b21-m1-produksi',title:'Produksi Farmasi di RS'},
   {id:'b21-m1-inventory',title:'Pengendalian Persediaan (Inventory Control)'},
   {id:'b21-m1-regulasi',title:'Undang-undang dan Regulasi RS'},
   {id:'b21-m1-pengadaan',title:'Pengadaan Obat di RS'},
   {id:'b21-m1-penyimpanan',title:'Penyimpanan Obat di RS'},
   {id:'b21-m1-standar',title:'Standar Pelayanan Kefarmasian di RS'},
   {id:'b21-m1-distribusi',title:'Sistem Distribusi Obat, Alkes, dan BMHP di RS'},
   {id:'b21-m1-sdm',title:'Manajemen SDM dan SIM RS'}]},
 {id:'b21-mcq2',blok:21,title:'Materi MCQ 2',sub:'Pendalaman PPT',ic:'M2',icBg:'var(--amber-soft)',icFg:'var(--amber-text)',typed:true,
  desc:'Penggunaan obat, mutu, keselamatan pasien, ICU, JKN, keuangan, etika, dan halal.',
  items:[
   {id:'b21-m2-due',title:'Penggunaan Obat, DUE, dan PIO di RS'},
   {id:'b21-m2-mutu',title:'Manajemen Mutu di RS'},
   {id:'b21-m2-akreditasi',title:'Akreditasi Rumah Sakit'},
   {id:'b21-m2-ps',title:'Peran Apoteker dalam Patient Safety'},
   {id:'b21-m2-sampel',title:'Pengelolaan Obat Sampel'},
   {id:'b21-m2-icu',title:'Peran Apoteker di ICU'},
   {id:'b21-m2-jkn',title:'Pendahuluan Asuransi Kesehatan (JKN)'},
   {id:'b21-m2-farmakoekonomi',title:'Farmakoekonomi dalam Kebijakan Asuransi'},
   {id:'b21-m2-keuangan',title:'Manajemen Keuangan RS'},
   {id:'b21-m2-etika',title:'Etika dan Hukum Kesehatan'},
   {id:'b21-m2-halal',title:'IRK: Konsep Halal dalam Seleksi Obat di RS'}]}
];
const countBank=id=>(BANKS[id]||[]).length;
/* Item ber-"pool" adalah kumpulan soal bertanda (misalnya prediksi keluar) dari paket lain di blok yang sama. */
const poolQs=(cat,item)=>blokQs(cat.blok).filter(q=>q.pk);
const countItem=(cat,item)=>item.pool?poolQs(cat,item).length:cat.typed?countBank(item.id+':teori')+countBank(item.id+':kasus'):countBank(item.id);
const countCat=cat=>cat.items.reduce((s,it)=>s+(it.pool?0:countItem(cat,it)),0);

/* ================= UTIL ================= */
const app=()=>document.getElementById('app');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LOCK_RE=/(semua|^[a-e]\s*dan\s|di atas|tidak ada yang benar)/i;
let SESSION=null,tick=null,VIEW={name:'home',open:{}};
function stopTick(){if(tick){clearInterval(tick);tick=null}}
function save(){if(SESSION)LS.set(K.sess,SESSION)}
function fmtTime(ms){ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')}
function go(name,args){stopTick();VIEW=Object.assign({name},args||{});render();window.scrollTo(0,0)}

/* ================= DIALOG KONFIRMASI ================= */
/* Pengganti confirm() bawaan browser, yang diblokir di sebagian pratinjau dan browser dalam aplikasi. */
let DLG=null;
function ask(msg,okLabel,onOk,danger,noLabel,title){
  let d=document.getElementById('dlg');
  if(!d){d=document.createElement('div');d.id='dlg';document.body.appendChild(d)}
  DLG={onOk,back:document.activeElement};
  d.className='dlg-back';d.hidden=false;
  d.style.cssText='position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:rgba(10,18,40,.5)';
  d.innerHTML=`<div class="card dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" style="width:100%;max-width:440px;padding:24px 24px 20px;box-shadow:0 20px 60px rgba(0,0,0,.25)">
    ${title?`<div style="font-weight:800;font-size:19px;margin-bottom:8px;display:flex;gap:10px;align-items:center"><span aria-hidden="true" style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--orange-soft);color:var(--orange-text);font-weight:900">!</span>${title}</div>`:''}
    <p id="dlg-t" style="font-weight:600;font-size:16px;line-height:1.55">${msg}</p>
    <div class="dlg-act" style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px;flex-wrap:wrap">
      <button class="btn" data-act="dlg-no">${noLabel||'Batal'}</button>
      <button class="btn ${danger?'btn-danger':'btn-navy'}" data-act="dlg-ok">${okLabel}</button></div></div>`;
  d.querySelector('[data-act="dlg-ok"]').focus();
}
function closeDlg(){const d=document.getElementById('dlg');if(d){d.hidden=true;d.style.display='none';d.innerHTML=''}
  const b=DLG&&DLG.back;DLG=null;if(b&&document.contains(b))b.focus()}
const isDark=()=>{const t=document.documentElement.getAttribute('data-theme');return t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches};
function themeToggle(){const n=isDark()?'light':'dark';document.documentElement.setAttribute('data-theme',n);LS.set(K.theme,n);render()}
const I={
  back:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5 7 10l5 5"/></svg>',
  next:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>',
  chev:'<svg class="chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>',
  grid:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="5.5" height="5.5" rx="1.8"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.8"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.8"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.8"/></svg>',
  check:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 6.5"/></svg>',
  x:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8"/></svg>',
  info:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M10 9v5M10 6h.01"/></svg>',
  moon:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5Z"/></svg>',
  sun:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.5"/><path d="M10 2v2m0 12v2M2 10h2m12 0h2M4.3 4.3l1.4 1.4m8.6 8.6 1.4 1.4M4.3 15.7l1.4-1.4m8.6-8.6 1.4-1.4"/></svg>'
};
const keyLabel=q=>{
  if(isEssay(q))return 'Soal tanpa opsi di sumber. Jawaban model disusun pembahas.';
  if(q.a===null||q.a===undefined)return 'Kunci tidak dapat ditentukan karena soal sumber tidak lengkap, sehingga soal ini tidak dinilai.';
  const src=q.k==='s'?'Kunci mengikuti tanda jawaban di soal sumber.':'Kunci disusun pembahas berdasarkan materi dan regulasi.';
  const conf={t:'Keyakinan kunci tinggi.',s:'Keyakinan kunci sedang.',r:'Keyakinan kunci rendah, konfirmasikan ke dosen pengampu.'}[q.c||'t'];
  return src+' '+conf;
};
function ring(frac,size,stroke,label){
  const r=(size-stroke)/2,c=2*Math.PI*r,d=Math.max(0,Math.min(1,frac))*c;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--soft-2)" stroke-width="${stroke}"/>
    ${d>0?`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--navy)" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 ${size/2} ${size/2})"/>`:''}</svg>`;
}
function donut(parts,size,stroke,label){
  const r=(size-stroke)/2,c=2*Math.PI*r,total=parts.reduce((s,p)=>s+p.v,0)||1;let off=0;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}">
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--soft-2)" stroke-width="${stroke}"/>
    ${parts.filter(p=>p.v>0).map(p=>{const len=p.v/total*c,s=`<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${p.col}" stroke-width="${stroke}" stroke-dasharray="${Math.max(0,len-3)} ${c}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size/2} ${size/2})"/>`;off+=len;return s}).join('')}</svg>`;
}

/* ================= RENDER ================= */
function render(){document.body.dataset.view=VIEW.name||'home';({home:renderHome,type:renderType,setup:renderSetup,quiz:renderQuiz,result:renderResult,history:renderHistory,histsum:renderHistSummary}[VIEW.name]||renderHome)()}
function topbar(extra){
  return `<header class="top no-print">
    <button class="logo" data-act="home" aria-label="Ke menu utama"><span class="mark" aria-hidden="true">℞</span><span class="hide-sm">Latihan Mandiri Farmasi</span></button>
    <span class="grow"></span>${extra||''}
    <button class="sq" data-act="theme" aria-label="Ganti ke mode ${isDark()?'terang':'gelap'}">${isDark()?I.sun:I.moon}</button>
  </header>`;
}

/* ---------- HOME ---------- */
function renderHome(){
  const all=blokQs(BLOK),total=all.length;
  const scoredAll=all.filter(isScored).length;
  const wrong=LS.get(K.wrong,[]).filter(id=>Q[id]&&blokOfQid(id)===BLOK);
  const hist=LS.get(K.hist,[]);
  const s=LS.get(K.sess,null);
  const resume=s&&!s.done&&s.items&&s.items.every(it=>Q[it.qid]);
  const open=VIEW.open||(VIEW.open={});
  app().innerHTML=topbar(`<button class="pill hide-sm" data-act="history">Riwayat skor</button>`)+`
  <div class="narrow">
  <section class="hero" style="padding:18px 4px 6px">
    <div class="blok-tabs" role="tablist" aria-label="Pilih blok">${BLOKS.map(b=>`<button role="tab" data-act="blok" data-v="${b}" aria-selected="${b===BLOK}">Blok ${b}</button>`).join('')}</div>
    <h1>Persiapan MCQ Blok ${BLOK}</h1>
    <p>${total?`${total} soal siap dikerjakan. Setiap soal dibedah sampai ke pengecohnya.`:'Bank soal blok ini sedang disusun.'}</p>
  </section>
  ${resume?`<div class="card" style="margin-top:20px;padding:18px 20px;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between">
     <div style="display:flex;gap:14px;align-items:center">${ring(Object.keys(s.ans).length/s.items.length,56,9,'Progres sesi')}
       <div><div style="font-weight:800;font-size:17px">Lanjutkan sesi</div><div class="muted" style="font-size:14px;font-weight:600">${s.title}, soal ${s.idx+1} dari ${s.items.length}</div></div></div>
     <div style="display:flex;gap:8px"><button class="btn btn-sm" data-act="discard">Buang</button><button class="btn btn-navy btn-sm" data-act="resume">Lanjutkan</button></div>
   </div>`:''}
  <div class="home-cats">
   ${MENU.filter(c=>c.blok===BLOK).map(c=>{const n=countCat(c),ex=!!open[c.id];return `<section class="card cat" data-cat="${c.id}">
     <button class="cat-row" data-act="toggle-cat" data-id="${c.id}" aria-expanded="${ex}">
       <span class="cat-ic" style="background:${c.icBg};color:${c.icFg}" aria-hidden="true">${c.ic}</span>
       <span><span class="cat-t">${c.title}</span><span class="cat-d" style="display:block">${c.sub}, ${c.items.length} paket</span></span>
       ${I.chev}
       <span class="cat-n${n?'':' none'}">${n?n+'<small>soal</small>':'<small>Segera hadir</small>'}</span>
     </button>
     ${ex?`<div class="files">${c.items.map(it=>{const k=countItem(c,it);return `<button class="file" data-act="item" data-cat="${c.id}" data-id="${it.id}" ${k?'':'disabled'}>
        <span>${it.title}</span><span class="pill ${k?'navy':'soft'}" style="padding:4px 12px;font-size:13px">${k?k+' soal':'Menyusul'}</span></button>`}).join('')}</div>`:''}
   </section>`}).join('')}
  </div>
  <h2 style="font-weight:800;font-size:20px;margin:30px 4px 12px">Latihan lain</h2>
  <div class="extras">
    <button class="extra" data-act="tryout" ${scoredAll?'':'disabled'}><b>Tryout campuran</b><span>Soal acak dari semua paket Blok ${BLOK}. ${scoredAll} soal dinilai.</span></button>
    <button class="extra" data-act="wrongbank" ${wrong.length?'':'disabled'}><b>Ulangi yang salah</b><span>${wrong.length?wrong.length+' soal menunggu. Keluar dari daftar setelah dijawab benar.':'Soal yang salah akan terkumpul di sini.'}</span></button>
    <button class="extra" data-act="history"><b>Riwayat skor</b><span>${hist.length?hist.length+' sesi tercatat.':'Belum ada sesi selesai.'}</span></button>
  </div>
  <p class="muted" style="font-size:13px;font-weight:600;margin:26px 4px 0;line-height:2">Pintasan: <span class="kbd">A</span>–<span class="kbd">E</span> pilih, <span class="kbd">Enter</span> cek, <span class="kbd">→</span> berikutnya, <span class="kbd">←</span> sebelumnya, <span class="kbd">R</span> ragu-ragu. Progres tersimpan otomatis di browser ini.</p>
  </div>`;
}

/* ---------- PILIH TIPE ---------- */
function renderType(){
  const c=MENU.find(x=>x.id===VIEW.cat),it=c.items.find(x=>x.id===VIEW.item);
  const nt=countBank(it.id+':teori'),nk=countBank(it.id+':kasus');
  app().innerHTML=topbar(`<button class="pill" data-act="home">${I.back.replace('<svg','<svg width="16" height="16"')}Menu</button>`)+`
  <div class="narrow">
  <span class="pill soft">Blok ${c.blok}, ${c.title}</span>
  <h1 style="font-weight:800;font-size:clamp(1.6rem,4vw,2.2rem);line-height:1.15;margin:12px 4px 6px">${it.title}</h1>
  <p class="muted" style="font-weight:600;margin:0 4px 20px">Pilih jenis soal.</p>
  <div style="display:grid;gap:10px">
    <button class="pick" data-act="pick-type" data-type="teori" ${nt?'':'disabled'}><span class="cat-ic" style="width:44px;height:44px;border-radius:14px;background:var(--blue-soft);color:var(--blue-text)">T</span>
      <span><b>Soal teori</b> <span class="pill ${nt?'navy':'soft'}" style="padding:2px 10px;font-size:12px;margin-left:6px">${nt?nt+' soal':'Menyusul'}</span><small>Pilihan ganda dari poin-poin materi di PPT.</small></span></button>
    <button class="pick" data-act="pick-type" data-type="kasus" ${nk?'':'disabled'}><span class="cat-ic" style="width:44px;height:44px;border-radius:14px;background:var(--amber-soft);color:var(--amber-text)">K</span>
      <span><b>Studi kasus</b> <span class="pill ${nk?'navy':'soft'}" style="padding:2px 10px;font-size:12px;margin-left:6px">${nk?nk+' soal':'Menyusul'}</span><small>Vignette gaya CBT, topiknya dikunci pada isi PPT ini.</small></span></button>
  </div></div>`;
}

/* ---------- PERSIAPAN ---------- */
function renderSetup(){
  const pool=VIEW.pool,scoredN=pool.filter(id=>isScored(Q[id])).length,isMix=VIEW.kind==='tryout';
  const st=VIEW.st||(VIEW.st={mode:'belajar',shufQ:isMix,shufO:false,incl:true,limit:isMix?Math.min(50,scoredN):0});
  const nIncl=st.incl?pool.length:scoredN,sizes=[10,25,50,100].filter(n=>n<nIncl);
  app().innerHTML=topbar(`<button class="pill" data-act="back-setup">${I.back.replace('<svg','<svg width="16" height="16"')}Kembali</button>`)+`
  <div class="narrow">
  <h1 style="font-weight:800;font-size:clamp(1.6rem,4vw,2.2rem);line-height:1.15;margin:8px 4px 6px">${VIEW.title}</h1>
  <p class="muted" style="font-weight:600;margin:0 4px 20px">${pool.length} soal${pool.length>scoredN?`, ${scoredN} di antaranya dinilai`:''}.</p>
  <div style="display:grid;gap:10px" class="sm:grid-cols-2">
    <button class="pick" aria-pressed="${st.mode==='belajar'}" data-act="set" data-k="mode" data-v="belajar"><span class="radio" aria-hidden="true"></span><span><b>Mode belajar</b><small>Cek jawaban per soal, pembahasan langsung muncul.</small></span></button>
    <button class="pick" aria-pressed="${st.mode==='ujian'}" data-act="set" data-k="mode" data-v="ujian"><span class="radio" aria-hidden="true"></span><span><b>Mode ujian</b><small>Timer 1 menit per soal. Jawaban dibuka setelah selesai.</small></span></button>
  </div>
  <div class="card" style="margin-top:14px;padding:8px 20px">
    <label class="switch"><input type="checkbox" data-act="tog" data-k="shufQ" ${st.shufQ?'checked':''}><span><b>Acak urutan soal</b><small>Supaya tidak hafal posisi nomor.</small></span></label>
    <label class="switch"><input type="checkbox" data-act="tog" data-k="shufO" ${st.shufO?'checked':''}><span><b>Acak urutan opsi</b><small>Opsi seperti “a dan b benar” tetap di tempatnya.</small></span></label>
    ${pool.length>scoredN?`<label class="switch"><input type="checkbox" data-act="tog" data-k="incl" ${st.incl?'checked':''}><span><b>Sertakan soal yang tidak dinilai</b><small>Soal recall yang opsinya hilang tetap tampil dengan pembahasannya.</small></span></label>`:''}
    <div class="switch" style="grid-template-columns:1fr auto;align-items:center;cursor:default"><span><b>Jumlah soal</b></span>
      <select class="field" data-act="limit" aria-label="Jumlah soal">
        <option value="0" ${!st.limit?'selected':''}>Semua (${nIncl})</option>
        ${sizes.map(n=>`<option value="${n}" ${st.limit===n?'selected':''}>${n} soal</option>`).join('')}
      </select></div>
  </div>
  <button class="btn btn-navy" style="width:100%;margin-top:18px;min-height:56px;font-size:16px" data-act="start">Mulai mengerjakan</button>
  </div>`;
}
function startSession(){
  const st=VIEW.st;let ids=VIEW.pool.slice();
  if(!st.incl)ids=ids.filter(id=>isScored(Q[id]));
  if(st.shufQ)ids=shuffle(ids);
  if(st.limit&&st.limit<ids.length)ids=ids.slice(0,st.limit);
  const items=ids.map(id=>{const q=Q[id],base=(q.o||[]).map((_,i)=>i),lock=(q.o||[]).some(t=>LOCK_RE.test(t));return {qid:id,perm:st.shufO&&!lock?shuffle(base):base}});
  const scored=items.filter(it=>isScored(Q[it.qid])).length;
  SESSION={id:Date.now(),title:VIEW.title,kind:VIEW.kind,mode:st.mode,items,idx:0,ans:{},chk:{},flag:{},open:{},
    start:Date.now(),deadline:st.mode==='ujian'?Date.now()+Math.max(1,scored)*60000:null,done:false,showNav:false};
  save();go('quiz');
}

/* ---------- KUIS ---------- */
function optsHTML(q,it,st){
  const cs=correctSet(q);
  return `<div class="opts">`+it.perm.map((oi,pi)=>{
    let cls='opt',tag='';
    if(st.reveal){
      if(cs.includes(oi)){cls+=' ok';tag=st.chosen===oi?'Jawaban Anda':'Kunci'}
      else if(st.chosen===oi){cls+=' no';tag='Pilihan Anda'}
      else cls+=' dim';
    }else if(st.chosen===oi)cls+=' sel';
    return `<button class="${cls}" data-act="choose" data-oi="${oi}" ${st.locked?'disabled':''} aria-pressed="${st.chosen===oi}">
      <span class="lt">${LETTERS[pi]}</span><span class="tx">${q.o[oi]}</span>${tag?`<span class="tag">${tag}</span>`:''}</button>`}).join('')+`</div>`;
}
function explainHTML(q,it,chosen){
  const cs=correctSet(q),mine=chosen;
  let v;
  if(isEssay(q))v=`<div class="verdict na"><span class="ic">${I.info}</span><div><b>Jawaban model</b><span>${q.m||''}</span></div></div>`;
  else if(!cs.length)v=`<div class="verdict na"><span class="ic">${I.info}</span><div><b>Soal tidak dinilai</b><span>Kunci tidak dapat ditentukan dari soal sumber.</span></div></div>`;
  else{
    const keyTxt=cs.map(i=>LETTERS[it.perm.indexOf(i)]+'. '+q.o[i]).join(' / ');
    if(mine===undefined)v=`<div class="verdict na"><span class="ic">${I.info}</span><div><b>Tidak dijawab</b><span>Kuncinya ${keyTxt}</span></div></div>`;
    else if(cs.includes(mine))v=`<div class="verdict ok"><span class="ic">${I.check}</span><div><b>Tepat</b><span>Kuncinya ${keyTxt}</span></div></div>`;
    else v=`<div class="verdict no"><span class="ic">${I.x}</span><div><b>Belum tepat</b><span>Kuncinya ${keyTxt}</span></div></div>`;
  }
  let h=`<section class="exp">${v}<h4>${isEssay(q)||!cs.length?'Penjelasan':'Kenapa jawaban ini tepat'}</h4><div class="prose">${q.e||''}</div>`;
  if(q.d&&!isEssay(q))h+='<h4>Bedah tiap opsi</h4><dl class="ana">'+it.perm.map((oi,pi)=>`<div class="${cs.includes(oi)?'ok':''} ${mine===oi?'mine':''}"><span class="d">${LETTERS[pi]}</span><dt>${q.o[oi]}</dt><dd>${q.d[oi]||''}</dd></div>`).join('')+'</dl>';
  if(q.u)h+=`<div class="upd"><h4>Update regulasi</h4><p>${q.u}</p></div>`;
  return h+`<p class="meta">${keyLabel(q)}</p></section>`;
}
function figureHTML(q){if(!q.img||!ASSETS[q.img])return '';const a=ASSETS[q.img];return `<figure class="figure"><img src="${a.src}" alt="${a.alt}"><figcaption>${a.cap}</figcaption></figure>`}
function nbClass(i){
  const s=SESSION,it=s.items[i],q=Q[it.qid],a=s.ans[it.qid],c=['nb'];
  if(s.flag[it.qid])c.push('flag');
  else if(s.mode==='belajar'&&s.chk[it.qid]&&isScored(q))c.push(correctSet(q).includes(a)?'ok':'no');
  else if(a!==undefined||s.open[it.qid])c.push('ans');
  else if(!isScored(q))c.push('tn');
  if(i===s.idx)c.push('cur');
  return c.join(' ');
}
function navHTML(){
  const s=SESSION,learn=s.mode==='belajar';
  return `<section class="card navcard"><h3>Navigasi soal</h3>
    <div class="navgrid">${s.items.map((_,i)=>`<button class="${nbClass(i)}" data-act="jump" data-i="${i}" aria-label="Soal ${i+1}">${i+1}</button>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--navy)"></i>Terisi</span>${learn?'<span><i style="background:var(--blue)"></i>Benar</span><span><i style="background:var(--orange)"></i>Salah</span>':''}<span><i style="background:var(--amber)"></i>Ragu-ragu</span><span><i style="background:var(--soft);box-shadow:inset 0 0 0 2px var(--line-2)"></i>Kosong</span></div>
  </section>`;
}
function renderQuiz(){
  const s=SESSION;if(!s){go('home');return}
  const it=s.items[s.idx],q=Q[it.qid],chosen=s.ans[it.qid],checked=!!s.chk[it.qid],learn=s.mode==='belajar',reveal=learn&&checked,last=s.idx===s.items.length-1;
  const filled=s.items.filter(x=>s.ans[x.qid]!==undefined||s.open[x.qid]).length,ragu=Object.values(s.flag).filter(Boolean).length;
  const chips=[`<span class="pill navy" style="padding:6px 16px">Soal ${s.idx+1}</span>`];
  if(q.t)chips.push(`<span class="pill soft" style="padding:6px 14px">${q.t}</span>`);
  if(q.pk)chips.push(`<span class="pill pk" style="padding:6px 14px">Prediksi keluar</span>`);
  if(!isScored(q))chips.push(`<span class="pill soft" style="padding:6px 14px;box-shadow:inset 0 0 0 2px var(--line-2)">Tidak dinilai</span>`);
  else if(q.c==='r'&&reveal)chips.push(`<span class="pill amber" style="padding:6px 14px">Kunci keyakinan rendah</span>`);
  app().innerHTML=`<header class="top no-print">
      <button class="sq" data-act="tomenu" aria-label="Kembali ke menu utama">${I.back}</button>
      <button class="pill only-mobile" style="height:44px;border-radius:14px" data-act="navtoggle" aria-expanded="${!!s.showNav}" aria-label="Buka navigasi soal">${I.grid.replace('<svg','<svg width="16" height="16"')}${s.idx+1} <span class="muted">/ ${s.items.length}</span></button>
      <span class="pill hide-sm" style="height:44px">${s.title}&ensp;<span class="muted" style="font-weight:600">Mode ${learn?'belajar':'ujian'}</span></span>
      <span class="grow"></span>
      ${s.deadline?`<span class="timer" id="timer" aria-label="Sisa waktu">${I.clock}<span id="timer-t">${fmtTime(s.deadline-Date.now())}</span></span>`:''}
      <button class="btn btn-line btn-sm" style="min-height:44px;padding:0 16px" data-act="finish"><span class="hide-sm">${learn?'Selesai latihan':'Selesai ujian'}</span><span class="only-sm">Selesai</span></button>
      <button class="sq hide-sm" data-act="theme" aria-label="Ganti ke mode ${isDark()?'terang':'gelap'}">${isDark()?I.sun:I.moon}</button>
    </header>
    <div class="progress-mobile" aria-hidden="true"><i style="width:${Math.round(filled/s.items.length*100)}%"></i></div>
    ${s.showNav?`<div class="navsheet only-mobile" style="display:block">${navHTML()}<button class="btn btn-line" style="width:100%;margin-top:12px" data-act="finish">${learn?'Selesai latihan':'Selesai ujian'}</button></div>`:''}
    <div class="quiz">
     <div>
      <article class="card qcard">
        <div class="chips">${chips.join('')}</div>
        <p class="stem">${q.q}</p>
        ${figureHTML(q)}
        ${q.f?`<div class="srcnote"><b>Catatan sumber.</b> ${q.f}</div>`:''}
        ${isEssay(q)?`<div style="margin-top:20px">${s.open[it.qid]?explainHTML(q,it):`<button class="btn btn-navy" data-act="reveal">Lihat jawaban model</button>`}</div>`
          :optsHTML(q,it,{chosen,reveal,locked:reveal})+(reveal?explainHTML(q,it,chosen):'')}
      </article>
      <div class="actions no-print">
        <button class="btn btn-white btn-icon" data-act="prev" ${s.idx===0?'disabled':''} aria-label="Soal sebelumnya">${I.back}</button>
        <button class="btn btn-amber" data-act="flag" aria-pressed="${!!s.flag[it.qid]}" aria-label="Tandai ragu-ragu"><span class="box" aria-hidden="true"></span><span class="hide-sm">Ragu-ragu</span></button>
        <span class="grow"></span>
        ${learn&&!isEssay(q)&&!checked?`<button class="btn btn-blue" data-act="check">Cek jawaban</button>`:''}
        ${last?`<button class="btn btn-navy" data-act="finish">Selesai</button>`:`<button class="btn btn-navy" data-act="next">Berikutnya${I.next}</button>`}
      </div>
      <div class="toast" id="toast"></div>
     </div>
     <aside class="side no-print">
       <section class="card ringcard">
         <div class="rc-title">${s.title}</div>
         <div class="rc-big" aria-hidden="true">${s.idx+1}</div>
         <div class="rc-of">dari ${s.items.length} soal</div>
         ${s.items.length<=80
           ?`<div class="segs" role="img" aria-label="${filled} dari ${s.items.length} soal terisi">${s.items.map((_,i)=>`<i class="${nbClass(i).replace(/^nb/,'')}"></i>`).join('')}</div>`
           :`<div class="segbar" role="img" aria-label="${filled} dari ${s.items.length} soal terisi"><i style="width:${Math.round(filled/s.items.length*100)}%"></i></div>`}
         <div class="rc-stats"><span><b>${filled}</b> terisi</span>${ragu?`<span><b>${ragu}</b> ragu-ragu</span>`:''}</div></section>
       ${navHTML()}
       <button class="btn btn-line" style="width:100%" data-act="finish">${learn?'Selesai latihan':'Selesai ujian'}</button>
     </aside>
    </div>`;
  stopTick();
  if(s.deadline){
    tick=setInterval(()=>{if(!SESSION||!SESSION.deadline||SESSION.done||VIEW.name!=='quiz'){stopTick();return}
      const left=SESSION.deadline-Date.now(),t=document.getElementById('timer'),tt=document.getElementById('timer-t');
      if(tt)tt.textContent=fmtTime(left);if(t)t.classList.toggle('low',left<60000);
      if(left<=0){stopTick();finish(true)}},1000);
  }
  if(VIEW.scrollExp){VIEW.scrollExp=false;const n=document.querySelector('.exp');if(n)n.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'})}
}
function toast(m){const t=document.getElementById('toast');if(t)t.textContent=m}
function markWrong(qid,isWrong){let w=LS.get(K.wrong,[]).filter(x=>x!==qid);if(isWrong)w.push(qid);LS.set(K.wrong,w)}
function finish(auto){
  const s=SESSION;if(!s)return;
  if(!auto){
    const kosong=s.items.filter(it=>isScored(Q[it.qid])&&s.ans[it.qid]===undefined).length,
          ragu=s.mode==='ujian'?Object.keys(s.flag).filter(k=>s.flag[k]).length:0;
    if(kosong||ragu){
      const parts=[];if(kosong)parts.push(`<b>${kosong}</b> soal belum dijawab`);if(ragu)parts.push(`<b>${ragu}</b> soal ditandai ragu-ragu`);
      ask(`Masih ada ${parts.join(' dan ')}.${kosong?' Soal yang belum dijawab akan dihitung kosong (tidak mendapat nilai).':''} Tetap selesaikan sekarang?`,
          'Ya, selesaikan',()=>finish(true),false,'Lanjut mengerjakan',s.mode==='ujian'?'Selesaikan ujian?':'Selesaikan latihan?');
      return}
  }
  s.done=true;s.end=Date.now();
  s.items.forEach(it=>{const q=Q[it.qid];if(!isScored(q))return;const a=s.ans[it.qid];if(a!==undefined)markWrong(it.qid,!correctSet(q).includes(a))});
  const g=grade(s);
  saveHistory({t:s.title,d:s.end,b:g.benar,n:g.total,p:g.pct,m:s.mode,
    s:{k:s.kind,st:s.start,it:s.items.map(it=>[it.qid,it.perm]),an:s.ans,fl:s.flag}});
  save();go('result',{filter:'all',open:{}});
}
function grade(s){
  const r={benar:0,salah:0,kosong:0,tn:0,total:0,topics:{}};
  s.items.forEach(it=>{const q=Q[it.qid];if(!isScored(q)){r.tn++;return}
    r.total++;const t=q.t||'Lainnya';r.topics[t]=r.topics[t]||{b:0,n:0};r.topics[t].n++;
    const a=s.ans[it.qid];if(a===undefined)r.kosong++;else if(correctSet(q).includes(a)){r.benar++;r.topics[t].b++}else r.salah++});
  r.pct=r.total?Math.round(r.benar/r.total*100):0;return r;
}

/* ---------- HASIL ---------- */
function statusOf(s,it){const q=Q[it.qid];if(!isScored(q))return 'tn';const a=s.ans[it.qid];if(a===undefined)return 'kosong';return correctSet(q).includes(a)?'ok':'no'}
const ST_TXT={ok:'Benar',no:'Salah',kosong:'Tidak dijawab',tn:'Tidak dinilai'};
function renderResult(){
  const s=VIEW.hs||SESSION;if(!s){go('home');return}
  const g=grade(s),pass=g.pct>=TARGET,mins=Math.max(1,Math.round(((s.end||Date.now())-s.start)/60000));
  const topics=Object.entries(g.topics).map(([t,v])=>({t,...v,p:Math.round(v.b/v.n*100)})).sort((a,b)=>a.p-b.p||b.n-a.n);
  const f=VIEW.filter||'all';
  const list=s.items.map((it,i)=>({it,i,st:statusOf(s,it)})).filter(x=>f==='all'||(f==='ragu'?s.flag[x.it.qid]:x.st===f));
  const cnt=k=>s.items.filter(it=>k==='ragu'?s.flag[it.qid]:statusOf(s,it)===k).length;
  const wrongN=s.items.filter(it=>['no','kosong'].includes(statusOf(s,it))).length;
  const gap=TARGET-g.pct;
  app().innerHTML=topbar(`${VIEW.hs?'<button class="pill" data-act="history">Kembali ke riwayat</button> ':''}<button class="pill${VIEW.hs?' hide-sm':''}" data-act="home">Menu utama</button>`)+`<div class="narrow">
  ${VIEW.hs?`<p class="muted" style="font-size:14px;font-weight:600;margin:0 6px 10px">Detail dari riwayat skor, ${new Date(s.end).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}.</p>`:''}
  <section class="card score">
    <div class="donut">${donut([{v:g.benar,col:'var(--blue)'},{v:g.salah,col:'var(--orange)'},{v:g.kosong,col:'var(--line-2)'}],200,22,`${g.benar} benar, ${g.salah} salah, ${g.kosong} kosong`)}
      <div class="c"><div><b>${g.pct}</b><small>nilai</small></div></div></div>
    <div>
      <span class="pill ${pass?'blue':'orange'}">${pass?'Lulus target latihan 70':`Kurang ${gap} poin dari target 70`}</span>
      <div style="font-weight:800;font-size:23px;margin-top:12px;line-height:1.25">${s.title}</div>
      <div class="muted" style="font-weight:600;font-size:15px;margin-top:4px">Mode ${s.mode==='ujian'?'ujian':'belajar'}, selesai dalam ${mins} menit</div>
      <div class="stats">
        <span class="stat" style="background:var(--blue-soft);color:var(--blue-text)"><b>${g.benar}</b>benar</span>
        <span class="stat" style="background:var(--orange-soft);color:var(--orange-text)"><b>${g.salah}</b>salah</span>
        <span class="stat" style="background:var(--soft-2);color:var(--ink-2)"><b>${g.kosong}</b>kosong</span>
        ${g.tn?`<span class="stat" style="background:var(--soft);color:var(--muted)"><b>${g.tn}</b>tidak dinilai</span>`:''}
      </div>
    </div>
  </section>
  <p class="muted" style="font-size:13px;font-weight:600;margin:10px 6px 0">Target 70 adalah patokan latihan pribadi, bukan ambang kelulusan resmi.</p>
  <div class="no-print" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:16px">
    ${wrongN?`<button class="btn btn-navy" data-act="retry-wrong">Ulangi ${wrongN} soal salah dan kosong</button>`:''}
    <button class="btn btn-white" data-act="retry">Ulangi seluruh paket</button>
  </div>
  <section class="card" style="padding:22px 24px;margin-top:16px">
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:baseline;margin-bottom:14px">
      <h2 style="font-weight:800;font-size:18px">Peta jawaban</h2><span class="muted" style="font-size:13px;font-weight:600">Ketuk nomor untuk melihat pembahasan</span></div>
    <div class="map">${s.items.map((it,i)=>{const st=statusOf(s,it);return `<button class="nb s-${st}" style="box-shadow:${st==='tn'?'inset 0 0 0 2px var(--line-2)':'none'}" data-act="open-rev" data-q="${it.qid}" aria-label="Soal ${i+1}, ${ST_TXT[st].toLowerCase()}">${i+1}</button>`}).join('')}</div>
  </section>
  ${topics.length>1?`<section class="card" style="padding:22px 24px;margin-top:16px">
    <h2 style="font-weight:800;font-size:18px">Topik yang perlu diulang</h2>
    <div class="muted" style="font-size:14px;font-weight:600;margin-top:2px">Diurutkan dari yang paling lemah</div>
    <div class="topics">${topics.map(x=>`<div><div class="topic-h"><span>${x.t}</span><span class="muted">${x.b} dari ${x.n}</span></div>
      <div class="bar"><i style="width:${Math.max(4,x.p)}%;background:${x.p<TARGET?'var(--orange)':'var(--blue)'}"></i></div></div>`).join('')}</div>
  </section>`:''}
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:26px 4px 12px">
    <h2 style="font-weight:800;font-size:20px">Review soal</h2>
    <div class="filters no-print">${[['all','Semua',s.items.length],['no','Salah',cnt('no')],['ok','Benar',cnt('ok')],['kosong','Kosong',cnt('kosong')],['ragu','Ragu',cnt('ragu')]].map(([k,l,n])=>`<button data-act="filter" data-v="${k}" aria-pressed="${f===k}">${l} ${n}</button>`).join('')}</div>
  </div>
  <div class="rev">
  ${list.length?list.map(({it,i,st})=>{const q=Q[it.qid],a=s.ans[it.qid],op=VIEW.open[it.qid];
    const chosenTxt=a!==undefined?`jawaban Anda ${LETTERS[it.perm.indexOf(a)]}`:'';
    return `<section class="card rev-item" id="rev-${i}">
      <button class="rev-row" data-act="toggle-exp" data-q="${it.qid}" aria-expanded="${!!op}">
        <span class="rev-no s-${st}" style="${st==='tn'?'box-shadow:inset 0 0 0 2px var(--line-2)':''}">${i+1}</span>
        <span><span class="rev-stem">${q.q.replace(/<[^>]+>/g,'')}</span><div class="rev-st">${ST_TXT[st]}${chosenTxt?', '+chosenTxt:''}${s.flag[it.qid]?', ragu-ragu':''}${q.t?'. '+q.t:''}</div></span>
        ${I.chev}
      </button>
      ${op?`<div class="rev-body"><p class="stem">${q.q}</p>${figureHTML(q)}${isEssay(q)?'':optsHTML(q,it,{chosen:a,reveal:true,locked:true})}${explainHTML(q,it,a)}</div>`:''}
    </section>`}).join(''):`<div class="card empty">Tidak ada soal pada filter ini.</div>`}
  </div></div>`;
  if(VIEW.jumpTo!==undefined){const el=document.getElementById('rev-'+VIEW.jumpTo);VIEW.jumpTo=undefined;if(el)el.scrollIntoView({block:'start'})}
}

/* ---------- RIWAYAT ---------- */
const HIST_DETAIL=20; // jumlah sesi terakhir yang disimpan lengkap agar bisa dibuka ulang
function saveHistory(entry){
  let h=[entry,...LS.get(K.hist,[])].slice(0,50).map((x,i)=>i<HIST_DETAIL?x:(({s,...r})=>r)(x));
  // Bila penyimpanan browser penuh, kurangi sesi lengkap dari yang paling lama.
  for(let keep=HIST_DETAIL;keep>=0;keep--){
    if(LS.set(K.hist,h))return;
    h=h.map((x,i)=>i<keep?x:(({s,...r})=>r)(x));
  }
}
// Mencari kembali paket soal dari judul sesi (untuk sesi lama yang hanya menyimpan ringkasan).
function poolByTitle(t){
  if(!t)return null;
  // "Tryout campuran" tanpa nomor blok berasal dari versi lama yang hanya berisi Blok 20.
  const tm=t.match(/^Tryout campuran(?: Blok (\d+))?$/);
  if(tm)return {kind:'tryout',title:t,pool:blokQs(tm[1]?+tm[1]:20).filter(isScored).map(q=>q.qid)};
  for(const c of MENU)for(const it of c.items){
    if(c.typed){for(const [ty,suf] of [['teori',', soal teori'],['kasus',', studi kasus']])
      if(t===it.title+suf&&BANKS[it.id+':'+ty])return {kind:'bank',title:t,pool:BANKS[it.id+':'+ty].map(q=>q.qid),cat:c.id}}
    else if(t===it.title&&BANKS[it.id])return {kind:'bank',title:t,pool:BANKS[it.id].map(q=>q.qid),cat:c.id};
  }
  return null;
}
function renderHistSummary(){
  const x=VIEW.hx;if(!x){go('history');return}
  const salah=Math.max(0,(x.n||0)-(x.b||0)),p=poolByTitle(x.t);
  app().innerHTML=topbar(`<button class="pill" data-act="history">Kembali ke riwayat</button>`)+`<div class="narrow">
  <section class="card score">
    <div class="donut">${donut([{v:x.b||0,col:'var(--blue)'},{v:salah,col:'var(--orange)'}],200,22,`${x.b} benar dari ${x.n}`)}
      <div class="c"><div><b>${x.p}</b><small>nilai</small></div></div></div>
    <div>
      <span class="pill ${x.p>=TARGET?'blue':'orange'}">${x.p>=TARGET?'Lulus target latihan 70':`Kurang ${TARGET-x.p} poin dari target 70`}</span>
      <div style="font-weight:800;font-size:23px;margin-top:12px;line-height:1.25">${x.t}</div>
      <div class="muted" style="font-weight:600;font-size:15px;margin-top:4px">${new Date(x.d).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}, mode ${x.m==='ujian'?'ujian':'belajar'}</div>
      <div class="stats">
        <span class="stat" style="background:var(--blue-soft);color:var(--blue-text)"><b>${x.b}</b>benar</span>
        <span class="stat" style="background:var(--orange-soft);color:var(--orange-text)"><b>${salah}</b>salah atau kosong</span>
      </div>
    </div>
  </section>
  <div class="card" style="padding:18px 22px;margin-top:16px;font-weight:600;line-height:1.6">Sesi ini tercatat sebelum fitur detail riwayat tersedia, jadi jawaban per soal tidak tersimpan. Sesi yang Anda selesaikan mulai sekarang bisa dibuka lengkap beserta pembahasannya.</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
    ${p?`<button class="btn btn-navy" data-act="hist-retry">Kerjakan ulang paket ini</button>`:''}
    <button class="btn btn-white" data-act="history">Kembali ke riwayat</button>
  </div></div>`;
}
function histSession(x){
  if(!x||!x.s||!Array.isArray(x.s.it))return null;
  const items=x.s.it.filter(([q])=>Q[q]).map(([qid,perm])=>({qid,perm}));
  if(!items.length)return null;
  return {title:x.t,mode:x.m,kind:x.s.k||'bank',start:x.s.st||x.d,end:x.d,items,ans:x.s.an||{},flag:x.s.fl||{},
    chk:{},open:{},done:true,idx:0};
}
function renderHistory(){
  const h=LS.get(K.hist,[]);
  app().innerHTML=topbar(`<button class="pill" data-act="home">Menu utama</button>`)+`<div class="narrow">
  <h1 style="font-weight:800;font-size:clamp(1.6rem,4vw,2.2rem);margin:8px 4px 16px">Riwayat skor</h1>
  ${h.length?`<p class="muted" style="font-size:14px;font-weight:600;margin:0 4px 12px">Ketuk sesi untuk membuka detail jawaban dan pembahasannya. ${HIST_DETAIL} sesi terakhir disimpan lengkap.</p>
   <div class="rev">${h.map((x,i)=>{const ok=!!histSession(x),bk=x.s&&x.s.it&&x.s.it[0]?`Blok ${blokOfQid(x.s.it[0][0])}, `:'',meta=`${bk}${new Date(x.d).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}, mode ${x.m==='ujian'?'ujian':'belajar'}, ${x.b} dari ${x.n} benar`;
     const inner=`<span class="rev-no ${x.p>=TARGET?'s-ok':'s-no'}" style="width:52px;height:52px;font-size:16px;flex:none">${x.p}</span>
       <span style="flex:1;min-width:0"><span style="display:block;font-weight:800">${x.t}</span><span class="rev-st" style="display:block">${meta}${ok?'':'. Sesi lama: hanya ringkasan.'}</span></span>`;
     return `<button type="button" class="card hist-row" data-act="hist-open" data-i="${i}" aria-label="Buka ${ok?'detail':'ringkasan'}: ${x.t}, nilai ${x.p}">${inner}${I.chev}</button>`}).join('')}</div>
   <button class="btn btn-sm" style="margin-top:14px" data-act="clear-hist">Hapus riwayat</button>`
   :`<div class="card empty">Belum ada sesi yang selesai. Skor tiap sesi akan tercatat di sini.</div>`}</div>`;
}

/* ================= EVENT ================= */
function openPool(kind,title,pool,backCat){go('setup',{kind,title,pool,backCat})}
document.addEventListener('click',e=>{
  if(DLG&&e.target.id==='dlg'){closeDlg();return}
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const a=b.dataset.act,s=SESSION;
  switch(a){
    case 'theme':themeToggle();break;
    case 'home':go('home',{open:{}});break;
    case 'toggle-cat':VIEW.open=VIEW.open||{};VIEW.open[b.dataset.id]=!VIEW.open[b.dataset.id];render();break;
    case 'item':{const c=MENU.find(x=>x.id===b.dataset.cat),it=c.items.find(x=>x.id===b.dataset.id);
      if(it.pool){openPool('bank',it.title,poolQs(c,it).map(q=>q.qid),c.id);break}
      if(c.typed)go('type',{cat:c.id,item:it.id});else openPool('bank',it.title,BANKS[it.id].map(q=>q.qid),c.id);break}
    case 'pick-type':{const c=MENU.find(x=>x.id===VIEW.cat),it=c.items.find(x=>x.id===VIEW.item),t=b.dataset.type;
      openPool('bank',it.title+(t==='teori'?', soal teori':', studi kasus'),BANKS[it.id+':'+t].map(q=>q.qid),c.id);break}
    case 'blok':BLOK=+b.dataset.v;LS.set(K.blok,BLOK);go('home',{open:{}});break;
    case 'tryout':openPool('tryout','Tryout campuran Blok '+BLOK,blokQs(BLOK).filter(isScored).map(q=>q.qid));break;
    case 'wrongbank':openPool('wrong','Ulangi soal yang pernah salah, Blok '+BLOK,LS.get(K.wrong,[]).filter(id=>Q[id]&&blokOfQid(id)===BLOK));break;
    case 'history':go('history');break;
    case 'clear-hist':ask('Hapus seluruh riwayat skor? Tindakan ini tidak bisa dibatalkan.','Hapus riwayat',()=>{LS.del(K.hist);render()},true);break;
    case 'hist-open':{const x=LS.get(K.hist,[])[+b.dataset.i];if(!x)break;const hs=histSession(x);
      if(hs)go('result',{hs,filter:'all',open:{}});else go('histsum',{hx:x});break}
    case 'hist-retry':{const p=poolByTitle(VIEW.hx&&VIEW.hx.t);if(p)openPool(p.kind,p.title,p.pool,p.cat);break}
    case 'dlg-ok':{const f=DLG&&DLG.onOk;closeDlg();if(f)f();break}
    case 'dlg-no':closeDlg();break;
    case 'resume':SESSION=LS.get(K.sess,null);go(SESSION.done?'result':'quiz',{filter:'all',open:{}});break;
    case 'discard':ask('Buang sesi yang belum selesai? Jawaban di sesi ini akan hilang.','Buang sesi',()=>{LS.del(K.sess);SESSION=null;render()},true);break;
    case 'set':VIEW.st[b.dataset.k]=b.dataset.v;render();break;
    case 'back-setup':{const o={};if(VIEW.backCat)o[VIEW.backCat]=true;go('home',{open:o});break}
    case 'start':startSession();break;
    case 'choose':{const it=s.items[s.idx];if(s.mode==='belajar'&&s.chk[it.qid])break;s.ans[it.qid]=+b.dataset.oi;save();render();break}
    case 'check':{const it=s.items[s.idx],q=Q[it.qid];if(s.ans[it.qid]===undefined){toast('Pilih salah satu jawaban dulu.');break}
      s.chk[it.qid]=true;if(isScored(q))markWrong(it.qid,!correctSet(q).includes(s.ans[it.qid]));save();VIEW.scrollExp=true;render();break}
    case 'reveal':{const it=s.items[s.idx];s.open[it.qid]=true;save();render();break}
    case 'next':if(s.idx<s.items.length-1){s.idx++;save();go('quiz')}break;
    case 'prev':if(s.idx>0){s.idx--;save();go('quiz')}break;
    case 'jump':s.idx=+b.dataset.i;s.showNav=false;save();go('quiz');break;
    case 'navtoggle':s.showNav=!s.showNav;save();render();break;
    case 'flag':{const it=s.items[s.idx];s.flag[it.qid]=!s.flag[it.qid];save();render();break}
    case 'finish':finish(false);break;
    case 'tomenu':save();go('home',{open:{}});break;
    case 'filter':VIEW.filter=b.dataset.v;render();break;
    case 'toggle-exp':VIEW.open[b.dataset.q]=!VIEW.open[b.dataset.q];render();break;
    case 'open-rev':{const r=VIEW.hs||s;VIEW.filter='all';VIEW.open[b.dataset.q]=true;VIEW.jumpTo=r.items.findIndex(it=>it.qid===b.dataset.q);render();break}
    case 'retry':case 'retry-wrong':{const r=VIEW.hs||s;
      const pool=a==='retry'?r.items.map(it=>it.qid):r.items.filter(it=>['no','kosong'].includes(statusOf(r,it))).map(it=>it.qid);
      openPool(a==='retry'?r.kind:'wrong',a==='retry'?r.title:'Ulangi yang salah: '+r.title,pool);break}
  }
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset||!t.dataset.act||!VIEW.st)return;
  if(t.dataset.act==='tog'){VIEW.st[t.dataset.k]=t.checked;if(t.dataset.k==='incl')VIEW.st.limit=0;render()}
  if(t.dataset.act==='limit')VIEW.st.limit=+t.value;
});
document.addEventListener('keydown',e=>{
  if(DLG){if(e.key==='Escape'){closeDlg();e.preventDefault()}
    else if(e.key==='Tab'){const f=[...document.querySelectorAll('#dlg button')],i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){f[f.length-1].focus();e.preventDefault()}else if(!e.shiftKey&&i===f.length-1){f[0].focus();e.preventDefault()}}
    return}
  if(VIEW.name!=='quiz'||!SESSION||e.ctrlKey||e.metaKey||e.altKey)return;
  if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;
  const s=SESSION,it=s.items[s.idx],q=Q[it.qid],k=e.key.toLowerCase();
  const pi='abcde'.indexOf(k),ni='12345'.indexOf(k),idx=pi>=0?pi:ni;
  if(k.length===1&&idx>=0&&!isEssay(q)&&idx<it.perm.length&&!(s.mode==='belajar'&&s.chk[it.qid])){s.ans[it.qid]=it.perm[idx];save();render();e.preventDefault();return}
  const click=act=>{const el=document.querySelector(`.actions [data-act="${act}"]`);if(el&&!el.disabled){el.click();e.preventDefault()}};
  const last=s.idx===s.items.length-1;
  if(k==='enter')click(s.mode==='belajar'&&!isEssay(q)&&!s.chk[it.qid]?'check':(last?'finish':'next'));
  else if(k==='arrowright')click(last?'finish':'next');
  else if(k==='arrowleft')click('prev');
  else if(k==='r')click('flag');
});
document.addEventListener('DOMContentLoaded',()=>{
  const th=LS.get(K.theme,null);if(th)document.documentElement.setAttribute('data-theme',th);
  const s=LS.get(K.sess,null);if(s&&!s.done&&s.items&&s.items.every(it=>Q[it.qid]))SESSION=s;
  render();
});
