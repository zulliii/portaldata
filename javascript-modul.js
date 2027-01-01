<script src="/app/materi-saran.js"></script>
<script src="/lkpd-baku.js"></script>
<script src="/desain-modul.js"></script>
<script src="/docxgen.js"></script>
<script src="/ikon-modul.js"></script>
<script src="/gambar-modul.js"></script>
<script src="/resep-poster.js"></script>
<script>
var $=function(id){return document.getElementById(id)};
/* VID = penanda perangkat. HARUS unik per orang; kalau tidak, hitungan
   pengunjung/unduhan "unik" di admin anjlok. Peramban dalam-aplikasi (FB/IG)
   dan mode privat sering MEMBLOKIR localStorage — dulu semua kasus itu jatuh ke
   konstanta 'c-nolocal', jadi RATUSAN orang tergabung jadi satu vid (paling
   parah untuk trafik iklan FB). Kini: localStorage → cookie → acak per muat. */
var VID=(function(){
  var gen=function(){return 'c'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);};
  try{var v=localStorage.getItem('cobaVid');if(!v){v=gen();localStorage.setItem('cobaVid',v);}if(v)return v;}catch(e){}
  try{
    var m=document.cookie.match(/(?:^|;\s*)cvid=([^;]+)/);
    if(m&&m[1])return decodeURIComponent(m[1]);
    var c=gen();
    document.cookie='cvid='+encodeURIComponent(c)+';path=/;max-age=31536000;samesite=lax';
    return c;
  }catch(e2){}
  return gen();   // tanpa penyimpanan apa pun → tetap acak-unik, jangan konstanta
})();
/* SIDIK HP — pelengkap VID. VID hidup di penyimpanan browser: dihapus datanya
   atau dibuka incognito, HP yang sama tampil sebagai "perangkat baru", dan
   itu celah ganti-ganti email memanen jatah gratis. Sidik ini dihitung dari
   ciri FISIK perangkat (layar, prosesor, GPU lewat kanvas, zona waktu) yang
   tidak ikut terhapus. Bukan identitas sempurna — dua HP kembar setipe bisa
   bersidik sama — tapi cukup untuk pagar jatah, dan tidak menghukum guru lain
   yang cuma kebetulan senasib jaringan (beda dengan pagar IP). */
var FP=(function(){try{
  var c=document.createElement('canvas');c.width=220;c.height=40;
  var x=c.getContext('2d');
  x.textBaseline='top';x.font='15px Arial';
  x.fillStyle='#f60';x.fillRect(0,0,62,20);
  x.fillStyle='#069';x.fillText('yulianto.com ',2,2);
  x.strokeStyle='#7ee';x.beginPath();x.arc(60,20,15,0,Math.PI);x.stroke();
  var s=[navigator.userAgent,navigator.platform||'',
    screen.width+'x'+screen.height+'x'+(window.devicePixelRatio||1),
    navigator.hardwareConcurrency||'',navigator.deviceMemory||'',
    (Intl.DateTimeFormat().resolvedOptions().timeZone)||'',
    navigator.language||'',c.toDataURL()].join('|');
  var h=5381,h2=52711;
  for(var i=0;i<s.length;i++){var ch=s.charCodeAt(i);h=((h<<5)+h+ch)>>>0;h2=((h2<<5)+h2+ch*3)>>>0;}
  return 'f'+h.toString(36)+h2.toString(36);
}catch(e){return '';}})();
// kunci admin: buka /modul?kunci=XXXX sekali → tersimpan, perangkat ini bebas batas
var KUNCI=(function(){try{var u=new URLSearchParams(location.search).get('kunci');if(u){localStorage.setItem('cobaKunci',u);history.replaceState(history.state,'',location.pathname);}return localStorage.getItem('cobaKunci')||'';}catch(e){return '';}})();
/* tautan ajakan teman: /modul?ref=KODE → disimpan permanen di perangkat ini.
   Saat perangkat ini nanti BERHASIL download, pemilik kode dapat 1 hitungan
   "teman berhasil" (2 teman = 1 modul bonus + komisi 20% bila membeli). */
var REFBY=(function(){try{
  var u=new URLSearchParams(location.search).get('ref');
  if(u&&/^[A-Z0-9]{1,10}-[0-9A-F]{4}$/i.test(u.trim()))localStorage.setItem('cobaRef',u.trim().toUpperCase());
  return localStorage.getItem('cobaRef')||'';
}catch(e){return '';}})();
// sesi admin (login di /admin pada browser yang sama) → otomatis bebas batas
var TOKA=(function(){try{var t=localStorage.getItem('adminTok')||'';var exp=Number(t.split('.')[0]);return (exp&&Date.now()<exp)?t:'';}catch(e){return '';}})();
/* Pintu pratinjau dari /admin. Parameternya sendiri tidak memberi hak apa pun:
   tawaran baru dibuka setelah sesi admin di bawah ini disahkan oleh server. */
window._pratinjauTawaranAdmin=(function(){try{return new URLSearchParams(location.search).get('tawaran')==='admin';}catch(e){return false;}})();
/* ?tawaran=pembeli — pratinjau admin untuk layar PEMBELI sesudah unduh Word. Alur
   biasa menyembunyikan layar ini dari admin (bukaAffiliateOffer), sehingga tanpa
   pratinjau ini admin tidak pernah dapat melihat hasil perubahannya. Sama seperti
   ?tawaran=admin, parameter ini tidak memberi hak apa pun sampai server mengesahkan
   sesi admin. */
window._pratinjauPembeliAdmin=(function(){try{return new URLSearchParams(location.search).get('tawaran')==='pembeli';}catch(e){return false;}})();
/* Bernilai true hanya sesudah server mengakui sesi atau akun admin. Dipakai
   agar admin tetap melihat funnel yang sedang diuji, meski haknya setara paket. */
window._akunAdmin=false;
if(KUNCI||TOKA){try{document.addEventListener('DOMContentLoaded',function(){
  var b=document.getElementById('btnGo');if(!b)return;
  var t=document.createElement('div');
  t.style.cssText='text-align:center;font-size:11px;color:#8fbc9f;margin-top:4px';
  t.textContent='memeriksa sesi admin…';
  b.parentNode.insertBefore(t,b.nextSibling);
  // lencana harus JUJUR: tampil "mode admin" hanya bila server benar-benar
  // menerima kredensialnya — bukan sekadar karena ada kunci lama tersimpan
  fetch('/api/coba?cfg=1&tok='+encodeURIComponent(TOKA)+'&kunci='+encodeURIComponent(KUNCI))
    .then(function(r){return r.json();})
    .then(function(j){
      if(j&&j.adminOk){
        window._akunAdmin=true;t.textContent='mode admin — tanpa batas harian';
        /* uji banding mesin: materi yang sama disusun ulang oleh Qwen / Gemini */
        t.innerHTML+='<label style="display:block;margin-top:5px;color:#2f6b45;font-weight:600"> Mesin uji: <select id="mesinUji" style="font:inherit;font-size:12px;border:1.5px solid #8fd1aa;border-radius:7px;padding:2px 6px;color:#0f5a32;background:#f0faf3">'
          +'<option value="">Otomatis (perpustakaan dulu)</option><option value="qwen">Susun baru · Qwen 100% (tanpa Gemini)</option><option value="gemini">Susun baru · Gemini</option></select></label>';
        try{sinkronTeksModeAdmin();}catch(e){}
        /* Verifikasi selesai setelah chip pertemuan pertama kali digambar.
           Segarkan kelas visualnya sekarang agar 4–8 tidak masih tampak
           bergembok walaupun pagar klik/server sudah mengenali admin. */
        try{aturPertemuanTier();}catch(e){}
        /* modul mungkin sudah tampil sebagai pratinjau gratis sebelum sesi
           admin disahkan — tambal gerbangnya dan buka otomatis */
        try{sinkronGerbangPaket();}catch(e){}
        try{bukaOtomatisMember();}catch(e){}
        if(window._pratinjauTawaranAdmin)setTimeout(function(){bukaFreeOffer();},0);
        if(window._pratinjauPembeliAdmin)setTimeout(function(){pratinjauTawaranPembeli();},0);
      }
      else{
        t.style.color='#e8b04b';
        t.innerHTML='️ sesi admin kedaluwarsa — <a href="/admin" style="color:#ffd976;font-weight:700">login ulang di /admin</a> agar bebas batas';
        if(!j||j.adminOk===false){try{if(TOKA)localStorage.removeItem('adminTok');if(KUNCI)localStorage.removeItem('cobaKunci');}catch(e){}}
      }
    })
    .catch(function(){t.textContent='mode admin (belum terverifikasi — periksa koneksi)';});
});}catch(e){}}
var SID='s'+Math.random().toString(36).slice(2,10);
/* Pengiriman peristiwa — DIKUMPULKAN dulu, bukan satu permintaan per peristiwa.
   Dulu tiap trk() menembak /api/track sendiri: satu pengunjung bisa memicu 10-15
   permintaan, dan saat trafik iklan ramai penulisan ke basis data mulai ditolak
   (rate limit) lalu HILANG diam-diam. Sekarang:
   · peristiwa penting (unduh, klaim, modul tampil) dikirim SEKETIKA — tak ditunda
   · sisanya dikumpulkan ±1,2 detik lalu dikirim sekaligus (maks 25)
   · antrean disiram saat halaman ditinggalkan/disembunyikan, jadi tak ada yang tertinggal
   · sendBeacon dulu; bila ditolak → fetch(keepalive) sebagai cadangan */
var T_Q=[], T_T=null;
var T_PENTING={ok:1,gen:1,unduhw:1,unduhp:1,berkasok:1,formatkop:1,gklaim:1,gklaimok:1,gverif:1,ggoogle:1,ggoogleok:1,watahan:1,gkode:1,tawaran:1,pv:1};
function tKirim(){
  clearTimeout(T_T); T_T=null;
  while(T_Q.length){
    var body=JSON.stringify({v:VID,s:SID,p:'coba',k:Date.now(),e:T_Q.splice(0,25)});   // k = jam HP saat dikirim → server menyelaraskan jam (api/track.js)
    var ok=false;
    try{ ok=!!(navigator.sendBeacon&&navigator.sendBeacon('/api/track',body)); }catch(e){}
    if(!ok){ try{ fetch('/api/track',{method:'POST',headers:{'Content-Type':'text/plain'},body:body,keepalive:true}).catch(function(){}); }catch(e2){} }
  }
}
function trk(ev,m){
  m=m||{};
  /* Bawa atribusi halaman SEO pertama ke seluruh corong tanpa menyimpan isi
     yang dibaca/disalin. Kedaluwarsa 7 hari agar kunjungan lama tidak terus
     mengaku sebagai SEO.
     svid = VID milik halaman SEO. Halaman ini memakai kunci penyimpanan
     sendiri ('cobaVid') karena VID-nya mengikat jatah modul gratis per
     perangkat dan tidak boleh berubah. Akibatnya satu guru yang menyeberang
     dari /modul/{slug} ke sini memiliki dua VID, dan admin menampilkannya
     sebagai dua pengunjung berbeda. Menitipkan VID asalnya di sini membuat
     admin dapat menyatukan keduanya tanpa menyentuh identitas jatah. */
  try{var sa=JSON.parse(localStorage.getItem('seoAttr')||'null');if(sa&&Date.now()-Number(sa.at||0)<6048e5){if(!m.com)m.com='seo';if(!m.src)m.src=sa.src||'langsung';if(!m.landing)m.landing=String(sa.landing||'').slice(0,160);if(!m.svid&&sa.vid)m.svid=String(sa.vid).slice(0,32);if(!m.pab&&/^(ppt|tanpa)$/.test(sa.pab||''))m.pab=sa.pab;if(!m.dab&&/^(ppt|biasa)$/.test(sa.dab||''))m.dab=sa.dab;}}catch(e){}
  try{var bv=localStorage.getItem('brgSeoAB');if(!m.brg&&/^(baru|lama)$/.test(bv||''))m.brg=bv;}catch(e){}
  /* Akun ini sudah dibuktikan dengan token email oleh /api/coba. Ikutkan
     identitas pada aktivitas sesudah masuk supaya admin dapat membedakan
     member berbayar bahkan sebelum ia menekan tombol Buat Modul. */
  try{if(GAKUN&&GAKUN.email&&GAKUN.tok&&!m.em)m.em=String(GAKUN.email).trim().toLowerCase().slice(0,120);}catch(e){}
  /* varian uji urutan daftar harga — lihat URUT_AB. Bayar dari tawaran tumpuk
     (urutan tetap) membawa uv 'tumpuk' sekali saja — lihat bayarPaket. */
  if(window._uvSekali&&!m.uv){m.uv=window._uvSekali;window._uvSekali='';}
  try{if(window.URUT_AB&&!m.uv)m.uv=window.URUT_AB;}catch(e){}
  /* varian uji borang lama vs kilat — lihat BORANG_AB */
  try{var ub=borangUb();if(ub&&!m.ub)m.ub=ub;}catch(e){}
  T_Q.push({e:ev,m:m,t:Date.now()});
  if(T_PENTING[ev]||T_Q.length>=25){tKirim();return;}
  clearTimeout(T_T); T_T=setTimeout(tKirim,1200);
}
addEventListener('pagehide',tKirim);
addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')tKirim();});
/* Sumber kedatangan — dibaca tab Online di /admin (lencana per pengunjung):
   tautan ajakan > UTM > iklan/sosial > answer engine AI > mesin pencari.
   Sekali terdeteksi disimpan sebagai sentuhan-pertama perangkat, supaya
   kunjungan ulang tanpa parameter tetap dikenal asal-usulnya. */
var SUMBER=(function(){try{
  var q=new URLSearchParams(location.search), s='';
  var utm=(q.get('utm_source')||'').toLowerCase(),r=(document.referrer||'').toLowerCase(),x=utm||r;
  if(q.get('ref')&&REFBY)s='ref:'+REFBY;
  else if(q.get('fbclid')||utm.indexOf('fb')===0||utm.indexOf('facebook')>=0)s='fb';
  else if(utm.indexOf('ig')===0||utm.indexOf('instagram')>=0)s='ig';
  else if(/facebook\.|fb\.watch|m\.facebook/.test(r))s='fb';
  else if(/instagram\./.test(r))s='ig';else if(/whatsapp|wa\.me/.test(x))s='wa';
  else if(/chatgpt|openai/.test(x))s='chatgpt';else if(/perplexity/.test(x))s='perplexity';
  else if(/claude|anthropic/.test(x))s='claude';else if(/gemini\.google|(^|[^a-z])gemini/.test(x))s='gemini';
  else if(/copilot\.microsoft|(^|[^a-z])copilot/.test(x))s='copilot';else if(/deepseek/.test(x))s='deepseek';
  else if(/grok|xai/.test(x))s='grok';else if(/meta\.ai|metaai/.test(x))s='metaai';else if(/you\.com|phind/.test(x))s='ai_lain';
  else if(/bing\.com|(^|[^a-z])bing/.test(x))s='bing';else if(/duckduckgo/.test(x))s='duckduckgo';
  else if(/search\.yahoo|(^|[^a-z])yahoo/.test(x))s='yahoo';else if(/google\./.test(r)||/^google/.test(utm))s='google';
  else{
    try{if(r&&new URL(r).hostname!==location.hostname)s='luar';}catch(e){}
    if(REFBY&&localStorage.getItem('cobaSrc')==='ref:'+REFBY)s='';
  }
  /* ?from=seo adalah bukti lintas-halaman; sumber aslinya tetap di seoAttr. */
  if(q.get('from')==='seo'){try{var a=JSON.parse(localStorage.getItem('seoAttr')||'null');if(a&&a.src)s=a.src;}catch(e){}}
  if(s){localStorage.setItem('cobaSrc',s);return s;}
  return localStorage.getItem('cobaSrc')||'';
}catch(e){return '';}})();
trk('pv',SUMBER?{src:SUMBER}:{});

/* ── Apa yang sebenarnya dikerjakan pengunjung sebelum modul jadi ──
   Antara 'pv' dan 'ok' selama ini kosong sama sekali: tidak ketahuan orang
   menggulir sampai borang lalu mundur, berhenti di kolom tertentu, atau
   cuma melihat-lihat di kepala halaman. Tiga hal yang dicatat: sejauh mana
   halaman dicapai, kolom mana yang sudah terisi, dan pesan galat mana yang
   menghentikan mereka. */
(function(){
  var sudah={};
  function sekali(ev,m,kunci){ if(sudah[kunci])return; sudah[kunci]=1; trk(ev,m); }

  /* 1. Kedalaman — memakai patokan bernama, bukan persen. "Sampai 60% halaman"
        tidak berarti apa-apa; "sampai borang" dan "sampai tombol" berarti. */
  var PATOKAN=[['borang','form'],['tombol','btnGo']];
  var nunggu=false;
  /* Apakah patokan itu tercapai karena guru MENGGULIR, atau karena kebetulan
     sudah terlihat begitu halaman terbuka?

     Bedanya menjadi penting sejak borang meringkas diri untuk pendatang SEO:
     borang yang tinggal tiga kolom muat satu layar, dan seoSambut() menggulir
     halaman ke pita sambutan dengan sendirinya. Akibatnya "sampai borang" dan
     "sampai tombol" ikut tercatat tanpa guru menyentuh apa pun — jejak di
     /admin tampak seperti orang yang membaca seluruh borang lalu mengurungkan
     niat, padahal ia baru saja mendarat. Penanda yang menyesatkan lebih buruk
     daripada tidak ada penanda.

     Sentuhan nyata (gulir jari, roda tetikus, tombol papan ketik) menjadi
     pembedanya; gulir otomatis kita sendiri tidak memicu satu pun dari ini. */
  var disentuh=false;
  ['wheel','touchstart','keydown','pointerdown'].forEach(function(ev){
    addEventListener(ev,function(){disentuh=true;},{passive:true,once:true});
  });
  function periksaDalam(){
    nunggu=false;
    var batas=window.scrollY+window.innerHeight;
    for(var i=0;i<PATOKAN.length;i++){
      var e=$(PATOKAN[i][1]); if(!e||!e.offsetHeight)continue;
      var atas=e.getBoundingClientRect().top+window.scrollY;
      if(atas<=batas) sekali('lihat',disentuh?{t:PATOKAN[i][0]}:{t:PATOKAN[i][0],muat:1},'d'+PATOKAN[i][0]);
    }
  }
  addEventListener('scroll',function(){if(!nunggu){nunggu=true;requestAnimationFrame(periksaDalam);}},{passive:true});
  addEventListener('resize',periksaDalam,{passive:true});
  periksaDalam();

  /* 2. Kolom yang sudah terisi. Diperiksa lewat satu pendengar di dokumen,
        bukan dipasang per kolom — pilihan kelas/mapel/materi dibuat ulang
        tiap ganti jenjang, jadi pendengar yang menempel akan hilang. */
  var KOLOM=[
    ['nama',    function(){return ($('fNama')||{}).value;}],
    ['jenjang', function(){return ($('fInti')||{}).value;}],
    ['status',  function(){return window._stDipilih;}],
    ['sekolah', function(){return ($('fSekolah')||{}).value;}],
    ['kelas',   function(){return ($('fKelas')||{}).value;}],
    ['mapel',   function(){return ($('fMapel')||{}).value;}],
    ['materi',  function(){var a=$('fMateri'),b=$('fMateriLain');
                           return (b&&b.offsetHeight?b.value:(a||{}).value);}],
  ];
  function periksaKolom(){
    sekali('borang',{t:'mulai'},'bmulai');
    for(var i=0;i<KOLOM.length;i++){
      var v=KOLOM[i][1](); if(!v||!String(v).trim())continue;
      sekali('borang',{t:KOLOM[i][0]},'b'+KOLOM[i][0]);
    }
  }
  ['input','change','click'].forEach(function(t){
    document.addEventListener(t,function(e){
      if(e.target&&e.target.closest&&e.target.closest('#form')) periksaKolom();
    },true);
  });

  /* 3. Pesan galat yang muncul. Diawasi lewat perubahan isi #galat, bukan
        ditempel di sembilan cabang mulai() satu per satu — cabang baru nanti
        ikut terpantau sendiri tanpa perlu diingat. */
  var g=$('galat');
  if(g&&window.MutationObserver){
    new MutationObserver(function(){
      if(g.style.display==='none')return;
      if(g.className==='gk')return;   // kartu gagal menyusun punya peristiwanya sendiri (gagalkartu/ramai)
      var t=(g.textContent||'').replace(/\s+/g,' ').trim();
      if(!t)return;
      /* Dahulu 60 huruf. Peringatan gabungan ("Tinggal 3 isian: nama lengkap ·
         status sekolah · nomor & kota sekolah") melewati batas itu, sehingga
         kolom yang disebut TERAKHIR selalu terpotong dan tak pernah terhitung. */
      trk('galat',{p:t.slice(0,160)});
    }).observe(g,{childList:true,characterData:true,subtree:true});
  }
  var bg=$('btnGo');
  if(bg)bg.addEventListener('click',function(){trk('borang',{t:'kirim'});});
  /* Label tombol dan penanda kolom mengikuti isi borang secara langsung, jadi
     guru tahu sisa isiannya SEBELUM menekan — bukan sesudah ditolak. Satu
     penyimak di wadah borang menangkap seluruh kolom sekaligus, termasuk kolom
     yang baru digambar kemudian (chip status, materi, hambatan). */
  var wadah=$('form');
  if(wadah){
    ['input','change','click'].forEach(function(ev){
      wadah.addEventListener(ev,function(){setTimeout(sinkronLabelGo,0);},true);
    });
  }
})();

var TERSEDIA=[];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
/* Menjodohkan & esai LKPD (mapel bahasa asing — lihat rapikanLkpdBahasa di lib/resep.js).
   Kolom kanan sudah diacak server; kuncinya dicetak bersama kunci bank soal. */
function lkJodohHtml(Lk,tbl){var J=Lk&&Lk.jodoh;if(!J||!(J.kiri||[]).length||(J.kanan||[]).length!==J.kiri.length)return '';
  var rows=[['No','Kolom kiri','Jawaban','','Kolom kanan']].concat(J.kiri.map(function(k,i){return [String(i+1),k,' ',String.fromCharCode(65+i),J.kanan[i]];}));
  return '<p><b>Menjodohkan:</b> Jodohkan kolom kiri dengan kolom kanan. Tuliskan huruf pasangannya pada kolom Jawaban.</p>'
   +(tbl?tbl(rows,true):'<table class="qtab"><tr>'+rows[0].map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'
     +rows.slice(1).map(function(r){return '<tr>'+r.map(function(x,j){return '<td'+(j===0||j===3?' style="text-align:center'+(j===3?';font-weight:bold':'')+'"':'')+'>'+(x===' '?'&nbsp;':esc(x))+'</td>';}).join('')+'</tr>';}).join('')+'</table>');}
function lkEsaiHtml(Lk){var E=(Lk&&Lk.esai)||[];if(!E.length)return '';
  return '<p><b>Esai:</b></p><ol>'+E.map(function(q){return '<li>'+esc(q)+'<br><span style="color:#8a958c">.................................................................................................<br>.................................................................................................</span></li>';}).join('')+'</ol>';}
function lkJodohKunci(Lk){var J=Lk&&Lk.jodoh;return J&&(J.kunci||[]).length?J.kunci.map(function(k,i){return (i+1)+'. '+esc(k);}).join(' · '):'';}
/* Panca Cinta layak dicetak hanya bila ADA ISINYA. Memeriksa panjang array
   saja tidak cukup: lima butir kosong tetap menghasilkan tabel lima baris
   hampa, dan tabel hampa di modul madrasah lebih buruk daripada tidak ada
   tabel — ia tampak seperti lampiran yang gagal dicetak. */
function adaPanca(d){return (Array.isArray(d&&d.pancaCinta)?d.pancaCinta:[]).some(function(w){
  var t=typeof w==='string'?w:(w&&w.wujud);return typeof t==='string'&&t.trim().length>0;});}
/* MATERI INSERSI KBC di bagian depan (B. Komponen Inti, sesudah identifikasi
   materi) — letak yang dipakai perangkat KBC Kemenag. Dulu tabel ini menumpang
   di halaman ATP di belakang, dan guru madrasah tidak menemukannya. */
var NAMA_CINTA=['Cinta Allah dan Rasul-Nya','Cinta Ilmu','Cinta Lingkungan','Cinta Diri dan Sesama','Cinta Tanah Air'];
function wujudCinta(w){return typeof w==='string'?w:(w&&w.wujud||'');}
function insersiHtml(d){if(!adaPanca(d))return '';
  return '<p><b>Materi Insersi KBC — Integrasi Panca Cinta:</b></p><table class="t">'+d.pancaCinta.map(function(w,i){return '<tr><td class="l">'+(i+1)+'. '+NAMA_CINTA[i]+'</td><td>'+esc(wujudCinta(w))+'</td></tr>';}).join('')+'</table>';}
function low(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim()}

function isiJenjang(){
  // nilai option = jenjang dasar (kurikulum & API) · data-st = status ·
  // data-pfx = awalan kolom sekolah · data-yys = baris yayasan default di kop
  function op(j,st,label,sel,pfx,yys,lg){
    return '<option value="'+j+'" data-st="'+st+'"'
      +(pfx?' data-pfx="'+pfx+'"':'')+(yys?' data-yys="'+yys+'"':'')+(lg?' data-lg="'+lg+'"':'')
      +(sel?' selected':'')+'>'+label+'</option>';
  }
  var h='<optgroup label=" Sekolah Negeri">'
   +op('TK','n','TK Negeri (Pembina)')+op('SD','n','SD Negeri')+op('SMP','n','SMP Negeri')+op('SMA','n','SMA Negeri')+op('SMK','n','SMK Negeri')
   +'</optgroup>'
   +'<optgroup label=" Madrasah (Kemenag)">'
   +op('RA','s','RA')+op('MI','n','MIN (Negeri)')+op('MI','s','MI Swasta')
   +op('MTs','n','MTsN (Negeri)')+op('MTs','s','MTs Swasta',true)
   +op('MA','n','MAN (Negeri)')+op('MA','s','MA Swasta')
   /* MAK — Madrasah Aliyah Kejuruan (6 Nov 2026): kop Kemenag + mapel kejuruan */
   +op('MAK','n','MAKN (Negeri)')+op('MAK','s','MAK Swasta')
   +'</optgroup>'
   +'<optgroup label="️ Muhammadiyah — Aisyiyah">'
   +op('PAUD','a','PAUD Aisyiyah')+op('TK','a','TK Aisyiyah (ABA)')
   +op('SD','m','SD Muhammadiyah')+op('SMP','m','SMP Muhammadiyah')+op('SMA','m','SMA Muhammadiyah')+op('SMK','m','SMK Muhammadiyah')
   +op('MI','m','MI Muhammadiyah')+op('MTs','m','MTs Muhammadiyah')+op('MA','m','MA Muhammadiyah')
   +'</optgroup>'
   +'<optgroup label=" TK/PAUD Yayasan Populer">'
   +op('TK','s','TK Pertiwi',false,'TK Pertiwi','Yayasan Pertiwi')
   +op('TK','s','TK Dharma Wanita',false,'TK Dharma Wanita','Dharma Wanita Persatuan')
   +op('TK','s','TK Kemala Bhayangkari',false,'TK Kemala Bhayangkari','Yayasan Kemala Bhayangkari')
   +op('TK','s','TK Kartika (Persit)',false,'TK Kartika','Yayasan Kartika Jaya')
   +op('TK','s','TK Muslimat NU',false,'TK Muslimat NU','Muslimat Nahdlatul Ulama','/img/logo-nu.png')
   +op('TK','s','TK PGRI',false,'TK PGRI','Yayasan Pembina Lembaga Pendidikan PGRI')
   +'</optgroup>'
   +'<optgroup label=" Islam Terpadu & Ma\u2019arif NU">'
   +op('TK','s','TKIT (Islam Terpadu)',false,'TKIT','','/img/logo-jsit.png')
   +op('SD','s','SDIT (Islam Terpadu)',false,'SDIT','','/img/logo-jsit.png')
   +op('SMP','s','SMPIT (Islam Terpadu)',false,'SMPIT','','/img/logo-jsit.png')
   +op('SMA','s','SMAIT (Islam Terpadu)',false,'SMAIT','','/img/logo-jsit.png')
   +op('SMK','s','SMKIT (Islam Terpadu)',false,'SMKIT','','/img/logo-jsit.png')
   +op('RA','s','RA Muslimat NU',false,'RA Muslimat NU','Muslimat Nahdlatul Ulama','/img/logo-nu.png')
   +op('MI','s','MI Ma\u2019arif NU',false,'MI Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +op('MTs','s','MTs Ma\u2019arif NU',false,'MTs Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +op('MA','s','MA Ma\u2019arif NU',false,'MA Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +op('SD','s','SD Ma\u2019arif NU',false,'SD Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +op('SMP','s','SMP Ma\u2019arif NU',false,'SMP Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +op('SMA','s','SMA Ma\u2019arif NU',false,'SMA Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +op('SMK','s','SMK Ma\u2019arif NU',false,'SMK Ma\u2019arif NU','Lembaga Pendidikan Ma\u2019arif Nahdlatul Ulama','/img/logo-maarif.png')
   +'</optgroup>'
   +'<optgroup label=" Swasta / Yayasan Lain">'
   +op('TK','s','TK (yayasan lain)')+op('PAUD','s','PAUD')
   +op('SD','s','SD Swasta')+op('SMP','s','SMP Swasta')+op('SMA','s','SMA Swasta')+op('SMK','s','SMK Swasta')
   +'</optgroup>'
   +'<optgroup label=" SLB — Pendidikan Khusus">'
   +op('SDLB','n','SDLB Negeri',false,'SLB Negeri')+op('SDLB','s','SDLB Swasta',false,'SLB')
   +op('SMPLB','n','SMPLB Negeri',false,'SLB Negeri')+op('SMPLB','s','SMPLB Swasta',false,'SLB')
   +op('SMALB','n','SMALB Negeri',false,'SLB Negeri')+op('SMALB','s','SMALB Swasta',false,'SLB')
   +op('TKLB','n','TKLB Negeri',false,'SLB Negeri')+op('TKLB','s','TKLB Swasta',false,'SLB')
   +'</optgroup>'
   +'<optgroup label=" Pendidikan Kesetaraan (PKBM / SKB)">'
   +op('Paket A','s','Paket A PKBM (setara SD)',false,'PKBM','Pendidikan Kesetaraan — Dinas Pendidikan')
   +op('Paket A','n','Paket A SKB (Negeri)',false,'SPNF SKB')
   +op('Paket B','s','Paket B PKBM (setara SMP)',false,'PKBM','Pendidikan Kesetaraan — Dinas Pendidikan')
   +op('Paket B','n','Paket B SKB (Negeri)',false,'SPNF SKB')
   +op('Paket C','s','Paket C PKBM (setara SMA)',false,'PKBM','Pendidikan Kesetaraan — Dinas Pendidikan')
   +op('Paket C','n','Paket C SKB (Negeri)',false,'SPNF SKB')
   +'</optgroup>';
  $('fJenjang').innerHTML=h;
  isiInti(); // mulai kosong: user memilih jenjang secara sadar
  isiMapel();
}
/* Dropdown dua-langkah: jenjang inti dulu, lalu status/yayasan — select master
   #fJenjang tetap jadi sumber kebenaran (kop, logo, kurikulum membacanya). */
var INTI=[['PAUD',' PAUD'],['TK',' TK'],['RA',' RA'],['SD',' SD'],['MI',' MI'],['SMP',' SMP'],['MTs',' MTs'],['SMA',' SMA'],['MA',' MA'],['SMK',' SMK'],['MAK',' MAK'],['Paket A',' Paket A'],['Paket B',' Paket B'],['Paket C',' Paket C'],['SDLB',' SDLB'],['SMPLB',' SMPLB'],['SMALB',' SMALB'],['TKLB',' TKLB']];
function isiInti(){
  var el=$('fInti');if(!el)return;
  el.innerHTML='<option value="" disabled selected hidden>PAUD/TK/SD/MI/SMP/MTs/SMA/SMK/MA/MAK/SLB/Paket</option>'
    +INTI.map(function(x){return '<option value="'+x[0]+'">'+x[1]+'</option>';}).join('');
  $('fStatus').innerHTML='<option value="" disabled selected hidden>— pilih jenjang dulu —</option>';
}
function pilihInti(){
  var v=$('fInti').value,os=$('fJenjang').options;
  if(!v)return;
  window._intiSebelum=v;
  // GANTI JENJANG = pilihan status/yayasan DIBUANG — tidak ada yang dipilihkan
  // otomatis di jenjang baru (mis. pindah ke MA jangan tiba-tiba "Ma'arif NU");
  // gerbang mengunci lagi sampai guru memilih sendiri
  window._cabang=null;
  window._stDipilih=false;
  var first=-1,daftar=[];
  for(var i=0;i<os.length;i++){
    if(os[i].value!==v)continue;
    if(first<0)first=i;
    daftar.push(i);
  }
  // urutan opsi: Negeri → Swasta polos → yayasan/ormas (urutan asal dipertahankan)
  var bobot=function(i2){var o2=os[i2],st2=o2.getAttribute('data-st')||'s';
    if(st2==='n')return 0;
    if(st2==='s'&&!o2.getAttribute('data-pfx')&&!o2.getAttribute('data-yys'))return 1;
    return 2;};
  daftar.sort(function(a,b){var d=bobot(a)-bobot(b);return d!==0?d:a-b;});
  $('fStatus').innerHTML=daftar.map(function(i2){return '<option value="'+i2+'">'+esc(os[i2].text.trim())+'</option>';}).join('');
  if(first<0)return;
  $('fJenjang').selectedIndex=first; // varian dasar untuk daftar mapel/kelas
  $('fStatus').value='';             // tak ada chip menyala sebelum guru memilih
  gambarChips();
  isiMapel();
}
/* ukuran judul sampul menurut panjang teks & kata terpanjangnya (kata panjang
   seperti "Sehari-hari" memaksa pindah baris lebih cepat). dasar = em ukuran
   maksimum gaya tsb; hasil turun bertingkat untuk judul yang makin panjang */
/* NAMA PENYUSUN DI SAMPUL SELALU SATU BARIS (pemilik, 17 Nov 2026 — sampul
   Word: "Yulianto Wahyu Saputra, S.Pd." terlipat dua baris). Nama sampai 20
   huruf memakai ukuran penuh; lebih panjang mengecil sebanding panjangnya
   (paling kecil 55%), dan tidak boleh dilipat. Sampul Word adalah gambar
   dari sampul layar ini, jadi aturan yang sama berlaku di berkasnya. */
function gayaNama(nama,dasar){
  var n=String(nama||'').trim().length;
  var f=n<=20?1:Math.max(0.55,20/n);
  return 'font-size:'+(dasar*f).toFixed(2)+'em;white-space:nowrap';
}
function ukuranJudul(teks,dasar){
  var t=(teks||'').trim(),n=t.length;
  var kataMaks=t.split(/\s+/).reduce(function(a,k){return Math.max(a,k.length);},0);
  var f=n<=14?1:(n<=24?0.82:(n<=40?0.68:0.56));
  if(kataMaks>=12)f=Math.min(f,0.68); // ada kata sangat panjang → jangan besar-besar
  return +(dasar*f).toFixed(2);
}
/* label chip = teks pilihan tanpa awalan jenjang: 'SD Muhammadiyah' → 'Muhammadiyah' */
function labelStatus(t,j){
  var x=(t||'').trim(),m;
  m=x.match(/^[A-Za-z]+IT\s*\((.+)\)$/); if(m)return m[1];
  m=x.match(/^(MIN|MTsN|MAN)\s*\((.+)\)$/i); if(m)return m[2];
  x=x.replace(new RegExp('^'+j.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*','i'),'').trim();
  x=x.replace(/^\((.+)\)$/,'$1');
  return x||'Umum';
}
/* pintasan dari jenjang reguler ke padanan SLB / kesetaraannya — guru cukup
   menekan chip, tak perlu tahu SLB/PKBM ada di dropdown jenjang */
var KE_SLB={TK:'TKLB',SD:'SDLB',SMP:'SMPLB',SMA:'SMALB'};
var KE_PAKET={SD:'Paket A',SMP:'Paket B',SMA:'Paket C'};
/* MADRASAH DUA ARAH — pintasan yang paling sering dibutuhkan, dan satu-satunya
   padanan jenjang yang dahulu tidak punya chip.

   Guru MI melapor lewat WA: "nama sekolahnya bukan SD tapi MIN". MI dan MIN
   sudah lama lengkap di dropdown jenjang; yang tidak ada adalah JALAN
   MENYEBERANG dari tempat ia berdiri. Ia mendarat di SD — dari hub SEO
   "modul ajar IPAS kelas 4", dari kebiasaan menyebut jenjangnya SD, atau
   sekadar karena SD lebih dulu di daftar — lalu melihat awalan kop tertulis
   SD dan menyimpulkan madrasahnya tidak dilayani.

   Padanannya persis: RATK, MISD, MTsSMP, MASMA. Kelas dan sebagian besar
   mapelnya sama, jadi pilihan guru selamat menyeberang — IPAS kelas IV di SD
   tetap IPAS kelas IV di MI. Yang berubah kurikulum keagamaannya, kop, dan
   awalan nama sekolahnya: MIN untuk yang negeri.

   Dua arah, bukan satu. Yang terlanjur di SD perlu menyeberang ke MI; yang
   terlanjur di MI perlu jalan pulang yang sama mudahnya. */
var KE_MADRASAH={TK:'RA',SD:'MI',SMP:'MTs',SMA:'MA',SMK:'MAK',RA:'TK',MI:'SD',MTs:'SMP',MA:'SMA',MAK:'SMK'};
var IKON_JENJANG={RA:'\uD83D\uDD4C',MI:'\uD83D\uDD4C',MTs:'\uD83D\uDD4C',MA:'\uD83D\uDD4C',MAK:'\uD83D\uDD4C',SMK:'\uD83C\uDFEB',
  TK:'\uD83C\uDFEB',SD:'\uD83C\uDFEB',SMP:'\uD83C\uDFEB',SMA:'\uD83C\uDFEB'};
function keJenjangLain(v){
  var el=$('fInti');if(!el)return;
  el.value=v;
  trk('kejenjang',{v:v});
  pilihInti();
}
/* Chip status DUA TAHAP: tahap 1 = Negeri | Swasta/Yayasan; tahap 2 (hanya bila
   memilih swasta & variannya lebih dari satu) = daftar yayasan/jaringan, generik
   ("Yayasan lain / mandiri") selalu paling akhir — supaya guru ormas pasti
   melewati pilihan spesifiknya dulu. Aturan matang:
   - cabang yang tak punya varian tidak digambar (PAUD/RA tanpa Negeri);
   - satu-satunya cabang → langsung daftar yayasan (tanpa tahap 1);
   - cabang berisi SATU varian → ketukan itu langsung final (SLB Swasta, SKB/PKBM);
   - keadaan setengah-memilih: _stDipilih false sampai pilihan final. */
function cabangDari(o){return ((o.getAttribute('data-st')||'s')==='n')?'n':'s';}
function pilihCabang(){
  window._cabang='s';
  window._stDipilih=false;$('fStatus').value='';
  trk('cabang',{v:'s'});
  gambarChips();isiMapel();
}
function gambarChips(){
  var box=$('stChips'),sel=$('fStatus');if(!box||!sel)return;
  var j=$('fInti')?$('fInti').value:'';
  var os=$('fJenjang').options;
  var idxs=[].map.call(sel.options,function(o){return parseInt(o.value,10);}).filter(function(x){return !isNaN(x);});
  var neg=idxs.filter(function(i){return cabangDari(os[i])==='n';});
  var swa=idxs.filter(function(i){return cabangDari(os[i])!=='n';});
  var generik=function(i){var o=os[i];return (o.getAttribute('data-st')||'s')==='s'&&!o.getAttribute('data-pfx')&&!o.getAttribute('data-yys');};
  swa.sort(function(a,b){return (generik(a)?1:0)-(generik(b)?1:0)||a-b;});
  var pilihIdx=window._stDipilih?parseInt(sel.value,10):NaN;
  var cab=(!isNaN(pilihIdx))?cabangDari(os[pilihIdx]):(window._cabang||null);
  var datar=!neg.length; // satu cabang saja → daftar yayasan langsung di baris utama
  var chipY=function(i){
    var lbl=generik(i)&&swa.length>1?'Yayasan lain / mandiri':labelStatus(os[i].text.trim(),j);
    var on=!isNaN(pilihIdx)&&i===pilihIdx;
    return '<button type="button" class="'+(on?'on':'')+'" onclick="pilihStatus(\''+i+'\')">'+esc(lbl)+'</button>';
  };
  var h='';
  if(neg.length)h+='<button type="button" class="'+(cab==='n'?'on':'')+'" onclick="pilihStatus(\''+neg[0]+'\')">'+esc(labelStatus(os[neg[0]].text.trim(),j))+'</button>';
  if(swa.length===1&&!datar)h+=chipY(swa[0]);
  else if(swa.length>1&&!datar)h+='<button type="button" class="'+(cab==='s'?'on':'')+'" onclick="pilihCabang()">Swasta / Yayasan</button>';
  else if(datar)h+=swa.map(chipY).join('');
  /* Madrasah lebih dulu daripada SLB/PKBM: ia padanan yang paling sering
     dicari, dan guru yang salah jenjang justru yang paling perlu
     melihatnya tanpa mencari. */
  if(KE_MADRASAH[j])h+='<button type="button" onclick="keJenjangLain(\''+KE_MADRASAH[j]+'\')">'
    +(IKON_JENJANG[KE_MADRASAH[j]]||'')+' '+esc(KE_MADRASAH[j])+'</button>';
  if(KE_SLB[j])h+='<button type="button" onclick="keJenjangLain(\''+KE_SLB[j]+'\')"> SLB</button>';
  if(KE_PAKET[j])h+='<button type="button" onclick="keJenjangLain(\''+KE_PAKET[j]+'\')"> PKBM</button>';
  box.innerHTML=h;
  // tahap 2
  var yw=$('ywWrap'),yb=$('ywChips');
  var tampil=!datar&&swa.length>1&&cab==='s';
  if(yw)yw.style.display=tampil?'block':'none';
  if(yb)yb.innerHTML=tampil?swa.map(chipY).join(''):'';
  // WAJIB menuntaskan status dulu: selama belum FINAL (belum pilih apa pun,
  // atau baru sampai "Swasta / Yayasan"), kolom di bawah terkunci
  var tunggu=!window._stDipilih;
  document.body.classList.toggle('tunggu-yys',tunggu);
  if(window._kilatAktif){setTimeout(function(){try{kilatSegar();}catch(e){}},0);}
  if(window._seoRapi){setTimeout(function(){try{rapiSegar();}catch(e){}},0);}
  var yh=$('ywHint');
  if(yh){
    yh.style.display=tunggu?'':'none';
    if(tunggu)yh.innerHTML=tampil
      ?' Pilih <b>yayasanmu</b> dulu — kolom di bawah terbuka setelah itu. Tidak ada di daftar? Ketuk <b>Yayasan lain / mandiri</b>.'
      :(j?' Pilih <b>status sekolahmu</b> dulu (Negeri / Swasta) — kolom di bawah terbuka setelah itu.'
         :' Pilih <b>jenjang</b> dan status sekolahmu dulu — kolom di bawah terbuka setelah itu.');
  }
  aturKunciSek();
}
function pilihStatus(v){
  window._stDipilih=true;
  window._cabang=null; // pilihan final — cabang diturunkan dari pilihan
  $('fStatus').value=v;
  terapkanStatus();
  trk('status',{v:v});
}
function terapkanStatus(){
  var i=parseInt($('fStatus').value,10);
  if(!isNaN(i)){$('fJenjang').selectedIndex=i;isiMapel();}
  gambarChips();
}
function sinkronDua(){
  var m=$('fJenjang'),o=m.selectedOptions[0];
  if(!o||!$('fInti'))return;
  window._stDipilih=true; // jalur pemulihan riwayat — status sudah pernah dipilih
  window._intiSebelum=o.value;
  $('fInti').value=o.value;
  var os=m.options,h='';
  for(var i=0;i<os.length;i++){if(os[i].value===o.value)h+='<option value="'+i+'">'+esc(os[i].text.trim())+'</option>';}
  $('fStatus').innerHTML=h;
  $('fStatus').value=String(m.selectedIndex);
  gambarChips();
}
function stSek(){var o=$('fJenjang').selectedOptions[0];return o?(o.getAttribute('data-st')||'s'):'s';}
function pilihJenjang(j,st,pfk){
  var os=$('fJenjang').options,i,ok=false;
  for(i=0;i<os.length&&!ok;i++){if(os[i].value===j&&os[i].getAttribute('data-st')===st&&(os[i].getAttribute('data-pfx')||'')===(pfk||'')){$('fJenjang').selectedIndex=i;ok=true;}}
  if(!ok)for(i=0;i<os.length&&!ok;i++){if(os[i].value===j&&os[i].getAttribute('data-st')===st){$('fJenjang').selectedIndex=i;ok=true;}}
  if(!ok)$('fJenjang').value=j;
  sinkronDua();
  try{aturTATier();}catch(e){}   // madrasah  sekolah: pilihan tahun & keterangannya ikut
}
function awalanSek(){
  var o=$('fJenjang').selectedOptions[0];
  if(!window._stDipilih) return $('fJenjang').value; // status belum dipilih → awalan netral tanpa "Negeri"
  if(o&&o.getAttribute('data-pfx')) return o.getAttribute('data-pfx');
  var j=$('fJenjang').value, st=stSek();
  if(st==='m') return j+' Muhammadiyah';
  if(st==='a') return j+' Aisyiyah';
  if(st==='n') return /^(MI|MTs|MA|MAK)$/.test(j)?(j==='MTs'?'MTsN':(j==='MI'?'MIN':(j==='MAK'?'MAKN':'MAN'))):(j+' Negeri');
  return j;
}
// 'Aisyiyah ikut Muhammadiyah: Kurikulum ISMUBA 2024 berlaku untuk sekolah keduanya
function isMuh(){return stSek()==='m' || stSek()==='a' || /muhammadiyah|aisyiyah/i.test($('fSekolah').value||'');}
/* ISMUBA HANYA UNTUK MAPEL ISMUBA (pemilik, 31 Okt 2026). Di sekolah
   Muhammadiyah, Kurikulum ISMUBA 2024 hanya mengatur Al-Islam (termasuk
   Al-Qur'an-Hadis & Praktik Ibadah), Kemuhammadiyahan, dan Bahasa Arab;
   Matematika, IPA, dll. tetap Kurikulum Merdeka. Label sampul/identitas dulu
   memakai nama sekolah saja sehingga semua mapel dicap "Kurikulum ISMUBA".
   Bahasa Arab di madrasah mengikuti KMA (Kemenag), bukan ISMUBA. */
function mapelIsmuba(mapel,mad){
  var m=String(mapel||'');
  return /al.?islam|kemuhammadiyahan|praktik ibadah|qur.?an dan hadis|ismuba/i.test(m)||(!mad&&/bahasa arab/i.test(m));
}
function isIT(){var o=$('fJenjang').selectedOptions[0];return !!(o&&/^(TKIT|SDIT|SMPIT|SMAIT|SMKIT)$/.test(o.getAttribute('data-pfx')||''));}
/* SLB — pendidikan khusus: jenis hambatan jadi bagian identitas modul */
function isSLB(j){return /^(TKLB|SDLB|SMPLB|SMALB)$/.test(j||'');}
var HAMBATAN=['Tunanetra','Tunarungu','Tunagrahita','Tunadaksa','Autis'];
var PKH_PETA={Tunanetra:'Orientasi dan Mobilitas',Tunarungu:'Pengembangan Komunikasi, Persepsi Bunyi, dan Irama (PKPBI)',Tunagrahita:'Bina Diri',Tunadaksa:'Bina Gerak',Autis:'Pengembangan Komunikasi, Interaksi Sosial, dan Perilaku'};
var PKH_SEMUA=Object.keys(PKH_PETA).map(function(k){return PKH_PETA[k];});
function gambarHambatan(){
  var w=$('hbWrap'),box=$('hbChips');if(!w||!box)return;
  var slb=isSLB($('fJenjang').value);
  w.style.display=slb?'block':'none';
  // selama hambatan belum dipilih, kolom di bawahnya diredupkan — supaya mata
  // guru berhenti di chip hambatan, bukan terus turun ke daftar mapel yang
  // (memang) belum memuat mapel kekhususan
  var tungguHb=slb&&!window._hambatan;
  var hh=$('hbHint');if(hh)hh.style.display=tungguHb?'':'none';
  document.body.classList.toggle('tunggu-hb',tungguHb);
  if(!slb)return;
  box.innerHTML=HAMBATAN.map(function(hh){
    return '<button type="button" class="'+(window._hambatan===hh?'on':'')+'" onclick="pilihHambatan(\''+hh+'\')">'+hh+'</button>';
  }).join('');
}
function pilihHambatan(v){window._hambatan=v;trk('hambatan',{v:v});gambarHambatan();isiMapel();}
function isNU(){var o=$('fJenjang').selectedOptions[0];
  var t=((o&&o.getAttribute('data-pfx'))||'')+' '+((o&&o.getAttribute('data-yys'))||'')+' '+($('fSekolah').value||'')+' '+YAYASAN;
  return /nahdlatul|ma.?arif|muslimat/i.test(t);}
function isiMapel(){
  // belum memilih jenjang → semua turunan menunggu dengan rapi
  if($('fInti')&&!$('fInti').value){
    $('fMapel').innerHTML='<option value="" disabled selected>—</option>';
    $('fKelas').innerHTML='<option value="" disabled selected>—</option>';
    $('fMateri').innerHTML='<option value="" disabled selected>— pilih jenjang dulu —</option>';
    $('sekPrefix').textContent='';
    $('fSekolah').placeholder='Nama sekolah Anda';
    var lw0=$('logoWrap');if(lw0)lw0.style.display='none';
    var lbl0=$('lblSiap');if(lbl0)lbl0.textContent='';
    gambarChips();
    gambarHambatan();   // jangan tinggalkan gerbang SLB menyala saat jenjang dikosongkan
    return;
  }
  var j=$('fJenjang').value;
  var mapelSebelum=$('fMapel').value, kelasSebelum=$('fKelas').value;
  var ms=(window.mapelJenjang?window.mapelJenjang(j):[]);
  // RAZIA mapel khas ormas — tidak boleh tersesat ke sekolah lain, untuk SEMUA
  // jenjang & status. Yang berhak mendapatkannya kembali lewat penambahan
  // berstatus di bawah (Muhammadiyah/ISMUBA, SIT, NU).
  var madJ=/^(RA|MI|MTs|MA|MAK)$/.test(j);
  var slbJ=isSLB(j);
  ms=ms.filter(function(m){
    // Program Kebutuhan Khusus: hanya di SLB, dan hanya program yang sesuai
    // hambatan terpilih (sebelum memilih hambatan, kelimanya disembunyikan)
    if(PKH_SEMUA.indexOf(m)>=0)return slbJ&&m===PKH_PETA[window._hambatan];
    if(/^(Al-Islam|Pendidikan Al-Qur'an dan Hadis|Praktik Ibadah)$/.test(m))return isMuh()&&!madJ; // ISMUBA: sekolah persyarikatan, bukan madrasah
    if(m==='Kemuhammadiyahan')return isMuh();
    if(/^(Tahfidz Al-Qur'an|Bina Pribadi Islami \(BPI\))$/.test(m))return isIT();
    if(m==='Aswaja / Ke-NU-an')return isNU();
    if(m==='Bahasa Arab')return madJ||isMuh()||isIT();
    return true;
  });
  if(madJ && isMuh() && ms.indexOf('Kemuhammadiyahan')<0) ms.push('Kemuhammadiyahan');
  // Kurikulum ISMUBA 2024 (SK 221/SK/I.4/F/2024): Pendidikan Al-Islam menggantikan
  // PAI + mapel Qurdis & Praktik Ibadah; berlaku utk sekolah Muhammadiyah SD-SMK
  if(isMuh() && /^(SD|SMP|SMA|SMK)$/.test(j)){
    ms=ms.filter(function(m){return m!=='Pendidikan Agama Islam';});
    ['Al-Islam','Kemuhammadiyahan',"Pendidikan Al-Qur'an dan Hadis",'Praktik Ibadah','Bahasa Arab'].forEach(function(m){if(ms.indexOf(m)<0)ms.push(m);});
  }
  if(isIT() && /^(TK|SD|SMP|SMA|SMK)$/.test(j)){
    if(ms.indexOf("Tahfidz Al-Qur'an")<0) ms.push("Tahfidz Al-Qur'an");
    if(ms.indexOf('Bina Pribadi Islami (BPI)')<0) ms.push('Bina Pribadi Islami (BPI)');
  }
  // sekolah/madrasah NU (LP Ma'arif / Muslimat NU): mapel khas Aswaja / Ke-NU-an
  if(isNU() && /^(SD|SMP|SMA|SMK|MI|MTs|MA|MAK)$/.test(j) && ms.indexOf('Aswaja / Ke-NU-an')<0) ms.push('Aswaja / Ke-NU-an');
  // mapel TIDAK dipilihkan otomatis — pilihan lama dipertahankan hanya bila
  // guru memang sudah pernah memilihnya sendiri
  /* 50 mapel kejuruan SMK dikelompokkan sendiri dan diurutkan abjad — tercampur
     dengan mapel umum dalam urutan pemasangannya, guru Kehutanan harus
     menggulir 60-an pilihan untuk menemukan mapelnya */
  /* Konsentrasi Keahlian kelas XI–XII (window.KONSENTRASI_SMK) juga kelompok
     sendiri — tercampur ke "umum", guru Kuliner kelas XI tak menemukannya */
  var KON=window.KONSENTRASI_SMK||[];
  var urutAbjad=function(a,b){return a.localeCompare(b,'id');};
  var umumM=ms.filter(function(m){return !/^Dasar-dasar /.test(m)&&KON.indexOf(m)<0;}),
      kejM=ms.filter(function(m){return /^Dasar-dasar /.test(m);}).sort(urutAbjad),
      konM=ms.filter(function(m){return KON.indexOf(m)>=0;}).sort(urutAbjad);
  var opsiM=function(a){return a.map(function(m){return '<option>'+esc(m)+'</option>'}).join('');};
  $('fMapel').innerHTML='<option value="" disabled selected hidden>— pilih mata pelajaran —</option>'
    +((kejM.length||konM.length)?'<optgroup label="Mata pelajaran umum">'+opsiM(umumM)+'</optgroup>'
      +(kejM.length?'<optgroup label="Kejuruan kelas X — Dasar-dasar Program Keahlian">'+opsiM(kejM)+'</optgroup>':'')
      +(konM.length?'<optgroup label="Kejuruan kelas XI–XII — Konsentrasi Keahlian">'+opsiM(konM)+'</optgroup>':''):opsiM(umumM))
    +'<option value="__lain__">️ Mapel lain — ketik sendiri (kejuruan SMK, mulok, dll.)</option>';
  if(mapelSebelum&&(ms.indexOf(mapelSebelum)>=0||mapelSebelum==='__lain__'))$('fMapel').value=mapelSebelum;
  var ks=(window.kelasJenjang?window.kelasJenjang(j):[]);
  $('fKelas').innerHTML=ks.map(function(k){return '<option>'+esc(k)+'</option>'}).join('');
  if(ks.indexOf(kelasSebelum)>=0)$('fKelas').value=kelasSebelum;
  $('sekPrefix').textContent=awalanSek();
  var st=stSek();
  var oJ=$('fJenjang').selectedOptions[0];
  $('fSekolah').placeholder=(st==='s'&&!(oJ&&oJ.getAttribute('data-pfx')))?'Harapan, kota/kecamatanmu':'1 (kota/kecamatanmu)';
  /* LOGO UNTUK SEMUA STATUS (guru SD Negeri, 6 Nov 2026: "tidak bisa upload
     logo"). Dulu kolomnya hanya tampil untuk swasta, sehingga panel
     "Yayasan & logo sekolah" terbuka KOSONG bagi sekolah negeri — padahal
     logoAkhir() sudah memakai logo unggahan untuk status apa pun. Nama
     yayasan tetap khusus swasta (kop negeri tidak punya baris yayasan). */
  var lw=$('logoWrap'); if(lw)lw.style.display='block';
  var yw=$('yysWrap'); if(yw)yw.style.display=(st==='s')?'':'none';
  var kj=$('kopOpsiJudul'); if(kj)kj.textContent=(st==='s')?'Yayasan & logo sekolah':'Logo sekolah';
  tampilKopPrev();
  gambarHambatan();
  gambarChips();
  isiMateri();
}
/* Awalan jenjang terkunci sebagai label di dalam kolom — user hanya mengetik
   sisa namanya. Ketikan awalan dobel (mis. "MTs" lagi padahal label sudah MTs,
   atau "SMP") dibuang senyap; singkatan ber-Negeri/Swasta diterjemahkan. */
var AW_NEGERI=/^\s*(MTSN|MAN|MIN|SDN|SMPN|SMAN|SMKN)\b[\s.\-]+/i;   // MAN 2 → Negeri 2
var AW_SWASTA=/^\s*(MAS|MIS)\b[\s.\-]+/i;                           // MIS …  → Swasta …
var AW_POLOS=/^\s*(MAKN|MAK|TKIT|SDIT|SMPIT|SMAIT|SMKIT|PKBM|SPNF|SKB|SDLB|SMPLB|SMALB|TKLB|SLB|MTS|MTs|SMP|SMA|SMK|PAUD|MA|MI|RA|SD|TK)\b[\s.\-]+/i; // MTs … → (dibuang)
var _sekLen=0,_muhSebelum=false;
function aturKunciSek(){
  var isi=(($('fSekolah')||{}).value||'').trim();
  var tunggu=!!window._stDipilih&&!isi; // sebelum status final, kunci tahap 1 yang berlaku
  document.body.classList.toggle('tunggu-sek',tunggu);
  var h=$('sekHint');if(h)h.style.display=tunggu?'':'none';
}
function sanitasiSekolah(){
  var f=$('fSekolah'), v=f.value||'', baru=v, ulang=true;
  while(ulang){
    ulang=false;
    if(AW_NEGERI.test(baru)){baru=baru.replace(AW_NEGERI,'Negeri ');ulang=true;}
    else if(AW_SWASTA.test(baru)){baru=baru.replace(AW_SWASTA,'Swasta ');ulang=true;}
    else if(AW_POLOS.test(baru)){baru=baru.replace(AW_POLOS,'');ulang=true;}
    else if(stSek()==='n'&&/^\s*Negeri\b[\s.\-]*/i.test(baru)){baru=baru.replace(/^\s*Negeri\b[\s.\-]*/i,'');ulang=true;}
    else if(stSek()==='s'&&/^\s*Swasta\b[\s.\-]*/i.test(baru)){baru=baru.replace(/^\s*Swasta\b[\s.\-]*/i,'');ulang=true;}
    else if(stSek()==='m'&&/^\s*Muhammadiyah\b[\s.\-]*/i.test(baru)){baru=baru.replace(/^\s*Muhammadiyah\b[\s.\-]*/i,'');ulang=true;}
    else if(stSek()==='a'&&/^\s*'?Aisyiyah\b[\s.\-]*/i.test(baru)){baru=baru.replace(/^\s*'?Aisyiyah\b[\s.\-]*/i,'');ulang=true;}
    else{
      var sisaAw=awalanSek().replace(/^\S+\s*/,'');
      if(sisaAw && baru.toLowerCase().indexOf(sisaAw.toLowerCase())===0 && /[\s.\-]/.test(baru.charAt(sisaAw.length)||' ')){
        baru=baru.slice(sisaAw.length).replace(/^[\s.\-]+/,'');ulang=true;
      }
    }
  }
  if(baru!==v) f.value=baru;
  // auto-lengkap "Muhammadiyah": ketik "Muh…" → sisa kata terisi & terseleksi
  var kini=f.value;
  if(kini.length>_sekLen && stSek()!=='m'){
    var m=kini.match(/(^|\s)(Muh[a-zA-Z]*)$/);
    if(m){
      var t=m[2], target='Muhammadiyah';
      if(t.length>=3 && t.length<target.length && target.toLowerCase().indexOf(t.toLowerCase())===0){
        var pos=kini.length;
        f.value=kini+target.slice(t.length);
        try{f.setSelectionRange(pos,f.value.length);}catch(e){}
      }
    }
  }
  _sekLen=f.value.length;
  tampilKopPrev();
  // status Muhammadiyah berubah → daftar mapel menyesuaikan (ISMUBA muncul/hilang)
  var muh=isMuh();
  if(muh!==_muhSebelum){_muhSebelum=muh;isiMapel();}
  aturKunciSek();
}
/* Kota diambil dari kolom sekolah: "1 Kota Anda" → kota = teks setelah nomor.
   Bila guru menulis nama (bukan nomor), kota dibiarkan kosong agar tempat pada
   lembar pengesahan tidak salah tebak. */
function kotaSek(){
  var r=($('fSekolah').value||'').trim();
  var m=r.match(/^\d+[a-z]?\s+(.{2,})$/i);
  return m?m[1].trim():'';
}
function sekolahLengkap(){
  var r=($('fSekolah').value||'').trim();
  // Profil Member Area adalah sumber kanonis sampai guru sengaja mengetik pada
  // kolom ini (handler oninput di atas melepas kuncinya).
  if(window._profilSekolahPaksa)return window._profilSekolahPaksa;
  /* _sekPaksa: nama sekolah yang dipulihkan saat mendarat dari jembatan
     webview→Chrome (borang masih kosong di browser baru). Begitu guru mengetik
     sekolahnya sendiri, isian borang yang menang — jadi tak ada sisa basi. */
  if(!r&&window._sekPaksa)return window._sekPaksa;
  return r ? (awalanSek()+' '+r) : '';
}
/* ---- Riwayat modul di perangkat ini (maks 12, terbaru di atas) ---- */
var RIWAYAT=(function(){try{return JSON.parse(localStorage.getItem('cobaRiwayat')||'[]')||[];}catch(e){return [];}})();
function simpanRiwayat(o){
  try{
    if(!o||!o.p||!o.p.materi)return;
    RIWAYAT=RIWAYAT.filter(function(x){return !(x.p&&x.p.materi===o.p.materi&&x.p.mapel===o.p.mapel&&x.p.jenjang===o.p.jenjang&&x.p.kelas===o.p.kelas);});
    RIWAYAT.unshift(o);
    RIWAYAT=RIWAYAT.slice(0,12);
    localStorage.setItem('cobaRiwayat',JSON.stringify(RIWAYAT));
  }catch(e){ // penuh → pangkas separuh lalu coba lagi
    try{RIWAYAT=RIWAYAT.slice(0,5);localStorage.setItem('cobaRiwayat',JSON.stringify(RIWAYAT));}catch(e2){}
  }
  tampilTombolRiwayat();
}
function tampilTombolRiwayat(){
  var b=$('btnRiwayat');if(!b)return;
  b.style.display=RIWAYAT.length?'block':'none';
  b.textContent=' Riwayat modul saya ('+RIWAYAT.length+')';
}
function waktuSingkat(t){
  try{var d=new Date(t);var BL=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return d.getDate()+' '+BL[d.getMonth()]+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}catch(e){return '';}
}
function togglRiwayat(){
  var p=$('rwPanel');if(!p)return;
  if(p.style.display==='block'){p.style.display='none';return;}
  var h='';
  RIWAYAT.forEach(function(o,i){
    var punya=klaimCocok(o.p);
    h+='<div class="rwit"><div class="rwtx"><b>'+esc(o.p.materi)+'</b>'
      +'<span>'+esc(o.p.mapel)+' · '+esc(o.p.jenjang)+' '+esc(o.p.kelas)+' · '+waktuSingkat(o.t)+(punya?' ·  milikmu':'')+'</span></div>'
      +'<button class="rwbuka" onclick="bukaRiwayat('+i+')">Buka</button></div>';
  });
  h+='<button class="rwhapus" onclick="hapusRiwayat()"> Bersihkan riwayat &amp; hasil di layar</button>';
  p.innerHTML=h;p.style.display='block';
  trk('riwayat',{n:RIWAYAT.length});
}
function bukaRiwayat(i){
  var o=RIWAYAT[i];if(!o)return;
  $('rwPanel').style.display='none';
  $('fNama').value=o.nama||'';
  if(o.p.jenjang){pilihJenjang(o.p.jenjang,o.st||'s',o.pfk||'');isiMapel();}
  if(o.sek){$('fSekolah').value=o.sek;sanitasiSekolah();}
  if(o.p.hambatan)window._hambatan=o.p.hambatan;
  gambarHambatan();
  pulihMapel(o.p.mapel);
  if(o.p.kelas)$('fKelas').value=o.p.kelas;
  if(o.p.semester&&$('fSemester'))$('fSemester').value=String(o.p.semester);
  isiMateri();
  pulihMateri(o.p.materi,o.p.bab);
  tampilKopPrev();
  $('hasil').style.display='block';
  render(o.j,o.p,o.nama);
}
function hapusRiwayat(){
  RIWAYAT=[];
  try{localStorage.removeItem('cobaRiwayat');localStorage.removeItem('cobaHasil');}catch(e){}
  $('rwPanel').style.display='none';
  $('hasil').style.display='none';
  var ed=$('edukasi');if(ed)ed.style.display='';
  window._lastR=null;
  tampilTombolRiwayat();
  try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){window.scrollTo(0,0);}
}
/* alokasi waktu: menit per JP mengikuti jenjang (SD 35 · SMP 40 · SMA/SMK 45 · PAUD/TK/RA 30) */
function menitJP(j){j=(j||'').toUpperCase();
  // kesetaraan mengikuti jenjang setaranya (Paket A<-SD, B<-SMP, C<-SMA)
  j={'PAKET A':'SD','PAKET B':'SMP','PAKET C':'SMA'}[j]||j;
  if(/^(TKLB|SDLB)$/.test(j))return 30;
  if(j==='SMPLB')return 35;
  if(j==='SMALB')return 40;
  if(/^(PAUD|TK|RA)$/.test(j))return 30;
  if(/^(SD|MI)$/.test(j))return 35;
  if(/^(SMP|MTS)$/.test(j))return 40;
  return 45;}
function jpPilih(){var s=$('fJP'),raw=s?s.value:'2';if(raw==='3,2')return raw;var v=parseInt(raw,10);return (v>=1&&v<=6)?v:2;}
/* Modul gratis 2 pertemuan (lib/resep PERTEMUAN_GRATIS); paket 1–8, bawaan 3 */
/* "Guru Kelas" sudah memuat kata Guru — jangan jadi "Guru Guru Kelas" (13 Nov 2026) */
function jabatanGuru(label,mapel){var m=String(mapel||'').trim();if(!m)return label;return /^(guru|tutor)\b/i.test(m)?m:label+' '+m;}
var PERT_GRATIS=2;
function pertPilih(){var paket=!!window._punyaPaket||window._akunAdmin===true,dflt=paket?3:PERT_GRATIS;var v=window._pert||dflt;return (v>=1&&v<=8)?v:dflt;}
function plusPilih(){return !!(window._punyaPaket&&$('fPlus')&&$('fPlus').checked);}
function pilihPlus(el){var c=$('plusChoice');if(c)c.classList.toggle('on',!!(el&&el.checked));
  /* pilihan guru diingat: centang bawaan tidak boleh menimpa yang sengaja dilepas */
  try{localStorage.setItem('plusPilih',el&&el.checked?'1':'0');}catch(e){}
  trk('plusopsi',{on:el&&el.checked?1:0});}
/* Lengkap+ adalah bagian dari paket, bukan tambahan yang harus ditemukan:
   tawaran pasca-unduh menjanjikan peta konsep, LKPD tiap pertemuan, refleksi,
   serta remedial & pengayaan — jadi pembeli menerimanya TERCENTANG sejak awal
   (biaya AI nol; lampirannya dirakit dari isi modul). Guru yang pernah melepas
   centangnya tetap mendapatkan pilihannya sendiri. */
function centangPlusBawaan(){
  var fp=$('fPlus');if(!fp)return;
  var t=null;try{t=localStorage.getItem('plusPilih');}catch(e){}
  fp.checked=t!=='0';
  var c=$('plusChoice');if(c)c.classList.toggle('on',fp.checked);
}
function aturPertemuanTier(){
  var premium=!!window._punyaPaket||window._akunAdmin===true;
  [].forEach.call(document.querySelectorAll('#pchips button'),function(b){
    var terkunci=!premium&&+b.getAttribute('data-p')!==PERT_GRATIS;
    b.classList.toggle('terkunci',terkunci);b.disabled=terkunci;
    b.setAttribute('aria-disabled',terkunci?'true':'false');
    b.title=terkunci?'Khusus pengguna Paket Lengkap':'';
  });
  var h=$('pertHint');if(h)h.innerHTML=premium?'Pilih <b>1–8 pertemuan</b> sesuai kebutuhan materi.':'Gratis: <b>'+PERT_GRATIS+' pertemuan</b>. Di <b>Paket Lengkap</b> bebas pilih <b>1–8 pertemuan</b>: 1 untuk materi singkat, sampai 8 untuk bab yang panjang.';
  try{aturTATier();}catch(e){}
  try{aturModelTier();}catch(e){}
  /* gratis: tombol PERT_GRATIS yang menyala (HTML bawaan menyalakan 3 untuk
     paket). Pilihan yang DIPAKSA ini dicatat, supaya begitu paket terbaca
     pilihan kembali ke bawaan paket (3), bukan tertinggal di 2. */
  var nyala=function(n){var bn=document.querySelector('#pchips button[data-p="'+n+'"]');[].forEach.call(document.querySelectorAll('#pchips button'),function(b){b.classList.toggle('on',b===bn);});};
  if(!premium){window._pert=PERT_GRATIS;window._pertPaksa=true;nyala(PERT_GRATIS);}
  else if(window._pertPaksa){window._pertPaksa=false;window._pert=3;nyala(3);}
}
/* Pilihan tahun pelajaran: tahun berjalan + LIMA tahun sebelumnya (pemilik,
   24 Nov 2026: sekolah yang akan akreditasi perlu perangkat tahun-tahun lalu).
   Jendelanya bergulir sendiri mengikuti tahunAjar(). Tahun sebelum 2025/2026
   tersusun dalam FORMAT YANG BERLAKU SAAT ITU — lihat aturanTA().format. */
var TA_MUNDUR=5;
function daftarTA(){
  var a=+tahunAjar().split('/')[0],d=[];
  for(var i=0;i<=TA_MUNDUR;i++)d.push((a-i)+'/'+(a-i+1));
  return d;
}
/* Madrasah baru memakai Kurikulum Merdeka sejak TP 2022/2023 (KMA 347/2022);
   2021/2022 masih K13 — formatnya menyusul (RPP K13, tahap 2). */
function madBorangTA(){var j=$('fJenjang');return !!j&&/^(RA|MI|MTs|MA|MAK)$/i.test(j.value||'');}
function taBolehMad(t){return +String(t).split('/')[0]>=2022;}
function premiumTA(){return window._punyaPaket===true||window._akunAdmin===true;}
/* Satu-satunya sumber tahun pelajaran dokumen. Nilai di luar daftar, atau
   pengunjung tanpa paket, selalu jatuh ke tahun berjalan. */
function taPilih(){
  var s=$('fTA'),v=s&&s.value||'';
  return (premiumTA()&&daftarTA().indexOf(v)>=0&&(!madBorangTA()||taBolehMad(v)))?v:tahunAjar();
}
/* Tahun di kolom tanggal tanda tangan. Tahun berjalan tetap memakai tahun
   hari ini; tahun lampau memakai tahun semesternya — Ganjil di tahun awal,
   Genap di tahun akhir — agar tanggal pengesahan tidak mendahului atau
   melewati tahun pelajarannya sendiri. */
function tahunTtdPilih(p){
  var ta=taPilih();
  if(ta===tahunAjar())return new Date().getFullYear();
  var a=+ta.split('/')[0];
  return (p&&String(p.semester)==='2')?a+1:a;
}
/* RUJUKAN MENGIKUTI TAHUN PELAJARAN.

   Modul tahun lampau yang menyebut aturan yang belum terbit akan dipertanyakan
   pengawas. Karena itu setiap teks rujukan (pengesahan, keping CP, keping
   Standar Proses, baris Acuan CP) diambil dari sini, berdasarkan tahun dan
   semester yang dipilih. Tanggal terbit yang dipakai:
   - Kepka BSKAP 032/H/KR/2024 (11 Jun 2024)   → CP sekolah TP 2024/2025
   - Kepka BSKAP 046/H/KR/2025                 → CP sekolah sejak TP 2025/2026
   - Permendikdasmen 13/2025 (berlaku 15 Jul 2025, ubah Permendikbudristek 12/2024)
   - Permendikdasmen 1/2026 (diundangkan 5 Jan 2026) menggantikan Standar
     Proses Permendikbudristek 16/2022 → baru berlaku di Semester Genap 2025/2026
   - Kepka BKPDM 020/2026 (Jun 2026, CP Pend. Agama) → sejak TP 2026/2027
   - Madrasah: KMA 450/2024 + CP Kepdirjen Pendis 3211/2022 untuk 2024/2025;
     KMA 1503/2025 (22 Sep 2025) + Kepdirjen 6077/2025 sejak 2025/2026;
     CP SK Dirjen Pendis 9941/2025 (28 Nov 2025) → sejak Semester Genap 2025/2026.
   Tahun berjalan (dan sesudahnya) memakai rangkaian terbaru apa adanya. */
function aturanTA(p){
  p=p||((window._lastR||{}).p)||{};
  var a=+taPilih().split('/')[0],genap=String(p.semester)==='2';
  var agama=/pendidikan agama|budi pekerti/i.test(p.mapel||'');
  var sp1=a>=2026||(a===2025&&genap);            // Standar Proses 1/2026 sudah terbit
  var cpMadBaru=a>=2026||(a===2025&&genap);      // SK Dirjen Pendis 9941/2025 sudah terbit
  /* RUJUKAN TP 2021/2022–2023/2024 (riset 24 Nov 2026, docs/rujukan-kurikulum-per-tahun.md):
     sekolah  2021/22: Kepmendikbudristek 371/M/2021 (Sekolah Penggerak) · SP Permendikbud 22/2016 · CP 028/H/KU/2021
              2022/23–2023/24: Kepmendikbudristek 56/M/2022 jo. 262/M/2022 · SP 16/2022 · CP 008/H/KR/2022 & perubahannya
     madrasah 2022/23–2023/24: KMA 347/2022 · CP Kepdirjen Pendis 3211/2022
              2024/25 & Ganjil 2025/26: CP SK Dirjen Pendis 3302/2024 (28 Jun 2024, ganti 3211/2022) */
  var spTeks=sp1?'Permendikdasmen No. 1 Tahun 2026 (Standar Proses)'
    :(a>=2022?'Permendikbudristek No. 16 Tahun 2022 (Standar Proses)':'Permendikbud No. 22 Tahun 2016 (Standar Proses)');
  var cpSek=a>=2025?'Kepka BSKAP No. 046/H/KR/2025':(a===2024?'Kepka BSKAP No. 032/H/KR/2024'
    :(a>=2022?'Kepka BSKAP No. 008/H/KR/2022 beserta perubahannya':'Kepka Balitbangbuk No. 028/H/KU/2021'));
  var chipCpSek=a>=2025?'CP: Kepka BSKAP 046/H/KR/2025':(a===2024?'CP: Kepka BSKAP 032/H/KR/2024'
    :(a>=2022?'CP: Kepka BSKAP 008/H/KR/2022 dan perubahannya':'CP: Kepka Balitbangbuk 028/H/KU/2021'));
  var cpSekAgama=cpSek+(a>=2026&&agama?' jo. Kepka BKPDM No. 020 Tahun 2026':'');
  var cpMad=cpMadBaru?'SK Dirjen Pendis No. 9941 Tahun 2025':(a>=2024?'SK Dirjen Pendis No. 3302 Tahun 2024':'Kep. Dirjen Pendis No. 3211 Tahun 2022');
  var chipCpMad=cpMadBaru?'CP: SK Dirjen Pendis 9941/2025':(a>=2024?'CP: SK Dirjen Pendis 3302/2024':'CP: Kepdirjen Pendis 3211/2022');
  /* CP Kemenag (9941/2025) hanya untuk PAI & Bahasa Arab; mapel umum di madrasah ber-CP BSKAP —
     sama dengan lib/resep.js mapelKhasMadrasah() */
  var khasMad=/^(pendidikan agama islam|pai\b|al-?qur|qur.?an|akidah|aqidah|fikih|fiqih|fiqh|sejarah kebudayaan islam|ski\b|bahasa arab)/i.test(String(p.mapel||'').trim());
  var cpMadMapel=khasMad?cpMad:cpSek;
  var kurSek=a>=2025?'Permendikdasmen No. 13 Tahun 2025 (Pembelajaran Mendalam)':(a===2024?'Permendikbudristek No. 12 Tahun 2024 (Kurikulum)'
    :(a>=2022?'Kepmendikbudristek No. 56/M/2022 jo. No. 262/M/2022 (Pedoman Penerapan Kurikulum)':'Kepmendikbudristek No. 371/M/2021 (Program Sekolah Penggerak)'));
  var kmaTeks=a>=2025?'KMA No. 1503 Tahun 2025 (Kurikulum Berbasis Cinta) · Kep. Dirjen Pendis No. 6077 Tahun 2025'
    :(a===2024?'KMA No. 450 Tahun 2024 (Pedoman Implementasi Kurikulum Madrasah)':'KMA No. 347 Tahun 2022 (Pedoman Implementasi Kurikulum Merdeka pada Madrasah)');
  return {
    lama:a<=2024,
    tahun:a,
    /* FORMAT DOKUMEN MENGIKUTI TAHUN (pemilik, 24 Nov 2026): sebelum 2025/2026
       Pembelajaran Mendalam belum ada — modul tersusun sebagai Modul Ajar
       Kurikulum Merdeka format 2022 (Panduan Pembelajaran & Asesmen). */
    format:a<=2024?'km2022':'pm',
    sekolah:kurSek+' · '+spTeks+' · CP: '+cpSekAgama,
    madrasah:kmaTeks+' · CP: '+cpMadMapel,
    madrasahPanjang:(a>=2025?'Kurikulum Berbasis Cinta — KMA No. 1503 Tahun 2025 · Kep. Dirjen Pendis No. 6077 Tahun 2025'
      :'Kurikulum Merdeka — '+(a===2024?'KMA No. 450 Tahun 2024':'KMA No. 347 Tahun 2022'))+' · CP PAI &amp; Bahasa Arab: '+cpMad,
    chipCP:function(mad){return mad&&khasMad?chipCpMad:chipCpSek;},
    chipSP:sp1?'Standar Proses — Permendikdasmen 1/2026':(a>=2022?'Standar Proses — Permendikbudristek 16/2022':'Standar Proses — Permendikbud 22/2016'),
    /* 8 Dimensi Profil Lulusan lahir bersama Permendikdasmen 13/2025. */
    dpl:a<=2024?'':' · 8 Dimensi Profil Lulusan',
    /* Baris "Acuan" CP dari server ditulis untuk tahun berjalan; untuk tahun
       lampau diganti acuan tahun itu. */
    acuanCP:function(d,mad){var x=(d&&d.capaianPembelajaran&&d.capaianPembelajaran.acuan)||'';
      /* madrasah: selalu dari kode (modul lama di perpustakaan membawa acuan tulisan mesin) */
      return mad?cpMadMapel:(taPilih()===tahunAjar()?x:cpSekAgama);},
    /* Label kurikulum: TP 2024/2025 ke belakang belum mengenal Pembelajaran Mendalam dan KBC. */
    kur:function(k){return a<=2024?String(k||'').replace(/ · Pembelajaran Mendalam/g,'').replace('Kurikulum Berbasis Cinta','Kurikulum Merdeka'):k;}
  };
}
/* Keterangan di bawah pilihan tahun: format & rujukan yang dipakai tahun itu. */
function catatanTA(){
  var c=$('taCatatan');if(!c)return;
  var A=aturanTA(),a=A.tahun,mad=madBorangTA(),on=premiumTA();
  if(!on||a>=2025){c.hidden=true;return;}
  c.hidden=false;
  c.innerHTML='<b style="display:block;color:#0B3D2E;margin-bottom:2px"> Format: Modul Ajar Kurikulum Merdeka — format 2022</b>'
    +'Format yang berlaku di TP '+(a)+'/'+(a+1)+' (Panduan Pembelajaran &amp; Asesmen): Profil Pelajar Pancasila (6 dimensi), kompetensi awal, pemahaman bermakna, pertanyaan pemantik, kegiatan Pendahuluan–Inti–Penutup.'
    +'<span style="display:block;margin-top:4px;color:#5a6a60">Rujukan: '+(mad?A.madrasah:A.sekolah)+'</span>'
    +(a<=2023?'<span style="display:block;margin-top:4px;color:#7a5a05">Untuk '+(a===2021?'Sekolah Penggerak / SMK Pusat Keunggulan':'sekolah yang saat itu sudah memakai Kurikulum Merdeka')+'. Format <b>RPP Kurikulum 2013</b> untuk tahun ini sedang disiapkan.</span>':'')
    ;
}
function aturTATier(){
  var g=$('grpTA'),s=$('fTA');if(!g||!s)return;
  var on=premiumTA(),kini=tahunAjar(),mad=madBorangTA();
  /* daftar disusun ulang tiap dipanggil: madrasah tidak bisa memilih tahun
     sebelum Kurikulum Merdeka madrasah (2021/2022 masih K13 — menyusul) */
  var lama=s.value;
  if(!lama){try{lama=sessionStorage.getItem('gTA')||'';}catch(e){}}
  s.innerHTML=daftarTA().map(function(t){var tol=mad&&!taBolehMad(t);
    return '<option value="'+t+'"'+(tol?' disabled':'')+'>'+t+(t===kini?' (tahun berjalan)':'')+(tol?' — RPP K13 (segera)':'')+'</option>';}).join('');
  s.value=(daftarTA().indexOf(lama)>=0&&(!mad||taBolehMad(lama)))?lama:kini;
  g.hidden=!on;
  if(!on)s.value=kini;
  catatanTA();
}
function pilihTA(el){
  var v=taPilih();
  try{sessionStorage.setItem('gTA',v);}catch(e){}
  catatanTA();
  try{trk('cta',{k:'ta',v:v});}catch(e){}
  /* Bila modul sedang tersaji, gambar ulang supaya kop & pengesahannya ikut. */
  try{var R=window._lastR;if(R&&document.body.classList.contains('mode-hasil')){window._noscroll=true;render(R.j,R.p,R.nama);}}catch(e){}
}
/* MODEL PEMBELAJARAN — dikirim ke server (GET/POST/klaim); server tetap
   mengabaikannya untuk tamu gratis, gembok di sini hanya tampilan. */
function modelPilihK(){return window._modelK||'';}
/* Gembok model HANYA bila sudah PASTI bukan pemilik paket. Selama status paket
   akun yang masuk masih dimuat (_punyaPaket belum terisi), pilihan diterima —
   server tetap menolak model untuk tamu gratis. Dulu pemilik paket yang
   mengetuk PjBL di detik-detik awal tertahan diam-diam dan modulnya tetap
   tersusun Discovery (Kak Fauzi, 17 Okt 2026). */
function modelBolehPilih(){
  if(window._punyaPaket===true||window._akunAdmin===true)return true;
  return window._punyaPaket!==false&&!!(window.GAKUN&&GAKUN.email&&GAKUN.tok);
}
/* ---- POIN ISI BUKU GURU (lib/isi-buku.js) ----
   Kotak poin bernomor; tempelan berbaris (daftar isi yang disalin) dipecah
   otomatis ke kotak-kotak berikutnya. Dikirim sebagai `isi` hanya bila ≥2
   poin dan akun pemilik paket — server tetap mengabaikannya untuk tamu. */
var BK_MAKS=8,BK_CONTOH=['mis. Pengertian & ciri-ciri','mis. Jenis-jenisnya','mis. Contoh di sekitar kita','mis. Manfaat & dampaknya'];
function bkPoinMentah(){return [].map.call(document.querySelectorAll('#bkDaftar input'),function(i){return i.value;});}
function bkRapi(s){return String(s||'').replace(/[<>{}"\\`]/g,' ').replace(/^\s*(?:[-*•·–—]+|\(?[0-9]{1,2}[.)]|\(?[a-hA-H][.)]|[ivxIVX]{1,4}[.)])\s*/,'').replace(/\s+/g,' ').trim().replace(/[;,.:]+$/,'').slice(0,80).trim();}
/* PAKET sampai 8 poin; GRATIS boleh mencoba 3 poin (pemilik, 14 Nov 2026 —
   lib/isi-buku POIN_GRATIS; server membuang poin di atas batas) */
var BK_GRATIS=3;
function bkPaket(){return window._punyaPaket===true||window._akunAdmin===true;}
function bkBatas(){return bkPaket()?BK_MAKS:BK_GRATIS;}
function isiBukuK(){
  if(window._bkMode!=='buku')return [];   //  Otomatis: tidak mengirim poin
  var lihat={},out=[],bt=bkBatas();
  bkPoinMentah().forEach(function(v){var p=bkRapi(v);if(p.length<3||!/[a-zA-Z]/.test(p))return;var k=p.toLowerCase();if(lihat[k]||out.length>=bt)return;lihat[k]=1;out.push(p);});
  return out.length>=2?out:[];
}
function isiBukuQ(){var l=isiBukuK();return l.length?'&isi='+encodeURIComponent(l.join('|')):'';}
/* catatan khusus ikut ke pencarian perpustakaan: materi bercatatan disusun baru
   sebagai varian sendiri, bukan diganti modul perpustakaan (9 Des 2026) */
function catatanK(){return (($('fCatatan')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,200);}
function catatanQ(){var c=catatanK();return c?'&catatan='+encodeURIComponent(c):'';}
function bkBaris(nilai){
  var ol=$('bkDaftar');if(!ol||ol.children.length>=BK_MAKS)return null;
  var li=document.createElement('li'),i=ol.children.length;
  li.innerHTML='<input type="text" maxlength="80" autocapitalize="sentences" placeholder="'+(BK_CONTOH[i]||'Poin '+(i+1))+'"><button type="button" class="bk-x" aria-label="Hapus poin">✕</button>';
  var inp=li.firstChild;inp.value=nilai||'';
  inp.addEventListener('input',function(){bkTempel(inp);segarIsiBuku();});
  /* kotak satu baris membuang baris baru & memotong 80 huruf SEBELUM 'input'
     — tempelan daftar isi dibaca langsung dari papan klip */
  inp.addEventListener('paste',function(e){
    var t='';try{t=(e.clipboardData||window.clipboardData).getData('text')||'';}catch(x){}
    if(!/[\r\n]/.test(t)&&!/\s(?:[2-9]|1[0-9])[.)]\s/.test(t))return;
    e.preventDefault();bkTempel(inp,t);segarIsiBuku();
  });
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var nx=li.nextElementSibling;if(!nx){var b=bkBaris('');nx=b;}if(nx)nx.querySelector('input').focus();segarIsiBuku();}});
  li.lastChild.onclick=function(){var ol2=$('bkDaftar');if(ol2.children.length>2)li.remove();else inp.value='';segarIsiBuku();};
  ol.appendChild(li);return li;
}
/* tempelan banyak baris → satu poin per kotak */
function bkTempel(inp,teks){
  var v=teks||inp.value;if(!/[\r\n]/.test(v)&&!/\s(?:[2-9]|1[0-9])[.)]\s/.test(v))return;
  var bag=v.split(/\r?\n|\s(?=(?:[2-9]|1[0-9])[.)]\s)/).map(bkRapi).filter(function(x){return x.length>=2;});
  if(bag.length<2)return;
  inp.value=bag[0];var li=inp.parentNode;
  for(var i=1;i<bag.length;i++){var nx=li.nextElementSibling;if(!nx||nx.querySelector('input').value){nx=bkBaris('');if(!nx)break;if(li.nextElementSibling!==nx)li.parentNode.insertBefore(nx,li.nextElementSibling);}nx.querySelector('input').value=bag[i];li=nx;}
  try{trk('cta',{k:'isibukutempel',n:bag.length});}catch(e){}
}
/* PILIHAN ISI MATERI: '' =  Otomatis (bawaan, sesuai kurikulum);
   'buku' =  Ikuti buku saya (poin subbab guru). Isian poin disimpan
   selama halaman terbuka, tetapi hanya dikirim pada mode 'buku'. */
window._bkMode='';
function pilihIsiMateri(m){
  window._bkMode=m==='buku'?'buku':'';
  var pn=$('bkPanel');if(pn)pn.hidden=window._bkMode!=='buku';
  if(window._bkMode==='buku'){
    var ol=$('bkDaftar');while(ol.children.length<3)bkBaris('');
    window._bkMateri=materiPilih();
    setTimeout(function(){var i=ol.querySelector('input');if(i&&!i.value)i.focus();},60);
    try{trk('cta',{k:'isibukubuka'});}catch(e){}
  }
  segarIsiBuku();
}
function bukaIsiBuku(){pilihIsiMateri('buku');}
function tambahPoinBuku(){var li=bkBaris('');if(li)li.querySelector('input').focus();segarIsiBuku();}
function kosongkanIsiBuku(){var ol=$('bkDaftar');if(ol)ol.innerHTML='';pilihIsiMateri('');}
function pasangIsiBuku(list){
  var ol=$('bkDaftar');if(!ol)return;ol.innerHTML='';
  (list||[]).slice(0,BK_MAKS).forEach(function(v){bkBaris(v);});
  if(ol.children.length){while(ol.children.length<2)bkBaris('');pilihIsiMateri('buku');window._bkMateri=materiPilih();}
  else segarIsiBuku();
}
/* SARAN PERTEMUAN & BAB UTUH (pemilik, 14 Nov 2026): ±2 poin per pertemuan
   supaya tiap pertemuan tidak terlalu padat; 6 poin ke atas biasanya satu bab
   utuh — disarankan pertemuan lebih banyak atau dipecah jadi dua modul. */
function bkSaranPert(n){return Math.max(1,Math.min(8,Math.ceil(n/2)));}
function bkPakaiSaran(n){var b=document.querySelector('#pchips button[data-p="'+n+'"]');if(b)pilihPert(n,b);else window._pert=n;segarIsiBuku();try{trk('cta',{k:'isibukusaran',n:n});}catch(e){}}
function segarIsiBuku(){
  var st=$('bkStatus'),ket=$('bkKet'),ol=$('bkDaftar');if(!st||!ol)return;
  var buku=window._bkMode==='buku',paket=bkPaket(),batas=bkBatas(),terisi=bkPoinMentah().filter(function(v){return bkRapi(v).length>=3;}).length,L=isiBukuK(),n=L.length;
  [].forEach.call(document.querySelectorAll('#bkchips button'),function(b){b.classList.toggle('on',(b.getAttribute('data-b')||'')===(buku?'buku':''));});
  [].forEach.call(ol.querySelectorAll('li'),function(li,i){li.querySelector('input').readOnly=false;li.style.opacity=(!paket&&i>=batas)?'.45':'';li.title=(!paket&&i>=batas)?'Subbab ini hanya dipakai di Paket':'';});
  var tag=$('bkTag');if(tag)tag.textContent=paket?'MAKS. 8 SUBBAB':'GRATIS: MAKS. 3 SUBBAB';
  $('bkKunci').hidden=paket||(ol.children.length<batas&&terisi<batas);
  $('bkTambah').hidden=ol.children.length>=batas;
  var mt=materiPilih(),pert=pertPilih(),saran=bkSaranPert(n),h='';
  if(ket)ket.innerHTML=!buku
    ?'Mesin menyusun isi materi '+(mt?'<b>'+esc(mt)+'</b> ':'')+'sesuai <b>Capaian Pembelajaran (CP) kurikulum</b>. Pilih <b> Ikuti buku saya</b> bila subbab di buku sekolah Anda berbeda.'
    :(n?'Modul akan mengikuti <b>'+n+' subbab</b> dari buku Anda.':'Selama subbab belum diisi (minimal 2), modul tetap disusun  Otomatis.');
  if(n){
    h=' Tujuan, kegiatan tiap pertemuan, bahan ajar, LKPD, soal, dan PPT akan membahas <b>'+n+' subbab</b> ini sesuai urutannya.';
    if(!paket&&terisi>batas)h+='<br>️ Versi gratis hanya memakai <b>subbab 1–'+batas+'</b>. Subbab '+(batas+1)+' dan seterusnya dipakai bila Anda memakai Paket.';
    if(paket&&n>=6)h+='<br> '+n+' subbab biasanya satu bab penuh. '+(pert<saran?'Agar tiap pertemuan tidak terlalu padat, pilih <b>'+saran+' pertemuan</b>, atau buat':'Bila masih terasa padat, Anda juga bisa membuat')+' 2 modul: subbab 1–'+Math.ceil(n/2)+' lalu subbab '+(Math.ceil(n/2)+1)+'–'+n+'.';
    if(paket&&pert<saran)h+='<br> Saran: <b>'+saran+' pertemuan</b> (sekitar 2 subbab per pertemuan). Saat ini '+pert+' pertemuan. <a href="#" onclick="bkPakaiSaran('+saran+');return false" style="color:#1a7f54;font-weight:800">Pakai '+saran+' pertemuan</a>';
    else if(paket)h+='<br>️ Subbab dibagi berurutan ke <b>'+pert+' pertemuan</b>'+(n>=pert?' — sekitar '+Math.round(n/pert)+' subbab per pertemuan.':'; pertemuan sisanya untuk latihan dan pendalaman.');
    else h+='<br>️ Versi gratis berisi 2 pertemuan; subbab dibagi berurutan ke 2 pertemuan itu.';
    st.className='bk-status ok';
  }else if(terisi===1){st.className='bk-status';h='️ Tulis minimal <b>2 subbab</b>. Kalau materinya hanya satu topik, cukup tulis di kolom Materi lalu pilih  Otomatis.';}
  else{st.className='bk-status';h='Belum ada subbab. Selama kosong, modul disusun  Otomatis.';}
  st.innerHTML=h;
}
/* materi/kelas/mapel diganti dari daftar → poin buku lama bukan miliknya lagi */
function bkMateriBerubah(){
  if(!bkPoinMentah().some(function(v){return v.trim();}))return;
  if(window._bkMateri&&materiPilih()===window._bkMateri)return;
  kosongkanIsiBuku();
  var k=$('bkKet');if(k)k.innerHTML='↺ Subbab buku dihapus karena materinya berganti — kembali ke  Otomatis.';
}
document.addEventListener('DOMContentLoaded',function(){
  try{segarIsiBuku();}catch(e){}
  ['fJenjang','fMapel','fKelas','fMateri'].forEach(function(id){var el=$(id);if(el)el.addEventListener('change',function(){setTimeout(bkMateriBerubah,0);});});
});
/* KOTAK KETERANGAN MODEL (pemilik, 17 Okt 2026): singkatan PBL/PjBL dsb.
   dijelaskan begitu diketuk, supaya guru tidak salah pilih. Fasenya sama
   dengan sintaks yang dipakai mesin (lib/resep.js SINTAKS_MODEL). */
var INFO_MODEL={
  '':{nm:' Otomatis (disarankan)',isi:'Mesin memilih model yang paling cocok untuk materi Anda di setiap pertemuan — bisa berbeda antarpertemuan.',ck:'Cocok bila Anda tidak diwajibkan memakai model tertentu.',sx:[]},
  pbl:{nm:'PBL — Problem Based Learning (Pembelajaran Berbasis Masalah)',isi:'Siswa belajar dengan memecahkan sebuah masalah nyata: menyelidiki, berdiskusi, lalu menyajikan solusinya.',ck:'Cocok untuk materi yang dekat dengan persoalan sehari-hari (lingkungan, kesehatan, sosial, ekonomi).',sx:['Orientasi pada masalah','Mengorganisasi siswa','Membimbing penyelidikan','Menyajikan hasil karya','Menganalisis & mengevaluasi']},
  pjbl:{nm:'PjBL — Project Based Learning (Pembelajaran Berbasis Proyek)',isi:'Siswa menghasilkan sebuah PROYEK/produk nyata selama beberapa pertemuan — fasenya dibagi bertahap antarpertemuan.',ck:'Cocok untuk materi praktik & keterampilan yang berujung karya (poster, alat, laporan, pameran). Paling pas dengan 3 pertemuan atau lebih.',sx:['Pertanyaan mendasar','Mendesain proyek','Menyusun jadwal','Memonitor kemajuan','Menguji hasil','Mengevaluasi pengalaman']},
  discovery:{nm:'Discovery Learning (Pembelajaran Penemuan)',isi:'Siswa MENEMUKAN sendiri konsep atau rumus lewat pengamatan dan pengolahan data, guru sebagai pembimbing.',ck:'Cocok untuk materi konsep, aturan, atau rumus (IPA, Matematika, Bahasa).',sx:['Pemberian rangsangan','Identifikasi masalah','Pengumpulan data','Pengolahan data','Pembuktian','Menarik kesimpulan']},
  inkuiri:{nm:'Inkuiri (Inquiry Learning / Pembelajaran Penyelidikan)',isi:'Siswa merumuskan pertanyaan dan dugaan (hipotesis), lalu mengujinya lewat percobaan atau penyelidikan.',ck:'Cocok untuk materi yang bisa diuji coba atau diteliti (sains, sosial).',sx:['Orientasi','Merumuskan masalah','Merumuskan hipotesis','Mengumpulkan data','Menguji hipotesis','Merumuskan kesimpulan']},
  kooperatif:{nm:'Kooperatif (Cooperative Learning / Pembelajaran Kelompok)',isi:'Siswa belajar dalam kelompok kecil yang saling membantu — mis. teknik Jigsaw, STAD, atau Think-Pair-Share.',ck:'Cocok untuk materi hafalan/pemahaman yang bisa dibagi antaranggota kelompok, dan melatih kerja sama.',sx:['Menyampaikan tujuan','Menyajikan informasi','Mengorganisasi kelompok','Membimbing kelompok','Evaluasi','Memberi penghargaan']}
};
function tampilInfoModel(k){
  var el=$('modelInfo'),d=INFO_MODEL[k||''];if(!el||!d)return;
  el.innerHTML='<b class="nm">'+d.nm+'</b>'+d.isi
    +(d.sx.length?'<div class="sx">'+d.sx.map(function(x,i){return '<span>'+(i+1)+'. '+x+'</span>';}).join('')+'</div>':'')
    +'<div class="ck"> '+d.ck+'</div>';
}
function pilihModel(k,btn){
  var premium=modelBolehPilih();
  tampilInfoModel(k);   // keterangan selalu tampil — juga bagi tamu yang mengetuk chip bergembok
  if(k&&!premium){
    var note=$('modelLockNote');
    if(note){note.classList.remove('on');void note.offsetWidth;note.classList.add('on');clearTimeout(window._modelNoteTimer);window._modelNoteTimer=setTimeout(function(){note.classList.remove('on');},5000);}
    try{trk('cta',{k:'modelterkunci'});}catch(e){}return;
  }
  window._modelK=k||'';
  [].forEach.call(document.querySelectorAll('#mchips button'),function(b){b.classList.toggle('on',(b.getAttribute('data-m')||'')===window._modelK);});
  try{trk('cta',{k:'model'+(k||'auto')});}catch(e){}
}
/* DIMENSI PROFIL LULUSAN — 2-3 kunci; 1 kunci belum dikirim (tetap Otomatis).
   Server mengabaikannya untuk tamu gratis, gembok di sini hanya tampilan. */
window._dimK=window._dimK||[];
function dimensiPilihK(){return (window._dimK||[]).length>=2?window._dimK.join(','):'';}
function segarDimensiChips(){
  var d=window._dimK||[];
  [].forEach.call(document.querySelectorAll('#dchips button'),function(b){var k=b.getAttribute('data-d')||'';b.classList.toggle('on',k?d.indexOf(k)>=0:!d.length);});
  var h=$('dimensiHint');if(!h)return;
  h.innerHTML=d.length===1?'️ Pilih <b>1 dimensi lagi</b> (minimal 2). Bila hanya 1, mesin tetap memilihkan dimensinya.'
    :d.length?' Modul akan memakai <b>'+d.length+' dimensi</b> pilihan Anda beserta elemennya.'+(d.length<3?' Boleh tambah 1 lagi.':'')
    :'Pilih <b>2–3 dimensi</b> — modul menuliskannya beserta <b>elemen</b> dan wujudnya pada materi ini. Biarkan <b>Otomatis</b> bila tidak diwajibkan dimensi tertentu.';
}
function pilihDimensi(k,btn){
  if(k&&!modelBolehPilih()){
    var note=$('dimensiLockNote');
    if(note){note.classList.remove('on');void note.offsetWidth;note.classList.add('on');clearTimeout(window._dimNoteTimer);window._dimNoteTimer=setTimeout(function(){note.classList.remove('on');},5000);}
    try{trk('cta',{k:'dimensiterkunci'});}catch(e){}return;
  }
  var d=window._dimK=window._dimK||[];
  if(!k)d.length=0;
  else{var i=d.indexOf(k);if(i>=0)d.splice(i,1);else{if(d.length>=3){var h=$('dimensiHint');if(h)h.innerHTML='️ Maksimal <b>3 dimensi</b> — ketuk salah satu yang sudah terpilih untuk menggantinya.';return;}d.push(k);}}
  segarDimensiChips();
  try{trk('cta',{k:'dimensi'+(k||'auto'),n:d.length});}catch(e){}
}
function aturModelTier(){
  var premium=modelBolehPilih();
  [].forEach.call(document.querySelectorAll('#dchips button'),function(b){
    var t=!premium&&!!b.getAttribute('data-d');b.classList.toggle('terkunci',t);b.title=t?'Khusus pengguna Paket':'';
  });
  if(!premium&&(window._dimK||[]).length&&!window._dariRak){window._dimK=[];segarDimensiChips();}
  [].forEach.call(document.querySelectorAll('#mchips button'),function(b){
    var t=!premium&&!!b.getAttribute('data-m');b.classList.toggle('terkunci',t);b.title=t?'Khusus pengguna Paket':'';
  });
  /* pilihan dikembalikan ke Otomatis hanya bila PASTI bukan paket — dan
     diberitahukan, tidak diam-diam */
  if(!premium&&window._modelK&&!window._dariRak){
    window._modelK='';[].forEach.call(document.querySelectorAll('#mchips button'),function(b){b.classList.toggle('on',!b.getAttribute('data-m'));});
    var note=$('modelLockNote');if(note){note.classList.add('on');clearTimeout(window._modelNoteTimer);window._modelNoteTimer=setTimeout(function(){note.classList.remove('on');},6000);}
  }  try{segarIsiBuku();}catch(e){}
}
/* Hasil yang tampil tidak memakai model yang dipilih → katakan terus terang. */
var NAMA_MODEL_K={pbl:/problem[\s-]*based|\bpbl\b/i,pjbl:/project[\s-]*based|\bpjbl\b/i,discovery:/discovery/i,inkuiri:/inkuiri|inquiry/i,kooperatif:/kooperatif|cooperative/i};
function cekModelHasil(j){
  var k=modelPilihK();if(!k||!NAMA_MODEL_K[k])return;
  var m=String((j&&j.p&&j.p.model)||'');if(!m||NAMA_MODEL_K[k].test(m))return;
  try{trk('modelbeda',{mdl:k,dapat:m.slice(0,40),pk:window._punyaPaket===true?1:0});}catch(e){}
  var t=document.createElement('div');
  t.style.cssText='position:fixed;left:12px;right:12px;bottom:88px;z-index:9700;background:#fff4d6;border:1.5px solid #e2c56e;color:#5a4300;border-radius:12px;padding:11px 13px;font-size:13px;line-height:1.5;box-shadow:0 8px 24px rgba(0,0,0,.18)';
  t.innerHTML='️ Modul ini tersusun dengan model <b>'+esc(m)+'</b>, bukan pilihan Anda. '+(window._punyaPaket===true?'Ketuk  Chat — admin akan membantu menyusunnya ulang.':'Pilih model sendiri tersedia untuk pemilik Paket.')+' <a href="#" style="color:#1d6b45;font-weight:800;margin-left:4px" onclick="this.parentNode.remove();return false">Tutup</a>';
  document.body.appendChild(t);setTimeout(function(){try{t.remove();}catch(e){}},15000);
}
function pilihPert(n,btn){
  if(n!==PERT_GRATIS&&!window._punyaPaket&&window._akunAdmin!==true){
    aturPertemuanTier();var note=$('pertLockNote');
    if(note){note.classList.remove('on');void note.offsetWidth;note.classList.add('on');clearTimeout(window._pertNoteTimer);window._pertNoteTimer=setTimeout(function(){note.classList.remove('on');},5000);}
    try{trk('cta',{k:'pertterkunci'+n});}catch(e){}return;
  }
  window._pert=(n>=1&&n<=8)?n:3;window._pertPaksa=false;
  [].forEach.call(document.querySelectorAll('#pchips button'),function(b){b.classList.toggle('on',b===btn);});
  try{tampilJP();}catch(e){} try{trk('cta',{k:'pert'+n});}catch(e){} try{segarIsiBuku();}catch(e){}}
var PERTEMUAN=3;                       // jumlah pertemuan baku per modul (sama dengan lib/resep.js)
function alokasiTeks(j,jp,pert){
  var raw=jp||jpPilih(),k=pert||PERTEMUAN,m=menitJP(j),pola=String(raw).split(',').map(Number),daftar=[];
  for(var i=0;i<k;i++)daftar.push(pola[i%pola.length]);
  var total=daftar.reduce(function(a,b){return a+b},0);
  if(pola.length===1)return k+' Pertemuan ('+total+' JP: '+pola[0]+' JP × '+m+' menit = '+(pola[0]*m)+' menit per pertemuan)';
  return k+' Pertemuan ('+total+' JP: '+daftar.map(function(n,i){return 'Pertemuan '+(i+1)+' '+n+' JP'}).join(' · ')+')';
}
/* pembagian menit tiap tahapan dalam satu pertemuan — cermin menitTahapan() di lib/resep.js */
function menitTahapan(j,jp){
  var n=Math.max(1,Math.min(6,parseInt(jp,10)||2)),total=n*menitJP(j);
  var b5=function(x){return Math.max(5,Math.round(x/5)*5)};
  var sisiMaks=Math.max(5,Math.floor((total-15)/10)*5);
  var sisi=Math.min(Math.max(10,b5(total/6)),sisiMaks);
  var inti=total-sisi*2, m1=b5(inti*0.30), m2=b5(inti*0.45);
  if(m1+m2>inti-5){m1=5;m2=Math.max(5,inti-10);}
  return {total:total,awal:sisi,memahami:m1,mengaplikasi:m2,merefleksi:inti-m1-m2,penutup:sisi,inti:inti};
}
/* JP per pertemuan dibaca balik dari teks alokasi (modul lama & baru sama-sama cocok) */
function jpDari(alokasi){var m=String(alokasi||'').match(/(\d+)\s*JP\s*[×x]/i);return m?parseInt(m[1],10):0;}
/* kegiatan: bentuk baru = array pertemuan; modul lama = objek 5 kunci → dibungkus jadi 1 pertemuan */
function normKeg(d){
  var k=d&&d.kegiatan;
  if(Array.isArray(k))return k.filter(Boolean);
  if(k&&typeof k==='object')return [{pertemuan:1,model:d.model||'',tujuan:'',
    awal:k.awal||k.pendahuluan||'',memahami:k.memahami||'',mengaplikasi:k.mengaplikasi||'',
    merefleksi:k.merefleksi||'',penutup:k.penutup||''}];
  return [];
}
function menitDok(d,jenjang,no){var mn=d&&d.menit;if(Array.isArray(mn))return mn[(no||0)%mn.length];return mn||menitTahapan(jenjang,jpDari(d&&d.alokasi)||String(jpPilih()).split(',')[(no||0)%2]);}
/* jumlah murid di identitas — hanya bila guru mengisinya di halaman SEO; sama dengan docxgen.js */
function teksMurid(n){n=parseInt(n,10);if(!(n>=1&&n<=60))return '';if(n<6)return n+' murid';var k=Math.ceil(n/5),a=Math.floor(n/k);return n+' murid ('+k+' kelompok, isi '+(n%k?a+'\u2013'+(a+1):a)+')';}
function barisMurid(p){var t=teksMurid(p&&p.murid);return t?'<tr><td class="l">Jumlah Murid</td><td>'+t+'</td></tr>':'';}
function barisBuku(p){return p&&p.bukuSiswa?'<tr><td class="l">Buku Siswa</td><td>'+esc(p.bukuSiswa)+'</td></tr>':'';}
function alokasiPert(mn){return 'total '+mn.total+' menit · awal '+mn.awal+' · inti '+mn.inti+' · penutup '+mn.penutup;}
/* baris tahapan: nama tahap + prinsip Pembelajaran Mendalam yang diwujudkan + menit + isi */
var TAHAPAN=[
  {k:'awal',        nama:'Kegiatan Awal',      pm:'Berkesadaran (Mindful)'},
  {k:'memahami',    nama:'Inti — Memahami',    pm:'Bermakna (Meaningful)'},
  {k:'mengaplikasi',nama:'Inti — Mengaplikasi',pm:'Bermakna (Meaningful)'},
  {k:'merefleksi',  nama:'Inti — Merefleksi',  pm:'Bermakna (Meaningful)'},
  {k:'penutup',     nama:'Kegiatan Penutup',   pm:'Menggembirakan (Joyful)'}
];
/* Ice breaking — diminta guru lewat kotak saran (Novianti Toineno, Pendidikan
   Agama Kristen V SD, 15 Sep 2026). Dicetak sebagai baris BERLABEL di dalam
   Kegiatan Awal, bukan tahapan keenam: kelima tahapan mengikuti kerangka
   Pembelajaran Mendalam beserta alokasi menitnya, dan baris keenam akan
   merusak keduanya. Modul lama tanpa "ice" tercetak seperti sebelumnya.
   Wajib sama persis di keempat perakit dokumen (lihat docxgen.js,
   lib/lembar.js, app/index.html) — kalau tidak, guru melihat satu hal di
   layar dan menyetorkan yang lain. */
/* Tahapan berupa DAFTAR langkah (format baru, permintaan guru "langkah
   kegiatan kurang lengkap") dicetak sebagai daftar bernomor; string (modul
   lama) tetap satu paragraf. Sama persis di lib/lembar.js, app/index.html,
   dan docxgen.js. Sengaja mandiri (tanpa pembantu lain): tes menjalankannya
   apa adanya. */
/* FORMAT 2022 — salinan profilPancasila() & tahap2022() di docxgen.js (docxgen
   baru dimuat saat mengunduh). WAJIB sama; tests/format-km2022.test.js
   membandingkan keduanya. */
var PPP_K=[['Beriman, Bertakwa kepada Tuhan YME, dan Berakhlak Mulia',/iman|takwa|akhlak/],['Berkebinekaan Global',/kewargaan|kebinekaan|kebhinekaan|warga/],
  ['Bergotong Royong',/kolaborasi|gotong|komunikasi/],['Mandiri',/mandiri|kemandirian|kesehatan/],['Bernalar Kritis',/nalar|kritis/],['Kreatif',/kreativ|kreatif/]];
function profilPancasilaK(d){
  var nama=(Array.isArray(d&&d.dimensi)?d.dimensi:[]).concat((Array.isArray(d&&d.dimensiElemen)?d.dimensiElemen:[]).map(function(x){return x&&x.dimensi;}))
    .map(function(x){return String(x||'').toLowerCase();}).filter(Boolean);
  var h=PPP_K.filter(function(q){return nama.some(function(n){return q[1].test(n);});}).map(function(q){return q[0];});
  return h.length?h:['Bernalar Kritis','Mandiri'];
}
function langkahGabungK(k,kunci){var out=[];kunci.forEach(function(key){var v=k&&k[key];
  if(Array.isArray(v))v.forEach(function(x){x=String(x==null?'':x).trim();if(x)out.push(x);});else if(v&&String(v).trim())out.push(String(v).trim());});return out;}
function tahap2022K(k,mn){
  var m=function(key){return mn&&mn[key]!=null?Number(mn[key])||0:null;},inti=['memahami','mengaplikasi','merefleksi'];
  var mi=inti.reduce(function(t,key){var x=m(key);return x==null?t:(t==null?x:t+x);},null);
  return [{nama:'Pendahuluan',menit:m('awal'),langkah:langkahGabungK(k,['awal']),ice:k&&k.ice},
    {nama:'Kegiatan Inti',menit:mi,langkah:langkahGabungK(k,inti)},
    {nama:'Penutup',menit:m('penutup'),langkah:langkahGabungK(k,['penutup'])}];
}
function isiTahap(k,kunci){
  var v=k[kunci],langkah=[];
  if(Array.isArray(v)){for(var i=0;i<v.length;i++){var x=String(v[i]==null?'':v[i]).trim();if(x)langkah.push(x);}}
  var isi=langkah.length>1
    ?'<ol class="lk">'+langkah.map(function(x){var f=/^([A-Z][^:.!?\"]{2,70}):\s+([A-Z][\s\S]*)$/.exec(x);
      return '<li>'+(f&&f[1].split(/\s+/).length<=8&&!/^(guru|peserta|siswa|murid|kelompok|warga|tutor|perwakilan|setiap|masing|beberapa|semua|salah|ketua)\b/i.test(f[1])?'<b>'+esc(f[1])+':</b> '+esc(f[2]):esc(x))+'</li>';}).join('')+'</ol>'
    :esc(langkah[0]||(Array.isArray(v)?'':(v||'')));
  if(kunci!=='awal'||!k.ice)return isi;
  return '<b>\uD83C\uDFB2 Ice breaking:</b> '+esc(k.ice)+'<br>'+isi;
}
/* Elemen dimensi — diminta guru lewat kotak saran (Suwarni Ulan Rahayu,
   Matematika IV SD, 15 Sep 2026): modul hanya menyebut NAMA dimensinya,
   sehingga penilai tak bisa melihat elemen mana yang sebenarnya digarap. */
/* SENGAJA daftar bernomor, BUKAN tabel. Paginator (isiKertas/rapatkanKertas)
   memecah tabel baris demi baris dan mengulang kepalanya di tiap lembar —
   benar untuk tabel panjang seperti identitas, tetapi tabel tiga baris ini
   pernah terpecah menjadi tiga tabel berkepala ganda. Elemen non-tabel
   dipindahkan UTUH, persis seperti daftar "Tujuan Pembelajaran". */
/* Modul tanpa elemen (gratis): daftar bernomor + keterangan tiap dimensi —
   sama dengan docxgen.js (DocxGen.dplBaris) & lib/lembar.js. Dulu cuma satu
   baris nama dan dikira tidak ada (guru MTs, 7 Okt 2026). */
function dimensiDaftarHtml(d){
  var a=(Array.isArray(d&&d.dimensi)?d.dimensi:[]).filter(Boolean);if(!a.length)return '';
  var baris=function(n){var x=(window.DocxGen&&DocxGen.dplBaris)?DocxGen.dplBaris(n):String(n);var i=x.indexOf(' \u2014 ');
    return i>0?'<b>'+esc(x.slice(0,i))+'</b> \u2014 '+esc(x.slice(i+3)):'<b>'+esc(x)+'</b>';};
  return '<p><b>Dimensi Profil Lulusan yang dikembangkan:</b></p><ol>'+a.map(function(n){return '<li>'+baris(n)+'</li>';}).join('')+'</ol>'
   +((d._tier==='gratis'||d._tanpaKunci)?'<p style="font-size:.86em;color:#8a6d1f"> Elemen tiap dimensi beserta wujudnya pada materi ini tersedia di Paket Lengkap.</p>':'');
}
function dimensiElemenHtml(d){
  var de=(Array.isArray(d&&d.dimensiElemen)?d.dimensiElemen:[])
    .filter(function(x){return x&&x.dimensi&&x.elemen;});
  if(!de.length)return '';
  return '<p><b>Dimensi Profil Lulusan yang dikembangkan:</b></p><ol>'
   +de.map(function(x){return '<li><b>'+esc(x.dimensi)+'</b> \u2014 elemen: <i>'+esc(x.elemen)+'</i>'
     +(x.wujud?'<br>'+esc(x.wujud):'')+'</li>';}).join('')+'</ol>';
}
/* DESAIN TAHAP A (desain-modul.js, sama dengan Word): baris berwarna per tahap dan —
   bila semua tahap berupa daftar langkah — kolom Kegiatan Guru | Kegiatan Peserta Didik.
   brs: [{nama, sub, menit, warna, v, ice}] — dipakai format Pembelajaran Mendalam & 2022. */
function tabelKegW(brs){
  var DM=window.DesainModul;
  var dua=brs.every(function(b){return Array.isArray(b.v)&&b.v.length;})&&brs.some(function(b){return b.v.some(function(l){return DM.subjek(l)==='siswa';});});
  var sel=function(arr,ice){return isiTahap({awal:arr,ice:ice},'awal')||'—';};
  return '<table class="t kegt"><tr><th>Tahapan</th>'+(dua?'<th class="kg">Kegiatan Guru</th><th class="kg">Kegiatan '+(window._lastR&&/^paket\s/i.test((window._lastR.p||{}).jenjang||'')?'Warga Belajar':'Peserta Didik')+'</th><th>Alokasi</th>':'<th>Alokasi</th><th>Kegiatan Pembelajaran</th>')+'</tr>'
   +brs.map(function(b){
     var w=DM.warnaTahap(b.warna),gaya=' style="background:#'+w.muda+';--tw:#'+w.tua+'"';
     var tp='<td class="tp tw"'+gaya+'><span style="color:#'+w.tua+'">'+b.nama+'</span>'+(b.sub?'<i>'+esc(b.sub)+'</i>':'')+'</td>';
     var mn='<td class="mn"'+gaya+'>'+(b.menit!=null&&b.menit!==''?b.menit+' menit':'—')+'</td>';
     if(!dua)return '<tr>'+tp+mn+'<td'+gaya+'>'+isiTahap({awal:b.v,ice:b.ice},'awal')+'</td></tr>';
     var ps=DM.pisahLangkah(b.v);
     return '<tr>'+tp+'<td'+gaya+'>'+sel(ps.guru,null)+'</td><td'+gaya+'>'+sel(ps.siswa,b.ice)+'</td>'+mn+'</tr>';
   }).join('')+'</table>';
}
function pitaAlurHtml(mn,f22){
  var DM=window.DesainModul;if(!DM)return '';
  var seg=DM.pitaAlur(mn,f22);if(!seg.length)return '';
  return '<div class="pitaAlur">'+seg.map(function(x){return '<div style="flex:'+x.menit+';background:#'+x.tua+'"><b>'+x.menit+'\'</b>'+esc(x.nama)+'</div>';}).join('')+'</div>';
}
function tabelKeg(k,mn){
  if(window.DesainModul)return tabelKegW(TAHAPAN.map(function(t){return {nama:t.nama,sub:t.pm,menit:mn[t.k],warna:t.k,v:k[t.k],ice:t.k==='awal'?k.ice:null};}));
  return '<table class="t kegt"><tr><th>Tahapan</th><th>Alokasi</th><th>Kegiatan Pembelajaran</th></tr>'
   +TAHAPAN.map(function(t){
     return '<tr><td class="tp">'+t.nama+'<i>'+t.pm+'</i></td>'
      +'<td class="mn">'+mn[t.k]+' menit</td><td>'+isiTahap(k,t.k)+'</td></tr>';
   }).join('')+'</table>';
}
function tampilJP(){var h=$('jpHint'),pola=jpPilih();if(h)h.textContent=(pola==='3,2'?'✓ Jadwal 5 JP/minggu — ':'= ')+alokasiTeks($('fJenjang')?$('fJenjang').value:'SD',pola,pertPilih());var ph=$('jpPolaHint');if(ph)ph.style.display=pola==='3,2'?'block':'none';}
/* materi: pilih dari daftar kurikulum, atau ketik sendiri */
function bebasMateri(){var s=$('fMateri');return !!(s&&s.value==='__lain__');}
/* JUDUL KETIKAN SENDIRI YANG BUKAN NAMA TOPIK — cermin lib/judul-cacat.js
   (tests/judul-cacat.test.js menjalankan kasus yang sama pada keduanya).
   "[UJIAN pts1]", "PTS 1", "materi 3" dulu tersusun menjadi modul kosong dan
   terbit sebagai halaman SEO. Ditolak di borang, sebelum layar menyusun,
   dengan kalimat yang menyebut apa yang perlu ditulis. */
/* nama dokumen/kurikulum, bukan topik ("Rencana Pembelajaran Mendalam", "RPP Kelas 4") — cermin namaDokumen() */
var KATA_DOKUMEN_K=['rpp','rpm','rencana','pelaksanaan','modul','perangkat','lkpd','atp','prota','promes','prosem','silabus','kktp','kkm','kurikulum','deep','learning','mendalam','pembelajaran','ajar','administrasi','kbc'],KATA_PENYERTA_K=['merdeka','berbasis','cinta','k13','kurtilas','lembar','kerja','peserta','didik','alur','tujuan','capaian','cp','tp','program','tahunan','semester','smt','ganjil','genap','bahan','guru','kelas','fase','jenjang','sd','mi','smp','mts','sma','ma','smk','mak','paud','tk','ra','slb','untuk','dan','format','contoh','template','terbaru','lengkap','tahun','ajaran','pelajaran','mata','mapel','kelompok','umum','tematik','terpadu','integratif','matematika','ipa','ips','ipas','bahasa','indonesia','inggris','arab','jawa','sunda','daerah','pai','pendidikan','agama','islam','budi','pekerti','pancasila','ppkn','pkn','seni','budaya','rupa','musik','tari','teater','pjok','jasmani','olahraga','kesehatan','informatika','tik','prakarya','fikih','fiqih','akidah','aqidah','akhlak','quran','hadis','hadits','ski','sejarah','kebudayaan','geografi','ekonomi','sosiologi','fisika','kimia','biologi','muatan','lokal','mulok','kristen','katolik','hindu','buddha','khonghucu','ismuba','kemuhammadiyahan','aswaja','tahfidz'];
function namaDokumenK(k){var kata=k.replace(/[’']/g,'').split(/[^a-z0-9à-ÿ]+/).filter(Boolean);
  if(!kata.length||!kata.some(function(x){return KATA_DOKUMEN_K.indexOf(x)>=0;}))return false;
  return kata.every(function(x){return KATA_DOKUMEN_K.indexOf(x)>=0||KATA_PENYERTA_K.indexOf(x)>=0||/^\d+$/.test(x)||/^[ivx]+$/.test(x)||/^[a-f]$/.test(x);});}
function judulCacatK(judul){
  var t=String(judul==null?'':judul).replace(/\s+/g,' ').trim();
  if(!t)return 'kosong';
  if(/[\[\]{}<>_|~^*#@=\\]/.test(t))return 'simbol';
  var huruf=(t.match(/[a-zA-Zà-ÿ]/g)||[]).length;
  if(huruf<3||huruf/t.replace(/\s/g,'').length<0.4)return 'kurang huruf';
  if(/(.)\1{3,}/i.test(t.replace(/\s/g,'')))return 'huruf berulang';
  var k=t.toLowerCase();
  if(/\b(pts|pas|pat|uts|uas|sts|sas|asts|asas|asaj|psaj|pss|pat|anbk|tka)\s*-?\s*\d*\b/i.test(k))return 'nama ujian';
  if(/^(ujian|ulangan|ulangan harian|ul(?:\.|angan)? harian|penilaian|penilaian harian|penilaian akhir|penilaian tengah|evaluasi|latihan soal|soal|kisi[- ]kisi|remedial|pengayaan|tugas|pr|quiz|kuis|tes|test|try ?out|to)(\s+(ke-?)?\d+|\s+(semester|smt)\s*\d*|\s+[ivx]+)*$/i.test(k))return 'nama penilaian';
  if(/^(materi|bab|modul|pertemuan|tema|subtema|unit|topik|pelajaran|kd|tp|cp|atp)\s*[-.:]?\s*([ivx]+|\d+)([.\-]\d+)*$/i.test(k))return 'hanya nomor';
  if(/^(coba|cobacoba|coba[- ]coba|test(ing)?|tes\s*tes|asal|asdf\w*|qwe\w*|abc\w*|xyz|xxx+|aaa+|zzz+|lorem ipsum.*|untitled|tanpa judul|judul|contoh)$/i.test(k))return 'ketikan uji';
  if(namaDokumenK(k))return 'nama dokumen';
  /* bukan satu topik ("Seluruh materi", "Semua bab", "Materi semester 1") — cermin namaCakupan() lib/judul-cacat.js */
  var KC=['seluruh','semua','segala','keseluruhan','full','all','setahun','sesemester','rangkuman','ringkasan','kumpulan','gabungan'],
    KU=['materi','bab','topik','isi','pelajaran','mapel','kelas','semester','smt','ganjil','genap','satu','tahun','sub','subbab','kd','tp','cp','kompetensi','dasar','projek','proyek','buku','paket','sekaligus'],
    kt=k.replace(/[’']/g,'').split(/[^a-z0-9à-ÿ]+/).filter(Boolean);
  if(kt.length&&(kt.some(function(x){return KC.indexOf(x)>=0;})||(kt.indexOf('materi')>=0&&kt.some(function(x){return x==='semester'||x==='smt'||x==='setahun';})))
    &&kt.every(function(x){return KC.indexOf(x)>=0||KU.indexOf(x)>=0||KATA_PENYERTA_K.indexOf(x)>=0||/^\d+$/.test(x)||/^[ivx]+$/.test(x)||/^[a-f]$/.test(x);}))return 'bukan satu topik';
  return '';
}
/* contoh di pesan = materi kurikulum mapel & kelas yang sedang dipilih guru
   (isi daftar fMateri) — cermin contohTeks()/pilihContoh() di server */
function contohMateriK(){var s=$('fMateri');if(!s)return [];
  var d=[].slice.call(s.options).map(function(o){return o.value;}).filter(function(v){return v&&v!=='__lain__';});
  return d.length?[d[0],d[Math.floor(d.length/2)]]:[];}
function contohTeksK(contoh,satu){var c=[];(contoh||[]).forEach(function(x){var t=String(x==null?'':x).replace(/\s+/g,' ').trim();if(t&&t.length<=40&&!judulCacatK(t)&&c.indexOf(t)<0)c.push(t);});
  c=c.slice(0,satu?1:2);return c.length?'misalnya '+c.map(function(x){return '"'+x+'"';}).join(' atau '):'sesuai judul bab di buku pelajaran';}
function pesanJudulK(a,contoh){
  if(contoh===undefined)contoh=contohMateriK();
  if(a==='nama ujian'||a==='nama penilaian')return 'Tulis nama topik pelajarannya, '+contohTeksK(contoh)+'. Bank soalnya sudah ikut tersusun di dalam modul.';
  if(a==='nama dokumen')return 'Cukup tulis nama topik pelajarannya, '+contohTeksK(contoh)+'.';
  if(a==='bukan satu topik')return 'Satu modul untuk satu materi/bab ya, Bapak/Ibu — tulis satu topik, '+contohTeksK(contoh)+'. Rencana setahun sudah tersedia di Prota & Prosem serta CP · ATP · KKTP.';
  if(a==='hanya nomor')return 'Tulis nama topiknya, bukan hanya nomor bab — '+contohTeksK(contoh,true)+'.';
  return 'Judul materinya belum bisa kami terima. Tulis nama topik pelajarannya, '+contohTeksK(contoh)+'.';
}
function materiPilih(){
  if(bebasMateri())return (($('fMateriLain')||{}).value||'').trim();
  var mt=(($('fMateri')||{}).value||''),b=babSub();
  if(!b)return mt;
  if(SUB.k==='u')return b.unit[SUB.i]||'';
  if(SUB.k==='semua')return mt;
  if(SUB.k==='ketik')return (($('fSubLain')||{}).value||'').trim();
  return '';
}
/* Bab induk materi terpilih — dikirim ke server untuk subbab & materi ketikan
   di dalam bab (api/coba.js babIndukSah); kosong untuk seluruh bab/lainnya. */
function babPilih(){var b=babSub();return (b&&(SUB.k==='u'||SUB.k==='ketik'))?b.judul:'';}
/* ===== MATERI DALAM BAB =====
   Bab buku acuan yang punya ≥2 subbab memunculkan pilihan kedua: satu subbab,
   seluruh bab, atau ketik materi sendiri (masih di bab itu). Wajib dipilih —
   memilih bab saja dahulu diam-diam memadatkan seluruh bab ke satu modul. */
var SUB={bab:'',k:'',i:-1};
function babSub(){
  if(bebasMateri()||!window.babBuku)return null;
  var mt=(($('fMateri')||{}).value||'');if(!mt||mt==='__lain__')return null;
  var b=null;try{b=window.babBuku($('fJenjang').value,$('fMapel').value,$('fKelas').value,mt);}catch(e){}
  return (b&&b.unit&&b.unit.length>=2)?b:null;
}
function isiSubbab(){
  var el=$('grpSub');if(!el)return;
  var b=babSub();
  if(!b){el.hidden=true;SUB={bab:'',k:'',i:-1};return;}
  if(low(SUB.bab)!==low(b.judul))SUB={bab:b.judul,k:'',i:-1};
  var ist=b.istilah||'Bab',sat=(b.satuan||'Subbab').toLowerCase(),n=b.unit.length;
  $('subJudul').innerHTML='Materi dalam '+esc(ist)+' '+b.bab+' <span style="font-weight:600;color:#9a6a00;font-size:10.5px">· wajib dipilih</span>';
  var r=function(v,on,lbl){return '<label style="display:flex;gap:7px;align-items:flex-start;font-size:12.5px;line-height:1.35;padding:5px 2px;cursor:pointer;font-weight:'+(on?'800':'500')+';color:'+(on?'#0B3D2E':'#31473a')+'">'
    +'<input type="radio" name="subPil" value="'+v+'"'+(on?' checked':'')+' onchange="pilihSub(this.value)" style="width:auto;margin:2px 0 0;flex:none"><span>'+lbl+'</span></label>';};
  /* ✓ siap: subbab yang modulnya sudah ada di perpustakaan (muatTersedia) */
  var siap=function(t){return TERSEDIA.indexOf(low(t))>=0?' <span style="color:#158041;font-weight:800">✓ siap</span>':'';};
  $('subPilih').innerHTML=b.unit.map(function(u,i){return r('u'+i,SUB.k==='u'&&SUB.i===i,b.bab+'.'+(i+1)+' '+esc(u)+siap(u));}).join('')
    +r('semua',SUB.k==='semua','Seluruh '+esc(ist.toLowerCase())+' — '+n+' '+esc(sat)+' dalam 1 modul <span style="color:#7a8a80;font-weight:500">(disarankan '+Math.min(8,n)+' pertemuan)</span>')
    +r('ketik',SUB.k==='ketik','️ Ketik materi sendiri <span style="color:#7a8a80;font-weight:500">(masih di '+esc(ist)+' '+b.bab+')</span>');
  var inp=$('fSubLain');if(inp)inp.hidden=SUB.k!=='ketik';
  catatSub(b);
  el.hidden=false;
}
function catatSub(b){
  var nt=$('subNote');if(!nt)return;
  var paket=!!(window._punyaPaket||window._akunAdmin===true),n=b.unit.length;
  if(SUB.k==='semua'&&!paket&&n>2){
    nt.innerHTML=' Modul gratis berisi 2 pertemuan, sedangkan bab ini punya <b>'+n+' subbab</b>. Modul per subbab hasilnya lebih lengkap.';nt.hidden=false;
  }else if(SUB.k==='semua'&&paket&&pertPilih()<Math.min(8,n)){
    nt.innerHTML=' Bab ini punya <b>'+n+' subbab</b> — pilih minimal <b>'+Math.min(8,n)+' pertemuan</b> agar tiap subbab mendapat satu pertemuan.';nt.hidden=false;
  }else if(!nt._pindah){nt.hidden=true;nt.innerHTML='';}
}
function pilihSub(v){
  var b=babSub();if(!b)return;
  SUB.k=v.charAt(0)==='u'?'u':v;SUB.i=SUB.k==='u'?parseInt(v.slice(1),10):-1;
  var nt=$('subNote');if(nt)nt._pindah=false;
  isiSubbab();
  if(SUB.k==='ketik'){try{if(!window._seoPasang)$('fSubLain').focus();}catch(e){}}
  try{trk('cta',{k:'subbab',v:SUB.k==='u'?'sub':SUB.k,n:b.unit.length});}catch(e){}
  try{tampilJP();}catch(e){}try{tampilKopPrev();}catch(e){}try{sinkronLabelGo();}catch(e){}
}
function ketikSubLain(){var nt=$('subNote');if(nt&&nt._pindah){nt._pindah=false;nt.hidden=true;}try{tampilKopPrev();}catch(e){}try{sinkronLabelGo();}catch(e){}}
/* Ketikan yang ternyata nama subbab bab ini → subbab itu dipilih (modul baku,
   bisa dari perpustakaan). Ketikan yang ternyata bab/subbab LAIN di kelas ini
   → saran pindah; guru boleh mengabaikannya. */
function cekSubLain(){
  var b=babSub(),inp=$('fSubLain'),nt=$('subNote');if(!b||!inp||!nt)return;
  try{var rp=rapikanMateri(inp.value);if(rp&&rp!==inp.value)inp.value=rp;}catch(e){}   // huruf kapital & typo, sama dengan "ketik sendiri"
  var t=low(inp.value);if(!t)return;
  for(var i=0;i<b.unit.length;i++)if(low(b.unit[i])===t){inp.value='';pilihSub('u'+i);return;}
  var j=$('fJenjang').value,m=$('fMapel').value,kls=$('fKelas').value,lain=null;
  try{lain=window.babBuku(j,m,kls,inp.value)||(window.subbabBuku&&window.subbabBuku(j,m,kls,inp.value));}catch(e){}
  if(lain&&low(lain.judul)!==low(b.judul)){
    nt._pindah=true;
    nt.innerHTML=' “'+esc(inp.value.trim())+'” ada di <b>'+esc(lain.istilah||'Bab')+' '+lain.bab+' · '+esc(lain.judul)+'</b>. '
      +'<a href="#" onclick="pindahSubLain();return false" style="color:#1F6FB2;font-weight:800">Pindah ke sana →</a>';
    nt.hidden=false;try{trk('cta',{k:'subpindah'});}catch(e){}
  }
}
function pindahSubLain(){
  var inp=$('fSubLain');if(!inp)return;var v=inp.value.trim();inp.value='';
  var nt=$('subNote');if(nt){nt._pindah=false;nt.hidden=true;}
  /* bab tujuannya bisa di semester lain: buka daftar semua semester dulu, lalu
     semester mengikuti bab itu (sama dengan memilih bab dari daftar) */
  var sm=$('fSemester'),j=$('fJenjang').value,mp=$('fMapel').value,kls=$('fKelas').value,bb=null;
  try{bb=window.babBuku(j,mp,kls,v);}catch(e){}
  if(bb&&sm&&sm.value){sm.value='';isiMateri();$('fMateri').value=bb.judul;
    var o=$('fMateri').options[$('fMateri').selectedIndex],ds=o&&o.getAttribute('data-sem');if(ds)sm.value=ds;isiMateri();}
  pulihMateri(bb?bb.judul:v);
  if(bb){SUB.k='';isiSubbab();}
  try{trk('cta',{k:'subpindahok'});}catch(e){}
}
/* mapel bebas ketik — menampung kejuruan SMK, muatan lokal, & mapel langka */
function bebasMapel(){var s=$('fMapel');return !!(s&&s.value==='__lain__');}
function mapelPilih(){return bebasMapel()?(($('fMapelLain')||{}).value||'').trim():(($('fMapel')||{}).value||'');}
function cekMapelLain(){
  var inp=$('fMapelLain');if(!inp)return;
  var lain=bebasMapel();
  inp.style.display=lain?'block':'none';
  if(lain){if(!window._seoPasang){try{inp.focus();}catch(e){}}trk('mapellain',{});}
}
/* pemulihan riwayat: nilai tersimpan bisa mapel/materi ketikan sendiri */
function pulihMapel(m){
  if(!m)return;
  $('fMapel').value=m;
  if($('fMapel').value!==m){$('fMapel').value='__lain__';var i=$('fMapelLain');if(i)i.value=m;}
  cekMapelLain();
}
function pulihMateri(m,bab){
  if(!m)return;
  $('fMateri').value=m;
  if($('fMateri').value===m){if(!(SUB.k&&low(SUB.bab)===low(m)))SUB={bab:m,k:'semua',i:-1};cekMateriLain();return;}
  /* subbab buku → babnya dipilih, lalu subbab itu; materi ketikan yang dahulu
     disusun di dalam satu bab → bab itu + "ketik sendiri" */
  var j=$('fJenjang').value,mp=$('fMapel').value,kls=$('fKelas').value,sb=null;
  try{sb=window.subbabBuku&&window.subbabBuku(j,mp,kls,m);}catch(e){}
  var induk=sb?sb.judul:(bab||'');
  if(induk){
    $('fMateri').value=induk;
    /* bab induknya di semester lain → ikut pindah semester */
    var sm=$('fSemester');
    if($('fMateri').value!==induk&&sm&&sm.value){
      var smLama=sm.value;sm.value='';isiMateri();$('fMateri').value=induk;
      var o=$('fMateri').options[$('fMateri').selectedIndex],ds=o&&o.value===induk&&o.getAttribute('data-sem');
      sm.value=ds||smLama;isiMateri();$('fMateri').value=induk;
    }
    if($('fMateri').value===induk){
      SUB=sb?{bab:induk,k:'u',i:sb.sub-1}:{bab:induk,k:'ketik',i:-1};
      cekMateriLain();
      if(!sb){var sl=$('fSubLain');if(sl)sl.value=m;}
      if(babSub())return;
    }
  }
  $('fMateri').value=m;
  /* tautan lama membawa semester daftar lama; babnya bisa di semester lain buku */
  var smT=$('fSemester');
  if($('fMateri').value!==m&&smT&&smT.value&&window.bukuTambahan&&window.bukuTambahan(j,mp,kls)){
    var asal=smT.value;smT.value='';isiMateri();$('fMateri').value=m;
    var oT=$('fMateri').options[$('fMateri').selectedIndex],dT=oT&&oT.value===m&&oT.getAttribute('data-sem');
    smT.value=dT||asal;isiMateri();$('fMateri').value=m;
    if(dT){SUB={bab:m,k:'semua',i:-1};cekMateriLain();return;}
  }
  if($('fMateri').value!==m){$('fMateri').value='__lain__';cekMateriLain();var i=$('fMateriLain');if(i)i.value=m;}
}
/* Buku acuan yang urutan babnya SAMA PERSIS dengan daftar materi yang tampil
   — hanya dengan itu nomor bab boleh dicetak. Buku yang dipilih guru di kolom
   "Buku acuan" selalu sah (daftarnya memang bab buku itu). Selain itu null:
   tidak ada nomor bab karangan. */
function bukuDaftar(j,m,kls,daftar){
  try{
    if(!daftar||!daftar.length||!window.BUKU_ACUAN)return null;
    var id=bukuPilih();
    if(!id){
      if(!window.babBuku)return null;
      var b0=window.babBuku(j,m,kls,daftar[0]);if(!b0||b0.bab!==1)return null;
      for(var i=1;i<daftar.length;i++){var c=window.babBuku(j,m,kls,daftar[i]);if(!c||c.id!==b0.id||c.bab!==i+1)return null;}
      id=b0.id;
    }
    var B=window.BUKU_ACUAN[id];if(!B)return null;
    /* istilah & penerbit ikut data bab (mis. English for Nusantara: "Chapter") */
    var bx=window.babBuku?window.babBuku(j,m,kls,daftar[0]):null;if(bx&&bx.id!==id)bx=null;
    return {id:id,nama:B.nama||'',istilah:B.istilah||(bx&&bx.istilah)||'Bab',penerbit:B.penerbit||(bx&&bx.penerbit)||''};
  }catch(e){return null;}
}
/* Memilih materi: semester terisi sendiri dari kelompoknya (bila belum). */
var MAPEL_GURU_KELAS=['Matematika','Bahasa Indonesia','IPAS','Pendidikan Pancasila','Pendidikan Agama Islam'];
function pilihMateri(){
  var s=$('fMateri'),sm=$('fSemester');
  var o=s&&s.options[s.selectedIndex],ds=o&&o.getAttribute('data-sem');
  /* Guru Kelas memilih materi → kolom mapel pindah ke mapel aslinya (lihat isiMateri) */
  var mpGK=o&&o.getAttribute('data-mp'),fm=$('fMapel');
  if(mpGK&&fm&&low(fm.value)==='guru kelas'&&[].some.call(fm.options,function(x){return x.value===mpGK;})){
    var mtGK=o.value;
    if(sm&&ds)sm.value=ds;
    fm.value=mpGK;isiMateri();
    $('fMateri').value=mtGK;
    try{trk('cta',{k:'gurukelasmapel',mp:mpGK});}catch(e){}
    try{toast('Mapel diisi: '+mpGK);}catch(e){}
    cekMateriLain();
    return;
  }
  if(ds&&sm&&!sm.value){sm.value=ds;try{trk('cta',{k:'materibuku',sem:ds});}catch(e){}isiMateri();return;}
  cekMateriLain();
}
/* Keterangan di bawah kolom materi: buku sumbernya, dan isi bab terpilih. */
function infoMateriBuku(){
  var el=$('materiBukuInfo');if(!el)return;
  var j=$('fJenjang').value,m=$('fMapel').value,kls=$('fKelas').value,mt=($('fMateri')||{}).value||'';
  var bk=(m&&m!=='__lain__')?bukuDaftar(j,m,kls,materiAktif(j,m,kls)):null;
  var tb=(!bk&&m&&m!=='__lain__')?babTambahan(j,m,kls):null;
  if(tb&&window.babBuku&&window.babBuku(j,m,kls,mt))bk={id:tb.id,nama:tb.nama,istilah:tb.istilah};
  if(!bk){el.hidden=true;el.innerHTML='';return;}
  var b=(mt&&mt!=='__lain__'&&window.babBuku)?window.babBuku(j,m,kls,mt):null;
  el.innerHTML=' Sesuai buku <b>'+esc(bk.nama)+'</b>'+(bk.penerbit&&!/kemenag/i.test(bk.nama)?' ('+esc(bk.penerbit)+')':'')
    +(b&&b.id===bk.id&&b.tema&&!b.tambah?'<br> '+esc(bk.istilah)+' '+b.bab+' membahas: '+esc(b.tema):'');
  el.hidden=false;
}
function cekMateriLain(){
  try{infoMateriBuku();}catch(e){}
  try{isiSubbab();}catch(e){}
  var inp=$('fMateriLain');if(!inp)return;
  var lain=bebasMateri();
  inp.style.display=lain?'block':'none';
  var hint=$('materiLainHint');if(hint)hint.style.display=lain?'block':'none';
  if(lain){if(!window._seoPasang){try{inp.focus();}catch(e){}}trk('materilain',{});}
}
/* ===== RAPIKAN JUDUL MATERI KETIKAN GURU =====
   Judul yang diketik sendiri tercetak apa adanya di sampul, kop, nama berkas,
   dan dicari di perpustakaan. "sistem pencernan manusia" atau "SISTEM
   PENCERNAAN" tampak asal-asalan di sampul yang rapi. Di sini judul dirapikan
   saat kolom ditinggalkan dan sebelum disusun:
   · huruf besar-kecil mengikuti judul kurikulum: tiap kata berhuruf kapital,
     kata tugas (dan, di, untuk, yang, sampai …) kecil, singkatan (IPA, NKRI,
     PPKn) tetap — semuanya DIPELAJARI dari ±3.100 judul materi kurikulum,
     bukan daftar yang ditulis tangan;
   · typo 1 huruf dibetulkan ke kata yang ada di
     judul kurikulum & nama mapel — "pencernan" → "Pencernaan", "perkalin" →
     "Perkalian", "alquran" → "Al-Qur'an". Kata pendek (<6 huruf, kerap nama
     diri: "Malin" bukan "Malik"), angka, dan beda akhiran saja
     (-ku/-mu/-nya/-an/-i …, mis. "Hewan" vs "Hewani") tidak disentuh;
   · kata ulang tanpa strip dirangkai: "sifat sifat" → "Sifat-sifat";
   · judul yang ternyata sama dengan judul kurikulum memakai tulisan persisnya.
   Guru selalu melihat hasilnya di kolom dan dapat membatalkannya. */
var _kamusMateri=null;
var RAPI_KATA=/[A-Za-zÀ-ÿ0-9'’]+(?:-[A-Za-zÀ-ÿ0-9'’]+)*/g;
function kamusMateri(){
  if(_kamusMateri)return _kamusMateri;
  var judul={},bentuk={},frek={},polos={},W=window;
  var catat=function(k,w){bentuk[k]=bentuk[k]||{};bentuk[k][w]=(bentuk[k][w]||0)+1;};
  (function jalan(o){
    if(typeof o==='string'){
      judul[low(o)]=o;var i=0;
      o.replace(RAPI_KATA,function(w){
        var k=w.toLowerCase();frek[k]=(frek[k]||0)+1;
        var kp=k.replace(/['’-]/g,'');if(kp!==k){polos[kp]=polos[kp]||{};polos[kp][k]=(polos[kp][k]||0)+1;}
        w.split('-').forEach(function(b){var kb=b.toLowerCase();if(kb!==k)frek[kb]=(frek[kb]||0)+1;});
        // posisi awal selalu berkapital — hanya jadi bukti bila singkatan (≥2 kapital)
        if(i>0||/[A-Z].*[A-Z]/.test(w))catat(k,w);
        i++;return w;});
      return;
    }
    if(Array.isArray(o))o.forEach(jalan);
    else if(o&&typeof o==='object')for(var x in o)if(Object.prototype.hasOwnProperty.call(o,x))jalan(o[x]);
  })([W.MATERI_KELAS_LAMA,W.MATERI_SARAN,W.MATERI_KELAS,W.MAPEL_ALIAS,(function(){   // daftar lama lebih dulu (judul terbit tetap sah; judul kini menang) + nama mapel (PJOK, PPKn, Al-Islam …)
    var m=[];try{Object.keys(W.KELAS_JENJANG||{}).forEach(function(j){m=m.concat(W.mapelJenjang(j)||[]);});}catch(e){}return m;})(),
    'x PPKn PKn SBdP TIK NKRI UUD']);   // singkatan sekolah yang tak muncul di judul mana pun
  // "alquran"/"al quran" → bentuk bertanda petik & strip yang paling sering (al-qur'an)
  for(var kp in polos){var pk=polos[kp];polos[kp]=Object.keys(pk).sort(function(a,b){return pk[b]-pk[a];})[0];}
  var kata=Object.keys(frek).filter(function(k){return k.length>=5&&/^[a-zà-ÿ]+$/.test(k);});
  return (_kamusMateri={judul:judul,bentuk:bentuk,frek:frek,polos:polos,kata:kata});
}
/* jarak Damerau-Levenshtein terbatas: berhenti bila pasti > maks */
function jarakKata(a,b,maks){
  if(Math.abs(a.length-b.length)>maks)return maks+1;
  var d=[],i,j;
  for(i=0;i<=a.length;i++){d[i]=[i];}
  for(j=0;j<=b.length;j++)d[0][j]=j;
  for(i=1;i<=a.length;i++){
    var min=1e9;
    for(j=1;j<=b.length;j++){
      var c=a[i-1]===b[j-1]?0:1;
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
      if(d[i][j]<min)min=d[i][j];
    }
    if(min>maks)return maks+1;
  }
  return d[a.length][b.length];
}
var RAPI_AKHIRAN=['ku','mu','nya','an','kan','i','lah','kah'];
function betulkanKata(k){
  var K=kamusMateri();
  if(k.length<6||K.frek[k]||!/^[a-zà-ÿ]+$/.test(k))return k;
  var maks=1,terbaik=null,jb=maks+1,fb=0,kembar=false;
  for(var i=0;i<K.kata.length;i++){
    var c=K.kata[i];
    // beda akhiran saja → kata lain yang sah, bukan typo
    var pd=c.length>k.length?[c,k]:[k,c];
    if(pd[0].indexOf(pd[1])===0&&RAPI_AKHIRAN.indexOf(pd[0].slice(pd[1].length))>=0)continue;
    var jr=jarakKata(k,c,maks);if(jr>maks)continue;
    var f=K.frek[c];
    if(jr<jb||(jr===jb&&f>fb)){terbaik=c;jb=jr;fb=f;kembar=false;}
    else if(jr===jb&&f===fb)kembar=true;
  }
  return (terbaik&&!kembar)?terbaik:k;
}
function kapitalAwal(w){return w.charAt(0).toUpperCase()+w.slice(1);}
function rapikanMateri(s){
  var asli=String(s||'');
  var t=asli.replace(/\s+/g,' ').replace(/\s+([,.;:)])/g,'$1').replace(/([(])\s+/g,'$1').trim().replace(/[,;:]+$/,'');
  // titik penutup dibuang — kecuali milik singkatan (a.s., saw., dll.)
  if(!/(\b[a-z]\.[a-z]\.|\b(saw|swt|dll|dsb|dkk)\.)$/i.test(t))t=t.replace(/\.+$/,'');
  if(!t)return t;
  var K=kamusMateri();
  // "al quran" → satu kata sebelum dicocokkan
  t=t.replace(/\b(al)[ -]?(qur['’]?an)\b/ig,'$1-$2');
  // kata ulang tanpa strip: "sifat sifat" → "sifat-sifat"
  t=t.replace(/(^|[^A-Za-zÀ-ÿ])([A-Za-zÀ-ÿ]{2,}) \2(?=$|[^A-Za-zÀ-ÿ])/ig,function(m,a,b){return a+b+'-'+b.toLowerCase();});
  // ditulis kapital semua / kecil semua → bentuk huruf ketikan guru tak bisa dipercaya
  var seragam=t===t.toUpperCase()||t===t.toLowerCase();
  var ke=0,nKata=(t.match(RAPI_KATA)||[]).length;
  t=t.replace(RAPI_KATA,function(w){
    var awal=ke===0,akhir=++ke===nKata,k=w.toLowerCase(),hasil;
    if(!K.frek[k]&&K.polos[k.replace(/['’-]/g,'')])k=K.polos[k.replace(/['’-]/g,'')];
    if(!K.frek[k]&&w.indexOf('-')<0)k=betulkanKata(k);
    else if(!K.frek[k])k=k.split('-').map(betulkanKata).join('-');
    var bt=K.bentuk[k];
    if(bt){
      hasil=Object.keys(bt).sort(function(a,b){return bt[b]-bt[a];})[0];
    }else if(!seragam&&k===w.toLowerCase()&&/[A-Z]/.test(w.slice(1))){
      hasil=w;                                  // PPKn, IoT, HAM — biarkan seperti ketikan guru
    }else if(/^(i{1,3}|iv|vi{0,3}|ix|xi{0,2})$/.test(k)&&!awal){
      hasil=k.toUpperCase();                    // angka Romawi: Kelas IV, Bab II
    }else{
      hasil=k.split('-').map(function(b,i){return i===0?kapitalAwal(b):b;}).join('-');
    }
    // judul tak pernah berakhir dengan kata tugas: "Laut Dalam", bukan "Laut dalam"
    return (awal||akhir)?kapitalAwal(hasil):hasil;
  });
  return K.judul[low(t)]||t;
}
/* terapkan pada kolom: tulis balik hasilnya & beri tahu guru (dengan batalkan).
   Perapian lokal instan; judul di luar kurikulum lalu diperiksa ejaannya oleh
   Gemini (GET /api/coba?ejaan=, lihat lib/ejaan.js) — kata yang tak dikenal
   kamus lokal ("fotosintesi", "ekosistim") ikut terbetulkan. */
function tampilRapiMateri(asli){
  var inp=$('fMateriLain'),note=$('materiRapiNote');if(!inp)return;
  inp._asliRapi=asli;
  if(note){
    note.innerHTML=' Judul dirapikan otomatis dari “'+esc(asli)+'” · <a href="#" onclick="batalRapiMateri();return false">batalkan</a>';
    note.style.display='block';
  }
  tampilKopPrev();
}
window._ejaanSeq=0;window._ejaanTunggu=null;
function rapikanInputMateri(){
  var inp=$('fMateriLain');if(!inp||!bebasMateri())return;
  var v=inp.value;if(!v.trim()||v===inp._tolakRapi)return;
  if(inp._ejaanOk===v)return;                 // sudah dirapikan & diperiksa
  var r;try{r=rapikanMateri(v);}catch(e){return;}
  var asli=(inp._asliRapi&&inp._rapiDari===v)?inp._asliRapi:v.trim();
  if(r!==v){inp.value=r;}
  if(r!==asli){try{trk('materirapi',{});}catch(e){}tampilRapiMateri(asli);}
  inp._rapiDari=r;
  periksaEjaanMateri(r,asli);
}
function periksaEjaanMateri(r,asli){
  var inp=$('fMateriLain');if(!inp)return;
  var K;try{K=kamusMateri();}catch(e){return;}
  if(r.length<4||K.judul[low(r)]||!window.fetch){inp._ejaanOk=r;return;}   // judul kurikulum: sudah pasti benar
  var id=++window._ejaanSeq;
  var url='/api/coba?ejaan='+encodeURIComponent(r)+'&jenjang='+encodeURIComponent(($('fJenjang')||{}).value||'')
    +'&mapel='+encodeURIComponent(mapelPilih()||'');
  var janji=fetch(url).then(function(x){return x.json();}).then(function(j){
    if(id!==window._ejaanSeq||inp.value!==r||!bebasMateri())return;   // guru sudah mengetik lagi / sudah menyusun
    inp._ejaanOk=r;
    if(!j||!j.ok||!j.ubah||!j.judul)return;
    var baru;try{baru=rapikanMateri(j.judul);}catch(e){baru=j.judul;}
    if(baru===r)return;
    inp.value=baru;inp._rapiDari=baru;inp._ejaanOk=baru;
    try{trk('materirapi',{g:1});}catch(e){}
    tampilRapiMateri(asli);
  }).catch(function(){if(id===window._ejaanSeq&&inp.value===r)inp._ejaanOk=r;})
    .then(function(){if(window._ejaanTunggu===janji)window._ejaanTunggu=null;});
  window._ejaanTunggu=janji;
}
function batalRapiMateri(){
  var inp=$('fMateriLain'),note=$('materiRapiNote');if(!inp)return;
  window._ejaanSeq++;   // jawaban Gemini yang masih di jalan tidak boleh menimpa
  if(inp._asliRapi){inp.value=inp._asliRapi;inp._tolakRapi=inp._asliRapi;}
  if(note)note.style.display='none';
  tampilKopPrev();
}
function ketikMateriLain(){
  var inp=$('fMateriLain');if(inp){inp._asliRapi='';inp._rapiDari='';}
  var note=$('materiRapiNote');if(note)note.style.display='none';
  tampilKopPrev();
}
function tampilKopPrev(){
  var el=$('kopPrev');if(!el)return;
  var sek=sekolahLengkap();
  el.style.display=sek?'':'none'; // kosong → petunjuknya sudah di bawah kolom (sekHint)
  if(sek)el.innerHTML=' Tercetak di kop &amp; sampul: <b>'+esc(sek.toUpperCase())+'</b>';
}
/* Daftar materi SATU TAHUN (belum dibelah per semester). Diekstrak dari
   isiMateri() supaya penentu semester pendaratan SEO memakai sumber yang sama
   persis — kalau keduanya menghitung sendiri-sendiri, cepat atau lambat mereka
   berbeda dan materi yang sudah benar akan jatuh ke "ketik sendiri". */
function materiSetahun(j,m,kls){
  // materi menyesuaikan KELAS terpilih (peta per-kelas; guru kelas = gabungan mapel inti)
  var kunci=low(m)==='guru kelas'
    ? ['Matematika','Bahasa Indonesia','IPAS','Pendidikan Pancasila','Pendidikan Agama Islam']
    : [m];
  var AL=window.MAPEL_ALIAS||{}; if(AL[low(m)])kunci.push(AL[low(m)]);
  var daftar=[];
  kunci.forEach(function(kk){
    var d=(window.materiUntuk?window.materiUntuk(j,kk,kls):[]);
    d.forEach(function(x){if(daftar.indexOf(x)<0)daftar.push(x);});
  });
  if(!daftar.length){ // cadangan: daftar gabungan lama
    var map=(window.MATERI_SARAN||{})[j]||{};
    daftar=map[m]||map[AL[low(m)]]||[];
  }
  return daftar;
}
/* Semester tidak ada di tabel modul, jadi halaman SEO tidak dapat mengirimnya.
   Borang mewajibkannya DAN membelah daftar materi dengannya: tanpa penentu ini
   materi yang guru cari tidak ketemu di dropdown, jatuh ke "ketik sendiri",
   dan semester tertinggal kosong — dua langkah tambahan tepat sesudah janji
   "±1 menit". Posisi materi di daftar setahun menentukan semesternya. */
/* Sebagian mapel (agama minoritas, kekhususan SLB, Paket A/B/C, tematik PAUD)
   hanya punya daftar GABUNGAN yang sama untuk semua kelas. Di situ "separuh
   awal daftar setahun" tidak berarti apa-apa: kelas I dan kelas VI menerima
   daftar yang sama persis. Menurunkan semester dari sana tetap menghasilkan
   angka, dan angka itu tercetak di modul guru seolah-olah fakta. Lebih baik
   menjawab "tidak tahu" dan membiarkan guru memilih semesternya sendiri. */
function perKelasMateri(j,m,kls){
  if(typeof window.materiPerKelas!=='function')return false;
  if(window.materiPerKelas(j,m,kls))return true;
  var AL=window.MAPEL_ALIAS||{},a=AL[low(m)];
  return !!(a&&window.materiPerKelas(j,a,kls));
}
function semesterMateri(j,m,kls,mt){
  if(!perKelasMateri(j,m,kls))return '';
  var sb=null;try{sb=window.subbabBuku&&window.subbabBuku(j,m,kls,mt);}catch(e){}
  if(sb&&sb.tambah&&materiSetahun(j,m,kls).some(function(x){return low(x)===low(mt);}))sb=null;   // judul daftar lama: semesternya tetap
  var d=((sb||(window.babBuku&&window.babBuku(j,m,kls,mt)))?setahunBuku({jenjang:j,mapel:m,kelas:kls,materi:mt}):null)||materiSetahun(j,m,kls),t=low(sb?sb.judul:mt);
  for(var i=0;i<d.length;i++)if(low(d[i])===t)return i<Math.ceil(d.length/2)?'1':'2';
  /* judul topik dari daftar lama (sebelum diganti bab buku) — semesterLama() di materi-saran.js */
  try{return (window.semesterLama&&window.semesterLama(j,m,kls,mt))||'';}catch(e){return '';}
}
/* ===== BUKU ACUAN ===== lihat BUKU_ACUAN di app/materi-saran.js */
function bukuTersedia(j,m,kls){try{return (window.bukuUntuk&&m&&m!=='__lain__')?(window.bukuUntuk(j,m,kls)||[]):[];}catch(e){return [];}}
function bukuPilih(){var g=$('grpBuku'),s=$('fBuku');return (g&&!g.hidden&&s&&s.value)||'';}
/* Tampilkan pilihan buku bila ada untuk jenjang+mapel+kelas ini. Pilihan
   terakhir guru diingat per perangkat, supaya ganti kelas tidak mengulang. */
function aturBuku(j,m,kls){
  var g=$('grpBuku'),s=$('fBuku');if(!g||!s)return;
  var ada=bukuTersedia(j,m,kls);
  if(!ada.length){g.hidden=true;return;}
  var kini=s.value;
  if(!kini&&!s.getAttribute('data-sentuh')){try{kini=localStorage.getItem('bukuAcuan')||'';}catch(e){}}
  s.innerHTML='<option value="">Umum — daftar materi</option>'+ada.map(function(b){
    return '<option value="'+esc(b.id)+'">'+esc(b.nama)+'</option>';}).join('');
  s.value=ada.some(function(b){return b.id===kini;})?kini:'';
  g.hidden=false;
}
function pilihBuku(){
  var s=$('fBuku');if(!s)return;
  s.setAttribute('data-sentuh','1');
  try{localStorage.setItem('bukuAcuan',s.value||'');}catch(e){}
  trk('buku',{b:s.value||'umum'});
  isiMateri();
}
/* Daftar materi setahun yang berlaku di borang: bab buku bila buku dipilih. */
function materiAktif(j,m,kls){
  var b=bukuPilih();
  if(b&&window.materiBuku){var d=window.materiBuku(b,j,m,kls)||[];if(d.length)return d;}
  return materiSetahun(j,m,kls);
}
/* Bab buku yang ditambahkan di atas daftar lama (madrasah Kemenag 2025) — hanya
   bila guru belum memilih buku di kolom "Buku acuan". */
function babTambahan(j,m,kls){
  if(bukuPilih()||!window.bukuTambahan)return null;
  try{return window.bukuTambahan(j,m,kls);}catch(e){return null;}
}
/* Modul (dari mana pun asalnya: borang, klaim, pustaka) yang materinya bab
   buku acuan → daftar setahun bab buku itu; selain itu null. Dipakai peta
   materi di berkas Word dan papan "sisa materi setahun". */
function setahunBuku(p){
  try{
    var b=(p&&window.babBuku)?(window.babBuku(p.jenjang,p.mapel,p.kelas,p.materi)||(window.subbabBuku&&window.subbabBuku(p.jenjang,p.mapel,p.kelas,p.materi))):null;
    var d=b&&window.materiBuku?window.materiBuku(b.id,p.jenjang,p.mapel,p.kelas):null;
    return (d&&d.length)?d:null;
  }catch(e){return null;}
}
function isiMateri(){
  var j=$('fJenjang').value,m=$('fMapel').value,kls=$('fKelas').value,sem=(($('fSemester')||{}).value||'');
  aturBuku(j,m,kls);
  var materiSebelum=(($('fMateri')||{}).value)||'';
  var infoSeni=$('infoSeniSemester');
  if(infoSeni)infoSeni.style.display=/Seni (Musik|Rupa) \(Semester 1\) \+ Seni (Musik|Rupa) \(Semester 2\)/.test(m||'')?'block':'none';
  if(!m){ // mapel belum dipilih → daftar materi menunggu
    $('fMateri').innerHTML='<option value="" disabled selected>— pilih mata pelajaran dulu —</option>';
    var lb=$('lblSiap');if(lb)lb.textContent='';
    cekMapelLain();cekMateriLain();tampilJP();
    return;
  }
  if(m==='__lain__'){ // mapel ketik sendiri → materi otomatis ketik sendiri juga
    $('fMateri').innerHTML='<option value="__lain__" selected>️ Ketik judul materinya di bawah</option>';
    var lb2=$('lblSiap');if(lb2)lb2.textContent='';
    cekMapelLain();cekMateriLain();tampilJP();
    return;
  }
  cekMapelLain();
  /* GURU KELAS (guru SD Paket 30, 25 Nov 2026: "kok modulnya terkusus di mtk ya —
     materinya tetap mtk itu"). Daftar gabungan lima mapel dulu DIBELAH DUA untuk
     semester, jadi Semester 1 hampir seluruhnya Matematika. Kini materi
     dikelompokkan PER MAPEL × SEMESTER; memilih materi memindahkan kolom mapel ke
     mapel aslinya (pilihMateri) supaya CP, judul, dan identitas modulnya benar. */
  if(low(m)==='guru kelas'){
    var gk='',semuaGK=[];
    MAPEL_GURU_KELAS.forEach(function(kk){
      var d=(window.materiUntuk?window.materiUntuk(j,kk,kls):[])||[];if(!d.length)return;
      var bt=Math.ceil(d.length/2);
      [['1',d.slice(0,bt)],['2',d.slice(bt)]].forEach(function(pr){
        if((sem&&sem!==pr[0])||!pr[1].length)return;
        gk+='<optgroup label="'+esc(kk)+' · Semester '+pr[0]+'">'+pr[1].map(function(x){semuaGK.push(x);
          return '<option value="'+esc(x)+'" data-sem="'+pr[0]+'" data-mp="'+esc(kk)+'">'+esc(x)+'</option>';}).join('')+'</optgroup>';
      });
    });
    $('fMateri').innerHTML='<option value="" disabled selected>— pilih materi (dikelompokkan per mapel) —</option>'+gk+'<option value="__lain__">️ Materi lain — ketik sendiri…</option>';
    if(materiSebelum==='__lain__'||semuaGK.indexOf(materiSebelum)>=0)$('fMateri').value=materiSebelum;
    cekMateriLain();tampilJP();
    return;
  }
  var daftar=materiAktif(j,m,kls);
  /* MATERI SESUAI BUKU (pemilik, 23 Okt 2026 — guru: "biar kita tau materi
     di bab 1 atau bab 2"). Bila daftarnya bab buku acuan, tiap pilihan diberi
     nomornya ("Bab 1 · Mengenal Perasaan") memakai istilah bukunya sendiri
     (Bab/Unit/Pelajaran). SEMUA bab langsung tampil per semester: dulu kolom
     ini kosong ("pilih semester dulu") sehingga guru mengira materinya tidak
     bisa dipilih. Memilih bab mengisi semesternya sendiri (pilihMateri()).
     Pembagian tengah tetap SARAN, sama dengan semesterMateri(). */
  var batas=Math.ceil(daftar.length/2),bk=bukuDaftar(j,m,kls,daftar),tb=babTambahan(j,m,kls);
  var opsi=function(x,i,smt){
    var ada=TERSEDIA.indexOf(low(x))>=0;
    var lbl=(bk?bk.istilah+' '+(i+1)+' · ':'')+x;
    return '<option value="'+esc(x)+'" data-sem="'+smt+'" data-lbl="'+esc(lbl)+'">'+(ada?'✓ ':'')+esc(lbl)+(ada?' (siap)':'')+'</option>';
  };
  var lain='<option value="__lain__">️ Materi lain — ketik sendiri…</option>';
  if(tb){
    /* MADRASAH (pemilik, 23 Des 2026): bab buku Kemenag 2025 bernomor di atas,
       daftar materi lama tetap di bawahnya supaya modul & tautan lama tetap kena. */
    var bb=Math.ceil(tb.bab.length/2),semB=function(i,b){return i<b?'1':'2';},isiB='',isiL='';
    var adaBab=tb.bab.map(low),tampil=[];
    ['1','2'].forEach(function(smt){
      if(sem&&sem!==smt)return;
      var g=smt==='1'?'Semester 1':'Semester 2',ob='',ol='';
      tb.bab.forEach(function(x,i){if(semB(i,bb)===smt){bk=tb;ob+=opsi(x,i,smt);tampil.push(x);}});
      daftar.forEach(function(x,i){if(semB(i,batas)===smt&&adaBab.indexOf(low(x))<0){bk=null;ol+=opsi(x,i,smt);tampil.push(x);}});
      if(ob)isiB+='<optgroup label="Buku Kemenag 2025 · '+g+'">'+ob+'</optgroup>';
      if(ol)isiL+='<optgroup label="Materi lainnya · '+g+'">'+ol+'</optgroup>';
    });
    $('fMateri').innerHTML=(sem?'':'<option value="" disabled selected>— pilih materi —</option>')+isiB+isiL+lain;
    daftar=tampil;
  }else if(!sem){
    if(!daftar.length||!perKelasMateri(j,m,kls)){
      $('fMateri').innerHTML='<option value="" disabled selected>— pilih semester dulu —</option>'+lain;
      var lb3=$('lblSiap');if(lb3)lb3.textContent='';
      cekMateriLain();tampilJP();
      return;
    }
    $('fMateri').innerHTML='<option value="" disabled selected>— pilih materi —</option>'
      +'<optgroup label="Semester 1 / Ganjil">'+daftar.slice(0,batas).map(function(x,i){return opsi(x,i,'1');}).join('')+'</optgroup>'
      +(daftar.length>batas?'<optgroup label="Semester 2 / Genap">'+daftar.slice(batas).map(function(x,i){return opsi(x,i+batas,'2');}).join('')+'</optgroup>':'')
      +lain;
  }else{
    var awal=sem==='1'?0:batas;
    daftar=sem==='1'?daftar.slice(0,batas):daftar.slice(batas);
    $('fMateri').innerHTML=daftar.map(function(x,i){return opsi(x,i+awal,sem);}).join('')+lain;
  }
  /* PILIHAN MATERI DIPERTAHANKAN, sama seperti mapel & kelas di isiMapel().
     Memilih status sekolah (wajib) memanggil isiMapel() → isiMateri(), dan
     dulu daftar materi disusun ulang dengan pilihan PERTAMA: guru yang datang
     dari halaman SEO "Pecahan" lalu mengetuk "Negeri" diam-diam menyusun
     "Bilangan Cacah Besar" — kolom materinya terlipat, jadi ia tidak pernah
     melihat pergantian itu sampai modul yang salah terbuka. Materi lama
     dipertahankan selama masih ada di daftar yang baru (ganti mapel/kelas/
     semester tetap mengganti daftarnya); "ketik sendiri" juga dipertahankan. */
  if(materiSebelum==='__lain__'||(materiSebelum&&daftar.indexOf(materiSebelum)>=0))$('fMateri').value=materiSebelum;
  /* mapel tanpa daftar materi (mis. Nahwu Shorof — kitab & urutannya beda tiap
     madrasah): guru menulis sendiri, contohnya disesuaikan mapel */
  try{var inpL=$('fMateriLain');if(inpL)inpL.placeholder=!daftar.length&&/nahwu|sh?[ao]r[ao]f/i.test(m)?"Tulis materi dari kitab Anda, mis. Mubtada' dan Khabar":'Tulis judul materi Anda sendiri';}catch(e){}
  cekMateriLain();tampilJP();
  muatTersedia();
}
function muatTersedia(){
  var j=$('fJenjang').value,m=$('fMapel').value;
  fetch('/api/modul?listmateri=1&jenjang='+encodeURIComponent(j)+'&mapel='+encodeURIComponent(m))
   .then(function(r){return r.json()}).then(function(x){
     TERSEDIA=((x&&x.materi)||[]).map(low);
     var op=$('fMateri').options,n=0;
     for(var i=0;i<op.length;i++){
       if(op[i].value==='__lain__'||!op[i].value)continue; // "ketik sendiri" & "— pilih materi —" bukan nama materi — jangan ditimpa
       var ada=TERSEDIA.indexOf(low(op[i].value))>=0;if(ada)n++;
       /* data-lbl membawa nomor bab ("Bab 1 · …") — jangan hilang saat diberi ✓ */
       op[i].text=(ada?'✓ ':'')+(op[i].getAttribute('data-lbl')||op[i].value)+(ada?' (siap)':'');}
     $('lblSiap').textContent=n?('· '+n+' materi sudah siap '):'';
     try{isiSubbab();}catch(e){}
   }).catch(function(){});
}

/* ---------- HALAMAN 2: PROSES (layar penuh) ----------
   Nama guru disebut dan tiap proses dijelaskan satu per satu supaya menunggu
   ±1 menit tidak terasa membosankan. Urutan langkah mengikuti proses nyata
   di lib/resep.js. */
function layarTahapan(p){
  // langkah menyebut regulasi yang benar-benar dipakai — guru melihat modulnya
  // disusun dari acuan TERKINI, bukan template lama
  var mad=/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang||''),kes=/^paket\s/i.test(p.jenjang||''),slbJ=isSLB(p.jenjang);
  var aswj=/aswaja|ke-?nu-?an/i.test(p.mapel||'');
  var ismubaM=isMuh()&&/al.?islam|kemuhammadiyahan|praktik ibadah|qur.?an dan hadis/i.test(p.mapel||'');
  var agama=/pendidikan agama|budi pekerti/i.test(p.mapel||'');
  /* Kekhasan lembaga dikenali dari nama mapel, naungan Kemenag dari jenjang —
     madrasah Muhammadiyah/NU punya keduanya. Payung Kurikulum Berbasis Cinta
     karena itu tetap disebut, persis seperti acuan yang dipakai lib/resep.js. */
  var payungMad=mad?' di bawah payung Kurikulum Berbasis Cinta':'';
  var cp=aswj?'standar Aswaja LP Ma\u2019arif PBNU'+payungMad
    :ismubaM?'CP ISMUBA 2024 (SK Majelis Dikdasmen 221/2024)'+payungMad
    :mad?'CP madrasah SK Dirjen Pendis 9941/2025 (Kurikulum Berbasis Cinta)'
    :kes?'CP pendidikan kesetaraan (Permendikbudristek 12/2024)'
    :slbJ?'CP pendidikan khusus'+(p.hambatan?' — akomodasi '+p.hambatan:'')
    :agama?'CP terbaru 046/H/KR/2025 jo. 020/2026'
    :'CP terbaru Kepka BSKAP 046/H/KR/2025';
  var kls=p.mapel+' kelas '+p.kelas+(p.semester?' semester '+p.semester:'');
  /* MEMBUKA modul yang sudah ada (rak akun, modul gratis lama, pindah peramban):
     jumlah pertemuan dan isinya ditentukan modul itu sendiri, bukan pilihan
     borang saat ini — jadi tidak ada angka yang disebut di sini. */
  if(!p.pert)return [
    'Mencari modul "'+p.materi+'" di rak akun Anda',
    'Memuat isi modul '+kls+' — identitas, pertemuan, LKPD, dan asesmen',
    'Memasang kop sekolah di setiap halaman & nama Anda di sampul, identitas, dan pengesahan',
    'Menyiapkan berkas Word & PDF untuk diunduh ulang'
  ];
  /* MENYUSUN modul baru: setiap langkah mengikuti pilihan guru di borang —
     jumlah pertemuan, buku acuan, Lengkap+, dan hak paket (lib/resep.js:
     gratis 4–5 sub-bab tanpa kunci & tanpa ice breaking; paket 5–8 sub-bab). */
  var paket=!!window._punyaPaket||window._akunAdmin===true;
  var n=Number(p.pert)||pertPilih(),bk=$('fBuku'),buku='';
  try{if(bukuPilih()&&bk&&bk.selectedIndex>0)buku=bk.options[bk.selectedIndex].text;}catch(e){}
  var plus=paket&&plusPilih();
  return [
    'Membaca '+cp+' untuk '+kls+(buku?', mengikuti bab buku '+buku:''),
    'Identifikasi materi 4 dimensi pengetahuan + tujuan & ATP',
    'Merancang '+n+' pertemuan rumus 8-3-3-4 — model, tujuan & menit per tahapan'+(paket?' + ice breaking pembuka':'')+' (Mindful·Meaningful·Joyful)',
    'Menulis bahan ajar "'+p.materi+'" ('+(paket?'5–8':'4–5')+' sub-bab) + lintas disiplin ilmu',
    'Menyusun LKPD, asesmen & KKTP (Standar Proses 1/2026) + bank soal'+(paket?' & kunci jawaban':''),
    plus?'Merakit lampiran Lengkap+ — LKPD tiap pertemuan, peta konsep, refleksi, remedial & pengayaan':null,
    'Memasang kop sekolah di setiap halaman & nama Anda di sampul, identitas, dan pengesahan'
  ].filter(Boolean);
}
var _layarIv=null,_layarInfoIv=null,_layarN=0,_layarI=-1,_layarInfoI=0;
var LAYAR_INFO=[
  ['TAHUKAH ANDA?','Hasil tidak hilang','Setelah selesai, modul tersimpan di rak akun dan bisa diunduh ulang kapan saja.'],
  ['SEDANG DIPERIKSA','Isi dibuat saling selaras','Tujuan, kegiatan, LKPD, asesmen, dan soal disusun untuk mengukur konsep yang sama.'],
  ['SIAP DIGUNAKAN','Word dan PDF atas nama Anda','Nama guru dan kop sekolah dipasang otomatis agar berkas siap diedit maupun dicetak.'],
  ['PEMBELAJARAN MENDALAM','Bukan sekadar template kosong','Setiap pertemuan memiliki model, tujuan, serta alokasi menit untuk lima tahap kegiatan.'],
  ['TETAP DI HALAMAN INI','Modul panjang perlu waktu lebih lama','Pilihan hingga 8 pertemuan dapat memerlukan waktu sampai 5 menit. Mesin masih bekerja untuk Anda.']
];
var LAYAR_INFO_SEMUA=LAYAR_INFO.slice();
/* Kartu info mengikuti modul yang sedang disiapkan: kartu "modul panjang"
   hanya untuk 5–8 pertemuan dan menyebut angka pilihan guru; saat membuka
   modul dari rak, kartu tentang proses menyusun tidak relevan. */
function aturLayarInfo(p){
  var n=Number(p&&p.pert)||0;
  LAYAR_INFO=LAYAR_INFO_SEMUA.filter(function(x){
    if(x[0]==='TETAP DI HALAMAN INI')return n>=5;
    if(x[0]==='SEDANG DIPERIKSA'||x[0]==='PEMBELAJARAN MENDALAM')return !!n;
    return true;
  }).map(function(x){
    return x[0]==='TETAP DI HALAMAN INI'?[x[0],'Modul '+n+' pertemuan perlu waktu lebih lama','Modul '+n+' pertemuan dapat memerlukan waktu sampai 5 menit. Mesin masih bekerja untuk Anda.']:x;
  });
}
function layarInfoTampil(i){
  var el=$('lInfo');if(!el)return;_layarInfoI=i%LAYAR_INFO.length;var x=LAYAR_INFO[_layarInfoI];
  el.innerHTML='<div class="linfo-slide"><span class="linfo-kicker">'+esc(x[0])+'</span><div class="linfo-title">'+esc(x[1])+'</div><div class="linfo-copy">'+esc(x[2])+'</div></div><div class="linfo-dots" aria-hidden="true">'+LAYAR_INFO.map(function(_,n){return '<i class="'+(n===_layarInfoI?'on':'')+'"></i>';}).join('')+'</div>';
}
function layarInfoMulai(){clearInterval(_layarInfoIv);layarInfoTampil(0);_layarInfoIv=setInterval(function(){layarInfoTampil(_layarInfoI+1);},9000);}
function layarBuka(nama,p,pesan){
  var t=layarTahapan(p);_layarN=t.length;_layarI=-1;
  try{aturLayarInfo(p);}catch(e){}
  /* catatan waktu di kaki layar mengikuti modul yang sedang disiapkan */
  var lw=$('lWaktu'),np=Number(p&&p.pert)||0;
  if(lw)lw.textContent=!np?'Biasanya hanya beberapa detik · jangan tutup halaman ini'
    :np>=5?'Modul '+np+' pertemuan bisa memerlukan waktu hingga 5 menit · jangan tutup halaman ini'
    :'Biasanya sekitar 1 menit · jangan tutup halaman ini';
  var panggil=(nama||'').split(',')[0].trim();
  $('lHai').innerHTML='Sebentar ya, <span>'+esc(panggil)+'</span> ';
  $('lSub').textContent=pesan||('Modul "'+p.materi+'" sedang disusun atas nama Anda');
  $('lTahap').innerHTML=t.map(function(x,i){return '<li id="lt'+i+'"><i>'+(i+1)+'</i><span>'+esc(x)+'</span></li>';}).join('');
  try{layarTambahan(nama,p);}catch(e){}
  layarInfoMulai();
  $('layar').style.display='block';
  try{window.scrollTo(0,0);}catch(e){}
}
function layarMaju(){
  if(_layarI>=0){var s=$('lt'+_layarI);if(s){s.className='beres';s.querySelector('i').textContent='✓';}}
  _layarI++;
  if(_layarI<_layarN){var k=$('lt'+_layarI);if(k){k.className='kerja';k.querySelector('i').textContent='';}}
}
/* ===== LAYAR TUNGGU YANG HIDUP (Okt 2026) =====
   Modul 6–8 pertemuan bisa makan waktu sampai ±5 menit. Supaya tidak terasa
   diam: (1) sampul modul guru sendiri tampil duluan dan gayanya bisa dipilih,
   (2) bilah progres + perkiraan sisa waktu + centang per pertemuan,
   (3) guru boleh pindah aplikasi: judul tab menunjukkan progres, lalu
   " Modul siap!" dan getar singkat saat selesai.
   Server tidak mengirim progres sungguhan — semua angka di sini PERKIRAAN
   dari lama penyusunan, dan layar menyebutnya begitu. */
var _layarP=null,_layarMulaiT=0,_layarE=0,_judulAsli='';
/* perkiraan lama menyusun (detik): ±1 menit untuk 1–2 pertemuan, ±3,5 menit untuk 8 */
function layarPerkiraan(n){return 35+22*(Number(n)||3);}
function fmtSisa(d){
  if(d<=0)return 'hampir selesai…';
  if(d<60)return '± '+Math.max(10,Math.round(d/10)*10)+' detik lagi';
  var m=Math.floor(d/60),dt=Math.round((d-m*60)/10)*10;
  if(dt===60){m++;dt=0;}
  return '± '+m+' menit'+(dt?' '+dt+' detik':'')+' lagi';
}
/* sampul pratinjau: data borang (judul, mapel, kelas, nama, sekolah, logo,
   tahun pelajaran) dengan tema GAYA — sama dengan sampul halaman hasil */
function sampulLayar(p,nama){
  var mad=/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang||''),sek=sekolahLengkap(),muh=/muhammadiyah/i.test(sek);
  var muhK=muh&&mapelIsmuba(p.mapel,mad);
  var no={I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10,XI:11,XII:12}[String(p.kelas||'').toUpperCase().split(/[^IVX]/)[0]]||parseInt(p.kelas,10)||0;
  var fase=!no?'':no<=2?'A':no<=4?'B':no<=6?'C':no<=9?'D':no===10?'E':'F';
  var gaya=GAYA,P=warnaJenjang(p.jenjang,mad||muh);
  if(gaya==='merahputih')P={a:'#9b0f22',b:'#c8102e',c:'#f2c4c4',t:'#7a0c1b'};
  var label=muhK?(mad?'KURIKULUM BERBASIS CINTA · ISMUBA':'KURIKULUM ISMUBA'):(mad?'KURIKULUM BERBASIS CINTA':'KURIKULUM MERDEKA');
  /* ukuran seperti ukurKertas() untuk lembar selebar 340px: huruf 2,1% lebar, isi sampul 14/458 */
  return '<div class="kertas sampul g-'+gaya+'" style="font-size:7.14px">'+sampulSVG(gaya,P)
   +'<div class="ct" style="font-size:10.39px">'
   +(mad?'':((!muh&&stSek()!=='a')?'<div class="cmb"><img src="/img/logo-merdeka.png" alt=""></div>':''))
   +(mad?'':logoSampul(muh,mad))
   +'<div><span class="cpill" style="background:'+P.a+';color:#fff">'+label+'</span></div>'
   +'<div class="cmid"><div class="clab" style="color:'+P.a+'">MODUL AJAR</div>'
   +'<div class="ctit" style="font-size:'+ukuranJudul(p.materi,2.3)+'em;color:'+P.a+';text-shadow:none">'+esc(p.materi)+'</div>'
   +'<div class="cgar"></div>'
   +'<div class="cchip" style="background:#fff;border:1.5px solid '+P.a+';color:#22392c">'+esc(p.mapel)+' \u00b7 Kelas '+esc(p.kelas)+(fase?' \u00b7 Fase '+fase:'')+'</div></div>'
   +'<div class="cbox"><span>DISUSUN OLEH</span><b style="'+gayaNama(nama,1.32)+'">'+esc(nama)+'</b>'+(sek?'<i>'+esc(sek)+'</i>':'')+'<em>Tahun Pelajaran '+taPilih()+'</em></div>'
   +'</div></div>';
}
var GAYA_LAYAR=[['ceria','Ceria'],['klasik','Klasik'],['gelombang','Gelombang'],['minimal','Minimalis'],['merahputih','Merah Putih'],['geometri','Geometris']];
function gambarSampulLayar(){
  var el=$('lSampul'),p=_layarP;if(!el||!p)return;
  var nama=(($('fNama')||{}).value||'').trim()||window._layarNama||'Nama Guru';
  el.innerHTML='<div class="lsam"><div class="lsam-mini">'+sampulLayar(p,nama)+'</div>'
   +'<div class="lsam-ket"><b>Sampul modul Anda sudah siap </b><small>Pilih gayanya sambil menunggu — langsung dipakai saat modul jadi.</small>'
   +'<div class="lsam-gaya">'+GAYA_LAYAR.map(function(g){return '<button type="button" class="'+(g[0]===GAYA?'on':'')+'" onclick="gayaLayar(\''+g[0]+'\')">'+g[1]+'</button>';}).join('')+'</div></div></div>';
}
/* sama dengan gantiGaya, tetapi TIDAK merender ulang modul lama di belakang
   layar — modul baru belum ada; pilihannya dipakai saat render() nanti */
function gayaLayar(g){
  if(GAYA_ADA.indexOf(g)<0)return;
  GAYA=g;try{localStorage.setItem('cobaGaya',g);}catch(e){}
  try{sinkronGaya();}catch(e){}
  trk('cta',{k:'gaya-'+g,d:'layar'});
  gambarSampulLayar();
}
function layarTambahan(nama,p){
  var susun=!!(p&&p.pert);
  _layarP=susun?p:null;_layarMulaiT=0;window._layarNama=nama||'';_layarE=susun?layarPerkiraan(p.pert):0;
  $('layar').classList.toggle('ada-sampul',susun);
  $('lSampul').innerHTML='';$('lProg').innerHTML='';$('lTab').innerHTML='';
  if(!susun)return;
  gambarSampulLayar();
  $('lProg').innerHTML='<div class="lprog"><div class="lprog-t"><b id="lpPersen">Memeriksa perpustakaan modul…</b><em id="lpSisa"></em></div>'
   +'<div class="lprog-bar"><i id="lpBar"></i></div><small>Perkiraan dari lama penyusunan modul '+p.pert+' pertemuan</small></div>';
  /* centang per pertemuan di bawah langkah "Merancang N pertemuan" */
  var li=$('lt2'),pp='';
  for(var k=1;k<=p.pert;k++)pp+='<span id="lpp'+k+'">P'+k+'</span>';
  if(li)li.querySelector('span').insertAdjacentHTML('beforeend','<div class="lpert" id="lPert">'+pp+'</div>');
  $('lTab').innerHTML='<div class="ltab"><span style="font-size:20px" aria-hidden="true"></span><div><b>Boleh buka aplikasi lain dulu.</b> Saat modul jadi, judul tab berubah menjadi <b>“ Modul siap!”</b> dan HP bergetar sebentar. Jangan tutup tab ini.</div></div>';
}
/* bobot tiap langkah terhadap perkiraan waktu; langkah "Merancang N
   pertemuan" (indeks 2) paling berat dan diberi centang per pertemuan */
function layarBobot(){var w=[];for(var i=0;i<_layarN;i++)w.push(i===2?10:(i===3||i===4)?2:1);return w;}
function layarDetak(){
  if(!_layarP||!_layarMulaiT)return;
  var t=(Date.now()-_layarMulaiT)/1000,E=_layarE;
  /* lurus sampai 92% pada perkiraan waktu, lalu merayap pelan, tidak pernah 100% sebelum selesai */
  var f=t<=E?0.92*t/E:0.92+0.06*(1-Math.exp(-(t-E)/90));
  var pct=Math.min(98,Math.round(f*100));
  var w=layarBobot(),tot=w.reduce(function(a,b){return a+b;},0),acc=0,idx=_layarN-1,dalam=1;
  for(var i=0;i<_layarN;i++){var a=acc/tot,b2=(acc+w[i])/tot;if(f/0.98<b2){idx=i;dalam=(f/0.98-a)/(b2-a);break;}acc+=w[i];}
  while(_layarI<idx)layarMaju();
  var n=_layarP.pert,sel=idx>2?n:idx<2?0:Math.min(n-1,Math.floor(dalam*n));
  for(var k=1;k<=n;k++){var s=$('lpp'+k);if(!s)continue;
    var c=k<=sel?'ok':(idx===2&&k===sel+1)?'kerja':'';
    if(s.className!==c){s.className=c;s.textContent=(c==='ok'?'✓ ':c==='kerja'?' ':'')+'P'+k;}}
  var pe=$('lpPersen'),si=$('lpSisa'),br=$('lpBar');
  if(pe)pe.textContent=pct+'%'+(idx===2?' · Pertemuan '+Math.min(n,sel+1)+' dari '+n:'');
  if(si)si.textContent=fmtSisa(E-t);
  if(br)br.style.width=pct+'%';
  if(document.hidden)document.title=' '+pct+'% · Menyusun modul — yulianto.com';
}
function layarLangkahMulai(){
  clearInterval(_layarIv);
  if(_layarP){
    _layarMulaiT=Date.now();_judulAsli=_judulAsli||document.title;
    layarDetak();_layarIv=setInterval(layarDetak,1000);return;
  }
  layarMaju();
  // membuka modul yang sudah ada: langkah maju tiap ±8 dtk; langkah terakhir menunggu hasil
  _layarIv=setInterval(function(){if(_layarI<_layarN-1)layarMaju();},8000);
}
/* selesai saat guru sedang di aplikasi lain: judul tab + getar singkat;
   judul asli kembali begitu tab dibuka lagi */
function layarKabarSelesai(sukses){
  if(!_judulAsli)return;
  if(sukses&&document.hidden){
    document.title=' Modul siap! — yulianto.com';
    try{if(navigator.vibrate)navigator.vibrate([180,90,180]);}catch(e){}
    try{trk('lihat',{t:'layarsiaptab'});}catch(e){}
    var pulih=function(){if(document.hidden)return;document.title=_judulAsli;_judulAsli='';document.removeEventListener('visibilitychange',pulih);};
    document.addEventListener('visibilitychange',pulih);
  }else{document.title=_judulAsli;_judulAsli='';}
}
function layarTutup(sukses,lanjut){
  clearInterval(_layarIv);clearInterval(_layarInfoIv);
  try{layarKabarSelesai(sukses);}catch(e){}
  _layarP=null;
  if(!sukses){$('layar').style.display='none';if(lanjut)lanjut();return;}
  while(_layarI<_layarN)layarMaju();
  var br=$('lpBar'),pe=$('lpPersen'),si=$('lpSisa');
  if(br)br.style.width='100%';if(pe)pe.textContent='100% · selesai ';if(si)si.textContent='';
  [].forEach.call(document.querySelectorAll('#lPert span'),function(s,k){s.className='ok';s.textContent='✓ P'+(k+1);});
  setTimeout(function(){$('layar').style.display='none';if(lanjut)lanjut();},450);
}

function mulai(){
  /* pemeriksaan ejaan judul materi masih berjalan (guru langsung mengetuk
     tombol dari kolom materi) → tunggu sebentar, paling lama 2,5 detik */
  if(bebasMateri()&&!window._ejaanTunggu)rapikanInputMateri();
  if(window._ejaanTunggu){
    var jn=window._ejaanTunggu,sudah=false,lanjut=function(){if(sudah)return;sudah=true;
      if(window._ejaanTunggu===jn){window._ejaanTunggu=null;window._ejaanSeq++;}
      var im=$('fMateriLain');if(im)im._ejaanOk=im.value;   // lamban/gagal: pakai judul yang ada, jangan periksa ulang
      mulai();};
    setTimeout(lanjut,2500);jn.then(lanjut,lanjut);return;
  }
  if(window._cooldownUntil>Date.now()&&!window._punyaPaket&&window._akunAdmin!==true){tampilCooldown(window._cooldownUntil,window._sisaGratis);return;}
  // jatah gratis perangkat sudah habis → tak boleh bikin modul baru, tampilkan
  // paket — KECUALI pemilik modul bonus referral (server tetap memverifikasi)
  if(window._jatahHabis&&!window._refBonusSiap){bukaTawaranHabis(window._jatahHabis);return;}
  var nama=($('fNama').value||'').trim();
  if(window._kilatAktif){kilatSimpanAkun();trk('cta',{k:'kilattekan'});}
  /* Satu penolakan menyebut SELURUH yang kurang. Bila hanya satu yang kurang,
     kalimat aslinya dipakai apa adanya — penjelasnya ("nama ini yang tercetak
     sebagai penyusun", "mis. 1 Sekayu") justru yang menolong guru. */
  var kurang=kurangIsian();
  if(kurang.length){
    tandaiKurang(kurang);
    $('galat').style.display='block';
    $('galat').innerHTML=kurang.length===1 ? esc(kurang[0].pesan)
      : 'Tinggal '+kurang.length+' isian: '+kurang.map(function(x){return '<b>'+esc(x.label)+'</b>';}).join(' · ')+'.';
    try{
      var el=kurang[0].el;
      /* kolom yang kurang tidak boleh tersembunyi di lipatan borang ringkas */
      var lip=el.closest&&el.closest('.lipatseo.terlipat');if(lip)lip.classList.remove('terlipat');
      if(kurang[0].kunci==='subbab'){
        /* kotak pilihan materi dalam bab: digulir ke tengah layar + disorot,
           supaya guru langsung melihat pilihannya (bukan cuma peringatan) */
        var g=$('grpSub')||el;g.scrollIntoView({behavior:'smooth',block:'center'});
        g.classList.remove('sorotSub');void g.offsetWidth;g.classList.add('sorotSub');
        if(el.tagName==='INPUT'){try{el.focus({preventScroll:true});}catch(e){}}
      }
      else if(el.focus&&(el.tagName==='INPUT'||el.tagName==='SELECT'))el.focus();
      else el.scrollIntoView({behavior:'smooth',block:'center'});
    }catch(e){}
    /* Peristiwa tersendiri, bukan disimpulkan dari kalimat peringatannya:
       inilah bahan hitungan "kolom mana yang paling sering menghentikan guru"
       di /admin. Kuncinya tetap walau naskah peringatannya kelak diubah. */
    try{trk('kurang',{k:kurang.map(function(x){return x.kunci;}).join(','),n:kurang.length});}catch(e){}
    sinkronLabelGo();
    return;
  }
  tandaiKurang([]);
  $('galat').style.display='none';$('galat').className='err';
  clearInterval(window._ramaiT);window._chatSaatGagal=false;
  if(bebasMapel()&&mapelPilih().length<3){$('galat').style.display='block';$('galat').textContent='Tulis nama mata pelajarannya dulu ya (mis. Dasar-dasar TKJ, Bahasa Jawa).';try{$('fMapelLain').focus();}catch(e){}return;}
  var semester=(($('fSemester')||{}).value||'');
  /* Bekukan pilihan untuk seluruh rangkaian cari → generate → pemulihan.
     Dengan demikian respons cache tidak boleh kembali ke bawaan 3 ketika guru
     sudah memilih 4–8 pertemuan. */
  rapikanInputMateri();   // judul ketikan sendiri dirapikan sebelum disusun
  var p={jenjang:$('fJenjang').value,mapel:mapelPilih(),kelas:$('fKelas').value,semester:semester,materi:materiPilih(),bab:babPilih(),pert:pertPilih()};
  if(isSLB(p.jenjang))p.hambatan=window._hambatan;
  if(window._muridSeo)p.murid=window._muridSeo;
  /* halaman buku hanya untuk materi yang dibuka dari halaman SEO itu */
  if(window._bukuSeo&&window._bukuSeo.m===String(p.materi||'').toLowerCase())p.bukuSiswa=window._bukuSeo.t;
  var bkP=isiBukuK();if(bkP.length)p.isiBuku=bkP;   // poin isi buku guru — ikut tersimpan di riwayat
  window._pSusun=p;window._mintaBelum=null;
  /* penanda mesin admin dari susunan sebelumnya tidak boleh tertinggal */
  try{var imL=document.getElementById('infoMesin');if(imL)imL.remove();}catch(e){}
  if(!p.materi){$('galat').style.display='block';$('galat').textContent=bebasMateri()?'Tulis judul materinya dulu ya.':'Pilih materi dulu ya.';
    if(bebasMateri()){try{$('fMateriLain').focus();}catch(e){}}return;}
  if(bebasMateri()&&p.materi.length<4){$('galat').style.display='block';$('galat').textContent='Judul materi terlalu pendek — tulis lebih jelas ya.';return;}
  /* Materi yang baru saja gagal di mesin gratis tidak langsung disusun ulang:
     hasilnya hampir pasti sama. Kartu yang sama ditampilkan lagi, dengan
     tautan "tetap coba sekali lagi" (sekali per materi). */
  if(window._punyaPaket!==true&&window._akunAdmin!==true&&_kewalahan[kunciKewalahan(p)]&&!window._kewalahanUlang){tampilKewalahan(p,true);return;}
  window._kewalahanUlang=false;
  $('btnGo').disabled=true;$('btnGo').textContent=' Memproses…';
  layarBuka(nama,p,'Menyiapkan berkas & memeriksa perpustakaan modul…');
  var henti=pantauLambat('cari',[8,20],function(d){
    return d<20 ? 'Masih memeriksa perpustakaan… koneksi sedang lambat, mohon tunggu.'
                : 'Server belum menjawab setelah '+d+' detik. Jangan tutup halaman — kalau tetap diam, coba lagi ya.';});
  fetch('/api/coba?jenjang='+encodeURIComponent(p.jenjang)+'&mapel='+encodeURIComponent(p.mapel)+'&kelas='+encodeURIComponent(p.kelas)+'&semester='+encodeURIComponent(p.semester)+'&materi='+encodeURIComponent(p.materi)+'&pert='+encodeURIComponent(p.pert)+(p.hambatan?'&hambatan='+encodeURIComponent(p.hambatan):'')+(modelPilihK()?'&model='+encodeURIComponent(modelPilihK()):'')+(dimensiPilihK()?'&dimensi='+encodeURIComponent(dimensiPilihK()):'')+isiBukuQ()+catatanQ()+'&jp='+encodeURIComponent(jpPilih())+(plusPilih()?'&plus=1':'')+'&vid='+encodeURIComponent(VID)+(KUNCI?'&kunci='+encodeURIComponent(KUNCI):'')+(TOKA?'&tok='+encodeURIComponent(TOKA):'')+(mesinUjiAdmin()?'&mesin='+mesinUjiAdmin():'')
   +((GAKUN.email&&GAKUN.tok)?('&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok)):'')+versiQ())
   .then(function(r){henti();return r.json()})
   .then(function(j){
     /* Jangan menunggu pemeriksaan /api/akun yang berjalan terpisah. Respons
        perpustakaan sudah memverifikasi sesi dan hak paket (termasuk Paket
        10/30/60 manual), jadi buka 4–8 pertemuan sebelum hasil digambar. */
     if(j.berbayar===true&&window._akunAdmin!==true)tandaiPaket();
     if(j.kreditHabis){trk('tawaran',{k:'kuotahabis',m:p.materi});kuotaHabisSaatSusun(p,j);return;}
     /* PAKET TERBACA DI SINI, TIDAK DI SERVER PENYUSUN. Tanpa pagar ini pembeli
        diam-diam menerima versi gratis 2 pertemuan walau memilih 8 (MAIRUJEN,
        Matriks XI, 7 Okt 2026). Sekali: segarkan hak lewat /api/akun (ia
        menanam hak dari Mayar) lalu ulangi; masih beda → beri tahu, jangan
        sajikan versi gratis. */
     if(hakBeda(j)){
       if(window._ulangHak!==kunciSusun(p)){
         window._ulangHak=kunciSusun(p);
         try{trk('tierbeda',{m:p.materi,pert:p.pert,u:1});}catch(e){}
         $('lSub').textContent='Memastikan paket Anda terbaca…';
         segarkanHakAkun().then(function(){layarTutup(false);mulai();});
         return;
       }
       try{trk('tierbeda',{m:p.materi,pert:p.pert,u:2});}catch(e){}
       gagal('Paket Anda belum terbaca oleh penyusun modul untuk email '+(GAKUN.email||'ini')+'. Agar kuota tidak terbuang untuk versi gratis, modul belum kami susun. Ketuk  Chat — admin akan mengaktifkannya, lalu tekan tombol ini lagi.');
       return;
     }
     window._ulangHak='';
     if(j.cooldown){layarTutup(false);tampilCooldown(j.cooldownUntil,j.sisaGratis);return;}
     if(j.jatahHabis){jatahBlok(j.alasan,j.error);return;}
     if(j.judulDitolak){tolakJudul(j.error);return;}
     if(j.found){trk('ok',{s:j.sumber});layarTutup(true,function(){render(j,p,nama);infoMesinAdmin(j.mesinUji);});return;}
     // belum ada → generate; layar proses menyala penuh
     $('lSub').textContent='Modul "'+p.materi+'" sedang disusun atas nama Anda';
     /* susun ulang otomatis (gagalSusun): guru tetap di layar proses, dan diberi
        tahu apa yang terjadi — bukan melihat layar yang sama tanpa penjelasan */
     var SU=window._susunUlang;
     if(SU&&SU.kali&&SU.kunci===kunciSusun(p))$('lSub').innerHTML=' <b>Sebentar, kami rapikan dulu.</b> Modul <b>'+p.pert+' pertemuan</b> Anda panjang dan satu bagiannya belum lengkap — kami menyusun ulang otomatis. '+esc(teksTakBerkurang());
     layarLangkahMulai();
     trk('gen',{m:p.materi});
     /* Ambangnya jauh lebih longgar daripada pencarian perpustakaan: menyusun
        modul memang lama, dan menandai 20 detik sebagai "lambat" di sini hanya
        akan membanjiri jejak dengan penantian yang wajar. */
     var hentiSusun=pantauLambat('susun',[60,120]);
     fetch('/api/coba',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,semester:p.semester,materi:p.materi,bab:p.bab||'',hambatan:p.hambatan||'',jp:jpPilih(),pert:p.pert,dimensi:dimensiPilihK(),plus:plusPilih(),model:modelPilihK(),isi:isiBukuK(),catatan:(($('fCatatan')||{}).value||'').trim(),bebas:bebasMateri(),vid:VID,kunci:KUNCI,tok:TOKA,mesin:mesinUjiAdmin(),ulang:(window._susunManual||(SU&&SU.kunci===kunciSusun(p)&&SU.kali))?1:0,email:(window.GAKUN||{}).email||'',gtok:(window.GAKUN||{}).tok||'',versi:window._versiModul||'',nama:(($('fNama')||{}).value||'').trim(),sekolah:sekolahLengkap(),fp:FP})})
      .then(function(r){hentiSusun();return r.json()})
      .then(function(j2){
        if(j2.berbayar===true&&window._akunAdmin!==true)tandaiPaket();
        if(j2.kreditHabis){trk('tawaran',{k:'kuotahabis',m:p.materi});kuotaHabisSaatSusun(p,j2);return;}
        if(j2.cooldown){layarTutup(false);tampilCooldown(j2.cooldownUntil,j2.sisaGratis);return;}
        if(j2.jatahHabis){jatahBlok(j2.alasan,j2.error);return;}
        if(j2.judulDitolak){tolakJudul(j2.error);return;}
        if(!j2.found&&j2.pemeliharaan){tampilPemeliharaan(j2.error,true);return;}
        if(!j2.found){gagalSusun(j2.error||'Gagal menyusun — coba lagi ya.',j2.mesinMentok,j2.jenis,p);return;}
        trk('ok',{s:'baru'});
        var tawar=j2.tawarPaket;   // pratinjau pertama sukses → jatah gratis habis
        layarTutup(true,function(){render(j2,p,nama);infoMesinAdmin(j2.mesinUji);
          if(tawar){window._jatahHabis='generate_gratis_habis';try{aturBarLantai();}catch(e){}setTimeout(function(){bukaTawaranHabis('generate_gratis_habis');},1400);}
        });
      })
      .catch(function(){
        hentiSusun();
        // Koneksi peramban dapat putus sementara server masih menyusun modul
        // panjang (terutama pilihan 8 pertemuan). Ikuti batas fungsi generator:
        // cek perpustakaan sampai 5 menit agar hasil yang sedang disimpan tidak
        // keliru dilaporkan sebagai kegagalan jaringan.
        $('lSub').textContent='Koneksi sempat terputus — server masih menyusun modul… (boleh sampai 5 menit, jangan tutup halaman)';
        tungguPerpus(p,nama,Date.now()+300000);
      });
   })
   .catch(function(){henti();gagal('Gagal terhubung — periksa internet lalu coba lagi.');});
}
function formatCooldown(ms){var s=Math.max(0,Math.ceil((ms-Date.now())/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);s%=60;return [h,m,s].map(function(n){return String(n).padStart(2,'0');}).join(' : ');}
function kunciBorangCooldown(aktif){
  var form=$('form');if(form)form.classList.toggle('cooldown-active',aktif);
  [].forEach.call(document.querySelectorAll('#form input,#form select,#form textarea,#form details,#form #pchips button'),function(el){
    if(aktif){if(!el.disabled){el.disabled=true;el.setAttribute('data-cooldown-disabled','1');}}
    else if(el.getAttribute('data-cooldown-disabled')){el.disabled=false;el.removeAttribute('data-cooldown-disabled');}
  });
  var btn=$('btnGo');if(btn)btn.disabled=aktif;
}
/* DINDING JEDA — sampai hari ini SATU-SATUNYA jalan keluar mulai() yang tidak
   mencatat apa pun. Semua yang lain meninggalkan jejak: isian kurang (kurang),
   jatah habis (tawaran), mesin gagal (gengagal), koneksi putus (galat). Karena
   layar ini sunyi, guru yang sudah membuat satu modul lalu menekan "Buat Modul"
   lagi tampil di admin seolah menghilang begitu saja — dan pertanyaan "kenapa
   mereka balik ke halaman SEO" tidak pernah bisa dijawab.

   `dari` membedakan dua keadaan yang artinya jauh berbeda: 'tekan' = guru
   menabraknya setelah menekan tombol; 'muat' = dindingnya sudah terpasang
   begitu halaman dibuka, jadi ia bahkan tidak sempat mencoba. */
/* MENUNGGU vs DITOLAK — dua sebab kepergian yang selama ini tak terbedakan.

   Tidak ada batas waktu pada permintaan ke /api/coba. Bila fungsi serverless
   sedang dingin atau sinyal 4G guru tersendat, layar " Memproses…" dapat
   menggantung tanpa pernah selesai, dan guru menekan KEMBALI. Di admin itu
   terlihat persis sama dengan guru yang ditolak: sama-sama sunyi.

   SENGAJA TIDAK MEMBATALKAN permintaannya. Membatalkan berarti mematikan
   modul yang mungkin sedang berhasil disusun di server — obat yang lebih
   berbahaya daripada penyakitnya. Yang dilakukan hanya MENCATAT bahwa
   penantiannya sudah selewat sekian detik, lalu menenangkan guru dengan
   kalimat jujur supaya ia tidak mengira layarnya mati. */
function pantauLambat(tahap,ambang,pesan){
  var t=[];
  ambang.forEach(function(dtk){
    t.push(setTimeout(function(){
      try{trk('lambat',{tahap:tahap,dtk:dtk});}catch(e){}
      try{if(pesan&&$('lSub'))$('lSub').textContent=pesan(dtk);}catch(e){}
    },dtk*1000));
  });
  return function(){ t.forEach(clearTimeout); };
}
function jejakJeda(dari){
  try{
    var sisaJam=Math.max(0,Math.round((Number(window._cooldownUntil||0)-Date.now())/36e5));
    trk('jeda',{dari:dari,jam:sisaJam,sisa:Number(window._sisaGratis||0)});
  }catch(e){}
}
/* HARGA TERENDAH PER MODUL — satu sumber untuk dua layar.
   Angka ini dipakai di dinding jeda dan di layar tawaran. Selama ditulis mati
   di dua tempat, satu di antaranya pasti tertinggal ketika harga berubah, dan
   layar yang tertinggal itu berbohong diam-diam kepada guru. */
function hargaTermurahPerModul(){
  try{ if(typeof HARGA_PAKET!=='undefined'&&typeof rpH==='function')return rpH(Math.round(HARGA_PAKET[6]/60)); }catch(e){}
  return 'Rp2.000';
}
/* Harga paket termurah (Paket 10 Modul). Umpan "mulai Rp2.000/modul" tetap
   memimpin, tetapi selalu disertai paketnya dan harga masuk ini: angka
   Rp2.000 baru berlaku pada pembelian Rp120.000, dan guru yang baru tahu
   belakangan merasa dijebak (pemilik, 30 Sep 2026). */
function hargaMasuk(){
  try{ if(typeof HARGA_PAKET!=='undefined'&&typeof rpH==='function')return rpH(HARGA_PAKET[1]); }catch(e){}
  return 'Rp35.000';
}
/* TANGGA HARGA — Rp3.500 → Rp2.500 → Rp2.000 per modul, di atas setiap daftar
   paket. Guru yang datang dari umpan "mulai Rp2.000/modul" langsung melihat
   angka itu dan paket pemiliknya di layar pertama, tanpa kartu Rp120.000
   harus dipajang paling atas. Selalu naik menurut ukuran paket, apa pun
   urutan kartunya di bawah. */
/* Juga dipasang di atas kartu tawaran sesudah unduh (pemilik, 20 Okt 2026):
   kartu pertama kini Paket 10 (Rp3.500/modul), jadi guru yang baru membaca
   "Mulai Rp2.000/modul" langsung melihat dari mana angka itu. */
function tanggaHarga(){
  return '<div class="tangga-harga" role="note"><span class="th-judul">Harga per modul — makin banyak modul, makin murah per modulnya</span><span class="th-baris">'
    +[1,3,6].map(function(n){return '<span class="th-anak'+(n===6?' th-murah':'')+'"><b>'+rpH(satuanPaket(n))+'</b><small>Paket '+(n*10)+' Modul'+(n===6?' ':'')+'</small></span>';}).join('<i aria-hidden="true">→</i>')
    +'</span></div>';
}
/* UJI URUTAN DAFTAR HARGA (A/B, pemilik 30 Sep 2026).
   Kartu Rp120.000 di urutan pertama membuat guru mundur. Dua calon penggantinya
   diuji berdampingan, bukan ditebak:
     a35 — Paket 10 → 30 → 60 (harga masuk dulu);
     a75 — Paket 30 → 10 → 60 (paket rekomendasi dulu, yang termurah tepat di
           bawahnya).
   Varian dipilih dari id perangkat (VID) — separuh-separuh, dan TETAP sama
   setiap kali guru kembali — lalu ikut di setiap jejak (trk → meta.uv) dan di
   pesanan checkout (&uv=), sehingga /admin (op=abharga) dapat membandingkan
   tampil → klik bayar → lunas per varian. ?urut=a35 / ?urut=a75 memaksa satu
   varian untuk memeriksa tampilannya. */
/* UJI SELESAI (pemilik, 20 Okt 2026): "waktu 10 modul yang pertama, munculnya
   lebih tinggi" — semua guru kini melihat Paket 10 → 30 → 60 (a35), di SEMUA
   layar harga. ?urut=a75 masih bisa dipakai untuk melihat varian lama. */
var URUT_TETAP='a35';
var URUT_AB=(function(){
  var sah=/^a(35|75)$/;
  try{var q=new URLSearchParams(location.search).get('urut');if(sah.test(q||''))return q;}catch(e){}
  if(URUT_TETAP)return URUT_TETAP;
  try{var t=localStorage.getItem('urutAB');if(sah.test(t||''))return t;}catch(e){}
  var v=String(typeof VID!=='undefined'?VID:''),h=0;
  for(var i=0;i<v.length;i++)h=(h*31+v.charCodeAt(i))|0;
  var hasil=(Math.abs(h)%2)?'a75':'a35';
  try{localStorage.setItem('urutAB',hasil);}catch(e){}
  return hasil;
})();
function urutanPaket(){return URUT_AB==='a75'?[3,1,6]:[1,3,6];}
/* UJI BORANG: LAMA vs KILAT (A/B, pemilik 1 Okt 2026).
   Guru yang datang dari halaman SEO dengan materi yang sudah jelas dibagi dua:
     lama  — borang biasa (tidak diubah sedikit pun);
     kilat — satu kartu profil ringkas (kilatPasang), lalu klaim berjalan
             sendiri dan halaman hasil lama terbuka penuh.
   Yang dibandingkan BUKAN unduhan saja, melainkan pembelian: setiap jejak
   perangkat yang terdaftar membawa meta.ub selama 30 hari (borangUb), dan
   pesanan checkout membawa &ub=, sehingga /admin (op=abborang, tab Online)
   menghitung mendarat → unduh → lihat harga → klik bayar → checkout → lunas
   → rupiah per varian.

   Pengacaknya SENGAJA bukan hash URUT_AB: hash itu (h*31) paritasnya hanya
   jumlah paritas huruf VID, sehingga awalan apa pun menghasilkan pembagian
   yang sama persis (atau persis kebalikannya) dengan uji harga — dua uji jadi
   tercampur. Di sini FNV-1a + pengaduk murmur3, diambil dari bit yang sudah
   teraduk (dijaga tests/borang-ab.test.js).

   ?borang=lama / ?borang=kilat memaksa satu varian untuk memeriksa tampilan;
   perangkat yang dipaksa TIDAK ikut dihitung. KILAT_AKTIF=false adalah saklar
   darurat: semua guru kembali ke borang lama dan pendaftaran berhenti. */
/* DIMATIKAN 1 Okt 2026 (pemilik): kartu Kilat meminta nomor WhatsApp & email
   SEBELUM guru melihat modulnya, dan sebagian guru kembali ke halaman SEO —
   di borang lama nomor itu baru diminta sesudah modul tampil. Semua guru
   memakai borang lama; tidak ada pendaftaran uji maupun label ub. Kodenya
   dibiarkan supaya bisa diuji lagi dengan susunan berbeda. */
var KILAT_AKTIF=false;
function borangHash(s){
  var h=2166136261;
  for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
  h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;
  return h>>>0;
}
var BORANG_AB=(function(){
  var sah=/^(lama|kilat)$/;
  if(!KILAT_AKTIF)return 'lama';
  try{var q=new URLSearchParams(location.search).get('borang');
    if(sah.test(q||'')){localStorage.setItem('borangAB',q);localStorage.setItem('borangABpaksa','1');return q;}}catch(e){}
  try{var t=localStorage.getItem('borangAB');if(sah.test(t||''))return t;}catch(e){}
  var hasil=borangHash('borang|'+String(typeof VID!=='undefined'?VID:''))%2?'kilat':'lama';
  try{localStorage.setItem('borangAB',hasil);}catch(e){}
  return hasil;
})();
/* Perangkat terdaftar = pernah mendarat dari halaman SEO dengan materi jelas.
   Label varian ikut di jejaknya selama 30 hari sejak pendaftaran pertama —
   cukup untuk pembelian yang baru terjadi saat jatah gratisnya habis. */
var BORANG_JENDELA=30*864e5;
function borangDaftar(){
  if(!KILAT_AKTIF)return;
  try{if(!localStorage.getItem('borangABsejak'))localStorage.setItem('borangABsejak',String(Date.now()));}catch(e){}
  trk('lihat',{t:'borangab',v:BORANG_AB});
}
function borangUb(){
  if(!KILAT_AKTIF||!window.BORANG_AB)return '';
  try{
    if(localStorage.getItem('borangABpaksa'))return '';
    var t=Number(localStorage.getItem('borangABsejak')||0);
    if(t&&Date.now()-t<BORANG_JENDELA)return window.BORANG_AB;
  }catch(e){}
  return '';
}
/* TAWARAN PASCA-UNDUH: TUMPUK UNTUK SEMUA GURU (pemilik, 7 Okt 2026).
   Tanpa uji A/B — semua guru melihat tumpukan halaman + bonus
   (bukaTawaranTumpuk). Tawaran lama (sisa bukaFreeOffer) SENGAJA tidak
   dihapus: ?tawar=lama menampilkannya untuk diperiksa, dan TAWARAN_TUMPUK=false
   mengembalikannya ke semua guru tanpa menulis ulang apa pun. */
var TAWARAN_TUMPUK=true;
var TAWAR_MODE=(function(){
  try{var q=new URLSearchParams(location.search).get('tawar');if(q==='lama'||q==='tumpuk')return q;}catch(e){}
  return TAWARAN_TUMPUK?'tumpuk':'lama';
})();
function aturUrutanKartu(){
  var g=document.querySelector('.hargagrid');if(!g)return;
  urutanPaket().forEach(function(n){var k=document.getElementById('hg'+n);if(k)g.appendChild(k);});
  var th=document.getElementById('tanggaHarga');if(th&&!th.innerHTML)th.innerHTML=tanggaHarga();
  /* "tampil" dicatat saat daftar benar-benar masuk layar, sekali per halaman */
  try{
    if(window.IntersectionObserver&&!window._obHarga){
      var ob=window._obHarga=new IntersectionObserver(function(en){
        if(en.some(function(x){return x.isIntersecting;})){trk('lihat',{t:'hargagrid'});ob.disconnect();}},{threshold:.25});
      ob.observe(g);
    }
  }catch(e){}
}
/* TOMBOL JALUR CEPAT — dijejak terpisah dari pintu tawaran lainnya.

   Dulu tombol ini berbunyi "Lihat paket lengkap": sebuah ajakan MENONTON
   katalog, bukan jawaban atas keadaan guru pada detik itu. Yang ia rasakan
   bukan "saya ingin tahu paketnya", melainkan "saya harus menunggu 9 jam
   padahal perangkat ajar saya dikumpulkan besok". Tombolnya kini menjawab
   keluhan itu dan menyebut harga terendah di muka — supaya guru tahu ongkos
   keluar dari antrean sebelum menekan, bukan sesudah.

   Sisa jam ikut dicatat: kalau penekanan menumpuk di jam-jam awal jeda, yang
   menjual adalah panjangnya penantian; kalau menyebar rata, yang menjual
   harganya. Dua kesimpulan itu menuntun perbaikan yang berbeda. */
function lanjutTanpaMenunggu(){
  try{trk('cta',{k:'cooldowncepat',jam:Math.max(0,Math.round((Number(window._cooldownUntil||0)-Date.now())/36e5))});}catch(e){}
  bukaTawaranHabis('cooldown');
}
function tampilCooldown(until,sisa){
  window._cooldownUntil=Number(until)||0;if(typeof sisa==='number')window._sisaGratis=sisa;
  catatMintaBelum();
  jejakJeda('tekan');
  var lama=$('freeCooldown');if(lama)lama.remove();var box=document.createElement('section');box.id='freeCooldown';box.className='free-cooldown-status';box.setAttribute('aria-live','polite');
  var hrgCd=hargaTermurahPerModul();
  box.innerHTML='<div class="cooldown-head"><span class="cooldown-icon" aria-hidden="true">✓</span><div><h3>Modul sebelumnya aman</h3><div class="cooldown-remain">Masih ada <b>'+(window._sisaGratis||0)+' modul gratis</b></div></div></div>'
    +'<p class="cooldown-reason">Agar kesempatan gratis terbagi adil untuk semua guru, modul berikutnya tersedia setiap 18 jam.</p>'
    /* JUJUR SEBELUM MENUNGGU (pemilik, 23 Nov 2026): guru menunggu 18 jam, lalu
       kaget Word-nya terkunci dan batal membeli. Modul gratis berikutnya PDF
       saja — disebut DI SINI, sebelum ia memutuskan menunggu. */
    +'<p class="cooldown-pdf"> Modul gratis berikutnya <b>versi PDF</b> siap cetak. <b>Word yang bisa disunting</b> khusus paket.</p>'
    +'<div class="cooldown-label">Modul gratis berikutnya terbuka dalam</div>'
    +'<div class="cooldown-clock" role="timer"><span class="cooldown-unit"><b class="cooldown-value" data-cd="h">00</b><small class="cooldown-caption">jam</small></span><i class="cooldown-sep">:</i><span class="cooldown-unit"><b class="cooldown-value" data-cd="m">00</b><small class="cooldown-caption">menit</small></span><i class="cooldown-sep">:</i><span class="cooldown-unit"><b class="cooldown-value" data-cd="s">00</b><small class="cooldown-caption">detik</small></span></div>'
    /* Kalimatnya menyapa guru LANGSUNG, bukan menceritakan guru lain.
       Bunyi sebelumnya — "Guru yang paketnya aktif membuat modul berikutnya"
       — selain bercabang arti (KEADAAN paket, atau KEBIASAAN guru yang rajin
       membuat modul), juga menempatkan pembacanya sebagai penonton: yang
       melanjutkan adalah orang ketiga, bukan dia. Perintah langsung menutup
       kedua celah itu sekaligus, dan menyambung ke tombol di bawahnya. */
    +'<p class="cooldown-alt">Jeda ini <b>hanya berlaku di jalur gratis</b>. Aktifkan paket modul Anda untuk langsung membuat modul berikutnya — tanpa antre, tanpa menunggu besok.</p>'
    +'<div class="actions"><button type="button" onclick="lanjutTanpaMenunggu()"><b> Lanjut sekarang, tanpa menunggu</b><small>Langsung aktif · mulai '+hrgCd+'/modul di Paket 60 Modul</small></button>'
    +'<a href="/app"> Buka modul saya dulu</a></div>';
  var form=$('form'),btn=$('btnGo');form.insertBefore(box,form.firstChild);kunciBorangCooldown(true);
  clearInterval(window._cooldownJam);function tick(){var f=formatCooldown(window._cooldownUntil).split(' : ');['h','m','s'].forEach(function(k,i){var x=box.querySelector('[data-cd="'+k+'"]');if(x)x.textContent=f[i];});if(Date.now()>=window._cooldownUntil){clearInterval(window._cooldownJam);box.remove();kunciBorangCooldown(false);btn.textContent=labelGo();}}
  tick();window._cooldownJam=setInterval(tick,1000);try{box.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
}
function tampilCooldownTersimpan(){
  /* Jangan gambar tier gratis selagi hak akun masih diperiksa. Tanpa pagar ini,
     jaringan yang lebih lambat dari 350 ms membuat penghitung sempat berkedip
     pada layar pembeli sebelum tandaiPaket() sempat membersihkannya. */
  if(window._cekHakPaket===false||window._punyaPaket||window._akunAdmin===true)return;
  /* Perangkat ini tercatat milik PEMBELI paket (Member Area menanam Modul /
     gPaket): jangan kunci borang dengan dinding jeda gratis hanya karena status
     akun gagal terbaca (sesi /modul kedaluwarsa, jaringan). Jatah gratis tetap
     dijaga server saat menyusun. Laporan pemilik Paket 30, 14 Nov 2026. */
  try{if(localStorage.getItem('yuliantoModul')==='1'||localStorage.getItem('gPaket')==='1')return;}catch(e){}
  if(window._cooldownUntil>Date.now()&&!$('freeCooldown')){
    tampilCooldown(window._cooldownUntil,window._sisaGratis);
    /* Ditimpa menjadi 'muat': dindingnya sudah berdiri sebelum guru menyentuh
       apa pun. Tanpa pembedaan ini, dua keadaan yang sangat berbeda terhitung
       sama, dan angkanya jadi tidak bisa dipakai memutuskan apa-apa. */
    jejakJeda('muat');
  }
}
function tungguPerpus(p,nama,batas){
  setTimeout(function(){
    fetch('/api/coba?jenjang='+encodeURIComponent(p.jenjang)+'&mapel='+encodeURIComponent(p.mapel)+'&kelas='+encodeURIComponent(p.kelas)+'&materi='+encodeURIComponent(p.materi)+'&pert='+encodeURIComponent(p.pert||pertPilih())+(p.hambatan?'&hambatan='+encodeURIComponent(p.hambatan):'')+(modelPilihK()?'&model='+encodeURIComponent(modelPilihK()):'')+(dimensiPilihK()?'&dimensi='+encodeURIComponent(dimensiPilihK()):'')+isiBukuQ()+catatanQ()+'&jp='+encodeURIComponent(jpPilih())+(plusPilih()?'&plus=1':'')+'&vid='+encodeURIComponent(VID)+(KUNCI?'&kunci='+encodeURIComponent(KUNCI):'')+(TOKA?'&tok='+encodeURIComponent(TOKA):'')+((GAKUN.email&&GAKUN.tok)?('&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok)):'')+versiQ())
     .then(function(r){return r.json()})
     .then(function(j){
       if(j.found){trk('ok',{s:'pulih'});layarTutup(true,function(){render(j,p,nama);});return;}
       if(Date.now()<batas){tungguPerpus(p,nama,batas);return;}
       gagal('Jaringan kurang stabil — klik sekali lagi ya, modulmu kemungkinan tinggal diambil.');
     })
     .catch(function(){
       if(Date.now()<batas){tungguPerpus(p,nama,batas);return;}
       gagal('Koneksi terputus — periksa internet lalu klik sekali lagi.');
     });
  },8000);
}
/* Tulisan tombol utama SELALU mengikuti keadaan jatah. Dulu gagal() dan
   kembaliForm() mengembalikannya ke "— GRATIS" tanpa syarat, sehingga guru yang
   jatahnya sudah habis melihat janji "GRATIS" lagi, menekannya, lalu ditolak —
   berulang kali (terpantau 3x pada satu pengunjung). Memancing lalu menolak itu
   melelahkan dan terasa tidak jujur. */
/* SEMUA yang kurang, sekali sebut.

   mulai() dahulu memeriksa syarat satu per satu dan berhenti di kegagalan
   pertama, sehingga guru baru tahu apa lagi yang kurang SESUDAH menekan tombol
   lagi. Diukur pada guru yang mendarat dari halaman SEO — jenjang, kelas,
   mapel, materi, dan semesternya sudah terisi otomatis — ia tetap ditolak TIGA
   KALI berturut-turut: nama, lalu status sekolah, lalu nomor & kota sekolah.
   Tiap penolakan adalah satu kesempatan untuk pergi, dan ia tidak pernah
   diberi tahu di depan bahwa yang kurang ada tiga.

   Urutannya mengikuti urutan TAMPILAN borang, bukan urutan pemeriksaan, supaya
   guru dapat menyapunya dari atas ke bawah sekali jalan. Tidak ada satu pun
   syarat yang dilonggarkan di sini — yang berubah hanya cara memberitahunya. */
function kurangIsian(){
  /* `kunci` adalah nama tetap kolomnya, dikirim apa adanya ke jejak. Mencocokkan
     kembali dari KALIMAT peringatan tampak lebih mudah, tetapi kalimatnya
     berubah setiap kali naskahnya diperbaiki — dan hitungan di /admin akan
     diam-diam salah tanpa ada yang tahu. */
  var K=[], t=function(kunci,el,label,pesan){ if(el)K.push({kunci:kunci,el:el,label:label,pesan:pesan}); };
  try{
    if(!($('fNama').value||'').trim())
      t('nama',$('fNama'),'nama lengkap','Isi nama lengkap dulu ya — nama ini yang tercetak sebagai penyusun.');
    if($('fInti')&&!$('fInti').value)
      t('jenjang',$('fInti'),'jenjang sekolah','Pilih jenjang sekolahmu dulu ya.');
    if(!window._stDipilih)
      t('status',window._cabang==='s'?$('ywWrap'):$('stChips'),
        window._cabang==='s'?'yayasan/jaringan sekolah':'status sekolah',
        window._cabang==='s'?'Pilih yayasan/jaringan sekolahmu dulu ya — atau ketuk "Yayasan lain / mandiri".'
          :'Pilih status sekolahmu dulu ya — Negeri atau Swasta/Yayasan.');
    if(isSLB(($('fJenjang')||{}).value)&&!window._hambatan)
      t('hambatan',$('hbWrap'),'jenis hambatan','Pilih jenis hambatan dulu ya — seluruh isi modul akan menyesuaikan.');
    if(!(($('fSekolah')||{}).value||'').trim())
      t('sekolah',$('fSekolah'),'nomor & kota sekolah','Isi nomor & kota/kecamatan sekolah dulu ya (mis. 1 Sekayu) — ini yang tercetak di kop modul.');
    /* Jalur Kilat meminta WA & email di borang (bukan di gerbang hasil). */
    if(window._kilatAktif){
      if(!waSah((($('kWa')||{}).value)||''))
        t('wa',$('kWa'),'nomor WhatsApp','Isi nomor WhatsApp aktif ya (mis. 0812xxxxxxxx) — dipakai untuk bantuan bila berkasnya bermasalah.');
      if(!kilatEmailSah())
        t('email',$('kEmailWrap'),'email','Masuk dengan Google atau isi email aktif ya — untuk membuka modul Anda lagi.');
    }
    if(!($('fMapel')||{}).value)
      t('mapel',$('fMapel'),'mata pelajaran','Pilih mata pelajaran dulu ya.');
    if(!((($('fSemester')||{}).value)||''))
      t('semester',$('fSemester'),'semester','Pilih Semester 1 atau Semester 2 dulu ya — semester ini akan tercetak di modul.');
    var bS=babSub();
    if(bS&&!SUB.k)
      t('subbab',$('grpSub'),'materi dalam bab','Pilih materi dalam '+(bS.istilah||'bab').toLowerCase()+' ini dulu ya — salah satu subbab, seluruh bab, atau ketik sendiri.');
    else if(bS&&SUB.k==='ketik'&&!materiPilih())
      t('subbab',$('fSubLain'),'materi dalam bab','Tulis materinya dulu ya, mis. salah satu topik di '+(bS.istilah||'bab').toLowerCase()+' ini.');
    else if(bS&&SUB.k==='ketik'&&judulCacatK(materiPilih()))
      t('judul',$('fSubLain'),'judul materi (nama topik)',pesanJudulK(judulCacatK(materiPilih())));
    else if(!materiPilih())
      t('materi',bebasMateri()?$('fMateriLain'):$('fMateri'), bebasMateri()?'judul materi':'materi',
        bebasMateri()?'Tulis judul materinya dulu ya.':'Pilih materi dulu ya.');
    else if(bebasMateri()&&judulCacatK(materiPilih()))
      t('judul',$('fMateriLain'),'judul materi (nama topik)',pesanJudulK(judulCacatK(materiPilih())));
  }catch(e){}
  return K;
}
function tandaiKurang(daftar){
  try{
    var lama=document.querySelectorAll('.perluIsi');
    for(var i=0;i<lama.length;i++)lama[i].classList.remove('perluIsi');
    (daftar||[]).forEach(function(x){try{x.el.classList.add('perluIsi');}catch(e){}});
  }catch(e){}
}
/* Label tombol menghitung sisa isian — tetapi HANYA sesudah guru mulai. Pada
   borang yang masih kosong sama sekali, "8 isian lagi" cuma melemahkan niat
   sebelum ia sempat melihat betapa mudahnya. Guru dari halaman SEO otomatis
   melewati syarat itu: lima kolomnya sudah terisi sejak mendarat, jadi ia
   langsung melihat "3 isian lagi" — angka yang justru menenangkan. */
var WAJIB_TOTAL=8;
function sinkronLabelGo(){
  var b=$('btnGo'); if(!b||b.disabled)return;
  var n=0; try{n=kurangIsian().length;}catch(e){n=0;}
  var sudahMulai=n<WAJIB_TOTAL+(window._kilatAktif?2:0);
  b.textContent=(n&&sudahMulai)?(window._kilatAktif?' Unduh Modul — '+n+' isian lagi':(window._seoRapi?'Lanjut — '+n+' isian lagi':' Buat Modul — '+n+' isian lagi')):labelGo();
  b.classList.toggle('belumLengkap',!!(n&&sudahMulai));
  if(!n)tandaiKurang([]);
  try{aturBarForm();}catch(e){}
}
/* ===== KUOTA PAKET PEMBELI HABIS (pemilik, 14 Okt 2026) =====
   Dulu pembeli berkuota 0 yang menekan "Buat Modul" hanya menerima teks galat
   polos — atau terbaca sebagai "gagal menyusun" — tanpa jalan menambah paket.
   Kini: (1) meteran di borang saat sisa ≤ 3, (2) tombol berubah saat kuota 0,
   (3) lembar tambah paket saat server menolak, (4) sesudah bayar guru kembali
   ke borang yang sama dan modulnya langsung disusun.
   Server tetap hakim terakhir: modul yang sudah pernah dibuka akun ini boleh
   dibuka ulang walau kuota 0, jadi tombol tidak memblokir di sisi klien. */
var LANJUT_SUSUN='yuliantoLanjutSusun';
function kuotaPaketHabis(){
  var K=window._kuotaPaket;
  return !!(K&&window._punyaPaket&&window._akunAdmin!==true&&K.total>0&&K.sisa<=0);
}
function aturKuotaMeter(){
  var f=$('form');if(!f)return;
  var m=$('kuotaMeter'),K=window._kuotaPaket;
  var tampil=K&&window._punyaPaket&&window._akunAdmin!==true&&K.total>0&&typeof K.sisa==='number'&&K.sisa<=3;
  if(!tampil){if(m)m.remove();try{sinkronLabelGo();}catch(e){}return;}
  if(!m){m=document.createElement('div');m.id='kuotaMeter';f.insertBefore(m,f.firstChild);}
  var habis=K.sisa<=0,pakai=Math.max(0,Math.min(K.total,K.total-K.sisa)),pct=Math.round(pakai/K.total*100);
  m.className='kuota-meter'+(habis?' habis':'');
  m.innerHTML=habis
    ?'<b>Kuota paket Anda sudah habis</b><div class="km-bar"><i style="width:100%"></i></div>'
      +'<small>'+pakai+' dari '+K.total+' modul sudah terpakai. Modul lama tetap aman &amp; bisa diunduh ulang tanpa kuota.</small>'
      +'<a href="#" onclick="return bukaTambahKuota(\'meter\')"> Tambah kuota · mulai '+hargaTermurahPerModul()+'/modul di Paket 60</a>'
      +'<a href="/app" class="km-lama" onclick="try{trk(\'cta\',{k:\'kuotalama\'})}catch(e){}"> Buka modul lama saya (unduh ulang gratis)</a>'
    :'<b>Sisa kuota: '+K.sisa+' dari '+K.total+' modul</b><div class="km-bar"><i style="width:'+pct+'%"></i></div>'
      +'<small>Hampir habis — tambah sekarang supaya modul berikutnya tidak tertahan.</small>'
      +'<a href="#" onclick="return bukaTambahKuota(\'meter\')"> Tambah kuota · mulai '+hargaTermurahPerModul()+'/modul di Paket 60</a>';
  if(!window._kmDicatat){window._kmDicatat=1;try{trk('lihat',{t:habis?'kuotahabis':'kuotatipis',sisa:K.sisa});}catch(e){}}
  try{sinkronLabelGo();}catch(e){}
}
/* server menolak karena kuota 0 → kembalikan borang, perbarui meteran, buka lembar */
function kuotaHabisSaatSusun(p,j){
  try{layarTutup(false);}catch(e){}
  var K=window._kuotaPaket||{};
  var total=Number(j&&j.total)||K.total||0;
  window._kuotaPaket={slot:K.slot,total:total,dipakai:Number(j&&j.dipakai)||total,sisa:0};
  var b=$('btnGo');if(b){b.disabled=false;}
  aturKuotaMeter();
  bukaTambahKuota('susun',p);
}
function bukaTambahKuota(dari,p){
  var lama=$('tambahKuota');if(lama)lama.remove();
  p=p||window._pSusun||null;
  if(!p){try{p={jenjang:$('fJenjang').value,mapel:mapelPilih(),kelas:$('fKelas').value,semester:(($('fSemester')||{}).value||''),materi:materiPilih(),bab:babPilih(),pert:pertPilih()};}catch(e){p=null;}}
  window._tkP=p&&p.materi?p:null;
  var K=window._kuotaPaket||{},habis=!K.total||K.sisa<=0;
  var urut=Object.keys(HARGA_PAKET).map(Number).sort(function(a,b){return b-a;});
  var besar=urut[0];
  var bonus={6:'+ semua bonus',3:'+ Soal PTS/PAS &amp; Administrasi'};
  var kartu=urut.map(function(n){
    return '<button type="button" class="tk-pk'+(n===besar?' pilih':'')+'" data-n="'+n+'" onclick="return pilihTambahKuota('+n+')">'
      +(n===besar?'<span class="tk-pita">PALING HEMAT</span>':'')
      +'<span class="tk-n">Paket '+(n*10)+' Modul'+(bonus[n]?'<small>'+bonus[n]+'</small>':'')+'</span>'
      +'<span class="tk-h">'+rpH(HARGA_PAKET[n])+'<small>'+rpH(Math.round(HARGA_PAKET[n]/(n*10)))+'/modul</small></span></button>';
  }).join('');
  var mtr=window._tkP?' lalu modul <b>"'+esc(window._tkP.materi)+'"</b> langsung kami susun':'';
  var d=document.createElement('div');d.id='tambahKuota';
  d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','tkJudul');
  d.innerHTML='<div class="tk-dim" onclick="tutupTambahKuota()"></div><div class="tk-lembar">'
    +'<div class="tk-grab"></div><div class="tk-ico"></div>'
    +(habis
      ?'<h3 id="tkJudul">Kuota paket Anda sudah habis</h3><p class="tk-s">Terima kasih sudah memakai <b>'+(K.total||'')+' modul</b>  Tambah paket dengan <b>email yang sama</b> — kuotanya langsung bertambah,'+mtr+'.</p>'
      :'<h3 id="tkJudul">Tambah kuota paket</h3><p class="tk-s">Sisa kuota Anda <b>'+K.sisa+' modul</b>. Kuota baru <b>ditambahkan</b> ke akun ini — tidak mengganti yang lama.</p>')
    +kartu
    +'<button type="button" class="tk-cta" id="tkBayar" onclick="return bayarTambahKuota()"></button>'
    +'<p class="tk-note">Kuota baru <b>ditambahkan</b> ke akun ini, bukan mengganti. Modul lama tetap bisa diunduh ulang.</p>'
    +'<a href="#" class="tk-nanti" onclick="return tutupTambahKuota(true)">Nanti saja — buka modul lama saya</a></div>';
  document.body.appendChild(d);
  pilihTambahKuota(besar,true);
  try{trk('tawaran',{k:'tambahkuota',d:dari||''});}catch(e){}
  return false;
}
function pilihTambahKuota(n,diam){
  window._tkN=n;
  [].forEach.call(document.querySelectorAll('#tambahKuota .tk-pk'),function(b){b.classList.toggle('pilih',Number(b.getAttribute('data-n'))===n);});
  var c=$('tkBayar');if(c)c.innerHTML=' Tambah Paket '+(n*10)+' Modul — '+rpH(HARGA_PAKET[n])+'<small>sekali bayar · kuota tidak hangus · bebas mapel &amp; kelas</small>';
  if(!diam)try{trk('cta',{k:'tambahkuotapilih',paket:n});}catch(e){}
  return false;
}
function tutupTambahKuota(keLama){
  var d=$('tambahKuota');if(d)d.remove();
  if(keLama){try{trk('cta',{k:'tambahkuotananti'});}catch(e){}location.href='/app';}
  return false;
}
function bayarTambahKuota(){
  var n=window._tkN||6,K=window._kuotaPaket||{};
  /* isian borang disimpan: sesudah bayar guru kembali ke sini dan modul itu
     langsung disusun (lanjutSusunSesudahBayar) */
  var idS={};try{idS={sek:($('fSekolah')||{}).value||'',st:stSek(),
    pfk:($('fJenjang').selectedOptions[0]&&$('fJenjang').selectedOptions[0].getAttribute('data-pfx'))||''};}catch(e){}
  try{localStorage.setItem(LANJUT_SUSUN,JSON.stringify({p:window._tkP,nama:(($('fNama')||{}).value||'').trim(),
    sek:idS.sek||'',st:idS.st||'',pfk:idS.pfk||'',em:GAKUN.email||'',awal:K.total||0,t:Date.now()}));}catch(e){}
  window._beli=Object.assign({},window._beli||{},{nama:(($('fNama')||{}).value||'').trim(),
    mapel:(window._tkP&&window._tkP.mapel)||'',email:GAKUN.email||''});
  try{trk('cta',{k:'tambahkuotabayar',paket:n});}catch(e){}
  var d=$('tambahKuota');if(d)d.remove();
  return bayarPaket(n);
}
/* Kembali sesudah membayar: tunggu kuota benar-benar bertambah (webhook bisa
   telat beberapa detik), pulihkan borang, lalu susun modul yang tadi dipilih. */
function lanjutSusunSesudahBayar(){
  var L=null;try{L=JSON.parse(localStorage.getItem(LANJUT_SUSUN)||'null');}catch(e){}
  if(!L||!L.t||Date.now()-L.t>6*3600000||(L.em&&GAKUN.email&&low(L.em)!==low(GAKUN.email))){
    if(L)try{localStorage.removeItem(LANJUT_SUSUN);}catch(e){}
    return;
  }
  var K=window._kuotaPaket||{};
  if(!(K.total>(L.awal||0)&&K.sisa>0)){
    if(window._lanjutCoba>=12){tampilLanjutSusun('tunggu-lama');return;}
    window._lanjutCoba=(window._lanjutCoba||0)+1;
    tampilLanjutSusun('tunggu');
    clearTimeout(window._lanjutJam);
    window._lanjutJam=setTimeout(function(){
      fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'status',email:GAKUN.email,tok:GAKUN.tok,ref:REFBY||'',vid:VID})})
        .then(function(r){return r.json();}).then(function(s){
          if(s&&s.tok){GAKUN.tok=s.tok;try{simpanAkun();}catch(e){}}
          if(s&&s.paket)window._kuotaPaket=s.paket;
          aturKuotaMeter();lanjutSusunSesudahBayar();
        }).catch(function(){lanjutSusunSesudahBayar();});
    },5000);
    return;
  }
  try{localStorage.removeItem(LANJUT_SUSUN);}catch(e){}
  var tambah=K.total-(L.awal||0);
  tampilLanjutSusun('ok',tambah,K.sisa,L.p);
  try{trk('lihat',{t:'kuotabertambah',n:tambah});}catch(e){}
  var p=L.p;if(!p||!p.materi)return;
  try{
    if(L.nama&&$('fNama')&&!$('fNama').value)$('fNama').value=L.nama;
    /* identitas sekolah ikut dipulihkan persis seperti saat guru menekan
       tombol (pola yang sama dengan pemulihan cobaHasil) */
    if(p.jenjang){pilihJenjang(p.jenjang,L.st||stSek()||'s',L.pfk||'');isiMapel();}
    if(L.sek&&$('fSekolah')){$('fSekolah').value=L.sek;try{sanitasiSekolah();}catch(e){}}
    try{tampilKopPrev();}catch(e){}
    pulihMapel(p.mapel);
    if(p.kelas)$('fKelas').value=p.kelas;
    if(p.semester&&$('fSemester'))$('fSemester').value=String(p.semester);
    isiMateri();pulihMateri(p.materi,p.bab);
    if(p.pert){var bP=document.querySelector('#pchips button[data-p="'+p.pert+'"]');if(bP)pilihPert(p.pert,bP);else window._pert=p.pert;}
  }catch(e){}
  setTimeout(function(){try{mulai();}catch(e){}},700);
}
function tampilLanjutSusun(st,tambah,sisa,p){
  var f=$('form');if(!f)return;
  var b=$('lanjutSusun');
  if(!b){b=document.createElement('div');b.id='lanjutSusun';f.insertBefore(b,f.firstChild);}
  b.className='kuota-meter '+(st==='ok'?'ok':'');
  b.innerHTML=st==='ok'
    ?'<b> Kuota bertambah '+tambah+' modul</b><small>Sisa kuota sekarang: '+sisa+'.'+(p&&p.materi?' Modul <b>"'+esc(p.materi)+'"</b> yang tadi Anda pilih sedang kami susun…':'')+'</small>'
    :st==='tunggu'
      ?'<b> Menunggu konfirmasi pembayaran…</b><small>Begitu kuota bertambah, modul yang tadi Anda pilih langsung kami susun. Tidak perlu mengisi ulang.</small>'
      :'<b>Pembayaran belum terkonfirmasi</b><small>Kalau sudah membayar, tunggu sebentar lalu muat ulang halaman ini, atau ketuk  Chat — admin akan membantu.</small>';
  try{b.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
}
function labelGo(){
  if(window._akunAdmin===true)return ' Buat Modul Saya — MODE ADMIN';
  if(window._punyaPaket&&kuotaPaketHabis())return ' Tambah Kuota & Buat Modul Ini';
  if(window._punyaPaket)return ' Buat Modul Saya — PAKET AKTIF';
  if(window._jatahHabis&&window._refBonusSiap)return ' Buat Modul Bonus (gratis)';
  if(window._jatahHabis)return ' Lihat Paket Lengkap';
  if(window._kilatAktif)return ' Unduh Modul Saya — GRATIS';
  if(window._seoRapi)return 'Lanjut — Pasang Nama di Modul →';
  return ' Buat Modul Saya — GRATIS';
}
function gagal(t){
  layarTutup(false);
  $('btnGo').disabled=false;$('btnGo').textContent=labelGo();
  $('galat').style.display='block';$('galat').textContent=t;
  try{$('galat').scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
}
/* Kegagalan menyusun: nasihat "coba susun sekali lagi" hanya menolong bila
   kegagalannya kebetulan. Ketika server menandai mesinMentok — mesin PENUH
   sudah dicoba pada percobaan kedua dan tetap gagal — mengulang dengan cara
   yang sama pasti gagal lagi. Satu guru tercatat menurutinya empat kali dalam
   35 menit lalu pergi tanpa apa pun.

   Di titik itu tawaran paket adalah jalan keluar yang jujur, bukan menagih:
   paket memakai analisis Premium yang memang lebih sanggup. Peringatan itu
   TIDAK ditampilkan di muka — guru yang diberi tahu "mungkin gagal" sebelum
   mencoba justru tidak mencoba sama sekali. */
/* GAGAL MENYUSUN: MENENANGKAN, LALU MEMBERI JALAN KELUAR.

   Jejak admin (27 Sep 2026): member berbayar memilih 7 pertemuan, membaca
   "Gemini sudah menjawab, tetapi format modulnya belum lengkap — coba susun
   sekali lagi" tiga kali berturut-turut, dan setiap kali menurutinya dengan
   cara yang sama. Satu baris merah tanpa jalan lain membuat guru pergi.

   Kini, menurut jenis galat dari server:
   · keluaran/validasi → sekali disusun ulang OTOMATIS (guru tetap di layar
     proses dan diberi tahu); bila tetap gagal → kartu "Modul Anda hampir
     jadi" dengan pilihan 4 pertemuan (untuk 5-8 pertemuan), coba lagi, dan
     bantuan admin;
   · kapasitas → hitung mundur lalu dicoba lagi otomatis (paling banyak dua kali);
   · lainnya → kartu dengan tombol coba lagi dan bantuan admin.
   mesinMentok (mesin penuh sudah gagal pada modul gratis) tetap ke tawaran
   paket seperti sebelumnya — mengulang di sana pasti gagal lagi.
   Kuota paket dan jatah gratis baru terpakai saat modul berhasil dibuka,
   jadi kalimat "tidak berkurang" di sini benar. */
var SUSUN_ULANG_MAKS=1,RAMAI_MAKS=2;
function kunciSusun(p){return [p.jenjang,p.mapel,p.kelas,p.materi,p.pert].join('|');}
/* klien tahu guru ini berpaket (/api/akun) tetapi jawaban penyusun tidak */
function hakBeda(j){
  if(window._punyaPaket!==true||window._akunAdmin===true||!j||j.berbayar===true)return false;
  return !!(j.found||j.bisaGenerate||j.cooldown||j.jatahHabis);
}
function segarkanHakAkun(){
  if(!(GAKUN.email&&GAKUN.tok))return Promise.resolve();
  return fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'status',email:GAKUN.email,tok:GAKUN.tok,ref:REFBY||'',vid:VID})})
    .then(function(r){return r.json();}).then(function(s){if(s&&s.tok){GAKUN.tok=s.tok;try{simpanAkun();}catch(e){}}}).catch(function(){});
}
/* PEMBELI YANG MASIH MELIHAT VERSI GRATIS. /modul membuka ulang hasil terakhir
   yang tersimpan di perangkat (cobaHasil, 24 jam) — termasuk modul GRATIS yang
   disusun sebelum guru membeli paket. Tanpa penanda, ia mengunduh ulang berkas
   yang sama dan mengira paketnya tidak berfungsi. */
function modulVersiGratis(){
  var R=window._lastR;if(!R||!R.j)return false;
  var dF=(R.j&&R.j.dok)||(klaimSesuai(R.j,R.p)?GKLAIM.dok:null);
  if(dF)return dF._tier==='gratis'||!!dF._tanpaKunci;
  return !!(R.j.p&&R.j.p.tier==='gratis');
}
/* Tombol spanduk: borang belum tentu terisi (modul dibuka dari riwayat Member
   Area lewat ?buka=, bukan lewat borang). Isi dari modul yang sedang tampil —
   urutan pemulihannya sama dengan pemulihan cobaHasil — lalu susun. */
function susunLengkap(n){
  var R=window._lastR||{},p=R.p||(GKLAIM&&GKLAIM.p)||{};
  try{
    if(p.jenjang&&$('fJenjang').value!==p.jenjang){pilihJenjang(p.jenjang,stSek(),'');isiMapel();}
    if(p.mapel&&mapelPilih()!==p.mapel)pulihMapel(p.mapel);
    if(p.kelas)$('fKelas').value=p.kelas;
    if(p.materi&&materiPilih()!==p.materi){isiMateri();pulihMateri(p.materi,p.bab);}
    var s=$('fSemester');if(s&&p.semester&&!s.value)s.value=p.semester;
    if(!($('fNama').value||'').trim()&&R.nama)$('fNama').value=R.nama;
  }catch(e){}
  susunPertemuan(n);
}
/* PENANDA VERSI GRATIS untuk pengguna tanpa paket: pita "2 pertemuan · tanpa
   kunci jawaban", kartu beda gratis vs lengkap (dibuka dengan ketukan), dan
   pita miring di sampul. Isi kolomnya mengikuti batasiGratis() di
   api/coba.js — tidak boleh menjanjikan yang tidak ada di paket. */
function pitaVersiGratis(){
  var el=$('pitaGratis');if(!el)return;
  var tampil=window._punyaPaket!==true&&window._akunAdmin!==true&&modulVersiGratis();
  el.hidden=!tampil;
  try{document.body.classList.toggle('versi-gratis',tampil);}catch(e){}
  if(!tampil){el.innerHTML='';el.removeAttribute('data-isi');el.classList.remove('buka');return;}
  if(el.getAttribute('data-isi'))return;
  el.setAttribute('data-isi','1');
  el.innerHTML='<div class="pg-strip"><span class="pg-tag">VERSI GRATIS</span><span class="pg-t">2 pertemuan · tanpa kunci jawaban · watermark tipis</span>'
    +'<button type="button" class="pg-beda" aria-expanded="false" onclick="bukaBedaGratis(this)">Lihat bedanya ▾</button></div>'
    +'<div class="pg-kartu"><div class="pg-k"><div class="pg-ok"><h4>✓ VERSI GRATIS</h4><ul><li>✓ 2 pertemuan + LKPD</li><li>✓ 5 soal PG · 3 esai</li><li>✓ Rubrik &amp; asesmen</li><li>✓ Word &amp; PDF ber-kop</li><li>· watermark tipis “versi gratis”</li></ul></div>'
    +'<div class="pg-lk"><h4> VERSI LENGKAP</h4><ul><li> 1–8 pertemuan</li><li> Pilih model PBL/PjBL</li><li> Kunci jawaban</li><li> Ice breaking</li><li> Soal &amp; materi lengkap</li><li> Tanpa watermark</li></ul></div></div>'
    +'<button type="button" class="pg-cta" onclick="return versiLengkapPaket()"> Buka versi lengkap · mulai '+hargaTermurahPerModul()+'/modul</button><small>Harga itu di Paket 60 Modul · modul gratismu tetap milikmu</small></div>';
}
function bukaBedaGratis(btn){
  var el=$('pitaGratis');if(!el)return;
  var buka=!el.classList.contains('buka');
  el.classList.toggle('buka',buka);
  if(btn){btn.setAttribute('aria-expanded',buka?'true':'false');btn.textContent=buka?'Tutup ▴':'Lihat bedanya ▾';}
  if(buka){try{trk('cta',{k:'versigratisbeda'});}catch(e){}}
}
function versiLengkapPaket(){
  try{trk('cta',{k:'versigratispaket'});}catch(e){}
  window._tawaranBuka=true;clearTimeout(window._jaringJam);
  window._habisAlasan='versigratis';window._habisPesan='Versi lengkap: 1–8 pertemuan, kunci jawaban, ice breaking';
  pilihJalan('cepat',true);
  return false;
}
function bannerLengkap(){
  try{pitaVersiGratis();}catch(e){}
  var el=$('bannerLengkap');if(!el)return;
  var tampil=window._punyaPaket===true&&window._akunAdmin!==true&&modulVersiGratis();
  el.hidden=!tampil;if(!tampil)return;
  var n=((window._lastR.j.dok||window._lastR.j.p||{}).kegiatan||[]).length||2;
  el.innerHTML='<b> Paket Anda sudah aktif.</b> Modul yang tampil ini masih <b>versi gratis</b> ('+n+' pertemuan, tanpa kunci jawaban) yang disusun sebelum paket aktif. '
   +'Susun versi lengkapnya — pilih jumlah pertemuan:'
   +'<div class="bl-pilih">'+[1,3,4,5,6,7,8].map(function(k){return '<button type="button" onclick="trk(\'cta\',{k:\'versilengkap'+k+'\'});susunLengkap('+k+')">'+k+'</button>';}).join('')+'</div>'
   +'<small>Satu materi cukup memakai 1 kuota — sekali saja, berapa pun jumlah pertemuannya dan berapa kali pun disusun ulang.</small>';
}
function teksTakBerkurang(){return punyaPaketAktif()?'Kuota paket Anda tidak berkurang.':'Jatah gratis Anda tidak berkurang.';}
/* Server menolak judulnya (klien lama / daftar materi beda versi): kembali ke
   borang dengan kolom judul ditandai — bukan kartu "mesin penyusun". */
function tolakJudul(pesan){
  gagal(pesan||pesanJudulK(''));
  var el=$('fMateriLain');
  tandaiKurang(el?[{el:el}]:[]);
  try{if(el&&el.style.display!=='none')el.focus();}catch(e){}
  try{trk('kurang',{k:'judul',n:1});}catch(e){}
}
/* MESIN PEMELIHARAAN (saldo/kunci Gemini bermasalah — lib/mesin-status.js):
   pengumuman di atas tombol, supaya guru tidak menekan berulang-ulang. Modul
   yang sudah ada di perpustakaan tetap bisa dibuka. */
function tampilPemeliharaan(pesan,dariSusun){
  try{layarTutup(false);}catch(e){}
  var b=$('btnGo');if(b){b.disabled=false;try{sinkronLabelGo();}catch(e){}}
  var el=$('mesinPemeliharaan');
  if(!el&&b){el=document.createElement('div');el.id='mesinPemeliharaan';el.setAttribute('role','status');
    el.style.cssText='margin:10px 0;background:#fff4d6;border:1.5px solid #e2c56e;color:#5a4300;border-radius:12px;padding:11px 13px;font-size:13px;line-height:1.55';
    b.parentNode.insertBefore(el,b);}
  if(el){var jam=new Date(Date.now()+30*60e3);
    el.innerHTML='️ <b>Mesin penyusun sedang pemeliharaan singkat.</b><br>'+esc(pesan||'Silakan coba lagi sebentar ya ')
      +'<br><small style="color:#7a6420">Perkiraan pulih sekitar pukul <b>'+jam.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})+'</b>. Tidak perlu menekan tombol berulang-ulang — kuota tidak terpotong.</small>';
    try{el.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}
  try{trk('lihat',{t:'pemeliharaan',d:dariSusun?'susun':'muat'});}catch(e){}
}
(function(){
  try{fetch('/api/coba?mesin=1').then(function(r){return r.json();}).then(function(j){if(j&&j.pemeliharaan)tampilPemeliharaan(j.pesan,false);}).catch(function(){});}catch(e){}
})();
function gagalSusun(t,mentok,jenis,p){
  var U=window._susunUlang;
  if(!U||!p||U.kunci!==kunciSusun(p))U=window._susunUlang={kunci:p?kunciSusun(p):'',kali:0,ramai:0};
  if(mentok){
    U.kali=0;gagal('');
    tampilKewalahan(p,false);
    return;
  }
  if((jenis==='keluaran'||jenis==='validasi')&&p&&U.kali<SUSUN_ULANG_MAKS){
    U.kali++;
    try{trk('susunulang',{j:jenis,pert:p.pert});}catch(e){}
    setTimeout(function(){mulai();},400);   // layar proses tetap terbuka
    return;
  }
  gagal('');
  if(jenis==='kapasitas'&&p&&U.ramai<RAMAI_MAKS){U.ramai++;tampilRamai(25);return;}
  U.kali=0;
  tampilGagalSusun(t,jenis,p);
}
/* MATERI TERLALU BERAT UNTUK MESIN GRATIS (docs/konsep-mesin-kewalahan.md).
   Dulu mesinMentok memanggil bukaTawaranHabis(), yang menggambar tawaran di
   #duaCara di dalam #hasil — TERSEMBUNYI selama guru masih di borang. Jejak
   admin mencatat "tawaran paket (mesinmentok)", padahal guru hanya membaca
   "coba susun sekali lagi" lalu mengulang dan gagal lagi (Bandung, 10 Okt).
   Kini kartunya tampil di #galat, tepat di bawah tombol Buat Modul.
   Kalimatnya sengaja tidak menyebut nama mesin percobaan ulang (bergantung
   pengaturan server) dan tidak menjanjikan paket pasti berhasil; yang
   dijamin kode: paket tidak memakai versi Lite, kuota terpakai hanya saat
   modul berhasil dibuka, tanpa jeda 18 jam. */
var _kewalahan={};
function kunciKewalahan(p){return p?[p.jenjang,p.mapel,p.kelas,p.materi].join('|').toLowerCase():'';}
function pilihPaketKewalahan(n){
  window._paketKewalahan=n;
  [].forEach.call(document.querySelectorAll('#kwPaket button'),function(b){var on=Number(b.getAttribute('data-n'))===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  var t=$('kwBayar');if(t)t.innerHTML='Susun dengan Paket '+(n*10)+' Modul \u00b7 '+rpH(HARGA_PAKET[n])+' \u2192';
}
function bayarKewalahan(){
  var n=window._paketKewalahan||3;
  try{trk('cta',{k:'mesinkewalahanpaket',paket:n});}catch(e){}
  bayarPaket(n);
}
function materiLainKewalahan(){
  try{trk('cta',{k:'mesinkewalahanmateri'});}catch(e){}
  var g=$('galat');if(g){g.style.display='none';g.className='err';g.innerHTML='';}
  var el=bebasMateri()?$('fMateriLain'):$('fMateri');
  if(el){try{el.scrollIntoView({behavior:'smooth',block:'center'});el.focus();}catch(e){}}
}
function cobaUlangKewalahan(){
  try{trk('cta',{k:'mesinkewalahanulang'});}catch(e){}
  window._kewalahanUlang=true;mulai();
}
function tampilKewalahan(p,ulang){
  var k=kunciKewalahan(p);
  _kewalahan[k]=(_kewalahan[k]||0)+(ulang?0:1);
  try{trk('tawaran',{k:'mesinmentok',d:ulang?'tekanlagi':'gagal'});}catch(e){}
  var materi=(p&&p.materi)||'ini';
  /* tautan "tetap coba sekali lagi" hanya sekali per materi */
  var bolehUlang=(_kewalahan[k]||0)<2;
  var pk=[1,3,6].map(function(n){
    return '<button type="button" data-n="'+n+'" onclick="pilihPaketKewalahan('+n+')" aria-pressed="false">'+(n===3?'<span class="kw-rek">PILIHAN GURU</span>':'')+(n*10)+' modul<small>'+rpH(HARGA_PAKET[n]).replace('.000','rb')+'</small></button>';
  }).join('');
  kartuGagal('<div class="kw">'
    +'<div class="kw-kepala"><span class="kw-ik" aria-hidden="true">\u2699\ufe0f</span><div><b>Materi <i>'+esc(materi)+'</i> terlalu berat untuk mesin gratis</b>'
    +'<p>Modul gratis disusun dengan mesin gratis yang lebih ringan. Kami sudah mencoba menyusunnya ulang secara otomatis, tetapi formatnya tetap belum lengkap. Mengulang dengan cara yang sama kemungkinan besar gagal lagi.</p></div></div>'
    +'<div class="kw-paket"><b>Kalau memakai Paket Modul berbayar, materi ini disusun:</b>'
    +'<div>\u2713 dengan <b>mesin premium</b>, bukan versi ringan<br>\u2713 <b>pilihan 1\u20138 pertemuan</b> + kunci jawaban &amp; LKPD tiap pertemuan<br>\u2713 <b>pilih model pembelajaran</b> (PBL, PjBL, Discovery, Inkuiri, Kooperatif)<br>\u2713 bonus <b>prompt LKPD berwarna</b> siap tempel di aplikasi AI gambar<br>\u2713 <b>tanpa jeda 18 jam</b> untuk modul berikutnya<br>\u2713 kuota <b>baru terpakai kalau modul berhasil jadi</b></div></div>'
    +'<div class="kw-pilih" id="kwPaket" role="group" aria-label="Pilih paket">'+pk+'</div>'
    +'<button type="button" class="kw-bayar" id="kwBayar" onclick="bayarKewalahan()"></button>'
    +'<button type="button" class="kw-lain" onclick="materiLainKewalahan()">\ud83d\udd04 Coba materi lain (gratis)</button>'
    +(bolehUlang&&ulang?'<a href="#" class="kw-ulang" onclick="cobaUlangKewalahan();return false">tetap coba materi ini sekali lagi</a>':'')
    +'<p class="kw-kaki" id="kwKaki">Jatah gratis Anda tidak berkurang</p>'
    +'</div>');
  pilihPaketKewalahan(window._paketKewalahan||3);
  try{jumlahGuru().then(function(n){var f=$('kwKaki');if(f&&n>=BUKTI_MIN_GURU)f.innerHTML='Jatah gratis Anda tidak berkurang \u00b7 '+barisPercaya(n);});}catch(e){}
}
function kartuGagal(html){
  var g=$('galat');g.className='gk';g.innerHTML=html;g.style.display='block';
  try{g.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
}
/* TAWARAN PAKET DI KARTU GAGAL (pemilik, 5 Nov 2026: "mengapa tidak kita
   tawarkan paket saja, tentunya kita berikan alasan"). Hanya pengguna gratis,
   dan TIDAK untuk galat sistem: penyebabnya di pihak kami, paket pun bisa
   kena — menjanjikan "lebih stabil" di sana tidak jujur. */
function tawarGagal(jenis){
  if(window._punyaPaket===true||window._akunAdmin===true||jenis==='sistem')return '';
  var alasan=jenis==='batas'
    ? ['<b>tanpa batas harian</b> &amp; tanpa jeda 18 jam','disusun <b>mesin premium</b>, bukan versi ringan','kuota <b>baru terpakai kalau modul berhasil jadi</b>']
    : ['disusun <b>mesin premium</b>, lebih stabil untuk materi panjang','<b>tanpa batas harian</b> &amp; tanpa jeda 18 jam','kuota <b>baru terpakai kalau modul berhasil jadi</b>'];
  return '<div class="gktawar"><b class="j">'+(jenis==='batas'?'Ingin menyusun sekarang juga?':'Tidak mau menunggu?')+' Dengan Paket Modul:</b>'
    +'<div>'+alasan.map(function(x){return '✓ '+x;}).join('<br>')+'</div>'
    +'<button type="button" onclick="bayarGagal()">Susun dengan Paket 10 Modul · '+rpH(HARGA_PAKET[1])+' →</button></div>';
}
function bayarBatas(){var n=window._paketKewalahan||3;try{trk('cta',{k:'bataspaket',paket:n});}catch(e){}bayarPaket(n);}
function bayarGagal(){try{trk('cta',{k:'gagalpaket'});}catch(e){}bayarPaket(1);}
function tampilGagalSusun(t,jenis,p){
  var n=(p&&p.pert)||pertPilih(),premium=!!window._punyaPaket||window._akunAdmin===true;
  try{trk('gagalkartu',{j:jenis||'',pert:n,p:String(t||'').slice(0,80)});}catch(e){}
  /* "Minta bantuan admin" diganti TANYA BOT (pemilik, 5 Nov 2026) — hanya
     bagi guru yang sudah masuk (bot butuh sesi); tamu tidak diberi tautan. */
  var bantu=bisaTanyaBot()?'<button type="button" class="gklnk" onclick="bantuanAdmin()"> Tanya Saya</button>':'';
  if(jenis==='keluaran'||jenis==='validasi'){
    var kecil=premium&&n>=5;
    kartuGagal('<h4>Modul Anda hampir jadi </h4>'
      +'<p>Mesin belum berhasil merapikan <b>'+n+' pertemuan</b> sekaligus. Ini bukan kesalahan Anda.</p>'
      +'<div class="gkchip"> '+esc(teksTakBerkurang())+'</div>'
      +(kecil?'<button type="button" class="gkb1" onclick="susunPertemuan(4)"> Susun 4 pertemuan sekarang<small>paling cepat jadi · tetap lengkap: tujuan, LKPD, asesmen, bank soal</small></button>':'')
      +'<button type="button" class="'+(kecil?'gkb2':'gkb1')+'" onclick="susunLagi()"> Coba lagi'+(kecil?' dengan '+n+' pertemuan':'')+'</button>'
      +tawarGagal(jenis)+bantu);
    return;
  }
  /* BATAS HARIAN (plafon gratis / batas per jaringan): menekan "Coba lagi"
     pasti ditolak lagi — jangan pancing guru mengulang tanpa hasil */
  if(jenis==='batas'){
    /* BATAS HARIAN → PAKET DI DEPAN (pemilik, 11 Nov 2026). Kasus nyata: guru
       dari Google mengisi borang lengkap, kena batas, lalu menekan "Ubah
       mapel/materi" (dikira materinya yang bermasalah) dan pergi. Tawaran
       lama hanya satu tombol Paket 10 di bawah pesan "coba lagi besok".
       Kini pengguna gratis melihat kartu tawaran utuh (pemilih Paket
       10/30/60, sama dengan kartu mesin kewalahan) dan diberi tahu bahwa
       mengganti materi tidak membuka batas ini. */
    if(window._punyaPaket!==true&&window._akunAdmin!==true){
      try{trk('tawaran',{k:'batasharian'});}catch(e){}
      var pkB=[1,3,6].map(function(n){
        return '<button type="button" data-n="'+n+'" onclick="pilihPaketKewalahan('+n+')" aria-pressed="false">'+(n===3?'<span class="kw-rek">PILIHAN GURU</span>':'')+(n*10)+' modul<small>'+rpH(HARGA_PAKET[n]).replace('.000','rb')+'</small><small class="kw-per">'+rpH(HARGA_PAKET[n]/(n*10))+'/modul</small></button>';
      }).join('');
      /* harga per modul termurah dihitung dari HARGA_PAKET (Paket 60 = Rp2.000) */
      var perMin=Math.min.apply(null,[1,3,6].map(function(n){return HARGA_PAKET[n]/(n*10);}));
      kartuGagal('<div class="kw">'
        +'<div class="kw-kepala"><span class="kw-ik" aria-hidden="true"></span><div><b>Jatah penyusunan gratis hari ini sudah habis</b>'
        +'<p>Modul Anda tetap bisa disusun <strong>sekarang juga</strong> dengan Paket Modul. Isian Anda sudah tersimpan. Mengganti mapel atau materi tidak membuka batas ini; jatah gratis kembali besok.</p></div></div>'
        +'<div class="kw-paket"><b>Paket Modul mulai '+rpH(perMin)+'/modul:</b>'
        +'<div>✓ <b>tanpa batas harian</b> &amp; tanpa jeda 18 jam<br>✓ disusun <b>mesin premium</b>, bukan versi ringan<br>✓ <b>Word bisa diedit</b>, tanpa watermark, PPT tiap pertemuan<br>✓ kuota <b>baru terpakai kalau modul berhasil jadi</b></div>'
        +'<b style="display:block;margin-top:6px">Sudah termasuk perangkat setahun:</b>'
        +'<div>✓ <b>CP · ATP · KKTP</b> setahun<br>✓ <b>Prota &amp; Prosem</b><br>✓ <b>Kaldik &amp; Alokasi Waktu</b><br>✓ <b>Jurnal Mengajar</b><br>✓ <b>Modul Kokurikuler</b> (pakai kuota yang sama)</div></div>'
        +'<div class="kw-pilih" id="kwPaket" role="group" aria-label="Pilih paket">'+pkB+'</div>'
        +'<button type="button" class="kw-bayar" id="kwBayar" onclick="bayarBatas()"></button>'
        +'<p class="kw-kaki" id="kwKaki">'+esc(teksTakBerkurang())+'</p>'
        +bantu
        +'</div>');
      pilihPaketKewalahan(window._paketKewalahan||3);
      try{jumlahGuru().then(function(n){var f=$('kwKaki');if(f&&n>=BUKTI_MIN_GURU)f.innerHTML=esc(teksTakBerkurang())+' · '+barisPercaya(n);});}catch(e){}
      return;
    }
    kartuGagal('<h4>Batas penyusunan gratis hari ini tercapai</h4>'
      +'<p>'+esc(t||'Coba lagi besok ya.')+'</p>'
      +'<div class="gkchip"> Isian Anda tetap tersimpan · '+esc(teksTakBerkurang())+'</div>'
      +tawarGagal('batas')+bantu);
    return;
  }
  kartuGagal('<h4>Belum tersambung ke mesin penyusun</h4>'
    +'<p>'+esc(t||'Penyusunan terputus sebelum selesai.')+'</p>'
    +'<div class="gkchip"> Isian Anda tetap tersimpan · '+esc(teksTakBerkurang())+'</div>'
    +'<button type="button" class="gkb1" onclick="susunLagi()"> Coba lagi</button>'+tawarGagal(jenis)+bantu);
}
function tampilRamai(detik){
  var sisa=detik;
  try{trk('ramai',{d:detik});}catch(e){}
  kartuGagal('<h4 style="text-align:center"> Mesin sedang ramai</h4>'
    +'<p style="text-align:center">Banyak guru sedang menyusun modul bersamaan. Kami coba lagi <b>otomatis</b> dalam:</p>'
    +'<div class="gkjam" id="gkJam">0:'+(sisa<10?'0':'')+sisa+'</div>'
    +'<div style="text-align:center"><span class="gkchip"> Isian Anda tetap tersimpan · '+esc(teksTakBerkurang())+'</span></div>'
    +'<button type="button" class="gkb2" onclick="susunLagi()">Coba sekarang saja</button>');
  clearInterval(window._ramaiT);
  window._ramaiT=setInterval(function(){
    sisa--;var j=$('gkJam');if(j)j.textContent='0:'+(sisa<10?'0':'')+Math.max(0,sisa);
    if(sisa<=0){clearInterval(window._ramaiT);mulai();}
  },1000);
}
/* susun ulang sesudah kartu gagal → server memakai mesin penuh sejak awal (ulang:1, lihat api/coba.js) */
function susunLagi(){try{trk('cta',{k:'susunlagi'});}catch(e){}clearInterval(window._ramaiT);window._susunManual=true;mulai();}
function susunPertemuan(n){
  try{trk('cta',{k:'susunpert'+n});}catch(e){}
  var b=document.querySelector('#pchips button[data-p="'+n+'"]');
  if(b)pilihPert(n,b);else window._pert=n;
  mulai();
}
/* Kotak chat admin biasanya hanya tampil di halaman hasil; saat penyusunan
   gagal, guru yang sudah masuk juga boleh membukanya dari kartu ini. */
function bisaTanyaBot(){try{return !!(window.ChatAdmin&&GAKUN&&GAKUN.email&&GAKUN.tok&&!ADMIN_MODUL&&sudahKlaim());}catch(e){return false;}}
function bantuanAdmin(){
  try{trk('cta',{k:'bantuangagal'});}catch(e){}
  if(!bisaTanyaBot())return;
  /* tombol chat halaman ini memasang panel Tanya Cepat (bot:true) */
  window._chatSaatGagal=true;
  setTimeout(function(){var b=document.getElementById('chaBtn');if(b){b.style.display='';b.click();}else ChatAdmin.buka();},60);
}
/* CTA melayang: muncul hanya bila tombol utama form sudah TERLEWATI di atas layar
   (pembaca sedang di bagian edukasi/FAQ) — bukan saat masih di hero atau di form */
function keForm(){
  trk('cta',{k:'barisi'});
  try{$('form').scrollIntoView({behavior:'smooth',block:'start'});}catch(e){$('form').scrollIntoView();}
  var n=$('fNama');
  if(n&&!n.value)setTimeout(function(){try{n.focus({preventScroll:true});}catch(e){}},650);
}
function aturBarForm(){
  var b=$('btnGo'),bf=$('barForm');if(!b||!bf)return;
  var rb=b.getBoundingClientRect(),fm=$('form');
  var lewat=rb.bottom<0; // tombol utama sudah lewat di atas layar
  /* mode isi: borang sudah di layar, tombol utama masih di bawah layar */
  var rf=fm?fm.getBoundingClientRect():null;
  var bk=$('barKunci'),kunciOn=!!(bk&&getComputedStyle(bk).display!=='none');
  var ae=document.activeElement,ketik=!!(ae&&/^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)&&ae.type!=='checkbox'&&ae.type!=='radio');
  var isi=!lewat&&!!rf&&rf.top<innerHeight*0.5&&rb.top>innerHeight-8&&!b.disabled&&!kunciOn&&!ketik&&getComputedStyle(fm).display!=='none';
  var sibuk=document.body.classList.contains('mode-hasil')||($('layar')&&$('layar').style.display==='block');
  bf.classList.toggle('isi',isi);
  if(isi){
    var nk=0;try{nk=kurangIsian().length;}catch(e){}
    var t=b.textContent||' Buat Modul',kr=b.classList.contains('belumLengkap'),bi=$('bfIsi'),bs=$('bfIsiSub');
    if(bi){bi.textContent=t;bi.classList.toggle('kurang',kr);}
    if(bs)bs.textContent=nk?'ketuk untuk langsung ke isian yang belum diisi':'±1 menit · atas nama Anda';
  }
  bf.classList.toggle('on',(lewat||isi)&&!sibuk);
}
function barIsiKlik(){try{trk('cta',{k:'barisi'});}catch(e){}var b=$('btnGo');if(b&&!b.disabled)b.click();setTimeout(aturBarForm,400);}
/* papan ketik terbuka/tertutup → bar disembunyikan/ditampilkan lagi */
document.addEventListener('focusin',function(){setTimeout(aturBarForm,0);});
document.addEventListener('focusout',function(){setTimeout(aturBarForm,120);});
window.addEventListener('resize',function(){aturBarForm();});
(function(){
  var _bfT=null;
  window.addEventListener('scroll',function(){
    if(_bfT)return;
    _bfT=requestAnimationFrame(function(){_bfT=null;aturBarForm();});
  },{passive:true});
})();
/* kembali dari halaman hasil ke halaman isi profil */
/* Tekan KEMBALI dari layar hasil. Tidak pernah dicatat, padahal inilah
   langkah pertama guru yang hendak MENINGGALKAN halaman: tekanan kedua
   membawanya keluar dari /modul — biasanya balik ke halaman SEO tempat ia
   mendarat. Tanpa jejak ini, kepergiannya terlihat seperti lompatan. */
function kembaliForm(){
  try{trk('balik',{});}catch(e){}
  document.body.classList.remove('mode-hasil');
  $('hasil').style.display='none';
  try{window._entriBasi=!!(history.state&&history.state.c===1);tampilModulJadi(true);}catch(e){}
  $('btnGo').disabled=false;$('btnGo').textContent=labelGo();
  try{window.scrollTo({top:Math.max(0,$('form').offsetTop-10)});}catch(e){window.scrollTo(0,0);}
}

function temaMapel(mapel,jenjang){
  // motif gambar sampul mengikuti pelajaran; TK/PAUD/RA selalu tema anak
  var m=(mapel||'').toLowerCase();
  if(/^(TK|PAUD|RA)$/i.test(jenjang||'')) return 'anak';
  if(/arab|agama|fikih|fiqih|akidah|aqidah|akhlak|qur|hadis|hadits|ski|islam|kemuhammadiyahan|tarikh|budi pekerti/.test(m)) return 'agama';
  if(/matemat/.test(m)) return 'mat';
  if(/ipas|\bipa\b|fisika|kimia|biologi|sains/.test(m)) return 'sains';
  if(/bahasa|sastra|inggris|indonesia|literasi/.test(m)) return 'bahasa';
  if(/\bips\b|sejarah|geografi|ekonomi|sosiologi|antropologi/.test(m)) return 'ips';
  if(/pancasila|kewarganegaraan|pkn|ppkn/.test(m)) return 'pancasila';
  if(/jasmani|pjok|olahraga|kesehatan/.test(m)) return 'pjok';
  if(/seni|budaya|prakarya|musik|rupa|tari|teater/.test(m)) return 'seni';
  if(/informatika|komputer|\btik\b|kejuruan|produktif|rekayasa|teknologi/.test(m)) return 'tik';
  return 'umum';
}
function warnaJenjang(j,mad){
  // palet langit per jenjang — madrasah/Muhammadiyah selalu hijau-emas
  if(mad) return {a:'#0d2a1c',b:'#1d4b31',c:'#7cba82',t:'#16382a'};
  j={'PAKET A':'SD','PAKET B':'SMP','PAKET C':'SMA','TKLB':'TK','SDLB':'SD','SMPLB':'SMP','SMALB':'SMA'}[String(j||'').toUpperCase()]||j;
  if(/^(TK|PAUD)$/i.test(j)) return {a:'#26356b',b:'#3f6bb0',c:'#9fd0f0',t:'#2b4a8a'};
  if(/^SD$/i.test(j))        return {a:'#14424e',b:'#1a7f74',c:'#8fd6a8',t:'#0f5a50'};
  if(/^SMP$/i.test(j))       return {a:'#0f3d52',b:'#1a936f',c:'#88d498',t:'#14664a'};
  if(/^(SMK|MAK)$/i.test(j)) return {a:'#1f2b33',b:'#33555e',c:'#86b8b0',t:'#24424a'};
  return {a:'#16233f',b:'#274b73',c:'#7fa8c9',t:'#1b3050'}; // SMA
}
function sampulSVG(gaya,P){
  // 6 GAYA COVER (dipilih user): klasik art-deco · gelombang · minimalis hemat
  // tinta · merah putih · ceria (anak) · geometris modern
  var g='#c9a13b', f='';
  if(gaya==='gelombang'){
    // acuan: bingkai emas GANDA bersudut cekung (sekop) + cakram emas di pojok;
    // sapuan sage di bawah garis, pita hijau+emas MENIMPA garis
    var sage='#e0e5dc';
    var sTop='<path d="M0 0H420V52C360 58 300 52 240 40C170 26 80 18 0 24Z" fill="'+sage+'"/>';
    var rTop='<path d="M354 46C378 51 400 52 420 48L420 63C400 67 378 62 358 53Z" fill="'+P.a+'"/>'
     +'<path d="M372 56C390 61 406 62 420 59L420 71C404 74 388 70 376 62Z" fill="url(#gd)"/>';
    f+='<defs><linearGradient id="gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a2c"/><stop offset=".55" stop-color="#eccf7d"/><stop offset="1" stop-color="#c49a3a"/></linearGradient></defs>'
     +'<rect width="420" height="594" fill="#faf9f6"/>'
     +'<g>'+sTop+'</g><g transform="rotate(180 210 297)">'+sTop+'</g>'
     +'<path d="M34 12H386A22 22 0 0 0 408 34V560A22 22 0 0 0 386 582H34A22 22 0 0 0 12 560V34A22 22 0 0 0 34 12Z" fill="none" stroke="#c9a13b" stroke-width="1.5"/>'
     +'<path d="M34 17H386A17 17 0 0 0 403 34V560A17 17 0 0 0 386 577H34A17 17 0 0 0 17 560V34A17 17 0 0 0 34 17Z" fill="none" stroke="#c9a13b" stroke-width="1"/>'
     +'<g fill="url(#gd)"><path d="M21 0A21 21 0 0 1 0 21L0 0Z"/><path d="M399 0A21 21 0 0 0 420 21L420 0Z"/><path d="M0 573A21 21 0 0 1 21 594L0 594Z"/><path d="M420 573A21 21 0 0 1 399 594L420 594Z"/></g>'
     +'<g>'+rTop+'</g><g transform="rotate(180 210 297)">'+rTop+'</g>';
  } else if(gaya==='merahputih'){
    // merah putih: gelombang bendera di atas & bawah, garis emas mengikuti
    // lengkungnya — tema kebangsaan yang ramai dipakai guru
    var mp='<path d="M0 0H420V46C340 66 262 26 170 40C110 50 52 64 0 56Z" fill="#c8102e"/>'
      +'<path d="M0 0H420V28C340 48 262 10 170 24C110 34 52 46 0 38Z" fill="#9b0f22"/>'
      +'<path d="M0 64C52 72 110 58 170 48C262 34 340 74 420 54" fill="none" stroke="'+g+'" stroke-width="2"/>';
    f+='<rect width="420" height="594" fill="#ffffff"/>'
     +'<g>'+mp+'</g><g transform="rotate(180 210 297)">'+mp+'</g>'
     +'<rect x="16" y="78" width="388" height="438" rx="4" fill="none" stroke="#c8102e" stroke-width=".9" opacity=".55"/>'
     +'<g fill="'+g+'"><rect x="11" y="292" width="10" height="10" transform="rotate(45 16 297)"/><rect x="399" y="292" width="10" height="10" transform="rotate(45 404 297)"/></g>';
  } else if(gaya==='ceria'){
    // ceria ala lembar kerja anak: gumpalan warna-warni di sudut, bintang,
    // pensil, awan, dan bingkai garis putus-putus — favorit guru TK/SD
    var bintang=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return '<path d="'+p+'Z" fill="'+c+'"/>';};
    f+='<rect width="420" height="594" fill="#fffdf7"/>'
     +'<circle cx="18" cy="14" r="64" fill="#ffd166"/><circle cx="92" cy="-6" r="34" fill="#4ecdc4"/><circle cx="-4" cy="92" r="26" fill="#ff8fab"/>'
     +'<circle cx="412" cy="20" r="54" fill="#a0c4ff"/><circle cx="350" cy="-10" r="30" fill="#ffadad"/><circle cx="424" cy="96" r="22" fill="#caffbf"/>'
     +'<circle cx="8" cy="582" r="58" fill="#bdb2ff"/><circle cx="78" cy="604" r="30" fill="#ffd6a5"/><circle cx="-6" cy="506" r="22" fill="#4ecdc4"/>'
     +'<circle cx="404" cy="580" r="62" fill="#9bf6ff"/><circle cx="336" cy="606" r="32" fill="#ffd166"/><circle cx="426" cy="500" r="24" fill="#ff8fab"/>'
     +'<rect x="24" y="24" width="372" height="546" rx="26" fill="none" stroke="'+P.a+'" stroke-width="2" stroke-dasharray="7 6" stroke-linecap="round"/>'
     +bintang(122,44,7,'#ffb703')+bintang(300,58,5.5,'#ef476f')+bintang(44,170,5,'#06d6a0')+bintang(380,200,6.5,'#ffb703')
     +bintang(40,420,6,'#ef476f')+bintang(384,430,5,'#118ab2')+bintang(300,560,6,'#06d6a0')+bintang(118,548,5,'#ffb703')
     +'<g fill="#118ab2" opacity=".55"><circle cx="58" cy="280" r="3"/><circle cx="366" cy="320" r="3"/><circle cx="160" cy="34" r="2.4"/><circle cx="262" cy="566" r="2.4"/></g>'
     // pensil miring di kiri bawah, awan di kanan atas
     +'<g transform="translate(46 486) rotate(-35)"><rect x="0" y="-5" width="46" height="10" fill="#ffb703"/><rect x="-8" y="-5" width="8" height="10" rx="2" fill="#ef476f"/><rect x="-1" y="-5" width="3" height="10" fill="#adb5bd"/><path d="M46 -5L58 0L46 5Z" fill="#f4d6b0"/><path d="M54.5 -1.5L58 0L54.5 1.5Z" fill="#333"/></g>'
     +'<g transform="translate(352 132)" fill="#fff" stroke="#a0c4ff" stroke-width="1.6"><path d="M-18 8a9 9 0 0 1 2-17a12 12 0 0 1 22-3a9 9 0 0 1 13 9a8 8 0 0 1-1 11Z"/></g>';
  } else if(gaya==='geometri'){
    // modern geometris: bidang miring bertumpuk di pojok kanan atas & kiri
    // bawah, kisi titik, garis emas — gaya templat "profesional" yang lazim
    var bid='<path d="M250 0H420V128Z" fill="'+P.c+'" opacity=".55"/>'
      +'<path d="M292 0H420V96Z" fill="'+P.b+'"/>'
      +'<path d="M336 0H420V63Z" fill="'+P.a+'"/>'
      +'<path d="M232 0L420 141" stroke="'+g+'" stroke-width="2.2"/>';
    var titik=function(x,y){var s='<g fill="'+P.c+'">';for(var i=0;i<5;i++)for(var k=0;k<4;k++)s+='<circle cx="'+(x+i*9)+'" cy="'+(y+k*9)+'" r="1.7"/>';return s+'</g>';};
    f+='<rect width="420" height="594" fill="#ffffff"/>'
     +'<g>'+bid+'</g><g transform="rotate(180 210 297)">'+bid+'</g>'
     +titik(24,24)+titik(360,543)
     +'<rect x="0" y="150" width="7" height="190" fill="'+P.a+'"/><rect x="7" y="150" width="2.5" height="190" fill="'+g+'"/>'
     +'<rect x="413" y="254" width="7" height="190" fill="'+P.a+'"/><rect x="410.5" y="254" width="2.5" height="190" fill="'+g+'"/>'
     +'<g fill="none" stroke="'+P.c+'" stroke-width="1.4" opacity=".7"><path d="M372 190l14 8v16l-14 8l-14-8v-16z"/><path d="M48 382l14 8v16l-14 8l-14-8v-16z"/></g>';
  } else if(gaya==='minimal'){
    f+='<rect x="22" y="22" width="376" height="550" fill="none" stroke="'+P.a+'" stroke-width="1.2"/>'
     +'<rect x="27" y="27" width="366" height="540" fill="none" stroke="'+g+'" stroke-width=".7"/>'
     +'<g fill="'+g+'"><rect x="204.5" y="16.5" width="11" height="11" transform="rotate(45 210 22)"/><rect x="204.5" y="566.5" width="11" height="11" transform="rotate(45 210 572)"/></g>'
     +'<g stroke="'+P.a+'" stroke-width="2.4"><path d="M22 42V22h20M378 22h20v20M22 552v20h20M398 552v20h-20"/></g>';
  } else {
    var sudut='<path d="M71 22L55 38L41 38L41 52L22 71L22 22Z" fill="'+P.a+'"/>'
      +'<path d="M74 27L58 43L46 43L46 55L27 74" fill="none" stroke="'+g+'" stroke-width="1.8"/>';
    f+='<rect x="14" y="14" width="392" height="566" rx="18" fill="none" stroke="'+P.a+'" stroke-width="3.4"/>';
    f+='<g>'+sudut+'</g>';
    f+='<g transform="translate(420,0) scale(-1,1)">'+sudut+'</g>';
    f+='<g transform="translate(0,594) scale(1,-1)">'+sudut+'</g>';
    f+='<g transform="translate(420,594) scale(-1,-1)">'+sudut+'</g>';
    f+='<g stroke="'+g+'" stroke-width="1.8"><path d="M74 27L346 27M74 567L346 567M27 74L27 520M393 74L393 520"/></g>';
  }
  return '<svg class="bg" viewBox="0 0 420 594" preserveAspectRatio="xMidYMid slice"><rect width="420" height="594" fill="#ffffff"/>'+f+'</svg>';
}

var GAYA_ADA=['klasik','gelombang','minimal','merahputih','ceria','geometri'];
/* gaya yang membawa hiasan latarnya sendiri — foto sampul Gemini tidak dipakai */
var GAYA_TANPA_FOTO={merahputih:1,ceria:1,geometri:1};
/* gaya bawaan saat halaman hasil pertama dibuka: Ceria. Pilihan guru
   (cobaGaya, tersimpan hanya bila ia sendiri mengetuk ubin) tetap dihormati. */
var GAYA_AWAL='ceria';
/* ?tema= dari halaman SEO modul (kotak "Coba sendiri"): guru sudah memilih
   tema di sana, jadi pilihan itu dipakai dan diingat seperti ketukan ubin. */
var GAYA=(function(){try{var u=new URLSearchParams(location.search).get('tema');if(GAYA_ADA.indexOf(u)>=0){localStorage.setItem('cobaGaya',u);return u;}var x=localStorage.getItem('cobaGaya');return GAYA_ADA.indexOf(x)>=0?x:GAYA_AWAL;}catch(e){return GAYA_AWAL;}})();
function sinkronGaya(){var bs=document.querySelectorAll('#gayasel button');for(var i=0;i<bs.length;i++){bs[i].className=(bs[i].getAttribute('data-g')===GAYA)?'on':'';}}
function gantiGaya(x){GAYA=x;try{localStorage.setItem('cobaGaya',x);}catch(e){}
  sinkronGaya();trk('cta',{k:'gaya-'+x});
  window._geserSampul=true;   // mode geser: tampilkan sampul yang baru dipilih
  /* guru sedang memilih sampul: geser otomatis sampul → halaman 1 (terjadwal
     atau sedang berjalan) dibatalkan, agar sampul barunya tetap terlihat */
  clearTimeout(window._otoT);window._otoT=null;window._otoSelesai=kunciModulGeser();
  if(window._geserPelanPutus)window._geserPelanPutus();
  if(window._lastR){window._noscroll=true;render(window._lastR.j,window._lastR.p,window._lastR.nama);}}
function tahunAjar(){var t=new Date(),y=t.getFullYear();var a=(t.getMonth()>=6)?y:y-1;return a+'/'+(a+1);}
/* "yulianto.com" di kaki tiap halaman PDF GRATIS menjadi tautan ke halaman modulnya.
   Tulisannya sudah ada sejak dulu; yang berubah hanya dapat diklik. Guru yang
   mengunggah PDF-nya ke blog/Drive/Scribd membawa tautan itu ikut serta.
   Pemilik paket: tetap teks polos, tanpa tautan. */
function tautanyulianto(){var u=window._urlModul||'';return (u&&!window._punyaPaket&&/^https:\/\/www\.yulianto\.com\/modul\/[a-z0-9-]+$/.test(u))?'<a href="'+u+'" style="color:inherit;text-decoration:none">yulianto.com</a>':'yulianto.com';}
/* Kaki halaman pembeli paket (pemilik, 18 Nov 2026): tanpa "yulianto.com" —
   dokumen berbayar milik guru sepenuhnya, sama dengan berkas Word-nya. */
function halaman(inner,no,materi,cls){return '<div class="kertas'+(cls?' '+cls:'')+'"><div class="dok">'+inner+'</div><div class="nohal">Halaman '+no+' · '+esc(materi)+(!window._penuhMode?' — pratinjau yulianto.com':berkasGratis()?'<span class="kakiSitus"> — '+tautanyulianto()+'</span>':'')+'</div></div>';}
function halamanKunci(kop,no,materi,n){
  var isi=kop
   +'<div class="band">E.  LKPD · ASESMEN &amp; KKTP · ATP</div>'
   +'<p><b>Tujuan LKPD:</b> Peserta didik menemukan konsep melalui kegiatan terbimbing bersama kelompoknya.</p>'
   +'<p><b>Alat &amp; bahan:</b> kertas kerja, alat tulis, media konkret di sekitar kelas.</p>'
   +'<p><b>Langkah kerja:</b></p><ol><li>Mengamati contoh yang disiapkan guru.</li><li>Mendiskusikan temuan dalam kelompok.</li><li>Menuliskan simpulan pada tabel kerja.</li></ol>'
   +'<table class="t"><tr><td class="l">Asesmen awal</td><td>Pertanyaan diagnostik singkat sebelum pembelajaran dimulai.</td></tr>'
   +'<tr><td class="l">Asesmen proses</td><td>Observasi kerja kelompok dengan lembar ceklis.</td></tr>'
   +'<tr><td class="l">Asesmen akhir</td><td>Tes tertulis dan penilaian unjuk kerja.</td></tr></table>';
  var rinci=[];
  if(n.subBab)rinci.push('bahan ajar <b>'+n.subBab+' sub-bab</b>');
  if(n.pg||n.esai)rinci.push('bank soal <b>'+(n.pg||0)+' PG + '+(n.esai||0)+' esai</b> beserta kunci');
  rinci.push('LKPD siap cetak');
  rinci.push('Asesmen + KKTP + rubrik');
  rinci.push('ATP');
  if(n.glosarium)rinci.push('glosarium <b>'+n.glosarium+' istilah</b>');
  rinci.push('lembar pengesahan');
  return '<div class="kertas kunci"><div class="dok kabur">'+isi+'</div>'
   +'<div class="kuncibox"><div class="kic"></div>'
   +'<b>Halaman berikutnya masih terkunci</b>'
   +'<span>Berisi '+rinci.join(' · ')+'.</span>'
   +'<button onclick="keGerbang()"> Buka GRATIS — semua halaman</button>'
   +'<em>Cukup verifikasi email atau Google · unduh Word &amp; PDF atas nama Anda</em></div>'
   +'<div class="nohal">Halaman '+no+' dan seterusnya · terkunci — yulianto.com</div></div>';
}
/* halaman penggoda KUNCI JAWABAN & RUBRIK — satu-satunya isi yang belum terbaca */
function halamanKunciB(kop,n){
  var isi=kop+'<div class="band">KUNCI JAWABAN &amp; RUBRIK PENILAIAN</div>'
   +'<p><b>Kunci Pilihan Ganda:</b> 1. B · 2. D · 3. A · 4. C · 5. …</p>'
   +'<p><b>1.</b> Jawaban lengkap esai nomor satu beserta uraian langkah penyelesaiannya yang siap dipakai menilai pekerjaan peserta didik…</p>'
   +'<p><b>2.</b> Jawaban lengkap esai nomor dua dengan penjelasan konsep yang benar…</p>'
   +'<table class="qtab"><tr><th>Aspek yang Dinilai</th><th>1</th><th>2</th><th>3</th><th>4</th></tr>'
   +'<tr><td>Pemahaman konsep</td><td>…</td><td>…</td><td>…</td><td>…</td></tr>'
   +'<tr><td>Keterampilan proses</td><td>…</td><td>…</td><td>…</td><td>…</td></tr></table>';
  /* Kunci jawaban khusus paket (Okt 2026): yang dibuka gratis kini rubrik &
     berkas Word/PDF — kalimatnya tidak boleh menjanjikan kunci kepada
     pengguna gratis. Pembeli paket tetap membaca janji lamanya. */
  var paket=!!window._punyaPaket||window._akunAdmin===true;
  return '<div class="kertas kunci"><div class="dok kabur">'+isi+'</div>'
   +'<div class="kuncibox"><div class="kic"></div>'
   +(paket
     ?'<b>Tinggal ini yang terkunci: kunci jawaban &amp; rubrik</b>'
      +'<span>Kunci '+(n.pg||6)+' PG + '+(n.esai||5)+' esai lengkap dan rubrik penilaian 4 tingkat — plus unduhan <b>Word &amp; PDF tanpa watermark</b>, semuanya atas namamu.</span>'
      +'<button onclick="keGerbang()"> Buka &amp; Unduh Modul Saya — kunci jawaban &amp; Word/PDF</button>'
     :'<b>Tinggal ini yang terkunci: rubrik &amp; berkas Word/PDF</b>'
      +'<span>Rubrik penilaian 4 tingkat dan unduhan <b>Word &amp; PDF</b> atas namamu. Kunci jawaban '+(n.pg||5)+' PG + '+(n.esai||3)+' esai tersedia di Paket Lengkap.</span>'
      +'<button onclick="keGerbang()"> Buka &amp; Unduh Modul Saya — Word/PDF gratis</button>')
   +'<em>Cukup email atau Google — langsung terbuka · tanpa bayar apa pun</em></div>'
   +'<div class="nohal">Halaman kunci · terkunci — yulianto.com</div></div>';
}
/* ---- daftar isi ketuk-lompat & penanda kedalaman halaman ---- */
/* ===== LEMBAR DIGESER KE KANAN =====
   Aktif di mode penuh (modul sudah milik guru). Saklar darurat: ?tampil=lama
   mengembalikan susunan lama (lembar dilipat, digulir ke bawah). */
function geserAktif(){return varianHasil()==='geser';}
/* laptop/komputer: layar lebar dan penunjuk tetikus → lembar digulir ke bawah.
   ?tampil=geser memaksa susunan geser (untuk menguji di laptop). */
function modeGulir(){
  try{if(/[?&]tampil=geser(&|$)/.test(location.search))return false;
    return matchMedia('(min-width:1000px) and (hover:hover) and (pointer:fine)').matches;}catch(e){return false;}
}
function gulirAktif(){return document.body.classList.contains('lembar-gulir');}
/* UJI A/B tampilan hasil SELESAI (Sep 2026): semua guru kini mendapat susunan
   geser — lebih banyak yang melihat harga, dan ada yang langsung membeli.
   ?tampil=lama tetap ada sebagai saklar darurat (lembar dilipat). Varian tetap
   dicatat (hasilab) supaya kartu di /admin bisa dibaca untuk tanggal lama. */
function varianHasil(){
  try{if(/[?&]tampil=lama(&|$)/.test(location.search))return 'lama';}catch(e){}
  return 'geser';
}
function geserLembar(){
  var lem=$('lembar');if(!lem)return [];
  // anak langsung saja; halaman promo PDF (#promoPdf) tersembunyi di layar dan tidak dihitung
  return [].filter.call(lem.children,function(k){return k.classList.contains('kertas')&&k.id!=='promoPdf';});
}
function geserKini(){
  var lem=$('lembar'),ks=geserLembar();if(!lem||!ks.length)return 0;
  if(gulirAktif()){
    /* lembar terakhir yang bagian atasnya sudah melewati sepertiga layar */
    var g=0,batas=innerHeight*0.35;
    for(var k=0;k<ks.length;k++){if(ks[k].getBoundingClientRect().top<=batas)g=k;else break;}
    return g;
  }
  var rl=lem.getBoundingClientRect(),tengah=rl.left+lem.clientWidth/2,b=0,jb=1e9;
  for(var i=0;i<ks.length;i++){var rk=ks[i].getBoundingClientRect(),j=Math.abs(rk.left+rk.width/2-tengah);if(j<jb){jb=j;b=i;}}
  return b;
}
/* posisi gulir yang menaruh lembar el tepat di tengah kotak geser */
function xLembar(lem,el){
  var re=el.getBoundingClientRect(),rl=lem.getBoundingClientRect();
  return lem.scrollLeft+(re.left-rl.left)-(lem.clientWidth-re.width)/2;
}
function geserKe(el,halus){
  var lem=$('lembar');if(!lem||!el)return;
  // elemen boleh berada di dalam lembar (mis. pita bagian dari daftar isi)
  while(el&&el.parentNode!==lem)el=el.parentNode;
  if(!el)return;
  var gs=window._geserSebab;if(!gs||Date.now()-gs.t>1500)window._geserSebab={a:'lompat',t:Date.now()};
  if(gulirAktif()){
    var tb=$('tocBar'),y0=el.getBoundingClientRect().top+window.scrollY-((tb&&tb.offsetHeight)||0)-14;
    try{window.scrollTo({top:y0,behavior:halus?'smooth':'auto'});}catch(e){window.scrollTo(0,y0);}
    return;
  }
  var x=xLembar(lem,el);
  try{lem.scrollTo({left:x,behavior:halus?'smooth':'auto'});}catch(e){lem.scrollLeft=x;}
  // pastikan kotak lembar terlihat bila guru melompat dari daftar isi
  var r=lem.getBoundingClientRect();
  if(r.top<0||r.top>innerHeight*0.5){var y=r.top+window.scrollY-60;try{window.scrollTo({top:y,behavior:halus?'smooth':'auto'});}catch(e){window.scrollTo(0,y);}}
}
function geserLangkah(d){
  var ks=geserLembar();if(!ks.length)return;
  var i=Math.max(0,Math.min(ks.length-1,geserKini()+d));
  trk('geser',{n:i+1,a:d>0?'kanan':'kiri'});
  window._geserSebab={a:'tombol',t:Date.now()};
  geserKe(ks[i],true);
}
function geserTanda(){
  var ks=geserLembar(),i=geserKini(),no=$('gsNo'),jm=$('gsJml'),ki=$('gsKiri'),ka=$('gsKanan');
  if(no)no.textContent=i+1;if(jm)jm.textContent=ks.length;
  var gh=$('gsHal');if(gh)gh.textContent='Hal. '+(i+1)+' / '+ks.length;
  if(ki)ki.disabled=i<=0;if(ka)ka.disabled=i>=ks.length-1;
  /* pengingat: setelah menggeser 3 lembar, tunjukkan jalan pintas ke halaman
     penawaran — kebanyakan orang berhenti menggeser sebelum lembar terakhir */
  var gi=$('gsIngat'),adaSl=ks.length&&ks[ks.length-1].classList.contains('pmSlide');
  if(gi){
    var sisa=ks.length-1-i;
    if(adaSl&&!window._ingatDitutup&&i>=3&&sisa>1){
      if(!gi.classList.contains('on'))trk('lihat',{t:'geseringat',n:i+1});
      gi.textContent='Masih '+(sisa-1)+' lembar lagi ·  Lihat versi premium →';gi.classList.add('on');
    }else gi.classList.remove('on');
  }
  /* guru menggeser SENDIRI untuk pertama kali — lewat jari, tombol  , atau
     lompatan (daftar isi / pengingat). Geser otomatis sampul → halaman 1 dan
     pemulihan posisi sesudah render ulang TIDAK dihitung: yang ditanyakan
     "guru paham lembarnya bisa digeser?", bukan "lembarnya pernah bergeser". */
  var gs=window._geserSebab,sebab=gs&&Date.now()-gs.t<=1500?gs.a:'jari';
  window._geserIdx=i;
  if(i!==(window._geserAsal||0)&&!window._geserMulai&&sebab!=='otomatis'&&sebab!=='pulih'){
    window._geserMulai=true;trk('lihat',{t:'gesermulai',n:i+1,a:sebab});
    petunjukGeser(false,true);
  }
  /* jejak sampai mana guru menggeser — sekali per lembar terjauh */
  if(i>(window._geserJauh||0)){window._geserJauh=i;if(i===ks.length-1)trk('lihat',{t:'geserakhir',n:ks.length});}
}
/* label "Geser untuk halaman berikutnya" di atas lembar. Muncul sesudah geser
   otomatis dan bertahan sampai guru menggeser SENDIRI sekali — sesudah itu
   peramban ini dianggap paham (geserPaham) dan label tak dipasang lagi. */
function petunjukGeser(tampil,paham){
  var el=$('gsPetunjuk');if(!el)return;
  try{if(paham)localStorage.setItem('geserPaham','1');
    if(tampil&&localStorage.getItem('geserPaham'))tampil=false;}catch(e){}
  el.classList.toggle('on',!!tampil);
}
/* Baris ringkas di atas kotak geser. Modul penuh: Unduh Word & PDF. Pratinjau:
   satu tombol ke lembar email — sama dengan bilah bawah (barkunci), kata
   GRATIS tidak diucapkan kepada pemilik paket. */
function sinkronGsCepat(penuh){
  var el=$('gsCepat');if(!el)return;
  if(!el._asli)el._asli=el.innerHTML;
  if(penuh){if(el.innerHTML!==el._asli)el.innerHTML=el._asli;return;}
  var pk=punyaPaketAktif();
  el.innerHTML='<div class="gsc-t"><b> Modulmu sudah jadi</b>'+(pk?'Word &amp; PDF':'Word &amp; PDF · gratis')+'</div>'
    +'<button type="button" class="gsc-w" onclick="trk(\'cta\',{k:\'gscepatbuka\'});keGerbang()"> Buka &amp; Unduh'+(pk?'':' — GRATIS')+'</button>';
}
function kunciModulGeser(){var p=window._pRender||{};return [p.jenjang,p.mapel,p.kelas,p.semester,p.materi].join('|');}
function pasangGeser(){
  var lem=$('lembar');if(!lem)return;
  var kunci=kunciModulGeser(),ks=geserLembar(),idx=window._geserIdx||0;
  /* render ulang modul yang SAMA (foto sampul termuat, ganti kop, layar diputar)
     tidak melempar guru kembali ke sampul — apalagi sesudah geser otomatis.
     Ganti gaya sampul justru sengaja kembali ke sampul agar perubahannya terlihat. */
  var pulih=window._geserKunci===kunci&&window._noscroll&&!window._geserSampul&&idx>0&&ks[idx];
  window._geserSampul=false;
  if(window._geserKunci!==kunci){
    window._geserKunci=kunci;window._geserJauh=0;window._geserMulai=false;window._geserIdx=0;
    petunjukGeser(false);
  }
  window._geserSebab=null;window._geserAsal=0;window._geserRenderT=Date.now();
  lem.scrollLeft=0;
  if(!$('gsHal')){var gh=document.createElement('div');gh.id='gsHal';gh.setAttribute('aria-hidden','true');document.body.appendChild(gh);}
  if(!window._gulirDipasang){
    window._gulirDipasang=true;
    var tg=null;
    window.addEventListener('scroll',function(){if(!gulirAktif()||tg)return;tg=requestAnimationFrame(function(){tg=null;geserTanda();});},{passive:true});
  }
  if(pulih){window._geserAsal=idx;window._geserSebab={a:'pulih',t:Date.now()};lem.scrollLeft=xLembar(lem,ks[idx]);}
  if(!lem._geserDipasang){
    lem._geserDipasang=true;
    var t=null;
    lem.addEventListener('scroll',function(){if(t)return;t=requestAnimationFrame(function(){t=null;geserTanda();});},{passive:true});
    // jari yang sedang menekan lembar tidak boleh "direbut" oleh geser otomatis
    var lepas=function(){window._geserTekan=false;};
    lem.addEventListener('touchstart',function(){window._geserTekan=true;},{passive:true});
    lem.addEventListener('touchend',lepas,{passive:true});lem.addEventListener('touchcancel',lepas,{passive:true});
    if(window.IntersectionObserver){
      new IntersectionObserver(function(en){var e=en[en.length-1];
        if(e.isIntersecting&&!window._geserTampak)window._geserTampakSejak=Date.now();
        window._geserTampak=e.isIntersecting;},{threshold:.5}).observe(lem);
    }else{window._geserTampak=true;window._geserTampakSejak=0;}
  }
  geserTanda();
  jadwalGeserOtomatis();
}
/* GESER OTOMATIS SAMPUL → HALAMAN 1 — sekali per modul yang tampil.
   Sampul (judul, nama guru, sekolah) dibiarkan terbaca ±3 detik, lalu lembar
   bergeser PELAN (±1,4 detik, melambat di awal & akhir) sendiri ke
   halaman 1: bukti bahwa modul ini digeser ke samping, bukan digulir ke bawah.
   Halaman sesudahnya TIDAK pernah digeser otomatis — cukup label petunjuk
   sampai guru menggeser sendiri. Menunggu sampai kotak lembar benar-benar
   terlihat (≥50%), tidak tertutup layar tunggu / lembar gerbang / tawaran /
   lembar pindah-browser, tab sedang dibuka, dan jari guru tidak menekan lembar.
   Dilewati bila guru sudah menggeser sendiri lebih dulu. Menggantikan petunjuk
   lama "lembar mengintip lalu kembali" yang hanya sekali per peramban. */
var GESER_BACA_SAMPUL=3000,GESER_DURASI=1400;
/* Animasi geser pelan. scrollTo({behavior:'smooth'}) bawaan peramban hanya
   ±0,3 detik — terasa melompat. Di sini lembar bergerak dengan kurva
   ease-in-out (pelan → lancar → pelan). Jepret (scroll-snap) dimatikan selama
   animasi; tanpa itu peramban menarik lembar ke titik jepret di tiap bingkai.
   Jari guru menyentuh lembar → animasi berhenti, kendali kembali ke guru. */
function geserPelan(lem,x,ms,selesai){
  var x0=lem.scrollLeft,d=x-x0,t0=null,batal=false,putus=false;
  var henti=function(){batal=true;};
  /* ganti gaya sampul di tengah animasi: hentikan tanpa jepret — lembar
     sudah dikembalikan ke sampul oleh render ulang */
  window._geserPelanPutus=function(){putus=true;};
  lem.style.scrollSnapType='none';
  lem.addEventListener('touchstart',henti,{passive:true});
  function langkah(t){
    if(putus){lem.removeEventListener('touchstart',henti);lem.style.scrollSnapType='';window._geserPelanPutus=null;return;}
    if(t0===null)t0=t;
    var p=Math.min(1,(t-t0)/ms),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    if(!batal){lem.scrollLeft=x0+d*e;window._geserSebab={a:'otomatis',t:Date.now()};}
    if(p<1&&!batal){requestAnimationFrame(langkah);return;}
    lem.removeEventListener('touchstart',henti);
    if(batal){
      /* dihentikan jari: lembar dijepret ke halaman terdekat. Jepretan itu bukan
         geseran guru — tunggu jari lepas & jepretan selesai, lalu posisi itulah
         titik awalnya. Geseran sesudahnya baru dihitung milik guru. */
      window._geserSebab={a:'otomatis',t:Infinity};
      var mulaiUlang=function(){
        lem.removeEventListener('touchend',mulaiUlang);lem.removeEventListener('touchcancel',mulaiUlang);
        setTimeout(function(){window._geserAsal=geserKini();window._geserSebab=null;},450);
      };
      if(window._geserTekan){lem.addEventListener('touchend',mulaiUlang,{passive:true});lem.addEventListener('touchcancel',mulaiUlang,{passive:true});}
      else mulaiUlang();
    }else window._geserSebab={a:'otomatis',t:Date.now()};
    lem.style.scrollSnapType='';window._geserPelanPutus=null;
    if(selesai)selesai(!batal);
  }
  requestAnimationFrame(langkah);
}
function jadwalGeserOtomatis(){
  clearTimeout(window._otoT);
  var kunci=kunciModulGeser();
  if(window._otoSelesai===kunci)return;
  var jalan=function(){
    window._otoT=null;
    if(!document.body.classList.contains('lembar-geser')||gulirAktif()||kunciModulGeser()!==kunci||window._otoSelesai===kunci)return;
    var ly=$('layar'),bc=document.body.classList;
    var terhalang=document.hidden||window._geserTekan||!window._geserTampak
      ||Date.now()-Math.max(window._geserTampakSejak||0,window._geserRenderT||0)<GESER_BACA_SAMPUL
      ||bc.contains('sheet-on')||bc.contains('tawaranModal')||$('wvSheet')||(ly&&ly.style.display==='block');
    if(terhalang){window._otoT=setTimeout(jalan,400);return;}
    var lem=$('lembar'),ks=geserLembar();
    window._otoSelesai=kunci;
    if(!lem||ks.length<2||geserKini()!==0)return;   // sudah digeser sendiri — tak perlu diperagakan
    var kurangi=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    window._geserAsal=1;window._geserSebab={a:'otomatis',t:Date.now()};
    trk('lihat',{t:'geserotomatis'});
    var x=xLembar(lem,ks[1]);
    if(kurangi){lem.scrollLeft=x;petunjukGeser(true);}
    else geserPelan(lem,x,GESER_DURASI,function(){petunjukGeser(true);});
  };
  window._otoT=setTimeout(jalan,400);
}
/* Halaman penawaran di ujung geseran + kotak premium di dalam kotak unduh.
   Hanya untuk guru yang belum membeli. Halaman ini tidak ikut tercetak
   (@media print), tidak ikut ke Word (docxgen.js menyusun dari data modul), dan dipasang
   SESUDAH jumlah halaman & daftar isi dihitung. */
/* PNG kode QR (Word hanya menerima PNG/JPEG) — dibuat sekali per halaman */
function qrPaketPng(){
  if(window._qrPaketPng)return Promise.resolve(window._qrPaketPng);
  try{var vb=/viewBox="0 0 (\d+) (\d+)"/.exec(QR_PAKET_SVG)||[0,35,35];
    return _pngDariSvg(QR_PAKET_SVG,Number(vb[1]),Number(vb[2])).then(function(du){window._qrPaketPng=du||'';return window._qrPaketPng;},function(){return '';});
  }catch(e){return Promise.resolve('');}
}
var QR_PAKET_SVG='';
function pasangTawaranWm(){
  try{
    var lem=$('lembar');if(!lem)return;
    [].forEach.call(lem.querySelectorAll('.wmL,.pitaWm'),function(e){e.remove();});
    [].forEach.call(lem.querySelectorAll('.adaPitaWm'),function(e){e.classList.remove('adaPitaWm');});
    var lama=$('pmBanding');if(lama)lama.remove();
    if(!window._penuhMode||window._punyaPaket||window._akunAdmin===true||typeof wordTerkunci!=='function'||!wordTerkunci())return;
    var ke=(GKLAIM&&GKLAIM.urutGratis)||2,murah=hargaTermurahPerModul(),t='MODUL GRATIS KE-'+ke+' · yulianto.com';
    var isi=[].filter.call(lem.children,function(k){return k.classList.contains('kertas')&&!/\b(sampul|pmSlide|promoT|pmBanding)\b/.test(k.className);});
    isi.forEach(function(k){
      var w=document.createElement('div');w.className='wmL';w.setAttribute('aria-hidden','true');
      w.innerHTML=new Array(6).join('<span>'+t+'</span>');k.appendChild(w);
      var p=document.createElement('button');p.type='button';p.className='pitaWm';
      p.innerHTML=' Versi <b>bersih tanpa watermark</b> · mulai '+murah+'/modul di Paket 60 <i>Lihat →</i>';
      p.onclick=function(){try{trk('cta',{k:'pitawm',n:ke});}catch(e){}bukaPaketDariHasil('pitawm',3);};
      k.appendChild(p);k.classList.add('adaPitaWm');
    });
    /* lembar pembanding — sekali, sesudah halaman isi ke-2 */
    var acuan=isi[1]||isi[0];if(!acuan)return;
    var W=acuan.clientWidth,H=acuan.clientHeight;
    /* terlipat (lembar belum tampak): pembanding dipasang saat lembar dibuka */
    var tunda=document.getElementById('pmBandingTunda');if(tunda)tunda.remove();
    if(!W){var tn=document.createElement('i');tn.id='pmBandingTunda';tn.hidden=true;lem.appendChild(tn);return;}
    var b=document.createElement('div');b.className='kertas pmBanding';b.id='pmBanding';
    if(acuan.style.width)b.style.width=acuan.style.width;if(acuan.style.zoom)b.style.zoom=acuan.style.zoom;
    b.style.fontSize=(W*0.021*1.3).toFixed(2)+'px';if(H)b.style.height=H+'px';
    b.innerHTML='<div class="pb-in"><span class="pb-tag">Bukan bagian modul</span>'
      +'<h3>Halaman yang sama, versi Paket </h3><div class="pb-sub">Geser untuk lanjut membaca modul gratismu</div>'
      +'<div class="pb-duo"><div><div class="pb-mini" data-m="g"></div><div class="pb-cap g">Gratis · PDF ber-watermark</div></div>'
      +'<div><div class="pb-mini" data-m="p"></div><div class="pb-cap p">Paket · bersih, Word bisa diedit</div></div></div>'
      +'<div class="pb-cek"> <b>Bersih tanpa watermark</b> · Word bisa diedit + PDF<br> <b>1–8 pertemuan</b> + kunci jawaban + ice breaking<br> <b>PPT</b> tiap pertemuan<br> <b>Prota &amp; Prosem</b> · <b>CP · ATP · KKTP</b> setahun<br> <b>Jurnal Mengajar</b> + Kaldik &amp; Alokasi Waktu</div>'
      +'<div class="pb-harga">mulai <b>'+murah+'</b>/modul di Paket 60<br><span style="font-size:.85em;color:#64748b">sekali bayar · kuota tidak hangus</span></div>'
      +'<button type="button" class="pb-cta"> Ambil versi bersih &amp; lengkap</button><div class="pb-kecil">Modul gratismu tetap milikmu</div></div>';
    b.querySelector('.pb-cta').onclick=function(){try{trk('cta',{k:'bandingpaket',n:ke});}catch(e){}bukaPaketDariHasil('banding',3);};
    /* pita jabaran rumus (.pitakur) diletakkan di koordinat lembarnya saat render —
       lembar sesudah sisipan bergeser, jadi pitanya ikut digeser */
    var lamaPos=[].filter.call(lem.children,function(k){return k.classList.contains('kertas');}).map(function(k){return {k:k,l:k.offsetLeft,t:k.offsetTop};});
    acuan.parentNode.insertBefore(b,acuan.nextSibling);
    [].forEach.call(lem.querySelectorAll(':scope > .pitakur'),function(pt){
      var z=Number(pt.style.zoom)||1,pl=parseFloat(pt.style.left)*z,pp=parseFloat(pt.style.top)*z,best=null,jarak=1e9;
      lamaPos.forEach(function(o){var d=Math.abs(o.l-pl)+Math.abs(o.t-pp);if(d<jarak){jarak=d;best=o;}});
      if(!best||jarak>40)return;
      var dl=best.k.offsetLeft-best.l,dt=best.k.offsetTop-best.t;
      if(dl||dt){pt.style.left=((pl+dl)/z)+'px';pt.style.top=((pp+dt)/z)+'px';}
    });
    /* dua salinan mini halaman acuan: kiri bertanda air, kanan bersih */
    [].forEach.call(b.querySelectorAll('.pb-mini'),function(m){
      var c=acuan.cloneNode(true);c.removeAttribute('id');[].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id');});
      [].forEach.call(c.querySelectorAll('.pitaWm'+(m.getAttribute('data-m')==='p'?',.wmL':'')),function(x){x.remove();});
      c.classList.remove('adaPitaWm');c.style.zoom='';c.style.margin='0';c.style.width=W+'px';c.style.height=H+'px';c.style.flex='none';
      c.style.position='absolute';c.style.left='0';c.style.top='0';c.style.transformOrigin='top left';c.style.boxShadow='none';c.style.pointerEvents='none';
      m.appendChild(c);
      if(m.getAttribute('data-m')==='g'){var wb=document.createElement('div');wb.className='pb-wmB';wb.innerHTML=new Array(7).join('<span>GRATIS KE-'+ke+' · yulianto.com</span>');m.appendChild(wb);}
      var sk=m.clientWidth/Math.max(1,W);c.style.transform='scale('+sk+')';m.style.height=Math.round(H*sk)+'px';
    });
    try{trk('lihat',{t:'tawaranwm',n:ke});}catch(e){}
  }catch(e){}
}
function pasangPenawaranGeser(){
  var lem=$('lembar'),ub=$('unduhBox');
  var lama=$('pmUnduh');if(lama&&lama.parentNode)lama.parentNode.removeChild(lama);
  if(window._punyaPaket||window._akunAdmin===true||!lem)return;
  var d=(window.GKLAIM&&GKLAIM.dok)||{},p=window._pRender||(window.GKLAIM&&GKLAIM.p)||{};
  var nP=(d.kegiatan||[]).length||3,murah=hargaTermurahPerModul();
  var sl=document.createElement('div');sl.className='kertas pmSlide';
  sl.innerHTML=isiPenawaranGeser(d,p,nP,murah);
  lem.appendChild(sl);
  var tb=$('tocBar');
  if(tb&&!tb.querySelector('.tocPremium')){var cp=document.createElement('button');cp.className='tocPremium';cp.type='button';cp.textContent=' Premium';cp.onclick=function(){keLembarPenawaran('chip');};
    var uw=tb.querySelector('.kunci');tb.insertBefore(cp,uw&&uw.textContent.indexOf('Unduh')>=0?uw:null);}
  try{var w=lem.querySelector('.kertas:not(.sampul)')||sl;if(w.style.zoom){sl.style.width=w.style.width;sl.style.zoom=w.style.zoom;}
    var fs=w.clientWidth*0.021*1.3;sl.style.fontSize=fs.toFixed(2)+'px';sl.style.height=Math.round(w.clientWidth*1.4142)+'px';
    // lampiran mini: halaman 507px diperkecil tepat selebar 7,8em
    sl.style.setProperty('--pmSkala',(7.8*fs/507).toFixed(4));}catch(e){}
  /* kipas lampiran mengembang & tombol berkilau saat halaman ini benar-benar
     terlihat — bukan sejak dipasang, ketika guru masih di sampul */
  try{
    var kurangi=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(kurangi||!window.IntersectionObserver)sl.classList.add('pmTampak');
    else{if(window._pmOb)window._pmOb.disconnect();   // slide render sebelumnya sudah dibuang
      var ob=window._pmOb=new IntersectionObserver(function(en){if(en[en.length-1].isIntersecting){sl.classList.add('pmTampak');ob.disconnect();}},{threshold:.6});ob.observe(sl);}
  }catch(e){sl.classList.add('pmTampak');}
  if(ub){
    var pu=document.createElement('div');pu.id='pmUnduh';
    pu.innerHTML=' <b>Butuh versi lengkapnya?</b> Paket Premium: analisis Premium + <b>25 kelengkapan</b>, pilihan 1–8 pertemuan, pilih model PBL/PjBL/Discovery, 6 PG + 5 esai — <em>mulai '+murah+'/modul di Paket 60 Modul</em>.'
      /* isi semua paket berbayar (pemilik, 1 Nov 2026) — sama dengan chip di tawaran */
      +'<span style="display:block;margin-top:8px;font-weight:800;color:#14532d;font-size:.95em">✓ Sudah termasuk di semua paket berbayar:</span>'
      +'<span style="display:flex;flex-wrap:wrap;gap:5px;margin-top:5px">'
      +[' CP · ATP · KKTP',' Kaldik','️ Prota &amp; Prosem',' Jurnal Mengajar','️ PPT PowerPoint',' Modul Kokurikuler'].map(function(t){return '<i style="font-style:normal;font-size:.86em;font-weight:800;color:#0B3D2E;background:#fff;border:1px solid #e3cf8e;border-radius:999px;padding:2px 9px;white-space:nowrap">'+t+'</i>';}).join('')
      +'</span>'
      +'<button type="button" onclick="bukaPaketDariHasil(\'unduh\')"> Lihat Paket Premium</button>';
    var jn=$('jatahNote');if(jn&&jn.parentNode===ub)ub.insertBefore(pu,jn.nextSibling);else ub.appendChild(pu);
  }
}
/* Isi halaman penawaran. Urutannya sengaja: TERTARIK dulu (versi premium dari
   modul guru sendiri), lalu HARGA "mulai Rp2.000/modul" dibuat menonjol, baru
   DAFTAR PAKET dibuka sesudah guru mengetuk — daftar paket tidak dipasang di
   halaman ini. Kata-katanya dijaga tidak ambigu: tiap angka menyebut satuannya
   dan versi gratisnya, "1 modul = 1 materi", garansi menyebut syaratnya.
   SEMUA angka berasal dari modul guru ini atau dari daftar harga:
   · ubin: angka besar = hak paket (sama dengan tabel perbandingan di layar
     tawaran), "versi gratis: N" dihitung dari dok yang baru ia geser;
   · kipas lampiran: Peta Konsep / LKPD / Remedial yang SUNGGUHAN, dirakit
     dari modul ini lewat DocxGen.lengkapPlus — tanpa satu token AI pun;
   · rencana setahun: jumlah materi mapel & kelas ini (_nMateri);
   · harga: hargaTermurahPerModul() & HARGA_CORET, bonus sama dengan kartu paket. */
function isiPenawaranGeser(d,p,nP,murah){
  var S=d.soal||{},nSoal=((S.pg||[]).length+(S.esai||[]).length)||8;
  var nSub=(((d.bahanAjar||{}).uraian)||[]).filter(function(x){return x&&x.sub;}).length||4;
  var gi=infoGambar(d);
  // [angka premium, awalan, satuan, angka versi gratis, pembanding]
  var naik=[['8','hingga','pertemuan',nP,8],['11','','soal + kunci jawaban',nSoal,11],['5–8','','sub-bab bahan ajar',nSub,8]];
  if(gi)naik.push([String(gi.semua),'','gambar di LKPD &amp; soal',gi.gratis,gi.semua]);
  var ubin=naik.filter(function(x){return x[4]>x[3];}).slice(0,4).map(function(x){
    return '<div class="pmS-ubin"><span class="pmS-angka">'+(x[1]?'<small>'+x[1]+'</small>':'')+'<b>'+x[0]+'</b></span>'
      +'<span class="pmS-ket">'+x[2]+'</span><span class="pmS-gratis">versi gratis: '+x[3]+'</span></div>';}).join('');
  var chips='<span class="pmS-chipjudul">Khusus premium:</span>'
    +['Ice breaking','LKPD tiap pertemuan','PPT bahan tayang tiap pertemuan','Prompt LKPD berwarna','Peta konsep','Remedial, pengayaan &amp; refleksi','Kaldik + Prota &amp; Promes ber-kop','CP · ATP · KKTP setahun','Jurnal Mengajar semester']
    .map(function(t){return '<span class="pmS-chip">✓ '+t+'</span>';}).join('')
    +'<span class="pmS-chip emas">Analisis Premium + <b>25 kelengkapan</b></span>';
  var nM=window._nMateri||0,rencana='';
  if(nM>=2){
    var seg='';if(nM<=20){for(var i=0;i<nM;i++)seg+='<i'+(i?'':' class="on"')+'></i>';}
    else seg='<i class="on" style="flex:0 0 '+Math.max(4,Math.round(100/nM))+'%"></i><i></i>';
    rencana='<div class="pmS-rjudul"><span> '+esc(p.mapel||'')+(p.kelas?' kelas '+esc(p.kelas):'')+' · '+nM+' materi/tahun</span><b>✓ 1 sudah jadi</b></div><div class="pmS-prog">'+seg+'</div>';
  }
  var normal=(HARGA_CORET&&HARGA_CORET[6])?rpH(Math.round(HARGA_CORET[6]/60)):'';
  var harga='<button type="button" class="pmS-harga" onclick="bukaPaketDariHasil(\'lembarharga\')">'
    +'<span class="pmS-tag">'+(normal?'<b>HARGA LAUNCHING</b><s>normal '+normal+'</s>':'')+'<i>di Paket 60 Modul</i></span>'
    +'<span class="pmS-mulai">mulai</span><span class="pmS-rp"><b>'+murah+'</b><small>/modul</small></span>'
    +'<span class="pmS-arti">1 modul = 1 materi lengkap, Word &amp; PDF</span></button>';
  var kipas=kipasLampiran(d,p),asli=kipas.indexOf('pmS-lb l')>=0&&kipas.indexOf(' kosong')<0;
  return '<div class="pmS-isi">'
    +'<div class="pmS-kepala"><div class="pmS-teks"><span class="pmS-top"> VERSI PREMIUM</span>'
      +'<p class="pmS-tanya">Suka dengan modul Anda?</p>'
      +'<h3 class="pmS-h">Ini baru versi <em>gratisnya</em>.</h3>'
      +'<p class="pmS-sub">'+(asli?'Versi premiumnya jauh lebih lengkap. Ini contoh lampirannya, dibuat dari modul Anda '
        :'Versi premiumnya jauh lebih lengkap: LKPD tiap pertemuan, peta konsep, remedial, dan lainnya.')+'</p></div>'
      +'<div class="pmS-kipas" aria-hidden="true">'+kipas+'</div></div>'
    +'<div class="pmS-badan">'
      +'<p class="pmS-label">ISI SETIAP MODUL PREMIUM</p>'
      +'<div class="pmS-ubin-wrap">'+ubin+'</div>'
      +'<div class="pmS-chips">'+chips+'</div>'
      +'<div class="pmS-bawah">'+rencana+harga
        +'<button type="button" class="pmS-go" onclick="bukaPaketDariHasil(\'lembar\')"> Lihat Paket Premium →</button>'
        +'<p class="pmS-kecil"> Bonus hingga Rp272.000 di Paket 30 Modul &amp; Paket 60 Modul<br>Sekali bayar · kuota tidak hangus · ️ tidak bisa akses? uang kembali</p></div>'
    +'</div></div>';
}
/* lembar Lengkap+ SUNGGUHAN dari modul ini (tanpa kop — cukup wujudnya),
   dipakai halaman penawaran (kipas) dan tawaran pasca-unduh (contoh lampiran).
   Hasil: [{h, nama}] maksimal tiga, LKPD dulu. Gagal dirakit → kosong. */
function halamanLampiranPlus(d,p){
  var hl=[];
  try{
    var keg=Array.isArray(d.kegiatan)?d.kegiatan:[];
    if(window.DocxGen&&typeof DocxGen.lengkapPlus==='function'&&(keg.length||(((d.bahanAjar||{}).uraian)||[]).length)){
      var lp=DocxGen.lengkapPlus({materi:d.materi,tujuan:d.tujuan,pemahaman:d.pemahaman,kegiatan:keg,bahanAjar:d.bahanAjar});
      var semua=halamanPenuh({lengkapPlus:lp.lengkapPlus},'',/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang||''),true)
        .map(function(it){return typeof it==='string'?it:it.h;});
      [[/LKPD LENGKAP/,'LKPD tiap pertemuan'],[/PETA KONSEP/,'Peta konsep'],[/REMEDIAL/,'Remedial &amp; pengayaan'],[/REFLEKSI GURU/,'Refleksi guru &amp; siswa']].forEach(function(x){
        var h=semua.filter(function(t){return x[0].test(t);})[0];if(h&&hl.length<3)hl.push({h:h,nama:x[1]});});
    }
  }catch(e){hl=[];}
  return hl;
}
/* kipas tiga lampiran di halaman penawaran. Gagal dirakit → lembar kosong
   bergaris, supaya tata letak tetap utuh. */
function kipasLampiran(d,p){
  var hl=halamanLampiranPlus(d,p).map(function(x){return x.h;});
  // urutan kipas: kiri, TENGAH (paling depan), kanan — LKPD di tengah
  var urut=hl.length===3?[hl[1],hl[0],hl[2]]:hl;
  if(!urut.length)return [0,1,2].map(function(i){return '<div class="pmS-lb l'+i+' kosong"><span class="pmS-gembok"></span></div>';}).join('');
  return urut.map(function(h,i){return '<div class="pmS-lb l'+(urut.length===1?1:i)+'"><div class="in"><div class="dok">'+h+'</div></div><span class="pmS-gembok"></span></div>';}).join('');
}
function keLembarPenawaran(dari){
  var sl=document.querySelector('#lembar > .pmSlide');if(!sl)return;
  trk('cta',{k:'kepenawaran',d:dari});
  var gi=$('gsIngat');if(gi)gi.classList.remove('on');window._ingatDitutup=true;
  geserKe(sl,true);
}
function bukaPaketDariHasil(dari,n){
  n=Number(n)||3;
  trk('cta',{k:'hasilpremium',d:dari,paket:n});
  lihatPaketDariFreeOffer(n);
}
function tocLompat(i){
  var e=(window._tocEls||[])[i];if(!e)return;
  trk('toc',{i:i});
  if(document.body.classList.contains('lembar-geser')){geserKe(e,true);return;}
  var y=e.getBoundingClientRect().top+window.scrollY-56; // sisakan ruang bar lengket
  try{window.scrollTo({top:y,behavior:'smooth'});}catch(e2){window.scrollTo(0,y);}
}
function aturHalInd(){
  var el=$('halInd');if(!el)return;
  var ks=window._halSheets||[];if(!ks.length)return;
  var garis=window.scrollY+innerHeight*0.45,cur=0;
  for(var i=0;i<ks.length;i++){
    if(ks[i].getBoundingClientRect().top+window.scrollY<=garis)cur=i;else break;
  }
  window._halCur=cur;
  el.textContent='Hal. '+(cur+1)+'/'+ks.length+(cur<ks.length-1?' ⌄':'');
}
function halIndLompat(){
  var ks=window._halSheets||[];if(!ks.length)return;
  var next=Math.min((window._halCur||0)+1,ks.length-1);
  trk('halind',{n:next+1});
  var y=ks[next].getBoundingClientRect().top+window.scrollY-56;
  try{window.scrollTo({top:y,behavior:'smooth'});}catch(e){window.scrollTo(0,y);}
}
var _hiT=null;
window.addEventListener('scroll',function(){
  if(_hiT)return;
  _hiT=requestAnimationFrame(function(){_hiT=null;if(document.body.classList.contains('mode-hasil'))aturHalInd();});
},{passive:true});
/* Lembar unduh melayang: muncul di tempat guru berdiri. Isinya gerbang yang
   sama persis — Google, email satu langkah, kode cadangan — sehingga tidak ada
   jalur identitas baru yang perlu diuji ulang. */
/* PEMBELI & ADMIN YANG SUDAH MASUK TIDAK MELIHAT LEMBAR EMAIL. Lembar klaim
   (email + WA) adalah alat tier gratis untuk pengunjung yang belum masuk.
   Pembeli yang menekan tombol kunci/unduh langsung dibukakan modulnya —
   klaim dijalankan seperti bukaOtomatisMember(), tanpa diminta mengetik apa
   pun. Lembar tetap boleh terbuka untuk MENAMPILKAN galat ('otogagal'). */
function pembeliMasuk(){
  if(!(window._punyaPaket===true||window._akunAdmin===true))return false;
  if(window._pratinjauTawaranAdmin&&window._akunAdmin===true)return false;
  return !!(GAKUN&&GAKUN.email&&GAKUN.tok);
}
function bukaLangsungPembeli(dari){
  if(window._bukaOtoJalan||window._penuhMode)return;
  if(!window._lastR)return;
  /* Modul di layar masih versi gratis lama: pembeli memilih jumlah pertemuan
     dulu (bannerLengkap), bukan diam-diam dipotong kuota untuk 2 pertemuan. */
  if(window._punyaPaket===true&&window._akunAdmin!==true&&modulVersiGratis()){
    try{bannerLengkap();var bl=$('bannerLengkap');if(bl)bl.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){}
    return;
  }
  try{trk('cta',{k:'bukalangsung',d:dari||''});}catch(e){}
  window._klaimTerkirim=false;try{tandaiBukaOto(true);}catch(e1){}
  gJalankanKlaim();
  if(!window._klaimTerkirim){try{tandaiBukaOto(false);}catch(e1){}}
}
function bukaSheet(dari){
  var sh=$('sheet'),ti=$('tirai');if(!sh||!ti)return;
  if(sh.classList.contains('on'))return;
  if(window._bukaOtoJalan)return;   // pembeli sedang dibukakan otomatis — lihat tandaiBukaOto()
  if(dari!=='otogagal'&&pembeliMasuk()){bukaLangsungPembeli(dari);return;}
  window._sheetY=window.scrollY;
  entriHasil(true);
  try{gSegarkanGerbang();}catch(e){}
  trk('kekunci',{d:dari||''});
  ti.classList.add('on');
  document.body.classList.add('sheet-on');
  sh.style.display='block';
  requestAnimationFrame(function(){sh.classList.add('on');});
  setTimeout(function(){try{gInitGoogle();}catch(e){}
    var em=$('gEmailIn');
    // papan ketik jangan langsung menyembul di HP kecil — guru boleh memilih Google dulu
    if(em&&innerHeight>640){try{em.focus({preventScroll:true});}catch(e){}}
  },220);
}
function tutupSheet(){
  var sh=$('sheet'),ti=$('tirai');if(!sh)return;
  sh.classList.remove('on');
  ti.classList.remove('on');
  document.body.classList.remove('sheet-on');
  setTimeout(function(){if(!sh.classList.contains('on'))sh.style.display='none';},300);
}
document.addEventListener('keydown',function(e){if(e.key==='Escape')tutupSheet();});
function keGerbang(){bukaSheet('tombol');}
/* ---- paket kuota modul: checkout otomatis + laporan ke iklan ---- */
/* ---- SATU sumber angka harga: kartu paket, baris ajakan, dan nilai yang
   dilaporkan ke iklan semuanya membaca dari sini. Ubah di sini saja. ---- */
var HARGA_PAKET={1:35000,3:75000,6:120000};
var HARGA_SOAL=14000;   // add-on Soal PTS/PAS untuk Paket 10 — samakan dengan HARGA_SOAL_SEMESTER di api/checkout.js
/* harga NORMAL (dicoret di kartu) — label "harga launching". Kosongkan
   ({}) bila kelak harga kembali normal, coretan otomatis hilang. */
var HARGA_CORET={1:45000,3:99000,6:150000};
/* urutan kartu daftar harga menurut varian uji A/B + tangga harga di atasnya */
try{aturUrutanKartu();}catch(e){}
/* Testimoni ASLI dari kotak saran (admin →  Saran) — dikutip ringkas, tanpa
   email/HP; typo ringan diperhalus. Tampil di kartu bukti kepercayaan tawaran
   pasca-unduh. Kosongkan ({teks:'',nama:''}) bila kelak tak dipakai. */
var TESTI_PUAS=[
  {teks:'Dulu lama menyusun modul — dengan sistem ini tinggal klik, jadi.', nama:'Drs. Joko Indarto · guru SMP'},
  {teks:'Ini sangat membantu untuk mempermudah penyusunan perangkat — lebih hebatnya lagi, langsung jadi tanpa perlu banyak penyesuaian.', nama:'Ach. Syakur, S.Pd'},
  {teks:'Sangat baik, memudahkan guru menyusun dan melaksanakan pembelajaran.', nama:'Oslan Gino Abdul, S.Pd · guru SD'},
  {teks:'Lebih fleksibel, mempersingkat waktu, dan jelas.', nama:'Eni Muslimah'}
];
/* Tagihan BELUM LUNAS (dibagi dengan member area, kunci localStorage sama):
   ditandai saat klik Bayar; dipakai memunculkan banner "Lanjut Bayar" di LP.
   Penghapusannya diurus member area/terima-kasih saat akses terkonfirmasi. */
function setTagihan(n,amt,x){x=x||{};try{localStorage.setItem('yuliantoTagihan',JSON.stringify({pk:n,amt:amt,ts:Date.now(),em:x.em||'',wa:x.wa||'',nm:x.nm||'',sx:x.sx?1:0}));}catch(e){}}
function bacaTagihan(){try{var t=JSON.parse(localStorage.getItem('yuliantoTagihan')||'null');if(!t||!t.pk)return null;if(Date.now()-(t.ts||0)>3*864e5)return null;return t;}catch(e){return null;}}
function hapusTagihan(){
  try{localStorage.removeItem('yuliantoTagihan');}catch(e){}
  /* Banner dibuat sebelum pemeriksaan akun selesai. Hapus elemen yang sudah
     terlanjur tampil juga, bukan hanya datanya, ketika server memastikan lunas. */
  var bar=document.getElementById('tagihanBelumLunas');
  if(bar)bar.remove();
}
/* ===== KOTAK MASUKAN (saran mutu modul) — muncul SETELAH modul tampil, DI BAWAH
   unduh (tak menutupi). Terlipat dulu; ketuk → mekar jadi form. Email WAJIB
   (untuk mengabari saat sudah diperbaiki), WA opsional. Konteks modul ikut. */
var CHIP_SARAN=['Materi kurang lengkap','Bahasa terlalu sulit','Kegiatan kurang pas','Format/tata letak','Sudah bagus ','Lainnya'];
var _saranChip='';
function saranLipat(){
  var sb=$('saranBox'); if(!sb||window._saranKirim) return;
  sb.innerHTML='<div style="display:flex;align-items:center;gap:10px;background:#fff;border:1.5px dashed #cbb35f;border-radius:12px;padding:11px 12px;margin-top:12px">'
    +'<span style="font-size:19px"></span>'
    +'<span style="flex:1;min-width:0;font-size:12px;color:#5a6a60;line-height:1.4"><b style="color:#0B3D2E">Ada yang kurang dari modul ini?</b> Beri masukan — kami perbaiki.</span>'
    +'<button type="button" onclick="bukaSaran()" style="flex:0 0 auto;background:#0d3b2e;color:#ffd976;border:none;font-family:inherit;font-weight:800;font-size:12px;padding:8px 12px;border-radius:999px;cursor:pointer;white-space:nowrap">Beri Masukan</button>'
    +'</div>';
}
function bukaSaran(){
  try{trk('cta',{k:'saranbuka'});}catch(e){}
  var sb=$('saranBox'); if(!sb) return;
  _saranChip='';
  var em=esc((GAKUN&&GAKUN.email)||''), wa=esc((GAKUN&&GAKUN.wa)||'');
  var mapelKu=esc((GKLAIM&&GKLAIM.p&&GKLAIM.p.mapel)||'mapel ini');
  var chips=CHIP_SARAN.map(function(c){var ok=/bagus/.test(c);return '<button type="button" data-c="'+esc(c)+'" onclick="pilihChipSaran(this)" style="font-size:11.5px;font-weight:700;color:'+(ok?'#158041':'#31473a')+';background:#fff;border:1.5px solid '+(ok?'#9ed3b0':'#cfdcc9')+';border-radius:999px;padding:7px 12px;font-family:inherit;cursor:pointer">'+esc(c)+'</button>';}).join('');
  sb.innerHTML='<div style="background:#fff;border:1.5px solid #e3d9b6;border-radius:14px;padding:14px 13px;margin-top:12px">'
    +'<b style="font-size:14.5px;color:#0B3D2E">️ Apa yang bisa kami perbaiki?</b>'
    +'<div style="font-size:11px;color:#7a8a80;margin:3px 0 10px;line-height:1.45">Masukanmu langsung kami pakai membuat modul lebih sesuai.</div>'
    +'<div id="saranChips" style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px">'+chips+'</div>'
    +'<textarea id="saranPesan" placeholder="Ceritakan lebih detail (opsional)…" style="width:100%;box-sizing:border-box;border:1.5px solid #d5ccb0;border-radius:11px;padding:10px 12px;font-family:inherit;font-size:13px;resize:none;height:60px"></textarea>'
    +'<input id="saranEmail" type="email" value="'+em+'" placeholder="Email Anda (wajib)" style="width:100%;box-sizing:border-box;border:1.5px solid #d5ccb0;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:13px;margin-top:9px">'
    +'<div style="font-size:10.5px;color:#7a8a80;margin-top:4px;line-height:1.45"> Wajib — <b style="color:#4a5a50">biar kami kabari kalau masukanmu sudah kami perbaiki.</b></div>'
    +'<div style="background:#eaf6ee;border:1.5px solid #b3ddc3;border-radius:10px;padding:9px 10px;font-size:10.5px;color:#1f5a3a;line-height:1.5;margin-top:8px"> Dengan mengirim, kamu <b style="color:#0B3D2E">otomatis punya Member Area</b> di yulianto.com — masuk cukup pakai email ini. <b style="color:#0B3D2E">Balasan kami</b> muncul di <b style="color:#0B3D2E"> Kotak Pesan Member Area</b>-mu.</div>'
    +'<input id="saranWa" inputmode="tel" value="'+wa+'" placeholder="No. WhatsApp (opsional)" style="width:100%;box-sizing:border-box;border:1.5px solid #d5ccb0;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:13px;margin-top:9px">'
    +'<div id="saranErr" style="display:none;font-size:12px;color:#b3261e;margin-top:8px"></div>'
    +'<button type="button" onclick="kirimSaran(this)" style="display:block;width:100%;text-align:center;background:linear-gradient(180deg,#FFCB55,#F0A62F);color:#3a2b05;font-weight:800;font-size:14.5px;padding:13px;border-radius:999px;border:none;font-family:inherit;cursor:pointer;margin-top:12px">Kirim Masukan →</button>'
    +'<div style="text-align:center;font-size:10px;color:#9aa8a0;margin-top:8px">Konteks modul ('+mapelKu+') otomatis ikut · tak ada spam</div>'
    +'</div>';
}
/* ===== PENILAIAN SATU KETUK (khusus pembeli) —  /  tepat di bawah tombol
   unduh. Kotak saran di atas butuh beberapa langkah dan letaknya di bawah
   blok harga, jadi pembeli yang langsung mengunduh jarang mengisinya — yang
   masuk kebanyakan keluhan saja. Satu ketuk jauh lebih sering diisi.
   Penilaian membawa penanda _hemat modulnya, lalu dibandingkan di kartu
   "Mutu modul hemat" /admin (lib/mutu-hemat.js).  membuka kotak saran
   lengkap supaya guru dapat menyebut apa yang kurang. Satu penilaian per
   materi per perangkat (localStorage), tanpa email tambahan. */
function kunciNilai(){
  var d=(GKLAIM&&GKLAIM.dok)||{},p=(GKLAIM&&GKLAIM.p)||{};
  return 'nilai:'+[p.jenjang,p.mapel,p.kelas,d.materi||p.materi].map(function(x){return low(x||'');}).join('|');
}
function pasangNilai(penuh){
  var nb=$('nilaiBox'); if(!nb) return;
  var boleh=penuh&&(window._punyaPaket||window._akunAdmin===true)&&GKLAIM&&GKLAIM.dok;
  if(!boleh){nb.style.display='none';nb.innerHTML='';return;}
  var sudah=''; try{sudah=localStorage.getItem(kunciNilai())||'';}catch(e){}
  nb.style.display='block';
  nb.innerHTML=sudah
    ?'<div style="text-align:center;font-size:12px;color:#2b5540;margin:2px 0 10px"> Terima kasih atas penilaianmu.</div>'
    :'<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:2px 0 10px">'
      +'<span style="font-size:12.5px;font-weight:700;color:#0B3D2E">Bagaimana modul ini?</span>'
      +'<button type="button" onclick="kirimNilai(\'bagus\')" style="font-family:inherit;font-weight:800;font-size:12.5px;color:#158041;background:#fff;border:1.5px solid #9ec7ad;border-radius:999px;padding:7px 13px;cursor:pointer"> Bagus</button>'
      +'<button type="button" onclick="kirimNilai(\'kurang\')" style="font-family:inherit;font-weight:800;font-size:12.5px;color:#8a4b12;background:#fff;border:1.5px solid #e3c79a;border-radius:999px;padding:7px 13px;cursor:pointer"> Kurang</button>'
      +'</div>';
}
function kirimNilai(v){
  var d=(GKLAIM&&GKLAIM.dok)||{},p=(GKLAIM&&GKLAIM.p)||{};
  try{localStorage.setItem(kunciNilai(),v);}catch(e){}
  var nb=$('nilaiBox');
  if(nb)nb.innerHTML='<div style="text-align:center;font-size:12px;color:#2b5540;margin:2px 0 10px">'
    +(v==='bagus'?' Terima kasih! Senang modulnya membantu.':' Terima kasih — ceritakan yang kurang di kotak bawah, kami perbaiki.')+'</div>';
  try{trk('cta',{k:'nilai'+v});}catch(e){}
  gPost({op:'nilai',v:v,email:(window.GAKUN||{}).email||'',tok:(window.GAKUN||{}).tok||'',atok:TOKA,kunci:KUNCI,vid:VID,
    j:p.jenjang||'',mp:p.mapel||'',k:p.kelas||'',m:d.materi||p.materi||'',hemat:d._hemat||'',
    pert:Array.isArray(d.kegiatan)?d.kegiatan.length:0}).catch(function(){});
  if(v==='kurang'){
    try{var sb=$('saranBox');if(sb&&!window._saranKirim){sb.style.display='block';bukaSaran();sb.scrollIntoView({behavior:'smooth',block:'center'});}}catch(e){}
  }
}
function pilihChipSaran(btn){
  _saranChip=btn.getAttribute('data-c')||'';
  [].forEach.call(document.querySelectorAll('#saranChips button'),function(b){
    var on=b===btn, ok=/bagus/.test(b.textContent);
    b.style.background=on?'#0d3b2e':'#fff';
    b.style.color=on?'#fff':(ok?'#158041':'#31473a');
    b.style.borderColor=on?'#0d3b2e':(ok?'#9ed3b0':'#cfdcc9');
  });
}
function kirimSaran(btn){
  var pesan=(($('saranPesan')||{}).value||'').trim();
  var email=(($('saranEmail')||{}).value||'').trim().toLowerCase();
  var wa=(($('saranWa')||{}).value||'').trim();
  var err=$('saranErr');
  function ge(t){if(err){err.style.display='block';err.textContent=t;}}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ ge('Isi email yang benar dulu ya — biar kami bisa kabari kalau sudah diperbaiki.'); return; }
  if(!_saranChip && !pesan){ ge('Pilih salah satu atau tulis masukanmu dulu.'); return; }
  if(err)err.style.display='none';
  btn.disabled=true; btn.textContent='Mengirim…';
  var p=(GKLAIM&&GKLAIM.p)||{}, dok=(GKLAIM&&GKLAIM.dok)||{};
  try{trk('cta',{k:'sarankirim'});}catch(e){}
  fetch('/api/coba',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    op:'saran', email:email, wa:wa, chip:_saranChip, pesan:pesan, vid:(window.VID||''),
    j:p.jenjang||'', mp:p.mapel||'', k:p.kelas||'', m:p.materi||dok.materi||'',
    nm:(GKLAIM&&GKLAIM.nama)||(($('fNama')||{}).value||''), sek:(($('fSekolah')||{}).value||'')
  })}).then(function(r){return r.json();}).then(function(j){
    window._saranKirim=true;
    if(window.GAKUN){GAKUN.email=email;if(wa)GAKUN.wa=wa;try{simpanAkun();}catch(e){}}
    var sb=$('saranBox'); if(sb)sb.innerHTML='<div style="background:#eef7f0;border:1.5px solid #9ec7ad;border-radius:13px;padding:14px 13px;margin-top:12px;text-align:center;color:#2b5540"><b style="font-size:14px;color:#158041"> Makasih! Masukanmu sudah kami terima.</b><div style="font-size:11.5px;color:#4a5a50;margin-top:5px;line-height:1.5">Kami baca &amp; pakai memperbaiki modul. <b>Balasan kami</b> muncul di <b> Kotak Pesan Member Area</b>-mu — masuk di <a href="/app" style="color:#158041;font-weight:800">yulianto.com/app</a> pakai <b>'+esc(email)+'</b>.</div></div>';
  }).catch(function(){ btn.disabled=false; btn.textContent='Kirim Masukan →'; ge('Koneksi terputus — coba lagi ya.'); });
}
function rbH(n){return 'Rp'+Math.round(n/1000)+'rb';}
function rpH(n){return 'Rp'+Number(n).toLocaleString('id-ID');}
function satuanPaket(n){return HARGA_PAKET[n]/(n*10);}
/* Satu aturan pembulatan untuk harga per materi di seluruh funnel. Layar
   melayang, daftar paket sesudahnya, dan Member Area sama-sama memakai ribuan
   agar guru tidak melihat Rp4.400 berubah menjadi Rp5.000 di layar berikut. */
function hargaPerMateri(harga,jumlahMateri,jatah){
  var pembagi=Number(jumlahMateri||0)*Number(jatah||1);
  if(pembagi<2)return {nilai:0,teks:'',perkiraan:false};
  var mentah=Number(harga)/pembagi, nilai=Math.ceil(mentah/1000)*1000;
  return {nilai:nilai,teks:rpH(nilai),perkiraan:nilai!==mentah};
}
/* paket dengan harga satuan termurah — dipakai sebagai ajakan naik paket */
function paketTermurah(){
  var b=null;
  Object.keys(HARGA_PAKET).forEach(function(k){
    var n=parseInt(k,10),s=satuanPaket(n);
    if(!b||s<b.satuan)b={n:n,satuan:s};
  });
  return b||{n:1,satuan:HARGA_PAKET[1]};
}
/* tulis ulang angka di kartu dari daftar harga (HTML-nya hanya cadangan) */
function isiHargaKartu(){
  /* Total transaksi selalu menjadi angka terbesar. Harga per materi disebut
     lebih dulu di baris penguat karena itulah satuan yang dipakai pada layar
     tawaran sebelumnya. Dengan begitu guru tidak perlu menghitung ulang ketika
     berpindah dari "Rp…/materi" ke daftar paket. */
  [6,3,1].forEach(function(n){
    var k=$('hg'+n); if(!k||!HARGA_PAKET[n])return;
    var s=k.querySelector('.sat'), t=k.querySelector('.tot'), st=k.querySelector('.st'), th=k.querySelector('.th');
    if(s)s.textContent=rpH(HARGA_PAKET[n]);
    if(st)st.textContent='total · sekali bayar';
    /* Pil di bawah harga dulu berbunyi "60 MODUL" — mengulang judul kartu dan
       baris "60 kali membuat modul". Kini ia menjawab pertanyaan yang paling
       sering masuk: Prota & Promes (Program Tahunan & Semester ber-kop) sudah
       termasuk di SEMUA paket (generator Prota terbuka untuk hak.modul, paket
       berapa pun). Menggantikan pil lama, jadi kartu tidak bertambah tinggi. */
    if(th)th.textContent='+ Kaldik, Prota & Promes';
    var penguat=rpH(satuanPaket(n))+'/modul';
    var normal=HARGA_CORET[n]?' · normal <s>'+rpH(HARGA_CORET[n])+'</s>':'';
    if(t)t.innerHTML='<em>'+penguat+'</em>'+normal+'<span class="pilih-cta">Pilih '+(n*10)+' Modul — '+rpH(HARGA_PAKET[n])+'</span>';
    // kartu termurah per modul menyebut angkanya di labelnya — sama dengan ajakan "mulai …/modul"
    var bb=k.querySelector('.bb:not(.rek)');if(bb&&n===6)bb.textContent='PALING HEMAT · '+penguat;
  });
}
/* Keterangan kartu ditulis dengan mapel & kelas guru itu sendiri ("Fikih di 3
   kelas yang berbeda"), bukan istilah abstrak "1 mapel · 3 kelas" — supaya dia
   tak perlu memetakan dirinya ke paket. Kata "yang berbeda" penting: tanpa itu
   "Fikih di 3 kelas" bisa dikira 3 modul untuk kelas yang sama.
   Jumlah materi hanya dipasang di kartu Paket 1, karena hanya untuk mapel-kelas
   itulah daftarnya sudah tampil di layar; menaksir 3× atau 6× lipat untuk kartu
   lain bisa meleset jauh (satu mapel-kelas berisi 4–8 materi). */
function rincianKartu(p){
  [1,3,6].forEach(function(n){var el=$('d'+n);if(el)el.innerHTML='<b>'+(n*10)+' kali membuat modul</b><br>bebas mapel, kelas, dan semester';});
}
var _paketPilih=3;   // bawaan: paket tengah — bukan yang termahal
/* Setelah guru memilih jalan cepat, bilah bawah tidak boleh masih menawarkan
   unduhan yang sudah selesai. Jadikan ia tombol checkout persisten dan selalu
   sinkron dengan paket yang sedang disorot. */
var _paketDipilih=false,_siapBayarPk=0;   // guru sudah mengetuk kartu paket sendiri?
/* tombol bayar di bawah daftar harga: belum memilih → lembar pilih cepat */
function bayarTerpilih(dari){
  if(!_paketDipilih){trk('cta',{k:'bayarbelumpilih',d:dari||'btnbeli'});lembarPilihCepat(dari||'btnbeli','modul');return;}
  if(Date.now()<_siapBayarPk)return;
  bayarPaket(_paketPilih);
}
/* TEKAN BAYAR SEBELUM MEMILIH (pemilik, 22 Okt 2026): dulu hanya digulir ke
   kartu paket — guru yang sudah siap bayar malah berhenti di situ (jejak:
   menekan bayar dua kali lalu pergi). Kini langsung muncul lembar kecil
   "Mau bayar paket yang mana?": guru tetap MEMILIH sendiri, tetapi satu
   ketukan sudah membawanya ke kasir. jalur 'tt' = tawaran sesudah unduh,
   'modul' = daftar harga /modul & bilah bawah. */
function lembarPilihCepat(dari,jalur){
  var lama=$('pilihCepat');if(lama)lama.remove();
  if(!$('pilihCepatGaya')){var st=document.createElement('style');st.id='pilihCepatGaya';st.textContent=
    '#pilihCepat{position:fixed;inset:0;z-index:10060;background:rgba(2,30,24,.6);display:flex;align-items:flex-end;justify-content:center;animation:pcMuncul .18s ease-out}'
    +'@keyframes pcMuncul{from{opacity:0}to{opacity:1}}'
    +'#pilihCepat .pc-k{width:100%;max-width:460px;background:#fff;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font-family:inherit;color:#14352a;box-shadow:0 -10px 30px rgba(0,0,0,.25)}'
    +'#pilihCepat .pc-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:2px}'
    +'#pilihCepat .pc-h b{font-size:17px}#pilihCepat .pc-x{border:none;background:#eef3ef;color:#14352a;border-radius:50%;width:32px;height:32px;font-size:16px;cursor:pointer}'
    +'#pilihCepat .pc-s{font-size:12.5px;color:#5a6a60;margin:0 0 10px}'
    +'#pilihCepat .pc-p{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;border:2px solid #e0d3ad;background:#fff;border-radius:14px;padding:11px 13px;margin-top:9px;font-family:inherit;color:#14352a;cursor:pointer}'
    +'#pilihCepat .pc-p.rek{border-color:#FFB020;background:#fffdf5;box-shadow:0 4px 14px rgba(255,176,32,.22)}'
    +'#pilihCepat .pc-p b{font-size:15px;display:block}#pilihCepat .pc-p small{display:block;font-size:11px;color:#6a7a6f;margin-top:2px}'
    +'#pilihCepat .pc-p em{display:inline-block;font-style:normal;font-size:10px;font-weight:800;background:#FFB020;color:#102A22;border-radius:999px;padding:1px 7px;margin-bottom:3px}'
    +'#pilihCepat .pc-r{text-align:right;flex:none}#pilihCepat .pc-r strong{display:block;font-size:17px;color:#0B3D2E}'
    +'#pilihCepat .pc-r span{display:inline-block;margin-top:3px;font-size:11.5px;font-weight:800;background:#0B3D2E;color:#FFD976;border-radius:999px;padding:4px 10px}'
    +'#pilihCepat .pc-c{font-size:11px;color:#587064;text-align:center;margin:11px 0 0}';
    document.head.appendChild(st);}
  var ket={1:'coba dulu',3:'+ bonus soal, adm. kelas & piagam',6:'+ bonus soal, e-Kinerja & rapor · paling hemat'};
  var d=document.createElement('div');d.id='pilihCepat';d.setAttribute('role','dialog');d.setAttribute('aria-label','Pilih paket untuk dibayar');
  d.innerHTML='<div class="pc-k"><div class="pc-h"><b>Mau bayar paket yang mana?</b><button type="button" class="pc-x" aria-label="Tutup" data-tutup="1">✕</button></div>'
    +'<p class="pc-s">Ketuk salah satu — langsung ke pembayaran.</p>'
    +[1,3,6].map(function(n){
      return '<button type="button" class="pc-p'+(n===3?' rek':'')+'" data-paket="'+n+'"><span>'+(n===3?'<em> PALING BANYAK DIPILIH</em>':'')
        +'<b>Paket '+(n*10)+' Modul</b><small>'+rpH(Math.round(satuanPaket(n)))+'/modul · '+ket[n]+'</small></span>'
        +'<span class="pc-r"><strong>'+rpH(HARGA_PAKET[n])+'</strong><span>Bayar →</span></span></button>';
    }).join('')
    +'<p class="pc-c">Sekali bayar · kuota tidak hangus · aktif otomatis ±1 menit</p></div>';
  d.onclick=function(e){
    var t=e.target;
    if(t===d||(t.closest&&t.closest('[data-tutup]'))){trk('cta',{k:'pilihcepattutup',d:dari});d.remove();return;}
    var b=t.closest&&t.closest('.pc-p');if(!b)return;
    var n=Number(b.getAttribute('data-paket'));if(!HARGA_PAKET[n])return;
    trk('cta',{k:'pilihcepat',paket:n,d:dari});
    d.remove();
    if(jalur==='tt'){ttPilih(n,true);window._ttSiapBayar=0;bayarDariTawaran('pilihcepat');}
    else{pilihPaket(n,true);_paketDipilih=true;_siapBayarPk=0;var bb=$('btnBeli');if(bb)bb.classList.remove('belum');aturBarPaket();bayarPaket(n);}
  };
  document.body.appendChild(d);
}
function paketBelumDipilih(){
  _paketDipilih=false;
  [6,3,1].forEach(function(k){var el=$('hg'+k);if(el)el.classList.remove('pilih');});
  var bt=$('btnBeliTeks');if(bt)bt.textContent=' Pilih salah satu paket di atas';
  var bb=$('btnBeli');if(bb)bb.classList.add('belum');
  aturBarPaket();
}
function aturBarPaket(){
  if(!document.body.classList.contains('jalanCepat'))return;
  var b=$('barKunciBtn');if(!b)return;
  barPdf(false);
  if(!_paketDipilih){
    b.innerHTML=' Pilih paket dulu ↑ · mulai '+hargaTermurahPerModul()+'/modul di Paket 60';
    b.onclick=function(){bayarTerpilih('bar');};
    return;
  }
  b.innerHTML='Ambil '+(_paketPilih*10)+' Modul — '+rpH(HARGA_PAKET[_paketPilih])+' →';
  b.onclick=function(){if(Date.now()<_siapBayarPk)return;trk('cta',{k:'barbayar'+_paketPilih});bayarPaket(_paketPilih);};
}
function barPdf(on){var k=$('barKunci');if(k)k.classList.toggle('dua',!!on);}
function pulihkanBarUnduh(){
  var b=$('barKunciBtn');if(!b)return;
  barPdf(true);
  var sudah=window._habisAlasan==='sukses'||window._habisAlasan==='unduh';
  b.textContent=(sudah?' Unduh ulang Word':' Unduh Word sekarang')+judulUnduhPendek();
  /* Bilah ini adalah CTA unduh, bukan pintasan menuju pilihan format. Sekali
     diketuk langsung buat dan simpan Word; guru tetap dapat memilih PDF lewat
     tombol terpisah di kotak unduhan bila memang membutuhkannya. */
  b.onclick=function(){trk('cta',{k:'barunduhword'});unduhWord(b);};
  /* modul gratis ke-2/3: bilah bawah = Simpan PDF (Word terkunci) */
  if(typeof wordTerkunci==='function'&&wordTerkunci()){
    barPdf(false);
    b.textContent=(sudah?' Simpan ulang PDF':' Simpan PDF sekarang')+judulUnduhPendek();
    b.onclick=function(){trk('cta',{k:'barunduhpdf'});unduhPdf();};
  }
  try{aturTombolWordKunci();}catch(e){}
}
/* Tombol Word di kotak unduh & bilah atas mengikuti kunci modul gratis ke-2/3:
   PDF jadi tombol utama, Word bergembok "lewat Paket" (ketuk → lembarWordPaket) */
function aturTombolWordKunci(){
  var kunci=typeof wordTerkunci==='function'&&wordTerkunci(),bw=$('btnWord'),bp=$('btnPdf'),gw=$('gsCepatWord');
  if(bw&&bw._asli==null)bw._asli=bw.innerHTML;
  if(bp&&bp._asli==null)bp._asli=bp.innerHTML;
  if(gw&&gw._asli==null)gw._asli=gw.innerHTML;
  var ke=(GKLAIM&&GKLAIM.urutGratis)||2;
  if(bw)bw.innerHTML=kunci?' Word (.docx) — lewat Paket<small>Word bisa diedit: modul gratis pertama &amp; semua modul Paket</small>':bw._asli;
  if(bp)bp.innerHTML=kunci?' Simpan PDF — GRATIS<small>modul gratis ke-'+ke+' · siap cetak (ber-watermark)</small>':bp._asli;
  if(gw)gw.innerHTML=kunci?' Simpan PDF':gw._asli;
  if(gw)gw.onclick=kunci?function(){trk('cta',{k:'gscepatpdf'});unduhPdf();}:function(){trk('cta',{k:'gscepatword'});unduhWord(gw);};
  if(gw){var gp=gw.parentNode.querySelector('.gsc-p'),gt=gw.parentNode.querySelector('.gsc-t');
    if(gp)gp.style.display=kunci?'none':'';
    if(gt)gt.innerHTML=kunci?'<b> Modulmu siap</b>PDF siap cetak':'<b> Modulmu siap</b>Word &amp; PDF';}
  if(bw&&bp){
    bw.className=kunci?'cta ghost':'cta utama';bp.className=kunci?'cta utama':'cta ghost';
    if(kunci&&bp.nextSibling!==bw)bw.parentNode.insertBefore(bp,bw);
    if(!kunci&&bw.nextSibling!==bp)bw.parentNode.insertBefore(bw,bp);
  }
}
/* keterangan di kotak YANG DIBAYAR — dibuat sejalan dengan kartu di atasnya,
   supaya tidak terbaca sebagai dua janji yang berbeda */
var ISI_PAKET={6:'60 kali membuat modul',3:'30 kali membuat modul',1:'10 kali membuat modul'};
/* diam=true → hanya menyorot kartu default (preselect saat halaman dibuka),
   TIDAK mengirim event. Event 'pilih<n>' hanya untuk ketukan ASLI user, supaya
   pelacak tak kembung oleh preselect yang otomatis. */
function pilihPaket(n,diam){
  if(!HARGA_PAKET[n])return false;
  _paketPilih=n;
  [6,3,1].forEach(function(k){var el=$('hg'+k);if(el)el.classList.toggle('pilih',k===n);});
  var tn=$('totNama'),tr=$('totRp'),ti=$('totIsi');
  if(tn)tn.textContent='Paket '+(n*10)+' Modul';
  if(ti)ti.textContent=ISI_PAKET[n]||'';
  if(tr)tr.textContent=rpH(HARGA_PAKET[n]);
  var bt=$('btnBeliTeks');if(bt)bt.textContent='Bayar Paket '+(n*10)+' Modul — '+rpH(HARGA_PAKET[n])+' →';
  if(!diam){_paketDipilih=true;_siapBayarPk=Date.now()+500;var bb=$('btnBeli');if(bb)bb.classList.remove('belum');}
  else if(!_paketDipilih)[6,3,1].forEach(function(k){var el=$('hg'+k);if(el)el.classList.remove('pilih');});
  aturBarPaket();
  if(!diam)trk('cta',{k:'pilih'+n});
  return false;
}
function bayarPaket(n,pilihan){
  /* Paket 10 belum termasuk Soal PTS/PAS → tawarkan add-on Rp14.000 dalam
     tagihan yang sama (tawar-soal.js), kecuali hak soalnya sudah dimiliki. */
  /* sudah menjawab tawaran soal (tagihan Paket 10 / sesi ini) → langsung ke kasir */
  if(n===1&&!pilihan&&typeof window.soalSudahDipilih==='function'){var sd=window.soalSudahDipilih();if(sd)pilihan=sd;}
  if(n===1&&!pilihan&&window._hakSoal!==true&&typeof window.tawarSoalPTS==='function'){
    /* asal "tawaran tumpuk" (pasca-unduh) disimpan untuk panggilan kedua —
       kalau lembar soal ditutup, penandanya tidak tertinggal ke bayar berikutnya */
    var tumpuk=!!window._bayarDariTumpuk;window._bayarDariTumpuk=false;
    tawarSoalPTS({h1:HARGA_PAKET[1],h3:HARGA_PAKET[3],hs:HARGA_SOAL},function(p){
      window._bayarDariTumpuk=tumpuk;
      /* baru menjawab lembar soal → lembar yakin-bayar dilewati (tidak dua lembar beruntun) */
      if(p.paket){try{pilihPaket(p.paket,true);}catch(e){}bayarPaket(p.paket,{_dariTawar:1});}
      else bayarPaket(1,Object.assign({_dariTawar:1},p));
    });
    return false;
  }
  var soal=n===1&&!!(pilihan&&pilihan.soal);
  var b=window._beli||{};
  var email=(GAKUN.email||'').trim()||String(b.email||'').trim();
  /* Belum punya akun → minta email untuk tagihan di lembar BAYAR sendiri.
     Dulu yang terbuka adalah lembar "Unduh Modul Saya (gratis)": guru yang
     menekan "Ambil 30 Modul — Rp75.000" malah disodori unduhan gratis, lalu
     menutupnya dan mencoba lagi berulang kali tanpa pernah sampai ke kasir. */
  if(!email){ mintaEmailBayar(n,pilihan||{}); return false; }
  /* WA WAJIB sebelum ke Mayar (12/08): cadangan bila email bermasalah + pintu
     bantuan/tindak lanjut. Yang nomornya sudah dikenal TIDAK ditanya. */
  /* Bayar dari tawaran tumpuk: urutan kartunya tetap (10 → 30 → 60), bukan
     urutan uji URUT_AB — ditandai uv 'tumpuk' supaya op=abharga tidak
     menghitungnya ke salah satu varian urutan. */
  var dariTumpuk=!!window._bayarDariTumpuk;window._bayarDariTumpuk=false;
  /* Lembar "yakin bayar" (yakin-bayar.js) dulu — penyaring + penenang; kolom WA
     ikut di lembar itu bila nomornya belum dikenal (menggantikan lembar WA). */
  yakinLalu(n,soal,!!(pilihan&&pilihan._dariTawar),function(wa){
    var u='/api/checkout?produk=modul'+n+(soal?'&soal=1':'')
      +'&name='+encodeURIComponent(b.nama||'')
      +'&email='+encodeURIComponent(email)
      +'&mapel='+encodeURIComponent(b.mapel||'')
      +'&mobile='+encodeURIComponent(wa)
      +'&aff='+encodeURIComponent(REFBY||'')   // kode ajakan perangkat ini → komisi 20% pengajak (api/checkout)
      +'&ub='+encodeURIComponent(borangUb())   // varian uji borang — lihat BORANG_AB
      +'&vid='+encodeURIComponent(VID||'')+'&sid='+encodeURIComponent(SID||'')   // jejak server menempel ke pengunjung ini
      +'&uv='+encodeURIComponent(dariTumpuk?'tumpuk':(window.URUT_AB||''));
    setTagihan(n, (HARGA_PAKET[n]||0)+(soal?HARGA_SOAL:0), {em:email,wa:wa,nm:b.nama||'',sx:soal?1:0});   // tandai belum lunas → banner "Lanjut Bayar" bila balik sebelum bayar
    /* Jejak internal berarti checkout sungguhan: email dan WA sudah lengkap,
       serta baris berikutnya benar-benar membuka pembuat invoice Mayar. */
    if(dariTumpuk)window._uvSekali='tumpuk';
    trk('cta',soal?{k:'p'+n,em:email,soal:1}:{k:'p'+n,em:email});
    tKirim();
    location.href=u;
  });
  return false;
}
/* Lembar bayar untuk pengunjung yang belum punya akun: email tagihan + WA
   dalam satu layar, lalu langsung lanjut ke checkout lewat bayarPaket(). */
function mintaEmailBayar(n,pilihan){
  var tbSoal=n===1&&!!(pilihan&&pilihan.soal);
  trk('cta',{k:'emailbayartanya'});
  var lama=$('emailBayar');if(lama)lama.remove();
  var adaWA=waSah((GAKUN&&GAKUN.wa)||((window._beli||{}).wa)||'');
  var inp='width:100%;padding:12px;border:1.5px solid #cfe0d5;border-radius:11px;font-family:inherit;font-size:15px;box-sizing:border-box';
  var d=document.createElement('div');d.id='emailBayar';
  d.style.cssText='position:fixed;inset:0;background:rgba(6,20,14,.72);z-index:9500;display:flex;align-items:center;justify-content:center;padding:18px';
  d.innerHTML='<div style="background:#fff;border-radius:16px;padding:18px 16px;max-width:340px;width:100%;box-shadow:0 18px 50px rgba(0,0,0,.35)">'
    +'<b style="font-size:15.5px;color:#14352a"> Ambil '+(n*10)+' Modul'+(tbSoal?' + Soal PTS/PAS':'')+' — '+rpH((HARGA_PAKET[n]||0)+(tbSoal?HARGA_SOAL:0))+'</b>'
    +'<p style="font-size:11.5px;color:#5a6a60;margin:5px 0 10px;line-height:1.5">Isi email untuk tagihan &amp; akses paket. Setelah bayar, masuk dengan email yang sama.</p>'
    +'<input id="ebEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Email aktif Anda" style="'+inp+'">'
    +(adaWA?'':'<input id="ebWA" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="No. WhatsApp aktif (08…)" style="'+inp+';margin-top:8px"><p class="waKenapa" style="font-size:11.5px;color:#3d4d44;margin:6px 0 0;line-height:1.5;background:#f3f8f4;border-radius:10px;padding:7px 9px"><b>Kenapa diminta?</b> Kalau pembayaran nyangkut, salah nominal, atau email konfirmasi tidak masuk, admin bisa menghubungi Anda untuk membereskannya.  Hanya untuk urusan pesanan — tanpa promo/spam.</p>')
    +'<p id="ebBukti" style="margin:8px 0 0;font-size:11.5px;color:#315b42;line-height:1.45"></p>'
    +'<p id="ebGalat" style="display:none;font-size:11px;color:#b3261e;margin:6px 0 0"></p>'
    +'<button type="button" id="ebLanjut" style="width:100%;margin-top:11px;background:linear-gradient(180deg,#FFCB55,#F0A62F);border:none;border-radius:999px;color:#3a2b05;font-family:inherit;font-weight:800;font-size:14.5px;padding:13px;cursor:pointer">Lanjut ke Pembayaran →</button>'
    +'<button type="button" id="ebBatal" style="display:block;margin:8px auto 0;background:none;border:none;color:#8a978f;font-family:inherit;font-size:11.5px;cursor:pointer">batal</button></div>';
  document.body.appendChild(d);
  setTimeout(function(){try{$('ebEmail').focus();}catch(e){}},60);
  jumlahGuru().then(function(n){var p=$('ebBukti');if(p&&n>=BUKTI_MIN_GURU)p.innerHTML=barisPercaya(n);});
  $('ebBatal').onclick=function(){trk('cta',{k:'emailbayarbatal'});d.remove();};
  $('ebLanjut').onclick=function(){
    var em=String(($('ebEmail')||{}).value||'').trim().toLowerCase();
    if(em&&window.EmailBenar){em=EmailBenar.periksa(em);try{$('ebEmail').value=em;}catch(e){}}   // salah ketik domain sebelum tagihan dibuat
    var wa=adaWA||waSah(($('ebWA')||{}).value||'');
    var g=$('ebGalat');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){if(g){g.textContent='Emailnya belum benar — contoh: nama@gmail.com';g.style.display='block';}return;}
    if(!wa){if(g){g.textContent='Nomor WhatsApp belum benar — contoh: 081234567890';g.style.display='block';}return;}
    window._beli=window._beli||{};window._beli.email=em;window._beli.wa=wa;
    trk('cta',{k:'emailbayarisi',em:em});
    d.remove();bayarPaket(n,pilihan||{});
  };
}
/* Lembar satu-kolom minta WA — hanya tampil bila nomornya belum dikenal.
   Janji di teksnya SENGAJA cuma yang pasti ditepati: konfirmasi tetap via
   email (otomatis); WA = cadangan & bantuan, tanpa kiriman rutin apa pun. */
function yakinLalu(n,soal,lewati,lanjut){
  if(lewati||typeof window.yakinBayar!=='function'){mintaWA(lanjut);return;}
  var dikenal=waSah((GAKUN&&GAKUN.wa)||((window._beli||{}).wa)||'');
  yakinBayar({n:n,soal:soal,harga:(HARGA_PAKET[n]||0)+(soal?HARGA_SOAL:0),coret:(HARGA_CORET||{})[n]||0,wa:dikenal,sahWA:waSah},function(wa){
    if(!dikenal){GAKUN.wa=wa;try{simpanAkun();}catch(e){}}
    lanjut(wa);
  });
}
function mintaWA(lanjut){
  var ada=waSah((GAKUN&&GAKUN.wa)||((window._beli||{}).wa)||'');
  if(ada){lanjut(ada);return;}
  trk('cta',{k:'watanya'});
  var lama=$('waSheet');if(lama)lama.remove();
  var d=document.createElement('div');d.id='waSheet';
  d.style.cssText='position:fixed;inset:0;background:rgba(6,20,14,.72);z-index:9500;display:flex;align-items:center;justify-content:center;padding:18px';
  d.innerHTML='<div style="background:#fff;border-radius:16px;padding:18px 16px;max-width:340px;width:100%;box-shadow:0 18px 50px rgba(0,0,0,.35)">'
    +'<b style="font-size:15.5px;color:#14352a"> Nomor WhatsApp aktif Anda</b>'
    +'<p class="waKenapa" style="font-size:12px;color:#3d4d44;margin:6px 0 10px;line-height:1.5;background:#f3f8f4;border-radius:10px;padding:8px 10px"><b>Kenapa diminta?</b> Kalau pembayaran nyangkut, salah nominal, atau email konfirmasi tidak masuk, admin bisa menghubungi Anda untuk membereskannya.  Hanya untuk urusan pesanan — tanpa promo/spam.</p>'
    +'<input id="waIsi" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="08…" style="width:100%;padding:12px;border:1.5px solid #cfe0d5;border-radius:11px;font-family:inherit;font-size:15px;box-sizing:border-box">'
    +'<p id="waGalat" style="display:none;font-size:11px;color:#b3261e;margin:6px 0 0">Nomornya belum benar — contoh: 081234567890</p>'
    +'<button type="button" id="waLanjut" style="width:100%;margin-top:11px;background:linear-gradient(180deg,#FFCB55,#F0A62F);border:none;border-radius:999px;color:#3a2b05;font-family:inherit;font-weight:800;font-size:14.5px;padding:13px;cursor:pointer">Lanjut ke Pembayaran →</button>'
    +'<button type="button" id="waBatal" style="display:block;margin:8px auto 0;background:none;border:none;color:#8a978f;font-family:inherit;font-size:11.5px;cursor:pointer">batal</button></div>';
  document.body.appendChild(d);
  setTimeout(function(){try{$('waIsi').focus();}catch(e){}},60);
  $('waBatal').onclick=function(){trk('cta',{k:'wabatal'});d.remove();};
  $('waLanjut').onclick=function(){
    var v=waSah(($('waIsi')||{}).value||'');
    if(!v){var g=$('waGalat');if(g)g.style.display='block';return;}
    GAKUN.wa=v;try{simpanAkun();}catch(e){}
    trk('cta',{k:'waisi'});
    d.remove();lanjut(v);
  };
}
function dArab(x){return String(x).replace(/\d/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.charAt(+c);});}
// halaman teks Al-Qur'an — teks Arab dari database mushaf TERVERIFIKASI (server),
// bukan hasil AI; di sini hanya ditata, tidak pernah diubah
function halQuran(haf){
  var CAT='<div class="qcat">✓ Teks Arab di bawah ini disalin apa adanya dari <b>database mushaf standar</b> (bukan hasil AI) beserta terjemah Kementerian Agama RI.</div>';
  // budget dalam em (hasil pengukuran render nyata): isi per halaman ±38.5em setelah kop
  var pages=[],cur='',pakai=0,BUD=39.5;
  function buka(pertama){
    cur='<div class="band">'+(pertama?'LAMPIRAN — TEKS AL-QUR’AN (MATERI HAFALAN)':'LAMPIRAN — TEKS AL-QUR’AN (lanjutan)')+'</div>'+(pertama?CAT:'');
    pakai=4.4+(pertama?3.9:0);
  }
  function tutup(){if(cur)pages.push(cur);cur='';pakai=0;}
  buka(true);
  for(var s=0;s<haf.length;s++){
    var q=haf[s];
    var jud='<div class="qsurah"><div class="qsnama">'+esc(q.arab)+'</div>'
      +'<div class="qslatin">Surah '+esc(q.nama)+(q.arti&&q.arti!==q.nama?' ('+esc(q.arti)+')':'')+' · ayat '+q.dari+'–'+q.sampai+' dari '+q.total+' ayat</div></div>'
      +(q.bsm?'<div class="qbasmalah">'+esc(q.bsm)+'</div>':'');
    var bJud=5.7+(q.bsm?4.6:0);
    if(pakai+bJud+4.5>BUD){tutup();buka(false);}
    cur+=jud;pakai+=bJud;
    for(var a=0;a<q.ayat.length;a++){
      var n=q.ayat[a][0],ar=q.ayat[a][1],id=q.ayat[a][2];
      var b=3.25*Math.ceil(ar.length/55)+1.3*Math.ceil(id.length/82)+0.95;
      if(pakai+b>BUD){tutup();buka(false);
        cur+='<div class="qslatin" style="text-align:center;margin-bottom:.4em">Surah '+esc(q.nama)+' (lanjutan)</div>';pakai+=1.6;}
      cur+='<div class="qayat">'+esc(ar)+'\u00a0<span class="qno">'+dArab(n)+'</span></div>'
        +'<div class="qarti">'+n+'. '+esc(id)+'</div>';
      pakai+=b;
    }
  }
  tutup();
  return pages;
}
// lembar mutaba'ah setoran hafalan (khusus mapel Tahfidz)
function halMutabaah(haf,materi){
  var target=haf.length?haf.map(function(q){return 'Surah '+q.nama+' ayat '+q.dari+'–'+q.sampai;}).join(' · '):materi;
  var rows='';for(var i=1;i<=10;i++){rows+='<tr><td style="text-align:center">'+i+'</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';}
  return '<div class="band">LAMPIRAN — KARTU MUTABA’AH SETORAN HAFALAN</div>'
   +'<p style="font-size:.88em"><b>Target hafalan:</b> '+esc(target)+'</p>'
   +'<table class="qtab"><tr><th style="width:7%">No</th><th style="width:15%">Tanggal</th><th>Surah / Ayat yang Disetor</th><th style="width:12%">Kelancaran</th><th style="width:12%">Tajwid</th><th style="width:12%">Paraf Guru</th><th style="width:13%">Paraf Orang Tua</th></tr>'+rows+'</table>'
   +'<p style="font-size:.78em;color:#54644e"><b>Kriteria:</b> A = lancar tanpa kesalahan · B = lancar, koreksi ringan · C = perlu bimbingan · diisi setiap kali <i>tasmi’</i>/setoran, dipantau melalui <i>muraja’ah</i> pekanan.</p>';
}
/* ========== TIER GRATIS: 1 akun (email + WhatsApp) = 3 modul utuh bertahap ===========
   Generate tetap tanpa daftar; mengunduh Word/PDF meminta email dan WhatsApp. */
/* ---- PWA: yulianto.com bisa dipasang sebagai aplikasi di HP ----
   Logika bersama (deteksi HP, penanda terpasang, lembar panduan iPhone/
   webview) ada di /pasang.js. Di halaman ini tawaran HANYA untuk guru yang
   sudah login, tidak pernah di jalur beli, dan tidak pernah sesudah terpasang
   (docs/konsep-tawaran-pasang-pwa.md). */
if('serviceWorker' in navigator){try{navigator.serviceWorker.register('/sw.js').catch(function(){});}catch(e){}}
/* /pasang.js gagal dimuat (sinyal putus)? Skrip besar halaman ini tidak boleh
   ikut berhenti — pengganti diam: tidak ada tawaran pasang sama sekali. */
if(!window.PasangPWA||!window.PasangPWA.bisa){window.PasangPWA={bisa:function(){return false;},terpasang:function(){return false;},
  standalone:function(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}},
  bolehOtomatis:function(){return false;},onUbah:function(){},mulai:function(){},tutup:function(){},os:function(){return '';}};}
PasangPWA.email=function(){return (window.GAKUN&&GAKUN.email)||'';};
/* webview → Chrome/Safari: tautan jembatan yang membawa sesi (lihat sambungLink) */
PasangPWA.tautanLuar=function(){
  if(!(GAKUN&&GAKUN.email&&GAKUN.tok))return 'https://www.yulianto.com/modul';
  return 'https://www.yulianto.com/modul?e='+encodeURIComponent(GAKUN.email)+'&tok='+encodeURIComponent(GAKUN.tok)
    +(GAKUN.wa?'&w='+encodeURIComponent(GAKUN.wa):'');
};
function diStandalone(){return PasangPWA.standalone();}
function masukAkunPasang(){return !!(window.GAKUN&&GAKUN.email&&GAKUN.tok);}
/* JALUR BELI — selama salah satu ini terbuka, tawaran pasang diam (aturan 1).
   Kelas body juga dijaga CSS, supaya tombol langsung hilang tanpa menunggu JS. */
function jalurBeliModul(){
  var b=document.body.classList;
  return !!(window._tawaranBuka||window._jatahHabis||window._sedangPilihPaket
    ||b.contains('jalanCepat')||b.contains('tawaranModal')||b.contains('affiliate-modal-open')
    ||document.getElementById('affiliateOfferOverlay'));
}
/* Tombol di kotak unduh: untuk yang login (pembeli maupun gratis), sesudah
   modul terbuka penuh. */
function tampilPasang(){
  var b=$('btnPasang');if(!b)return;
  var boleh=!!window._penuhMode&&masukAkunPasang()&&PasangPWA.bisa()&&!jalurBeliModul();
  var tadi=b.style.display==='block';
  b.style.display=boleh?'block':'none';
  if(boleh&&!tadi)trk('pasangtampil',{m:'unduh',os:PasangPWA.os()});
}
PasangPWA.onUbah(function(){tampilPasang();if(!PasangPWA.bisa())tutupChipPasang(false);});
/* Jalur beli dibuka/ditutup lewat kelas body (jalanCepat, tawaranModal,
   affiliate-modal-open) dari banyak tempat; satu pengamat cukup untuk
   menyelaraskan tombol pasang dengan semuanya. */
try{new MutationObserver(function(){try{tampilPasang();}catch(e){}})
  .observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}
/* ===== CHIP PASANG MELAYANG — hanya untuk guru yang KEMBALI =====
   Muncul saat guru yang sudah login mulai mengisi borang untuk modul
   berikutnya (sudah punya klaim tersimpan). Di kunjungan pertama ia belum
   tahu nilai aplikasinya. Chip ini:
     · tidak tampil di jalur beli (tawaran paket/jatah habis/daftar harga)
     · tidak tampil sesudah aplikasi terpasang
     · maks 2× tampil, jeda 3 hari; ✕ ikut jeda bersama Member Area
     · tidak tampil di hari yang sama kartu Member Area sudah tampil
     · hilang sendiri 14 detik — bukan popup yang menyandera layar */
function hariIni(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function bolehChipPasang(){
  if(!PasangPWA.bisa()||!masukAkunPasang()||window._chipPasangSudah)return false;
  var ada=false;try{ada=!!localStorage.getItem('gKlaim');}catch(e){}
  if(!ada)return false;                                      // baru modul pertama
  if(jalurBeliModul()||!PasangPWA.bolehOtomatis())return false;
  try{
    if(localStorage.getItem('pwaKartuHari')===hariIni())return false;
    if(parseInt(localStorage.getItem('pwaChipN')||'0',10)>=2)return false;
    var t=parseInt(localStorage.getItem('pwaChipT')||'0',10);
    if(t&&Date.now()-t<3*864e5)return false;                 // jeda 3 hari
  }catch(e2){}
  return true;
}
function chipPasang(){
  if(!bolehChipPasang())return;
  window._chipPasangSudah=true;
  try{localStorage.setItem('pwaChipT',String(Date.now()));
    localStorage.setItem('pwaChipN',String(parseInt(localStorage.getItem('pwaChipN')||'0',10)+1));}catch(e){}
  var d=document.createElement('div');d.id='chipPasang';
  d.style.cssText='position:fixed;left:10px;right:10px;bottom:84px;z-index:60;background:#0d2b1f;border:1.5px solid #2e6a4c;border-radius:14px;padding:11px 12px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 26px rgba(0,0,0,.4);color:#dfeee5';
  d.innerHTML='<img src="/img/ikon-192.png" alt="" style="width:34px;height:34px;border-radius:8px">'
    +'<span style="flex:1;font-size:12px;line-height:1.45"><b style="color:#fff">Sering buat modul? Pasang aplikasinya.</b><br>Modulmu terbuka 1 ketuk dari layar utama — gratis, tanpa Play Store.</span>'
    +'<button onclick="pasangDariChip()" style="border:1.5px solid #9fd3b4;border-radius:999px;background:transparent;color:#fff;font-family:inherit;font-weight:800;font-size:12.5px;padding:8px 14px;cursor:pointer;white-space:nowrap">Pasang</button>'
    +'<button onclick="tutupChipPasang(true)" aria-label="Tutup" style="border:0;background:none;color:#8fae9f;font-size:17px;cursor:pointer;padding:2px 4px">×</button>';
  document.body.appendChild(d);
  trk('pasangtampil',{m:'chip',os:PasangPWA.os()});
  window._chipPasangJam=setTimeout(function(){tutupChipPasang(false);},14000);
}
function tutupChipPasang(sengaja){
  clearTimeout(window._chipPasangJam);
  var d=$('chipPasang');if(!d)return;
  d.remove();
  if(sengaja)PasangPWA.tutup('chip');
}
function pasangDariChip(){
  tutupChipPasang(false);
  PasangPWA.mulai('chip');
}
if(location.search.indexOf('src=app')>=0)trk('bukaapp',{});
/* Sesi akun di /modul. JEMBATAN dua arah dengan member area:
   /app sudah lama membaca gAkun (guru dari /modul otomatis dikenali di sana),
   tapi arah sebaliknya belum — pembeli yang login di member area (kunci
   yuliantoAkun) dianggap ANONIM di sini dan kena pagar tier gratis padahal sudah
   membayar. Format tokennya identik (HMAC 'gratis|' yang sama), jadi aman
   dipakai silang. gAkun ber-token tetap menang (menyimpan wa dll). */
var ADMIN_MODUL=(function(){try{
  var m=(location.hash||'').match(/^#admin-modul=([^&]+)/);if(!m)return null;
  var x=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
  if(!x||!x.email||!x.tok||String(x.tok).slice(0,2)!=='a.')return null;
  history.replaceState(history.state,'',location.pathname+location.search);
  return {email:String(x.email).toLowerCase(),tok:String(x.tok)};
}catch(e){return null;}})();
var GAKUN=(function(){
  if(ADMIN_MODUL)return {email:ADMIN_MODUL.email,tok:ADMIN_MODUL.tok,wa:''};
  var g={};try{g=JSON.parse(localStorage.getItem('gAkun')||'null')||{};}catch(e){g={};}
  /* AKUN BERBAYAR MENANG. Guru yang kena pagar ganti email dengan akun gratis
     lalu membayar memakai email lain: terima-kasih.html menanam sesi akun
     berbayar itu di yuliantoAkun (+ yuliantoModul='1'), tetapi gAkun gratis yang
     lama dulu tetap dipakai — klaim terus dikirim atas email gratis dan pagar
     tidak pernah terbuka (13 Okt 2026). Kini, bila perangkat ini memegang
     sesi pembeli paket, hanya email berbayar itulah yang mengklaim unduhan. */
  try{var a=JSON.parse(localStorage.getItem('yuliantoAkun')||'null');
    var bayar=localStorage.getItem('yuliantoModul')==='1';
    if(a&&a.email&&a.tok&&(bayar||!g.tok)){
      var sama=String(g.email||'').toLowerCase()===String(a.email).toLowerCase();
      /* EMAIL SAMA, TOKEN BEDA (laporan pemilik Paket 30, 14 Nov 2026: "Modul
         Baru" membuka modul lama dan borang tidak bisa diisi). Token gAkun bisa
         sudah kedaluwarsa sementara Member Area baru saja menyegarkan tokennya
         — server lalu menganggap guru ini akun gratis yang sedang dijeda.
         Pakai token yang masa berlakunya paling akhir (awalan "exp." token). */
      if(sama&&g.tok){
        var expT=function(t){var n=parseInt(String(t||'').split('.')[0],10);return isFinite(n)?n:0;};
        if(expT(a.tok)>expT(g.tok)){g.tok=a.tok;try{localStorage.setItem('gAkun',JSON.stringify(g));}catch(e4){}}
        return g;
      }
      /* Dua akun BERBAYAR di satu HP: akun yang sedang dipakai di /modul juga
         pembeli (g.bayar, dicatat tandaiPaket saat server mengonfirmasi) →
         tidak ditukar. Hanya akun gratis yang diganti akun berbayar. */
      if(g.tok&&g.bayar)return g;
      var baru={email:String(a.email).toLowerCase(),tok:a.tok,wa:g.wa||''};
      try{localStorage.setItem('gAkun',JSON.stringify(baru));localStorage.removeItem('gAkunLama');}catch(e3){}
      return baru;
    }}catch(e2){}
  return g;
})();
/* Begitu guru MULAI mengisi (fokus/pilih kolom apa pun), kartu borang dinaikkan
   utuh ke puncak layar — di HP, keyboard menutup separuh layar dan tanpa ini
   borang terasa tenggelam di bawah hero. Hanya MENAIKKAN (top masih di bawah
   ambang); saat guru sudah bekerja di dalam borang, tidak ada sentakan balik.
   Jeda 260 ms memberi waktu keyboard/pemilih selesai membuka. */
(function(){
  var f=document.getElementById('form'); if(!f)return;
  var naik=function(){
    var r=f.getBoundingClientRect();
    if(r.top>56){try{f.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){f.scrollIntoView(true);}}
  };
  var picu=function(){setTimeout(naik,260);};
  f.addEventListener('focusin',picu);
  f.addEventListener('change',picu);
  /* guru lama yang mulai mengisi lagi = momen tawaran pasang aplikasi;
     ditunda 1,2 dtk supaya keyboard mapan dulu, dan hanya sekali per muat */
  var picuPasang=function(){setTimeout(chipPasang,1200);};
  f.addEventListener('focusin',picuPasang,{once:true});
})();
/* body.punya-akun = sesi dikenal di perangkat ini. Kelas ini yang menamai
   pintu member (" Masuk" → " Beranda") lewat CSS; disinkronkan setiap
   kali GAKUN disimpan, termasuk saat keluar/ganti akun. */
function sinkronPunyaAkun(){
  try{document.body.classList.toggle('punya-akun',!!(GAKUN&&GAKUN.email&&GAKUN.tok));}catch(e){}
}
sinkronPunyaAkun();
/* TOMBOL PULANG — logo & " Beranda" di halaman hasil dan borang.
   Beranda guru yang sudah masuk akun adalah Member Area (rak, kuota, bonus);
   yang belum masuk kembali ke halaman depan yulianto.com. Selama klaim otomatis
   pembeli masih menyimpan modul ke rak, pulang ditahan: tiba di rak yang belum
   memuat modul barunya terbaca seperti modulnya hilang. */
function pulang(asal){
  if(window._bukaOtoJalan)return false;
  var masuk=!!(GAKUN&&GAKUN.email&&GAKUN.tok);
  var diHasil=document.body.classList.contains('mode-hasil');
  try{trk('cta',{k:'pulang',dari:asal||'',ke:masuk?'app':'depan'});}catch(e){}
  location.href=masuk?('/app?src='+(diHasil?'hasil':'modul')):'/';
  return false;
}
var GKLAIM=(function(){try{return JSON.parse(localStorage.getItem('gKlaim')||'null');}catch(e){return null;}})();
window._urlModul=(GKLAIM&&GKLAIM.slug)?'https://www.yulianto.com/modul/'+GKLAIM.slug:'';
function simpanAkun(){sinkronPunyaAkun();if(ADMIN_MODUL)return;try{localStorage.setItem('gAkun',JSON.stringify(GAKUN));}catch(e){}}
(function(){if(!ADMIN_MODUL)return;document.addEventListener('DOMContentLoaded',function(){
  var bar=document.createElement('div');bar.id='adminModulBar';
  bar.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:#173f2d;color:#fff;border-bottom:3px solid #d9b83f;padding:9px 12px;text-align:center;font:700 12px Arial,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.25)';
  bar.textContent='️ Mode Admin — menguji /modul sebagai '+ADMIN_MODUL.email+' (sesi 30 menit)';document.body.appendChild(bar);
});})();
/* ---- data tanda tangan dokumen (khusus pemilik paket) ----------------------
   NIP sengaja TIDAK diwajibkan: banyak guru honorer/GTY belum punya. Kolom yang
   dikosongkan tetap dicetak bergaris titik supaya bisa diisi tangan. */
var PDOK=(function(){try{return JSON.parse(localStorage.getItem('gProfilDok')||'null')||{};}catch(e){return {};}})();
function simpanPdokLokal(){try{localStorage.setItem('gProfilDok',JSON.stringify(PDOK));}catch(e){}}
/* Perangkat ini belum punya data tanda tangan tapi AKUNNYA punya → tarik dari
   server. Sekali mengisi kepala sekolah & NIP di HP, laptop tidak minta ketik
   ulang. Hanya mengisi yang kosong — isian di perangkat ini selalu menang. */
(function(){
  if(!(GAKUN.email&&GAKUN.tok))return;
  /* Selalu ditarik (9 Nov 2026): isian lama di perangkat dulu menang selamanya,
     jadi kepala sekolah yang diganti di Profil tidak pernah sampai ke modul.
     Isian di halaman ini toh ikut terkirim ke akun (op profil), jadi nilai
     akun adalah yang terbaru. */
  fetch('/api/coba?pdok=1&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok))
    .then(function(r){return r.json()}).then(function(j){
      if(!j||!j.ok||!j.profil)return;
      var ubah=false;
      var lama={nip:PDOK.nip,kepsek:PDOK.kepsek,nipkep:PDOK.nipkep};
      ['nip','kepsek','nipkep'].forEach(function(k){if(j.profil[k]&&j.profil[k]!==PDOK[k]){PDOK[k]=j.profil[k];ubah=true;}});
      if(!ubah)return;
      simpanPdokLokal();
      // kolomnya sudah terbuka di layar? kosong atau masih berisi nilai lama → nilai akun
      var isi=function(id,v){var e=$(id);if(!e||!v)return;var k=(e.value||'').trim();if(!k||k===lama[{fNipGuru:'nip',fKepsek:'kepsek',fNipKepsek:'nipkep'}[id]])e.value=v;};
      isi('fNipGuru',PDOK.nip);isi('fKepsek',PDOK.kepsek);isi('fNipKepsek',PDOK.nipkep);
    }).catch(function(){});
})();
/* Akun pemilik paket: kaki halaman tanpa nama yulianto.com, dan baris jejak di
   badan dokumen disembunyikan. Diingat di perangkat supaya berlaku sejak
   halaman dibuka, bukan menunggu jawaban server. */
/* Nama berkas: materi, mapel, lalu kelas — urutan yang dicari guru saat berkas
   menumpuk di folder unduhan. Nama kita ditaruh di sini, bukan di dalam
   dokumen, karena nama berkas gampang diganti guru dan tidak ikut tercetak.
   Ditambahkan hanya bila namanya belum kepanjangan (batas 80 huruf). */
var BATAS_NAMA=80;
function _potongNama(x,n){return (x||'').replace(/[^A-Za-z0-9-]+/g,'').replace(/^-+|-+$/g,'').slice(0,n||30);}
function namaBerkas(awalan,bagian,ext){
  var inti=[awalan].concat((bagian||[]).map(function(x){return _potongNama(x);}).filter(Boolean)).join('_');
  var penuh=inti+'_yulianto.com'+ext;
  return penuh.length<=BATAS_NAMA?penuh:(inti+ext);
}
function tandaiPaket(){
  window._punyaPaket=true;
  try{bannerLengkap();}catch(e){}
  /* ingat bahwa akun /modul INI pembeli — lihat GAKUN (dua akun berbayar di satu HP) */
  try{if(GAKUN&&GAKUN.email&&GAKUN.tok&&!GAKUN.bayar&&!ADMIN_MODUL&&window._akunAdmin!==true){GAKUN.bayar=1;simpanAkun();}}catch(e){}
  try{document.body.classList.add('berbayar');}catch(e){}
  /* judul tab pembeli tanpa "Coba Gratis" (pemilik, 17 Nov 2026) — terlihat di
     tab, riwayat, bookmark, dan saat tautan dibagikan dari HP. Mesin pencari
     tetap membaca judul asli (status paket hanya terbaca di peramban pembeli). */
  try{if((typeof _judulAsli==='undefined'||_judulAsli===null)&&/gratis/i.test(document.title))document.title='Modul Ajar Saya — Paket Modul | yulianto.com';}catch(e){}
  /* status pembeli bisa terbaca SESUDAH modul tampil — penilaian satu ketuk ikut muncul */
  try{pasangNilai(!!window._penuhMode);}catch(e){}
  /* kartu PPT: tamu → pembeli (status terbaca belakangan) berganti ke versi unduh */
  /* juga saat kartu tamu MASIH dimuat (belum ada #pptKartu) — panggilan ini
     membatalkannya lewat _pptGen */
  try{if($('pptKartu')||window._penuhMode||window._lastR)pasangKartuPpt();}catch(e){}
  /* Penanda ini dibaca HALAMAN SEO (lib/seo-render.js) — satu domain, satu
     penyimpanan. Tanpanya halaman SEO tidak dapat membedakan guru yang jatah
     gratisnya habis dari guru yang sudah MEMBELI, lalu menyodorkan tawaran
     paket kepada orang yang sudah membayar.
     Aman bila usang: penanda ini hanya MEREDAM tawaran, tidak pernah membuka
     apa pun. Kalau salah menyala, yang terjadi paling buruk adalah halaman SEO
     berperilaku persis seperti sebelum perubahan ini. */
  try{localStorage.setItem('gPaket','1');}catch(e){}
  /* Status gratis (cooldown/jatah habis) dipulihkan dari gKlaim lebih cepat
     daripada pemeriksaan akun berbayar selesai. Akibatnya pembeli yang masuk
     dari Member Area sempat dikunci oleh kartu "modul berikutnya 18 jam";
     versi lama hanya menandai body berbayar, tetapi tidak membuang kartu dan
     atribut disabled yang telanjur dipasang. Hak dari server harus selalu
     menang atas snapshot tier gratis di perangkat. */
  window._cooldownUntil=0;
  window._jatahHabis=false;
  clearInterval(window._cooldownJam);
  var cd=$('freeCooldown');if(cd)cd.remove();
  try{kunciBorangCooldown(false);}catch(e){}
  /* Termasuk label utama "Buat Modul Saya — PAKET AKTIF". */
  sinkronTeksPaketAktif();
  /* Dan gerbang klaim yang mungkin sudah terlanjur digambar dengan kata
     "GRATIS" — sinkronTeksPaketAktif() tidak pernah menjangkaunya. */
  try{sinkronGerbangPaket();}catch(e){}
  /* Hak paket dapat tiba sesudah timer pasca-unduh terpasang atau bahkan
     sesudah overlay gratis sempat digambar. Bersihkan semuanya saat status
     server tiba: pembeli tidak boleh melihat penawaran untuk produk yang
     sudah dimilikinya. */
  clearTimeout(window._upselJam);clearTimeout(window._jaringJam);
  /* KECUALI pratinjau admin. Tawaran melayang di /modul?tawaran=admin DIBUKA
     dengan sengaja untuk diperiksa, bukan muncul sendiri. Hak paket admin baru
     tiba dari /api/akun beberapa detik kemudian, dan dulu pembersihan di bawah
     ini ikut membuang overlaynya — sehingga pratinjau selalu menutup sendiri
     sesudah 2–3 detik dan tidak pernah sempat dibaca sampai bawah. Yang boleh
     menutup pratinjau hanyalah tombol Tutup (atau Escape). */
  if(!(window._pratinjauTawaranAdmin&&window._akunAdmin===true)){
    clearInterval(window._freeOfferTimer);
    var fo=$('freeOfferOverlay');if(fo)fo.remove();
    document.body.classList.remove('tawaranModal','jalanCepat','tawaranBuka');
    document.body.classList.add('tawaranTutup');
    window._tawaranBuka=false;window._sedangPilihPaket=false;
  }
  /* Opsi Lengkap+ dibuka hanya sesudah server memastikan hak paket. Jangan
     mengandalkan penanda localStorage karena perangkat dapat dipakai bergantian
     oleh akun berbayar dan akun gratis. */
  var pc=$('plusChoice');if(pc){if(pc.hidden)try{centangPlusBawaan();}catch(e){}pc.hidden=false;}
  try{aturPertemuanTier();}catch(e){}
  /* Status berbayar sering baru diketahui SETELAH lembar tergambar (jawaban
     /api/akun datang belakangan). Kalau saat itu layar sedang menampilkan
     pratinjau terkunci, buka sekarang juga — jangan biarkan pembeli menatap
     gerbang email. */
  try{ bukaOtomatisMember(); }catch(e){}
}
/* Semua CTA yang juga dipakai tier gratis harus ikut berubah setelah status
   paket datang dari server. Pemeriksaan hak berjalan asynchronous, jadi teks
   statis di HTML saja dapat sempat menetap sampai pembeli mengganti halaman. */
function sinkronTeksPaketAktif(){
  if(!window._punyaPaket)return;
  var bg=$('btnGo');if(bg){bg.disabled=false;bg.textContent=' Buat Modul Saya — PAKET AKTIF';}
  var bf=$('barForm');
  if(bf){
    var fb=bf.querySelector('button'),fs=bf.querySelector('.bsub2');
    if(fb){fb.textContent=' Buat Modul Saya — PAKET AKTIF';fb.onclick=keForm;}
    if(fs)fs.textContent='gunakan kuota paket Anda · bebas mapel dan kelas';
  }
  var bw=$('btnWord');
  if(bw)bw.innerHTML=' Unduh Word (.docx)<small>termasuk dalam paket aktif</small>';
  var bp=$('btnPdf');if(bp&&!bp.getAttribute('data-wv'))bp.textContent=' Cetak / Simpan PDF';
  var ig=$('infoUnduhGratis');if(ig)ig.style.display='none';
  var jn=$('jatahNote');if(jn)jn.style.display='none';
}
/* Admin dapat dikenali lewat adminTok/kunci tanpa memiliki sesi member. Karena
   itu label admin tidak boleh hanya diperbarui dari pemeriksaan /api/akun:
   tombol utama dan tombol melayang harus mengikuti kedua jalur verifikasi. */
function sinkronTeksModeAdmin(){
  if(window._akunAdmin!==true)return;
  var bg=$('btnGo');if(bg){bg.disabled=false;bg.textContent=' Buat Modul Saya — MODE ADMIN';}
  var bf=$('barForm');
  if(bf){
    var fb=bf.querySelector('button'),fs=bf.querySelector('.bsub2');
    if(fb){fb.textContent=' Buat Modul Saya — MODE ADMIN';fb.onclick=keForm;}
    if(fs)fs.textContent='tanpa batas harian · bebas mapel dan kelas';
  }
}
/* ---- pembeli tidak boleh bertemu gerbang email -------------------------
   Kejadian nyata: pemilik Paket 1 yang belum mengaktifkan jatahnya menyusun
   modul di /modul, lalu tertahan gerbang "masukkan email" — padahal ia sudah
   membayar DAN sudah masuk. Gerbang itu memang alat tier gratis; server pun
   sudah meloloskan pembeli. Yang tertinggal hanya tampilannya.
   Di sini: begitu layar menampilkan pratinjau terkunci sementara pengunjung
   ternyata pembeli yang sudah masuk, klaim dijalankan sendiri — persis seperti
   ia menekan tombol di gerbang, tetapi tanpa disuruh mengetik apa pun. */
function bukaOtomatisMember(){
  try{
    if(window._penuhMode)return;                       // sudah terbuka
    /* Jalur Kilat: WA & email sudah diisi di borang, jadi gerbang hasil tidak
       perlu tampil — klaim dijalankan sendiri seperti untuk pembeli. Tanpa
       token (jalur email) server tetap boleh meminta kode bila email itu sudah
       punya modul di perangkat lain; lembar kode lama yang menanganinya. */
    var kilat=!!(window._kilatAktif&&GAKUN&&GAKUN.email&&waSah(GAKUN.wa||''));
    if(!window._punyaPaket&&window._akunAdmin!==true&&!kilat)return; // bukan pembeli/admin/kilat
    /* Admin dibuka sama seperti pembeli (klaim admin tidak memotong kuota dan
       tidak dicatat sebagai klaim). Pengecualiannya hanya pratinjau tawaran
       /modul?tawaran=admin, yang memang sengaja memperlihatkan corong gratis. */
    if(window._pratinjauTawaranAdmin&&window._akunAdmin===true)return;
    if(!GAKUN||!GAKUN.email||(!GAKUN.tok&&!kilat))return;        // belum masuk
    if(!window._lastR)return;                          // belum ada modul di layar
    /* Modul yang tampil masih VERSI GRATIS (disusun sebelum paket aktif, dibuka
       ulang dari cobaHasil). Klaim otomatis di sini membawa pert=2 dari hasil
       lama, sehingga server menyusun modul BERBAYAR 2 pertemuan dan memotong
       satu kuota — pembeli mengira pilihannya (8) tidak berpengaruh (MAIRUJEN,
       Matriks XI, 7 Okt 2026). Pembeli memilih sendiri lewat bannerLengkap(). */
    if(window._punyaPaket===true&&window._akunAdmin!==true&&modulVersiGratis()){try{bannerLengkap();}catch(e){}return;}
    var kunciSekarang=(window._lastR.p&&window._lastR.p.materi)||'';
    if(window._bukaOtoUntuk===kunciSekarang)return;    // sudah dicoba untuk materi ini
    window._bukaOtoUntuk=kunciSekarang;
    try{trk('cta',{k:kilat&&!window._punyaPaket?'kilatoto':'bukaoto'});}catch(e){}
    /* penanda tombol hanya tampilan — galatnya tidak boleh menggagalkan klaim */
    window._klaimTerkirim=false;try{tandaiBukaOto(true);}catch(e1){}
    gJalankanKlaim();
    /* klaim berhenti sebelum dikirim (mis. admin tanpa nomor WA) → tombol dipulihkan */
    if(!window._klaimTerkirim){try{tandaiBukaOto(false);}catch(e1){}}
  }catch(e){try{tandaiBukaOto(false);}catch(e2){}}
}
/* SELAMA BUKA OTOMATIS BERJALAN, PEMBELI TIDAK DISODORI LEMBAR UNDUH.

   Jejak admin (27 Sep 2026): member berbayar "modul tampil → bukaoto →
   lembar email terbuka (kaki) → buka modul dengan kuota paket". Klaim otomatis
   memakan satu putaran penuh ke server (dokumen lengkap disusun di sana);
   selama itu layar masih pratinjau terkunci dengan tombol "Unduh Modul Saya —
   PAKET AKTIF" di kaki halaman. Guru menekannya — wajar, tombolnya mengajak —
   dan lembar unduh yang semestinya tidak pernah ia lihat terbuka.

   Kini selama klaim otomatis berjalan setiap tombol pembuka berubah menjadi
   tanda tunggu dan tidak dapat ditekan, dan bukaSheet() menolak dibuka. */
function tandaiBukaOto(jalan){
  window._bukaOtoJalan=!!jalan;
  var tombol=document.querySelectorAll('#barKunciBtn,.gajak button,.kuncibox button');
  [].forEach.call(tombol,function(b){
    if(jalan){
      if(!b.hasAttribute('data-asli'))b.setAttribute('data-asli',b.innerHTML);
      b.disabled=true;b.innerHTML=' Membuka modul lengkap Anda…';
    }else if(b.hasAttribute('data-asli')){
      b.innerHTML=b.getAttribute('data-asli');b.removeAttribute('data-asli');b.disabled=false;
    }
  });
  /* Tombol pulang ikut menunggu: modulnya sedang disimpan ke rak. */
  var pl=$('btnPulang');
  if(pl){pl.classList.toggle('tunggu',!!jalan);pl.textContent=jalan?' Menyimpan…':' Beranda';}
  /* teks yang dipulihkan direkam SEBELUM menunggu — bila hak paket tiba selama itu,
     teks "GRATIS" lama kembali; penyelaras paket menambalnya lagi */
  if(!jalan){try{sinkronGerbangPaket();}catch(e){}}
}
function garisTtd(v){v=(v||'').trim();return v?esc(v):'……………………………';}
function nipTtd(v){v=(v||'').trim();return 'NIP. '+(v?esc(v):'……………………………');}
function bukaBlokTtd(){
  var b=$('blokTtd');if(!b)return;
  b.style.display='block';
  var isi=function(id,v){var e=$(id);if(e&&!(e.value||'').trim()&&v)e.value=v;};
  isi('fNipGuru',PDOK.nip);isi('fKepsek',PDOK.kepsek);isi('fNipKepsek',PDOK.nipkep);
}
var _ttdTunda=null;
function simpanTtdDok(){
  PDOK.nip=(($('fNipGuru')||{}).value||'').trim();
  PDOK.kepsek=(($('fKepsek')||{}).value||'').trim();
  PDOK.nipkep=(($('fNipKepsek')||{}).value||'').trim();
  simpanPdokLokal();
  if(!(GAKUN.email&&GAKUN.tok))return;
  clearTimeout(_ttdTunda);
  _ttdTunda=setTimeout(function(){
    var c=$('ttdCatat');if(c)c.textContent=' Menyimpan ke akun…';
    fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({op:'profil',email:GAKUN.email,tok:GAKUN.tok,nip:PDOK.nip,kepsek:PDOK.kepsek,nipkep:PDOK.nipkep,vid:VID})})
     .then(function(r){return r.json()}).then(function(j){
       if(c)c.textContent=(j&&j.ok)?' Tersimpan di akun Anda — tidak perlu diketik ulang di perangkat lain.':'️ Belum tersimpan ke akun — tetap tersimpan di perangkat ini.';
     }).catch(function(){if(c)c.textContent='️ Belum tersimpan ke akun — tetap tersimpan di perangkat ini.';});
  },900);
}
/* Klaim tersimpan boleh menggantikan hasil di layar HANYA bila versinya sama.
   klaimCocok() mencocokkan judul saja — pembeli yang dulu mengklaim versi
   GRATIS (2 pertemuan) lalu menyusun 7 pertemuan melihat modul gratis lamanya
   lagi, karena dokumen klaim lama dipakai menggantikan hasil yang baru
   (MAIRUJEN, Matriks XI, 7 Okt 2026: "tetap 2 pertemuan, materinya singkat").
   Pratinjau (j.p) membawa tier dan kegiatan; keduanya wajib sama. */
function klaimSesuai(j,p){
  if(!klaimCocok(p))return false;
  /* Klaim yang BARU SAJA dibuka untuk pratinjau yang sedang tampil selalu
     sah. Pagar tier/jumlah pertemuan di bawah hanya untuk klaim LAMA yang
     tersimpan. Tanpa pengecualian ini pembeli terkunci di gerbang: pratinjau
     bertier gratis (atau jumlah kegiatannya lain) menolak dokumen premium
     yang barusan diserahkan server — " Membuka modul lengkap…" lalu gerbang
     lagi, berulang (Batam, TK Kelompok B, 8 Okt 2026: 5× buka kuota paket). */
  if(j&&window._klaimUntuk===j)return true;
  var pv=j&&j.p;if(!pv)return true;
  var d=GKLAIM.dok,gratisPv=pv.tier==='gratis',gratisK=d._tier==='gratis'||!!d._tanpaKunci;
  if(gratisPv!==gratisK)return false;
  var a=(pv.kegiatan||[]).length,b=(d.kegiatan||[]).length;
  return !a||!b||a===b;
}
function klaimCocok(p){return !!(GKLAIM&&GKLAIM.dok&&GKLAIM.p&&low(GKLAIM.p.materi)===low(p.materi)&&low(GKLAIM.p.mapel||'')===low(p.mapel||'')&&(GKLAIM.p.jenjang||'')===(p.jenjang||''));}
function gErr(t){var e=$('gErr');if(e)e.innerHTML=t||'';var k=$('kEmailInfo');if(k&&window._kilatAktif&&!window._lastR)k.innerHTML=t||'';}
/* Pintu tunggal saat jatah habis: langsung ke daftar paket. Program referral
   dipindahkan ke Member Area agar keputusan membeli tidak bercabang. */
/* JATAH GRATIS HABIS — kartu yang tidak menyesatkan.
   Keluhan 14 Okt 2026: "saya pengen ke bab 2 tp kok yang bisa download bab 1
   melulu". Kartu lama hanya punya satu tombol menonjol, "Buka modul gratis
   saya: <Bab 1>", di atas tawaran paket — guru menekannya berulang kali dan
   selalu mendapat Bab 1. Kini kartunya:
     1. menyebut materi yang DIMINTA dan bahwa materi itu butuh paket,
     2. mendaftar ketiga modul gratis yang sudah diambil,
     3. menaruh tombol paket sebagai tombol utama; modul lama hanya tautan kecil. */
function kartuJatahHabis(x,materi){
  var daftar=(x.milikList&&x.milikList.length)?x.milikList:(x.klaim?[x.klaim]:[]);
  var mintaLain=materi&&!daftar.some(function(k){return low(k.materi||'')===low(materi);});
  var tautan=daftar.map(function(k){
    return '<li style="margin:3px 0"><a href="#" style="color:#1d6b45;font-weight:700" onclick=\'gBukaMilik('
      +JSON.stringify(k).replace(/</g,'\\u003c').replace(/'/g,'&#39;')+');return false\'>'+esc(k.materi||'')+'</a>'
      +(k.kelas?' <span style="color:#7a8a80">· Kelas '+esc(k.kelas)+'</span>':'')+'</li>';
  }).join('');
  return '<div style="text-align:left;color:#1e2a22;font-size:13px;line-height:1.55">'
    +'<b>Jatah '+(daftar.length||3)+' modul gratis Anda sudah terpakai </b>'
    +(mintaLain?'<div style="margin-top:6px">Materi <b>"'+esc(materi)+'"</b> yang Anda pilih sekarang adalah modul baru, jadi dibuka dengan paket.</div>':'')
    +'</div>'
    +panelDuaJalan(materi||'')
    +(tautan?'<div style="margin-top:10px;font-size:12px;color:#4a5a50;text-align:left">Modul gratis yang sudah Anda ambil (bisa diunduh ulang kapan saja):'
      +'<ul style="margin:4px 0 0;padding-left:18px">'+tautan+'</ul></div>':'');
}
function panelDuaJalan(materi){
  var gBtn='width:100%;box-sizing:border-box;margin:0;white-space:normal;line-height:1.35;padding:11px 12px;font-size:13.5px';
  return '<div style="background:#0d2b1f;border-radius:12px;padding:12px;margin-top:12px;color:#dfeee5;text-align:left">'
   +'<p style="font-size:13.5px;font-weight:800;color:#fff;margin:0 0 9px;text-align:center">Mau modul '+(materi?'"'+esc(materi)+'"':'baru')+' ini juga?</p>'
   +'<button class="cta" style="'+gBtn+'" onclick="trk(\'cta\',{k:\'jatahpaket\'});bukaDuaCaraDariSheet(\'paket\')"> CARA CEPAT — ambil paket, langsung terbuka<br><small style="font-weight:700">'+ringkasPaket()+'</small></button>'
   +'</div>';
}
function bukaDuaCaraDariSheet(){
  tutupSheet();
  window._tawaranBuka=true;clearTimeout(window._jaringJam);
  window._habisAlasan='akun';window._habisPesan='Pratinjau gratis akunmu sudah terpakai — aktifkan paket untuk modul berikutnya';
  pilihJalan('cepat',true);
}
/* GANTI AKUN BUKAN PINTU JATAH GRATIS BARU.

   Jatah gratis dihitung per guru & perangkat (pagar `kembar` di /api/coba),
   bukan per email. Dahulu guru yang sudah memakai jatahnya menekan "ganti
   akun", mengisi email + WA baru, lalu baru ditolak sesudah capek mengisi —
   dan penolakannya hanya teks merah kecil yang mudah terlewat, sehingga ia
   membuka-tutup lembar email berulang kali.

   Kini, bila perangkat ini pernah mengklaim gratis (gKlaim) dan bukan pemilik
   paket, kartu peringatan tampil LEBIH DULU. Ganti akun tetap boleh (misalnya
   pindah ke akun yang dipakai membeli), tetapi kartunya TIDAK menjanjikan
   jatah untuk rekan yang meminjam HP: perangkat yang sama sudah cukup untuk
   menutup pagar (BOBOT.vid = AMBANG_TUTUP di lib/sidik-guru.js), jadi semua
   akun di HP ini berbagi sisa jatah yang sama. Server tetap hakim terakhir:
   penanda lokal yang hilang hanya berarti peringatan dininya tidak muncul.

   Cara deteksinya sengaja tidak disebut — cukup "per guru & perangkat". */
function gPernahKlaimGratis(){
  var ada=false;try{ada=!!localStorage.getItem('gKlaim');}catch(e){}
  return ada;
}
function gPemilikPaket(){
  var p=punyaPaketAktif();
  try{p=p||!!localStorage.getItem('gPaket');}catch(e){}
  return p;
}
function gGantiAkun(){
  if(!ADMIN_MODUL&&gPernahKlaimGratis()&&!gPemilikPaket()){
    trk('cta',{k:'gantiakuntanya'});
    gErr('<div class="gpagar">'
      +'<p class="gp1"> Mau masuk dengan akun lain?</p>'
      +'<p>Boleh, Bapak/Ibu  Sekadar info: jatah 3 modul gratis dihitung <b>per guru dan per perangkat</b>, jadi akun baru di perangkat ini tidak menambah jatah gratisnya.</p>'
      +'<p>Modul gratis Bapak/Ibu tetap aman dan <b>bisa dibuka kapan saja</b>.</p>'
      +'<button class="cta" onclick="return gGantiAkunBatal()"> Tetap di akun saya</button>'
      +'<a href="#" class="gp2" onclick="return gGantiAkunLanjut()">Tetap ganti akun</a>'
      +'<div class="gp4">Rekan guru juga bisa mencoba gratis dari HP masing-masing.</div>'
      +'</div>');
    return false;
  }
  return gGantiAkunLanjut();
}
function gGantiAkunBatal(){
  trk('cta',{k:'gantiakunbatal'});
  gErr('');
  return false;
}
/* Akun yang dilepas diingat sebagai gAkunLama, supaya guru yang tertahan
   pagar sesudah ganti akun bisa kembali ke akunnya tanpa verifikasi ulang. */
function gGantiAkunLanjut(){
  if(GAKUN&&GAKUN.email&&GAKUN.tok){try{localStorage.setItem('gAkunLama',JSON.stringify(GAKUN));}catch(e){}}
  GAKUN={};simpanAkun();
  /* Penanda berbayar melekat pada AKUN, bukan perangkat: begitu akunnya
     dilepas, halaman SEO harus kembali memperlakukan perangkat ini sebagai
     pengunjung biasa. */
  try{localStorage.removeItem('gPaket');}catch(e){}
  trk('cta',{k:'gantiakun'});
  var R=window._lastR;
  if(R){window._noscroll=true;render(R.j,R.p,R.nama);}
  else location.reload();
  return false;
}
function gAkunLama(){
  var a=null;try{a=JSON.parse(localStorage.getItem('gAkunLama')||'null');}catch(e){a=null;}
  if(!a||!a.email||!a.tok)return null;
  if(GAKUN&&GAKUN.email&&low(GAKUN.email)===low(a.email))return null;
  return a;
}
function gAkunKembali(){
  var a=gAkunLama();
  trk('cta',{k:'kembarmilik'});
  if(!a)return false;
  GAKUN=a;simpanAkun();
  try{localStorage.removeItem('gAkunLama');}catch(e){}
  var R=window._lastR;
  if(R){window._noscroll=true;render(R.j,R.p,R.nama);}
  else location.reload();
  return false;
}
/* KENA PAGAR GANTI EMAIL — lembar penjelasan, bukan teks merah.
   Tidak menuduh (sebagian memang guru yang berbagi HP), tidak menyebut cara
   deteksinya, dan tawarannya diikat ke materi yang SEDANG dibuka — saat itulah
   guru paling ingin berkasnya. Harga lengkap tidak ditulis di sini: daftar
   paket (pilihJalan) adalah satu-satunya sumber harga. Guru yang merasa belum
   pernah memakai jatah diberi jalan ke admin. */
function kartuKembar(materi){
  trk('tawaran',{k:'kembar'});
  /* Kolom email/WA dan kalimat "GRATIS" di gerbang disembunyikan: selama
     masih terlihat, guru terus mencoba email lain — padahal di HP ini semua
     email berbagi jatah yang sama. render() menggambar ulang gerbang utuh. */
  setTimeout(function(){
    var g=$('gateBox');if(g)g.classList.add('kena-pagar');
    var e=$('gErr');if(e&&e.scrollIntoView){try{e.scrollIntoView({behavior:'smooth',block:'center'});}catch(x){}}
  },0);
  var lama=gAkunLama();
  return '<div class="gpagar">'
   +'<p class="gp1"> Maaf ya, Bapak/Ibu</p>'
   +'<p>Jatah 3 modul gratis <b>di perangkat ini sudah terpakai semua</b>. Akun dengan email lain di perangkat yang sama ikut memakai jatah itu, supaya jatah gratisnya adil untuk semua guru.</p>'
   +'<p>Kabar baiknya, modul '+(materi?'<b>"'+esc(materi)+'"</b> ':'ini ')+'<b>sudah jadi</b>. Aktifkan dengan paket dan modul ini <b>langsung terbuka atas nama Bapak/Ibu</b>: ber-kop sekolah, PDF + Word, tanpa watermark.</p>'
   +'<button class="cta" onclick="return kembarPaket()"> Ambil paket, buka modul ini sekarang<br><small style="font-weight:700">'+ringkasPaket()+'</small></button>'
   +(lama?'<button class="cta gp3" onclick="return gAkunKembali()"> Kembali ke akun saya <span style="font-weight:600">('+esc(lama.email)+')</span></button>':'')
   +'<div class="gp4">Belum pernah mengambil modul gratis? <a href="#" onclick="return kembarBantuan()">Hubungi admin</a></div>'
   +'</div>';
}
/* "mulai Rp2.000/modul di Paket 60" — diturunkan dari
   HARGA_PAKET, satu-satunya sumber harga di halaman ini. Pemilik (14 Okt 2026):
   harga dipajang "mulai Rp2.000 per modul". Paketnya selalu ikut disebut supaya
   guru tahu angka itu berlaku di paket terbesar (aturan 30 Sep 2026). */
function ringkasPaket(){
  var n=[],per='';
  try{Object.keys(HARGA_PAKET).forEach(function(k){n.push(k*10);});}catch(e){}
  n.sort(function(a,b){return a-b;});
  try{var besar=n[n.length-1];if(besar)per=rpH(Math.round(HARGA_PAKET[besar/10]/besar));}catch(e){}
  /* Daftar "10, 30, atau 60 modul" dicabut (pemilik, 14 Okt 2026): membuat
     guru bingung. Cukup harga per modul dan paketnya. */
  return 'mulai '+(per?per+'/modul di Paket '+n[n.length-1]:hargaMasuk());
}
function kembarPaket(){
  trk('cta',{k:'kembarpaket'});
  tutupSheet();
  window._tawaranBuka=true;clearTimeout(window._jaringJam);
  window._habisAlasan='kembar';window._habisPesan='Jatah gratis di perangkat ini sudah terpakai — aktifkan paket untuk membuka modul ini';
  pilihJalan('cepat',true);
  return false;
}
function kembarBantuan(){
  trk('cta',{k:'kembarbantuan'});
  var w=window.open('/kontak','_blank');if(w)w.opener=null;
  return false;
}
function gPost(body){return fetch('/api/coba',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json()});}
/* GERBANG TIDAK BOLEH BERKATA "GRATIS" KEPADA ORANG YANG SUDAH MEMBAYAR.

   Ditemukan dari panel Jejak: seorang member BERBAYAR menempuh urutan
   "modul tampil → bukaoto → klaim gratis → unduh Word". Ia memang melewati
   gerbang ini — pratinjau SELALU terkunci lebih dulu (penuh=false), gerbangnya
   digambar, baru bukaOtomatisMember() menjalankan klaim. Selama klaim itu
   berjalan (satu putaran jaringan penuh; dokumennya disusun di server) yang
   terpampang di layarnya adalah kotak bertulis "GRATIS", "(gratis)", dan
   "100% gratis". Kalau hak paketnya belum sempat terbaca, gerbang itu bahkan
   menunggu ia menekannya sendiri.

   sinkronTeksPaketAktif() sudah membetulkan btnGo, barForm, btnWord, btnPdf,
   dan infoUnduhGratis — tetapi tidak pernah menyentuh gerbang ini.

   Dua hal diperbaiki: teksnya bercabang menurut hak, dan tiap teks diberi id
   supaya dapat DITAMBAL ketika hak paket tiba SESUDAH gerbangnya digambar —
   urutan yang justru paling sering terjadi. */
/* Admin (ADMIN_EMAIL / sesi admin) berhak setara paket, jadi gerbangnya juga
   tidak boleh berkata "GRATIS" — kecuali di pratinjau tawaran admin. */
function punyaPaketAktif(){
  if(window._akunAdmin===true)return !window._pratinjauTawaranAdmin;
  return window._punyaPaket===true;
}
var GT3_GRATIS=' Buka & unduh <b>GRATIS</b> — PDF + Word, semuanya atas nama <b>{N}</b> (versi gratis). Masuk dengan Google atau isi email Anda.';
var GT3_PAKET=' <b>Paket Anda aktif</b> — PDF + Word <b>tanpa watermark</b>, semuanya atas nama <b>{N}</b>. Modul ini memakai <b>kuota paket</b> Anda, bukan jatah gratis.';
var GFOOT_GRATIS=' 100% gratis — tanpa biaya tersembunyi; email hanya untuk membuka modul.';
var GFOOT_PAKET=' Termasuk dalam paket yang sudah Anda bayar — tidak ada biaya tambahan.';
var GWAOK_GRATIS=' Nomor valid — diperlukan untuk mengunduh file gratis';
var GWAOK_PAKET=' Nomor valid — diperlukan untuk mengunduh berkasnya';
var LBLK_GRATIS=' Unduh Modul Saya<span style="display:block;font-size:11px;font-weight:700;opacity:.85">(gratis)</span>';
var LBLK_PAKET=' Unduh Modul Saya<span style="display:block;font-size:11px;font-weight:700;opacity:.85">(kuota paket)</span>';
function kartuAjakHtml(d,nama){
  var pkt=punyaPaketAktif();
  return '<div class="gajak"><b>'+(pkt?'':'')+' Modul <b>'+esc(d.materi)+'</b> siap diunduh</b>'
    +'<p>PDF + Word'+(pkt?' <b>tanpa watermark</b>':'')+', semuanya atas nama <b>'+esc((nama||'').split(',')[0])+'</b>. '
    +(pkt?'Memakai kuota paket Anda — langsung terbuka.':'Cukup email atau Google — langsung terbuka.')+'</p>'
    +'<button class="cta" style="width:100%" onclick="bukaSheet(\'kaki\')"> Unduh Modul Saya'
    +(pkt?' — PAKET AKTIF':' — GRATIS')+'</button></div>';
}
/* Hak paket kerap tiba SESUDAH gerbangnya digambar. Menggambar ulang seluruh
   gerbang akan menghapus nomor WhatsApp yang sedang diketik, jadi yang
   ditambal hanya teksnya — masing-masing sudah ber-id sejak perbaikan ini. */
function sinkronGerbangPaket(){
  if(!punyaPaketAktif())return;
  var t3=$('gT3');
  if(t3){
    var nm=(window._lastR&&window._lastR.nama)||'';
    t3.innerHTML=GT3_PAKET.replace('{N}',esc((nm||'').split(',')[0]));
  }
  var ft=$('gFoot');if(ft)ft.innerHTML=GFOOT_PAKET;
  var wo=$('gWaOk');if(wo)wo.innerHTML=GWAOK_PAKET;
  var bk=$('gBtnKode');if(bk&&!bk.disabled)bk.innerHTML=LBLK_PAKET;
  var bb=$('barKunciBtn');if(bb&&!window._penuhMode&&/GRATIS/.test(bb.textContent))bb.textContent=' Buka & Unduh Modul Saya';
  var gw2=$('gerbangWrap');
  if(gw2&&gw2.style.display!=='none'&&window._lastR&&window._lastR.p){
    var dd=(window._lastR.j&&window._lastR.j.p)||window._lastR.p;
    try{gw2.innerHTML=kartuAjakHtml(dd,(window._lastR.nama)||'');}catch(e){}
  }
}
/* SUDAH TERISI — PENGINGAT YANG MENJAWAB KEBINGUNGAN SEBENARNYA.

   Guru datang dari halaman SEO yang berjanji "Unduh Modul Ajar", lalu yang
   tiba adalah pratinjau. Terbaca di panel Jejak: banyak yang kembali ke
   halaman SEO tanpa mengunduh apa pun. Dugaan yang masuk akal — mereka mengira
   berkasnya belum jadi, atau masih harus diedit sendiri.

   Padahal tidak: nama dan sekolah yang ia ketik SUDAH tercetak di dokumennya.
   Diperiksa di penggambar halaman:
     · sampul memuat "DISUSUN OLEH" + nama, berikut kotak nama/sekolah/tahun;
     · kop tiap halaman isi memuat nama sekolahnya;
     · tabel identitas memuat baris "Penyusun".

   Karena itu pengingat ini menyebut DATA ASLI yang barusan ia ketik, bukan
   kalimat umum. Yang umum ("modul atas nama Anda") sudah ada di gt1 dan
   terbukti tidak cukup; yang menyebut nama sekolahnya sendiri jauh lebih sulit
   diabaikan.

   TIDAK MENGARANG. Bila sekolahnya belum terisi, bagian itu tidak dicetak.
   Bila guru memilih "tanpa kop", kalimatnya berubah — di mode itu kop memang
   tidak tercetak pada halaman isi, dan hanya sampulnya yang membawa identitas. */
function sudahTerisiHtml(nama){
  var sek='';
  try{ sek=sekolahLengkap()||''; }catch(e){}
  var ta=window._lastTa||'';
  var pakaiKop=window._pakaiKop!==false;
  var butir=[];
  if(sek) butir.push((pakaiKop?'Ber-kop ':'Sekolah ')+'<b>'+esc(sek)+'</b>');
  if(nama) butir.push('penyusun <b>'+esc(nama)+'</b>');
  if(ta) butir.push('T.P. '+esc(ta));
  if(!butir.length) return '';
  return '<div class="gterisi">\u2705 '+butir.join(' \u00b7 ')+
    ' \u2014 <b>sudah tercetak di dokumennya</b>'+
    (pakaiKop?'':' (sampul; halaman isi tanpa kop sesuai pilihan Anda)')+
    '. Tidak perlu diketik ulang.</div>';
}
function gerbangHtml(d,nama,haf){
  var pkt=punyaPaketAktif();
  var pk=13+(haf&&haf.length?Math.ceil(haf.length*1.5):0);
  var kolomWa='';   // WA tidak diminta di lembar unduh — lihat catatan di bawah
  /* WA TIDAK DIMINTA saat mengunduh (pemilik, 3 Des 2026: "WhatsApp
     ditiadakan saat download — nanti pas mau bayar baru diminta"). Nomor WA
     diminta di kotak bayar (mintaEmailBayar); kolomnya tidak tampil di sini. */
  var langkah=GAKUN.tok
    ? kolomWa+'<div class="glangkah"><button class="cta" style="width:100%" id="gBtnBuka" onclick="gJalankanKlaim()"> Buka &amp; Unduh Modul Saya <span style="font-weight:600">('+esc(GAKUN.email||'akun tersimpan')+')</span></button></div>'
     +'<div class="gganti" style="text-align:center;font-size:11.5px;margin-top:8px"><a href="#" onclick="return gGantiAkun()" style="color:#4a7a5e;font-weight:700">Bukan email Anda? Ganti akun</a></div>'
    /* GMAIL JALAN UTAMA (pemilik, 3 Des 2026): tombol Google satu ketukan.
       Email selain Gmail TIDAK disejajarkan (dua pilihan setara membingungkan)
       — ia ada di balik kotak "Tidak pakai Gmail? Ketik email lain". Bila
       Google tidak tersedia (peramban aplikasi, Google belum aktif), kolom
       email langsung tampil apa adanya — kelas g-ada dipasang gInitGoogle. */
    : '<div id="gGoogleWrap" style="display:none;margin-top:10px"><div id="gBtnG"></div><div class="gsatu">Pakai Gmail? Cukup satu ketukan</div></div>'
     +'<button type="button" id="gLainBtn" onclick="gBukaEmailLain()">️ Tidak pakai Gmail? <u>Ketik email lain</u></button>'
     +'<div class="glangkah" id="gs1"><b class="glain-j">️ Email selain Gmail</b><input type="email" id="gEmailIn" autocomplete="email" placeholder="Email aktif Anda" value="'+esc(GAKUN.email||'')+'"><button class="cta" id="gBtnKode" onclick="gMasukEmail()">'+(pkt?LBLK_PAKET:LBLK_GRATIS)+'</button></div>'
     +kolomWa
     +'<div class="glangkah" id="gs2" style="display:none"><input inputmode="numeric" maxlength="6" id="gKodeIn" placeholder="Kode 6 digit dari email"><button class="cta" id="gBtnVerif" onclick="gVerif()"> Unduh Modul Saya</button><div class="ghint">Kode terkirim ke email — cek juga folder Spam/Promosi.</div></div>';
  var rapi=!!window._seoRapi&&!pkt;
  return '<div class="gatebox" id="gateBox">'
   /* Mode rapi (pendatang SEO): peta langkah yang sama dengan halaman SEO &
      borang — guru tahu inilah langkah TERAKHIR, bukan langkah baru. */
   +(rapi?'<div class="gjejak"><span class="ok">✓ Pilih modul</span><i></i><span class="ok">✓ Nama &amp; sekolah</span><i></i><span class="kini">② Unduh</span></div>'
     +'<div class="gt1">Langkah terakhir: unduh modul <b>'+esc(d.materi)+'</b></div>'
     :'<div class="gt1"> Modul <b>'+esc(d.materi)+'</b> atas nama <b>'+esc(nama)+'</b> sudah jadi!</div>')
   /* Ditaruh TEPAT sesudah judul dan SEBELUM daftar isi yang panjang: guru yang
      menekan Kembali karena mengira berkasnya belum jadi harus membacanya lebih
      dulu, bukan sesudah delapan baris rincian. */
   +sudahTerisiHtml(nama)
   +'<div class="gt2"><b>Lengkap sesuai rumus 8-3-3-4:</b> identitas ber-kop · identifikasi materi 4 dimensi pengetahuan · desain pembelajaran (4 kerangka + lintas disiplin ilmu) · <b>'+normKeg(d).length+' pertemuan rinci — tiap pertemuan lengkap dengan model, tujuan, dan alokasi menit per tahapan</b> · LKPD · bank soal + kunci · ATP · bahan ajar · glosarium'+(haf&&haf.length?' · teks Al-Qur’an mushaf terverifikasi':'')+' — <span id="pkHal">±'+pk+'</span> halaman siap cetak</div>'
   +(rapi?'<div class="gkenapa2" id="gT3"> <b>Kenapa perlu email?</b> Supaya modul tersimpan di akun Anda dan bisa diunduh ulang kapan saja.</div>'
     :'<div class="gt3" id="gT3">'+(pkt?GT3_PAKET:GT3_GRATIS).replace('{N}',esc((nama||'').split(',')[0]))+'</div>')
   +langkah
   +'<div class="gerr" id="gErr"></div>'
   +(rapi?'<div class="gkenapa"> Email tidak tercetak di modul.</div>':'')
   +'<div id="gFoot" style="text-align:center;font-size:11.5px;color:#7a8a80;margin-top:10px">'+(pkt?GFOOT_PAKET:GFOOT_GRATIS)+'</div>'
   +'</div>';
}
/* (Tanya-jawab gerbang DIHAPUS 5 Agu malam — uji lapangan: pembacanya banyak,
   klaimnya berhenti. Keraguan dijawab satu baris statis "100% gratis" di dalam
   kotak; kendala teknis ditangani lembar minta-WA & jembatan Chrome.) */
/* WA wajib di gerbang unduhan gratis. Nomor valid disimpan dan dikirim saat
   klaim; server tetap memvalidasinya agar gerbang tidak dapat dilewati. */
function gWaCek(el){
  var d=waSah(el.value||''), ok=$('gWaOk');
  el.style.borderColor=d?'#1faa5c':'#d5ccb0';
  if(ok)ok.style.display=d?'block':'none';
  GAKUN.wa=d||'';try{simpanAkun();}catch(e){}
}
function waSah(v){
  var d=(v||'').replace(/\D/g,'');
  if(d.charAt(0)==='0')d='62'+d.slice(1);else if(d.charAt(0)==='8')d='62'+d;
  return (d.slice(0,2)==='62'&&d.length>=10&&d.length<=15)?d:'';
}
/* ===== JEMBATAN WEBVIEW → CHROME =====
   Browser tempelan FB/IG/TikTok tidak bisa menyimpan blob (unduh Word diam
   tanpa jejak) dan tidak membuka dialog cetak (unduh PDF mati). Alih-alih
   membiarkan tombol gagal diam-diam, unduhan DITAHAN dan guru diarahkan
   membuka /modul di browser sungguhan lewat tautan yang MEMBAWA SESINYA
   (email+token+identitas modul+WA) — di Chrome modulnya langsung terbuka
   lagi tanpa mengetik apa pun, tinggal tekan unduh. */
function sambungLink(jenis){
  /* identitas modul: dari klaim, atau dari hasil yang sedang tampil bila klaim
     belum sempat tersimpan — tautan tak boleh pernah berangkat tanpa materi,
     karena materi itulah kunci pembuka otomatis di browser tujuan.
     `dl` membawa NIAT guru (word/pdf) supaya di browser tujuan berkasnya
     langsung diunduh, bukan cuma modulnya yang terbuka. */
  var p=(GKLAIM&&GKLAIM.p)||(window._lastR&&window._lastR.p)||{};
  var muat={j:p.jenjang||'',mp:p.mapel||'',k:p.kelas||'',m:p.materi||'',s:sekolahLengkap()||''};
  var b64='';try{b64=btoa(unescape(encodeURIComponent(JSON.stringify(muat))));}catch(e){}
  return 'https://yulianto.com/modul?e='+encodeURIComponent(GAKUN.email||'')
    +'&tok='+encodeURIComponent(GAKUN.tok||'')
    +'&n='+encodeURIComponent((GKLAIM&&GKLAIM.nama)||'')
    +(GAKUN.wa?'&w='+encodeURIComponent(GAKUN.wa):'')
    +(jenis?'&dl='+encodeURIComponent(jenis):'')
    +'&buka='+encodeURIComponent(b64);
}
function bukaDiChrome(jenis){
  if(!diWebview())return false;
  if(!(GAKUN.email&&GAKUN.tok))return false; // tanpa sesi tak bisa dijembatani → biarkan alur lama mencoba
  var ada=$('wvSheet');if(ada)ada.remove();
  trk('cta',{k:'wvhalang',j:jenis});
  var u=sambungLink(jenis);
  var intent='intent://'+u.replace(/^https:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(u)+';end';
  var android=/android/i.test(navigator.userAgent||'');
  var d=document.createElement('div');d.id='wvSheet';
  /* SATU jalan utama saja. Android: tombol besar pindah ke Chrome — di sana
     modulnya terbuka sendiri dan berkasnya langsung terunduh. Salin-tautan
     turun jadi tautan teks kecil (jaring pengaman bila Chrome tak terpasang),
     sebab banyak guru menyalin lalu tak tahu harus ditempel ke mana.
     iPhone: intent:// tidak berlaku, jadi di sana salin-tautan tetap jalan utama. */
  d.innerHTML='<div class="wmKotak"><div class="wmJudul"> Berkasnya siap — tinggal 1 ketukan</div>'
   +'<div class="wmTeks">Browser di dalam aplikasi (Facebook/Instagram) <b>tidak bisa menyimpan file</b>. Ketuk tombol di bawah — modul atas nama <b>'+esc(((GKLAIM&&GKLAIM.nama)||'Anda').split(',')[0])+'</b> terbuka lagi <b>tanpa mengetik ulang</b>, lalu berkasnya <b>langsung terunduh</b>.</div>'
   +(android
      ? '<a class="cta utama" style="display:block;text-align:center;text-decoration:none" href="'+intent.replace(/"/g,'&quot;')+'" onclick="trk(\'cta\',{k:\'wvbuka\'})"> Buka di Chrome &amp; unduh<small>otomatis — tak perlu salin-tempel</small></a>'
        +'<div class="wmTeks" style="margin-top:9px">Chrome tidak terbuka? <a href="#" id="wvSalin" style="color:#128C4B;font-weight:800;text-decoration:underline">salin tautannya</a>, lalu tempel di browser HP.</div>'
      : '<button class="cta utama" style="width:100%" id="wvSalin"> Salin tautan modulku</button>'
        +'<div class="wmTeks" style="margin-top:8px">Lalu buka <b>Safari</b> &rarr; tempel di kolom alamat. Bisa juga ketuk <b>⋯</b> di pojok kanan &rarr; <b>“Buka di browser”</b>.</div>')
   +'<div class="wmBatal" onclick="document.getElementById(\'wvSheet\').remove()">nanti saja</div></div>';
  document.body.appendChild(d);
  $('wvSalin').onclick=function(){
    trk('cta',{k:'wvsalin'});
    var ok=false;
    try{var t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();ok=document.execCommand('copy');t.remove();}catch(e){}
    if(!ok&&navigator.clipboard){try{navigator.clipboard.writeText(u);ok=true;}catch(e2){}}
    this.textContent=ok?' tersalin — tempel di kolom alamat browser':'salin tautannya';
    if(!ok)this.textContent='gagal menyalin — tekan lama tautan ini';
  };
  return true;
}
/* User lama yang klaimnya tersimpan tanpa WA: diminta sekali saat menekan
   tombol unduh — setelah tersimpan, unduhan langsung berlanjut. */
var WA_WAJIB_UNDUH=false;
function pastikanWaUnduh(lanjut){
  /* WA tidak lagi menjadi syarat unduh gratis (pemilik, 3 Des 2026) — nomor
     diminta saat bayar paket. Lembar di bawah ini tidak dipakai lagi. */
  if(!WA_WAJIB_UNDUH)return true;
  /* Nomor WA adalah gerbang tier gratis, bukan syarat menerima barang yang
     telah dibayar. Member berbayar harus selalu bisa langsung mengunduh. */
  if(window._punyaPaket&&window._akunAdmin!==true)return true;
  if(waSah(GAKUN.wa||''))return true;
  var ada=$('waMinta');if(ada)ada.remove();
  var d=document.createElement('div');d.id='waMinta';
  d.innerHTML='<div class="wmKotak"><div class="wmJudul"> Satu langkah kecil lagi</div>'
   +'<div class="wmTeks">Isi No. WhatsApp aktif untuk melanjutkan unduhan — dipakai untuk pengiriman &amp; bantuan bila berkasnya bermasalah.</div>'
   +'<input inputmode="tel" id="wmIn" placeholder="Contoh: 0812xxxxxxxx" oninput="wmCek(this)">'
   +'<div class="wmErr" id="wmErr"></div>'
   +'<button class="cta" style="width:100%;margin-top:8px" id="wmBtn"> Simpan &amp; Lanjut Unduh</button>'
   +'<div class="wmBatal" onclick="document.getElementById(\'waMinta\').remove()">kembali</div></div>';
  document.body.appendChild(d);
  window.wmCek=function(el){
    var d=waSah(el.value||''), e=$('wmErr');
    el.classList.toggle('waok',!!d);
    if(e)e.innerHTML=d?'<span style="color:#1e7a46;font-weight:800"> Nomor benar — tekan tombol untuk lanjut unduh.</span>'
      :((el.value||'').trim()?'Tulis seperti <b>0812xxxxxxxx</b> — angka saja, 10–15 digit.':'');
  };
  $('wmBtn').onclick=function(){
    var v=waSah(($('wmIn')||{}).value||'');
    if(!v){$('wmErr').textContent='Nomor belum valid — tulis seperti 0812xxxxxxxx ya.';return;}
    GAKUN.wa=v;simpanAkun();trk('cta',{k:'waisi'});
    d.remove();lanjut();
  };
  try{$('wmIn').focus();}catch(e){}
  return false;
}
var _gsiSiap=false,_gcid=null;
// browser dalam-aplikasi (FB/IG/Line/TikTok) = webview → Google memblokir OAuth
// di sana (403 disallowed_useragent). Tombol Google disembunyikan, jalur kode
// email (yang selalu jalan di webview) jadi satu-satunya yang tampil.
function diWebview(){return /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|TikTok|MicroMessenger/i.test(navigator.userAgent||'');}
function gInitGoogle(wid,bid){
  var w=$(wid||'gGoogleWrap');if(!w)return;
  if(diWebview())return;
  var pasang=function(){
    try{
      google.accounts.id.initialize({client_id:_gcid,callback:gGoogleCb,ux_mode:'popup',use_fedcm_for_prompt:true});
      google.accounts.id.renderButton($(bid||'gBtnG'),{theme:bid?'outline':'filled_blue',   /* lembar unduh: biru penuh supaya mencolok */
        size:'large',shape:'pill',text:'continue_with',locale:'id',width:260});
      w.style.display='';
      /* Gmail jalan utama: kolom email disimpan di balik kotak "email lain" */
      var gbx=w.closest&&w.closest('#gateBox');if(gbx)gbx.classList.add('g-ada');
      /* POPUP AKUN GOOGLE OTOMATIS (One Tap) — sekali per halaman, hanya saat
         lembar unduh terbuka dan guru belum masuk. Google sendiri menahan
         popup ini bila guru pernah menutupnya (jeda bertingkat). */
      if(gbx&&!GAKUN.tok&&!window._oneTapSudah&&document.body.classList.contains('sheet-on')){
        window._oneTapSudah=1;try{google.accounts.id.prompt();trk('lihat',{t:'onetap'});}catch(e){}
      }
    }catch(e){}
  };
  if(_gsiSiap&&_gcid){pasang();return;}
  fetch('/api/coba?cfg=1').then(function(r){return r.json()}).then(function(c){
    _gcid=c&&c.gcid;if(!_gcid)return; // Google belum diaktifkan → jalur email saja
    if(window.google&&window.google.accounts){_gsiSiap=true;pasang();return;}
    var sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;
    sc.onload=function(){_gsiSiap=true;pasang();};
    document.head.appendChild(sc);
  }).catch(function(){});
}
function gBukaEmailLain(){
  var gb=$('gateBox');if(gb)gb.classList.add('g-lain');
  trk('cta',{k:'emaillain'});
  var em=$('gEmailIn');if(em){try{em.focus();}catch(e){}}
}
function gGoogleCb(resp){
  if(!resp||!resp.credential){gErr('Login Google dibatalkan.');return;}
  window._unduhOto=true;   // berhasil masuk → Word langsung diunduh (gJalankanKlaim)
  gErr(' Memverifikasi akun Google…');trk('ggoogle',{});
  gPost({op:'google',cred:resp.credential,vid:VID}).then(function(x){
    if(!x.ok){trk('galat',{p:'google: '+String(x.error||'ditolak').slice(0,60)});gErr(esc(x.error||'Gagal — pakai kode email ya.'));return;}
    trk('ggoogleok',{});
    // ditimpa per kunci, bukan diganti seluruhnya — kalau diganti, nomor WA
    // yang sudah tersimpan ikut hilang begitu pembeli masuk lewat Google
    GAKUN.email=x.email;GAKUN.tok=x.tok;simpanAkun();
    /* Kartu Kilat: masuk Google terjadi SEBELUM modul disusun — cukup simpan
       akunnya; klaim berjalan sendiri sesudah modul tampil. */
    if(window._kilatAktif&&!window._lastR){gErr('');kilatSegar();return;}
    gJalankanKlaim();
  }).catch(function(){trk('galat',{p:'google: koneksi'});gErr('Gagal terhubung — coba lagi.');});
}
function gKirimKode(){
  var em=(($('gEmailIn')||{}).value||'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){gErr('Isi alamat email yang valid ya.');return;}
  var b=$('gBtnKode');b.disabled=true;b.textContent=' Mengirim…';trk('gkode',{});
  gPost({op:'kode',email:em,vid:VID}).then(function(x){
    b.disabled=false;b.textContent=' Kirim Ulang Kode';
    if(!x.ok){gErr(esc(x.error||'Gagal mengirim — coba lagi.'));return;}
    GAKUN.email=em;simpanAkun();
    // pesan konteks (mis. "modul di perangkat lain") dipertahankan bila ada
    gErr(window._pesanKode?(' '+esc(window._pesanKode)):'');window._pesanKode=null;
    $('gs2').style.display='';var k=$('gKodeIn');if(k)k.focus();
  }).catch(function(){b.disabled=false;b.textContent=' Kirim Ulang Kode';gErr('Gagal terhubung — coba lagi.');});
}
/* jalur email SATU langkah: ketik email → klaim langsung (tanpa kode).
   Kode hanya diminta server bila email itu sudah punya modul di perangkat lain. */
/* Dipakai saat tombol dipulihkan sesudah galat — ikut mengikuti hak. */
function lblUnduhKini(){ return punyaPaketAktif()?LBLK_PAKET:LBLK_GRATIS; }
function gMasukEmail(){
  var em=(($('gEmailIn')||{}).value||'').trim().toLowerCase();
  if(em&&window.EmailBenar){em=EmailBenar.periksa(em);try{$('gEmailIn').value=em;}catch(e){}}   // salah ketik domain
  if(!/^\S+@\S+\.\S+$/.test(em)){gErr('Tulis alamat email yang valid ya.');try{$('gEmailIn').focus();}catch(e){}return;}
  GAKUN.email=em;simpanAkun();gErr('');window._unduhOto=true;
  var btn=$('gBtnKode');if(btn){btn.disabled=true;btn.innerHTML=' Membuka…';}
  gJalankanKlaim();
}
function gVerif(){
  var kode=(($('gKodeIn')||{}).value||'').replace(/\D/g,'');
  if(kode.length<6){gErr('Masukkan kode 6 digit dari email ya.');return;}
  var b=$('gBtnVerif');b.disabled=true;b.textContent='…';
  gPost({op:'verif',email:GAKUN.email,kode:kode}).then(function(x){
    b.disabled=false;b.textContent=' Unduh Modul Saya';
    if(!x.ok){gErr(esc(x.error||'Kode salah.'));return;}
    GAKUN.tok=x.tok;simpanAkun();trk('gverif',{});
    window._unduhOto=true;gJalankanKlaim();
  }).catch(function(){b.disabled=false;b.textContent=' Unduh Modul Saya';gErr('Gagal terhubung — coba lagi.');});
}
/* Tombol email/buka dikembalikan ke keadaan siap ditekan. Dipanggil di setiap
   jalan keluar yang berhenti SEBELUM permintaan klaim dikirim — dulu jalan
   itu membiarkan tombol email membeku di " Membuka…" (disabled), sehingga
   guru yang lupa nomor WhatsApp tidak bisa mencoba lagi tanpa memuat ulang. */
function gTombolSiap(){
  var b=$('gBtnKode');if(b){b.disabled=false;b.innerHTML=lblUnduhKini();}
  var bb=$('gBtnBuka');if(bb)bb.disabled=false;
}
/* Gerbang dibangun sekali saat hasil dirender. Sesudah guru masuk (Google atau
   kode email) tampilannya harus ikut berganti ke "sudah masuk": kolom WA +
   tombol "Buka Modul Saya (email)". Tanpa ini ia terus melihat tombol Google
   dan kolom email kosong, mengira belum masuk, lalu menutup lembar — pola
   yang tercatat di jejak admin: masuk Google → buka lembar berulang kali. */
function gSegarkanGerbang(){
  var R=window._lastR,si=$('sheetIsi');
  if(!R||!si||!si.innerHTML||!GAKUN.tok||$('gBtnBuka'))return;
  si.innerHTML=gerbangHtml(R.j,R.nama,(R.j&&R.j.hafalan)||[]);
}
function gJalankanKlaim(){
  var R=window._lastR;if(!R){gTombolSiap();gErr('Susun dulu modulnya ya.');return;}
  var wa=waSah((($('gWaIn')||{}).value)||GAKUN.wa||'');   // WA tidak wajib lagi — dikirim bila sudah tersimpan
  if(wa){GAKUN.wa=wa;simpanAkun();}
  gErr(' Membuka modul lengkap…');trk('gklaim',{});
  var p=R.p,oto=!!window._bukaOtoJalan;window._klaimTerkirim=true;
  /* plus: lampiran Lengkap+ ikut ke berkas unduhan bila guru mencentangnya
     atau hasil yang sedang tampil memang Lengkap+ (server hanya menurutinya
     untuk pembeli). Tanpa ini klaim menyerahkan modul premium biasa. */
  gPost({op:'klaim',email:GAKUN.email,tok:GAKUN.tok,atok:TOKA,kunci:KUNCI,nama:R.nama,sekolah:sekolahLengkap(),wa:GAKUN.wa||'',
    plus:plusPilih()||!!(R.j&&R.j.p&&R.j.p.tier==='lengkap_plus'),
    jp:jpPilih(),dimensi:dimensiPilihK(),isi:isiBukuK(),pert:p.pert||pertPilih(),model:modelPilihK(),catatan:(($('fCatatan')||{}).value||'').trim(),bebas:bebasMateri(),ref:REFBY||'',
    jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,semester:p.semester,materi:p.materi,bab:p.bab||'',hambatan:p.hambatan||'',vid:VID,fp:FP,versi:window._versiModul||''})
  .then(function(x){
    var btn=$('gBtnKode');if(btn){btn.disabled=false;btn.innerHTML=lblUnduhKini();}
    if(oto)tandaiBukaOto(false);
    if(!x.ok){
      /* klaim otomatis gagal: pesan galat ditulis di lembar unduh, jadi lembarnya dibuka
         lebih dulu — tanpa ini pembeli tidak melihat apa pun dan tidak tahu harus apa */
      if(x.pemeliharaan){try{tutupSheet();}catch(e){}tampilPemeliharaan(x.error,true);return;}
      if(oto){try{bukaSheet('otogagal');}catch(e){}}
      if(x.cooldown){tutupSheet();tampilCooldown(x.cooldownUntil,x.sisaGratis);return;}
      if(x.butuhKode){window._pesanKode=x.error||'Masukkan kode dari email ya.';gKirimKode();return;}
      if(x.kreditHabis){tutupSheet();trk('tawaran',{k:'kuotahabis',m:p.materi});kuotaHabisSaatSusun(p,x);return;}
      if(/Sesi kedaluwarsa/i.test(x.error||'')){GAKUN.tok='';simpanAkun();window._noscroll=true;render(R.j,R.p,R.nama);gErr('Sesi habis — kirim kode baru ya.');return;}
      /* JATAH TERPAKAI bukan jalan buntu: selain tombol buka-milik, WAJIB
         tampil dua jalan untuk modul kedua — paket & ajak teman. Peringatan
         polos = guru yang sudah berniat pergi tanpa pernah melihat tawaran. */
      if(x.klaim){gErr(kartuJatahHabis(x,(R.p&&R.p.materi)||''));return;}
      if(x.kembar){gErr(kartuKembar((R.p&&R.p.materi)||''));return;}
      /* kuota gratis harian penuh → BUKAN jalan buntu: pembeli paket tembus
         antrean, jadi tawarkan paketnya persis di momen guru paling ingin
         file-nya. Tanpa ini pengunjung hanya membaca "coba besok" lalu hilang. */
      if(x.kuota){
        trk('tawaran',{k:'kuota'});
        gErr(esc(x.error)
          +'<div style="background:#fff8ea;border:1.5px dashed #C9A227;border-radius:10px;padding:10px 12px;margin-top:10px;color:#1e2a22;font-size:12.5px;line-height:1.55"><b>Tidak mau menunggu?</b> Pemilik paket <b>bebas antrean</b> — modul ini langsung terbuka sekarang.</div>'
          +'<button class="cta" style="width:100%;margin-top:8px" onclick="trk(\'cta\',{k:\'kuotapaket\'});tutupSheet();window._tawaranBuka=true;window._habisAlasan=\'kuota\';window._habisPesan=\'Kuota gratis hari ini penuh — pembeli paket bebas antrean\';pilihJalan(\'cepat\',true)"> Buka SEKARANG dengan paket — mulai '+hargaTermurahPerModul()+'/modul di Paket 60</button>'
          +'<div style="text-align:center;font-size:11.5px;color:#7a8a80;margin-top:6px">Atau kembali besok — kuota gratisnya terisi lagi, modulmu tetap tersimpan.</div>');
        return;
      }
      /* Mesin penuh sudah dicoba dan tetap gagal: jangan tinggalkan guru
         dengan peringatan polos — tawarkan dua jalan yang sudah tersedia. */
      if(x.mesinMentok){trk('tawaran',{k:'mesinmentok'});
        gErr(esc(x.error)+panelDuaJalan((R.p&&R.p.materi)||''));return;}
      gErr(esc(x.error||'Gagal — coba lagi.'));return;
    }
    if(x.tok){GAKUN.tok=x.tok;simpanAkun();}
    if(x.admin===true)window._akunAdmin=true;
    /* Server tahu lebih dulu bahwa penuntut ini pembeli. Ditandai SEKARANG,
       sebelum jawaban /api/akun tiba — kalau menunggu, tawaran paket sempat
       menyodok orang yang sudah membayar (terlihat nyata di panel Jejak:
       "unduh PDF → tawaran paket") dan halaman jejak yulianto.com ikut
       menempel di berkasnya. */
    /* jawaban klaim membawa status bayar dari server → status paket sudah TERBACA
       (guru yang baru masuk akun di halaman ini tidak punya cek /api/akun berjalan) */
    if(typeof x.berbayar==='boolean')window._cekHakPaket=true;
    if(x.berbayar===true&&window._akunAdmin!==true){try{tandaiPaket();}catch(e){}}
    if(x.bonusDipakai){window._refInfo=null;window._refBonusSiap=false;}
    if(x.kredit){var kn=$('jatahNote');if(kn){kn.style.display='block';kn.innerHTML=' Kuota modul tersisa: <b>'+x.kredit.sisa+' dari '+x.kredit.total+'</b>. Buka dan unduh ulang modul ini tidak memakai kuota lagi.';}}
    if(typeof x.sisaGratis==='number')window._sisaGratis=x.sisaGratis;
    if(x.cooldownUntil)window._cooldownUntil=Number(x.cooldownUntil);
    GKLAIM={p:{jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,semester:p.semester,materi:p.materi},dok:x.dok,nama:R.nama,t:Date.now(),sisa:x.sisaGratis,pdfSaja:!!x.pdfSaja,urutGratis:Number(x.urutGratis)||0,nextFreeAt:Number(x.cooldownUntil)||0,slug:x.slug||''};
    window._klaimUntuk=R.j;   // klaim ini milik pratinjau yang sedang tampil — lihat klaimSesuai
    if(x.perbaikan)catatInfoPb(p,x.perbaikan);
    window._urlModul=x.slug?'https://www.yulianto.com/modul/'+x.slug:'';
    try{localStorage.setItem('gKlaim',JSON.stringify(GKLAIM));}catch(e){}
    /* PENANDA HAK IKUT DIKIRIM. Endpoint klaim melayani DUA hal sekaligus:
       jatah gratis dan kuota paket. Tanpa penanda ini jejak admin mencetak
       " klaim gratis" untuk pembeli yang sebenarnya memakai kuota paketnya
       sendiri — dan angka corong "N klaim gratis" ikut menggelembung oleh
       pembukaan berbayar. */
    trk('gklaimok',Object.assign({m:p.materi},x.berbayar===true?{b:1}:{},x.pdfSaja?{pdf:1}:{},Number(x.urutGratis)>0?{u:Number(x.urutGratis)}:{},x.wordKarena?{wk:String(x.wordKarena).slice(0,12)}:{}));
    window._noscroll=true;render(R.j,p,R.nama);
    /* UNDUH OTOMATIS sesudah masuk (pemilik, 3 Des 2026: "saat user berhasil
       login gmail proses download langsung jalan"). Hanya bila guru sendiri
       baru saja menekan masuk (Google / email / kode) — bukan pembukaan
       otomatis pembeli — dan Word memang boleh diunduh. Peramban aplikasi
       (FB/IG/TikTok) dilewati: di sana unduhan harus lewat Chrome. Kotak
       "siap" tetap tampil dengan tombol cadangan bila berkasnya tertahan. */
    var wOto=!!window._unduhOto&&!oto;window._unduhOto=false;
    try{if(wOto&&(diWebview()||wordTerkunci()))wOto=false;}catch(e){wOto=false;}
    window._wordOto=wOto;
    lembarSiapUnduh(p.materi);
    window._wordOto=false;
    if(wOto)setTimeout(function(){trk('cta',{k:'wordoto'});try{unduhWord($('btnWord'));}catch(e){}},250);
  }).catch(function(){
    if(oto){tandaiBukaOto(false);try{bukaSheet('otogagal');}catch(e){}}
    gErr('Gagal terhubung — coba lagi.');
  });
}
/* BUKA DI LAPTOP "TERUS MUTER" (guru Paket 60, 14 Nov 2026: di HP cepat, di
   laptop tidak pernah terbuka). gPost tidak punya batas waktu — bila satu
   permintaan macet di jalan (WiFi sekolah, antivirus yang memeriksa HTTPS,
   sambungan laptop yang tertidur), layar menunggu selamanya tanpa kabar.
   Kini: tiap percobaan dibatasi waktunya, gagal sekali → dicoba ulang
   otomatis, gagal lagi → pesan jelas + tombol "Coba lagi". Buka ulang modul
   milik aman diulang: kuota tidak terpakai dua kali (statusKredit → sudah). */
function gPostBatas(body,ms){
  var ac=null;try{ac=new AbortController();}catch(e){}
  var tm;
  var habis=new Promise(function(_,tolak){tm=setTimeout(function(){try{if(ac)ac.abort();}catch(e){}var g=new Error('habis');g.habis=1;tolak(g);},ms);});
  var minta=fetch('/api/coba',Object.assign({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},ac?{signal:ac.signal}:{})).then(function(r){return r.json();});
  return Promise.race([minta,habis]).then(function(x){clearTimeout(tm);return x;},function(e){clearTimeout(tm);throw e;});
}
function gBukaGagal(k,selesai,alasan){
  window._bukaRakGagal=true;
  try{trk('bukams',{ms:Date.now()-(window._bukaT0||Date.now()),ok:0,rak:window._dariRak?1:0,gagal:alasan});}catch(e){}
  try{layarTutup(false);}catch(e){}
  var kotak=$('bukaGagal');
  if(!kotak){kotak=document.createElement('div');kotak.id='bukaGagal';kotak.setAttribute('role','alert');
    kotak.style.cssText='position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:99999;width:min(92vw,420px);background:#fff;border:2px solid #0B3D2E;border-radius:16px;padding:18px 18px 16px;box-shadow:0 18px 50px rgba(0,0,0,.25);font:14px/1.5 Poppins,Arial,sans-serif;color:#1d2b24;text-align:center';
    document.body.appendChild(kotak);}
  kotak.innerHTML='<div style="font-size:28px"></div><b style="display:block;font-size:15.5px;margin:4px 0 6px">Modul belum terambil</b>'
    +'Sambungan internet di perangkat ini sedang lambat atau terputus. Modul Anda <b>aman tersimpan</b> dan kuota <b>tidak terpakai lagi</b>.'
    +'<div style="display:flex;gap:8px;justify-content:center;margin-top:13px;flex-wrap:wrap">'
    +'<button type="button" id="bukaGagalUlang" style="background:#0B3D2E;color:#FFD976;border:0;border-radius:11px;padding:10px 16px;font-weight:800;cursor:pointer"> Coba lagi</button>'
    +'<button type="button" id="bukaGagalTutup" style="background:#fff;color:#0B3D2E;border:1.5px solid #0B3D2E;border-radius:11px;padding:10px 14px;font-weight:700;cursor:pointer">Tutup</button></div>'
    +'<div style="font-size:11.5px;color:#5a6a60;margin-top:9px">Bila tetap gagal: muat ulang halaman, atau coba jaringan lain (mis. hotspot HP).</div>';
  kotak.style.display='block';
  $('bukaGagalTutup').onclick=function(){kotak.style.display='none';};
  $('bukaGagalUlang').onclick=function(){kotak.style.display='none';window._bukaRakGagal=false;
    if(window._dariRak&&window._pRak){try{layarBuka($('fNama').value||'Bapak/Ibu Guru',window._pRak,'Mengambil modul dari rak Anda…');}catch(e){}}
    gBukaMilik(k,selesai);};
  gErr('️ Modul belum terambil — sambungan lambat. Tekan "Coba lagi".');
  if(selesai)selesai(false);
}
function gBukaMilik(k,selesai){
  var R=window._lastR||{};var nama=R.nama||($('fNama').value||'Guru');
  gErr(' Mengambil modul milikmu…');
  var t0=Date.now();window._bukaT0=t0;
  var badan={op:'klaim',email:GAKUN.email,tok:GAKUN.tok,atok:TOKA,kunci:KUNCI,nama:nama,sekolah:sekolahLengkap(),wa:GAKUN.wa||'',
    jenjang:k.jenjang,mapel:k.mapel,kelas:k.kelas,semester:k.semester||'',materi:k.materi,model:modelPilihK(),vid:VID,dimensi:dimensiPilihK(),isi:isiBukuK(),catatan:catatanK(),fp:FP,ref:REFBY||'',versi:window._versiModul||'',bukaUlang:1};
  gPostBatas(badan,35000).catch(function(e){
    /* percobaan kedua: sambungan baru, waktu lebih longgar */
    try{var ls=$('lSub');if(ls&&$('layar').style.display==='block')ls.textContent='Sambungan lambat — mencoba lagi…';}catch(e2){}
    gErr(' Sambungan lambat — mencoba lagi…');
    return gPostBatas(badan,50000);
  })
  .then(function(x){
    /* lama buka ulang (ms) terekam → keluhan "lama kebuka" dapat diukur di admin */
    try{trk('bukams',{ms:Date.now()-t0,ok:x&&x.ok?1:0,rak:window._dariRak?1:0});}catch(e){}
    if(!x.ok){
      if(x.butuhKode){window._pesanKode=x.error||'Masukkan kode dari email ya.';gKirimKode();return;}
      gErr(esc(x.error||'Gagal.'));if(selesai)selesai(false);return;
    }
    if(x.tok){GAKUN.tok=x.tok;simpanAkun();}
    if(x.admin===true)window._akunAdmin=true;
    /* jawaban klaim membawa status bayar dari server → status paket sudah TERBACA
       (guru yang baru masuk akun di halaman ini tidak punya cek /api/akun berjalan) */
    if(typeof x.berbayar==='boolean')window._cekHakPaket=true;
    if(x.berbayar===true&&window._akunAdmin!==true){try{tandaiPaket();}catch(e){}}
    if(typeof x.sisaGratis==='number')window._sisaGratis=x.sisaGratis;
    GKLAIM={p:{jenjang:k.jenjang,mapel:k.mapel,kelas:k.kelas,semester:k.semester||'',materi:k.materi},dok:x.dok,nama:nama,t:Date.now(),sisa:x.sisaGratis,pdfSaja:!!x.pdfSaja,urutGratis:Number(x.urutGratis)||0,slug:x.slug||''};
    window._urlModul=x.slug?'https://www.yulianto.com/modul/'+x.slug:'';
    try{localStorage.setItem('gKlaim',JSON.stringify(GKLAIM));}catch(e){}
    window._noscroll=true;render({p:null,dok:x.dok,sampul:null,jumlah:{}},GKLAIM.p,nama);
    if(selesai)selesai(true);
  }).catch(function(e){gBukaGagal(k,selesai,e&&e.habis?'habis':'jaringan');});
}
/* halaman tambahan modul: LKPD, asesmen, ATP, bahan ajar, soal, glosarium.
   tanpaKunci=true (mode pratinjau): soal tampil TANPA kunci dan halaman rubrik
   dilewati — keduanya baru terbuka setelah klaim gratis */
/* Gambar LKPD & soal (gambar-modul.js). Hanya modul yang datanya membawa
   `gambar`. Gratis: kepala LKPD, satu gambar LKPD (langkah 1), dan satu gambar soal (PG no. 1);
   paket: semuanya. Dipakai lembar layar/PDF DAN berkas Word, supaya
   keduanya selalu memuat gambar yang sama. */
function gbrModul(d){
  try{
    if(!window.GambarModul||!d||!Array.isArray(d.gambar)||!d.gambar.length)return null;
    var M={},L=GambarModul.pilih(d,!!(window._punyaPaket||window._akunAdmin===true));
    var pr=window._pRender||(window.GKLAIM&&GKLAIM.p)||null,jj=(pr&&pr.jenjang)||'';
    /* nomor keterangan "Gambar N." mengikuti urutan baca: LKPD dulu, lalu soal */
    L.slice().sort(function(a,b){return (a.di===b.di?0:a.di==='lkpd'?-1:1)||(a.no-b.no);})
     .forEach(function(g,i){var c={};for(var k in g)c[k]=g[k];c.nomor=i+1;if(jj)c.tema=jj;M[g.di+g.no]=c;});
    var j=GambarModul.judulLkpd(d);if(j){var ik=GambarModul.ikonUntuk(d,pr);M.kepala={jenis:'kepala',judul:j,ikon:ik,sub:GambarModul.subKepala?GambarModul.subKepala(ik,jj):'',tema:jj||undefined};}
    return M;
  }catch(e){return null;}
}
/* Selisih gambar gratis vs paket UNTUK MODUL INI (null = tak ada bedanya /
   modul tanpa gambar). Dipakai tabel perbandingan supaya janji "bergambar"
   hanya muncul di modul yang memang bergambar, dengan jumlah yang nyata. */
function infoGambar(d){
  try{
    if(!window.GambarModul||!d||!Array.isArray(d.gambar))return null;
    var s=GambarModul.pilih(d,true).length,g=GambarModul.pilih(d,false).length;
    return s>g?{semua:s,gratis:g}:null;
  }catch(e){return null;}
}
function gbrHtml(M,k,opsi){
  if(!M||!M[k])return '';
  try{return GambarModul.html(M[k],opsi);}catch(e){return '';}
}
/* kunci guru untuk teka-teki silang & cari kata di LKPD (gambar terisi + kalimat) */
function kunciLkpdHtml(GM){
  if(!GM||!window.GambarModul||!GambarModul.kunciGambar)return '';
  return Object.keys(GM).filter(function(k){return /^lkpd\d+$/.test(k);}).map(function(k){
    var o=GM[k],g=null;try{g=GambarModul.kunciGambar(o);}catch(e){}
    if(!g)return '';
    return '<p><b>Kunci '+esc(GambarModul.namaGambar(o).toLowerCase())+' (LKPD langkah '+k.slice(4)+'):</b> '+esc(GambarModul.kunciTeks(o))+'</p>'
      +'<div class="gbrm" style="width:'+(Math.min(.7,g.lebar||.6)*100).toFixed(1)+'%;margin:.2em 0 .5em">'+g.svg.replace('<svg ','<svg style="width:100%;height:auto;display:block" ')+'</div>';
  }).join('');
}
/* pilihan jawaban: dalam bulatan; pendek semua → dua kolom */
function opsiHtml(op,tegak){
  op=op||[];var pendek=!tegak&&op.length===4&&op.every(function(o){return String(o||'').length<=22;});
  return '<div class="'+(pendek?'opsg':'opsv')+'">'+op.map(function(o,i){return '<div><b>'+String.fromCharCode(65+i)+'</b><span>'+esc(o)+'</span></div>';}).join('')+'</div>';
}
/* langkah LKPD bergambar: gambar tinggi di kanan teks (garis Jawabanku di bawah
   teksnya), gambar lebar di bawah teks */
function langkahGbrHtml(GM,k,x){
  var g=GM&&GM[k];
  if(!g)return '<div class="lki">'+esc(x)+'</div>';
  var sb=false;try{sb=GambarModul.samping&&GambarModul.samping(g,[]);}catch(e){}
  var jw=!GambarModul.butuhJawab||GambarModul.butuhJawab(x);   /* "Perhatikan gambar …" saja → tanpa garis Jawabanku */
  if(sb)return '<div class="lki lks"><div class="lkt">'+esc(x)+(jw?'<div class="jwb">Jawabanku:</div>':'')+'</div>'+gbrHtml(GM,k,{lebar:GambarModul.lebarSamping(g)})+'</div>';
  /* lembar kerja (menebalkan, mewarnai, cari kata, TTS, gunting) dikerjakan DI gambarnya — tanpa garis Jawabanku */
  var lk=(GambarModul.LEMBAR_KERJA||[]).indexOf(g.jenis)>=0;
  return '<div class="lki">'+esc(x)+gbrHtml(GM,k)+(lk||!jw?'':'<div class="jwb">Jawabanku:</div>')+'</div>';
}
/* gambar soal PG: tinggi & pilihan pendek → di samping pilihan; lainnya di bawah soal */
function soalGbrHtml(GM,k,op){
  var g=GM&&GM[k];
  if(!g)return opsiHtml(op);
  var sb=false;try{sb=GambarModul.samping&&GambarModul.samping(g,op);}catch(e){}
  if(sb)return '<div class="sbs">'+gbrHtml(GM,k,{lebar:GambarModul.lebarSamping(g)})+opsiHtml(op,true)+'</div>';
  return gbrHtml(GM,k)+opsiHtml(op);
}
function halamanPenuh(d,kop,mad,tanpaKunci,info){
  /* kesetaraan (PKBM): label lembar memakai warga belajar & tutor, sama dengan Word */
  var KESH=/^paket\s/i.test(((window._pRender||{}).jenjang)||''),LGR=KESH?'Tutor':'Guru',LPD=KESH?'WARGA BELAJAR':'PESERTA DIDIK',LSW=KESH?'warga belajar':'siswa';
  var GM=gbrModul(d);if(window.GambarModul)d=GambarModul.sesuaikanTeks(d,GM||{});
  var pg=[],Lk=d.lkpd||{},A=d.asesmen||{},B=d.bahanAjar||{},S=d.soal||{};
  var th5='';
  /* Modul format lama dari perpustakaan bisa kehilangan seksi utuh (bahan ajar,
     bank soal, glosarium). Server kini menyusun ulang modul begitu — tapi kalau
     ada yang lolos, jangan cetak pita judul di atas halaman kosong. */
  // LKPD — lembaran lepas (dibagikan/difotokopi untuk siswa): selalu mulai kertas baru,
  // TANPA kop sekolah (pemilik, 21 Okt 2026: lembar siswa cukup identitas & nilai, kop tidak wajib),
  // sama seperti page-break di berkas Word
  /* kelengkapan baku (lkpd-baku.js, sama dengan Word): identitas, waktu,
     petunjuk, info singkat, kesimpulan, refleksi emoji, nilai/paraf guru */
  var LB=window.LkpdBaku,inf=info||{},mntLk=LB&&inf.menit?LB.waktu(inf.menit):0,infoLk=LB?LB.infoSingkat(d):'';
  /* DESAIN TAHAP A (desain-modul.js, sama dengan Word): kotak "Aku bisa…",
     judul "Ayo …" bernomor warna (nomor urut yang tampil), ruang menggambar SD kelas rendah */
  var DML=LB&&window.DesainModul,noAyo=0;
  var ayoH=function(kunci,teksLama){if(!DML)return '<b>'+teksLama+'</b>';var a=DML.ayo(kunci);noAyo++;return '<span class="lkayo" style="background:#'+a.tua+'">'+noAyo+'</span><b style="color:#'+a.tua+'">'+a.judul+'</b>';};
  var gbrLk=DML&&DML.ruangGambar(LB.golongan(inf.jenjang),inf.kelas);
  if(Lk.tujuan||(Lk.langkah||[]).length)pg.push({cls:'lepas lklem',h:'<div class="band"'+(DML?' style="background:#2F7FB6"':'')+'>LKPD — LEMBAR KERJA '+LPD+(mntLk?'<span class="chipk"> Waktu: '+mntLk+' menit</span>':'')+'</div>'+(LB?'<div class="lkkpl">'+gbrHtml(GM,'kepala')+'</div>':gbrHtml(GM,'kepala'))
   /* ringkas supaya LKPD tetap selembar A4: waktu di pita, identitas + nilai/paraf guru dalam satu tabel */
   +(LB?'<table class="lkid"><tr><th>Nama</th><td class="lkn"></td><th>Kelas</th><td></td><th>Kelompok</th><td></td></tr>'
     +'<tr><th>Tanggal</th><td></td><th>Nilai</th><td></td><th>Paraf '+LGR+'</th><td></td></tr></table>':'')
   +(DML&&Lk.tujuan?'<p class="lkaku"><b>Aku bisa</b> '+esc(DML.akuBisa(Lk.tujuan).replace(/^Aku bisa:?\s*/,''))+'</p>'+(Lk.alat?'<p class="lkpet"><b>Alat &amp; bahan:</b> '+esc(Lk.alat)+'</p>':'')
    :'<p class="tujb"><b>Tujuan:</b> '+esc(Lk.tujuan||'')+(LB&&Lk.alat?' &nbsp;·&nbsp; <b>Alat &amp; bahan:</b> '+esc(Lk.alat):'')+'</p>')
   +(LB?'<p class="lkpet"><b>Petunjuk:</b> '+LB.petunjuk(inf.jenjang).map(function(x,i){return (i+1)+') '+esc(x);}).join(' ')
+'</p>'
     +(infoLk?'<p class="lkinfo">'+ayoH('amati','Info singkat')+(DML?' — ':': ')+esc(infoLk)+'</p>':''):'')
   +(LB&&Lk.alat?'':'<p><b>Alat &amp; bahan:</b> '+esc(Lk.alat||'')+'</p>')
   /* LKPD bergambar: tiap langkah jadi blok <ol start> sendiri. Pemotong
      halaman hanya memindahkan blok utuh — satu <ol> berisi beberapa diagram
      bisa lebih tinggi dari selembar A4 dan isinya hilang di PDF. */
   +'<p>'+ayoH('coba','Langkah kerja:')+'</p>'+(GM
     ?(Lk.langkah||[]).map(function(x,i){return '<ol class="olg" start="'+(i+1)+'"><li><span class="nob">'+(i+1)+'</span>'+langkahGbrHtml(GM,'lkpd'+(i+1),x)+'</li></ol>';}).join('')
     :'<ol>'+(Lk.langkah||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>')
   +((Lk.tabel&&Lk.tabel.length)?(DML?'<p>'+ayoH('catat','')+'</p>':'')+'<table class="qtab"><tr>'+Lk.tabel.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'+Array.apply(null,Array((window.GambarModul&&GambarModul.barisTabel)?GambarModul.barisTabel(GM||{}):3)).map(function(){return '<tr>'+Lk.tabel.map(function(){return '<td>&nbsp;</td>';}).join('')+'</tr>';}).join('')+'</table>':'')
   +lkJodohHtml(Lk)+lkEsaiHtml(Lk)
   +(gbrLk?'<p>'+ayoH('gambar','')+'</p><div class="lkgbr">'+esc(DML.KET_GAMBAR)+'</div>':'')
   /* kotak bawah dua kolom (sama dengan Word): kesimpulan kelompok · refleksi emoji */
   +(LB?'<table class="lkbwh"><tr><td>'+(DML?ayoH('simpul',''):'<b>'+LB.KESIMPULAN+':</b>')+'<div class="lkkes"></div></td>'
     +'<td><b>Refleksi:</b> '+LB.refleksiPilihan(inf.jenjang).tanya+'<div class="lkemo">'+LB.refleksiPilihan(inf.jenjang).pilihan.map(function(e){return '<span>'+e[0]+' '+esc(e[1])+'</span>';}).join('')+'</div>'
     +((Lk.refleksi||[]).length?'<div class="lkref">'+Lk.refleksi.map(function(x,i){return (i+1)+') '+esc(x);}).join(' &nbsp;')+'</div>':'')+'</td></tr></table>'
    :'<p><b>Refleksi:</b></p><ol>'+(Lk.refleksi||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>')});
  /* JOB SHEET — lembar kerja praktik khusus mapel kejuruan SMK (dok.jobsheet
     hanya ada bila server mendeteksi mapel kejuruan). Lembar lepas siswa. */
  var JS=d.jobsheet;
  if(JS&&JS.judul&&(JS.langkah||[]).length){
    var olJs=function(a){return '<ol>'+(a||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';};
    var nAB=Math.max((JS.alat||[]).length,(JS.bahan||[]).length);
    /* lembar siswa seperti LKPD: tanpa kop, identitas + nilai/paraf satu tabel, waktu dari JP */
    pg.push({cls:'lepas',h:'<div class="band">JOB SHEET — LEMBAR KERJA PRAKTIK'+(mntLk?'<span class="chipk"> Waktu: '+mntLk+' menit</span>':'')+'</div>'
     +'<p style="text-align:center;font-weight:bold;font-size:1.12em;margin:.3em 0 .5em">'+esc(JS.judul)+'</p>'
     +'<table class="lkid"><tr><th>Nama</th><td class="lkn"></td><th>Kelas</th><td></td><th>Kelompok</th><td></td></tr>'
     +'<tr><th>Tanggal</th><td></td><th>Nilai</th><td></td><th>Paraf '+LGR+'</th><td></td></tr></table>'
     +'<p><b>A. Tujuan praktik:</b></p>'+olJs(JS.tujuan)
     +'<p><b>B. Alat dan bahan:</b></p><table class="qtab"><tr><th style="width:8%">No</th><th>Alat</th><th>Bahan</th></tr>'
     +Array.apply(null,Array(nAB)).map(function(_,i){return '<tr><td style="text-align:center">'+(i+1)+'</td><td>'+esc((JS.alat||[])[i]||'')+'</td><td>'+esc((JS.bahan||[])[i]||'')+'</td></tr>';}).join('')+'</table>'
     +'<div style="border:1.5px solid #c0392b;background:#fdf1ef;border-radius:6px;padding:.4em .8em;margin:.6em 0"><p style="margin:.2em 0;color:#a5281b"><b>️ C. Keselamatan dan Kesehatan Kerja (K3):</b></p>'+olJs(JS.k3)+'</div>'
     +'<p><b>D. Langkah kerja:</b></p>'+olJs(JS.langkah)
     +'<p><b>E. Lembar pengamatan:</b></p><table class="qtab"><tr><th style="width:8%">No</th>'+(JS.pengamatan||[]).map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr>'
     +[1,2,3,4].map(function(n){return '<tr><td style="text-align:center">'+n+'</td>'+(JS.pengamatan||[]).map(function(){return '<td>&nbsp;</td>';}).join('')+'</tr>';}).join('')+'</table>'
     +'<p><b>F. Penilaian praktik</b> (diisi guru — skor 1–4):</p><table class="qtab"><tr><th style="width:8%">No</th><th>Aspek yang Dinilai</th><th style="width:13%">Bobot</th><th style="width:13%">Skor (1–4)</th><th style="width:15%">Nilai</th></tr>'
     +(JS.penilaian||[]).map(function(r,i){return '<tr><td style="text-align:center">'+(i+1)+'</td><td>'+esc(r[0])+'</td><td style="text-align:center">'+esc(r[1])+'%</td><td>&nbsp;</td><td>&nbsp;</td></tr>';}).join('')
     +'<tr><td></td><td colspan="3" style="text-align:right"><b>Nilai akhir</b></td><td>&nbsp;</td></tr></table>'
     +'<p style="font-size:.88em;color:#555">Nilai tiap aspek = skor ÷ 4 × bobot. Nilai akhir = jumlah nilai seluruh aspek (maksimal 100).</p>'
     +'<table style="width:100%;margin-top:.8em;text-align:center"><tr><td style="width:50%">Guru Pembimbing,<br><br><br>( ………………………… )</td><td>Peserta Didik,<br><br><br>( ………………………… )</td></tr></table>'});
  }
  var LP=d.lengkapPlus||{};
  if(LP.petaKonsep&&(LP.petaKonsep.cabang||[]).length)pg.push({cls:'lepas',h:kop+'<div class="band">PETA KONSEP MATERI</div>'
    +'<div style="text-align:center;border:2px solid #c9a227;border-radius:10px;padding:.8em;font-weight:bold;color:#0b3d2e;margin:.7em 18%">'+esc(LP.petaKonsep.pusat||d.materi||'')+'</div>'
    +(LP.petaKonsep.cabang||[]).map(function(x,i){return '<div style="border:1px solid #c9d4bd;border-left:5px solid #2f5d2e;border-radius:6px;padding:.55em .8em;margin:.45em 8%"><b>'+(i+1)+'.</b> '+esc(x)+'</div>';}).join('')});
  (LP.lkpdPertemuan||[]).forEach(function(lk){pg.push({cls:'lepas',h:kop+'<div class="band">LEMBAR KERJA PESERTA DIDIK (LKPD) — PERTEMUAN '+esc(lk.pertemuan)+'</div>'
    +'<p><b>Tujuan:</b> '+esc(lk.tujuan||'')+'</p><p><b>Petunjuk:</b></p><ol>'+(lk.petunjuk||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>'
    +'<p><b>Aktivitas:</b></p><ol>'+(lk.aktivitas||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>'
    +'<table class="qtab"><tr>'+(lk.tabel||[]).map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'</tr><tr>'+(lk.tabel||[]).map(function(){return '<td>&nbsp;<br>&nbsp;<br>&nbsp;</td>';}).join('')+'</tr></table>'
    +'<p><b>Refleksi:</b></p><ol>'+(lk.refleksi||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>'});});
  if((LP.refleksiGuru||[]).length)pg.push({cls:'lepas',h:kop+'<div class="band">REFLEKSI GURU &amp; PESERTA DIDIK</div><p><b>Refleksi peserta didik:</b></p><ol>'+(LP.refleksiPesertaDidik||[]).map(function(x){return '<li>'+esc(x)+'<br><br></li>';}).join('')+'</ol><p><b>Refleksi guru:</b></p><ol>'+(LP.refleksiGuru||[]).map(function(x){return '<li>'+esc(x)+'<br><br></li>';}).join('')+'</ol>'});
  if(LP.remedial&&LP.pengayaan)pg.push({cls:'lepas',h:kop+'<div class="band">PROGRAM REMEDIAL &amp; PENGAYAAN</div>'
    +'<p><b>Remedial — sasaran:</b> '+esc(LP.remedial.sasaran||'')+'</p><ol>'+(LP.remedial.langkah||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol><p><b>Penilaian:</b> '+esc(LP.remedial.penilaian||'')+'</p>'
    +'<p><b>Pengayaan — sasaran:</b> '+esc(LP.pengayaan.sasaran||'')+'</p><ol>'+(LP.pengayaan.langkah||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol><p><b>Penilaian:</b> '+esc(LP.pengayaan.penilaian||'')+'</p>'});
  // Asesmen & KKTP — lembaran lepas (instrumen penilaian, jangan menempel di LKPD siswa)
  if((A.awal||[]).length||A.proses||A.akhir||(A.kktp||[]).length)pg.push({cls:'lepas',h:kop+'<div class="band">ASESMEN &amp; KKTP<span class="chipk">'+aturanTA().chipSP+'</span></div>'
   +'<p><b>Asesmen awal (diagnostik):</b></p><ol>'+(A.awal||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>'
   +'<p><b>Formatif (proses):</b> '+esc(A.proses||'')+'</p><p><b>Sumatif (akhir):</b> '+esc(A.akhir||'')+'</p>'
   +'<p><b>KKTP — Kriteria Ketercapaian:</b></p>'
   +'<table class="qtab"><tr><th>Tujuan yang Diukur</th><th>Skor 1</th><th>Skor 2</th><th>Skor 3</th><th>Skor 4</th></tr>'
   +(A.kktp||[]).map(function(r){return '<tr>'+(r||[]).map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>'});
  // ATP — lembaran lepas (perangkat administrasi yang disetor terpisah)
  if((d.atp||[]).length)pg.push({cls:'lepas',h:kop+'<div class="band">ALUR TUJUAN PEMBELAJARAN (ATP)<span class="chipk">'+aturanTA().kur(mad?'Kurikulum Berbasis Cinta':'Kurikulum Merdeka')+'</span></div>'
   +'<table class="qtab"><tr><th style="width:8%">No</th><th>Tujuan Pembelajaran</th><th>Materi</th><th style="width:13%">Alokasi</th><th>Dimensi</th></tr>'
   +(d.atp||[]).map(function(r,i){return '<tr><td style="text-align:center">'+(i+1)+'</td>'+(r||[]).map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>'
   });
  // Bahan ajar — lembaran lepas; alirannya utuh, pembagian halaman oleh paginasiA4
  if(B.pengantar||(B.uraian||[]).length){
    var cur=kop+'<div class="band">BAHAN AJAR</div><p>'+esc(B.pengantar||'')+'</p>';
    (B.uraian||[]).forEach(function(u,i){
      cur+='<p><b>'+(i+1)+'. '+esc(u&&u.sub||'')+'</b><br>'+esc(u&&u.isi||'')+'</p>';
    });
    if(B.rangkuman)cur+='<p><b>Rangkuman:</b> '+esc(B.rangkuman)+'</p>';
    pg.push({cls:'lepas',h:cur});
  }
  // Bank soal — lembaran lepas (difotokopi untuk ulangan); tiap butir satu blok utuh
  var pgS=S.pg||[];
  if(pgS.length){
    var isi=kop+'<div class="band">BANK SOAL — PILIHAN GANDA</div>';
    pgS.forEach(function(q,qi){
      isi+='<div class="soalb"><div class="sq"><span class="nob">'+(qi+1)+'</span><p>'+esc(q.soal||'')+'</p></div>'+soalGbrHtml(GM,'pg'+(qi+1),q.opsi)+'</div>';
    });
    pg.push({cls:'lepas',h:isi});
  }
  /* Soal esai = bahan siswa: tanpa kunci, boleh mengalir sesudah soal PG.
     Semua kunci (PG, esai, menjodohkan, TTS/cari kata LKPD) berkumpul di lembar
     KUNCI JAWABAN tersendiri ('lepas') — tak pernah satu kertas dengan soal,
     jadi lembar soal & LKPD aman difotokopi untuk siswa. */
  if((S.esai||[]).length){
    var esai=kop+'<div class="band">BANK SOAL — ESAI</div>';
    (S.esai||[]).forEach(function(q,i){esai+='<p><b>'+(i+1)+'.</b> '+esc(q.soal||'')+'</p>';});
    pg.push(esai);
  }
  if(!tanpaKunci){
    var kj='';
    /* modul gratis: server tidak mengirim kuncinya (tanpaKunciGratis) —
       lembar kunci berisi kartu "khusus paket", soalnya tetap utuh */
    if(d._tanpaKunci){
      var adaJodoh=!!(Lk.jodoh&&(Lk.jodoh.kiri||[]).length),adaTeka=!!GM&&Object.keys(GM).some(function(k){return /^lkpd/.test(k)&&/^(tts|cariKata)$/.test(GM[k].jenis);});
      kj='<div class="kpaket"><b> Kunci jawaban khusus member Paket Lengkap</b><p>Begitu Paket Lengkap aktif, kunci soal pilihan ganda dan esai'+(adaJodoh?', menjodohkan':'')+(adaTeka?', serta teka-teki LKPD':'')+' langsung tersedia di setiap modul yang Anda susun. Soal-soal di modul ini tetap utuh dan siap dipakai di kelas.</p></div>';
    }
    else{
    if(pgS.length)kj+='<p><b>Kunci PG:</b> '+pgS.map(function(q,i){return (i+1)+'. '+esc(q.kunci||'-');}).join(' · ')+'</p>';
    if((S.esai||[]).length)kj+='<p><b>Kunci esai:</b></p>'+(S.esai||[]).map(function(q,i){return '<p style="margin:.2em 0 .45em 1.2em"><b>'+(i+1)+'.</b> <i style="color:#54644e">'+esc(q.kunci||'-')+'</i></p>';}).join('');
    if(lkJodohKunci(Lk))kj+='<p><b>Kunci menjodohkan (LKPD):</b> '+lkJodohKunci(Lk)+'</p>';
    kj+=kunciLkpdHtml(GM);
    }
    if(kj)pg.push({cls:'lepas',h:kop+'<div class="band">KUNCI JAWABAN — PEGANGAN '+LGR.toUpperCase()+'</div><p style="font-size:.85em;color:#8a978f;margin:.2em 0 .6em">Lembar ini untuk '+LGR.toLowerCase()+' — jangan ikut difotokopi untuk '+LSW+'.</p>'+kj});
  }
  if(!tanpaKunci&&d.rubrik&&d.rubrik.length){
    /* DESAIN TAHAP A: kepala bertingkat warna (perlu bimbingan → sangat baik), lalu rubrik
       siswa single-point & ceklis bintang (SD/PAUD) — sama dengan Word (desain-modul.js) */
    var DMr=window.DesainModul,rsw=DMr?DMr.rubrikSiswa(d.rubrik):[],golR=window.LkpdBaku?LkpdBaku.golongan((info||{}).jenjang):'';
    pg.push(kop+'<div class="band">RUBRIK PENILAIAN</div>'
     +'<table class="qtab'+(DMr?' rubw':'')+'">'+d.rubrik.map(function(r,i){var tg=i===0?'th':'td';return '<tr>'+(r||[]).map(function(c,ci){
       return '<'+tg+(i===0&&DMr?' style="background:#'+DMr.warnaKepalaRubrik(ci)+'"':'')+'>'+esc(c)+'</'+tg+'>';}).join('')+'</tr>';}).join('')+'</table>'
     +(rsw.length?'<p style="margin:.8em 0 .3em"><b>Rubrik untuk '+(LSW==='siswa'?'peserta didik':LSW)+' (single-point)</b> — dibagikan; guru menulis catatan di kiri/kanan.</p>'
       +'<table class="qtab rubsp"><tr><th style="background:#fbedf1;color:#8a2a44;width:28%">Perlu diperbaiki</th><th>Yang diharapkan</th><th style="background:#ecf7ef;color:#2e7d4f;width:28%">Sudah melampaui</th></tr>'
       +rsw.map(function(x){return '<tr><td></td><td><b>'+esc(x.aspek)+':</b> '+esc(x.harap)+'</td><td></td></tr>';}).join('')+'</table>':'')
     +(rsw.length&&DMr.pakaiBintang(golR)?'<p style="margin:.8em 0 .3em"><b>Ceklis bintang — penilaian diri</b></p><table class="qtab rubbin">'
       +rsw.map(function(x){return '<tr><td>Aku: '+esc(x.aspek)+'</td><td class="bin">'+DMr.BINTANG+'</td></tr>';}).join('')+'</table>'
       +'<p style="font-size:.85em;color:#666;margin:.2em 0">'+DMr.KET_BINTANG+'</p>':''));
  }
  // Glosarium + daftar pustaka — lembaran lepas (rujukan berdiri sendiri)
  var jejakP='<p class="jejak" style="font-size:.72em;color:#8a978f;margin-top:1.2em">Disusun melalui yulianto.com — generator modul ajar guru Indonesia.</p>';
  if((d.glosarium||[]).length||(d.daftarPustaka||[]).length){
    var glo=kop+'<div class="band">GLOSARIUM &amp; DAFTAR PUSTAKA</div>';
    if(d.glosarium&&d.glosarium.length)glo+='<table class="qtab"><tr><th style="width:34%">Istilah</th><th>Arti</th></tr>'+d.glosarium.map(function(g){return '<tr><td>'+esc(g[0])+'</td><td>'+esc(g[1])+'</td></tr>';}).join('')+'</table>';
    if(d.daftarPustaka&&d.daftarPustaka.length)glo+='<p style="margin-top:.9em"><b>Daftar Pustaka:</b></p><ol>'+d.daftarPustaka.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';
    glo+=jejakP;
    pg.push({cls:'lepas',h:glo});
  }else if(pg.length){
    // tanpa halaman glosarium, baris jejak menumpang di halaman terakhir
    var akhir=pg[pg.length-1];
    if(typeof akhir==='string')pg[pg.length-1]=akhir+jejakP;
    else akhir.h+=jejakP;
  }
  return pg;
}

/* Jumlah kata yang BENAR-BENAR tersusun di dalam modul: seluruh teks dijelajahi
   apa adanya, termasuk kegiatan, bahan ajar, soal, dan glosarium. Kunci teknis
   (_tier, versi) dan teks Arab hafalan dilewati — yang pertama bukan isi, yang
   kedua bukan hasil ketikan guru. Dipakai untuk mengubah "modul jadi" menjadi
   angka yang terasa: berapa banyak yang tidak perlu ia ketik sendiri. */
function hitungKata(d){
  var n=0,lihat=[];
  (function jelajah(x){
    if(x==null||lihat.indexOf(x)>=0)return;
    if(typeof x==='string'){n+=(x.trim().match(/\S+/g)||[]).length;return;}
    if(typeof x!=='object')return;
    lihat.push(x);
    if(Array.isArray(x)){for(var i=0;i<x.length;i++)jelajah(x[i]);return;}
    for(var k in x){
      if(!Object.prototype.hasOwnProperty.call(x,k))continue;
      if(k.charAt(0)==='_'||k==='versi'||k==='hafalan')continue;
      jelajah(x[k]);
    }
  })(d);
  return n;
}

/* ---- rak lampiran Lengkap+ pada halaman hasil --------------------------
   Guru yang baru selesai generate melihat tabel perbandingan yang MENYEBUT
   "peta konsep" dan "LKPD khusus tiap pertemuan" — dua hal yang belum pernah
   ia lihat wujudnya, jadi belum ada alasan menginginkannya.

   Fungsi ini merakit lampiran itu SUNGGUHAN dari modul guru sendiri
   (DocxGen.lengkapPlus = kembaran persis terapkanLengkapPlus di server), lalu
   mencetaknya sebagai lembar A4 mini lewat halamanPenuh — pengatur halaman
   yang sama dengan modul aslinya, jadi yang terlihat memang wujud aslinya,
   lengkap dengan kop sekolahnya sendiri.

   BIAYA AI: nol. Lampiran Lengkap+ memang rakitan, bukan hasil panggilan
   model — tidak ada satu pun token tambahan yang terpakai untuk rak ini. */
function pratinjauLampiran(d,kop,mad){
  if(!window.DocxGen||typeof DocxGen.lengkapPlus!=='function')return '';
  var keg=Array.isArray(d.kegiatan)?d.kegiatan:[];
  var subBab=(((d.bahanAjar||{}).uraian)||[]).filter(function(x){return x&&x.sub;});
  // tanpa kegiatan DAN tanpa sub-bab tak ada yang bisa dirakit — jangan pamer kosong
  if(!keg.length&&!subBab.length)return '';
  var plus=DocxGen.lengkapPlus({
    materi:d.materi,tujuan:d.tujuan,pemahaman:d.pemahaman,
    kegiatan:keg,bahanAjar:d.bahanAjar
  });
  /* Dokumen kerdil: hanya lengkapPlus yang diisi, sehingga halamanPenuh
     mengembalikan LAMPIRANNYA saja — bukan modul yang sudah terbaca di atas. */
  var hal=halamanPenuh({lengkapPlus:plus.lengkapPlus},kop,mad,true);
  if(!hal.length)return '';
  var nama=function(h){
    return /PETA KONSEP/.test(h)?['Peta Konsep','1 lembar siap cetak']
      :/LKPD LENGKAP/.test(h)?['LKPD Pertemuan '+((h.match(/PERTEMUAN\s+([^<]+)/)||[,''])[1]||'').trim(),'lembar kerja siswa']
      :/REFLEKSI GURU/.test(h)?['Refleksi Guru &amp; Siswa','borang siap diisi']
      :/REMEDIAL/.test(h)?['Remedial &amp; Pengayaan','program tindak lanjut']
      :['Lampiran','siap cetak'];
  };
  var kartu=hal.slice(0,6).map(function(it){
    var h=(typeof it==='string')?it:it.h, nm=nama(h);
    return '<figure class="lampx-kartu"><div class="lampx-sheet">'
      +'<div class="lampx-in"><div class="dok">'+h+'</div></div>'
      +'<span class="lampx-gembok" aria-hidden="true"></span></div>'
      +'<figcaption>'+nm[0]+'<span>'+nm[1]+'</span></figcaption></figure>';
  }).join('');
  var sisa=Math.max(0,hal.length-6);
  return '<div class="lampx"><span class="lampx-kicker">DIRAKIT DARI MODUL ANDA SENDIRI</span>'
    +'<h4>Beginilah lampiran Lengkap+ untuk “'+esc(d.materi||'materi ini')+'”</h4>'
    +'<p>Bukan contoh milik orang lain: peta konsepnya memakai sub-bab bahan ajar Anda, '
    +'dan tiap LKPD mengikuti kegiatan pertemuan Anda — lengkap dengan kop sekolah Anda.</p>'
    +'<div class="lampx-rak">'+kartu+'</div>'
    +'<p class="lampx-catat">'+hal.length+' lembar tambahan'+(sisa?' ('+sisa+' lagi tak muat di rak)':'')
    +' — ikut tercetak di berkas Word saat modul dibuat dengan <b>Paket</b> dan opsi <b>Lengkap+</b>.</p></div>';
}

/* ---- gambar untuk berkas Word ----------------------------------------
   Word tidak bisa mengambil gambar lewat alamat relatif seperti /img/logo.png,
   jadi logo yang SUDAH termuat di layar disalin menjadi data URI lewat canvas
   (sumbernya satu domain, jadi canvas tidak tercemar). Logo yang gagal disalin
   cukup dilewati — berkasnya tetap jadi, hanya tanpa logo itu. */
var _duCache={};
function _dataUrl(img,maksPx,jpg){
  if(!img)return '';
  var k=(img.currentSrc||img.src||'')+'|'+(maksPx||0)+'|'+(jpg?'j':'p');
  if(k.charAt(0)==='|')return '';
  if(_duCache[k]!==undefined)return _duCache[k];
  var out='';
  try{
    if(img.complete&&img.naturalWidth){
      var w=img.naturalWidth,h=img.naturalHeight;
      // logo kop tercetak di SETIAP halaman; tanpa dikecilkan, satu berkas 17
      // halaman membawa 16 salinan gambar penuh dan ukurannya membengkak
      if(maksPx&&Math.max(w,h)>maksPx){var r=maksPx/Math.max(w,h);w=Math.round(w*r);h=Math.round(h*r);}
      var c=document.createElement('canvas');
      c.width=w;c.height=h;
      var cx=c.getContext('2d');
      // JPEG tak mengenal latar tembus pandang → dialasi putih dulu, sama
      // seperti latar kertas; ukurannya jauh lebih kecil untuk logo berwarna
      if(jpg){cx.fillStyle='#ffffff';cx.fillRect(0,0,w,h);}
      cx.drawImage(img,0,0,w,h);
      out=jpg?c.toDataURL('image/jpeg',0.9):c.toDataURL('image/png');
    }
  }catch(e){out='';}
  _duCache[k]=out;return out;
}

/* ---- sampul berkas Word: potret lembar sampul yang tampil di layar ----
   Sampul di layar dibangun dari SVG + CSS modern; Word tidak mengerti keduanya,
   jadi membangunnya ulang selalu berbeda dari yang dilihat guru. Yang dilakukan
   di sini: lembar sampul itu sendiri dijadikan SATU gambar PNG lewat
   foreignObject, lalu gambarnya yang dimasukkan ke berkas — persis seperti yang
   dilihat guru, ornamen dan warnanya utuh. Kalau peramban menolak (sebagian
   iOS lama), hasilnya kosong dan docxgen.js menyusun sampul teksnya sendiri;
   berkasnya tetap bersampul, hanya lebih sederhana. */
function fotoSampul(){
  return new Promise(function(selesai){
    var gagal=function(){selesai('');};
    try{
      var el=document.querySelector('#lembar .kertas.sampul');
      if(!el)return gagal();
      var r=el.getBoundingClientRect();
      var W=Math.round(r.width), H=Math.round(r.height);
      if(W<40||H<40)return gagal();
      var klon=el.cloneNode(true);
      klon.style.margin='0';klon.style.boxShadow='none';
      if(document.body.classList.contains('lembar-zoom')){   // mode zoom: potret pada ukuran tata letaknya
        klon.style.zoom='';W=LEBAR_ZOOM;H=Math.round(LEBAR_ZOOM*1.4142);
      }
      klon.style.width=W+'px';klon.style.height=H+'px';
      // gambar di dalam sampul ikut ditanam; yang gagal disalin dibuang saja
      var asli=el.querySelectorAll('img'), sal=klon.querySelectorAll('img');
      for(var i=0;i<sal.length;i++){
        var du=_dataUrl(asli[i]);
        if(du)sal[i].setAttribute('src',du); else sal[i].parentNode.removeChild(sal[i]);
      }
      // cap pratinjau & nomor halaman tak perlu ikut ke berkas milik guru
      var buang=klon.querySelectorAll('.cap,.nohal,.pitakur');
      for(var b=0;b<buang.length;b++)buang[b].parentNode.removeChild(buang[b]);
      var gaya='';
      var st=document.querySelectorAll('style');
      for(var g=0;g<st.length;g++)gaya+=st[g].textContent;
      // XMLSerializer, bukan outerHTML: foreignObject dibaca sebagai XML, jadi
      // tag seperti <img> wajib ditutup sendiri
      var mark=new XMLSerializer().serializeToString(klon);
      var isi='<div xmlns="http://www.w3.org/1999/xhtml" id="lembar" style="width:'+W+'px;background:#fff">'
        +'<style><![CDATA['+gaya+']]></style>'+mark+'</div>';
      var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'">'
        +'<foreignObject width="100%" height="100%">'+isi+'</foreignObject></svg>';
      var img=new Image();
      var batas=setTimeout(gagal,6000);
      img.onload=function(){
        clearTimeout(batas);
        try{
          var skala=Math.min(2.6,Math.max(1.8,1240/W));
          if(document.body.classList.contains('lembar-zoom'))skala=1240/W;   // mode zoom: W sudah lebar tata letak — cukup ~150 dpi   // ~150 dpi di kertas A4 — tajam dicetak, berkas tetap wajar
          var c=document.createElement('canvas');
          c.width=Math.round(W*skala);c.height=Math.round(H*skala);
          var x=c.getContext('2d');
          x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);
          x.drawImage(img,0,0,c.width,c.height);
          selesai(c.toDataURL('image/png'));
        }catch(e){gagal();}
      };
      img.onerror=function(){clearTimeout(batas);gagal();};
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    }catch(e){gagal();}
  });
}

/* ---- unduhan Word: .docx asli --------------------------------------------
   Dulu berkas Word dibuat dari HTML yang dinamai .doc. Peramban & LibreOffice
   membacanya 9 halaman, tetapi MS Word di PC memaginasinya jadi 80-an halaman
   dan sebagian besar KOSONG. Sudah dibuktikan lewat berkas uji di Word: tanpa
   MHTML tetap 81, tanpa sampul tetap 81, dan dengan SELURUH CSS dibuang pun
   tetap 82 — jadi biangnya format .doc-HTML itu sendiri, bukan gaya kita.
   docxgen.js membangun .docx sungguhan: A4, tepi, pemisah halaman, kop
   (header Word asli yang berulang), dan nomor halaman ditulis eksplisit, jadi
   Word tak perlu menebak. Terbukti di Word PC: 8 halaman, nol halaman kosong.
   Jalur .doc lama sudah DIHAPUS (pemilik, Okt 2026: tampilannya cacat di
   Word). Gagal membuat .docx → dimuat ulang & dicoba lagi, lalu ditawari PDF
   — guru tidak pernah menerima berkas .doc lagi (lihat unduhWord). */
function kopInstansi(){
  var k=window._kopInstansi;
  if(!k){try{k=JSON.parse(localStorage.getItem('kopInstansi')||'null');}catch(e){k=null;}}
  var ki=Array.isArray(k)?[String(k[0]||''),String(k[1]||'')]:['',''];
  /* belum diatur di Profil / tombol ️ → pakai baris instansi Generator Kop Surat */
  if(!ki[0]&&!ki[1]){var g=kopGenerator();if(g.k1)ki=[g.k1,''];}
  return ki;
}
/* KOP DARI GENERATOR KOP SURAT (/kop) (guru SD Negeri, 6 Nov 2026: "saya kira
   kop-nya otomatis seperti ini"). Generator Kop menyimpan isiannya di
   perangkat (kopData, kopLogo) pada domain yang sama; modul memakainya bila
   kop modul belum diatur sendiri: baris instansi, baris alamat & kontak, dan
   logonya. Profil akun / tombol ️ Instansi kop tetap didahulukan. */
function kopGenerator(){
  var o={};try{o=JSON.parse(localStorage.getItem('kopData')||'{}')||{};}catch(e){o={};}
  var t=function(k){return String(o[k]||'').replace(/\s+/g,' ').trim();};
  var kontak=[];
  if(t('fTel'))kontak.push('Telp/WA: '+t('fTel'));
  if(t('fMail'))kontak.push(t('fMail'));
  if(t('fNpsn'))kontak.push(t('fNpsn'));
  var al=[t('fK3'),kontak.join(' \u00b7 ')].filter(Boolean).join(' \u00b7 ');
  var lg='';try{lg=localStorage.getItem('kopLogo')||'';}catch(e){}
  return {k1:t('fK1').toUpperCase().slice(0,160),alamat:al.slice(0,240),logo:/^data:image\//.test(lg)?lg:''};
}
/* Baris alamat kop: Profil Member Area (kopAlamat · kopKontak) didahulukan,
   lalu isian Generator Kop Surat di perangkat ini. */
function kopAlamat(){
  var a=window._kopAlamat;
  if(a==null){try{a=localStorage.getItem('kopAlamatP');}catch(e){a=null;}}
  a=String(a||'').trim();
  return a||kopGenerator().alamat;
}
/* ️ Instansi kop — ubah langsung dari halaman hasil (tersimpan di perangkat;
   agar ikut di semua perangkat isi juga Profil Member Area) */
function aturTombolKopI(){
  var b=$('ubahKopI');if(!b)return;
  if(window._kopUmum){
    b.innerHTML='\u270f\ufe0f Kop masih umum \u2014 ketuk untuk menulis <b>Pemerintah Kabupaten/Provinsi</b> Anda';
    b.style.cssText='display:block;margin:8px auto 0;border:1.5px dashed #E0A21A;background:#FFF7E0;color:#7a5200;font:700 12.5px Poppins,Arial,sans-serif;border-radius:10px;padding:8px 12px;cursor:pointer;text-align:center;line-height:1.35;width:100%';
  }else{
    b.textContent='\u270f\ufe0f Ubah instansi di kop (pemerintah/dinas/yayasan)';
    b.style.cssText='display:block;margin:6px auto 0;border:0;background:none;color:#1F6FB2;font:800 12.5px Poppins,Arial,sans-serif;text-decoration:underline;cursor:pointer';
  }
}
function ubahInstansiKop(){
  var k=kopInstansi(),p=(window._lastR&&_lastR.p)||{},prov=/^(SMA|SMK|SMALB|MA|MAK)$/i.test(p.jenjang||'')||/SLB/i.test(p.jenjang||'');
  var a,b;
  try{a=window.prompt('Baris 1 kop (instansi):',k[0]||(prov?'PEMERINTAH PROVINSI ':'PEMERINTAH KABUPATEN '));}catch(e){a=null;}
  if(a===null)return;
  try{b=window.prompt('Baris 2 kop (boleh dikosongkan):',k[1]||'DINAS PENDIDIKAN DAN KEBUDAYAAN');}catch(e){b='';}
  var ki=[String(a||'').trim().toUpperCase(),String(b||'').trim().toUpperCase()];
  window._kopInstansi=ki;try{localStorage.setItem('kopInstansi',JSON.stringify(ki));}catch(e){}
  try{trk('formatkop',{v:'instansi',isi:ki[0]?1:0});}catch(e){}
  if(window._lastR){window._noscroll=true;render(window._lastR.j,window._lastR.p,window._lastR.nama);}
  try{if(typeof toastViral==='function')toastViral('Kop diperbarui — unduh ulang tidak memotong kuota');}catch(e){}
}
function _kopDoc(p){
  var sek=sekolahLengkap(), mad=/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang);
  return { k1:window._lastK1||'', k1b:window._lastK1b||'',
    k2:(sek||((mad?'Madrasah':'Sekolah')+' '+(p.jenjang||''))).toUpperCase(),
    k4:kopAlamat(), k3:'' };
}
/* Rujukan penyusunan pada lembar pengesahan — cermin teks di render():
   berbeda untuk madrasah, kesetaraan, dan pendidikan khusus. */
function _rujukanTeks(p,mad,slb,kes){
  var A=aturanTA(p),t=mad?A.madrasah:A.sekolah;
  if(kes)t+=' · Struktur Kurikulum Pendidikan Kesetaraan (Paket A/B/C) — Permendikbudristek No. 12 Tahun 2024';
  if(slb)t+=' · Kurikulum Pendidikan Khusus — Permendikbudristek No. 12 Tahun 2024 (pembelajaran diadaptasi untuk PDBK'+(p.hambatan?' '+p.hambatan:'')+')';
  return t+A.dpl+'.';
}
/* logo kop dikecilkan 160px: tajam di tinggi ±1,4 cm, berkas tetap ringan */
function _logoDocx(){
  var el=document.querySelector('#lembar .kop img.klogo');
  return (el?_dataUrl(el,160,true):'')||(window.LOGO_UP||'');
}
function bolehUnduhModul(){
  if(window._punyaPaket||window._akunAdmin===true)return true;
  /* Klaim yang sudah mengikat email boleh diunduh dalam KEDUA format. Batas
     satu kesempatan berlaku pada modul, bukan memaksa guru memilih Word ATAU
     PDF. Modul di luar jatah sudah ditolak server saat klaim.
     WA DIHAPUS dari syarat ini (8 Des 2026): sejak #648 (3 Des) WA tidak
     diminta lagi saat unduh gratis, tetapi syarat di sini tertinggal —
     guru baru tanpa WA bisa klaim dan melihat modul, lalu unduhannya
     terkunci ("unduhterkunci" → tawaran paket). */
  if(GKLAIM&&GKLAIM.dok&&GAKUN.email)return true;
  window._jatahHabis='unduhterkunci';
  try{trk('cta',{k:'unduhterkunci'});}catch(e){}
  bukaTawaranHabis('unduhterkunci','Unduhan modul gratismu belum tersedia. Coba lagi saat jatah berikutnya terbuka atau aktifkan paket untuk lanjut sekarang.');
  return false;
}
/* PEMBELI MENERIMA BERKAS BERWATERMARK (pemilik, 5 Nov 2026: guru Paket 10
   "kenapa berkasnya ada watermark versi gratis padahal sudah pakai paket?").
   Watermark ditentukan di peramban dari window._punyaPaket, yang baru
   terpasang SESUDAH cek status paket di latar belakang selesai. Menekan unduh
   sebelum itu (atau cek gagal karena sinyal) menghasilkan berkas gratis.
   Kini: guru yang sudah masuk tetapi belum terbaca berbayar ditanyakan dulu
   ke server (op=hakcepat, paling lama 4 detik) — sekali per halaman. */
function pastikanPaketUnduh(lanjut,btn){
  if(window._punyaPaket===true||window._akunAdmin===true||window._cekPaketUnduh)return true;
  if(!(GAKUN&&GAKUN.email&&GAKUN.tok))return true;
  window._cekPaketUnduh=true;
  var lbl=btn&&btn.innerHTML;if(btn){btn.disabled=true;btn.textContent=' Memeriksa paket Anda…';}
  var beres=false,akhir=function(bayar){if(beres)return;beres=true;clearTimeout(tm);
    if(btn){btn.disabled=false;if(lbl)btn.innerHTML=lbl;}
    if(bayar&&window._akunAdmin!==true){try{tandaiPaket();}catch(e){}}
    try{trk('lihat',{t:'cekpaketunduh',b:bayar?1:0});}catch(e){}
    lanjut();};
  /* Server lambat/putus ≠ bukan pembeli (pemilik, 17 Nov 2026: "periksa kata
     gratis pada file berbayar"). Dulu batas 4 detik lalu dianggap gratis —
     pembeli di sinyal lemah bisa menerima berkas bertanda "versi gratis".
     Kini 8 detik, dan bila tetap tak terjawab, perangkat yang sudah tercatat
     sebagai pembeli (GAKUN.bayar) tetap diperlakukan sebagai pembeli. */
  var ingat=function(){return !!(GAKUN&&GAKUN.bayar);};
  var tm=setTimeout(function(){akhir(ingat());},8000);
  fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'hakcepat',email:GAKUN.email,tok:GAKUN.tok})})
    .then(function(r){return r.json();}).then(function(j){akhir(j&&j.ok?!!j.berbayar:ingat());}).catch(function(){akhir(ingat());});
  return false;
}
function unduhWord(btn){
  if(!GKLAIM||!GKLAIM.dok)return;
  if(!pastikanJudulUnduh())return;
  /* sebelum wordTerkunci(): pembeli yang belum terbaca jangan disodori "Word terkunci" */
  if(!pastikanPaketUnduh(function(){unduhWord(btn);},btn))return;
  /* modul gratis pertama: ketuk Word → langsung halaman paket (pemilik, 8 Des 2026) */
  if(wordTerkunci()){if(((GKLAIM&&GKLAIM.urutGratis)||2)<=1)paketDariWord();else lembarWordPaket();return;}
  if(!bolehUnduhModul())return;
  if(!pastikanWaUnduh(function(){unduhWord(btn);})){return;}
  var p=GKLAIM.p,dok=GKLAIM.dok,nama=GKLAIM.nama||($('fNama').value||'');
  trk('unduhw',{m:dok.materi,kop:window._pakaiKop===false?'tanpa':'berkop'});
  var lbl=btn&&btn.innerHTML;   // innerHTML: tombol utama punya baris kecil di dalamnya
  if(btn){btn.disabled=true;btn.textContent=' Menyiapkan berkas…';}
  return fotoSampul().then(function(foto){
    return pngGambarModul(dok).then(function(gm){return qrPaketPng().then(function(){return [foto,gm];});});
  }).then(function(fg){
    var foto=fg[0];
    if(btn){btn.disabled=false;if(lbl)btn.innerHTML=lbl;}
    /* .docx WAJIB jadi — tanpa cadangan .doc (tampilannya cacat di Word).
       1) docxgen.js belum termuat (jaringan putus saat halaman dibuka) →
          dimuat ulang; 2) gagal merakit → dicoba sekali lagi TANPA potret
          sampul & gambar LKPD (data gambar rusak = sebab tersering; sampul
          teks & isi modul tetap utuh); 3) masih gagal → guru ditawari PDF,
          dan kegagalannya tercatat (docxgagal) supaya bisa diperbaiki. */
    return pastikanDocxGen().then(function(){
      try{ return _turunkanDocx(dok,p,nama,foto,fg[1]); }
      catch(e1){
        trk('docxulang',{e:String((e1&&e1.message)||e1).slice(0,120)});
        return _turunkanDocx(dok,p,nama,'',{});
      }
    }).catch(function(e){
      trk('docxgagal',{e:String((e&&e.message)||e).slice(0,120),m:dok.materi||''});
      wordGagal();
    });
  });
}
/* docxgen.js dimuat ulang bila belum ada (maks. 2 kali, 15 detik tiap kali) */
function pastikanDocxGen(){
  if(window.DocxGen&&typeof DocxGen.buat==='function')return Promise.resolve();
  function muat(ke){
    return new Promise(function(ok,gagal){
      var sc=document.createElement('script'),t=setTimeout(function(){gagal(new Error('docxgen.js lambat dimuat'));},15000);
      sc.src='/docxgen.js?ulang='+Date.now();
      sc.onload=function(){clearTimeout(t);window.DocxGen&&typeof DocxGen.buat==='function'?ok():gagal(new Error('docxgen.js kosong'));};
      sc.onerror=function(){clearTimeout(t);gagal(new Error('docxgen.js gagal dimuat'));};
      document.head.appendChild(sc);
    }).catch(function(e){if(ke<2)return muat(ke+1);throw e;});
  }
  return muat(1);
}
/* Word benar-benar gagal dibuat: jujur, lalu beri jalan yang pasti berhasil. */
function wordGagal(){
  var lama=$('wordGagal');if(lama)lama.remove();
  var d=document.createElement('div');d.id='wordGagal';d.setAttribute('role','alertdialog');d.setAttribute('aria-modal','true');
  d.style.cssText='position:fixed;inset:0;z-index:9800;background:rgba(2,30,24,.6);display:flex;align-items:center;justify-content:center;padding:16px';
  d.innerHTML='<div style="background:#fff;border-radius:16px;max-width:360px;width:100%;padding:18px 16px;text-align:center;font-family:inherit;color:#17332A">'
    +'<div style="font-size:30px">️</div><b style="display:block;font-size:16px;margin:4px 0 6px">Berkas Word belum berhasil dibuat</b>'
    +'<p style="font-size:13px;line-height:1.5;color:#5D6F66;margin:0 0 14px">Koneksi atau perangkat sedang tersendat. Coba sekali lagi, atau unduh PDF — isinya sama persis.</p>'
    +'<button type="button" id="wgUlang" style="width:100%;border:none;border-radius:12px;padding:12px;background:linear-gradient(180deg,#FFD166,#F0A62F);color:#3A2600;font-weight:900;font-size:14px;font-family:inherit;margin-bottom:8px"> Coba buat Word lagi</button>'
    +'<button type="button" id="wgPdf" style="width:100%;border:1.5px solid #0B3D2E;border-radius:12px;padding:11px;background:#fff;color:#0B3D2E;font-weight:800;font-size:14px;font-family:inherit"> Unduh PDF saja</button>'
    +'<button type="button" id="wgTutup" style="margin-top:10px;border:none;background:none;color:#8A978F;font-weight:700;font-size:12px;font-family:inherit">Tutup</button></div>';
  document.body.appendChild(d);
  var tutup=function(){d.remove();};
  $('wgUlang').onclick=function(){tutup();trk('cta',{k:'docxulangi'});unduhWord();};
  $('wgPdf').onclick=function(){tutup();trk('cta',{k:'docxkepdf'});unduhPdf();};
  $('wgTutup').onclick=tutup;
}
/* Gambar LKPD & soal untuk Word: SVG yang sama dengan lembar layar, diubah
   jadi PNG (Word tidak membaca SVG dengan andal, terutama WPS di HP).
   Gagal satu gambar → gambar itu saja yang dilewati; unduhan tetap jalan.
   Batas waktunya 12 detik, bukan 4: di HP murah, tujuh SVG yang didekode
   serentak sambil sampul difoto bisa melewati 4 detik, dan setiap yang lewat
   dahulu diam-diam hilang dari berkas Word — gurunya melihat gambar di layar
   tetapi tidak di Word. Yang gagal dicoba sekali lagi sebelum dilewati.
   Lebar PNG maksimal ±1600 px (≥ 230 dpi pada lebar penuh 17,6 cm). Gambar
   kecil (dadu, jam, termometer) boleh diperbesar sampai 6×, supaya tetap
   ≥ 200 dpi saat dicetak di Word. */
function _pngDariSvg(svg,w,h){
  return new Promise(function(ok){
    try{
      var skala=Math.min(6,1600/w),img=new Image(),t=setTimeout(function(){ok('');},12000);
      img.onload=function(){
        clearTimeout(t);
        try{
          var c=document.createElement('canvas');c.width=Math.round(w*skala);c.height=Math.round(h*skala);
          var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
          ok(c.toDataURL('image/png'));
        }catch(e){ok('');}
      };
      img.onerror=function(){clearTimeout(t);ok('');};
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    }catch(e){ok('');}
  });
}
function pngGambarModul(dok){
  var M=gbrModul(dok),hasil={};
  if(!M)return Promise.resolve(hasil);
  return Promise.all(Object.keys(M).map(function(k){
    var g,o=M[k],kartu=k!=='kepala'&&o.nomor&&GambarModul.kartu;
    try{g=kartu?GambarModul.kartu(o):GambarModul.gambarkan(o);}catch(e){return null;}
    /* tata letak Word = layar: gambar tinggi di samping pilihan / teks langkah */
    var sb=false,lbS=0;
    if(kartu){try{var q=o.di==='pg'&&dok.soal&&dok.soal.pg?dok.soal.pg[o.no-1]:null;sb=GambarModul.samping(o,q?q.opsi:[]);lbS=GambarModul.lebarSamping(o);}catch(e){}}
    var kg=null;try{kg=/^lkpd/.test(k)&&!(dok&&dok._tanpaKunci)&&GambarModul.kunciGambar?GambarModul.kunciGambar(o):null;}catch(e){}
    return _pngDariSvg(g.svg,g.w,g.h).then(function(du){return du||_pngDariSvg(g.svg,g.w,g.h);}).then(function(du){
      if(du)hasil[k]={du:du,w:g.w,h:g.h,lebar:g.lebar,judul:k==='kepala'?'Kepala LKPD':'Gambar '+k,
        nomor:o.nomor||0,nama:kartu?GambarModul.namaGambar(o):'',samping:sb,lebarSamping:lbS,
        lembarKerja:(GambarModul.LEMBAR_KERJA||[]).indexOf(o.jenis)>=0};
      /* kunci guru (TTS terisi / cari kata dilingkari) untuk halaman kunci Word */
      if(!kg)return;
      return _pngDariSvg(kg.svg,kg.w,kg.h).then(function(dk){
        hasil['kunci_'+k]={du:dk||'',w:kg.w,h:kg.h,lebar:Math.min(.7,kg.lebar||.6),judul:'Kunci '+k,nama:GambarModul.namaGambar(o),teks:GambarModul.kunciTeks(o)};
      });
    });
  })).then(function(){return hasil;},function(){return hasil;});
}
/* materi setahun mapel·kelas modul ini (alias mapel & daftar buku ikut) —
   dipakai halaman tawaran Word & PDF */
function materiSetahunDok(p,dok){
  var AL=window.MAPEL_ALIAS||{}, kunciMateri=[p.mapel], materiSetahun=[];
  if(AL[low(p.mapel)])kunciMateri.push(AL[low(p.mapel)]);
  kunciMateri.forEach(function(mp){
    (window.materiUntuk?window.materiUntuk(p.jenjang,mp,p.kelas):[]).forEach(function(m){
      if(materiSetahun.indexOf(m)<0)materiSetahun.push(m);
    });
  });
  var sbDoc=setahunBuku(p);if(sbDoc)materiSetahun=sbDoc.slice();
  if(materiSetahun.map(low).indexOf(low((dok&&dok.materi)||p.materi))<0)materiSetahun.unshift((dok&&dok.materi)||p.materi);
  return materiSetahun;
}
/* materi yang sudah disusun guru untuk jenjang·mapel·kelas yang sama
   (riwayat di perangkat ini) — "N materi sudah jadi" di sapaan setahun */
function materiSudahDok(p){
  return (RIWAYAT||[]).filter(function(x){var q=x&&x.p||{};return low(q.jenjang)===low(p.jenjang)&&low(q.mapel)===low(p.mapel)&&low(q.kelas)===low(p.kelas);})
    .map(function(x){return x.p.materi;});
}
function _turunkanDocx(dok,p,nama,foto,gm){
  var sek=sekolahLengkap(), mad=/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang);
  var slb=isSLB(p.jenjang), kes=/^paket\s/i.test(p.jenjang||'');
  /* menit tiap tahapan & rincian alokasi diambil dari penghitung yang SAMA
     dengan yang dipakai layar, supaya angka di Word identik dengan aplikasi */
  var mn=Array.isArray(dok&&dok.menit)?dok.menit:menitDok(dok,p.jenjang);
  var materiSetahun=materiSetahunDok(p,dok);
  var bytes=DocxGen.buat({
    dok:(window.GambarModul?GambarModul.sesuaikanTeks(dok,gm||{}):dok), p:p, nama:nama, sek:sek, kop:_kopDoc(p), gambarModul:gm||{}, gambarInfo:infoGambar(dok),
    temaWarna:(window.GambarModul&&GambarModul.temaJenjang?GambarModul.temaJenjang(p.jenjang):null),
    pakaiKop:window._pakaiKop!==false,
    logo:_logoDocx(), sampul:foto||'',
    ta:window._lastTa||taPilih(), kota:kotaSek(),
    tahunTtd:tahunTtdPilih(p),
    email:(window.GAKUN||{}).email||'', materiSetahun:materiSetahun, sudah:materiSudahDok(p),
    memberUrl:'https://yulianto.com/app',
    /* kode QR ke halaman paket di halaman tawaran — semua modul gratis */
    qr:(window._punyaPaket&&window._akunAdmin!==true)?'':(window._qrPaketPng||''),
    offer:{
      freeRemaining:(typeof GKLAIM.sisa==='number'?GKLAIM.sisa:window._sisaGratis),
      totalMaterials:materiSetahun.length,
      packages:[
        {jumlah:10,harga:HARGA_PAKET[1],coret:(HARGA_CORET||{})[1]||0},
        {jumlah:30,harga:HARGA_PAKET[3],coret:(HARGA_CORET||{})[3]||0},
        {jumlah:60,harga:HARGA_PAKET[6],coret:(HARGA_CORET||{})[6]||0}
      ]
    },
    /* angka halaman yang sama dengan tawaran tumpuk di layar */
    halaman:(function(){var n=hitungHalamanModul();return n?{gratis:n,lengkap:n+TAMBAH_HAL_PREMIUM}:null;})(),
    alokasi:dok.alokasi||alokasiTeks(p.jenjang,null,(dok.kegiatan||[]).length||null),
    menit:mn, alokasiPert:Array.isArray(mn)?mn.map(alokasiPert):alokasiPert(mn),
    kur:window._lastKur||'',
    rujukan:_rujukanTeks(p,mad,slb,kes),
    format:aturanTA(p).format,   // 'km2022' = Modul Ajar Kurikulum Merdeka format 2022 (TP ≤ 2024/2025)
    chipCP:aturanTA(p).chipCP(mad), chipSP:aturanTA(p).chipSP, acuanCP:aturanTA(p).acuanCP(dok,mad),
    chipATP:aturanTA(p).kur(mad?'Kurikulum Berbasis Cinta':'Kurikulum Merdeka'),
    kepalaLabel:slb?'SLB':(kes?(stSek()==='n'?'SKB':'PKBM'):(mad?'Madrasah':'Sekolah')),
    kepsek:(window.PDOK||{}).kepsek||'', nipkep:(window.PDOK||{}).nipkep||'',
    nip:(window.PDOK||{}).nip||'', guruLabel:kes?'Tutor':'Guru',
    /* Semua unduhan menerima konfirmasi yang selaras. Versi gratis memuat
       penawaran; pembeli mendapat konfirmasi hak paket tanpa upsell ulang. */
    penutup:(window._punyaPaket&&window._akunAdmin!==true)?'berbayar':'gratis',
    /* tautan kaki halaman (modul gratis saja) — hanya bila berkas ini memang
       modul yang barusan diklaim, supaya tautannya tidak menunjuk materi lain */
    urlModul:(!window._punyaPaket&&GKLAIM&&GKLAIM.slug&&GKLAIM.p&&low(GKLAIM.p.materi)===low(p.materi))?'https://www.yulianto.com/modul/'+GKLAIM.slug:''
  });
  var fn=namaBerkas('ModulAjar',[dok.materi||'Modul',p.mapel,p.kelas],'.docx');
  if(diWebview()){
    if(/iPhone|iPad|iPod/i.test(navigator.userAgent||'')){
      /* webview iOS MENELAN balasan attachment dari iframe tanpa jejak apa pun
         — jangan berpura-pura "unduhan dimulai"; langsung tunjukkan jalan
         keluarnya (salin tautan → Safari/Chrome, berkas terunduh di sana). */
      trk('cta',{k:'wvios'});
      if(!bukaDiChrome('word'))panelUnduhWv(fn);
    }else{
      /* browser tempelan Android: blob mati diam-diam → berkas diminta dari
         SERVER lewat form POST; webview menyerahkan balasan attachment ke
         pengelola unduhan Android. */
      kirimDocxServer(bytes,fn.replace(/\.docx$/i,''),dok.materi||p.materi||'');
      panelUnduhWv(fn); trk('cta',{k:'wvpost'});
      trk('berkasok',{j:'word',wv:1});
    }
  }else{
    var bl=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
    var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=fn;
    document.body.appendChild(a);a.click();
    /* BERKAS DISERAHKAN — beda dengan 'unduhw' yang dicatat saat tombol
       DIKETUK (sebelum berkasnya dibuat): ini dicatat sesudah berkasnya jadi
       dan diserahkan ke browser. Ukuran keberhasilan uji borang (op=abborang). */
    trk('berkasok',{j:'word'});
    setTimeout(function(){try{URL.revokeObjectURL(a.href);a.remove();}catch(e){}},2000);
    bantuBerkas(bytes,fn,dok.materi||p.materi||'');
  }
  tandaiUnduh();
  selesaiUnduhWord();
}
/* JALAN CADANGAN BERKAS WORD (pemilik, 27 Nov 2026): di laptop sebagian guru
   unduhan .docx dibajak pengelola unduhan WPS/adware dan diganti pemasang WPS
   bernama mirip (ModulAjar_…_wps_ld…). Sesudah unduhan Word, guru ditawari
   mengirim BERKAS YANG SAMA ke email akunnya (api/coba op=docxemail) atau ke
   WhatsApp lewat menu Bagikan perangkat (Web Share). Kirim langsung ke nomor
   WA memerlukan gateway WA berbayar — belum dipakai. */
function bantuBerkas(bytes,fn,materi){
  window._berkasTerakhir={bytes:bytes,fn:fn,m:materi};
  var el=$('bantuBerkas');if(!el)return;
  el.style.display='block';
  var be=$('btnKirimEmail');if(be)be.style.display=(window.GAKUN&&GAKUN.email&&GAKUN.tok)?'':'none';
  var ps=$('bantuBerkasPesan');if(ps)ps.textContent='';
}
function _fileBerkas(){
  var B=window._berkasTerakhir;if(!B)return null;
  try{return new File([B.bytes],B.fn,{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});}catch(e){return null;}
}
function kirimBerkasEmail(btn){
  var B=window._berkasTerakhir,ps=$('bantuBerkasPesan');if(!B)return;
  if(!(window.GAKUN&&GAKUN.email&&GAKUN.tok)){if(ps)ps.textContent='Email akun belum terbaca di halaman ini.';return;}
  var bin='',CH=0x8000;
  for(var i=0;i<B.bytes.length;i+=CH)bin+=String.fromCharCode.apply(null,B.bytes.subarray(i,i+CH));
  btn.disabled=true;var asli=btn.textContent;btn.textContent=' Mengirim…';
  trk('cta',{k:'kirimemail'});
  fetch('/api/coba',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'docxemail',b64:btoa(bin),fn:B.fn,m:B.m,em:GAKUN.email,gtok:GAKUN.tok,vid:VID,sid:SID})})
  .then(function(r){return r.json();}).then(function(j){
    btn.disabled=false;btn.textContent=asli;
    if(ps)ps.innerHTML=j.ok?' Terkirim ke <b>'+String(j.ke||GAKUN.email).replace(/[<>&]/g,'')+'</b> — cek Kotak Masuk (atau folder Spam/Promosi), lalu buka lampirannya.':'️ '+String(j.error||'Belum terkirim, coba lagi.').replace(/[<>&]/g,'');
  }).catch(function(){btn.disabled=false;btn.textContent=asli;if(ps)ps.textContent='️ Jaringan bermasalah, coba lagi.';});
}
function kirimBerkasWa(){
  var f=_fileBerkas(),ps=$('bantuBerkasPesan');if(!f)return;
  trk('cta',{k:'kirimwa'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){
    navigator.share({files:[f],title:f.name,text:'Modul ajar dari yulianto.com'}).catch(function(){});
    if(ps)ps.textContent='Pilih WhatsApp di menu Bagikan, lalu kirim ke nomor Anda sendiri (atau "Message yourself").';
  }else if(ps){
    ps.innerHTML='Perangkat ini belum bisa membagikan berkas langsung ke WhatsApp. Pakai <b> Kirim ke email saya</b>, atau buka modul ini di HP lalu kirim dari sana.';
  }
}
function kirimDocxServer(bytes,fn,materi){
  var bin='',CH=0x8000;
  for(var i=0;i<bytes.length;i+=CH)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH));
  var ifr=document.getElementById('dlFrame');
  if(!ifr){ifr=document.createElement('iframe');ifr.name='dlFrame';ifr.id='dlFrame';ifr.style.display='none';document.body.appendChild(ifr);}
  var f=document.createElement('form');f.method='POST';f.action='/api/coba';f.target='dlFrame';f.style.display='none';
  var isiF=function(n,v){var t=document.createElement('textarea');t.name=n;t.value=v;f.appendChild(t);};
  isiF('op','docxfile');isiF('fn',fn);isiF('b64',btoa(bin));isiF('m',materi);
  isiF('em',(window.GAKUN||{}).email||'');isiF('gtok',(window.GAKUN||{}).tok||'');isiF('vid',VID);isiF('sid',SID);isiF('wv','1');
  document.body.appendChild(f);f.submit();
  setTimeout(function(){try{f.remove();}catch(e){}},6000);
}
/* Di browser dalam aplikasi (FB/IG) PDF memang wajib lewat Chrome — dikatakan
   apa adanya di tombolnya, supaya guru memilih Word yang tanpa hambatan. */
function tandaiPdfWebview(){
  var bp=$('btnPdf');
  if(!bp||!diWebview()||bp.getAttribute('data-wv'))return;
  bp.setAttribute('data-wv','1');
  bp.innerHTML='️ Cetak / Simpan PDF<small>perlu dibuka di Chrome dulu</small>';
}
/* panel kecil sesudah unduhan webview dipicu — plus jalan keluar bila gagal */
function panelUnduhWv(fn){
  var ada=$('wvSheet');if(ada)ada.remove();
  var d=document.createElement('div');d.id='wvSheet';
  d.innerHTML='<div class="wmKotak"><div class="wmJudul">️ Unduhan dimulai…</div>'
   +'<div class="wmTeks">Berkas <b>'+esc(fn)+'</b> sedang diunduh — cek <b>panel notifikasi</b> atau folder <b>Download</b> HP.</div>'
   +'<div class="wmTeks">Tidak muncul dalam ±10 detik? Buka lewat browser HP:</div>'
   +'<button class="cta" style="width:100%" onclick="document.getElementById(\'wvSheet\').remove();bukaDiChrome(\'word\')"> Cara buka di Chrome</button>'
   +'<div class="wmBatal" onclick="document.getElementById(\'wvSheet\').remove()">sudah terunduh ✓</div></div>';
  document.body.appendChild(d);
}
/* Mengunduh TIDAK lagi menghabiskan jatah — jatahnya 3 modul bertahap per akun &
   perangkat, dan servernya yang menghitung (klaim/genok, bukan unduhan).
   Dulu di sini klien MENGUNCI DIRINYA SENDIRI (_jatahHabis='unduh') begitu
   unduhan pertama selesai; dengan jatah 3 itu justru membatalkan janji iklan
   tepat di detik guru paling senang. Kini penolakan hanya datang dari server.
   Unduhan tetap dicatat ke server lewat permintaan sungguhan (op:'unduh') —
   tidak bergantung pada sendBeacon yang bisa hilang diam-diam. */
/* Bilah melayang halaman formulir IKUT sadar keadaan — teks bawaannya
   "Buat Modul Saya — GRATIS" menyesatkan begitu jatah habis: guru diajak
   membuat modul gratis yang sudah tidak bisa. Kini: jatah habis → ajakan
   lihat paket; punya kredit 3-teman → ajakan pakai modul bonus. */
function aturBarLantai(){
  var bf=$('barForm');if(!bf)return;
  var b=bf.querySelector('button'),s=bf.querySelector('.bsub2');
  if(!b)return;
  if(window._akunAdmin===true){
    b.textContent=' Buat Modul Saya — MODE ADMIN';
    if(s)s.textContent='tanpa batas harian · bebas mapel dan kelas';
    b.onclick=keForm;
  }else if(window._punyaPaket){
    b.textContent=' Buat Modul Saya — PAKET AKTIF';
    if(s)s.textContent='gunakan kuota paket Anda · bebas mapel dan kelas';
    b.onclick=keForm;
  }else if(window._jatahHabis&&window._refBonusSiap){
    b.textContent=' Buat Modul Bonus (gratis)';
    if(s)s.textContent='kredit 3-teman kamu siap dipakai hari ini';
    b.onclick=keForm;
  }else if(window._jatahHabis){
    /* Versi lama menulis "≈Rp3.000/materi · semua N materi setahun" — Rp35.000
       dibagi jumlah materi — padahal Rp35.000 hanya berisi 10 modul: untuk mapel
       ber-12 materi angka itu menjanjikan setahun penuh dengan harga yang tidak
       mencukupinya. Kini "semua N materi" hanya disebut bila Paket 10 Modul memang
       mencakup semuanya (N ≤ 10); selebihnya umpan Rp…/modul BESERTA paketnya. */
    var pmB=(function(){try{return papanMateri();}catch(e){return {total:0};}})();
    var cukupB=pmB.total>0&&pmB.total<=10;
    b.textContent=' Lihat Paket 10, 30, atau 60 Modul';
    if(s)s.textContent=(cukupB
        ? hargaMasuk()+' cukup untuk semua '+pmB.total+' materi setahun'
        : 'mulai '+hargaTermurahPerModul()+'/modul di Paket 60 · bebas mapel dan kelas')
      +' · atau gratis: ajak 2 teman';
    b.onclick=function(){
      trk('cta',{k:'barpaket'});
      if(!window._tawaranBuka){bukaTawaranHabis(window._jatahHabis==='unduh'?'unduh':null);return;}
      var d=$('duaCara');var el=(d&&d.style.display==='block')?d:$('lockJudul2');
      if(el){try{el.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}}
    };
  }
}
/* LEMBAR "MODUL SIAP DIUNDUH" (pemilik, 23 Okt 2026). Panel Jejak: banyak guru
   bertanya ke admin "bagaimana mengunduhnya?" sesudah klaim — halaman tetap di
   posisinya dan tombol unduh ada di luar layar. Begitu klaim berhasil, lembar
   ini menyodorkan Word & PDF besar-besar + ke mana berkasnya masuk. Tawaran
   paket tetap terbit sesudah berkas turun (alur unduh tidak diubah). */
function tutupSiapUnduh(){var d=$('siapUnduh');if(d)d.remove();}
/* Berkas yang diunduh akun ini versi gratis (bertanda air)? Sama dengan
   penentu `penutup` Word: pembeli paket (bukan admin) menerima berkas bersih. */
function berkasGratis(){return !(window._punyaPaket&&window._akunAdmin!==true);}
/* PDF gratis: tanda air (CSS cetak-wm). Kotak "Catatan versi gratis"
   khusus Word (docxgen.js) — tidak di halaman web/PDF (pemilik, 27 Okt 2026). */
function pasangWmCetak(){try{
  document.body.classList.toggle('cetak-wm',!!(window._penuhMode&&berkasGratis()));
  /* MODUL GRATIS KE-2 & KE-3 (pemilik, 1 Nov 2026): Word dikunci, PDF tetap
     bisa dicetak tetapi bertanda air TEGAS berulang di tiap halaman isi —
     isi tetap terbaca; ikut tercetak. Sampul & lembar tawaran bersih. */
  var tegas=!!(window._penuhMode&&typeof wordTerkunci==='function'&&wordTerkunci());
  document.body.classList.toggle('cetak-wm2',tegas);
  if(tegas){
    var ke=(GKLAIM&&GKLAIM.urutGratis)||2,t='MODUL GRATIS KE-'+ke+' · yulianto.com',baris=t+'     '+t+'     '+t;
    [].forEach.call(document.querySelectorAll('#lembar>.kertas'),function(k){
      k.setAttribute('data-wm2',baris);
      k.setAttribute('data-wm2k','Versi gratis ke-'+ke+' · ber-watermark — versi BERSIH mulai '+hargaTermurahPerModul()+'/modul di Paket 60 + Prota, CP·ATP, Jurnal & PPT: yulianto.com/app');
    });
  }
}catch(e){}}
try{window.addEventListener('beforeprint',pasangWmCetak);}catch(e){}
/* MODUL GRATIS KE-2 & KE-3 = PDF SAJA (pemilik, 28 Okt 2026). Server
   menandai klaim pdfSaja menurut urutan modul gratis ORANG ini (lintas
   akun); Word modul berikutnya lewat Paket. Pembeli & admin tidak terkena. */
function wordTerkunci(){return !!(GKLAIM&&GKLAIM.pdfSaja&&berkasGratis());}
/* WORD MODUL GRATIS PERTAMA → HALAMAN PAKET (pemilik, 8 Des 2026: "saat di
   klik bertuliskan word untuk pemilik paket, bebas watermark bersih lengkap
   … dan menawarkan halaman paket"). Kartu atas halaman paket diganti pesan
   Word (lihat akhirPromo, _habisAlasan 'wordkunci') + jalan pulang Simpan PDF. */
function pasangPdfMelayang(){
  try{
    /* kartu D (pemilik, 8 Des 2026): "Modul gratis Anda tetap aman" + Unduh PDF + ✕.
       Ditutup → tidak muncul lagi di kunjungan halaman ini. */
    var ada=!!(window.GKLAIM&&GKLAIM.dok&&window._penuhMode&&typeof berkasGratis==='function'&&berkasGratis()&&!window._pdfMelayangTutup);
    document.body.classList.toggle('pdfGratisAda',ada);
    if(!ada||$('pdfMelayang'))return;
    var d=document.createElement('div');d.id='pdfMelayang';d.setAttribute('role','region');d.setAttribute('aria-label','Simpan PDF modul gratis');
    d.innerHTML='<span class="pm-t"><b>Belum perlu Word?</b>Simpan versi gratisnya.</span>'
      +'<button type="button" class="pm-u"> Unduh PDF gratis</button><button type="button" class="pm-x" aria-label="Tutup">✕</button>';
    d.querySelector('.pm-u').onclick=function(){trk('cta',{k:'pdfmelayang',d:window._habisAlasan||''});kembaliKeModul();setTimeout(unduhPdf,350);};
    d.querySelector('.pm-x').onclick=function(){trk('cta',{k:'pdfmelayangtutup'});window._pdfMelayangTutup=true;document.body.classList.remove('pdfGratisAda');};
    document.body.appendChild(d);
  }catch(e){}
}
var IKON_DOCX='<svg width="54" height="66" viewBox="0 0 54 66" aria-hidden="true" style="flex:0 0 auto"><path d="M4 2h32l16 16v44a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#eaf1fb" stroke="#2b5fb8" stroke-width="2"/><path d="M36 2v14a2 2 0 0 0 2 2h14" fill="#cfdcf3" stroke="#2b5fb8" stroke-width="2"/><rect x="9" y="24" width="30" height="3" rx="1.5" fill="#9db4dc"/><rect x="9" y="31" width="36" height="3" rx="1.5" fill="#9db4dc"/><rect x="9" y="38" width="24" height="3" rx="1.5" fill="#9db4dc"/><rect x="6" y="47" width="42" height="13" rx="3" fill="#2b5fb8"/><text x="27" y="57" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#fff">.DOCX</text><circle cx="45" cy="30" r="8" fill="#1d8f4e"/><path d="M41.5 33.5l1-3.2 5-5 2.2 2.2-5 5z" fill="#fff"/></svg>';
/* baris tabel kartu Word — modul gratis memuat LKPD untuk 2 pertemuannya; PPT khusus paket */
var BARIS_WORD_PAKET=[['Bisa diedit','—','✓'],['Watermark','ada','✓ bersih'],['Pertemuan','2','1–8'],['Kunci jawaban','—','✓'],['LKPD + PPT','LKPD saja','✓'],['Prota, Prosem, ATP','—','✓ setahun']];
function keDaftarPaketWord(){
  trk('cta',{k:'wordkuncipilih'});
  var t=$('lockJudul2')||document.querySelector('.hargagrid');
  if(t)try{t.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){t.scrollIntoView();}
  return false;
}
function paketDariWord(){
  tutupSiapUnduh();
  trk('cta',{k:'wordkunci',n:1});
  window._tawaranBuka=true;clearTimeout(window._jaringJam);
  window._habisAlasan='wordkunci';window._habisPesan='';
  _paketDipilih=true;pilihJalan('cepat',true);pilihPaket(3,true);
}
function lembarWordPaket(){
  tutupSiapUnduh();
  var ke=(GKLAIM&&GKLAIM.urutGratis)||2;
  var d=document.createElement('div');d.id='siapUnduh';
  d.setAttribute('role','dialog');d.setAttribute('aria-label','Word untuk Paket');
  d.innerHTML='<div class="su-k"><button type="button" class="su-x" aria-label="Tutup" data-su="tutup">✕</button>'
    /* (pemilik, 8 Des 2026) "word untuk pemilik paket, bebas watermark, bersih, lengkap" */
    +'<h3> Word untuk pemilik Paket</h3>'
    +'<p class="su-s">Word yang bisa diedit: <b>bebas watermark</b>, <b>bersih</b> tanpa catatan kaki, dan <b>lengkap</b> — 1–8 pertemuan, kunci jawaban, PPT tiap pertemuan. Modul gratis'+(ke>1?' ke-'+ke:'')+' ini tetap bisa Anda simpan sebagai <b>PDF</b> siap cetak.</p>'
    +'<button type="button" class="su-b su-w" data-su="paket"> Lihat Paket — Word bersih &amp; lengkap</button>'
    +'<button type="button" class="su-b su-p" data-su="pdf"> Simpan PDF</button>'
    +'<div class="su-h">Paket: Word &amp; PDF <b>tanpa watermark</b>, kunci jawaban, 1–8 pertemuan — <b>mulai '+hargaTermurahPerModul()+'/modul</b> di Paket 60.</div></div>';
  d.onclick=function(e){
    var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-su');
    if(!k&&t!==d)return;
    tutupSiapUnduh();
    if(k==='pdf'){trk('cta',{k:'wordkuncipdf'});unduhPdf();}
    else if(k==='paket'){trk('cta',{k:'wordkuncipaket'});bukaPaketDariHasil('wordkunci',3);}
    else trk('cta',{k:'wordkuncitutup'});
  };
  document.body.appendChild(d);
  trk('cta',{k:'wordkunci',n:ke});
}
function lembarSiapUnduh(materi){
  tutupSiapUnduh();
  if(!GKLAIM||!GKLAIM.dok||!window._penuhMode)return;
  var d=document.createElement('div');d.id='siapUnduh';
  d.setAttribute('role','dialog');d.setAttribute('aria-label','Modul siap diunduh');
  d.innerHTML='<div class="su-k"><button type="button" class="su-x" aria-label="Tutup" data-su="tutup">✕</button>'
    +(window._wordOto
      ?'<h3> Word “'+esc(materi||GKLAIM.dok.materi||'Anda')+'” sedang diunduh</h3>'
        +'<p class="su-s">Cek folder <b>Download / Unduhan</b> di HP Anda.</p>'
      :'<h3> Modul “'+esc(materi||GKLAIM.dok.materi||'Anda')+'” siap!</h3>'
        +'<p class="su-s">Tinggal satu ketukan — simpan ke HP / laptop Anda.</p>')
    +(window._wordOto
      ?'<button type="button" class="su-b su-w" data-su="pdf"> Simpan PDF juga</button>'
        +'<button type="button" class="su-l" data-su="word">Berkas Word belum turun? Ketuk di sini</button>'
      :(wordTerkunci()&&((GKLAIM&&GKLAIM.urutGratis)||2)>1)
      ?'<button type="button" class="su-b su-w" data-su="pdf"> Simpan PDF</button>'
        +'<button type="button" class="su-b su-p" data-su="word"> Word (.docx) — lewat Paket</button>'
      :'<button type="button" class="su-b su-w" data-su="word"> Unduh Word (.docx)'+(wordTerkunci()?' · khusus Paket':'')+'</button>'
        +'<button type="button" class="su-b su-p" data-su="pdf"> Simpan PDF</button>')
    +'<div class="su-h"> Berkas masuk ke folder <b>Download / Unduhan</b> di HP Anda. Tombol unduh juga selalu ada di bilah bawah layar.</div>'
    /* pengingat watermark versi gratis — ajakan menghapusnya lewat Paket */
    +(berkasGratis()?'<div class="su-wm"> '+(wordTerkunci()?'PDF modul gratis ke-'+((GKLAIM&&GKLAIM.urutGratis)||2)+' memakai <b>watermark jelas</b> “MODUL GRATIS · yulianto.com” di tiap halaman isi (ikut tercetak; isi tetap terbaca).':'Modul gratis memakai <b>watermark tipis</b> “yulianto.com · versi gratis” di tiap halaman.')+' Mau Word &amp; PDF <b>bersih tanpa watermark</b>?'
      +'<button type="button" data-su="paket"> Hapus watermark dengan Paket</button></div>':'')
    +'<button type="button" class="su-l" data-su="lihat">Lihat modulnya dulu ↓</button></div>';
  d.onclick=function(e){
    var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-su');
    if(!k&&t!==d)return;
    tutupSiapUnduh();
    if(k==='word'){trk('cta',{k:'siapword'});unduhWord($('btnWord'));}
    else if(k==='pdf'){trk('cta',{k:'siappdf'});unduhPdf();}
    else if(k==='paket'){trk('cta',{k:'siapwm'});bukaPaketDariHasil('watermark',3);}
    else trk('cta',{k:k==='lihat'?'siaplihat':'siaptutup'});
  };
  document.body.appendChild(d);
  trk('cta',{k:'siapunduh'});
}
/* Chat Admin menjawab dulu di halaman hasil: pertanyaan tersering sesudah
   klaim adalah cara mengunduh. Jawabannya tombol unduh — tanpa ajakan ke
   WhatsApp (pemilik, 23 Okt 2026). Jawaban tampil SEKALI per kunjungan;
   ketukan Chat Admin berikutnya langsung ke WhatsApp admin seperti biasa. */
function jawabChatUnduh(lanjut){
  if(!document.body.classList.contains('mode-hasil')||!window._penuhMode||!GKLAIM||!GKLAIM.dok)return false;
  if(window._chatDijawab){trk('cta',{k:'chatjawabwa'});return false;}
  window._chatDijawab=true;
  var ada=$('jawabUnduh');if(ada)ada.remove();
  var d=document.createElement('div');d.id='jawabUnduh';
  d.setAttribute('role','dialog');d.setAttribute('aria-label','Bantuan unduh modul');
  d.innerHTML='<div class="ju-k"><button type="button" class="su-x" aria-label="Tutup" data-ju="tutup">✕</button>'
    +'<p> <b>Mau unduh modulnya?</b> Ketuk tombol di bawah — berkas masuk ke folder <b>Download / Unduhan</b> di HP Anda.</p>'
    /* modul gratis yang Word-nya khusus Paket: jawaban utama = PDF gratis,
       Word hanya tombol kedua berlabel jujur (pemilik, 8 Des 2026: "chat bot
       kok kasih tombol word ya") */
    +(wordTerkunci()
      ?'<button type="button" class="ju-w" data-ju="pdf"> Unduh PDF gratis</button>'
        +'<button type="button" class="ju-p" data-ju="word"> Word (.docx) · khusus Paket</button>'
      :'<button type="button" class="ju-w" data-ju="word"> Unduh Word sekarang</button>'
        +'<button type="button" class="ju-p" data-ju="pdf"> Simpan PDF</button>')+'</div>';
  d.onclick=function(e){
    var t=e.target,k=t&&t.getAttribute&&t.getAttribute('data-ju');
    if(!k&&t!==d)return;
    d.remove();
    if(k==='word'){trk('cta',{k:'chatjawabword'});unduhWord($('btnWord'));}
    else if(k==='pdf'){trk('cta',{k:'chatjawabpdf'});unduhPdf();}
  };
  document.body.appendChild(d);
  trk('cta',{k:'chatjawab'});
  return true;
}
/* UJI MESIN (khusus admin): server menyebut mesin yang sungguh menyusun —
   "perpustakaan" (tidak memanggil mesin), "qwen3.8-flash", atau
   "qwen3.8-flash (tolak401) → 2.5-flash" bila Qwen gagal dan Gemini mengambil alih. */
function mesinUjiAdmin(){var e=window._akunAdmin===true&&document.getElementById('mesinUji');return e?e.value:'';}
function infoMesinAdmin(m){
  if(!Array.isArray(m)||!m.length)return;
  var d=$('infoMesin');if(d)d.remove();
  d=document.createElement('div');d.id='infoMesin';
  var dariPustaka=m[0]==='perpustakaan',qwenOk=m.some(function(x){return /qwen/i.test(x)&&!/\(/.test(x);});
  d.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:9800;max-width:520px;margin:0 auto;border-radius:12px;padding:10px 38px 10px 12px;font:600 12.5px/1.5 Poppins,Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);'
    +(dariPustaka?'background:#fff4d6;color:#5a4300;border:1.5px solid #e2c56e':qwenOk?'background:#efe9ff;color:#3b2a8a;border:1.5px solid #9b87f5':'background:#e8f6ee;color:#0f5a32;border:1.5px solid #8fd1aa');
  d.innerHTML=' <b>Admin · mesin:</b> '+esc(dariPustaka?'diambil dari perpustakaan — mesin tidak dipanggil (pilih materi baru untuk uji)':m.join(' → '))
    +'<button type="button" aria-label="Tutup" style="position:absolute;top:6px;right:8px;border:none;background:none;font-size:16px;cursor:pointer" onclick="this.parentNode.remove()">✕</button>';
  document.body.appendChild(d);
}
/* Kotak chat admin hanya untuk guru yang SUDAH MENGKLAIM modul dengan
   emailnya (pemilik, 21 Okt 2026) — akun bertoken dicek chat-admin.js. */
function sudahKlaim(){return !!(GKLAIM&&GKLAIM.p);}
function tandaiUnduh(jenis){
  window._unduhJenis=jenis||'word';   // tawaran tumpuk menyebut "Modul Word/PDF berhasil diunduh"
  try{
    var d=(GKLAIM&&GKLAIM.dok)||{}, p=(GKLAIM&&GKLAIM.p)||{};
    fetch('/api/coba',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
      body:JSON.stringify({op:'unduh',vid:VID,sid:SID,jenis:jenis||'word',
        materi:d.materi||p.materi||'',mapel:p.mapel||'',email:(window.GAKUN||{}).email||'',
        wa:(window.GAKUN||{}).wa||'',ref:REFBY||'',nama:(GKLAIM&&GKLAIM.nama)||'',
        wv:diWebview()?1:0})}).catch(function(){});
  }catch(e){}
}
/* ===== Halaman promosi yulianto.com di ujung PDF GRATIS =====
   Disisipkan sebagai lembar tersembunyi tepat sebelum mencetak (beforeprint
   menangkap juga Ctrl+P) — pembeli paket (body.berbayar/_punyaPaket) bebas
   promosi. Desain hanya garis & warna teks: latar sering tak ikut tercetak
   ("background graphics" mati bawaan di dialog cetak). */
function pasangPromoPdf(){
  try{
    var ada=$('promoPdf');
    if(window._punyaPaket){if(ada)ada.remove();return;}
    if(ada)return;
    var lem=$('lembar');
    if(!lem||!lem.querySelector('.kertas'))return;   // belum ada modul di layar
    var grn='#0B3D2E',gold='#C9A227';
    var d=document.createElement('div');
    d.className='kertas promoT';d.id='promoPdf';
    /* SENADA DENGAN TAWARAN TUMPUK & HALAMAN PENUTUP WORD (Okt 2026): angka
       halaman modul ini, yang bertambah, harga 10 → 30 → 60, bonus per paket.
       Sisa jatah / jeda 18 jam tidak diiklankan di halaman penjualan. */
    var hG=hitungHalamanModul(),hL=hG?hG+TAMBAH_HAL_PREMIUM:0,dk=(window.GKLAIM&&GKLAIM.dok)||{},nPert=(dk.kegiatan||[]).length;
    var sel='font-family:\'Segoe UI\',Arial,sans-serif;';
    /* sapaan setahun — sama dengan halaman tawaran Word (docxgen sapaanSetahun) */
    var sapaPdf='';
    try{
      var pS=(window.GKLAIM&&GKLAIM.p)||{},sem=materiSetahunDok(pS,dk);
      var SP=window.DocxGen&&DocxGen.sapaanSetahun?DocxGen.sapaanSetahun({p:pS,nama:(GKLAIM&&GKLAIM.nama)||(($('fNama')||{}).value||''),sek:(typeof sekolahLengkap==='function'?sekolahLengkap():''),sudah:materiSudahDok(pS)},sem,dk.materi||pS.materi||'',sem.length):null;
      /* SURAT SAPAAN (pemilik, 29 Okt 2026) — sama dengan Word: kop kecil,
         "Yth. Bapak/Ibu Guru …" besar, terima kasih, kemajuan, saran paket */
      if(SP){
        var nPenuh=SP.penuh.length,blok='';for(var bi=0;bi<20;bi++)blok+='<i style="display:inline-block;width:4.2%;height:7pt;margin-right:.6%;border-radius:2pt;background:'+(bi<nPenuh?'#158041':'#d9e5dc')+'"></i>';
        sapaPdf='<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5pt solid '+gold+';padding-bottom:3pt;margin-bottom:9pt">'
          +'<span style="font-family:\'Times New Roman\',serif;font-size:15pt;font-weight:bold;color:'+grn+'">yulianto<span style="color:'+gold+'">.com</span></span>'
          +'<span style="font-size:8pt;color:#5a6a60"><b style="color:#158041">✓ MODUL BERHASIL DISIMPAN</b> · <b style="color:'+grn+'">www.yulianto.com</b></span></div>'
          +'<div style="font-size:15pt;font-weight:900;color:'+grn+'">Yth. Bapak/Ibu Guru '+esc(SP.namaLengkap)+'</div>'
          +(SP.sekolah?'<div style="font-size:10pt;color:#5a6a60;margin-bottom:6pt">di '+esc(SP.sekolah)+'</div>':'<div style="height:6pt"></div>')
          +'<div style="font-size:11pt;line-height:1.5;color:#24443a">Terima kasih sudah menyusun modul <b style="color:'+grn+'">“'+esc(dk.materi||pS.materi||'')+'”</b> bersama kami. Modulnya sudah tersimpan di Member Area Bapak/Ibu — <b style="color:'+grn+'">yulianto.com/app</b> — dan bisa dibuka atau diunduh lagi kapan saja. '
          +esc(SP.mk)+' punya '+SP.total+' materi setahun, <b style="color:'+grn+'">'+SP.n+' sudah jadi.</b></div>'
          +'<div style="margin:6pt 0 4pt;display:flex;align-items:center;gap:6pt"><span style="flex:1">'+blok+'</span><b style="font-size:10pt;color:#158041">'+SP.n+'/'+SP.total+'</b></div>'
          +'<div style="background:#eaf7ee;font-size:12pt;font-weight:900;color:#176b45;padding:4pt 7pt;margin-bottom:7pt">'+esc(SP.ajakSurat)+'</div>'
          /* jembatan ke tabel — nada surat, bukan label iklan (pemilik) */
          +'<div style="font-size:11pt;line-height:1.5;color:#24443a;margin-bottom:5pt">Sebagai bahan pertimbangan, ini perbedaan modul gratis Bapak/Ibu dengan modul Paket:</div>';
      }
    }catch(e){}
    var kotak=function(lbl,angka,ket,bg,warna){return '<td style="width:50%;padding:10pt 6pt;background:'+bg+';text-align:center;border:1pt solid #d8bd68"><div style="font-size:8.5pt;font-weight:bold;color:'+warna+';letter-spacing:.5pt">'+lbl+'</div><div style="font-size:22pt;font-weight:900;color:'+warna+';margin:3pt 0">'+angka+'</div><div style="font-size:9pt;color:#5a6a60">'+ket+'</div></td>';};
    var tambah=[['Watermark &amp; catatan kaki',(typeof wordTerkunci==='function'&&wordTerkunci()&&((GKLAIM&&GKLAIM.urutGratis)||2)>1)?'tegas “modul gratis” + baris promosi':'tipis “versi gratis” + baris promosi','✓ Bersih tanpa watermark &amp; tanpa catatan kaki'],['Word yang bisa diedit','modul ke-1 saja','✓ semua modul'],['Pertemuan per materi',(nPert||2)+' (tetap)','1–8, pilih sendiri'],['Kunci jawaban PG &amp; esai','—','✓'],['Bank soal','5 PG + 3 esai','6 PG + 5 esai'],
      ['LKPD tiap pertemuan + prompt LKPD warna','—','✓'],['PPT bahan tayang tiap pertemuan','—','✓'],['Soal PTS/PAS + analisis butir soal','—','Paket 30 &amp; 60'],['Peta konsep, refleksi, remedial + pengayaan','—','✓'],['Kaldik &amp; Alokasi Waktu (libur SKB terisi)','—','✓'],['Prota &amp; Promes (Prosem) ber-kop','—','✓'],['CP · ATP · KKTP setahun ber-kop','—','✓'],['Jurnal Mengajar semester ber-kop','—','✓'],['Pilih model pembelajaran &amp; dimensi profil','—','PBL, PjBL, Discovery, Inkuiri, Kooperatif · 2–3 dimensi'],['Jeda antarmodul','18 jam','Tanpa jeda']];
    if(sapaPdf&&hG&&hL)tambah.unshift(['Jumlah halaman modul','±'+hG+' halaman',hL+'+ halaman']);
    /* WORD DI BARIS TERATAS & TEBAL (pemilik, 8 Des 2026): modul gratis
       pertama kini PDF saja — alasan terkuat membeli paket ditaruh paling atas */
    tambah.unshift(['<b>Word (.docx) yang bisa diedit</b>','— (PDF saja)','<b>✓ semua modul</b>']);
    var mtPromo=esc(dk.materi||((window.GKLAIM&&GKLAIM.p)||{}).materi||'');
    var paket=[1,3,6].map(function(n){
      var bn=n===1?'tanpa bonus':(n===3?' 3 bonus · Rp150.000':' 6 bonus · Rp272.000');
      return '<td style="width:33%;padding:7pt 4pt;text-align:center;border:1pt solid #d8bd68;background:'+(n===3?'#f4fbf6':'#fffaf0')+'">'
        +'<div style="font-size:7.5pt;font-weight:bold;color:'+(n===3?'#176b45':'#8a6100')+'">'+(n===3?'REKOMENDASI':(n===6?'PALING HEMAT':'&nbsp;'))+'</div>'
        +'<div style="font-size:9.5pt;font-weight:bold;color:#34483b">Paket '+(n*10)+' Modul</div>'
        +'<div style="font-size:14pt;font-weight:900;color:'+grn+'">'+rpH(satuanPaket(n))+'/modul</div>'
        +'<div style="font-size:9pt">'+(HARGA_CORET&&HARGA_CORET[n]?'<s style="color:#a2957a">'+rpH(HARGA_CORET[n])+'</s> ':'')+'<b>'+rpH(HARGA_PAKET[n])+'</b></div>'
        +'<div style="font-size:8.5pt;font-weight:bold;color:'+(n===1?'#9a8f76':'#6b4600')+';margin-top:2pt">'+bn+'</div></td>';}).join('');
    d.innerHTML=
      '<div style="border-top:5px solid '+grn+'"></div><div style="border-top:2px solid '+gold+';margin-top:2px"></div>'
      +'<div class="promoIsi" style="padding:4.5% 6.5%;'+sel+'color:#12332a">'
      +(sapaPdf||('<div style="text-align:center"><div style="font-family:\'Times New Roman\',serif;font-size:24pt;font-weight:bold;color:'+grn+'">yulianto<span style="color:'+gold+'">.com</span></div>'
      +'<div style="font-size:9pt;font-weight:bold;color:#176b45;letter-spacing:.5pt;margin-top:6pt">MODUL ANDA vs PAKET LENGKAP</div>'
      +'<div style="font-size:15pt;font-weight:900;margin:3pt 0 8pt">'+(hL?'Dengan Paket Lengkap, modul ini bisa '+hL+'+ halaman':'Dengan Paket Lengkap, modul ini jauh lebih lengkap')+'</div></div>'))
      /* surat: kotak gratis vs lengkap & ringkasan dilepas — isinya ada di tabel (pemilik) */
      +(sapaPdf?'':'<table style="width:100%;border-collapse:collapse"><tr>'
        +kotak('MODUL GRATIS ANDA',hG?hG+' halaman':'Versi gratis',(nPert?nPert+' pertemuan · ':'')+'tanpa kunci jawaban','#f3f1ea','#4a5a50')
        +kotak('PAKET LENGKAP',hL?hL+'+ halaman':'Lebih lengkap','hingga 8 pertemuan + kunci jawaban','#fff1c7','#7a5200')+'</tr></table>'
      +'<div style="text-align:center;font-size:9pt;font-weight:bold;color:#176b45;margin:6pt 0 2pt">'+(hL?'+'+(hL-hG)+' halaman: ':'Yang ditambahkan: ')+'kunci jawaban · LKPD tiap pertemuan · peta konsep · remedial &amp; pengayaan · refleksi · 6 PG + 5 esai</div>'
      +(hL?'<div style="text-align:center;font-size:7.5pt;font-style:italic;color:#7a847c;margin-bottom:8pt">Hitungan halaman A4 dari modul Anda; Paket Lengkap diukur dengan 8 pertemuan + lampiran Lengkap+.</div>':''))
      /* kalimat jujur: setelah paket aktif, versi gratis yang dibuka lagi dari
         Member Area tidak berwatermark, Word terbuka, kuota tidak terpotong
         (api/coba.js versiGratis · berkasGratis() false) */
      +'<div style="font-size:10pt;line-height:1.45;color:#24443a;margin-top:6pt;padding:4pt 7pt;border-left:3pt solid #158041;background:#f4fbf6"><b style="color:'+grn+'">Mau menyunting modul ini?</b> Setelah paket aktif, modul'+(mtPromo?' “'+mtPromo+'”':'')+' ini bisa dibuka lagi di Member Area dan diunduh <b>Word tanpa watermark</b>.</div>'
      /* umpan harga TETAP di atas tabel perbandingan (pemilik, 20 Okt 2026) */
      +'<div style="background:#f5c44e;text-align:center;padding:3pt 6pt;margin-top:4pt;font-size:10pt;font-weight:900;color:#2a1b00">'+(sapaPdf?'Modul gratis Bapak/Ibu vs modul Paket':'Semua kelebihan di bawah ini mulai '+hargaTermurahPerModul()+'/modul di Paket 60 Modul')+'</div>'
      +'<table style="width:100%;border-collapse:collapse;font-size:9pt;margin-top:4pt"><tr style="background:'+grn+';color:#fff"><th style="text-align:left;padding:3pt 6pt">Yang bertambah di setiap modul</th><th style="padding:3pt">GRATIS</th><th style="padding:3pt">PAKET LENGKAP</th></tr>'
        +tambah.map(function(r){return '<tr><td style="padding:1.8pt 6pt;border-bottom:1pt solid #eee3c8">'+r[0]+'</td><td style="text-align:center;color:#7a847c;border-bottom:1pt solid #eee3c8">'+r[1]+'</td><td style="text-align:center;font-weight:bold;color:#7a5200;background:#fff8e6;border-bottom:1pt solid #eee3c8">'+r[2]+'</td></tr>';}).join('')+'</table>'
      +'<div style="background:#f5c44e;text-align:center;margin-top:10pt;padding:5pt"><div style="font-size:17pt;font-weight:900;color:#2a1b00">Mulai '+hargaTermurahPerModul()+'/modul di Paket 60</div><div style="font-size:8.5pt;font-weight:bold;color:#4a3505">Sekali bayar · kuota tidak hangus · bebas mapel, kelas, dan semester</div></div>'
      +'<div style="text-align:center;margin-top:5pt;padding:4pt 6pt;background:#fff8e1;border:1pt solid #f0cf6e;font-size:9pt;color:#3f2e05"><b style="color:#8a6100;font-size:7.5pt;letter-spacing:.04em">HARGA PER MODUL — MAKIN BANYAK MODUL, MAKIN MURAH PER MODULNYA</b><br>'
        +[1,3,6].map(function(n){return '<b style="font-size:'+(n===6?'12pt;color:#b86e00':'10.5pt;color:#0b3d2e')+'">'+rpH(satuanPaket(n))+'</b> <span style="font-size:8pt;color:#6b5a2a">Paket '+(n*10)+(n===6?' ':'')+'</span>';}).join(' <b style="color:#b99a45">→</b> ')+'</div>'
      +'<table style="width:100%;border-collapse:collapse;margin-top:5pt"><tr>'+paket+'</tr></table>'
      +'<div style="text-align:center;background:#0B3D2E;color:#FFD976;font-size:10pt;font-weight:bold;margin-top:6pt;padding:4pt 6pt;border:1.5pt solid #f5c44e"> Kaldik, Alokasi Waktu, Prota, Promes, CP·ATP·KKTP &amp; Jurnal Mengajar ber-kop — <span style="color:#fff">termasuk di SEMUA paket (10, 30, 60) · libur SKB 3 Menteri &amp; minggu efektif terisi otomatis</span></div>'
      +'<div style="text-align:center;font-size:8.5pt;color:#34483b;margin-top:6pt;line-height:1.5"> <b>Paket 30:</b> Soal PTS &amp; PAS + analisis butir soal (Rp100rb) · Administrasi Kelas + Program Kerja Wali Kelas (Rp30rb) · Piagam Siswa (Rp20rb)<br> <b>Paket 60:</b> semua bonus Paket 30 + Paket e-Kinerja lengkap (Rp47rb) + Generator Deskripsi Rapor (Rp50rb) + Program Kerja Ekskul (Rp25rb)</div>'
      +'<div style="text-align:center;margin-top:9pt;display:flex;align-items:center;justify-content:center;gap:10pt"><span style="display:inline-block;background:'+grn+';color:#fff;font-weight:bold;font-size:11pt;padding:6pt 18pt">LANJUTKAN DENGAN PAKET LENGKAP → <span style="color:#f5c44e">yulianto.com/app</span></span>'
      /* KODE QR (11 Nov 2026) — modul gratis ke-2/3 yang dicetak dilihat rekan & kepala sekolah */
      +(berkasGratis()?'<span style="display:inline-flex;align-items:center;gap:5pt;font-size:7.5pt;color:'+grn+';text-align:left;line-height:1.3"><span style="width:62pt;display:inline-block">'+QR_PAKET_SVG.replace('<svg ','<svg style="width:100%;height:auto;display:block" ')+'</span>Pindai:<br>versi bersih<br>mulai '+hargaTermurahPerModul()+'/modul di Paket 60</span>':'')+'</div>'
      +(sapaPdf?'<div style="text-align:right;font-size:10pt;color:#5a6a60;margin-top:8pt"><i>Salam hangat,</i> <b style="color:'+grn+'">Tim yulianto.com</b></div>':'')
      +'<div style="border:1pt dashed #c9b878;padding:5pt 10pt;margin:9pt auto 0;max-width:80%;font-size:8.5pt;color:#8a6d1f;line-height:1.45;text-align:center"><b>Halaman ini bukan bagian dari modul.</b> Silakan hapus sebelum modul disetor — isi modul tidak akan berubah.</div>'
      +'</div>'
      +'<div style="border-top:2px solid '+gold+'"></div><div style="border-top:5px solid '+grn+';margin-top:2px"></div>';
    lem.appendChild(d);
    pasPromoSelembar(d);
  }catch(e){}
}
/* HALAMAN TAWARAN PDF WAJIB SELEMBAR (Nov 2026). Lembar cetak setinggi A4
   dengan overflow tersembunyi — isi yang lebih panjang TERPOTONG (tombol
   "Lanjutkan" & alamat Member Area hilang dari PDF). Tinggi isi diukur pada
   salinan selebar A4 di luar layar; bila melebihi, isi diperkecil (zoom)
   secukupnya. */
function pasPromoSelembar(d){
  try{
    var isi=d.querySelector('.promoIsi');if(!isi)return;
    isi.style.zoom='';
    var uji=d.cloneNode(true);uji.removeAttribute('id');
    uji.style.cssText='position:absolute;left:-10000px;top:0;display:block;width:210mm;height:auto;min-height:0;overflow:visible;font-size:12.5pt;box-shadow:none;margin:0';
    document.body.appendChild(uji);
    var mm=uji.getBoundingClientRect().width/210, batas=297*mm, tinggi=uji.scrollHeight;
    var hIsi=uji.querySelector('.promoIsi').offsetHeight, bingkai=Math.max(0,tinggi-hIsi);
    uji.remove();
    if(mm>0&&hIsi>0&&tinggi>batas-2){
      var z=Math.max(.7,Math.min(1,(batas-bingkai-6)/hIsi));
      isi.style.zoom=String(Math.floor(z*1000)/1000);
    }
  }catch(e){}
}
window.addEventListener('beforeprint',pasangPromoPdf);
/* NAMA BERKAS PDF (pemilik, 17 Nov 2026: "jangan ada kata gratisnya, itu
   diunduh user berbayar"). Peramban menamai PDF cetak dengan judul halaman —
   dulu "Coba Gratis — Modul Ajar Jadi Atas Nama Anda | yulianto.com". Selama
   mencetak, judul diganti nama berkas yang sama polanya dengan Word
   (ModulAjar_Materi_Mapel_Kelas_yulianto.com), lalu dikembalikan sesudahnya. */
var _judulAsli=null;
function judulCetak(){
  try{
    var d=(window.GKLAIM&&GKLAIM.dok)||{},p=window._pRender||(window.GKLAIM&&GKLAIM.p)||{};
    var nm=namaBerkas('ModulAjar',[d.materi||p.materi||'Modul',p.mapel,p.kelas],'');
    if(_judulAsli===null)_judulAsli=document.title;
    document.title=nm;
  }catch(e){}
}
function judulPulih(){if(_judulAsli!==null){document.title=_judulAsli;_judulAsli=null;}}
try{window.addEventListener('afterprint',function(){setTimeout(judulPulih,500);});}catch(e){}
function unduhPdf(){if(!bolehUnduhModul())return;if(!pastikanJudulUnduh())return;if(!pastikanPaketUnduh(unduhPdf))return;if(!pastikanWaUnduh(unduhPdf))return;if(bukaDiChrome('pdf'))return;trk('unduhp',{m:(GKLAIM&&GKLAIM.dok&&GKLAIM.dok.materi)||'',kop:window._pakaiKop===false?'tanpa':'berkop'});tandaiUnduh('pdf');pasangPromoPdf();pasangWmCetak();judulCetak();window.print();trk('berkasok',{j:'pdf'});selesaiUnduhPdf();}
/* Pembeli yang memilih PDF berhak atas layar sesudah unduh yang sama dengan
   Word (kuota, Prota & Prosem, kartu komisi). Dulu PDF selalu jatuh ke
   pamerUpsell, yang untuk pembeli hanya mencatat 'lewatmember' lalu berhenti —
   tawaran pembeli tak pernah muncul bagi yang mengunduh PDF. */
function selesaiUnduhPdf(){
  if(window._punyaPaket&&window._akunAdmin!==true){window._jenisUnduh='pdf';setTimeout(bukaAffiliateOffer,1600);return;}
  setTimeout(pamerUpsell,1600);
}
/* buka lipatan: guru yang ingin memeriksa isinya tetap bisa melihat semuanya */
function bukaLembar(){
  document.body.classList.remove('lipat');
  var b=$('bukaLembar');if(b)b.style.display='none';
  trk('cta',{k:'bukalembar'});
  /* lembar pembanding diukur saat lembar tampak (terlipat = lebar nol) */
  try{if(document.getElementById('pmBandingTunda'))pasangTawaranWm();}catch(e){}
  try{aturHalInd();}catch(e){}
}
/* ---- KAPAN TAWARAN PAKET BOLEH MUNCUL ----
   Sesudah email masuk, layar cuma punya satu tujuan: mengunduh. Tawaran ditahan
   sampai berkasnya benar-benar turun. Supaya guru yang tidak jadi mengunduh
   tetap kebagian, ada dua jaring: 30 detik diam, atau menggulir sampai dasar.
   Tidak memakai popup — di HP, popup mengganggu dihukum peringkat oleh Google. */
function tahanTawaran(){
  document.body.classList.add('tawaranTutup');
  document.body.classList.remove('tawaranBuka');
  window._tawaranBuka=false;
  /* Dua jaring lama — 30 detik diam dan gulir sampai dasar — DICABUT.
     Di mode penuh lembar modul dilipat (1 dari 18 tampil), jadi halamannya
     cuma 1286 px di layar 820 px: gulir maksimum 466 px, dan jaring gulir
     menyala di 346 px. Satu setengah usapan jari — cukup untuk menengok
     sampul modul — sudah memunculkan kartu harga sebelum guru sempat
     mengunduh. Terukur, bukan dikira-kira.

     Sekarang tawaran hanya dibuka oleh unduhan yang benar-benar terjadi.
     Konsekuensinya diterima sadar: guru yang membaca lalu pergi tanpa
     mengunduh tidak akan pernah melihat paket kuota modul. */
  clearTimeout(window._jaringJam);
  if(window._jaringGulir){
    window.removeEventListener('scroll',window._jaringGulir);
    window._jaringGulir=null;
  }
}
/* Satu-satunya pembuka tawaran: berkas yang benar-benar turun. Parameter
   sumber dipertahankan supaya pemanggil lama tetap sah, tapi apa pun isinya
   layarnya sama — tidak ada lagi keadaan "tawaran muncul padahal belum
   menerima apa-apa", jadi kartu #tungguUnduh tidak pernah dipakai lagi. */
function bukaTawaran(sumber){
  if(window._punyaPaket&&window._akunAdmin!==true)return;
  if(window._tawaranBuka)return; window._tawaranBuka=true;
  clearTimeout(window._jaringJam);
  var aj=$('ajakUnduh'), tg=$('tungguUnduh'), uu=$('unduhUlang');
  var sisa=window._sisaMateri||0, mk=window._materiKu||'Modulmu';
  if(aj){
    aj.innerHTML=' <b>'+esc(mk)+'</b> sudah jadi milikmu'
      +'<i>Tersimpan di HP-mu, atas namamu.'
      +(sisa?(' Tinggal <b>'+sisa+' materi lagi</b> untuk lengkap setahun.'):'')+'</i>';
    aj.style.display='block';
  }
  if(tg)tg.style.display='none';
  if(uu)uu.style.display='block';
  trk('tawaran',{k:sumber||'unduh'});
  /* PASCA-UNDUH memakai LAYAR CABANG yang sama dengan tembok jatah-habis —
     tapi berwajah perayaan (, tanpa gembok merah) dan kartu cepatnya
     personal: menyebut sisa materi & mapel guru itu sendiri. Harga tetap
     tersembunyi sampai jalurnya dipilih (halaman pendek). */
  window._habisAlasan='sukses';window._habisPesan='';
  /* Setiap keberhasilan unduh mendapat layar fokus ini sekali. Preferensi lama
     tetap dipakai untuk tembok jatah-habis, tetapi tidak boleh membuat momen
     pasca-unduh terlewat tanpa tawaran yang terbaca. */
  renderCabang();
}
/* ---- BUKTI PEMBELI ASLI: notifikasi bergantian 7 pembeli terakhir ----
   Data dari /api/coba?bukti=1 (lib/bukti-beli.js): hanya pembayaran yang
   mengaktifkan paket, nama 3 huruf + gelar (bintang di layar adalah teks
   tetap), kota, jenjang & mapel, tanggal. Ambang di server: kurang dari 3
   pembeli dalam 14 hari → daftar kosong → notifikasi tidak tampil.
   Irama: satu putaran (terbaru → ke-7), tiap kartu ±5 detik, lalu berhenti.
   Hanya untuk yang belum punya paket, hanya saat blok harga / tawaran sesudah
   unduh terlihat. Lihat docs/konsep-yakin-bayar.md. */
var _buktiJanji=null;
function muatBukti(){
  if(!_buktiJanji)_buktiJanji=fetch('/api/coba?bukti=1').then(function(r){return r.json();})
    .then(function(j){return (j&&j.ok)?j:{terakhir:[],minggu:null,suka:null};})
    .catch(function(){_buktiJanji=null;return {terakhir:[],minggu:null,suka:null};});
  return _buktiJanji;
}
var HARI_ID=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
var BULAN_ID=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
/* "2026-10-09" (tanggal WIB) → "terbaru" */
function hariBeli(tgl,kini){
  /* Pemilik (Okt 2026): semua tanggal ditampilkan "terbaru" — data pembeli
     diperbarui 3 jam sekali, jadi "kemarin"/tanggal lama tidak dipakai. */
  return /^(\d{4})-(\d{2})-(\d{2})$/.test(String(tgl||''))?'terbaru':'';
}
function kartuPembeli(b,i,n){
  var nama=b.awal?esc(b.awal)+'***':'Guru';
  var sub=[b.jenjang?'Guru '+esc(b.jenjang):'',b.mapel?esc(b.mapel):''].filter(Boolean).join(' · ');
  return '<span class="nb-av" aria-hidden="true">‍</span>'
    +'<div class="nb-isi"><b>'+nama+(b.gelar?', '+esc(b.gelar):'')+'</b>'+(b.kota?' dari <b>'+esc(b.kota)+'</b>':'')
    +(sub?'<small>'+sub+'</small>':'')
    +'<small><span class="nb-ok">✓ membeli paket</span> · <span class="nb-hr">'+esc(hariBeli(b.tgl))+'</span></small></div>'
    +'<span class="nb-n">'+(i+1)+'/'+n+'</span>'
    +'<button type="button" class="nb-x" aria-label="Tutup kabar pembeli" onclick="hentikanNotifBeli(true)">×</button>';
}
function gayaNotifBeli(){
  if($('gayaNotifBeli'))return;
  var st=document.createElement('style');st.id='gayaNotifBeli';
  st.textContent='.notif-beli{position:fixed;left:12px;right:12px;max-width:420px;margin:0 auto;z-index:10050;display:flex;gap:10px;align-items:center;background:#fff;border-radius:16px;padding:10px 12px;box-shadow:0 12px 32px rgba(0,0,0,.28);border-left:5px solid #22c55e;font-size:12.5px;line-height:1.4;color:#1e3a2e;opacity:0;transform:translateY(14px);transition:opacity .35s,transform .35s;pointer-events:none}'
    +'.notif-beli.on{opacity:1;transform:none;pointer-events:auto}'
    +'.notif-beli .nb-av{flex:0 0 36px;height:36px;border-radius:50%;background:#e3f4e6;display:grid;place-items:center;font-size:18px}'
    +'.notif-beli .nb-isi{flex:1;min-width:0}.notif-beli b{color:#0B3D2E}.notif-beli small{display:block;color:#6b7f74;font-size:11px}'
    +'.notif-beli .nb-ok{color:#1e7a46;font-weight:700}.notif-beli .nb-hr{color:#7a5a10;font-weight:800;background:#fff1c7;border-radius:6px;padding:0 6px}'
    +'.notif-beli .nb-n{align-self:flex-start;font-size:10px;color:#9aaba2}'
    +'.notif-beli .nb-x{align-self:flex-start;border:0;background:none;color:#9aaba2;font-size:17px;line-height:1;padding:0 0 0 2px;cursor:pointer}'
    +'.percaya{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#0B3D2E,#145c43);color:#fff;border-radius:16px;padding:12px 14px;margin:0 0 12px;box-shadow:0 8px 20px rgba(11,61,46,.18);text-align:left}'
    +'.percaya small{display:block;font-size:10px;font-weight:800;letter-spacing:.8px;color:#9fe0b8;text-transform:uppercase}'
    +'.percaya b{display:block;font-size:22px;line-height:1.1;color:#ffd166}.percaya em{display:block;font-style:normal;font-size:11.5px;color:#d7efe1;line-height:1.35}'
    +'.percaya .pc-av{display:flex;flex:0 0 auto}.percaya .pc-av i{font-style:normal;width:30px;height:30px;border-radius:50%;border:2px solid #0B3D2E;margin-left:-9px;display:grid;place-items:center;font-size:15px;background:#e3f4e6}'
    +'.percaya .pc-av i:first-child{margin-left:0;background:#fff1c7}.percaya .pc-av i:nth-child(3){background:#dce8ff}.percaya .pc-av i:nth-child(4){background:#ffe3ea}'
    +'.percaya .pc-live{margin-left:auto;align-self:flex-start;font-size:9.5px;font-weight:800;color:#bdf5d0;white-space:nowrap}'
    +'.percaya .pc-live:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#22c55e;margin-right:4px;box-shadow:0 0 0 3px rgba(34,197,94,.3)}'
    +'.percaya--terang{background:#fff;border:1.5px solid #cfe5d6;box-shadow:none;color:#1e3a2e;margin:0 0 10px}'
    +'.percaya--terang small{color:#2f6d4d}.percaya--terang b{color:#0B3D2E}.percaya--terang em{color:#4d6157}.percaya--terang .pc-av i{border-color:#fff}.percaya--terang .pc-live{color:#1e7a46}'
    +'@media (prefers-reduced-motion:reduce){.notif-beli{transition:none}}';
  document.head.appendChild(st);
}
/* Jarak dari bawah: di atas bilah lengket yang sedang terlihat, supaya kartu
   tidak menutupi tombol Bayar / Beli. */
function bawahNotifBeli(){
  var tinggi=0;
  ['#freeOfferOverlay .tt-lengket','#barKunci','#barForm'].forEach(function(q){
    var e=document.querySelector(q);if(!e)return;
    var r=e.getBoundingClientRect(),cs=getComputedStyle(e);
    if(cs.display==='none'||cs.visibility==='hidden'||r.height<10||r.top>=innerHeight)return;
    tinggi=Math.max(tinggi,innerHeight-r.top);
  });
  /* pil "Geser ke bawah" di tawaran (selagi tampil) tidak boleh tertutup kabar pembeli */
  var gl=document.querySelector('#freeOfferOverlay .tt-gulir');
  if(gl&&!gl.classList.contains('hilang')){var rg=gl.getBoundingClientRect();if(rg.height>10&&rg.top<innerHeight)tinggi=Math.max(tinggi,innerHeight-rg.top);}
  return Math.round(tinggi+12);
}
var _notifBeli={jalan:false,selesai:false,tm:null};
function hentikanNotifBeli(olehGuru){
  clearTimeout(_notifBeli.tm);_notifBeli.jalan=false;_notifBeli.selesai=true;
  var e=$('notifBeli');if(e){e.classList.remove('on');setTimeout(function(){if(e.parentNode)e.remove();},400);}
  if(olehGuru){try{trk('cta',{k:'notifbelitutup'});}catch(x){}}
}
function mulaiNotifBeli(tempat){
  if(_notifBeli.jalan||_notifBeli.selesai)return;
  if(window._punyaPaket===true&&window._akunAdmin!==true)return;   // pembeli tidak perlu diyakinkan lagi
  _notifBeli.jalan=true;
  muatBukti().then(function(d){
    var L=(d&&d.terakhir)||[];
    if(L.length<3){_notifBeli.jalan=false;return;}
    gayaNotifBeli();
    var el=document.createElement('div');el.id='notifBeli';el.className='notif-beli';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
    document.body.appendChild(el);
    try{trk('lihat',{t:'notifbeli',d:tempat||''});}catch(x){}
    var i=0;
    var tampil=function(){
      if(!_notifBeli.jalan)return;
      /* tawaran ditutup → kabarnya ikut berhenti */
      if(tempat==='tawaran'&&!$('freeOfferOverlay')){hentikanNotifBeli(false);return;}
      /* daftar habis → mulai lagi dari pembeli pertama (pemilik, Okt 2026):
         kabar tidak pernah hilang sendiri, hanya bila guru menutupnya */
      if(i>=L.length)i=0;
      el.innerHTML=kartuPembeli(L[i],i,L.length);el.style.bottom=bawahNotifBeli()+'px';
      el.classList.add('on');i++;
      _notifBeli.tm=setTimeout(function(){el.classList.remove('on');_notifBeli.tm=setTimeout(tampil,900);},5000);
    };
    _notifBeli.tm=setTimeout(tampil,1200);
  });
}
/* Blok harga di halaman hasil: mulai saat kartu paket benar-benar terlihat. */
(function(){
  try{
    var g=document.querySelector('.hargagrid');if(!g||!window.IntersectionObserver)return;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();mulaiNotifBeli('harga');pasangPercayaHarga();}});},{threshold:.25});
    io.observe(g);
  }catch(e){}
})();
/* "DIPERCAYA OLEH N guru dari seluruh Indonesia" — angka live dari
   /api/coba?guruCount=1 (guru yang pernah membuka/mengunduh modul + pembeli
   yang paketnya aktif). Keputusan pemilik 9 Okt: TANPA angka pembeli
   mingguan dan tanpa persen . Di bawah BUKTI_MIN_GURU atau gagal dibaca →
   kartu tidak tampil (tidak ada angka tebakan). */
function jumlahGuru(){
  if(Number.isFinite(window._jumlahGuruLive))return Promise.resolve(window._jumlahGuruLive);
  if(!window._janjiGuru)window._janjiGuru=fetch('/api/coba?guruCount=1',{cache:'no-store'})
    .then(function(r){if(!r.ok)throw 0;return r.json();})
    .then(function(j){if(!j||j.ok!==true||!Number.isFinite(Number(j.total)))throw 0;window._jumlahGuruLive=Number(j.total);if(Number.isFinite(Number(j.unduh)))window._jumlahUnduhLive=Number(j.unduh);return window._jumlahGuruLive;})
    .catch(function(){window._janjiGuru=null;return null;});
  return window._janjiGuru;
}
function kartuPercayaHtml(n,terang){
  var av='<span class="pc-av" aria-hidden="true"><i>‍</i><i>‍</i><i>‍</i><i>‍</i></span>';
  return '<div class="percaya'+(terang?' percaya--terang':'')+'">'+av
    +'<div><small>Dipercaya oleh</small><b>'+Number(n).toLocaleString('id-ID')+' guru</b><em>dari seluruh Indonesia</em></div>'
    +'<span class="pc-live">live</span></div>';
}
function barisPercaya(n){return '️ Dipercaya <b>'+Number(n).toLocaleString('id-ID')+' guru</b> dari seluruh Indonesia';}
/* Blok harga: kartu tepat di atas "YANG DIBAYAR". */
function pasangPercayaHarga(){
  var t=document.querySelector('.totbayar');if(!t||$('percayaHarga'))return;
  jumlahGuru().then(function(n){
    if(!(n>=BUKTI_MIN_GURU)||$('percayaHarga'))return;
    gayaNotifBeli();
    var d=document.createElement('div');d.id='percayaHarga';d.innerHTML=kartuPercayaHtml(n,false);
    t.parentNode.insertBefore(d,t);
  });
}
function sesudahTawaranTampil(el){
  gayaNotifBeli();
  mulaiNotifBeli('tawaran');
  /* Tawaran bertumpuk: kartu terang tepat di bawah "Mulai Rp…/modul", di atas
     kartu harga (#ttPercaya). Tawaran versi lama sudah punya kotak "Dipercaya
     oleh" sendiri (offer-proof). */
  var slot=el&&el.querySelector('#ttPercaya');if(!slot)return;
  jumlahGuru().then(function(n){
    if(!(n>=BUKTI_MIN_GURU)||!el.parentNode||el.querySelector('.percaya'))return;
    slot.innerHTML=kartuPercayaHtml(n,true);
  });
}
function pamerUpsell(){
  /* Pembeli tidak ditawari paket yang sudah dimiliki. Admin sengaja dikecualikan:
     seluruh unduhan admin adalah pengujian funnel pengguna gratis. */
  if(window._punyaPaket&&window._akunAdmin!==true){
    trk('tawaran',{k:'lewatmember'});return;
  }
  /* STATUS PAKET BELUM TERBACA. Hak paket datang dari /api/akun secara async,
     beberapa detik sesudah halaman terbuka. Dulu tawaran yang terpicu di
     jendela itu langsung tampil — pembeli (setriamajuita, 14 Okt 2026)
     disodori tawaran paket yang sudah ia bayar. Akun yang pernah tercatat
     membeli di perangkat ini (GAKUN.bayar) tidak ditawari sampai server
     berkata lain; akun lain yang bersesi menunggu jawaban status sebentar. */
  if(GAKUN&&GAKUN.email&&GAKUN.tok&&!window._cekHakPaket&&window._akunAdmin!==true){
    if(GAKUN.bayar){trk('tawaran',{k:'lewatmember',st:'tunggu'});return;}
    /* CEK KILAT (1 Nov 2026): status lengkap /api/akun bisa lambat (menyapu
       Mayar) — pembeli AKTIVASI MANUAL dulu disodori tawaran karenanya.
       Tanyakan catatan situs saja (op=hakcepat, ±½ detik). Pembeli → tidak
       ditawari; bukan pembeli / tak dijawab dalam 4 detik → tawaran tampil
       seperti biasa (tidak ada lagi penantian panjang). */
    if(!window._hakCepatSudah){
      if(window._hakCepatJalan)return;
      window._hakCepatJalan=true;
      var selesaiCepat=function(bayar){
        if(!window._hakCepatJalan)return;
        window._hakCepatJalan=false;window._hakCepatSudah=true;
        if(bayar&&window._akunAdmin!==true){try{tandaiPaket();}catch(e){}}
        pamerUpsell();
      };
      var tmCepat=setTimeout(function(){selesaiCepat(false);},4000);
      fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'hakcepat',email:GAKUN.email,tok:GAKUN.tok})})
        .then(function(r){return r.json();}).then(function(j){clearTimeout(tmCepat);selesaiCepat(!!(j&&j.ok&&j.berbayar));})
        .catch(function(){clearTimeout(tmCepat);selesaiCepat(false);});
      return;
    }
  }
  /* Begitu guru sudah masuk ke daftar paket, tawaran pasca-unduh tidak boleh
     muncul lagi. Ini juga menahan timer pamerUpsell yang mungkin sudah
     dijadwalkan oleh unduhan sebelum guru menekan CTA offer/pustaka. */
  if(window._sedangPilihPaket||document.body.classList.contains('jalanCepat'))return;
  /* Lembar penyelamat unduhan webview (wvSheet) sedang menuntun guru mengejar
     berkasnya — tawaran paket yang menyala di belakangnya membuyarkan langkah
     itu (terlihat nyata di jejak: wvios → lembar Chrome tampil → tawaran).
     Satu momen satu pesan: tawaran MENUNGGU sampai lembarnya ditutup. */
  if(document.getElementById('wvSheet')){
    clearTimeout(window._upselJam);
    window._upselJam=setTimeout(pamerUpsell,1500);
    return;
  }
  bukaFreeOffer();
}
/* Klik katalog mempunyai dua konteks. Dari halaman modul, materi terkunci
   memang memperkenalkan tawaran. Namun saat guru SUDAH memilih "lihat paket",
   jangan lempar ia kembali ke modal pasca-unduh; arahkan ke kartu paket yang
   sedang ia bandingkan. Materi miliknya sendiri cukup mengembalikan fokus ke
   modul dan tidak boleh dianggap sebagai minat membeli. */
function klikPustaka(milik,i){
  trk('cta',{k:milik?'pustakamlik':'pustakakunci'});
  /* Pembeli mengetuk materi lain = ingin MEMBUAT modul itu, bukan ditawari
     paket. Bawa ke borang dengan materi itu sudah terpilih. */
  var pembeli=(window._punyaPaket||(GAKUN&&GAKUN.bayar&&!window._cekHakPaket))&&window._akunAdmin!==true;
  if(!milik&&pembeli){
    var m=(window._daftarMateri||[])[i];
    try{kembaliForm();}catch(e){}
    if(m){try{pulihMateri(m);}catch(e){}}
    var g=$('btnGo')||$('fMateri');
    if(g)setTimeout(function(){try{g.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}},80);
    return;
  }
  if(milik){
    var hasil=$('unduhAtas')||$('hasil');
    if(hasil)try{hasil.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
    return;
  }
  if(window._sedangPilihPaket||document.body.classList.contains('jalanCepat')){
    var harga=document.querySelector('.hargagrid');
    if(harga)try{harga.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
    return;
  }
  pamerUpsell();
}

/* Floating post-download mini-LP. Download, entitlement, and checkout stay in
   their existing functions; this component only renders the successful FREE
   state and hands its CTA back to bayarPaket(). */
function dataFreeOffer(){
  var p=(window.GKLAIM&&GKLAIM.p)||{}, semua=(window._daftarMateri||[]).slice();
  if(semua.length<2&&window.materiUntuk&&p.jenjang&&p.mapel&&p.kelas){try{semua=window.materiUntuk(p.jenjang,p.mapel,p.kelas)||[];}catch(e){}}
  var kini=(window.GKLAIM&&GKLAIM.dok&&GKLAIM.dok.materi)||p.materi||window._materiKu||'Modul Anda';
  /* Judul dari server bisa berbeda tanda petik/spasi dengan daftar materi
     ("Al-Qur’an" vs "Al-Qur'an"): materi milik guru lalu tampil dua kali —
     sekali "MILIK ANDA", sekali lagi terkunci . Dibandingkan dalam bentuk baku. */
  var bakuM=function(x){return low(x).replace(/[’‘`´]/g,"'").replace(/\s+/g,' ').trim();};
  var milikM=[kini,p.materi].filter(Boolean).map(bakuM),punyaM=function(m){return milikM.indexOf(bakuM(m))>=0;};
  if(!semua.some(punyaM))semua.unshift(kini);
  var berikut=semua.filter(function(m){return !punyaM(m);});
  var total=Math.max(semua.length,1), harga=HARGA_PAKET[1], satu={nilai:3500,teks:'Rp3.500',perkiraan:false};
  if(window._pratinjauTawaranAdmin&&window._akunAdmin===true){
    /* Data contoh yang stabil membuat admin melihat seluruh keadaan tawaran
       pasca-unduh tanpa perlu membuat dan mengunduh modul sungguhan dahulu. */
    return {subject:'Matematika',className:'VI',freeRemaining:0,completed:1,totalMaterials:8,currentMaterial:'Pecahan dan Desimal',nextMaterials:['Perbandingan dan Skala'],remainingMaterials:6,packagePrice:harga,pricePerMaterial:hargaPerMateri(harga,8,1)};
  }
  var sisa=typeof GKLAIM.sisa==='number'?GKLAIM.sisa:(typeof window._sisaGratis==='number'?window._sisaGratis:2);
  return {subject:p.mapel||'Mata pelajaran',className:p.kelas||'',freeRemaining:sisa,nextFreeAt:Number(GKLAIM.nextFreeAt||window._cooldownUntil)||0,completed:Math.max(0,3-sisa),totalMaterials:total,currentMaterial:kini,nextMaterials:berikut.slice(0,1),remainingMaterials:Math.max(0,berikut.length-1),packagePrice:harga,pricePerMaterial:satu};
}
/* AJAKAN HALUS KE BUKU NILAI & ABSEN (pemilik, 4 Des 2026). Guru yang baru
   menutup layar sesudah unduh diberi satu kartu kecil di bawah — bukan popup,
   tanpa harga, tanpa kata "beli". Hanya untuk akun yang belum punya kelas di
   Buku Nilai (dibaca dari perangkat ini), paling banyak 2 kali per akun, dan
   berhenti selamanya begitu diketuk atau ditutup ✕. Admin tidak melihatnya. */
function ajakAbsenUnduh(){
  try{
    var em=GAKUN&&GAKUN.email;if(!em||window._akunAdmin===true||$('ajakAbsen'))return;
    var D=null;try{D=JSON.parse(localStorage.getItem('bukuNilai:'+em)||'null');}catch(e){}
    if(D&&Array.isArray(D.kelas)&&D.kelas.length)return;
    var k='bnAjakUnduh:'+em,x={};try{x=JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){}
    if(x.stop||(x.n||0)>=2)return;
    x.n=(x.n||0)+1;try{localStorage.setItem(k,JSON.stringify(x));}catch(e){}
    if(!$('ajakAbsenCss')){var st=document.createElement('style');st.id='ajakAbsenCss';st.textContent='#ajakAbsen{position:fixed;left:50%;bottom:14px;transform:translate(-50%,calc(100% + 120px));z-index:61;width:min(420px,calc(100% - 24px));display:flex;gap:11px;align-items:center;background:#fff;border:1px solid #d9e6df;border-radius:16px;box-shadow:0 10px 30px rgba(20,50,35,.18);padding:12px 12px 12px 14px;font-family:inherit;transition:transform .45s cubic-bezier(.2,.8,.2,1)}#ajakAbsen.on{transform:translate(-50%,0)}#ajakAbsen .ik{font-size:26px;line-height:1}#ajakAbsen p{flex:1;margin:0;font-size:12.5px;line-height:1.45;color:#4a5f55}#ajakAbsen p b{display:block;font-size:13.5px;color:#14251c}#ajakAbsen a{flex:none;background:#1faa5c;color:#fff;font-weight:800;font-size:12.5px;text-decoration:none;border-radius:999px;padding:8px 13px}#ajakAbsen button{position:absolute;top:-9px;right:-6px;width:24px;height:24px;border-radius:50%;border:1px solid #d9e6df;background:#fff;color:#6b7f75;font-size:12px;cursor:pointer;line-height:1}@media print{#ajakAbsen{display:none}}';document.head.appendChild(st);}
    var el=document.createElement('aside');el.id='ajakAbsen';el.setAttribute('aria-label','Buku Nilai dan Absen');
    el.innerHTML='<span class="ik" aria-hidden="true"></span><p><b>Sekalian absen kelas di sini?</b>Absen sekali ketuk &amp; daftar nilai — rekap bulanan langsung jadi, tanpa pasang aplikasi.</p>'
      +'<a href="/buku-nilai" id="ajakAbsenGo">Coba →</a><button type="button" aria-label="Tutup">✕</button>';
    var henti=function(){x.stop=1;try{localStorage.setItem(k,JSON.stringify(x));}catch(e){}};
    el.querySelector('a').onclick=function(){henti();trk('cta',{k:'bnajakunduh',a:'buka'});};
    el.querySelector('button').onclick=function(){henti();trk('cta',{k:'bnajakunduh',a:'tutup'});el.classList.remove('on');setTimeout(function(){el.remove();},450);};
    document.body.appendChild(el);
    /* bilah unduh di dasar layar tetap terlihat: kartu duduk di atasnya */
    var bk=$('barKunci');if(bk&&bk.offsetHeight)el.style.bottom=(bk.offsetHeight+10)+'px';
    setTimeout(function(){el.classList.add('on');},600);
    trk('cta',{k:'bnajakunduh',a:'lihat',ke:x.n});
  }catch(e){}
}
function tutupFreeOffer(diam){
  var el=$('freeOfferOverlay');if(el)el.remove();clearInterval(window._freeOfferTimer);window._freeOfferTimer=null;
  document.body.classList.remove('tawaranModal');if(!diam){trk('cta',{k:'tutupfreeoffer'});ajakAbsenUnduh();}
}
/* Countdown tawaran selalu memakai batas waktu yang dikirim server. Komponen
   ini hanya menerjemahkan timestamp tersebut menjadi jam, menit, dan detik;
   membuka ulang tawaran tidak pernah memulai hitungan baru. */
function pasangTimerFreeOffer(until){
  var timer=$('offerFreeTimer'), target=Number(until)||0;if(!timer||!target)return;
  clearInterval(window._freeOfferTimer);
  function tick(){
    var s=Math.max(0,Math.ceil((target-Date.now())/1000)), h=Math.floor(s/3600), m=Math.floor((s%3600)/60), d=s%60;
    [['h',h],['m',m],['s',d]].forEach(function(a){var el=timer.querySelector('[data-offer-time="'+a[0]+'"]');if(el)el.textContent=String(a[1]).padStart(2,'0');});
    timer.setAttribute('aria-label',s?'Modul gratis berikutnya terbuka dalam '+h+' jam '+m+' menit '+d+' detik':'Modul gratis berikutnya sudah terbuka');
    if(!s){clearInterval(window._freeOfferTimer);window._freeOfferTimer=null;timer.classList.add('is-finished');var label=timer.querySelector('.offer-timer__label');if(label)label.textContent='Modul gratis berikutnya (versi PDF) sudah terbuka';}
  }
  tick();if(target>Date.now())window._freeOfferTimer=setInterval(tick,1000);
}
/* Harga kini langsung berada di layar pertama, jadi tombol tutup tidak perlu
   lagi menahan pengguna atau menggulir tampilan secara paksa. */
function aksiTutupFreeOffer(){tutupFreeOffer();}
/* Jalan keluar lembut dari tawaran melayang: tutup overlay lalu kembali ke
   hasil modul — sama dengan "Kembali ke modul" di layar cabang, supaya guru
   yang belum mau memutuskan tidak merasa terkurung di layar tawaran. */
function kembaliDariFreeOffer(){
  tutupFreeOffer(true);ajakAbsenUnduh();
  document.body.classList.remove('tawaranModal','jalanCepat','tawaranBuka');
  document.body.classList.add('tawaranTutup');
  pulihkanBarUnduh();
  trk('cta',{k:'kembalimodul'});
  var tujuan=$('unduhAtas')||$('hasil');
  if(tujuan)try{tujuan.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
  return false;
}
/* Harga pada tawaran pasca-unduh adalah harga satuan terendah dari Paket 60.
   CTA tetap membuka daftar Paket 10/30/60 agar pengguna melihat total harga
   dan memilih sendiri sebelum checkout. */
function lihatPaketDariFreeOffer(n){
  n=Number(n)||3;
  trk('cta',{k:'freeofferpaket',paket:n});tutupFreeOffer(true);
  window._habisAlasan='sukses';_paketDipilih=true;pilihJalan('cepat',true);pilihPaket(n,true);
}
/* ---- PILIH & BAYAR DI DALAM TAWARAN PASCA-UNDUH ----
   Ketuk kartu = memilih (belum membayar), supaya ketukan tak sengaja tidak
   melempar guru ke kasir. Tombol BAYAR selalu menyebut paket & totalnya. */
function teksBayarTawaran(n){return 'BAYAR PAKET '+(n*10)+' MODUL — '+rpH(HARGA_PAKET[n])+' →';}
function pilihPaketTawaran(n,diam){
  if(!HARGA_PAKET[n])return false;
  window._paketTawaran=n;
  var el=$('freeOfferOverlay');if(!el)return false;
  [].forEach.call(el.querySelectorAll('.offer-package'),function(b){
    var on=Number(b.getAttribute('data-paket'))===n;
    b.classList.toggle('is-selected',on);b.setAttribute('aria-pressed',on?'true':'false');
    var pk=b.querySelector('.offer-package__pick');if(pk)pk.textContent=on?'Dipilih ✓':'Pilih';
  });
  ['offerBayar','offerMainCta'].forEach(function(id){var b=$(id),t=b&&b.querySelector('.offer-cta__title');if(t)t.textContent=teksBayarTawaran(n);});
  if(!diam){
    trk('cta',{k:'freeofferpilih',paket:n});
    var by=$('offerBayar');if(by)try{by.scrollIntoView({behavior:'smooth',block:'nearest'});}catch(e){}
  }
  return false;
}
function bayarDariTawaran(dari){
  var n=window._paketTawaran;
  /* belum memilih → lembar pilih cepat */
  if(!n&&document.querySelector('#freeOfferOverlay.tt')){trk('cta',{k:'bayarbelumpilih',d:dari||''});lembarPilihCepat(dari||'tawaran','tt');return;}
  if(Date.now()<(window._ttSiapBayar||0))return;   // ketukan memilih tidak ikut terhitung bayar
  n=n||3;
  window._bayarDariTumpuk=!!document.querySelector('#freeOfferOverlay.tt');
  trk('cta',{k:'freeofferbayar',paket:n,d:dari||''});
  /* Dialog ditutup dulu: lembar WA/email pembayaran (z-index 9500) berada di
     bawah dialog (9999). Guru pasca-unduh biasanya langsung sampai kasir. */
  tutupFreeOffer(true);
  window._habisAlasan='sukses';
  pilihPaket(n,true);
  bayarPaket(n);
}
function keHargaTawaran(dari){
  trk('cta',{k:'freeofferkeharga',d:dari||''});
  var sc=document.querySelector('#freeOfferOverlay .free-offer'),k=$('offerPriceCard');if(!sc||!k)return;
  var y=sc.scrollTop+k.getBoundingClientRect().top-sc.getBoundingClientRect().top-8;
  try{sc.scrollTo({top:y,behavior:'smooth'});}catch(e){sc.scrollTop=y;}
}
function bukaBandingTawaran(b){
  var t=b&&b.parentNode;if(!t)return;
  var buka=t.classList.toggle('is-open');
  b.textContent=buka?'Tutup perbandingan lengkap ▴':'Lihat perbandingan lengkap ▾';
  if(buka)trk('cta',{k:'freeofferbanding'});
}
/* contoh lampiran Lengkap+ SUNGGUHAN dari modul ini — wujud yang didapat, bukan
   sekadar nama di tabel. Tanpa bahan yang bisa dirakit → tidak dipasang. */
function contohLampiranTawaran(d,p){
  var hl=d?halamanLampiranPlus(d,p||{}):[];
  if(!hl.length)return '';
  return '<div class="offer-contoh"><p class="offer-contoh__judul"> Contoh lampiran premium dari modul Anda</p><div class="offer-contoh__rak">'
    +hl.map(function(x){return '<figure class="offer-contoh__item"><div class="offer-contoh__lb"><div class="in"><div class="dok">'+x.h+'</div></div><span class="offer-contoh__gembok" aria-hidden="true"></span></div><figcaption>'+x.nama+'</figcaption></figure>';}).join('')
    +'</div></div>';
}
/* Ambil angka yang sama dengan "Guru terdaftar" di admin. Tidak ada angka
   pemasaran cadangan: bila jaringan gagal, kartu menyatakan datanya belum
   tersedia alih-alih kembali menampilkan klaim 600+ yang sudah kedaluwarsa. */
function muatJumlahGuru(){
  var el=$('offerTeacherCount');if(!el)return;
  function tampil(n){el.textContent=Number(n).toLocaleString('id-ID');}
  if(Number.isFinite(window._jumlahGuruLive)){tampil(window._jumlahGuruLive);return;}
  fetch('/api/coba?guruCount=1',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    if(!j||j.ok!==true||!Number.isFinite(Number(j.total)))throw 0;
    window._jumlahGuruLive=Number(j.total);tampil(window._jumlahGuruLive);
  }).catch(function(){el.textContent='—';el.setAttribute('aria-label','Jumlah guru belum tersedia');el.classList.add('is-unavailable');});
}
/* ===== BUKTI SOSIAL DI HERO — untuk PENDATANG BARU =====

   Angka guru dan testimoni sudah lama ada, tetapi hanya dipakai proofCard di
   dalam bukaFreeOffer(): dialog yang terbit SESUDAH modul diunduh. Bukti jadi
   diperlihatkan kepada yang sudah yakin dan disembunyikan dari yang butuh
   diyakinkan — padahal pendatang dari mesin pencari langsung diminta nama
   lengkap beserta gelar tanpa alasan apa pun untuk percaya.

   Dua keputusan yang disengaja:

   1. KUTIPAN DULU, ANGKA MENYUSUL. Testimoni digambar seketika (datanya lokal),
      sedangkan angkanya menunggu jaringan. Jadi strip tidak pernah menampilkan
      "Memuat…" yang terbaca seperti rusak, dan bila jaringannya gagal strip
      tetap berguna. min-height pada .bukti menjaga borang tidak bergeser turun
      ketika angkanya akhirnya menyusul.

   2. ANGKA KECIL TIDAK DITAMPILKAN. Di bawah BUKTI_MIN_GURU angka itu justru
      MELEMAHKAN kepercayaan ("baru 80 guru?"), jadi yang terbit hanya
      kutipannya. Ini bukan menyembunyikan kebenaran — angka lengkapnya tetap
      apa adanya di /admin dan di kartu tawaran. Naikkan/turunkan ambangnya di
      sini bila kelak jumlahnya sudah jauh lebih besar. */
var BUKTI_MIN_GURU=500;
function pasangBuktiHero(){
  var el=$('buktiHero');if(!el)return;
  /* PEMBELI TIDAK DITAWARI BUKTI. CSS (body.berbayar .bukti) sudah menutupnya
     begitu status paket tiba dari server, tetapi status itu bisa datang
     beberapa ratus milidetik SESUDAH halaman tampil — dan dalam jeda itu
     pembeli sempat melihat strip berkedip lalu hilang. Penanda gPaket di
     penyimpanan lokal terbaca seketika, jadi bagi pembeli yang kembali strip
     tidak pernah digambar sama sekali.
     Aman bila penandanya usang: yang terjadi paling buruk adalah satu baris
     bukti tidak tampil — tidak ada hak apa pun yang terbuka karenanya. */
  var berbayar=false;
  try{berbayar=!!localStorage.getItem('gPaket');}catch(e){}
  if(window._punyaPaket===true||berbayar)return;
  var T=(window.TESTI_PUAS||[]).filter(function(t){return t&&t.teks&&t.nama;});
  if(!T.length)return;                       // tanpa testimoni asli, strip tidak terbit
  /* KETIGANYA TAMPIL BERGILIRAN di kotak yang sama. Titik mulainya diacak
     supaya pengunjung berbeda tidak selalu disambut kutipan yang sama, tetapi
     urutan sesudahnya tetap — jadi tidak ada testimoni yang tidak pernah
     kebagian tampil. */
  var mula=Math.floor(Math.random()*T.length);
  var urut=T.slice(mula).concat(T.slice(0,mula));
  el.innerHTML='<div class="qwrap"><div class="qtrack">'
    +urut.map(function(t){return '<div class="q"><i>“'+esc(t.teks)+'”</i><b>'+esc(t.nama)+'</b></div>';}).join('')
    +'</div></div>';
  el.hidden=false;
  /* Pergantian otomatis. Tiga hal yang sengaja dijaga:
       · dihentikan bila hanya ada satu testimoni — tidak ada yang perlu digeser;
       · dihormati bila pengunjung meminta "kurangi gerakan" di setelan sistem,
         karena isi yang bergerak sendiri mengganggu sebagian orang;
       · dijeda saat tab tidak terlihat, supaya tidak berjalan sia-sia di latar.
     Tinggi geserannya DIBACA dari elemennya, bukan ditulis ulang sebagai angka
     di sini — kalau kelak CSS-nya diubah, geserannya ikut benar dengan
     sendirinya alih-alih meleset separuh baris. */
  var diam=false;
  try{diam=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){}
  if(urut.length>1&&!diam){
    var jalur=el.querySelector('.qtrack'),ke=0;
    setInterval(function(){
      if(document.hidden||!jalur||!jalur.firstChild)return;
      var h=jalur.firstChild.offsetHeight;if(!h)return;
      ke=(ke+1)%urut.length;
      jalur.style.transform='translateY(-'+(ke*h)+'px)';
    },5000);
  }
  /* Ditunda sampai halaman lengang: endpoint-nya menyisir ribuan baris (walau
     ber-cache 60 detik di tepi), dan borang tidak boleh menunggu angka hiasan. */
  var tarik=function(){
    if(Number.isFinite(window._jumlahGuruLive))return angka(window._jumlahGuruLive);
    fetch('/api/coba?guruCount=1',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();})
      .then(function(j){
        if(!j||j.ok!==true||!Number.isFinite(Number(j.total)))throw 0;
        window._jumlahGuruLive=Number(j.total);angka(window._jumlahGuruLive);
      }).catch(function(){});   // gagal = diam; kutipannya sudah berdiri sendiri
  };
  function angka(n){
    if(!(n>=BUKTI_MIN_GURU))return;          // kecil → cukup kutipannya saja
    var d=document.createElement('div');d.className='n';
    d.innerHTML=Number(n).toLocaleString('id-ID')+'<small>guru dari seluruh Indonesia</small>';
    el.insertBefore(d,el.firstChild);
  }
  if(window.requestIdleCallback)requestIdleCallback(tarik,{timeout:2500});else setTimeout(tarik,1200);
}

/* Pisahkan nama dan jenjang pada testimoni agar tanda "·" tidak terbaca
   sebagai bagian nama. Struktur figure juga membuat kutipan dan pemiliknya
   tetap jelas bagi pembaca visual maupun pembaca layar. */
function kartuTestimoni(t){
  var identitas=String(t.nama||'').split(' · '),nama=identitas.shift()||'Pengguna yulianto.com';
  var peran=identitas.join(' · ')||'Pengguna yulianto.com';
  return '<figure class="offer-proof__quote"><blockquote>“'+esc(t.teks)+'”</blockquote><figcaption><strong>'+esc(nama)+'</strong><small>'+esc(peran)+'</small></figcaption></figure>';
}
/* ===== TAWARAN TUMPUK (tawaran pasca-unduh untuk semua guru — TAWAR_MODE) ===
   Guru baru saja memegang modul gratisnya. Layar pertama tidak membuka dengan
   daftar fitur, melainkan dengan BENDA yang sama — modulnya sendiri, sampulnya
   sendiri — ditumpuk sebagai kertas di samping versi Premium-nya yang jauh
   lebih tebal. Lembar Premium menyelip masuk satu per satu dan pembatas
   berwarna (kunci jawaban, LKPD, peta konsep, …) mencuat BERSAMA lembarnya.

   Kejujuran angka:
     · halaman gratis DIHITUNG dari lembar modul yang tampil (#lembar > .kertas,
       sama persis dengan jumlah halaman PDF-nya; halaman promosi tidak ikut);
     · halaman Premium = gratis + TAMBAH_HAL_PREMIUM, angka tambahan TERKECIL
       yang terukur dari PDF sungguhan (8 pertemuan + Lengkap+, empat mapel SD:
       +18…+21), dan ditulis "N+" — tidak pernah dilebih-lebihkan;
     · tanpa lembar yang bisa dihitung, angka tidak ditampilkan sama sekali.
   Sampulnya adalah salinan sampul asli dari halaman hasil, ditempel ke bidang
   kertas lewat matriks CSS yang sama dengan matriks SVG tumpukannya.
   prefers-reduced-motion → langsung keadaan akhir, tanpa animasi. */
var TAMBAH_HAL_PREMIUM=18;
var TT={W:112,H:158,AX:[.96,.06],AY:[-.22,.52],TEBAL:2.3,BASE:222,VW:358,VH:278};
TT.BAWAH=TT.W*TT.AX[1]+TT.H*TT.AY[1];
/* pembatas: urutan dari atas ke bawah; tp = posisi sepanjang tepi kanan lembar,
   f = letak lembarnya di antara lembar gratis (0) dan lembar Premium teratas (1) */
var TT_PEMBATAS=[
  {t:' Kunci jawaban',w:'#FFD166',c:'#3A2600',tp:.08,f:.89},
  {t:' LKPD ×8',w:'#86e3b0',c:'#0b3d2e',tp:.22,f:.74},
  {t:'️ Peta konsep',w:'#a9d0ff',c:'#0e2f57',tp:.35,f:.58},
  {t:' Remedial',w:'#ffb8c9',c:'#5a1027',tp:.49,f:.42},
  {t:' Refleksi',w:'#dccbff',c:'#2e1660',tp:.62,f:.26},
  {t:' 6 PG + 5 esai',w:'#ffd3a8',c:'#5a2e00',tp:.76,f:.11}];
/* bonus — SAMA dengan kartu bonus di halaman paket (#bonusTumpuk) */
var TT_BONUS=[
  {min:3,ik:'',wk:'#2f6db5',nama:'Soal PTS &amp; PAS',ket:'Kisi-kisi, naskah, kunci, kartu soal — 2 semester, dari materi mapel Anda. Plus analisis butir soal sesudah ujian (Word &amp; Excel).',rp:'Rp100rb'},
  {min:3,ik:'',wk:'#1d8f4e',nama:'Administrasi Kelas',ket:'Program kerja wali kelas, daftar hadir, daftar nilai, jurnal agenda — ber-kop, atas nama Anda.',rp:'Rp30rb'},
  {min:3,ik:'',wk:'#d9a520',nama:'Piagam Siswa',ket:'Piagam juara &amp; penghargaan karakter, ber-kop sekolah, tinggal cetak.',rp:'Rp20rb'},
  {min:6,ik:'',wk:'#8a4fd1',nama:'Paket e-Kinerja lengkap',ket:'Dokumen kinerja &amp; perangkat penilaian guru, biasanya dijual terpisah.',rp:'Rp47rb'},
  {min:6,ik:'️',wk:'#e0567a',nama:'Generator Deskripsi Rapor',ket:'Tempel nama + nilai → deskripsi capaian tiap siswa langsung jadi.',rp:'Rp50rb'},
  {min:6,ik:'',wk:'#2b7bb9',nama:'Program Kerja Ekstrakurikuler',ket:'Pramuka, PMR, Paskibra, Rohis, olahraga, seni — latihan Juli–Juni, ber-kop.',rp:'Rp25rb'}];
var TT_NILAI_BONUS={3:150000,6:272000};
function ttEl(t,a,txt){var e=document.createElementNS('http://www.w3.org/2000/svg',t);for(var k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e;}
function ttAcak(i,s){var x=Math.sin(i*12.9898+s*78.233)*43758.5453;return x-Math.floor(x);}
function ttJepit(x){return Math.max(0,Math.min(1,x));}
function ttKeluar(x){x=ttJepit(x);return 1-Math.pow(1-x,3);}
function ttLembut(x){x=ttJepit(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;}
function ttKali(a,b){return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];}
/* matriks lembar teratas: bidang kertas → layar SVG, termasuk miring kecilnya */
function ttMatriksAtas(ox,tinggi){
  var M=[TT.AX[0],TT.AX[1],TT.AY[0],TT.AY[1],ox,TT.BASE-tinggi-TT.BAWAH];
  var r=-.4*Math.PI/180,c=Math.cos(r),s=Math.sin(r),cx=TT.W/2,cy=TT.H/2;
  return ttKali(M,[c,s,-s,c,cx-c*cx+s*cy,cy-s*cx-c*cy]);
}
/* jumlah halaman modul yang barusan diunduh — null bila tidak bisa dihitung */
function hitungHalamanModul(){
  /* halaman penawaran layar (pmSlide) & halaman promo PDF (promoT) bukan isi modul */
  var n=0;[].forEach.call(document.querySelectorAll('#lembar > .kertas'),function(k){if(!/\b(pmSlide|promoT|pmBanding)\b/.test(k.className))n++;});
  return n>=4?n:null;
}
/* salinan sampul asli (tanpa id, tanpa bayangan) berukuran lembar aslinya */
/* Sampul contoh berdesain sama dengan sampul asli (tema pilihan, logo, kotak
   "disusun oleh") — dipakai bila tidak ada sampul yang bisa disalin, mis. di
   pratinjau admin (?tawaran=admin) yang tidak merender modul apa pun. Dulu
   cadangannya hanya kotak polos bertuliskan "MODUL AJAR". */
function sampulContohModul(){
  var o={};try{o=dataFreeOffer()||{};}catch(e){}
  var gk=(window.GKLAIM&&GKLAIM.p)||{}, kls=String(gk.kelas||o.className||'VI');
  var no={I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10,XI:11,XII:12}[kls.toUpperCase().split(/[^IVX]/)[0]]||parseInt(kls,10)||6;
  var fase=no<=2?'A':no<=4?'B':no<=6?'C':no<=9?'D':no===10?'E':'F';
  var jj=gk.jenjang||(no<=6?'SD':no<=9?'SMP':'SMA');
  var gaya=GAYA==='gelombang'?'ceria':GAYA, P=warnaJenjang(jj,false);
  if(gaya==='merahputih')P={a:'#9b0f22',b:'#c8102e',c:'#f2c4c4',t:'#7a0c1b'};
  var y=new Date().getFullYear(),ta=new Date().getMonth()>=6?y+'/'+(y+1):(y-1)+'/'+y;
  var materi=String(gk.materi||o.currentMaterial||'Modul Ajar'), mapel=String(gk.mapel||o.subject||'Mata Pelajaran');
  var nama=String((window.GKLAIM&&GKLAIM.nama)||'Nama Guru, S.Pd.');
  var k=document.createElement('div');k.className='kertas sampul g-'+gaya;
  k.innerHTML=sampulSVG(gaya,P)
   +'<div class="ct"><div class="cmb"><img src="/img/logo-merdeka.png" alt=""></div>'
   +'<div><span class="cpill" style="background:'+P.a+';color:#fff">KURIKULUM MERDEKA</span></div>'
   +'<div><span class="cdl">\u2726 DEEP LEARNING \u00b7 PEMBELAJARAN MENDALAM \u2726</span></div>'
   +'<div class="cmid"><div class="clab" style="color:'+P.a+'">MODUL AJAR</div>'
   +'<div class="ctit" style="font-size:'+ukuranJudul(materi,2.3)+'em;color:'+P.a+';text-shadow:none">'+esc(materi)+'</div>'
   +'<div class="cgar"></div>'
   +'<div class="cchip" style="background:#fff;border:1.5px solid '+P.a+';color:#22392c">'+esc(mapel)+' \u00b7 Kelas '+esc(kls)+' \u00b7 Fase '+fase+'</div></div>'
   +'<div class="cbox"><span>DISUSUN OLEH</span><b style="'+gayaNama(nama,1.32)+'">'+esc(nama)+'</b><em>Tahun Pelajaran '+ta+'</em></div></div>';
  var cw=458;k.style.fontSize=(cw*0.021).toFixed(2)+'px';
  var ct=k.querySelector('.ct');if(ct)ct.style.fontSize=(cw*14/458).toFixed(2)+'px';
  return k;
}
function salinSampulModul(){
  var asli=document.querySelector('#lembar > .kertas.sampul')||sampulContohModul();if(!asli)return null;
  var cw=parseFloat(asli.style.fontSize)/0.021||asli.clientWidth||458,ch=Math.round(cw*1.4142);
  var k=asli.cloneNode(true);
  if(k.id)k.removeAttribute('id');[].forEach.call(k.querySelectorAll('[id]'),function(x){x.removeAttribute('id');});
  k.style.width=cw+'px';k.style.height=ch+'px';k.style.margin='0';k.style.boxShadow='none';k.style.borderRadius='0';
  k.style.position='absolute';k.style.left='0';k.style.top='0';k.style.transformOrigin='0 0';k.style.display='block';
  k.setAttribute('aria-hidden','true');k.className+=' tt-sampul';
  return {el:k,cw:cw,ch:ch};
}
/* satu tumpukan; n boleh pecahan (lembar teratas sedang menyelip masuk) */
function ttTumpukan(g,ox,n,prem,pembatas,biji,adaSampul,judul){
  var full=Math.floor(n),frac=n-full,tinggi=(n-1)*TT.TEBAL;
  g.appendChild(ttEl('ellipse',{cx:ox+(TT.W*TT.AX[0]+TT.H*TT.AY[0])/2+6,cy:TT.BASE+TT.BAWAH-3,rx:70+tinggi*.3,ry:9+tinggi*.07,fill:'rgba(80,52,12,'+(.15+tinggi*.0022)+')',filter:'url(#ttKabur)'}));
  var di={};pembatas.forEach(function(f,i){di[f.di]=i;});
  var warna=prem?['#fffaf0','#fdf3dc','#fbefd3','#fff6e4']:['#fdfcf8','#f6f3ea','#f1ede2','#f9f7f0'];
  function lembar(i,yPos,masuk,atas){
    var jx=(ttAcak(i,biji)-.5)*2.4,jy=(ttAcak(i+7,biji)-.5)*.7,rot=(ttAcak(i+3,biji)-.5)*1.8;
    if(atas){jx=0;jy=0;rot=-.4;}
    var oxx=ox+jx+(1-ttKeluar(masuk))*30,oy=TT.BASE-yPos+jy;
    var lem=ttEl('g',{opacity:Math.min(1,masuk*1.8)});
    var gp=ttEl('g',{transform:'matrix('+TT.AX[0]+' '+TT.AX[1]+' '+TT.AY[0]+' '+TT.AY[1]+' '+oxx+' '+(oy-TT.BAWAH)+') rotate('+rot+' '+TT.W/2+' '+TT.H/2+')'});
    gp.appendChild(ttEl('rect',{x:0,y:0,width:TT.W,height:TT.H,rx:1.5,fill:warna[i%4],stroke:prem?'#e2c88a':'#d6ccb4','stroke-width':.7}));
    if(atas&&!adaSampul){   // cadangan: sampul sederhana bila sampul asli tidak ada
      gp.appendChild(ttEl('rect',{x:10,y:44,width:TT.W-20,height:20,rx:2,fill:prem?'#7a5200':'#2f5d2e'}));
      gp.appendChild(ttEl('text',{x:TT.W/2,y:57,'font-size':7.5,'font-weight':900,fill:'#fff','text-anchor':'middle'},'MODUL AJAR'));
      gp.appendChild(ttEl('text',{x:TT.W/2,y:84,'font-size':8,'font-weight':800,fill:'#2b3a2b','text-anchor':'middle'},String(judul||'').slice(0,22)));
    }
    lem.appendChild(gp);g.appendChild(lem);
    if(!atas&&di[i]!=null){
      var f=pembatas[di[i]],a=ttJepit((n-(i+1))/1.3);
      if(a>0){
        var p0x=oxx+TT.W*TT.AX[0],p0y=oy-TT.BAWAH+TT.W*TT.AX[1],sx=p0x+TT.H*TT.AY[0]*f.tp,sy=p0y+TT.H*TT.AY[1]*f.tp;
        var L=f.t.length*4.3+12,geser=-(1-ttKeluar(a))*(L+6);
        var fg=ttEl('g',{opacity:Math.min(1,a*2.5),transform:'rotate('+((ttAcak(di[i],9)-.5)*3.5)+' '+sx+' '+sy+') translate('+geser+' 0)'});
        fg.appendChild(ttEl('path',{d:'M'+(sx-16)+' '+(sy-6.5)+' h'+(16+L)+' a3 3 0 0 1 3 3 v8 a3 3 0 0 1 -3 3 h-'+(16+L)+' z',fill:f.w,filter:'url(#ttBay)'}));
        fg.appendChild(ttEl('text',{x:sx+4,y:sy+3.4,'font-size':8.4,'font-weight':900,fill:f.c},f.t));
        g.insertBefore(fg,lem);   // tertutup lembar di atasnya: mencuat dari SELA kertas
      }
    }
  }
  for(var i=0;i<full-1;i++)lembar(i,i*TT.TEBAL,1,false);
  if(frac>0)lembar(full-1,(full-1)*TT.TEBAL,frac,false);
  lembar(999,tinggi,1,true);
  return tinggi;
}
/* menggambar satu bingkai; s = {nG,nP,prem (lembar tampak),stiker 0..1} */
function ttGambar(pg,s){
  var bawah=pg.querySelector('.tt-svg-bawah'),atas=pg.querySelector('.tt-svg-atas');if(!bawah||!atas)return;
  while(bawah.firstChild)bawah.removeChild(bawah.firstChild);while(atas.firstChild)atas.removeChild(atas.firstChild);
  var defs=ttEl('defs',{});
  defs.innerHTML='<radialGradient id="ttLatar" cx="62%" cy="20%" r="85%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".65" stop-color="#fbefd2"/><stop offset="1" stop-color="#f1dfb6"/></radialGradient>'
   +'<linearGradient id="ttMeja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdcb4"/><stop offset="1" stop-color="#ddc08a"/></linearGradient>'
   +'<radialGradient id="ttCahaya"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>'
   +'<filter id="ttKabur" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="4"/></filter>'
   +'<filter id="ttBay" x="-20%" y="-30%" width="150%" height="190%"><feDropShadow dx="1" dy="1.6" stdDeviation="1.2" flood-color="#3a2600" flood-opacity=".25"/></filter>';
  bawah.appendChild(defs);
  bawah.appendChild(ttEl('rect',{x:0,y:0,width:TT.VW,height:TT.VH,fill:'url(#ttLatar)'}));
  bawah.appendChild(ttEl('rect',{x:0,y:150,width:TT.VW,height:TT.VH-150,fill:'url(#ttMeja)'}));
  bawah.appendChild(ttEl('ellipse',{cx:240,cy:120,rx:120,ry:75,fill:'url(#ttCahaya)'}));
  bawah.appendChild(ttEl('text',{x:16,y:22,'font-size':9.5,'font-weight':900,fill:'#8a7a55','letter-spacing':.6},'YANG ANDA PEGANG'));
  bawah.appendChild(ttEl('text',{x:342,y:22,'font-size':9.5,'font-weight':900,fill:'#9a6300','letter-spacing':.6,'text-anchor':'end'},'VERSI PREMIUM'));
  var g=ttEl('g',{});bawah.appendChild(g);
  var adaSampul=!!pg._sampul;
  /* tumpukan digambar dengan jumlah lembar yang dijepit agar muat di panggung;
     LABEL di bawahnya tetap angka sebenarnya */
  var gV=Math.max(8,Math.min(16,s.nG||12)),pV=gV+TAMBAH_HAL_PREMIUM;
  var tampak=gV+(pV-gV)*s.prem;
  var pb=TT_PEMBATAS.map(function(f){return {t:f.t,w:f.w,c:f.c,tp:f.tp,di:gV+Math.round((pV-gV)*f.f)};})
    .filter(function(f){return f.di<=Math.floor(tampak)-1;});
  var tG=ttTumpukan(g,40,gV,false,[],1,adaSampul,pg._judul);
  var tP=ttTumpukan(g,170,tampak,true,pb,2,adaSampul,pg._judul);
  var nPTampak=s.nG?Math.round(s.nG+TAMBAH_HAL_PREMIUM*s.prem):0;
  g.appendChild(ttEl('text',{x:80,y:258,'font-size':11.5,'font-weight':900,fill:'#4a3a15','text-anchor':'middle'},s.nG?s.nG+' halaman':'Modul gratis'));
  g.appendChild(ttEl('text',{x:80,y:271,'font-size':8.5,'font-weight':700,fill:'#7a6a45','text-anchor':'middle'},(pg._pertemuan?pg._pertemuan+' pertemuan · ':'')+'tanpa kunci'));
  g.appendChild(ttEl('text',{x:214,y:258,'font-size':11.5,'font-weight':900,fill:'#3A2600','text-anchor':'middle'},s.nG?nPTampak+(s.prem>=1?'+':'')+' halaman':'Versi Premium'));
  g.appendChild(ttEl('text',{x:214,y:271,'font-size':8.5,'font-weight':700,fill:'#7a5200','text-anchor':'middle'},'hingga 8 pertemuan + kunci'));
  /* bingkai sampul & pita PREMIUM di ATAS salinan sampul HTML */
  var mG=ttMatriksAtas(40,tG),mP=ttMatriksAtas(170,tP);
  var bg=ttEl('g',{transform:'matrix('+mG.join(' ')+')'});
  bg.appendChild(ttEl('rect',{x:0,y:0,width:TT.W,height:TT.H,rx:1.5,fill:'none',stroke:'#cfc6ad','stroke-width':.8}));atas.appendChild(bg);
  var da=ttEl('defs',{});
  da.innerHTML='<linearGradient id="ttEmas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#F0A62F"/></linearGradient>'
   +'<filter id="ttBayA" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="1" dy="1.6" stdDeviation="1.2" flood-color="#3a2600" flood-opacity=".25"/></filter>';
  atas.appendChild(da);
  var bp=ttEl('g',{transform:'matrix('+mP.join(' ')+')'});
  bp.appendChild(ttEl('rect',{x:0,y:0,width:TT.W,height:TT.H,rx:1.5,fill:'none',stroke:'#d9a520','stroke-width':2.4}));
  bp.appendChild(ttEl('path',{d:'M'+(TT.W-34)+' 0 L'+TT.W+' 0 L'+TT.W+' 34 Z',fill:'url(#ttEmas)'}));
  bp.appendChild(ttEl('text',{x:TT.W-11,y:13,'font-size':6.2,'font-weight':900,fill:'#3A2600','text-anchor':'middle',transform:'rotate(45 '+(TT.W-11)+' 13)'},'PREMIUM'));
  atas.appendChild(bp);
  if(s.stiker>0&&s.nG){   // tanpa halaman terhitung, tidak ada klaim "+N halaman"
    var sk=1+.7*(1-ttKeluar(s.stiker)),cx=156,cy=TT.BASE-TT.BAWAH-tP+4;
    var st=ttEl('g',{transform:'translate('+cx+' '+cy+') rotate(-12) scale('+sk+')',opacity:ttJepit(s.stiker*2),filter:'url(#ttBayA)'});
    st.appendChild(ttEl('circle',{cx:0,cy:0,r:24,fill:'url(#ttEmas)',stroke:'#fff4cf','stroke-width':2}));
    st.appendChild(ttEl('circle',{cx:0,cy:0,r:19.5,fill:'none',stroke:'#b97c12','stroke-width':.8,'stroke-dasharray':'2 2'}));
    st.appendChild(ttEl('text',{x:0,y:2,'font-size':14.5,'font-weight':900,fill:'#3A2600','text-anchor':'middle'},'+'+TAMBAH_HAL_PREMIUM));
    st.appendChild(ttEl('text',{x:0,y:11,'font-size':6,'font-weight':900,fill:'#3A2600','text-anchor':'middle','letter-spacing':.4},'HALAMAN'));
    atas.appendChild(st);
  }
  /* salinan sampul asli ditempel ke bidang lembar teratas masing-masing */
  if(adaSampul){
    var kk=(bawah.getBoundingClientRect().width||TT.VW)/TT.VW;
    [[pg._sampul.g,mG],[pg._sampul.p,mP]].forEach(function(x){
      var sp=pg._sampul,m=ttKali([kk,0,0,kk,0,0],ttKali(x[1],[TT.W/sp.cw,0,0,TT.H/sp.ch,0,0]));
      x[0].style.transform='matrix('+m.map(function(v){return v.toFixed(5);}).join(',')+')';
    });
  }
}
function ttAnimasi(pg,s){
  var diam=false;try{diam=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){}
  if(diam||!window.requestAnimationFrame){ttGambar(pg,{nG:s.nG,prem:1,stiker:1});return;}
  var mulai=null;
  function langkah(ts){
    if(!document.body.contains(pg))return;   // tawaran sudah ditutup
    if(mulai===null)mulai=ts;
    var t=(ts-mulai)/1000;
    ttGambar(pg,{nG:s.nG,prem:ttLembut((t-.5)/3.4),stiker:ttJepit((t-4.1)/.45)});
    if(t<4.7)requestAnimationFrame(langkah);
  }
  ttGambar(pg,{nG:s.nG,prem:0,stiker:0});
  requestAnimationFrame(langkah);
}
function ttPilih(n,diam){
  if(!HARGA_PAKET[n])return false;
  window._paketTawaran=n;
  var el=$('freeOfferOverlay');if(!el)return false;
  [].forEach.call(el.querySelectorAll('.tt-kt'),function(k){var on=Number(k.getAttribute('data-paket'))===n;k.classList.toggle('on',on);k.setAttribute('aria-pressed',on?'true':'false');});
  var b=n===1?3:n;   // Paket 10 tanpa bonus: tampilkan bonus Paket 30 yang terlewat
  [].forEach.call(el.querySelectorAll('.tt-saklar button'),function(x){x.classList.toggle('on',Number(x.getAttribute('data-paket'))===b);});
  [].forEach.call(el.querySelectorAll('.tt-bk'),function(x){
    var kunci=Number(x.getAttribute('data-min'))>b||n===1;x.classList.toggle('kunci',kunci);
    var lb=x.querySelector('.tt-bk__nl span');if(lb)lb.textContent=kunci?' Paket '+(Number(x.getAttribute('data-min'))*10):'GRATIS';
  });
  var nilai=rpH(TT_NILAI_BONUS[b]);
  var j=$('ttBonusJudul'),sb=$('ttBonusSub'),nk=$('ttNaik'),kr=$('ttBonusKiri'),nl=$('ttBonusNilai');
  if(j)j.innerHTML=n===1?'Paket 10 belum membawa bonus. <span>Naik ke Paket 30 +'+rpH(HARGA_PAKET[3]-HARGA_PAKET[1])+'</span> membuka 3 bonus '+rpH(TT_NILAI_BONUS[3])
    :'Ikut masuk ke akun Anda: <span>bonus senilai '+nilai+'</span>';
  if(sb)sb.textContent=n===1?'Tambah 20 modul sekaligus dapat Soal PTS/PAS, Administrasi Kelas, dan Piagam Siswa.'
    :(b===6?'Lebih dari 2× harga paketnya — tanpa bayar lagi.':'Senilai 2× harga paketnya — tanpa bayar lagi.');
  if(nk)nk.hidden=n!==3;
  if(kr)kr.innerHTML=n===1?'Yang terlewat bila<br>tetap di <b>Paket 10</b>':'Total bonus <b>Paket '+(b*10)+'</b><br>'+(b===6?'6 bonus · lebih dari 2× harga paket':'3 bonus · 2× harga paket');
  if(nl)nl.textContent=nilai;
  var lb2=$('ttLengketJudul'),lk=$('ttLengketKet');
  if(lb2)lb2.textContent='Paket '+(n*10)+' · '+rpH(HARGA_PAKET[n]);
  if(lk)lk.textContent=rpH(satuanPaket(n))+'/modul · '+(n===1?'+ Kaldik, Prota & Promes':'+ bonus senilai '+rpH(TT_NILAI_BONUS[n]).replace('.000','rb')+' + Kaldik & Prota');
  /* "Beli", bukan "Lengkapi": kata lama dikira tombol melengkapi modul yang
     sudah diunduh, bukan tombol membeli paket (pemilik, 7 Okt 2026). */
  [].forEach.call(el.querySelectorAll('.tt-bayar-teks'),function(t){t.textContent='Beli Paket '+(n*10)+' · '+rpH(HARGA_PAKET[n])+' →';});
  var lbBtn=$('ttLengketBeli');if(lbBtn)lbBtn.textContent='Beli Paket '+(n*10)+' →';
  [].forEach.call(el.querySelectorAll('.tt-lengket__pilih button'),function(b){var on=+b.getAttribute('data-paket')===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  /* sudah MEMILIH: tombol bayar muncul — baru aktif ±0,5 dtk kemudian supaya
     ketukan yang sama tidak ikut terhitung bayar (lihat bayarDariTawaran) */
  if(!window._ttAwal){el.classList.remove('tt-belum');el.classList.add('tt-dipilih');window._ttSiapBayar=Date.now()+500;}
  if(!diam)trk('cta',{k:'freeofferpilih',paket:n});
  return false;
}
/* BELUM MEMILIH (pemilik, 21 Okt 2026): banyak guru salah kepencet tombol
   bayar Paket 30 yang sudah terpilih otomatis. Kini tidak ada paket yang
   dicentang di awal; tombol besar & bilah bawah hanya mengajak MEMILIH
   (bukan membayar). Paket 30 tetap bertanda REKOMENDASI dan isi bonusnya
   tetap tampil sebagai contoh. */
function ttBelumPilih(el){
  window._ttAwal=true;ttPilih(3,true);window._ttAwal=false;   // isi bonus Paket 30 sebagai contoh
  window._paketTawaran=0;
  el.classList.add('tt-belum');el.classList.remove('tt-dipilih');
  [].forEach.call(el.querySelectorAll('.tt-kt,.tt-lengket__pilih button'),function(k){k.classList.remove('on');k.setAttribute('aria-pressed','false');});
  [].forEach.call(el.querySelectorAll('.tt-bayar-teks'),function(t){t.textContent=' Pilih salah satu paket di atas';});
  var lb2=$('ttLengketJudul'),lk=$('ttLengketKet');
  if(lb2)lb2.textContent='Pilih paket dulu';
  if(lk)lk.textContent=' paling banyak dipilih: Paket 30 · mulai '+hargaTermurahPerModul()+'/modul di Paket 60';
}
function ttSaklar(b){trk('cta',{k:'tumpukbonus',paket:b});ttPilih(b,true);return false;}
function ttNaik(){trk('cta',{k:'tumpuknaik'});ttPilih(6,true);return false;}
function bukaTawaranTumpuk(){
  var o=dataFreeOffer(),dok=(window.GKLAIM&&GKLAIM.dok)||{};
  var nG=hitungHalamanModul();
  if(!nG&&window._pratinjauTawaranAdmin&&window._akunAdmin===true)nG=12;   // pratinjau admin tanpa modul
  var nP=nG?nG+TAMBAH_HAL_PREMIUM:0;
  var materi=String(o.currentMaterial||'');
  /* Modul yang TAMPIL (dan barusan diunduh) lebih benar daripada klaim terakhir:
     guru bisa membuka modul lain dari rak/riwayat, lalu tawaran menyebut nama
     modul yang keliru (jejak 1 Nov 2026: "Pecahan dan Desimal" padahal yang
     diunduh "Fungsi dan Pemodelannya"). */
  var Rt=window._lastR;
  if(Rt&&Rt.p&&Rt.p.materi&&document.querySelector('#lembar .kertas')){materi=String(Rt.p.materi);if(Rt.j&&(Rt.j.dok||Rt.j.p))dok=Rt.j.dok||Rt.j.p;}
  var namaModul=materi&&materi.length<=22?'Modul '+esc(materi)+' Anda':'Modul Anda';
  var jenis=window._unduhJenis==='pdf'?'PDF':'Word';
  var judul=nG
    ? namaModul+' <span class="tt-n">'+nG+' halaman</span>. Versi Premium-nya bisa <span class="tt-n tt-n--emas">'+nP+'+ halaman</span>.'
    : namaModul+' sudah jadi. Versi Premium-nya <span class="tt-n tt-n--emas">jauh lebih lengkap</span>.';
  var kotak=[1,3,6].map(function(n){   // Paket 10 dulu (pemilik, 20 Okt 2026)
    var lencana=n===3?'<em class="tt-kt__r">REKOMENDASI</em>':(n===6?'<em class="tt-kt__h">PALING HEMAT</em>':'');
    var bn=n===1?'<span class="tt-kt__bn">tanpa bonus</span>':'<span class="tt-kt__bn"><b>'+(n===3?' 3 bonus':' 6 bonus')+'</b>senilai '+rpH(TT_NILAI_BONUS[n]).replace('.000','rb')+'</span>';
    return '<button type="button" class="tt-kt tt-kt--'+n+(n===3?' on':'')+'" data-paket="'+n+'" aria-pressed="'+(n===3?'true':'false')+'" onclick="return ttPilih('+n+')" aria-label="Pilih Paket '+(n*10)+' Modul, '+rpH(HARGA_PAKET[n])+'">'
      +lencana+'<span class="tt-kt__pn">Paket '+(n*10)+' Modul</span><span class="tt-kt__pm">'+rpH(satuanPaket(n))+'<small>/modul</small></span>'
      +'<span class="tt-kt__tot">'+(HARGA_CORET&&HARGA_CORET[n]?'<del>'+rpH(HARGA_CORET[n]).replace('.000','rb').replace('Rp','')+'</del>':'')+rpH(HARGA_PAKET[n])+'</span><span class="tt-kt__prota"> Kaldik, Prota &amp; Promes</span><span class="tt-kt__prota tt-kt__atp"> CP · ATP · KKTP</span><span class="tt-kt__prota tt-kt__atp"> Jurnal Mengajar</span><span class="tt-kt__prota tt-kt__atp">️ PPT tiap pertemuan</span>'+bn+'</button>';
  }).join('');
  var bonus=TT_BONUS.map(function(x){
    return '<div class="tt-bk" data-min="'+x.min+'" style="--wk:'+x.wk+'">'+(x.min===6?'<span class="tt-bk__ekstra">PAKET 60</span>':'')
      +'<div class="tt-bk__ik" aria-hidden="true">'+x.ik+'</div><div class="tt-bk__tx"><b>'+x.nama+'</b><small>'+x.ket+'</small></div>'
      +'<div class="tt-bk__nl"><s>'+x.rp+'</s><span>GRATIS</span></div></div>';
  }).join('');
  /* yang bertambah di tiap modul — baris yang sama dengan tabel perbandingan
     di tawaran lama (lihat bukaFreeOffer), diringkas */
  var tambah=[['Watermark &amp; catatan kaki','tipis + promosi (ke-2 &amp; ke-3: tegas)','✓ Bersih tanpa watermark &amp; tanpa catatan kaki'],['Word yang bisa diedit','modul ke-1 saja','✓ semua modul'],['Pertemuan per materi','2','1–8, pilih sendiri'],['Kunci jawaban PG &amp; esai','—','✓'],['Bank soal','5 PG + 3 esai','6 PG + 5 esai'],
    ['LKPD khusus tiap pertemuan','—','✓'],['PPT bahan tayang tiap pertemuan (.pptx)','—','✓'],['Soal PTS/PAS + analisis butir soal (Word &amp; Excel)','—','Paket 30 &amp; 60'],['Prompt LKPD berwarna A4 (ChatGPT/Gemini)','—','✓'],['Peta konsep + refleksi','—','✓'],['Remedial + pengayaan','—','✓'],['Kaldik &amp; Alokasi Waktu (libur SKB terisi)','—','✓'],['Prota &amp; Promes (Prosem) ber-kop','—','✓'],['CP · ATP · KKTP setahun ber-kop','—','✓'],['Jurnal Mengajar semester ber-kop','—','✓'],['Pilih model pembelajaran','—','PBL, PjBL, Discovery, Inkuiri, Kooperatif'],['Pilih dimensi profil lulusan','—','2–3 dari 8 dimensi'],['Jeda antarmodul','18 jam','Tanpa jeda']]
    .map(function(r){return '<div class="tt-tb__r"><span>'+r[0]+'</span><b>'+r[1]+'</b><strong>'+r[2]+'</strong></div>';}).join('');
  var testi=(window.TESTI_PUAS||[]).filter(function(t){return t&&t.teks&&t.nama;}).slice(0,2)
    .map(function(t){return '<figure class="tt-q"><blockquote>“'+esc(t.teks)+'”</blockquote><figcaption>'+esc(t.nama)+'</figcaption></figure>';}).join('');
  var el=document.createElement('div');el.id='freeOfferOverlay';el.className='free-offer-overlay tt';el.setAttribute('role','presentation');
  el.innerHTML='<main class="free-offer tt-dialog" role="dialog" aria-modal="true" aria-labelledby="ttJudul">'
    +'<button type="button" class="free-offer__close is-ready" aria-label="Tutup tawaran" onclick="aksiTutupFreeOffer(this)"><span class="free-offer__close-text">Tutup</span><span class="free-offer__close-icon" aria-hidden="true">×</span></button>'
    +'<div class="free-offer__content tt-isi">'
    +'<div class="tt-sukses"><div class="tt-sukses__ic" aria-hidden="true">✓</div><div><b>Modul '+jenis+' berhasil diunduh</b><small>cek folder Unduhan · atas nama Anda · versi gratis dengan watermark tipis — <b>hapus dengan Paket</b></small></div></div>'
    +'<h2 class="tt-judul" id="ttJudul">'+judul+'</h2>'
    /* "Mulai Rp…/modul" TEPAT DI BAWAH JUDUL (pemilik, 31 Okt 2026): kotak PPT ★ PRO
       di atas judul mendorong pita harga ke bawah bilah lengket — kini harga
       tetap terlihat di layar pertama */
    +'<div class="tt-mulai"><span>Mulai <b>'+hargaTermurahPerModul()+'</b>/modul di Paket 60</span></div>'
    /* isi semua paket berbayar, tepat di bawah harga (pemilik, 31 Okt 2026) —
       supaya angka Rp…/modul langsung terbaca "sudah termasuk semua ini" */
    +'<div class="tt-termasuk"><b>✓ Sudah termasuk di semua paket berbayar:</b><span>'
      +[' CP · ATP · KKTP',' Kaldik','️ Prota &amp; Prosem',' Jurnal Mengajar','️ PPT tiap pertemuan',' Modul Kokurikuler'].map(function(t){return '<i>'+t+'</i>';}).join('')
      +'</span></div>'
    +'<div class="tt-panggung" id="ttPanggung" role="img" aria-label="'+(nG?'Tumpukan modul gratis '+nG+' halaman di samping versi Premium '+nP+' halaman lebih':'Tumpukan modul gratis di samping versi Premium yang lebih tebal')+', dengan kunci jawaban, LKPD tiap pertemuan, peta konsep, remedial, refleksi, dan bank soal">'
      +'<svg class="tt-svg-bawah" viewBox="0 0 '+TT.VW+' '+TT.VH+'" aria-hidden="true"></svg><div class="tt-sampul-lapis" aria-hidden="true"></div><svg class="tt-svg-atas" viewBox="0 0 '+TT.VW+' '+TT.VH+'" aria-hidden="true"></svg></div>'
    +'<p class="tt-kecil">'+(nG?'Tiap lembar = 1 halaman. '+nG+' halaman dihitung dari modul Anda; versi Premium diukur dengan 8 pertemuan + lampiran Lengkap+.':'Tiap lembar = 1 halaman.')+' Semua <b>atas nama Anda</b>, siap cetak.</p>'
    /* Urutan: sesudah tumpukan halaman langsung tabel gratis vs Premium (apa
       yang didapat dengan harga itu), kotak jumlah guru (diisi
       sesudahTawaranTampil), baru kartu harga. Bilah bawah tetap memuat ketiga
       harga, jadi harga tidak pernah hilang. */
    +'<section class="tt-tb" aria-labelledby="ttTbJudul"><h3 id="ttTbJudul">Yang Anda dapatkan di setiap modul Premium</h3><div class="tt-tb__r tt-tb__r--kepala"><span></span><b>GRATIS</b><strong>PREMIUM</strong></div>'+tambah+'</section>'
    +'<div class="tt-percaya" id="ttPercaya"></div>'
    +tanggaHarga()
    +'<div class="tt-kotak" role="group" aria-label="Pilih paket">'+kotak+'</div>'
    /* PROTA & PROMES — pertanyaan guru yang paling sering (pemilik, Okt 2026):
       termasuk di SEMUA paket berbayar, jadi diumumkan mencolok tepat di bawah
       harga, bukan hanya sebaris kecil di panel bonus. */
    +'<div class="tt-prota" role="note"><div class="tt-prota__ik" aria-hidden="true"></div><div class="tt-prota__tx"><b>Kaldik, Alokasi Waktu, Prota &amp; Promes ber-kop</b><span>Sudah termasuk di <u>semua paket</u> — Paket 10, 30, maupun 60. Kalender Pendidikan langsung jadi: libur nasional &amp; cuti bersama resmi SKB 3 Menteri sudah tercantum, minggu efektif dihitung otomatis (versi sekolah &amp; madrasah). Prota &amp; Promes lalu mengikuti minggu efektif itu dan modul yang Anda buat, atas nama Anda, siap disetor — didampingi <b>CP · ATP · KKTP setahun</b> dalam satu berkas dan <b>Jurnal Mengajar</b> per semester yang tanggalnya mengikuti kaldik.</span></div><span class="tt-prota__cap">TERMASUK</span></div>'
    +'<section class="tt-bonus" aria-labelledby="ttBonusJudul"><h3 id="ttBonusJudul"></h3><p class="tt-bonus__sub" id="ttBonusSub"></p>'
      +'<div class="tt-saklar"><button type="button" data-paket="6" onclick="return ttSaklar(6)"> Paket 60 · 6 bonus</button><button type="button" data-paket="3" class="on" onclick="return ttSaklar(3)"> Paket 30 · 3 bonus</button></div>'
      +'<div class="tt-dasar">✓ <span>Semua paket: <b>PPT bahan tayang tiap pertemuan + Kaldik, Alokasi Waktu, Prota &amp; Promes ber-kop + CP · ATP · KKTP setahun + Jurnal Mengajar</b> mengikuti modul yang Anda buat</span></div>'+bonus
      +'<button type="button" class="tt-naik" id="ttNaik" onclick="return ttNaik()"> Tambah <b>'+rpH(HARGA_PAKET[6]-HARGA_PAKET[3])+'</b> → naik ke Paket 60: <b>+30 modul</b> dan buka <b>e-Kinerja + Deskripsi Rapor + Program Kerja Ekskul</b> (senilai Rp124rb). Ketuk untuk lihat →</button>'
      +'<div class="tt-total"><div id="ttBonusKiri"></div><div class="tt-total__kanan"><s id="ttBonusNilai"></s><strong>GRATIS</strong></div></div>'
      +'<p class="tt-bonus__ket">Aktif otomatis di akun begitu pembayaran masuk · tidak dijual terpisah</p></section>'
    +'<button type="button" class="tt-bayar" onclick="bayarDariTawaran(\'kartu\')"><span class="tt-bayar-teks"></span><small>Langsung ke pembayaran · QRIS, e-wallet, minimarket, transfer</small></button>'
    +(testi?'<section class="tt-bukti"><h3>Kata guru yang sudah memakai</h3>'+testi+'</section>':'')
    +'<div class="tt-bayar-metode" aria-label="Metode pembayaran"><span><img src="/img/pay/qris.png" alt="QRIS"></span><span><img src="/img/pay/dana.png" alt="DANA"></span><span><img src="/img/pay/gopay.png" alt="GoPay"></span><span><img src="/img/pay/shopeepay.png" alt="ShopeePay"></span><span>Transfer</span></div>'
    +'<p class="tt-garansi">️ <b>Garansi akses 100%</b> — tidak bisa masuk member area, uang kembali · sekali bayar, kuota tidak hangus</p>'
    +'<a class="tt-kembali" href="#" onclick="return kembaliDariFreeOffer()">Nanti saja, kembali ke modul saya</a>'
    /* Bilah bawah memuat KETIGA paket: kartu harga sering sudah tergulir
       lewat, dan guru tidak melihat cara mengganti pilihannya. */
    /* TANDA GULIR (pemilik, 31 Okt 2026): layar pertama terlihat "selesai"
       — pil kecil di atas bilah bawah memberi tahu masih ada isi di bawah;
       hilang begitu guru menggulir, ketuk = turun satu layar */
    +'<div class="tt-lengket"><button type="button" class="tt-gulir" onclick="return ttGulirTurun(this)" aria-label="Gulir ke bawah">Geser ke bawah · lihat isi &amp; bonus paket <span aria-hidden="true">⌄</span></button><div class="tt-lengket__pilih" role="group" aria-label="Pilih paket">'
      +[1,3,6].map(function(n){return '<button type="button" data-paket="'+n+'" aria-pressed="false" onclick="return ttPilih('+n+')"><b>'+(n*10)+' modul</b><small>'+rpH(HARGA_PAKET[n]).replace('.000','rb')+'</small></button>';}).join('')
      +'</div><div class="tt-lengket__bawah"><div><b id="ttLengketJudul"></b><span id="ttLengketKet"></span></div><button type="button" id="ttLengketBeli" class="tt-lengket__beli" onclick="bayarDariTawaran(\'lengket\')">Beli →</button></div></div>'
    +'</div></main>';
  document.body.appendChild(el);document.body.classList.add('tawaranModal');try{sesudahTawaranTampil(el);}catch(e){}
  var pg=$('ttPanggung');
  pg._judul=materi;pg._pertemuan=(dok.kegiatan&&dok.kegiatan.length)||0;
  var s1=salinSampulModul(),s2=s1&&salinSampulModul();
  if(s1&&s2){var lapis=pg.querySelector('.tt-sampul-lapis');lapis.appendChild(s1.el);lapis.appendChild(s2.el);pg._sampul={g:s1.el,p:s2.el,cw:s1.cw,ch:s1.ch};}
  ttBelumPilih(el);
  ttAnimasi(pg,{nG:nG});
  el.querySelector('.free-offer__close').focus();trk('tawaran',{k:'freeoffer',v:'tumpuk'});
  var scG=el.querySelector('.free-offer'),gl=el.querySelector('.tt-gulir');
  /* muncul lagi saat guru kembali ke atas — dulu hilang permanen sesudah
     sekali menggulir, sehingga di layar pertama tanda itu tak terlihat lagi */
  if(scG&&gl)scG.addEventListener('scroll',function(){
    var h=scG.scrollTop>140;if(h===gl.classList.contains('hilang'))return;
    gl.classList.toggle('hilang',h);
    var nb=$('notifBeli');if(nb)nb.style.bottom=bawahNotifBeli()+'px';   // kabar pembeli ikut naik/turun
  },{passive:true});
}
function ttGulirTurun(b){
  var sc=b&&b.closest('.free-offer');if(!sc)return false;
  try{sc.scrollBy({top:Math.round(sc.clientHeight*0.7),behavior:'smooth'});}catch(e){sc.scrollTop+=Math.round(sc.clientHeight*0.7);}
  b.classList.add('hilang');try{trk('cta',{k:'ttgulir'});}catch(e){}
  return false;
}
function bukaFreeOffer(){
  if(window._punyaPaket&&window._akunAdmin!==true)return;
  if($('freeOfferOverlay'))return;
  /* tawaran tumpuk untuk semua guru — lihat TAWAR_MODE. Jejak "melihat harga"
     tetap sama; uv 'tumpuk' menandai urutan kartunya yang tetap (10 → 30 → 60),
     sehingga op=abharga tidak menghitungnya ke varian urutan mana pun. */
  if(window.TAWAR_MODE==='tumpuk'){try{trk('lihat',{t:'hargatawaran',uv:'tumpuk'});}catch(e){}bukaTawaranTumpuk();return;}
  try{trk('lihat',{t:'hargatawaran'});}catch(e){}
  var o=dataFreeOffer(), cls=o.className?(' Kelas '+esc(o.className)):'', locked=o.nextMaterials.map(function(m){return '<div class="offer-material offer-material--locked"><span class="offer-material__status"></span><span>'+esc(m)+'</span></div>';}).join('');
  var selesai=Math.min(3,Math.max(1,Number(o.completed)||1));
  var masihGratis=Number(o.freeRemaining)>0;
  var timerGratis=masihGratis&&o.nextFreeAt>Date.now()
    ? '<div class="offer-timer" id="offerFreeTimer" role="timer" aria-live="off"><span class="offer-timer__label">Modul gratis berikutnya terbuka dalam</span><div class="offer-timer__clock"><span class="offer-timer__unit"><b data-offer-time="h">00</b><small>JAM</small></span><i>:</i><span class="offer-timer__unit"><b data-offer-time="m">00</b><small>MENIT</small></span><i>:</i><span class="offer-timer__unit"><b data-offer-time="s">00</b><small>DETIK</small></span></div><span class="offer-timer__server">◷ Mengikuti waktu server</span></div>'
    : '';
  var statusGratis=masihGratis
    ? '<h3>'+selesai+' dari 3 modul gratis selesai</h3><p>Masih ada <strong>'+o.freeRemaining+' modul gratis</strong>. Kesempatan berikutnya tersedia setelah 18 jam berdasarkan waktu server, dalam <b>versi PDF</b> (Word yang bisa disunting khusus paket).</p>'+timerGratis+'<p class="offer-free-status__upgrade">Modul gratis memakai analisis materi <b>Standar</b>. Ingin analisis <b>Premium + 25 kelengkapan</b> dan lanjut sekarang? Paket tersedia mulai <strong>'+rpH(Math.round(HARGA_PAKET[6]/60))+'/modul</strong> di Paket 60 Modul.</p>'
    : '<h3>Jatah modul gratis sudah habis</h3><p>Modul yang sudah dibuat tetap aman dan dapat dibuka serta diunduh ulang (modul gratis pertama Word &amp; PDF, berikutnya PDF).</p><p class="offer-free-status__upgrade">Modul gratis memakai analisis materi <b>Standar</b>. Untuk modul berikutnya dengan analisis <b>Premium + 25 kelengkapan</b>, pilih paket mulai <a href="#offerPriceCard" onclick="trk(\'cta\',{k:\'freeofferharga\'})">'+rpH(Math.round(HARGA_PAKET[6]/60))+'/modul di Paket 60 Modul</a>.</p>';
  /* Kartu jatah gratis TIDAK ditampilkan selama jatahnya masih ada.

     Dialog ini adalah tempat kita meminta guru membayar, dan kartu itu — berikut
     hitung mundurnya — mengumumkan alternatif gratis tepat di atas harga. Tidak
     ada tawaran yang menang melawan "barang yang sama, gratis, besok pagi";
     menunggu 18 jam bukan gesekan bagi guru yang menyiapkan pelajaran minggu
     depan. Jejak admin memperlihatkan pola itu: guru puas pada modul pertama,
     lalu menunggu modul kedua dan ketiga alih-alih membeli.

     Jatahnya TIDAK dikurangi dan jamnya tetap berjalan; halaman /modul tetap
     memberitahukan sisa dan jadwalnya. Yang berhenti hanyalah mengiklankannya
     di dalam dialog penjualan.

     Saat jatah sudah habis, kartunya tetap tampil — di sana ia justru bekerja
     sebagai penjelas mengapa harus melanjutkan dengan paket. */
  var freeStatusCard=masihGratis?'':'<section class="offer-card offer-free-status"><div class="offer-free-status__icon" aria-hidden="true">✓</div><div>'+statusGratis+'</div></section>';
  /* Harga per modul termurah (Paket 60) — umpan yang dipakai di kartu progres
     maupun kepala kartu harga. Diturunkan dari HARGA_PAKET, bukan angka mati. */
  var satuanTermurah=rpH(Math.round(HARGA_PAKET[6]/60));
  var persenMateri=Math.max(4,Math.min(100,Math.round((Number(o.completed)||0)/Math.max(1,Number(o.totalMaterials)||1)*100)));
  /* SATU sumber angka harga (HARGA_PAKET/HARGA_CORET di atas) — tombol paket
     dibangun dari data, bukan angka mati: coretan harga normal & harga launching
     ikut hilang otomatis bila kelak promo berakhir. */
  /* Bonus disebut NAMANYA, bukan "3 bonus gratis". Nilainya melampaui harga
     paketnya sendiri (Rp150.000 pada paket Rp75.000; Rp272.000 pada paket
     Rp120.000) — dan angka itu baru terasa kalau barangnya disebut. Daftarnya
     harus sama dengan kartu offer-bonus di bawah; kalau berbeda, guru membaca
     dua janji yang bertentangan dalam satu dialog. */
  /* URUTAN: diuji A/B (URUT_AB) — Paket 10 dulu vs Paket 30 dulu; Paket 60 Modul
     selalu terakhir. Sempat Paket 60 Modul dulu supaya umpan "mulai
     Rp2.000/modul" terbukti di kartu pertama, dan Rp120.000 yang tampil pertama
     membuat guru mundur (pemilik, 30 Sep 2026). Kini umpan itu terbukti lewat
     tangga harga di atas kartu. Paket 30 Modul tetap REKOMENDASI & terpilih bawaan.
     Nama paket ditulis lengkap + "N kali membuat modul" — "30 Modul" saja
     sempat dikira nomor paket. */
  var paketTawaran=[
    {n:1,nama:'Paket 10 Modul',ctx:'10 kali membuat modul · ± 1 kelas setahun',badge:'',cls:' offer-package--basic',bonus:null},
    {n:3,nama:'Paket 30 Modul',ctx:'30 kali membuat modul · ± 3 kelas setahun',badge:'REKOMENDASI',cls:' offer-package--recommended',
     bonus:{judul:' 3 BONUS · Rp150.000',isi:['Soal PTS/PAS','Administrasi Kelas','Piagam Siswa']}},
    {n:6,nama:'Paket 60 Modul',ctx:'60 kali membuat modul · ± 6 kelas setahun',badge:'PALING HEMAT',cls:' offer-package--best',
     bonus:{judul:' 6 BONUS · Rp272.000',isi:['Soal PTS/PAS','Administrasi Kelas','Piagam Siswa','Paket e-Kinerja lengkap','Generator Deskripsi Rapor','Program Kerja Ekskul']}}
  ];
  /* urutan kartu mengikuti varian uji A/B (URUT_AB); order inline mengalahkan
     urutan bawaan CSS, jadi tata letak HP tetap satu kolom */
  var urutT=urutanPaket();
  paketTawaran.sort(function(a,b){return urutT.indexOf(a.n)-urutT.indexOf(b.n);});
  var paketHtml=paketTawaran.map(function(p,iT){
    var satuan=rpH(Math.round(HARGA_PAKET[p.n]/(p.n*10)));
    var dipilih=p.n===3;
    return '<button type="button" class="offer-package'+p.cls+(dipilih?' is-selected':'')+'" data-paket="'+p.n+'" aria-pressed="'+(dipilih?'true':'false')+'" onclick="pilihPaketTawaran('+p.n+')" aria-label="Pilih '+p.nama+(p.badge?', '+p.badge:'')+', '+rpH(HARGA_PAKET[p.n])+'" style="order:'+(iT+1)+'">'
      +(p.badge?'<em>'+p.badge+'</em>':'')
      +'<span class="offer-package__name">'+p.nama+'</span>'
      +(HARGA_CORET&&HARGA_CORET[p.n]?'<del>'+rpH(HARGA_CORET[p.n])+'</del>':'')
      +'<strong>'+rpH(HARGA_PAKET[p.n])+'</strong>'
      +'<small>'+satuan+'/modul</small>'
      +'<small class="offer-package__ctx">'+p.ctx+'</small>'
      /* Prota & Promes paling sering ditanyakan, dan memang termasuk di SEMUA
         paket (generator Prota terbuka untuk hak.modul) — disebut di tiap kartu,
         termasuk Paket 10 Modul yang tak membawa bonus lain. */
      +'<span class="offer-package__prota">+ Kaldik, Prota &amp; Promes</span>'
      +(p.bonus?'<span class="offer-package__bonus"><b>'+p.bonus.judul+'</b>'+p.bonus.isi.map(function(t){return '<i>'+t+'</i>';}).join('')+'</span>':'<span class="offer-package__bonus offer-package__bonus--kosong">tanpa bonus tambahan</span>')
      +'<span class="offer-package__pick">'+(dipilih?'Dipilih ✓':'Pilih')+'</span></button>';
  }).join('');
  /* Bukti sosial: jumlah guru live + kutipan asli dari kotak saran
     (TESTI_PUAS di blok harga). */
  var proofCard='<section class="offer-card offer-proof" aria-labelledby="offerProofTitle"><div class="offer-proof__head"><span class="offer-proof__eyebrow" id="offerProofTitle">Dipercaya oleh</span><div class="offer-proof__count"><b id="offerTeacherCount" aria-live="polite">Memuat…</b><span>guru<br>dari seluruh Indonesia</span></div><p>Diperbarui otomatis.</p></div><div class="offer-proof__quotes" id="offerProofQuotes"><h3>Apa kata guru setelah membuat modul?</h3>'+(window.TESTI_PUAS&&TESTI_PUAS.length?TESTI_PUAS.slice(0,2).map(kartuTestimoni).join(''):'')+'</div></section>';
  var el=document.createElement('div');el.id='freeOfferOverlay';el.className='free-offer-overlay';el.setAttribute('role','presentation');
  el.innerHTML='<main class="free-offer" role="dialog" aria-modal="true" aria-labelledby="freeOfferTitle">'
    +'<button type="button" class="free-offer__close is-ready" aria-label="Tutup tawaran" onclick="aksiTutupFreeOffer(this)"><span class="free-offer__close-text">Tutup</span><span class="free-offer__close-icon" aria-hidden="true">×</span></button><div class="free-offer__content">'
    +'<section class="offer-card offer-success"><div class="offer-confetti" aria-hidden="true"></div><div class="offer-success__top"><div class="offer-success__icon" aria-hidden="true">✓</div><div><h2 id="freeOfferTitle"> Modul berhasil diunduh!</h2><p class="offer-success__desc">Tersimpan di perangkat Anda dan menjadi milik Anda.</p><p class="offer-success__help">Cek folder Unduhan (Download).</p></div></div><div class="offer-success__trust">✓ Word tanpa watermark · ✓ Atas nama Anda</div></section>'
    +freeStatusCard
    +'<section class="offer-card offer-materials"><div class="offer-materials__head"><span class="offer-materials__subject">'+esc(o.subject)+cls+'</span><span class="offer-materials__count">'+o.completed+' / '+o.totalMaterials+' materi</span></div><div class="offer-prog" aria-hidden="true"><i style="width:'+persenMateri+'%"></i></div><div class="offer-materials__grid"><div><div class="offer-material-list"><div class="offer-material offer-material--owned"><span class="offer-material__status">✓</span><span>'+esc(o.currentMaterial)+'</span><small class="offer-material__badge">MILIK ANDA</small></div>'+locked+'</div><p class="offer-materials__more">…dan '+o.remainingMaterials+' materi lagi untuk setahun</p></div><div class="offer-materials__art" aria-hidden="true"><div class="offer-paper"></div></div></div><button type="button" class="offer-materials__hook" onclick="keHargaTawaran(\'umpan\')"><span> Lanjutkan sekarang — mulai <b>'+satuanTermurah+'</b>/modul di Paket 60</span> <span aria-hidden="true">↓</span></button></section>'
    +'<section class="offer-card offer-comparison" aria-labelledby="offerCompareTitle"><div class="offer-comparison__head"><span>GRATIS vs PAKET PREMIUM</span><h3 id="offerCompareTitle">Apa yang Anda dapatkan kalau pakai paket premium?</h3><p>Modul gratis yang Anda unduh tetap bisa langsung dipakai di kelas. Paket premium menambahkan ini di setiap modul:</p></div><p class="offer-comparison__mulai">Semua kelebihan paket di bawah ini <b>mulai '+hargaTermurahPerModul()+'/modul</b><small>di Paket 60 Modul · sekali bayar</small></p><div class="offer-compare-table" role="table" aria-label="Perbedaan modul gratis dan berbayar"><div class="offer-compare-row offer-compare-row--head" role="row"><span role="columnheader">Yang didapat</span><b role="columnheader">GRATIS</b><strong role="columnheader">PREMIUM</strong></div><div class="offer-compare-row" role="row"><span role="cell">Watermark &amp; catatan kaki</span><b role="cell">Tipis + promosi</b><strong role="cell">✓ Bersih tanpa watermark &amp; tanpa catatan kaki</strong></div><div class="offer-compare-row" role="row"><span role="cell">Kedalaman analisis materi</span><b role="cell">Standar</b><strong role="cell">Premium + 25 kelengkapan</strong></div><div class="offer-compare-row" role="row"><span role="cell">Pertemuan per materi</span><b role="cell">2 (tetap)</b><strong role="cell">1–8, pilih sendiri</strong></div><div class="offer-compare-row" role="row"><span role="cell">Kunci jawaban PG &amp; esai</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Bank soal</span><b role="cell">5 PG + 3 esai</b><strong role="cell">6 PG + 5 esai</strong></div><div class="offer-compare-row" role="row"><span role="cell">Bahan ajar per materi</span><b role="cell">4–5 sub-bab</b><strong role="cell">5–8 sub-bab</strong></div><div class="offer-compare-row" role="row"><span role="cell">LKPD khusus tiap pertemuan</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Prota &amp; Promes (Prosem) ber-kop</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Prompt LKPD berwarna A4 (ChatGPT/Gemini)</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Kaldik &amp; Alokasi Waktu (libur SKB terisi)</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Remedial + pengayaan</span><b role="cell">—</b><strong role="cell">✓</strong></div>'+(function(gi){return gi?'<div class="offer-compare-row" role="row"><span role="cell">Gambar di LKPD &amp; bank soal</span><b role="cell">'+(gi.gratis?gi.gratis+' gambar':'—')+'</b><strong role="cell">Semua '+gi.semua+' gambar</strong></div>':'';})(infoGambar((window.GKLAIM&&GKLAIM.dok)||null))+'<div class="offer-compare-row" role="row"><span role="cell">Ice breaking tiap pertemuan</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Elemen tiap Dimensi Profil Lulusan</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Peta konsep + refleksi guru &amp; siswa</span><b role="cell">—</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Modul utama + LKPD, asesmen &amp; bank soal</span><b role="cell">✓</b><strong role="cell">✓</strong></div><div class="offer-compare-row" role="row"><span role="cell">Kuota lintas mapel &amp; kelas</span><b role="cell">3 modul</b><strong role="cell">10 / 30 / 60 modul</strong></div><div class="offer-compare-row" role="row"><span role="cell">Pilih model pembelajaran</span><b role="cell">—</b><strong role="cell">PBL, PjBL, Discovery, dll.</strong></div><div class="offer-compare-row" role="row"><span role="cell">Jeda antarmodul</span><b role="cell">18 jam</b><strong role="cell">Tanpa jeda</strong></div><button type="button" class="offer-compare-more" onclick="bukaBandingTawaran(this)">Lihat perbandingan lengkap ▾</button></div><p class="offer-comparison__note">✓ Keduanya Word + PDF dan atas nama Anda; versi Paket tanpa watermark. Peta konsep, LKPD tiap pertemuan, refleksi, serta remedial &amp; pengayaan tercetak bila opsi Lengkap+ dicentang saat menyusun, tanpa biaya tambahan.</p>'+contohLampiranTawaran((window.GKLAIM&&GKLAIM.dok)||null,(window.GKLAIM&&GKLAIM.p)||{})+'</section>'
    +proofCard
    +'<section class="offer-card offer-price" id="offerPriceCard" aria-labelledby="offerPriceTitle"><div class="offer-price__head"><span class="offer-price__kicker">SELESAIKAN SEKARANG — TANPA MENUNGGU</span><h3 class="offer-price__title" id="offerPriceTitle">Ambil satu semester penuh sekaligus</h3><p class="offer-price__lead">Mulai <strong>'+satuanTermurah+'/modul</strong> di Paket 60 Modul<br>Sekali bayar · kuota tidak hangus</p><p class="offer-price__promo">️ Harga launching — sewaktu-waktu kembali normal</p></div>'+tanggaHarga()+'<div class="offer-price__packages">'+paketHtml+'</div>'
      /* Dulu "Pilih" menutup dialog lalu membuka daftar paket KEDUA di halaman
         modul — guru memilih dua kali dan menggulir lagi sebelum sampai kasir.
         Guru pasca-unduh sudah punya email & WA, jadi tombol ini langsung
         membuka pembayaran (bayarPaket). Total harga sudah terbaca di kartunya. */
      +'<button type="button" class="offer-cta offer-bayar" id="offerBayar" onclick="bayarDariTawaran(\'kartu\')"><span class="offer-cta__title">'+teksBayarTawaran(3)+'</span><span class="offer-cta__sub">Langsung ke pembayaran · QRIS, e-wallet, minimarket, transfer</span></button>'
      +'<div class="offer-value"><span class="offer-value__chip">✓ Word + PDF</span><span class="offer-value__chip">✓ Kaldik + Prota &amp; Promes</span><span class="offer-value__chip">✓ CP · ATP · KKTP</span><span class="offer-value__chip">✓ Jurnal Mengajar</span><span class="offer-value__chip">✓ Modul Kokurikuler</span><span class="offer-value__chip">✓ PPT tiap pertemuan</span><span class="offer-value__chip">✓ Prompt LKPD berwarna</span><span class="offer-value__chip">✓ Bebas mapel</span><span class="offer-value__chip">✓ Langsung aktif</span></div><button type="button" class="offer-price__details" onclick="lihatPaketDariFreeOffer(window._paketTawaran||3)">Lihat rincian &amp; bandingkan paket →</button><div class="offer-price__pay" aria-label="Metode pembayaran"><span><img src="/img/pay/qris.png" alt="QRIS"></span><span><img src="/img/pay/dana.png" alt="DANA"></span><span><img src="/img/pay/gopay.png" alt="GoPay"></span><span><img src="/img/pay/shopeepay.png" alt="ShopeePay"></span><span>Transfer</span></div><p class="offer-guarantee">️ <b>Garansi akses 100%</b> — tidak bisa masuk member area, uang kembali<br><span> Pembayaran aman · aktivasi otomatis</span></p></section>'
    +'<section class="offer-card offer-bonus" aria-labelledby="offerBonusTitle"><div class="offer-bonus__head"><span aria-hidden="true"></span><div><h3 id="offerBonusTitle">Bonus lebih banyak di Paket 30 Modul &amp; Paket 60 Modul</h3><p>Otomatis aktif di Member Area setelah pembayaran.</p></div></div><div class="offer-bonus__base">✓ Semua paket: Modul Word + PDF lengkap + PPT bahan tayang tiap pertemuan + Kaldik, Alokasi Waktu, Prota &amp; Promes ber-kop + CP · ATP · KKTP setahun + Jurnal Mengajar semester</div><div class="offer-bonus__tiers"><div class="offer-bonus-tier offer-bonus-tier--30"><div class="offer-bonus-tier__title"><b>Paket 30 Modul</b><span>3 BONUS · Rp150.000</span></div><ul><li>Soal PTS/PAS</li><li>Administrasi Kelas</li><li>Piagam Siswa</li></ul><strong class="offer-bonus-tier__free">GRATIS</strong></div><div class="offer-bonus-tier offer-bonus-tier--60"><div class="offer-bonus-tier__title"><b>Paket 60 Modul</b><span>6 BONUS · Rp272.000</span></div><ul><li>Semua 3 bonus Paket 30</li><li>e-Kinerja</li><li>Deskripsi Rapor</li><li>Program Kerja Ekskul</li></ul><strong class="offer-bonus-tier__free">GRATIS</strong></div></div></section>'
    +'<section class="offer-actions"><button type="button" class="offer-cta" id="offerMainCta" onclick="bayarDariTawaran(\'bawah\')"><span class="offer-cta__title">'+teksBayarTawaran(3)+'</span><span class="offer-cta__sub">Langsung ke pembayaran · sekali bayar, kuota tidak hangus</span></button><a class="offer-member" href="/app" onclick="trk(\'cta\',{k:\'freeoffermember\'})"> Lihat semua modul saya di Member Area</a><a class="offer-back" href="#" onclick="return kembaliDariFreeOffer()">← Kembali ke modul saya</a></section>'
    +'<div class="offer-sticky" id="offerSticky"><button type="button" class="offer-cta" id="offerStickyBtn" onclick="keHargaTawaran(\'lengket\')"><span class="offer-cta__title">PILIH PAKET — '+satuanTermurah+'/modul di Paket 60 ↓</span></button></div></div></main>';
  document.body.appendChild(el);document.body.classList.add('tawaranModal');muatJumlahGuru();pasangTimerFreeOffer(o.nextFreeAt);try{sesudahTawaranTampil(el);}catch(e){}
  window._paketTawaran=3;
  // lembar lampiran 507px diperkecil tepat selebar bingkainya
  [].forEach.call(el.querySelectorAll('.offer-contoh__lb'),function(lb){var w=lb.clientWidth;if(w)lb.style.setProperty('--s',(w/507).toFixed(4));});
  var sc=el.querySelector('.free-offer'),sticky=$('offerSticky'),main=$('offerMainCta');
  /* Tombol melekat menyingkir selama kartu harga mengisi layar: kartu itu
     sudah punya tombol Pilih sendiri, dan tombol melekat justru menutupi
     ujungnya (tautan rincian, metode bayar, garansi). "Mengisi" = kepala
     kartunya sudah naik ke 60% atas layar; sekadar mengintip di bawah belum
     dihitung, supaya tombolnya tetap ada selama guru membaca tabel di atasnya. */
  var kartuHarga=$('offerPriceCard');
  function stickyState(){if(!sticky||!main)return;var r=main.getBoundingClientRect(),sr=sc.getBoundingClientRect(),hr=kartuHarga&&kartuHarga.getBoundingClientRect(),hargaTampak=!!(hr&&hr.top<sr.top+sr.height*.6&&hr.bottom>sr.top+80);sticky.classList.toggle('is-visible',sc.scrollTop>190&&(r.bottom<sr.top||r.top>sr.bottom)&&!hargaTampak);}
  sc.addEventListener('scroll',stickyState,{passive:true});stickyState();
  el.querySelector('.free-offer__close').focus();trk('tawaran',{k:'freeoffer'});
}
/* ===== SENSOR HARGA: kapan kartu harga BENAR-BENAR terlihat =====
   'lihat {t:harga}' terkirim sekali begitu ≥40% kartu harga masuk layar —
   pembeda "tawaran terbuka" vs "harga sungguh dilihat mata". */
(function(){
  var sudah=false;
  function pasang(){
    var g=document.querySelector('.hargagrid');
    if(!g||!window.IntersectionObserver)return;
    var ob=new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(!en.isIntersecting||sudah)return;
        sudah=true;ob.disconnect();
        trk('lihat',{t:'harga'});
      });
    },{threshold:.4});
    ob.observe(g);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pasang);else pasang();
})();
/* ===== AJAK TEMAN — 2 teman berhasil download = 1 modul bonus (tanpa batas,
   maks 1 cair/hari) + komisi 20% bila teman membeli paket. Kartu ini muncul
   (a) setelah unduhan sukses — versi 3 langkah, (b) di tembok jatah habis —
   versi ringkas "CARA GRATIS" di bawah kartu harga. Data dari ?refinfo=1. */
function salinRef(){
  var t=(window._refInfo&&window._refInfo.link)||'';if(!t)return;
  try{navigator.clipboard.writeText(t);}catch(e){prompt('Salin tautan ini:',t);}
  var b=$('btnSalinRef');if(b){b.textContent='Tersalin ✓';setTimeout(function(){b.textContent='Salin';},1600);}
  trk('cta',{k:'refsalin',em:(GAKUN&&GAKUN.email)||''});
}
/* Pesan siap-kirim untuk grup WA — dipakai tombol Ajak DAN kotak salin-pesan,
   supaya guru tidak perlu mengarang kata-kata sendiri. Link ajakan ikut otomatis. */
function pesanRef(){
  var inf=window._refInfo;if(!inf)return '';
  return "Assalamu'alaikum Bapak/Ibu Guru \n\n"
    +"Sekarang bisa buat 3 MODUL AJAR lengkap bertahap; modul berikutnya terbuka setiap 18 jam — ATP, LKPD, asesmen, sampai bank soal — GRATIS lewat yulianto.com. Hanya 1 menit, langsung tersusun atas nama kita sendiri dalam Word & PDF (format Pembelajaran Mendalam terbaru).\n\n"
    +"Sangat membantu meringankan administrasi kita. Silakan dicoba:\n "+inf.link;
}
function salinPesanRef(){
  var t=pesanRef();if(!t)return;
  try{navigator.clipboard.writeText(t);}catch(e){prompt('Salin pesan ini:',t);}
  var b=$('btnSalinPesan');
  if(b){b.textContent=' Tersalin — tinggal tempel di grup';setTimeout(function(){b.textContent=' Salin pesan ini';},2200);}
  trk('cta',{k:'refpesan',em:(GAKUN&&GAKUN.email)||''});
}
function ajakWA(){
  var pesan=pesanRef();if(!pesan)return;
  trk('cta',{k:'refwa',em:(GAKUN&&GAKUN.email)||''});
  window.open('https://wa.me/?text='+encodeURIComponent(pesan),'_blank');
}
/* Pembeli tidak membutuhkan upsell paket setelah Word berhasil diserahkan.
   Momen berhasil ini dipakai untuk menawarkan program affiliate secara fokus:
   satu modal, satu link pribadi, copywriting siap salin, dan saldo nyata. */
function tutupAffiliateOffer(diam){
  try{tutupSebarViral();}catch(e){}
  var el=$('affiliateOfferOverlay');if(el)el.remove();
  document.body.classList.remove('affiliate-modal-open');
  /* `diam` dipakai ketika layar ini ditutup karena pembeli MELANJUTKAN ke
     checkout. Mencatatnya sebagai "tutup" akan membuat jejaknya berbohong:
     yang terjadi bukan penolakan, melainkan langkah maju. */
  if(!diam){trk('cta',{k:'refofferclose',em:(GAKUN&&GAKUN.email)||''});ajakAbsenUnduh();}
}
function salinAffiliateLink(){
  salinRef();
  var b=$('affiliateCopyLink');if(b){b.textContent='Tersalin ✓';setTimeout(function(){b.textContent='Salin link';},1800);}
}
function salinAffiliatePesan(){
  var t=pesanRef();if(!t)return;
  try{navigator.clipboard.writeText(t);}catch(e){prompt('Salin pesan ini:',t);}
  var b=$('affiliateCopyText');if(b){b.textContent='Tersalin ✓ — siap dibagikan';setTimeout(function(){b.textContent='Salin copywriting';},2200);}
  trk('cta',{k:'refoffercopy',em:(GAKUN&&GAKUN.email)||''});
}
/* ---- TAWARAN PASCA-UNDUH UNTUK PEMBELI ----
   Susunan: pita sukses → jalan pulang → baris kuota → baris Prota → kartu
   komisi 20% (kartuViral). Kuota dan Prota cukup satu baris agar kartu komisi
   terlihat di layar pertama HP. */
/* Bonus melekat pada PRODUKNYA, bukan pada jumlah slot: Paket 30 membawa tiga
   bonus, Paket 60 membawa lima. Paket 10 TIDAK membawa bonus apa pun.

   Karena itu Paket 10 tidak pernah dipakai sebagai jalan menuju bonus, sekalipun
   secara hitungan slot ia sudah cukup untuk melewati ambangnya. Menawarkannya
   begitu akan berbunyi "tambah Paket 10 → 3 bonus terbuka" — bertentangan
   dengan kartu harga di halaman ini sendiri, yang menyatakan Paket 10 tanpa
   bonus. Tawaran yang berselisih dengan daftar harganya sendiri merusak
   kepercayaan lebih dalam daripada tawaran yang kurang menggoda. */
var BONUS_PAKET = {
  3: { modul: 30, jumlah: 3, nilai: 'Rp150.000', items: [['','Paket Soal PTS & PAS + Analisis Butir','Rp100rb'],
       ['','Administrasi Kelas','Rp30rb'], ['','Paket Piagam Siswa','Rp20rb']] },
  6: { modul: 60, jumlah: 3, nilai: 'Rp122.000', items: [['','Paket e-Kinerja lengkap','Rp47rb'],
       ['️','Generator Deskripsi Rapor','Rp50rb'], ['','Program Kerja Ekstrakurikuler','Rp25rb']] }
};
function bonusBerikut(slot){
  if(slot >= 6) return null;                 // seluruh bonus sudah di tangannya
  var k = slot < 3 ? 3 : 6;                  // Paket 30 dahulu, baru Paket 60
  var t = BONUS_PAKET[k];
  return { k: k, modul: t.modul, harga: HARGA_PAKET[k], jumlah: t.jumlah,
    nilai: t.nilai, items: t.items, terakhir: k === 6 };
}
/* BARIS RINGKAS, BUKAN KARTU (keputusan pemilik, 8 Okt 2026): layar sesudah unduh
   kini dipimpin kartu komisi 20%. Kuota dan Prota cukup satu baris masing-masing;
   kartu besar "Yang belum terbuka di akunmu" dihapus. Jalan menambah kuota tetap
   ada, tetapi hanya muncul saat kuota MENIPIS (≤3) — dan mengarah ke paket yang
   membuka bonus berikutnya (bonusBerikut), atau Paket 30 bila bonus sudah lengkap. */
function kartuKuotaPasca(q){
  var sisa = Math.max(0, Number(q.sisa)||0), total = Math.max(1, Number(q.total)||1);
  var slot = Math.max(0, Number(q.slot)||0), tipis = sisa <= 3;
  var b = bonusBerikut(slot), k = b ? b.k : 3;
  return '<div class="pasca-lipat'+(tipis?' pasca-lipat--tipis':'')+'">'
    +'<span>'+(tipis?'\u26a0\ufe0f KUOTA MENIPIS':'KUOTA MODULMU')+'</span>'
    +'<b>'+sisa+'<small> dari '+total+'</small></b>'
    +(tipis?'<button type="button" onclick="tambahPaketPasca('+k+')">Tambah \u2192</button>':'')
    +'</div>';
}
/* RESEP POSTER LKPD — bonus pembeli paket (resep-poster.js, 21 Okt 2026).
   Prompt siap tempel untuk ChatGPT / Gemini / Canva AI, dirakit KODE dari LKPD
   modul yang sedang tampil — tanpa token Gemini. Tidak pernah tampil untuk
   tamu gratis: sebagai pengganti gambar ia terbaca "gambar yulianto kurang
   bagus", sebagai bonus pembeli ia terbaca nilai tambah (keputusan pemilik).
   RESEP_POSTER_AKTIF=true (dibuka pemilik 21 Okt 2026); false → hanya admin, untuk pratinjau
   memeriksa contohnya di /admin (tab Gambar → Pratinjau Resep Poster). */
var RESEP_POSTER_AKTIF=true;
function resepBoleh(){return window._akunAdmin===true||(RESEP_POSTER_AKTIF&&window._punyaPaket===true);}
function dataResep(){
  var R=window._lastR||{},p=R.p||(GKLAIM&&GKLAIM.p)||{};
  var dok=(R.j&&R.j.dok)||null;
  if(!dok&&GKLAIM&&GKLAIM.dok&&GKLAIM.p&&low(GKLAIM.p.materi||'')===low(p.materi||''))dok=GKLAIM.dok;
  if(!dok||!dok.lkpd||!window.ResepPoster)return null;
  return ResepPoster.susun({dok:dok,jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,materi:p.materi||dok.materi,sekolah:sekolahLengkap(),menit:menitDok(dok,p.jenjang),perPertemuan:true});
}
function pasangKartuResep(){
  var lama=$('resepKartu');if(lama)lama.remove();
  if(!resepBoleh()||!window._penuhMode)return;
  var r=dataResep();if(!r||!r.length)return;
  var lem=$('lembar');if(!lem||!lem.parentNode)return;
  var d=document.createElement('div');d.id='resepKartu';
  d.style.cssText='margin:12px 0;padding:12px 14px;border-radius:14px;background:#FFF8E1;border:1.5px solid #F0CF6E;color:#3f2e05;font-size:13px;line-height:1.5';
  d.innerHTML='<b style="display:block;font-size:14.5px"> Bonus paket: Prompt LKPD Berwarna</b>'
    +'Jadikan LKPD modul ini satu halaman A4 berwarna — cukup 1 prompt, tempel di ChatGPT, Gemini, atau Meta AI.'
    +(RESEP_POSTER_AKTIF?'':'<small style="display:block;color:#a05a00;font-weight:700">(pratinjau admin — belum tampil ke guru)</small>')
    +'<button type="button" onclick="bukaResepPoster(\'hasil\')" style="display:block;width:100%;margin-top:8px;border:none;border-radius:11px;padding:10px;background:#0B3D2E;color:#FFD976;font-weight:900;font-size:13.5px;font-family:inherit"> Buka Prompt LKPD →</button>';
  lem.parentNode.insertBefore(d,lem.nextSibling);
}
function kartuResepPasca(){
  if(!resepBoleh())return '';
  return '<a class="pasca-lipat pasca-lipat--prota" href="#" onclick="tutupAffiliateOffer(true);return bukaResepPoster(\'pasca\')">'
    +'<span> Prompt LKPD berwarna \u00b7 bonus paketmu</span><b>Buka \u2192</b></a>';
}
/* CP · ATP · KKTP SETAHUN — bonus semua paket yang tinggal di Member Area
   (kartu  Bonus Paket, tepat di bawah Prota & Prosem). Halaman hasil dan
   lembar sesudah unduh memberi tahu letaknya; tautannya membuka tile itu
   langsung dengan mapel-kelas modul ini. Tidak tampil untuk tamu gratis. */
function atpBoleh(){return window._akunAdmin===true||window._punyaPaket===true;}
function atpUrlApp(){
  var p=(window._lastR&&_lastR.p)||(GKLAIM&&GKLAIM.p)||{};
  var q=['atp=1'];
  if(p.jenjang)q.push('j='+encodeURIComponent(p.jenjang));
  if(p.mapel)q.push('mp='+encodeURIComponent(p.mapel));
  if(p.kelas)q.push('k='+encodeURIComponent(p.kelas));
  return '/app?'+q.join('&');
}
function pasangKartuAtp(){
  var lama=$('atpKartu');if(lama)lama.remove();
  if(!atpBoleh()||!window._penuhMode)return;
  var lem=$('resepKartu')||$('lembar');if(!lem||!lem.parentNode)return;
  var p=(window._lastR&&_lastR.p)||(GKLAIM&&GKLAIM.p)||{};
  var d=document.createElement('div');d.id='atpKartu';
  d.style.cssText='margin:12px 0;padding:12px 14px;border-radius:14px;background:#EEF4FC;border:1.5px solid #A9C3E6;color:#173f73;font-size:13px;line-height:1.5';
  d.innerHTML='<b style="display:block;font-size:14.5px"> Bonus paket: CP · ATP · KKTP Setahun</b>'
    +'Capaian Pembelajaran, Alur Tujuan Pembelajaran, dan KKTP '+(p.mapel?esc(p.mapel)+(p.kelas?' kelas '+esc(p.kelas):'')+' ':'')+'untuk seluruh materi setahun — satu berkas Word ber-kop, dirakit dari modul Anda.'
    +'<small style="display:block;margin-top:4px;color:#3d5f8a"> Letaknya: <b>Member Area →  Bonus Paket</b>, tepat di bawah Prota &amp; Prosem — bersama <b> Jurnal Mengajar</b> semester yang tanggalnya mengikuti kaldik.</small>'
    +'<a href="'+atpUrlApp()+'" onclick="trk(\'cta\',{k:\'atphasil\'})" style="display:block;margin-top:8px;border-radius:11px;padding:10px;background:#173f73;color:#fff;font-weight:900;font-size:13.5px;text-align:center;text-decoration:none"> Buka CP · ATP · KKTP →</a>';
  lem.parentNode.insertBefore(d,lem.nextSibling);
}
/* PPT di halaman melayang PEMBELI sesudah unduh (pemilik, 1 Nov 2026):
   satu tombol unduh .pptx per pertemuan modul yang barusan diunduh */
function kartuPptPasca(){
  if(!pptBoleh())return '';
  var R=window._lastR||{},dok=(R.j&&R.j.dok)||(GKLAIM&&GKLAIM.dok)||null;
  if(!dok||!dok.kegiatan)return '';
  var n=Array.isArray(dok.kegiatan)?dok.kegiatan.length:1;if(n<1)return '';
  var t='';for(var i=1;i<=n;i++)t+='<button type="button" onclick="trk(\'cta\',{k:\'pascappt\',ke:'+i+'});return unduhPpt('+i+',this)"> Pertemuan '+i+'</button>';
  return '<div class="pasca-lipat pasca-lipat--ppt" style="flex-wrap:wrap"><span>️ PPT bahan tayang \u00b7 '+n+' berkas .pptx \u00b7 siap tayang</span>'
    +'<span style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;margin-top:2px">'+t+'</span></div>';
}
/* KOTAK "BONUS MODUL INI" sesudah unduh (pembeli). Dulu Prota & Prosem,
   CP·ATP·KKTP, PPT (deret tombol), dan Prompt LKPD tampil sebagai empat kartu
   memanjang yang mendorong kartu komisi jauh ke bawah. Kini satu kotak berisi
   ubin; PPT & Prompt LKPD membuka pilihan pertemuannya di tempat. */
function kartuBonusPasca(alatHtml){
  var ubin=[];
  var protaUrl=(String(alatHtml||'').match(/href="([^"]+)"/)||[])[1]||'';
  var R=window._lastR||{},dok=(R.j&&R.j.dok)||(GKLAIM&&GKLAIM.dok)||null;
  var nP=dok&&Array.isArray(dok.kegiatan)?dok.kegiatan.length:0;
  var resep=[];try{resep=resepBoleh()?(dataResep()||[]):[];}catch(e){resep=[];}
  if(pptBoleh()&&nP)ubin.push('<button type="button" class="bp-ubin" data-bp="ppt" onclick="bonusPascaBuka(\'ppt\',this)"><i>️</i><b>PPT tayang</b><small>'+nP+' pertemuan · .pptx</small></button>');
  if(resep.length)ubin.push('<button type="button" class="bp-ubin" data-bp="resep" onclick="bonusPascaBuka(\'resep\',this)"><i></i><b>Prompt LKPD</b><small>'+(resep.length>1?'utama + '+(resep.length-1)+' pertemuan':'LKPD berwarna A4')+'</small></button>');
  if(atpBoleh())ubin.push('<a class="bp-ubin" href="'+atpUrlApp()+'" onclick="trk(\'cta\',{k:\'pascaatp\'})"><i></i><b>CP · ATP · KKTP</b><small>setahun · Member Area</small></a>');
  if(protaUrl)ubin.push('<a class="bp-ubin" href="'+protaUrl+'" onclick="trk(\'cta\',{k:\'pascaprota\'})"><i>️</i><b>Prota &amp; Prosem</b><small>+ Kaldik · ber-kop</small></a>');
  if(!ubin.length)return alatHtml||'';
  return '<div class="bp-kotak"><b class="bp-judul"> Bonus modul ini</b><div class="bp-grid">'+ubin.join('')+'</div><div id="bpPanel" class="bp-panel" hidden></div></div>';
}
function bonusPascaBuka(jenis,el){
  var pn=$('bpPanel');if(!pn)return false;
  var sama=pn.getAttribute('data-j')===jenis&&!pn.hidden;
  var semua=document.querySelectorAll('.bp-ubin');for(var i=0;i<semua.length;i++)semua[i].classList.remove('on');
  if(sama){pn.hidden=true;pn.removeAttribute('data-j');return false;}
  if(el)el.classList.add('on');
  var h='';
  if(jenis==='ppt'){
    var R=window._lastR||{},dok=(R.j&&R.j.dok)||(GKLAIM&&GKLAIM.dok)||{},n=(dok.kegiatan||[]).length;
    h='<p>Unduh PPT bahan tayang (.pptx), satu berkas per pertemuan:</p><div class="bp-chip">';
    for(var k=1;k<=n;k++)h+='<button type="button" onclick="trk(\'cta\',{k:\'pascappt\',ke:'+k+'});return unduhPpt('+k+',this)"> Pert. '+k+'</button>';
    h+='</div>';
  }else{
    var r=[];try{r=dataResep()||[];}catch(e){r=[];}
    h='<p>Pilih LKPD yang ingin dibuat versi berwarna A4:</p><div class="bp-chip">'
      +r.map(function(y,i){return '<button type="button"'+(i===0?' class="utama"':'')+' onclick="tutupAffiliateOffer(true);return bukaResepPoster(\'pasca\','+i+')">'+(i===0?'LKPD utama':'Pert. '+y.pertemuan)+'</button>';}).join('')+'</div>';
  }
  pn.innerHTML=h;pn.hidden=false;pn.setAttribute('data-j',jenis);
  try{trk('cta',{k:'pascabonus',t:jenis});}catch(e){}
  return false;
}
function kartuAtpPasca(){
  if(!atpBoleh())return '';
  return '<a class="pasca-lipat pasca-lipat--prota" href="'+atpUrlApp()+'" onclick="trk(\'cta\',{k:\'pascaatp\'})">'
    +'<span> CP \u00b7 ATP \u00b7 KKTP setahun \u00b7 Member Area \u2192 Bonus Paket</span><b>Buka \u2192</b></a>';
}
/* PPT BAHAN TAYANG (pemilik, 31 Okt 2026) — dirakit KODE dari isi modul
   (ppt-slide.js), tanpa Gemini/token. Satu berkas .pptx per PERTEMUAN.
     · tamu gratis  → SEMUA tamu (tanpa uji A/B — keputusan pemilik): pratinjau
       berjalan bertanda ★ PRO di ATAS kotak unduh, tanpa tombol unduh; plus
       sampul PPT terkunci di tawaran sesudah unduh;
     · pemilik Paket → pratinjau bersih + tombol unduh per pertemuan, di bawah
       kotak unduh.
   Modul lama yang dibuka dari Member Area (/modul?buka=) ikut lewat jalur ini. */
function pptBoleh(){return window._akunAdmin===true||window._punyaPaket===true;}
function muatJs(src,uji){
  return new Promise(function(ok,gagal){
    if(uji())return ok();
    var sc=document.createElement('script'),t=setTimeout(function(){gagal(new Error(src+' lambat dimuat'));},20000);
    sc.src=src;sc.async=true;sc.onload=function(){clearTimeout(t);uji()?ok():gagal(new Error(src+' kosong'));};
    sc.onerror=function(){clearTimeout(t);gagal(new Error(src+' gagal dimuat'));};
    document.head.appendChild(sc);
  });
}
function pptData(){
  var R=window._lastR||{},p=R.p||(GKLAIM&&GKLAIM.p)||{};
  var dok=(R.j&&R.j.dok)||null;
  if(!dok&&GKLAIM&&GKLAIM.dok&&GKLAIM.p&&low(GKLAIM.p.materi||'')===low(p.materi||''))dok=GKLAIM.dok;
  /* pratinjau (belum klaim): server sudah mengirim isi lengkap tanpa kunci
     jawaban di j.p — cukup untuk slide; kunci kuis dibiarkan kosong */
  if(!dok&&!window._penuhMode&&R.j&&R.j.p&&R.j.p.kegiatan)dok=R.j.p;
  if(!dok||!window.PptSlide)return null;
  var isi=PptSlide.susunIsi(dok,p);
  if(!isi.pertemuan.length)return null;
  var mad=/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang||''),sek=sekolahLengkap(),muh=/muhammadiyah/i.test(sek);
  var P=warnaJenjang(p.jenjang,mad||muh);
  if(GAYA==='merahputih')P={a:'#9b0f22',b:'#c8102e',c:'#f2c4c4',t:'#7a0c1b'};
  var jam=new Date().getHours();
  var guru=(($('fNama')||{}).value||'').trim()||window._layarNama||'';
  return {p:p,isi:isi,opsi:{palet:P,gaya:GAYA,ikon:window.IkonModul||null,guru:guru,sekolah:sek,sampul:window._pptSampul||null,salamWaktu:jam>=11&&jam<15?'siang':jam>=15&&jam<18?'sore':'pagi'}};
}
/* ★ PRO: ikon bintang digambar (bukan emoji) agar sama di semua HP */
function bintangPro(w){return '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="vertical-align:-1px;margin-right:4px"><path fill="'+w+'" d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21.2l1.6-7L2 9.5l7.1-.6z"/></svg>';}
/* pratinjau berjalan: slide pertama berganti cepat (2 dtk) supaya guru sempat
   melihat 2–3 slide sebelum sampai tombol unduh, lalu 3,5 dtk per slide.
   Berhenti saat tidak terlihat, tab tersembunyi, dijeda, atau tawaran terbuka. */
function jalankanPpt(S,isiEl,layar,titik,tanda,warna,onLihat){
  var i0=0,jeda=false,terlihat=false,jalan=0,tunggu=2000;
  function skala(){var w=layar.clientWidth||320;isiEl.style.transform='scale('+(w/1280)+')';}
  function tampil(){
    isiEl.innerHTML=PptSlide.htmlSlide(S[i0],{tanda:tanda});skala();
    if(titik){var t='';for(var k=0;k<S.length;k++)t+='<i style="display:block;width:'+(k===i0?16:6)+'px;height:6px;border-radius:3px;background:'+(k===i0?warna:'#d9cfae')+'"></i>';titik.innerHTML=t;}
  }
  tampil();
  /* dialog tawaran masih beranimasi saat dipasang (lebar 0) → skala ikut ukuran nyata */
  if(window.ResizeObserver){try{new ResizeObserver(function(){skala();}).observe(layar);}catch(e){}}
  layar.onclick=function(){jeda=!jeda;var j=layar.querySelector('.ppt-jeda');if(j)j.style.display=jeda?'block':'none';};
  var iv=setInterval(function(){
    if(!document.body.contains(layar)){clearInterval(iv);return;}
    if(jeda||!terlihat||document.hidden)return;
    if(document.body.classList.contains('tawaranModal')&&!layar.closest('#freeOfferOverlay'))return;
    jalan+=250;if(jalan<tunggu)return;
    jalan=0;tunggu=3500;i0=(i0+1)%S.length;tampil();
  },250);
  if(window.IntersectionObserver){
    var dicatat=false;
    new IntersectionObserver(function(en){
      terlihat=en[0].isIntersecting;
      if(terlihat&&!dicatat){dicatat=true;try{onLihat&&onLihat();}catch(e){}}
    },{threshold:.5}).observe(layar);
  }else{terlihat=true;try{onLihat&&onLihat();}catch(e){}}
  return {skala:skala};
}
/* layar slide 16:9 + tanda ★ PRO (pita pojok) & strip "tidak ikut di unduhan gratis" */
function layarPptHtml(id,pro){
  var kecil=pro===2;   // pratinjau mini di tawaran
  return '<div id="'+id+'" style="position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:10px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.14);cursor:pointer" role="button" aria-label="Ketuk untuk jeda atau lanjut"><div class="ppt-isi" style="transform-origin:0 0"></div>'
    +(pro?'<div style="position:absolute;top:0;right:0;white-space:nowrap;background:linear-gradient(90deg,#b98a2c,#ecd07d,#c49a3a);color:#2a1b00;font-weight:900;font-size:'+(kecil?'8px':'11px')+';letter-spacing:.4px;padding:'+(kecil?'2px 7px':'5px 12px')+';border-bottom-left-radius:'+(kecil?'7px':'10px')+';box-shadow:0 2px 6px rgba(0,0,0,.22);z-index:3">BONUS PEMILIK PAKET</div>'
      +'<div style="position:absolute;left:0;right:0;bottom:0;background:rgba(11,61,46,.9);color:#fff;font-size:'+(kecil?'9px':'12px')+';font-weight:800;text-align:center;padding:'+(kecil?'2px 4px':'4px 6px')+';white-space:nowrap;z-index:3">PPT ini <span style="color:#FFD976">tidak ikut</span> di unduhan gratis</div>':'')
    +'<span class="ppt-jeda" style="display:none;position:absolute;right:8px;'+(pro?'bottom:30px':'bottom:8px')+';background:rgba(0,0,0,.6);color:#fff;font-size:11px;font-weight:800;padding:2px 8px;border-radius:6px;z-index:4"> dijeda · ketuk lagi</span></div>';
}
/* ===== SUSUN ULANG MODUL PAKET (pemilik, 4 Nov 2026) =====
   Pemilik paket boleh menyusun ulang SATU KALI tiap modul tanpa memotong
   kuota. Identitas modul (jenjang, mapel, kelas, semester, materi, jumlah
   pertemuan, model, dimensi) TERKUNCI — lembar ini hanya menampilkannya;
   server memeriksanya lagi (api/coba.js op 'susunulang'). Catatan perbaikan
   WAJIB diisi. Hasilnya versi pribadi guru; versi asli tetap bisa dibuka. */
var BAGIAN_SU=[['kegiatan','Kegiatan pembelajaran'],['lkpd','LKPD'],['soal','Soal & asesmen'],['bahan','Bahan ajar'],['seluruh','Seluruh modul']];
function kunciPb(p){p=p||{};return [p.jenjang,p.mapel,p.kelas,p.semester,p.materi].map(function(v){return String(v||'').trim().toLowerCase();}).join('|');}
function catatInfoPb(p,info){if(info&&typeof info==='object')window._infoPb={k:kunciPb(p),ada:!!info.ada,versi:info.versi==='perbaikan'?'perbaikan':'asli'};}
function infoPbKini(){var R=window._lastR,I=window._infoPb;return (R&&I&&I.k===kunciPb(R.p))?I:null;}
function versiQ(){return window._versiModul==='asli'?'&versi=asli':'';}
function dokTampil(){var R=window._lastR;if(!R)return null;return (window._penuhMode&&GKLAIM&&GKLAIM.dok)||(R.j&&R.j.p)||null;}
function pertTampil(){var d=dokTampil();return d&&Array.isArray(d.kegiatan)&&d.kegiatan.length?d.kegiatan.length:(Number(window._lastR&&window._lastR.p&&window._lastR.p.pert)||0);}
/* SAKELAR SUSUN ULANG (pemilik, 4 Nov 2026: "jangan diterbitkan dulu, masih
   rencana"). Kode tetap ada; kartu, lembar, dan tautan rak tidak tampil
   selama false. Server punya sakelar sendiri: SUSUN_ULANG_AKTIF=1 (env). */
var SUSUN_ULANG_AKTIF=false;
function pasangKartuSusunUlang(){
  if(!SUSUN_ULANG_AKTIF){var l0=document.getElementById('suKartu');if(l0)l0.remove();return;}
  var lama=$('suKartu');if(lama)lama.remove();
  if(!pptBoleh()||!window._penuhMode||window._akunAdmin===true&&!GAKUN.email)return;
  var I=infoPbKini();if(!I)return;   // server belum memberi status → tidak ditampilkan
  var box=$('unduhBox');if(!box||!box.parentNode)return;
  var d=document.createElement('div');d.id='suKartu';
  d.style.cssText='margin:14px 0 4px;padding:12px;border-radius:14px;background:#F5F3FF;border:1.5px solid #C9BDF5;color:#2e1f5e;font-size:13px;line-height:1.5';
  if(!I.ada){
    d.innerHTML='<b style="display:block;font-size:14.5px;margin-bottom:2px"> Belum pas dengan modul ini?</b>'
      +'<span style="display:block;margin-bottom:8px">Susun ulang <b>1 kali</b> sesuai catatan Anda · tidak memotong jatah paket</span>'
      +'<button type="button" onclick="bukaSusunUlang()" style="width:100%;border:none;border-radius:11px;padding:11px;background:#4c2f9e;color:#fff;font-weight:800;font-size:14px;cursor:pointer"> Susun ulang modul ini</button>';
  }else if(I.versi==='perbaikan'){
    d.innerHTML='<b style="display:block;font-size:14.5px;margin-bottom:2px">✓ Ini versi perbaikan Anda</b>'
      +'<span style="display:block;margin-bottom:8px">Kesempatan susun ulang modul ini sudah dipakai. Bagian kecil tetap bisa Anda edit langsung di Word.</span>'
      +'<button type="button" onclick="gantiVersiModul(\'asli\')" style="border:1.5px solid #4c2f9e;border-radius:10px;padding:8px 12px;background:#fff;color:#4c2f9e;font-weight:800;cursor:pointer">Lihat versi asli</button>';
  }else{
    d.innerHTML='<b style="display:block;font-size:14.5px;margin-bottom:2px">Ini versi asli modul</b>'
      +'<span style="display:block;margin-bottom:8px">Anda punya versi perbaikan untuk modul ini.</span>'
      +'<button type="button" onclick="gantiVersiModul(\'perbaikan\')" style="border:none;border-radius:10px;padding:8px 12px;background:#4c2f9e;color:#fff;font-weight:800;cursor:pointer">Kembali ke versi perbaikan</button>';
  }
  box.parentNode.insertBefore(d,box.nextSibling);
  if(window._bukaSuNanti){window._bukaSuNanti=false;if(!I.ada)setTimeout(bukaSusunUlang,300);else{try{d.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}}
}
function gantiVersiModul(v){
  window._versiModul=v==='asli'?'asli':'';
  GKLAIM=null;try{localStorage.removeItem('gKlaim');}catch(e){}
  try{trk('cta',{k:'suversi',v:v});}catch(e){}
  mulai();
}
function ringkasIdentitasSu(){
  var R=window._lastR||{},p=R.p||{},d=dokTampil()||{};
  var b=[p.mapel,(p.jenjang||'')+' kelas '+(p.kelas||''),p.semester?'Semester '+p.semester:'',p.materi,pertTampil()?pertTampil()+' pertemuan':'',d.model?'Model '+d.model:''];
  return b.filter(Boolean).map(esc).join(' · ');
}
function bukaSusunUlang(){
  var I=infoPbKini();if(!I||I.ada)return;
  var lama=$('suLembar');if(lama)lama.remove();
  var w=document.createElement('div');w.id='suLembar';
  w.style.cssText='position:fixed;inset:0;z-index:9990;background:rgba(15,10,40,.55);display:flex;align-items:flex-end;justify-content:center';
  var chip=BAGIAN_SU.map(function(b){return '<button type="button" class="su-chip" data-b="'+b[0]+'" onclick="pilihBagianSu(this)" style="border:1.5px solid #C9BDF5;background:#fff;color:#2e1f5e;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:700;cursor:pointer">'+esc(b[1])+'</button>';}).join('');
  w.innerHTML='<div style="background:#fff;width:100%;max-width:560px;border-radius:18px 18px 0 0;padding:16px 16px 20px;max-height:92vh;overflow:auto;color:#1f2937;font-size:13.5px;line-height:1.5">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b style="font-size:16px;color:#2e1f5e"> Susun ulang modul ini</b>'
    +'<button type="button" onclick="tutupSusunUlang()" aria-label="Tutup" style="border:none;background:none;font-size:22px;line-height:1;cursor:pointer;color:#6b7280">×</button></div>'
    +'<div style="padding:8px 10px;border-radius:10px;background:#F5F3FF;color:#4c2f9e;font-size:12.5px;margin-bottom:12px"> '+ringkasIdentitasSu()+'<br><small style="color:#6b7280">Identitas modul tetap sama — tidak bisa diubah.</small></div>'
    +'<b style="display:block;margin-bottom:6px">Bagian mana yang ingin diperbaiki?</b>'
    +'<div id="suChip" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">'+chip+'</div>'
    +'<label for="suCatatan" style="display:block;font-weight:800;margin-bottom:4px">️ Apa yang perlu diperbaiki?</label>'
    +'<textarea id="suCatatan" maxlength="300" rows="4" oninput="cekSusunUlang()" placeholder="mis. kegiatan pertemuan 2 lebih banyak praktik, soal dibuat HOTS, bahasa LKPD lebih sederhana untuk siswa" style="width:100%;box-sizing:border-box;border:1.5px solid #C9BDF5;border-radius:10px;padding:9px;font:inherit;resize:vertical"></textarea>'
    +'<small id="suHitung" style="display:block;color:#6b7280;margin:2px 0 10px">0/300 huruf · minimal 10 huruf</small>'
    +'<small style="display:block;color:#4c2f9e;margin-bottom:10px">Kesempatan susun ulang: <b>1 kali</b> untuk modul ini · tidak memotong jatah paket · bila gagal, kesempatannya tidak terpakai.</small>'
    +'<div id="suGalat" style="display:none;color:#b91c1c;font-weight:700;margin-bottom:8px"></div>'
    +'<button type="button" id="suKirim" disabled onclick="kirimSusunUlang()" style="width:100%;border:none;border-radius:12px;padding:12px;background:#4c2f9e;color:#fff;font-weight:800;font-size:14.5px;cursor:pointer;opacity:.45">Susun ulang sekarang</button>'
    +'</div>';
  w.addEventListener('click',function(e){if(e.target===w&&!window._suJalan)tutupSusunUlang();});
  document.body.appendChild(w);
  try{trk('cta',{k:'subuka'});}catch(e){}
}
function tutupSusunUlang(){if(window._suJalan)return;var w=$('suLembar');if(w)w.remove();}
function pilihBagianSu(el){
  var semua=document.querySelectorAll('#suChip .su-chip'),b=el.getAttribute('data-b'),on=!el._on;
  for(var i=0;i<semua.length;i++){var x=semua[i];var xb=x.getAttribute('data-b');
    if(x===el)x._on=on;else if(on&&(b==='seluruh'||xb==='seluruh'))x._on=false;   // "Seluruh modul" berdiri sendiri
    x.style.background=x._on?'#4c2f9e':'#fff';x.style.color=x._on?'#fff':'#2e1f5e';x.style.borderColor=x._on?'#4c2f9e':'#C9BDF5';}
  cekSusunUlang();
}
function bagianSuDipilih(){var a=[],semua=document.querySelectorAll('#suChip .su-chip');for(var i=0;i<semua.length;i++)if(semua[i]._on)a.push(semua[i].getAttribute('data-b'));return a;}
function cekSusunUlang(){
  var t=(($('suCatatan')||{}).value||'').trim(),n=t.length,ok=n>=10&&bagianSuDipilih().length>0;
  var h=$('suHitung');if(h){h.textContent=n+'/300 huruf · minimal 10 huruf';h.style.color=n>0&&n<10?'#b91c1c':'#6b7280';}
  var k=$('suKirim');if(k&&!window._suJalan){k.disabled=!ok;k.style.opacity=ok?'1':'.45';}
  return ok;
}
function kirimSusunUlang(){
  if(window._suJalan||!cekSusunUlang())return;
  var R=window._lastR;if(!R||!GAKUN.email||!GAKUN.tok)return;
  var p=R.p,bag=bagianSuDipilih(),cat=($('suCatatan').value||'').trim();
  var k=$('suKirim'),g=$('suGalat');g.style.display='none';
  window._suJalan=true;k.disabled=true;k.style.opacity='.7';
  k.innerHTML=' Menyusun perbaikan… biasanya 1–3 menit, jangan tutup halaman ini';
  try{trk('cta',{k:'sukirim',b:bag.join(',')});}catch(e){}
  gPost({op:'susunulang',email:GAKUN.email,gtok:GAKUN.tok,vid:VID,jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,semester:p.semester,
    materi:p.materi,bab:p.bab||'',hambatan:p.hambatan||'',model:modelPilihK(),dimensi:dimensiPilihK(),jp:jpPilih(),pert:pertTampil(),
    bagian:bag,catatan:cat})
  .then(function(x){
    window._suJalan=false;
    if(!x||!x.ok||!x.dok){
      g.textContent=(x&&x.error)||'Susun ulang belum berhasil — coba lagi ya.';g.style.display='block';
      k.innerHTML='Susun ulang sekarang';cekSusunUlang();
      if(x&&x.sudahDipakai){catatInfoPb(p,{ada:true,versi:'asli'});pasangKartuSusunUlang();}
      try{trk('cta',{k:'sugagal'});}catch(e){}
      return;
    }
    window._versiModul='';
    catatInfoPb(p,{ada:true,versi:'perbaikan'});
    var j2=Object.assign({},x);delete j2.dok;
    GKLAIM=Object.assign({},GKLAIM||{},{p:{jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,semester:p.semester,materi:p.materi},dok:x.dok,nama:R.nama,t:Date.now()});
    window._klaimUntuk=j2;R.j=j2;
    try{localStorage.setItem('gKlaim',JSON.stringify(GKLAIM));}catch(e){}
    var w=$('suLembar');if(w)w.remove();
    try{trk('cta',{k:'suok',b:bag.join(',')});}catch(e){}
    window._noscroll=true;render(j2,p,R.nama);
    setTimeout(function(){var kk=$('suKartu');if(kk){try{kk.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}},400);
  }).catch(function(){
    window._suJalan=false;g.textContent='Koneksi terputus — kesempatannya tidak terpakai bila belum selesai. Coba lagi ya.';g.style.display='block';
    k.innerHTML='Susun ulang sekarang';cekSusunUlang();
  });
}
function pasangKartuPpt(){
  var gen=window._pptGen=(window._pptGen||0)+1;   // panggilan terbaru yang menang
  var lama=$('pptKartu');if(lama)lama.remove();
  var boleh=pptBoleh();
  /* Tahap pratinjau (belum klaim, pemilik 1 Nov 2026): guru bisa langsung membeli dari
     pratinjau tanpa pernah sampai halaman hasil penuh — kartu PPT tampil di atas
     tombol klaim "Unduh Modul Saya — GRATIS" (#gerbangWrap). Pemilik Paket tidak:
     tulisan "tidak ikut di unduhan gratis" bukan untuk mereka. */
  var prat=!window._penuhMode;
  /* PEMILIK PAKET DI TAMPILAN pratinjau (guru Paket 30, 26 Nov 2026: "pertemuannya
     tidak muncul, jadi tidak dapat diunduh"). Dulu kartu PPT tidak dipasang
     sama sekali di sini — tanpa keterangan. Ini terjadi bila modul yang tampil
     masih VERSI GRATIS (disusun sebelum paket aktif; buka otomatis sengaja
     tidak berjalan, lihat bukaOtomatisMember) atau buka otomatisnya gagal.
     Kini ada kartu yang menjelaskan sebabnya + satu tombol jalan keluarnya.
     Selama buka otomatis berjalan kartu tidak dipasang: render penuh memanggil
     pasangKartuPpt() lagi dan kartu unduh menggantikannya. */
  if(prat&&boleh){
    if(window._bukaOtoJalan)return;
    var bx=$('gerbangWrap')||$('unduhBox');if(!bx||!bx.parentNode)return;
    var vg=false;try{vg=modulVersiGratis();}catch(e){}
    var d0=document.createElement('div');d0.id='pptKartu';d0.setAttribute('data-belum','1');
    d0.style.cssText='margin:12px 0;padding:12px;border-radius:14px;background:#F3F7FB;border:1.5px solid #BFD3E6;color:#173a5c;font-size:13px;line-height:1.5';
    d0.innerHTML='<b style="display:block;font-size:14.5px;margin-bottom:3px">️ PPT tiap pertemuan belum tersedia di tampilan ini</b>'
      +(vg?'Modul yang tampil masih <b>versi gratis</b> (disusun sebelum paket aktif). Susun versi lengkapnya dulu — pilih jumlah pertemuan di kotak kuning di atas modul. Sesudah itu tombol <b> Pertemuan 1, 2, …</b> muncul di sini.'
         :'Modul ini baru tampil sebagai <b>pratinjau</b>. Buka modul lengkapnya — tombol <b> Pertemuan 1, 2, …</b> lalu muncul di sini.')
      +'<button type="button" id="pptBelumBtn" style="display:block;width:100%;margin-top:9px;border:none;border-radius:11px;padding:10px 8px;background:#173a5c;color:#fff;font-weight:900;font-size:13.5px;cursor:pointer">'
      +(vg?' Pilih jumlah pertemuan':' Buka modul lengkap')+'</button>';
    bx.parentNode.insertBefore(d0,bx);
    $('pptBelumBtn').onclick=function(){
      try{trk('cta',{k:'pptbelum',v:vg?1:0});}catch(e){}
      if(vg){var bl=$('bannerLengkap');try{bannerLengkap();}catch(e){}if(bl&&!bl.hidden){try{bl.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){bl.scrollIntoView();}bl.style.boxShadow='0 0 0 4px #FFD976';setTimeout(function(){bl.style.boxShadow='';},2600);}return;}
      window._bukaOtoUntuk='';try{bukaOtomatisMember();}catch(e){}
      if(!window._bukaOtoJalan){try{gJalankanKlaim();}catch(e){}}
    };
    try{trk('lihat',{t:'pptbelum',v:vg?1:0});}catch(e){}
    return;
  }
  var box=prat?$('gerbangWrap'):$('unduhBox');if(!box||!box.parentNode)return;
  muatJs('/ppt-slide.js',function(){return !!window.PptSlide;}).then(function(){
    if(gen!==window._pptGen)return;
    /* status paket terbaca selama skrip PPT dimuat → pasang ulang dengan
       status terbaru (dulu pembeli mendapat kartu ★ PRO bertombol terkunci) */
    if(pptBoleh()!==boleh){pasangKartuPpt();return;}
    var l2=$('pptKartu');if(l2)l2.remove();
    var x=pptData();if(!x)return;
    var S=PptSlide.susunSlide(x.isi,1,x.opsi),n=x.isi.pertemuan.length;
    var d=document.createElement('div');d.id='pptKartu';
    if(boleh){
      /* pemilik Paket: di BAWAH tombol Word (datang untuk mengunduh), tombol per pertemuan */
      var tombol='';
      for(var i=1;i<=n;i++)tombol+='<button type="button" class="ppt-unduh" onclick="unduhPpt('+i+',this)" style="flex:1 1 '+(n>4?'30%':'45%')+';border:none;border-radius:11px;padding:10px 8px;background:#173a5c;color:#fff;font-weight:900;font-size:13px;font-family:inherit"> Pertemuan '+i+'</button>';
      d.style.cssText='margin:14px 0 4px;padding:12px;border-radius:14px;background:#F3F7FB;border:1.5px solid #BFD3E6;color:#173a5c;font-size:13px;line-height:1.5';
      d.innerHTML='<b style="display:block;font-size:14.5px;margin-bottom:2px">️ Bahan tayang PPT · siap diunduh</b>'
        +'<span style="display:block;margin-bottom:8px">'+n+' berkas · satu per pertemuan · disusun dari isi modul ini</span>'
        /* tombol unduh DI ATAS pratinjau — dulu di bawahnya, sehingga di HP
           tertutup pratinjau besar dan pembeli mengira PPT tak bisa diunduh */
        +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px">'+tombol+'</div>'
        +layarPptHtml('pptLayar',false)
        +'<div id="pptTitik" style="display:flex;gap:4px;justify-content:center;margin:8px 0 2px"></div>'
        +'<small style="display:block;margin-top:6px;color:#4b5563">Berkas .pptx bisa dibuka & disunting di PowerPoint, Google Slides, atau WPS. Kunci jawaban kuis ada di catatan pembicara.</small>';
      box.parentNode.insertBefore(d,box.nextSibling);
      var bk=$('btnPptKe');if(bk){bk.hidden=false;bk.innerHTML='️ Unduh PPT bahan tayang <small>'+n+' pertemuan · .pptx</small>';}
    }else{
      /* tamu gratis: di ATAS tombol Word supaya PPT terlihat berjalan
         sebelum mengunduh. Bertanda ★ PRO + "tidak ikut di unduhan gratis";
         TANPA tautan ke daftar paket — ajakan membeli datang di tawaran sesudah
         unduh. Bilah unduh lengket tetap menjaga tombol Word sekali ketuk. */
      d.innerHTML='<div style="margin:12px 0 0;padding:12px;border-radius:14px;background:#FFF8E6;border:1.5px solid #E0B54A;color:#173a5c;font-size:13px;line-height:1.45">'
        +'<b style="display:block;font-size:15px;margin-bottom:2px"><span style="display:inline-block;background:#0B3D2E;color:#FFD976;font-size:11.5px;padding:2px 8px;border-radius:6px;margin-right:6px;vertical-align:2px">'+bintangPro('#FFD976')+'PRO</span>Selain Word &amp; PDF, modul ini punya PPT siap tayang</b>'
        +'<span style="display:block;margin-bottom:8px">'+S.length+' slide'+(n>1?' per pertemuan':'')+' · disusun otomatis dari isi modul Anda</span>'
        +layarPptHtml('pptLayar',true)
        +'<div id="pptTitik" style="display:flex;gap:4px;justify-content:center;margin:8px 0 0"></div>'
        /* TOMBOL UNDUH TERKUNCI (pemilik, 8 Nov 2026): guru gratis tetap
           melihat tombol unduh PPT per pertemuan; mengetuknya membuka
           tawaran paket — bukan berkas. */
        +'<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">'+(function(){var t='';for(var i=1;i<=n;i++)t+='<button type="button" class="ppt-kunci" onclick="trk(\'cta\',{k:\'pptkunci\',ke:'+i+'});bukaPaketDariHasil(\'ppt\',3)" style="flex:1 1 '+(n>4?'30%':'45%')+';border:1.5px dashed #b98a2c;border-radius:11px;padding:9px 8px;background:#fff;color:#7a5200;font-weight:900;font-size:13px;font-family:inherit"> Unduh Pertemuan '+i+'</button>';return t;})()+'</div>'
        +'<small style="display:block;margin-top:6px;color:#7a5200">PPT .pptx tiap pertemuan termasuk di semua paket berbayar — mulai Paket 10.</small></div>'
        +'<div style="margin:6px 0 12px;padding:8px 10px;text-align:center;font-size:13px;color:#14532d;font-weight:800;background:#ecf7ef;border-radius:10px"> Modul gratis Anda (<u>'+((typeof wordTerkunci==='function'&&wordTerkunci())?'PDF':'Word &amp; PDF')+'</u>) siap diunduh di bawah ini</div>';
      box.parentNode.insertBefore(d,box);
    }
    var layar=$('pptLayar');
    var J=jalankanPpt(S,layar.querySelector('.ppt-isi'),layar,$('pptTitik'),'',boleh?'#173a5c':'#0B3D2E',function(){var m={t:'pptpratinjau',pk:boleh?1:0,n:n};if(prat)m.d='pratinjau';trk('lihat',m);});
    window._pptSkala=J.skala;
    if(!window._pptResize){window._pptResize=1;window.addEventListener('resize',function(){try{window._pptSkala&&window._pptSkala();}catch(e){}});}
  }).catch(function(){});
}
/* Kotak PPT di halaman TAWARAN sengaja tidak ada (pemilik, 1 Nov 2026): ia
   mendorong gambar perbandingan dua berkas jauh ke bawah, padahal PPT sudah
   terlihat di halaman hasil. Tawaran cukup menyebutnya di chip "Sudah termasuk". */
function keKartuPpt(){
  var n=0,iv=setInterval(function(){
    var k=$('pptKartu');
    if(!k){if(++n>40)clearInterval(iv);return;}
    clearInterval(iv);
    try{k.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){k.scrollIntoView();}
    k.style.boxShadow='0 0 0 4px #FFD976';setTimeout(function(){k.style.boxShadow='';},2600);
    try{trk('lihat',{t:'pptdarirak'});}catch(e){}
  },250);
}
function _jpgDariSvg(svg){
  return new Promise(function(ok){
    try{
      var img=new Image(),t=setTimeout(function(){ok('');},12000);
      img.onload=function(){
        clearTimeout(t);
        try{var c=document.createElement('canvas');c.width=1600;c.height=900;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1600,900);x.drawImage(img,0,0,1600,900);ok(c.toDataURL('image/jpeg',.86).replace(/^data:/,''));}catch(e){ok('');}
      };
      img.onerror=function(){clearTimeout(t);ok('');};
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    }catch(e){ok('');}
  });
}
/* logo/lambang/foto sampul → {data,w,h} untuk PptxGenJS (dirender ulang lewat
   kanvas: logo unggahan & foto dari penyimpanan lain ikut, ukuran aslinya
   dipakai agar logo tidak melar). Gagal dimuat → gambar itu dilewati. */
function _gambarPpt(src,g){
  return new Promise(function(ok){
    try{
      var img=new Image(),t=setTimeout(function(){ok(null);},12000);
      if(!/^data:/.test(src))img.crossOrigin='anonymous';
      img.onload=function(){
        clearTimeout(t);
        try{var w=img.naturalWidth||400,h=img.naturalHeight||400,k=Math.min(1,1400/Math.max(w,h)),c=document.createElement('canvas');
          c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          var foto=g&&g.fit==='cover';ok({data:c.toDataURL(foto?'image/jpeg':'image/png',foto?.85:undefined).replace(/^data:/,''),w:w,h:h});}catch(e){ok(null);}
      };
      img.onerror=function(){clearTimeout(t);ok(null);};
      img.src=src;
    }catch(e){ok(null);}
  });
}
function namaBerkasPpt(p,ke){
  var b=function(s){return String(s||'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);};
  return ['PPT-P'+(ke<10?'0':'')+ke,b(p.mapel),p.kelas?'Kelas'+b(p.kelas):'',b(p.materi)].filter(Boolean).join('_')+'.pptx';
}
function unduhPpt(ke,btn){
  if(!pptBoleh())return false;
  try{trk('cta',{k:'pptunduh',ke:ke});}catch(e){}
  var asli=btn?btn.innerHTML:'';if(btn){btn.disabled=true;btn.innerHTML=' Menyusun…';}
  var selesai=function(pesan){if(btn){btn.innerHTML=pesan||asli;setTimeout(function(){btn.disabled=false;btn.innerHTML=asli;},pesan?2400:0);}};
  var x=null;
  muatJs('/ppt-slide.js',function(){return !!window.PptSlide;}).then(function(){
    x=pptData();if(!x)throw new Error('modul belum siap');
    return muatJs('/pptxgen.bundle.js',function(){return !!window.PptxGenJS;});
  }).then(function(){
    var S=PptSlide.susunSlide(x.isi,ke,x.opsi);
    return PptSlide.buatPptx(window.PptxGenJS,S,_jpgDariSvg,{guru:x.opsi.guru,sekolah:x.opsi.sekolah,judul:x.isi.materi+' · Pertemuan '+ke,gambar:_gambarPpt});
  }).then(function(pptx){
    var fn=namaBerkasPpt(x.p,ke);
    /* BROWSER DI DALAM APLIKASI (FB/IG/dll.): unduhan blob mati diam-diam —
       tombol dulu bilang "Tersimpan" padahal berkasnya tak pernah sampai
       (pemilik, 7 Nov 2026: "PPT sulit diunduh pembeli"). Sama seperti Word:
       Android → berkas diminta dari SERVER (lampiran HTTP sungguhan);
       iOS → pindah ke Safari/Chrome lewat jembatan, PPT terbuka di sana. */
    if(diWebview()){
      if(/iPhone|iPad|iPod/i.test(navigator.userAgent||'')){trk('cta',{k:'wvios',j:'ppt'});if(!bukaDiChrome('ppt'))panelUnduhWv(fn);return 'jembatan';}
      return pptx.write({outputType:'base64'}).then(function(b64){kirimPptxServer(b64,fn,x.p.materi||'');panelUnduhWv(fn);trk('cta',{k:'wvpost',j:'ppt'});return 'server';});
    }
    return pptx.writeFile({fileName:fn});
  })
    .then(function(jalur){selesai(jalur==='jembatan'?asli:' Tersimpan');try{trk('berkasok',{j:'ppt',ke:ke});}catch(e){}})
    .catch(function(e){try{trk('galat',{p:'ppt: '+String(e&&e.message||e).slice(0,80)});}catch(e2){}selesai('️ Gagal — coba lagi');});
  return false;
}
/* .pptx lewat form POST ke server (peramban di dalam aplikasi) — sepola
   kirimDocxServer; server hanya melayani pemilik paket (op pptxfile). */
function kirimPptxServer(b64,fn,materi){
  var ifr=document.getElementById('dlFrame');
  if(!ifr){ifr=document.createElement('iframe');ifr.name='dlFrame';ifr.id='dlFrame';ifr.style.display='none';document.body.appendChild(ifr);}
  var f=document.createElement('form');f.method='POST';f.action='/api/coba';f.target='dlFrame';f.style.display='none';
  var isiF=function(n,v){var t=document.createElement('textarea');t.name=n;t.value=v;f.appendChild(t);};
  isiF('op','pptxfile');isiF('fn',String(fn||'').replace(/\.pptx$/i,''));isiF('b64',b64);isiF('m',materi);
  isiF('em',(window.GAKUN||{}).email||'');isiF('gtok',(window.GAKUN||{}).tok||'');isiF('vid',VID);isiF('sid',SID);
  document.body.appendChild(f);f.submit();setTimeout(function(){try{f.remove();}catch(e){}},4000);
}
function salinResep(i,btn){
  var r=window._resepAktif||[],x=r[i];if(!x)return false;
  var ok=false;
  try{var t=document.createElement('textarea');t.value=x.teks;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();ok=document.execCommand('copy');t.remove();}catch(e){}
  if(!ok&&navigator.clipboard){try{navigator.clipboard.writeText(x.teks);ok=true;}catch(e2){}}
  if(btn){var asli=btn.innerHTML;btn.innerHTML=ok?' Prompt tersalin':'Tekan lama teks prompt untuk menyalin';setTimeout(function(){btn.innerHTML=asli;},2200);}
  if(ok)resepSesudahSalin();
  try{trk('cta',{k:'resepsalin',t:x.kunci});}catch(e){}
  return false;
}
/* sesudah prompt tersalin: kabar singkat + tombol ChatGPT/Gemini menyala 3 detik,
   menuntun guru ke langkah 2 (tanpa @keyframes — cukup pergantian gaya) */
function resepSesudahSalin(){
  var sh=$('resepSheet');if(!sh)return;
  var tl=document.createElement('div');
  tl.textContent=' Prompt tersalin — sekarang buka ChatGPT, Gemini, atau Meta AI, tempel, kirim';
  tl.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9900;background:#0B3D2E;color:#fff;font-weight:800;font-size:13px;border-radius:99px;padding:10px 16px;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:92vw;text-align:center';
  document.body.appendChild(tl);setTimeout(function(){tl.remove();},3200);
  var ai=sh.querySelectorAll('.rs-ai'),n=0;
  var kedip=setInterval(function(){
    for(var i=0;i<ai.length;i++){ai[i].style.boxShadow=(n%2===0)?'0 0 0 4px rgba(240,166,47,.55)':'none';ai[i].style.borderColor=(n%2===0)?'#F0A62F':'#d6c27d';}
    if(++n>=6){clearInterval(kedip);for(var j=0;j<ai.length;j++){ai[j].style.boxShadow='none';ai[j].style.borderColor='#d6c27d';}}
  },500);
}
/* PROMPT LKPD PER PERTEMUAN (pemilik, 4 Nov 2026): lembar yang sama memilih
   LKPD utama atau Pertemuan 1–n (ResepPoster.susun perPertemuan). */
function pilihResep(i){
  var r=window._resepAktif||[],x=r[i];if(!x)return false;
  window._resepPilih=i;
  var t=$('resepTeks');if(t){t.textContent=x.teks;t.scrollTop=0;}
  var tj=$('resepTuj');if(tj){tj.style.display=x.tujuan?'block':'none';tj.innerHTML=x.tujuan?' <b>Pertemuan '+x.pertemuan+':</b> '+esc(x.tujuan):'';}
  var b=document.querySelectorAll('#resepPilih button');for(var k=0;k<b.length;k++){var on=k===i;b[k].style.background=on?'#0B3D2E':'#fff';b[k].style.color=on?'#FFD976':'#3f2e05';b[k].style.borderColor=on?'#0B3D2E':'#e3d29a';}
  try{trk('cta',{k:'resepper',t:x.kunci});}catch(e){}
  return false;
}
function bukaResepPoster(dari,awal){
  if(!resepBoleh())return false;
  var r=dataResep();
  if(!r||!r.length){try{alert('Prompt LKPD belum tersedia untuk modul ini — buka modulnya dulu di halaman hasil.');}catch(e){}return false;}
  window._resepAktif=r;
  var ia=Math.max(0,Math.min(r.length-1,parseInt(awal,10)||0));window._resepPilih=ia;
  var x=r[ia],R=window._lastR||{},p=R.p||(GKLAIM&&GKLAIM.p)||{};
  var materi=String(p.materi||'').replace(/\s·\s(Model|Dimensi)\s.*$/,'');
  var asal=[p.mapel,(p.jenjang||'')+(p.kelas?' Kelas '+p.kelas:'')].filter(function(s){return String(s||'').trim();}).join(' · ');
  var cat=String(x.catatan||'');
  var lama=$('resepSheet');if(lama)lama.remove();
  var d=document.createElement('div');d.id='resepSheet';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.style.cssText='position:fixed;inset:0;z-index:9850;background:rgba(2,30,24,.62);display:flex;align-items:flex-end;justify-content:center';
  var tomb='<button type="button" onclick="return salinResep(window._resepPilih||0,this)" style="display:block;width:100%;border:none;border-radius:13px;padding:13px;background:linear-gradient(180deg,#FFD166,#F0A62F);color:#3A2600;font-weight:900;font-size:15px;font-family:inherit;margin:8px 0"> Salin Prompt</button>';
  var ai=function(url,k,nm,ket){return '<a class="rs-ai" href="'+url+'" target="_blank" rel="noopener" onclick="trk(\'cta\',{k:\''+k+'\'})" style="flex:1;text-align:center;border:1.5px solid #d6c27d;border-radius:11px;padding:9px 6px;font-weight:900;font-size:13px;color:#3f2e05;text-decoration:none;background:#fff;transition:box-shadow .25s,border-color .25s">'+nm+'<small style="display:block;font-weight:600;font-size:10.5px;color:#7a6a3a">'+ket+'</small></a>';};
  var langkah=function(n,isi){return '<div style="display:flex;gap:9px;margin:0 0 7px"><span style="flex:none;width:23px;height:23px;border-radius:50%;background:#176B45;color:#fff;font-weight:900;font-size:12.5px;display:flex;align-items:center;justify-content:center">'+n+'</span><div style="font-size:12.8px;line-height:1.45">'+isi+'</div></div>';};
  var cek=['Ejaan judul &amp; nama sekolah','Langkah kegiatan lengkap &amp; urut','Kolom tabel kosong untuk diisi siswa']
    .concat(/Hitung ulang/.test(cat)?['Angka &amp; jumlah benda di gambar tepat']:[])
    .concat(/sengaja dikosongkan/.test(cat)?['Kotak ayat/hadis kosong — tempel dari Word atau tulis tangan']
      :/cocokkan setiap huruf dan harakat ayat/.test(cat)?['Huruf &amp; harakat ayat sama persis dengan lampiran Al-Qur\u2019an di Word']
      :/periksa harakat/.test(cat)?['Harakat setiap kata Arab (tanwin, sukun, tasydid)']:[])
    .concat(/Aksara Jepang/.test(cat)?['Aksara Jepang/Mandarin/Korea benar satu per satu']:[]);
  var mini='<div aria-hidden="true" style="width:84px;height:118px;border-radius:8px;flex:none;background:linear-gradient(#fdf3c7,#e7f6ff);border:1px solid #e3d29a;padding:6px;overflow:hidden">'
    +['#ffe08a;height:9px','#cdeccf;height:6px','#cfe6ff;height:24px','#ffd7e2;height:16px','#e8def8;height:12px','#cdeccf;height:8px'].map(function(c){return '<i style="display:block;border-radius:3px;margin:0 0 5px;background:'+c+'"></i>';}).join('')+'</div>';
  d.innerHTML='<div style="background:#FFF8E1;width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px 15px 20px;font-family:inherit;color:#3f2e05">'
    +'<div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:17px"> Prompt LKPD Berwarna</b><button type="button" onclick="document.getElementById(\'resepSheet\').remove()" style="border:none;background:none;font-size:22px;color:#6b5a2a" aria-label="Tutup">×</button></div>'
    +'<span style="display:inline-block;background:#0B3D2E;color:#FFD976;font-weight:800;font-size:11px;border-radius:99px;padding:3px 9px"> BONUS PAKET</span>'
    +'<p style="font-size:12.5px;margin:6px 0 10px;color:#5b4a14">Dibuat dari LKPD modul Anda: <b>'+esc(materi||'modul ini')+'</b>'+(asal?' · '+esc(asal):'')+'</p>'
    +'<div style="display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #ecd9a0;border-radius:14px;padding:10px">'+mini
    +'<p style="margin:0;font-size:12.5px;line-height:1.45"><b>Jadikan LKPD ini 1 halaman A4 berwarna</b> — siap dicetak untuk siswa atau dipajang di kelas. Cukup salin satu prompt, tempel di ChatGPT, Gemini, atau Meta AI, gambar jadi ±1 menit.</p></div>'
    +'<b style="display:block;margin:13px 0 7px;font-size:13.5px">Caranya 3 langkah</b>'
    +langkah(1,'<b>Salin prompt</b> — tekan tombol kuning di bawah.')
    +langkah(2,'<b>Tempel di ChatGPT / Gemini / Meta AI</b> lalu kirim. Akun gratis cukup (ada batas beberapa gambar per hari).')
    +langkah(3,'<b>Simpan gambarnya</b> (tekan lama → Unduh), cetak di kertas A4.')
    +(r.length>1?'<div style="font-size:12px;font-weight:800;margin:11px 0 5px">Pilih LKPD</div><div id="resepPilih" style="display:flex;flex-wrap:wrap;gap:6px">'
      +r.map(function(y,i){var on=i===ia;return '<button type="button" onclick="return pilihResep('+i+')" style="border:1.5px solid '+(on?'#0B3D2E':'#e3d29a')+';background:'+(on?'#0B3D2E':'#fff')+';color:'+(on?'#FFD976':'#3f2e05')+';border-radius:99px;padding:6px 12px;font-weight:800;font-size:12.5px;font-family:inherit;cursor:pointer">'+(i===0?'LKPD utama':'Pert. '+y.pertemuan)+'</button>';}).join('')+'</div>'
      +'<div id="resepTuj" style="display:'+(x.tujuan?'block':'none')+';background:#fff;border-radius:10px;padding:7px 10px;margin-top:7px;font-size:12px;color:#3f2e05">'+(x.tujuan?' <b>Pertemuan '+x.pertemuan+':</b> '+esc(x.tujuan):'')+'</div>':'')
    +'<div style="font-size:12px;font-weight:800;margin:9px 0 4px"> Isi prompt <span style="font-weight:600;color:#7a6a3a">— geser ke bawah untuk membaca</span></div>'
    +'<div id="resepTeks" style="background:#fff;border:1.5px solid #e3d29a;border-radius:11px;padding:8px 10px;height:118px;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:Consolas,monospace;font-size:11px;line-height:1.5;color:#2b2b2b;white-space:pre-wrap;user-select:text">'+esc(x.teks)+'</div>'
    +tomb
    +'<div style="display:flex;gap:6px">'+ai('https://chatgpt.com/','resepchatgpt','ChatGPT','paling rapi tulisannya')+ai('https://gemini.google.com/app','resepgemini','Gemini','pakai akun Google')+ai('https://www.meta.ai/','resepmeta','Meta AI','ada juga di WhatsApp')+'</div>'
    +'<p style="margin:6px 0 0;font-size:11.5px;color:#7a6a3a;line-height:1.45"> Di WhatsApp: buka chat <b>Meta AI</b> (ikon lingkaran biru di daftar chat), tempel prompt, lalu kirim.</p>'
    +'<div style="background:#EAF7EE;border:1px solid #9dceb0;border-radius:12px;padding:9px 11px;margin-top:12px;font-size:12.5px;line-height:1.6;color:#14533a"><b style="display:block;margin-bottom:2px"> Sebelum dicetak, cek dulu:</b>'+cek.map(function(c){return '☐ '+c;}).join('<br>')+'</div>'
    +'<div style="background:#fff;border:1px dashed #d6c27d;border-radius:12px;padding:9px 11px;margin-top:10px;font-size:12.3px;line-height:1.55"><b> Hasilnya kurang pas?</b> Ketik di chat yang sama, jangan buat chat baru:'
    +['perbaiki tulisan "…" jadi "…"','buat warnanya lebih cerah','perbesar tabelnya, kecilkan hiasannya'].map(function(c){return '<br>· <code style="background:#FFF3C4;border-radius:5px;padding:1px 5px;font-size:11.5px">'+esc(c)+'</code>';}).join('')+'</div>'
    +'<div style="margin-top:11px;font-size:12px;line-height:1.5;color:#5b4a14"><b>Pertanyaan umum</b>'
    +'<p style="margin:5px 0"><b>Kenapa ada dua versi LKPD?</b> LKPD di Word sengaja hitam-putih agar murah difotokopi. Prompt ini untuk versi berwarna — poster kelas atau cetak warna.</p>'
    +'<p style="margin:5px 0"><b>Isinya beda dengan LKPD saya?</b> Tidak — tujuan, langkah, dan tabel diambil dari LKPD modul ini. AI hanya mendesain ulang tampilannya.</p>'
    +'<p style="margin:5px 0"><b>Bisa untuk modul lain?</b> Bisa. Buka modul mana pun di Member Area → tombol <b> Prompt LKPD</b> di raknya.</p></div>'
    +tomb.replace('margin:8px 0','margin:12px 0 0')
    +'</div>';
  d.addEventListener('click',function(e){if(e.target===d)d.remove();});
  document.body.appendChild(d);
  try{trk('cta',{k:'resepbuka',d:dari||''});}catch(e){}
  return false;
}
/* PERANGKAT YANG SUDAH JADI HAKNYA, BUKAN YANG PERLU DIBELI LAGI.

   Sesudah modulnya turun, pekerjaan guru belum selesai: yang disetor ke
   pengawas adalah modul BESERTA Prota dan Prosem-nya. Keduanya sudah termasuk
   paket — kartu perbandingan di halaman ini pun mencantumkannya sebagai
   pembeda berbayar — tetapi satu-satunya jalan ke sana selama ini adalah
   tautan "alat gratis lain" di footer, yang justru berbunyi seperti alat
   sampingan, bukan langkah berikutnya.

   Kini satu baris ringkas tepat di bawah baris kuota, di atas kartu komisi:
   "apa yang sudah saya punya" tetap dijawab lebih dulu, tanpa memakan layar. */
function kartuPerangkatPasca(){
  var p=(GKLAIM&&GKLAIM.p)||{};
  var mp=(p.mapel||'').trim(), kl=(p.kelas||'').trim(), jg=(p.jenjang||'').trim();
  /* Konteks modul yang baru saja diunduh dibawa lewat query, dan /prota
     memakainya SESUDAH memulihkan isian tersimpan — jadi nama, madrasah,
     kepala, NIP, dan logo yang sudah pernah guru isi tidak tertimpa. */
  /* Mapel di /modul boleh diketik bebas (mulok, kejuruan), sedangkan /prota
     hanya mengenal mapel baku karena daftar materinya berasal dari sana. Mapel
     yang tidak dikenal TIDAK ikut dikirim: kalau dikirim, /prota mengabaikannya
     dan jatuh ke mapel pertama di daftar, sementara kartu ini terlanjur
     berjanji "sudah terisi dari modul ini". Lebih baik janjinya dikecilkan
     daripada dilanggar diam-diam. */
  var daftar=[]; try{ daftar=(jg&&window.mapelJenjang)?(window.mapelJenjang(jg)||[]):[]; }catch(e){ daftar=[]; }
  var mpOk=!!mp&&daftar.some(function(x){return low(x)===low(mp);});
  var q=[];
  if(jg)q.push('j='+encodeURIComponent(jg));
  if(mpOk)q.push('mp='+encodeURIComponent(mp));
  if(kl)q.push('k='+encodeURIComponent(kl));
  /* Tahun pelajaran modul ikut dibawa: Prota & Prosem yang disetor bersama
     modul tahun lalu harus bertahun sama dengan modulnya. */
  var ta=window._lastTa||taPilih();
  if(ta&&ta!==tahunAjar())q.push('ta='+encodeURIComponent(ta));
  /* Modul bab buku acuan → Prota & Prosem ikut urutan bab buku yang sama. */
  try{var bbP=(mpOk&&window.babBuku)?window.babBuku(jg,mp,kl,p.materi):null;if(bbP)q.push('bk='+encodeURIComponent(bbP.id));}catch(e){}
  var url='/prota'+(q.length?'?'+q.join('&'):'');
  return '<a class="pasca-lipat pasca-lipat--prota" href="'+url+'" onclick="trk(\'cta\',{k:\'pascaprota\'})">'
    +'<span>Kaldik, Prota &amp; Prosem \u00b7 sudah termasuk paketmu</span><b>Buka \u2192</b></a>';
}
function tambahPaketPasca(k){
  trk('cta',{k:'pascatambah',p:k});
  tutupAffiliateOffer(true);
  try{ bayarPaket(k); }catch(e){}
  return false;
}
/* ---- MESIN VIRAL: komisi 20% + sebar modul yang baru dibuat ----
   Satu kartu di layar pasca-unduh pembeli, dan satu lembar (bukaSebarViral)
   yang terbuka saat guru menekan "Sebar": pilihan kata-kata + pilihan sosmed.

   TAUTAN AFFILIATE. Yang disebar adalah halaman publik modul yang baru dibuat
   — /modul/{slug}?ref=KODE&s={platform} — bukan /modul telanjang. KODE adalah
   kode ajakan milik guru (refinfo), jadi teman yang mendarat tercatat sebagai
   ajakannya: halaman modul menyimpan ref ke cobaRef (lib/seo-render.js), unduhan
   mengirimnya (op:'unduh'), dan checkout membawanya (aff=). Komisi 20% ditulis
   webhook ke pemilik kode itu. Tanpa slug (materi bebas), jatuh ke /modul?ref=. */
function kodeAffiliate(){
  var inf=window._refInfo||{}, k=String(inf.kode||'').toUpperCase();
  if(!k){var m=String(inf.link||'').match(/[?&]ref=([A-Za-z0-9]{1,10}-[0-9A-Fa-f]{4})/);k=m?m[1].toUpperCase():'';}
  return /^[A-Z0-9]{1,10}-[0-9A-F]{4}$/.test(k)?k:'';
}
/* Link yang disebar: halaman modul + ?ref=KODE, tanpa embel-embel lain supaya
   rapi di caption. Halaman itu (lib/seo-render.js) memasang kartu pratinjau sampul
   Ceria untuk tautan ber-ref, jadi WhatsApp/FB/Telegram menampilkan sampulnya. */
function linkAffiliate(){
  var k=kodeAffiliate();if(!k)return '';
  var dasar=window._urlModul||'https://www.yulianto.com/modul';
  return dasar+'?ref='+encodeURIComponent(k);
}
function konteksViral(){
  var p=(GKLAIM&&GKLAIM.p)||{};
  var materi=String(p.materi||'').trim(), mapel=String(p.mapel||'').trim(), kelas=String(p.kelas||'').trim();
  var ket='Modul Ajar '+(materi?materi+' ':'')+(mapel?mapel+' ':'')+(kelas?'Kelas '+kelas:'');
  return {materi:materi,mapel:mapel,kelas:kelas,ket:ket.replace(/\s+/g,' ').trim(),
    guru:mapel?('Guru '+mapel+(kelas?' kelas '+kelas:'')):'Bapak/Ibu guru'};
}
/* Enam gaya pesan. Susunannya sama: kait di baris pertama, isi singkat, lalu
   ajakan dengan LINK DI BARIS SENDIRI (aplikasi chat membuat kartu pratinjau
   dari link itu). Klaimnya hanya yang benar untuk versi gratis: tujuan, ATP,
   LKPD, asesmen — kunci jawaban TIDAK disebut karena tidak ikut versi gratis. */
var KATA_VIRAL=[
  {id:'penasaran',e:'',n:'Penasaran',tag:'Semua platform',f:function(c,l){
    return c.guru+', jangan di-scroll dulu \n\n'
      +c.ket+' sudah jadi, lengkap tujuan, ATP, LKPD, dan asesmen.\n'
      +'Bisa diambil GRATIS, tinggal isi nama & sekolah Bapak/Ibu (Word & PDF).\n\n'
      +' Ambil di sini:\n'+l;}},
  {id:'hemat',e:'️',n:'Hemat waktu',tag:'FB · Status WA',f:function(c,l){
    return 'Nyusun modul ajar semalaman? Sekarang cukup 1 menit ️\n\n'
      +' '+c.ket+'\n'
      +' Tujuan, ATP, langkah Pembelajaran Mendalam\n'
      +' LKPD & asesmen siap pakai\n'
      +' Atas nama sendiri, Word & PDF\n\n'
      +'Gratis dicoba \n'+l;}},
  {id:'cerita',e:'',n:'Cerita',tag:'Grup guru FB',f:function(c,l){
    return 'Dulu nyusun 1 modul ajar bisa makan waktu semalaman \n'
      +'Tadi saya coba yulianto.com, '+c.ket+' langsung jadi dalam hitungan menit, tinggal cek lalu cetak \n\n'
      +'Isinya lengkap: tujuan, ATP, langkah pembelajaran, LKPD, dan asesmen.\n\n'
      +'Yang mau versi gratisnya, silakan \n'+l+'\n\n#modulajar #kurikulummerdeka';}},
  {id:'sopan',e:'',n:'Sopan',tag:'WA grup · MGMP',f:function(c,l){
    return "Assalamu'alaikum, Bapak/Ibu \n\n"
      +'Izin berbagi *'+c.ket+'* (Pembelajaran Mendalam), lengkap ATP, LKPD, dan asesmen.\n'
      +'Silakan diambil GRATIS, tinggal isi nama & sekolah masing-masing:\n\n'
      +' '+l+'\n\nSemoga bermanfaat ';}},
  {id:'fyp',e:'',n:'Hook FYP',tag:'TikTok · Reels',f:function(c,l){
    return 'POV: supervisi minggu depan, modul ajarmu sudah beres duluan \n\n'
      +c.ket+'\nGratis, atas namamu sendiri, Word & PDF.\n\n'
      +' Link di bio, atau di sini:\n'+l
      +'\n\n#modulajar #kurikulummerdeka #pembelajaranmendalam #guruindonesia #fyp';}},
  {id:'peluang',e:'',n:'Peluang',tag:'Grup santai',f:function(c,l){
    return 'Bapak/Ibu, sekarang saya bikin modul ajar pakai yulianto.com \n'
      +c.ket+' ini jadi cuma 1 menit, dan bisa dicoba gratis.\n\n'
      +' Bonusnya: yang beli paket juga dapat link sendiri dengan komisi 20%. Lumayan buat tambahan.\n\n'
      +' '+l;}}
];
var PLAT_VIRAL=[
  ['wa','\u2706','WhatsApp','teks + link terisi','ic wa'],['wast','\u25d4','Status WA','salin + tempel','ic wa st'],
  ['fb','f','Facebook','salin + tempel','ic fb'],['tg','\u2708','Telegram','teks + link terisi','ic tg'],
  ['tt','\u266a','TikTok','salin + tempel','ic tt'],['ig','\u25ce','Instagram','salin + stiker link','ic ig'],
  ['x','X','X / Twitter','teks + link terisi','ic th'],['lain','\u22ef','Lainnya','menu bagikan HP','ic ln']
];
/* Logo asli tiap platform (jalur SVG dari simple-icons, CC0; ikon "Lainnya" dari
   Material Icons). Status WA tidak punya logo merek: dipakai lingkaran putus-putus
   seperti tab Status di aplikasi WhatsApp. */
var IKON_VIRAL={"wa":"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z","fb":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","tg":"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z","tt":"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z","ig":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077","x":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z","lain":"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"};
function ikonViral(k){
  if(k==='wast')return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="5.2 2.3" stroke-linecap="round" transform="rotate(-80 12 12)"/><circle cx="12" cy="12" r="5.2" fill="currentColor"/></svg>';
  var d=IKON_VIRAL[k];return d?'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>':'';
}
var PETUNJUK_VIRAL={
  wa:'<b>WhatsApp terbuka</b> dengan pesan & link sudah terisi. Tinggal pilih grup, kirim.',
  tg:'<b>Telegram terbuka</b> dengan link & pesan sudah terisi. Tinggal pilih chat.',
  x:'<b>X terbuka</b> dengan teks & link sudah terisi.',
  fb:'<b>Caption sudah tersalin.</b> Di Facebook: tulis postingan \u2192 <b>tekan lama \u2192 Tempel</b>.',
  wast:'<b>Caption sudah tersalin.</b> Buka Status WA \u2192 <b>tekan lama \u2192 Tempel</b>.',
  tt:'<b>Caption sudah tersalin.</b> Di TikTok: tempel di deskripsi, lalu pasang link di bio.',
  ig:'<b>Link sudah tersalin.</b> Di Story: tambah <b>stiker Link \u2192 Tempel</b>.',
  lain:'<b>Menu bagikan HP</b> terbuka dengan pesan & link.'
};
var PETUNJUK_GAMBAR={
  wast:'<b>Gambar sampul + caption siap.</b> Pilih <b>Status WhatsApp</b>, lalu caption yang sudah tersalin: <b>tekan lama \u2192 Tempel</b>.',
  fb:'<b>Gambar sampul terlampir.</b> Pilih <b>Facebook</b>; caption sudah tersalin: <b>tekan lama \u2192 Tempel</b>.',
  tt:'<b>Gambar sampul terlampir.</b> Pilih <b>TikTok</b>; tempel caption di deskripsi, lalu pasang link di bio.',
  ig:'<b>Gambar sampul terlampir.</b> Pilih <b>Instagram \u2192 Story</b>; link sudah tersalin: stiker <b>Link \u2192 Tempel</b>.',
  lain:'<b>Menu bagikan HP terbuka</b> dengan gambar sampul + pesan.'
};
var VIRAL={pil:0,berkas:null};
/* Gambar yang ikut terkirim: sampul tema Ceria modul ini, dibuat server
   (/sampul-modul/{slug}-ceria.png). Kotak penyusunnya bertuliskan "namamu /
   sekolahmu", bukan nama guru pengirim — penerima membayangkan namanya sendiri. */
function urlGambarViral(){
  var m=String(window._urlModul||'').match(/\/modul\/([^/?#]+)$/);
  return m?'/sampul-modul/'+m[1]+'-ceria.png':'';
}
function unduhGambarViral(){
  var u=urlGambarViral();if(!u)return false;
  var a=document.createElement('a');a.href=u;a.download='modul-ajar-ceria.png';document.body.appendChild(a);a.click();a.remove();return true;
}
function teksViral(){
  var el=$('vrTeks'),v=el?el.value:'',l=linkAffiliate();
  if(!l||v.indexOf(l)>=0)return v;
  return v.replace(/\s+$/,'')+'\n\n'+l;
}
function isiTeksViral(){
  var el=$('vrTeks');if(!el)return;
  el.value=KATA_VIRAL[VIRAL.pil].f(konteksViral(),linkAffiliate());
  var tg=$('vrTag');if(tg)tg.textContent=KATA_VIRAL[VIRAL.pil].tag;
  document.querySelectorAll('#vrKata button').forEach(function(b,i){var on=i===VIRAL.pil;b.className=on?'on':'';b.setAttribute('aria-selected',on);});
}
function pilihKataViral(i){VIRAL.pil=i;isiTeksViral();trk('cta',{k:'viralpilih',g:KATA_VIRAL[i].id});}
function salinViral(t){
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);return true;}}catch(e){}
  try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();return !!ok;}catch(e2){return false;}
}
var _tmViral;
function toastViral(h){var t=$('vrToast');if(!t)return;t.innerHTML='\u2713 '+h;t.className='vr-toast on';clearTimeout(_tmViral);_tmViral=setTimeout(function(){t.className='vr-toast';},4200);}
function kirimViral(plat){
  if(!linkAffiliate()){toastViral('Link affiliate-mu belum siap \u2014 coba lagi sebentar ya.');return;}
  var teks=teksViral(),link=linkAffiliate(),enc=encodeURIComponent;
  trk('cta',{k:'viralkirim',p:plat,g:KATA_VIRAL[VIRAL.pil].id,em:(GAKUN&&GAKUN.email)||''});
  if(plat==='wa'){window.open('https://wa.me/?text='+enc(teks),'_blank');}
  else if(plat==='tg'){
    /* Telegram menaruh link di atas pesan, jadi link dibuang dari teks beserta
       baris yang tinggal panah/emoji saja. */
    var tanpa=teks.split(link).join('').split('\n').filter(function(b){return !/^\s*(\ud83d\udc49|\ud83d\udc47|\ud83d\udd17)?\s*$/.test(b)||!b.trim();})
      .join('\n').replace(/\n{3,}/g,'\n\n').trim();
    window.open('https://t.me/share/url?url='+enc(link)+'&text='+enc(tanpa),'_blank');
  }
  else if(plat==='x'){window.open('https://x.com/intent/post?text='+enc(teks),'_blank');}
  else{
    /* Facebook, Status WA, TikTok, IG, dan menu bagikan: tidak ada teks terisi dari web,
       jadi caption disalin dan GAMBAR sampul dikirim lewat menu bagikan HP. Berkasnya
       sudah diambil sejak lembar dibuka, karena menu bagikan menuntut ketukan baru. */
    salinViral(plat==='ig'?link:teks);
    var f=VIRAL.berkas,bisa=false;
    try{bisa=!!(f&&navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}));}catch(e){}
    if(bisa){
      navigator.share({files:[f],text:teks}).catch(function(){});
      toastViral(PETUNJUK_GAMBAR[plat]);return;
    }
    if(plat==='fb'){window.open('https://www.facebook.com/sharer/sharer.php?u='+enc(link),'_blank');}
    else if(plat==='lain'&&navigator.share){navigator.share({text:teks}).catch(function(){});toastViral(PETUNJUK_VIRAL.lain);return;}
    else if(unduhGambarViral()){toastViral('<b>Gambar sampul tersimpan</b> di Unduhan/Galeri dan caption sudah tersalin. Buka '+(plat==='wast'?'Status WhatsApp':plat==='tt'?'TikTok':plat==='ig'?'Instagram':'aplikasinya')+', pasang gambarnya, lalu <b>Tempel</b> caption.');return;}
  }
  toastViral(PETUNJUK_VIRAL[plat]||'Siap dikirim.');
}
function salinLinkViral(){
  var l=linkAffiliate();if(!l)return;salinViral(l);toastViral('Link affiliate-mu tersalin.');
  trk('cta',{k:'viralsalinlink'});
}
function tutupSebarViral(){var e=$('vrSheet');if(e)e.remove();var o=$('vrLatar');if(o)o.remove();}
function bukaSebarViral(plat){
  if($('vrSheet'))return;
  if(!linkAffiliate()){return;}
  trk('cta',{k:'viralbuka',p:plat||'',em:(GAKUN&&GAKUN.email)||''});
  var tile=KATA_VIRAL.map(function(k,i){return '<button type="button" role="option" onclick="pilihKataViral('+i+')"><span>'+k.e+'</span><b>'+esc(k.n)+'</b></button>';}).join('');
  var pl=PLAT_VIRAL.map(function(x){return '<button type="button" class="vr-pt'+(x[0]===plat?' sorot':'')+'" onclick="kirimViral(\''+x[0]+'\')"><span class="'+x[4]+'" aria-hidden="true">'+(ikonViral(x[0])||x[1])+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></button>';}).join('');
  var lat=document.createElement('div');lat.id='vrLatar';lat.className='vr-latar';lat.onclick=tutupSebarViral;
  var sh=document.createElement('div');sh.id='vrSheet';sh.className='vr-sheet';
  sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-label','Sebar link modulmu');
  sh.innerHTML='<div class="vr-grip"></div>'
    +'<div class="vr-top"><div><b>Sebar link modulmu</b><small>'+esc(konteksViral().ket)+'</small></div><button type="button" onclick="tutupSebarViral()" aria-label="Tutup">\u00d7</button></div>'
    +(urlGambarViral()?'<div class="vr-gbr"><img src="'+urlGambarViral()+'" alt="Sampul modul tema Ceria" width="44" height="62" onerror="this.parentNode.style.display=\'none\'"><div><b>Gambar sampul ikut terkirim</b><small>Sampul Ceria modul ini. Kotak penyusunnya tertulis \u201cnamamu\u201d, jadi penerima membayangkan namanya sendiri.</small><small class="vr-gbr-aman">\ud83d\udd12 Tenang, teman hanya melihat versi gratis, bukan modul lengkapmu.</small></div></div>':'')
    +'<div class="vr-sec">\u2460 PILIH KATA-KATANYA</div><div class="vr-kata" id="vrKata" role="listbox">'+tile+'</div>'
    +'<div class="vr-isi"><span>\u270d\ufe0f Yang akan terkirim <em>(bisa diedit)</em></span><i id="vrTag"></i></div>'
    +'<textarea id="vrTeks" rows="6" aria-label="Isi pesan"></textarea>'
    +'<div class="vr-sec">\u2461 KIRIM KE <em>ketuk, langsung terisi</em></div><div class="vr-plat">'+pl+'</div>'
    +'<div class="vr-link"><span>\ud83d\udd17 Link affiliate-mu <b>tercatat atas namamu</b></span><button type="button" onclick="salinLinkViral()">Salin link</button></div>'
    +'<div class="vr-toast" id="vrToast" role="status"></div>';
  var ov=$('affiliateOfferOverlay')||document.body;
  ov.appendChild(lat);ov.appendChild(sh);
  isiTeksViral();
  /* Gambar sampul diambil SEKARANG, bukan saat tombol sosmed ditekan: menu bagikan
     HP hanya terbuka bila dipanggil langsung dari ketukan, tanpa menunggu unduhan. */
  var gu=urlGambarViral();VIRAL.berkas=null;
  if(gu&&window.fetch&&window.File){
    fetch(gu).then(function(r){if(!r.ok)throw new Error('gambar');return r.blob();})
      .then(function(b){VIRAL.berkas=new File([b],'modul-ajar-ceria.png',{type:'image/png'});})
      .catch(function(){VIRAL.berkas=null;});
  }
}
function thumbSampulViral(){
  var gu=urlGambarViral();
  if(gu)return '<div class="vr-sampul" aria-hidden="true"><img src="'+gu+'" alt="" width="88" style="display:block;width:88px;height:auto" onerror="this.parentNode.style.display=\'none\'"></div>';
  /* Sampul Ceria modul ini = sampul yang sama dengan halaman hasil. Disalin
     apa adanya (SVG + teks) lalu dikecilkan; bila halaman hasil tak tersedia,
     kartu tetap tampil tanpa gambar. */
  try{
    var src=document.querySelector('#lembar .kertas.sampul');
    if(!src||!src.offsetWidth)return '';
    var w=src.offsetWidth,h=src.offsetHeight,k=88/w;
    var c=src.cloneNode(true);
    c.removeAttribute('id');
    c.style.cssText='position:absolute;left:0;top:0;margin:0;width:'+w+'px;height:'+h+'px;transform:scale('+k+');transform-origin:0 0;pointer-events:none';
    var box=document.createElement('div');box.className='vr-sampul';box.style.height=Math.round(h*k)+'px';box.setAttribute('aria-hidden','true');box.appendChild(c);
    return box.outerHTML;
  }catch(e){return '';}
}
function kartuViral(inf){
  var c=konteksViral(),nama=String((GKLAIM&&GKLAIM.nama)||'Guru').trim()||'Guru';
  var cuplikan=KATA_VIRAL[2].f(c,'').split('\n').slice(0,2).join(' ');
  var saldo=Math.round(Number(inf.saldo)||0);
  var ikon=PLAT_VIRAL.slice(0,5).concat([PLAT_VIRAL[7]]).map(function(x){
    return '<button type="button" class="'+x[4]+'" onclick="bukaSebarViral(\''+x[0]+'\')" aria-label="Sebar lewat '+x[2]+'">'+(ikonViral(x[0])||x[1])+'</button>';}).join('');
  return '<section class="vr-card" id="vrCard" aria-labelledby="vrJudul">'
    +'<div class="vr-head"><div class="vr-angka" aria-hidden="true">20<span>%</span></div>'
    +'<div class="vr-judul"><h3 id="vrJudul">Komisi 20% dari tiap teman yang <b>membeli paket</b> lewat link modulmu</h3>'
    +'<p>Sebar modul yang baru kamu buat. Makin viral / FYP, makin besar peluang raih <b>ratusan ribu hingga jutaan rupiah</b>.</p></div></div>'
    +'<div class="vr-tangga" aria-label="Contoh komisi"><span><small>10 teman</small><b>Rp150rb</b></span><i>\u203a</i><span><small>30 teman</small><b>Rp450rb</b></span><i>\u203a</i><span class="viral"><small>\ud83d\udd25 100 teman</small><b>Rp1,5 jt</b></span></div>'
    +'<div class="vr-post">'+thumbSampulViral()+'<div class="vr-teks"><div class="vr-nama"><i>'+esc(nama.charAt(0).toUpperCase())+'</i><div><b>'+esc(nama)+'</b><small>Baru saja \u00b7 \ud83c\udf10</small></div></div>'
    +'<p>'+esc(cuplikan)+'</p><div class="vr-tautan">yulianto.com<b>'+esc(c.ket)+'</b></div></div></div>'
    +'<div class="vr-ket">\ud83d\udc46 Begini tampilan postinganmu di beranda teman</div>'
    /* Pembeli bisa kaget: "kok modul yang saya beli dibagi-bagi?" Yang diambil teman
       adalah halaman publik modul = VERSI GRATIS (2 pertemuan, tanpa kunci jawaban;
       lib/resep PERTEMUAN_GRATIS, api/coba tanpaKunciGratis). Modul lengkap berbayar
       tidak pernah ikut. Kalimat ini hanya boleh dikatakan selama itu benar. */
    +'<div class="vr-aman" role="note"><span aria-hidden="true">\ud83d\udd12</span><p><b>Tenang, yang dilihat teman adalah versi gratis.</b> Modul lengkap dan kunci jawabanmu tetap hanya untukmu.</p></div>'
    +'<button type="button" class="vr-btn" onclick="bukaSebarViral()"><span>\ud83d\udd25</span><b>SEBAR LINK &amp; RAIH KOMISI</b><small>Pilih kata-kata & sosmed \u2014 link affiliate sudah terisi</small></button>'
    +'<div class="vr-bawah"><div class="vr-ikon">'+ikon+'</div><div class="vr-saldo">SALDO<strong>Rp'+saldo.toLocaleString('id-ID')+'</strong><a href="/app#refCard" onclick="trk(\'cta\',{k:\'refofferdashboard\'})">riwayat \u203a</a></div></div>'
    +'<small class="vr-syarat">Hitungan dari Paket 30 (Rp15.000/pembelian; Paket 10 = Rp7.000, Paket 60 = Rp24.000). Ilustrasi, bukan jaminan: komisi masuk bila temanmu membeli lewat linkmu.</small>'
    +'</section>';
}
function renderAffiliateOffer(inf){
  if(!inf||!inf.link||$('affiliateOfferOverlay'))return;
  window._refInfo=inf;
  /* Kedua kartu baru hanya digambar bila sisa kuotanya benar-benar terbaca.
     Bila /api/coba gagal menghitungnya, layar ini kembali persis seperti
     sebelumnya — tawaran affiliate saja — bukan menampilkan angka yang
     ditebak-tebak. Angka kuota yang salah lebih merusak kepercayaan pembeli
     daripada kartu yang tidak muncul sama sekali. */
  var kuotaHtml='';
  if(inf.kuota&&Number(inf.kuota.total)>0){
    try{ kuotaHtml=kartuKuotaPasca(inf.kuota); }catch(e){ kuotaHtml=''; }
  }
  /* Kartu perangkat tidak bergantung pada angka kuota: ia menyebut hak yang
     sudah pasti dimiliki pembeli, jadi ia tetap tampil walau /api/coba gagal
     menghitung sisanya. */
  var alatHtml=''; try{ alatHtml=kartuPerangkatPasca(); }catch(e){ alatHtml=''; }
  var el=document.createElement('div');el.id='affiliateOfferOverlay';el.className='affiliate-offer-overlay';
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','affiliateOfferTitle');
  el.innerHTML='<section class="affiliate-offer">'
    +'<div class="affiliate-offer__glow" aria-hidden="true"></div>'
    +'<button class="affiliate-offer__close" type="button" onclick="tutupAffiliateOffer()" aria-label="Tutup tawaran affiliate">× <span>Tutup</span></button>'
    +'<div class="affiliate-offer__success"><span>✓</span><p><b>'+(window._jenisUnduh==='pdf'?'File PDF siap disimpan':'File Word berhasil diunduh')+'</b><small>Tersimpan di rak Beranda atas namamu — berikut ringkasan paketmu.</small></p></div>'
    /* Jalan pulang langsung sesudah unduh — pola "selesai → beranda / buat
       lagi" yang lazim di aplikasi. Diletakkan di atas, sebelum kartu-kartu,
       karena inilah yang paling sering dicari pembeli pada momen ini. */
    +'<div class="pasca-pulang"><button type="button" onclick="tutupAffiliateOffer(true);pulang(\'pasca\')"> Kembali ke Beranda</button>'
    +'<button type="button" class="utama" onclick="modulBerikut()"> Buat modul berikutnya</button></div>'
    +kuotaHtml
    /* bonus modul ini — 4 ubin, bukan 4 kartu memanjang (pemilik, 4 Nov 2026) */
    +kartuBonusPasca(alatHtml)
    +kartuViral(inf)
    +'</section>';
  el.addEventListener('click',function(e){if(e.target===el)tutupAffiliateOffer();});
  document.body.appendChild(el);document.body.classList.add('affiliate-modal-open');
  setTimeout(function(){var b=el.querySelector('.affiliate-offer__close');if(b)b.focus();},20);
  trk('tawaran',{k:'affiliatepaid',saldo:Math.round(Number(inf.saldo)||0)});
}
function pratinjauTawaranPembeli(){
  if(window._akunAdmin!==true||$('affiliateOfferOverlay'))return;
  /* Contoh bila admin tidak punya sesi akun di perangkat ini. Kode contoh tidak
     terdaftar, jadi link yang tak sengaja tersebar tidak mengatribusikan siapa pun. */
  var contoh={ok:true,kode:'CONTOH-0000',link:'https://yulianto.com/modul?ref=CONTOH-0000',saldo:0,
    kuota:{total:30,dipakai:3,sisa:27,slot:3}};
  var tampil=function(inf){
    window._refInfo=null;renderAffiliateOffer(inf);
    var kartu=document.querySelector('#affiliateOfferOverlay .affiliate-offer');
    if(kartu){var p=document.createElement('div');
      p.style.cssText='margin:0 76px 10px 0;padding:7px 10px;border-radius:10px;background:#422006;color:#fff3cf;font-size:10.5px;font-weight:800;line-height:1.4';
      p.textContent='\ud83d\udc41\ufe0f PRATINJAU ADMIN \u2014 tampilan pembeli sesudah unduh Word'+(inf===contoh?' (data contoh; link tidak menghitung komisi)':'');
      kartu.insertBefore(p,kartu.firstChild.nextSibling);}
    trk('tawaran',{k:'affiliatepratinjau'});
  };
  if(GAKUN&&GAKUN.email&&GAKUN.tok){
    fetch('/api/coba?refinfo=1&kuota=1&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok))
      .then(function(r){return r.json();}).then(function(j){tampil(j&&j.ok&&j.link?j:contoh);}).catch(function(){tampil(contoh);});
  }else tampil(contoh);
}
function bukaAffiliateOffer(){
  if(!window._punyaPaket||window._akunAdmin===true||$('affiliateOfferOverlay'))return;
  if(window._refInfo){renderAffiliateOffer(window._refInfo);return;}
  if(!(GAKUN&&GAKUN.email&&GAKUN.tok)){try{trk('tawaran',{k:'affiliategagal',e:'tanpasesi'});}catch(e){}return;}
  /* Dulu satu kegagalan baca (jaringan HP, instans dingin) membatalkan layar ini
     diam-diam, tanpa jejak. Kini dicoba sekali lagi, dan kegagalan akhirnya
     dicatat supaya terlihat di jejak admin. */
  var coba=function(ke){
    fetch('/api/coba?refinfo=1&kuota=1&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok)+'&nama='+encodeURIComponent((GKLAIM&&GKLAIM.nama)||''))
      .then(function(r){return r.json();})
      .then(function(j){
        if(j&&j.ok&&j.link){renderAffiliateOffer(j);return;}
        if(ke<2){setTimeout(function(){coba(ke+1);},2000);return;}
        try{trk('tawaran',{k:'affiliategagal',e:String((j&&j.error)||'kosong').slice(0,40)});}catch(e){}
      })
      .catch(function(){
        if(ke<2){setTimeout(function(){coba(ke+1);},2000);return;}
        try{trk('tawaran',{k:'affiliategagal',e:'jaringan'});}catch(e){}
      });
  };
  coba(1);
}
/* "Buat modul berikutnya" dari layar sesudah unduh: kembali ke borang yang
   identitasnya masih terisi, lalu arahkan ke kolom materi. */
function modulBerikut(){
  tutupAffiliateOffer(true);
  try{trk('cta',{k:'modulberikut'});}catch(e){}
  kembaliForm();
  var m=$('fMateri');if(m)setTimeout(function(){try{m.scrollIntoView({behavior:'smooth',block:'center'});m.focus();}catch(e){}},80);
}
function selesaiUnduhWord(){
  if(window._punyaPaket&&window._akunAdmin!==true){window._jenisUnduh='word';setTimeout(bukaAffiliateOffer,700);return;}
  setTimeout(pamerUpsell,1400);
}
function _papanRef(inf,kecil){
  var isi3=inf.validN%2,d='';
  var uk=kecil?26:40, fs=kecil?12:17;
  for(var i=0;i<2;i++){
    var ok=i<isi3;
    d+='<span style="display:inline-flex;width:'+uk+'px;height:'+uk+'px;border-radius:50%;align-items:center;justify-content:center;font-size:'+fs+'px;margin:0 3px;'+(ok?'background:#1faa5c;color:#fff;border:2px solid #1faa5c':'background:rgba(255,255,255,.06);color:#8fae9f;border:2px dashed rgba(140,170,150,.55)')+'">'+(ok?'✓':'?')+'</span>';
  }
  return d+' <span style="font-size:'+(kecil?13:17)+'px;color:#8fae9f;font-weight:800">→</span> <span style="display:inline-flex;width:'+(uk+8)+'px;height:'+(uk+8)+'px;border-radius:11px;align-items:center;justify-content:center;font-size:'+(fs+5)+'px;background:linear-gradient(180deg,#FFCB55,#F0A62F)"></span>';
}
function renderAjakTeman(mode){
  /* mode 'tembok' mengisi slot DI DALAM panel gelap dua-cara; mode 'unduh'
     mengisi #ajakTeman sebagai kartu gelap tersendiri. Keduanya bertema hijau
     gelap — sama dengan mockup yang disetujui. */
  var target=(mode==='tembok')?($('caraGratisSlot')||$('ajakTeman')):$('ajakTeman');
  if(mode==='tembok'&&$('ajakTeman'))$('ajakTeman').style.display='none';
  if(!target)return;
  if(!(GAKUN&&GAKUN.email&&GAKUN.tok)){if(target.style)target.style.display='none';return;}
  var gambar=function(inf){
    var sisa3=2-(inf.validN%2);
    /* ===== "SATU TAUTAN, DUA HADIAH" =====
       Amunisi pengajak ditonjolkan: temannya dapat 3 MODUL GRATIS BERTAHAP (ajakan yang
       gampang diterima — dan servernya benar-benar menepatinya), lalu dua
       hadiah pengirim SEJAJAR: modul bonus & uang 20% yang diterjemahkan ke
       rupiah (Rp7rb-24rb). Dulu uangnya cuma catatan kaki — padahal justru
       satu-satunya tawaran kita yang bersifat penghasilan. */
    var stripTeman='<div style="background:rgba(46,213,115,.12);border:1.5px solid rgba(46,213,115,.45);border-radius:11px;padding:8px 11px;font-size:12px;line-height:1.5;color:#c9f0d8;text-align:center;margin-bottom:9px"> Setiap teman yang kamu ajak dapat <b style="color:#7ee0a8">3 MODUL GRATIS BERTAHAP · BERIKUTNYA SETIAP 18 JAM</b> — ajakan yang enak disampaikan, temanmu pasti senang.</div>';
    var duaHadiah='<div style="display:flex;gap:8px">'
      +'<div style="flex:1;background:rgba(255,255,255,.05);border:1.5px solid rgba(126,224,168,.35);border-radius:13px;padding:10px 9px;text-align:center">'
        +'<div style="font-size:20px"></div><b style="display:block;font-size:12px;color:#9fe0b8;margin-top:2px">MODUL BONUS</b>'
        +'<p style="font-size:10.5px;line-height:1.5;color:#c6dbcd;margin:4px 0 0"><b style="color:#fff">2 teman</b> selesai download<br>= <b style="color:#fff">1 modul baru</b> untukmu<br><span style="color:#8fae9f">berlaku terus</span></p></div>'
      +'<div style="flex:1;background:rgba(255,176,32,.09);border:1.5px solid rgba(255,176,32,.5);border-radius:13px;padding:10px 9px;text-align:center">'
        +'<div style="font-size:20px"></div><b style="display:block;font-size:12px;color:#FFD976;margin-top:2px">UANG TUNAI 20%</b>'
        +'<p style="font-size:10.5px;line-height:1.5;color:#ffe9c4;margin:4px 0 0">teman <b style="color:#fff">membeli paket</b><br>= <b style="color:#fff">Rp7rb–Rp24rb</b> milikmu<br><span style="color:#d9b97f">per pembelian</span></p></div>'
      +'</div>';
    var saldoRp=Math.round(Number(inf.saldo)||0);
    var stripSaldo=saldoRp>0
      ?'<div style="display:flex;align-items:center;gap:8px;background:rgba(255,176,32,.1);border:1px solid rgba(255,176,32,.4);border-radius:12px;padding:8px 11px;margin-top:8px">'
        +'<span style="font-size:16px"></span><span style="flex:1;font-size:12px;color:#ffd98a">Saldo komisimu: <b style="color:#fff;font-size:13.5px">Rp'+saldoRp.toLocaleString('id-ID')+'</b></span>'
        +'<a href="/app" onclick="trk(\'cta\',{k:\'refcairkan\'})" style="font-size:11px;font-weight:800;color:#14251c;background:linear-gradient(180deg,#FFCB55,#F0A62F);border-radius:999px;padding:5px 12px;text-decoration:none;white-space:nowrap">Cairkan →</a></div>'
      :'';
    var komNote='<p style="font-size:10.5px;color:#7fa392;text-align:center;margin:9px 0 0">Uangnya bisa <b>dicairkan</b> (DANA/rekening) atau dipakai <b>memotong harga paketmu</b> — atur di <a href="/app" onclick="trk(\'cta\',{k:\'refmember\'})" style="color:#9fe0b8;font-weight:800">Member Area</a>.</p>';
    var pesanTeks=pesanRef();
    var tombol='<button class="cta" style="background:#1faa5c;color:#fff;margin:9px 0 7px" onclick="ajakWA()"> Ajak lewat WhatsApp</button>'
      +'<div style="display:flex;gap:7px"><input readonly value="'+esc(inf.link)+'" style="flex:1;border:1px solid #23503c;border-radius:9px;padding:9px 10px;font-family:inherit;font-size:11.5px;color:#bfe0cd;background:#0e3122" onclick="this.select()"><button id="btnSalinRef" onclick="salinRef()" style="border:none;border-radius:9px;background:rgba(255,255,255,.12);color:#dfeee5;font-family:inherit;font-weight:800;font-size:12px;padding:0 14px;cursor:pointer">Salin</button></div>'
      +'<div style="margin-top:10px"><b style="font-size:11.5px;color:#9fe0b8"> Pesan siap-kirim untuk grup WA — tinggal salin &amp; tempel:</b>'
      /* meniru ruang chat WhatsApp: wallpaper krem + balon hijau + jam & ✓✓ —
         supaya sekali lihat user langsung paham "ini pesan WA siap kirim" */
      +'<div style="background:#E5DDD5;border-radius:12px;padding:12px 10px;margin-top:6px">'
        +'<div style="background:#DCF8C6;border-radius:10px 10px 2px 10px;padding:8px 10px 5px;font-size:11.5px;line-height:1.55;color:#111b21;white-space:pre-wrap;box-shadow:0 1px 1px rgba(0,0,0,.15);max-width:96%;margin-left:auto">'+esc(pesanTeks)
        +'<span style="display:block;text-align:right;font-size:9.5px;color:#8696a0;margin-top:3px">'+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})+' <span style="color:#53bdeb">✓✓</span></span></div>'
      +'</div>'
      +'<button id="btnSalinPesan" onclick="salinPesanRef()" style="width:100%;margin-top:9px;border:none;border-radius:999px;background:linear-gradient(180deg,#2ED573,#1faa5c);color:#fff;font-family:inherit;font-weight:800;font-size:14px;padding:13px;cursor:pointer;box-shadow:0 4px 16px rgba(31,170,92,.45)"> Salin pesan ini</button></div>';
    var bonusSiap=inf.bonusSisa>0&&inf.bonusHariIni===0;
    if(mode==='tembok'){
      return '<div style="display:flex;align-items:center;gap:10px;margin:14px 0 6px;color:#7fa08f;font-size:11px;font-weight:800"><span style="flex:1;border-top:1px solid rgba(255,255,255,.14)"></span>ATAU<span style="flex:1;border-top:1px solid rgba(255,255,255,.14)"></span></div>'
        +'<div style="background:rgba(255,255,255,.04);border:2px dashed rgba(255,255,255,.28);border-radius:14px;padding:13px">'
        +'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:13.5px;color:#9fe0b8"> CARA GRATIS — ajak teman</b>'
        +'<span style="margin-left:auto;background:#1c4433;color:#9fe0b8;font-size:9.5px;font-weight:800;letter-spacing:.04em;border-radius:999px;padding:3px 9px;white-space:nowrap">MODUL + UANG</span></div>'
        +'<p style="font-size:12px;color:#c6dbcd;line-height:1.55;margin:5px 0 8px">Temanmu dapat <b style="color:#7ee0a8">3 modul gratis bertahap; berikutnya setiap 18 jam</b>. Kamu: tiap <b style="color:#fff">2 teman</b> download = <b style="color:#fff">1 modul bonus</b>, dan tiap teman <b style="color:#FFD976">membeli paket</b> = <b style="color:#FFD976">uang 20%</b> (Rp7rb–24rb).</p>'
        +stripSaldo
        +'<div style="text-align:center;margin:10px 0 4px">'+_papanRef(inf,true)+' <span style="font-size:12px;color:#9fe0b8;font-weight:800">'+(inf.validN%2)+' dari 2</span></div>'
        +(bonusSiap?'<p style="font-size:12px;color:#7ee0a8;font-weight:800;text-align:center;margin:6px 0"> Modul bonusmu SIAP — isi materi baru di formulir atas lalu tekan Buat Modul!</p>':'')
        +tombol+komNote+'</div>';
    }
    return '<div style="background:#0d2b1f;border-radius:18px;padding:15px 13px;margin:10px 0;color:#dfeee5;text-align:left">'
      +'<p style="text-align:center;font-size:16.5px;font-weight:800;color:#FFD976;margin-bottom:3px"> Satu tautan, dua hadiah</p>'
      +'<p style="text-align:center;font-size:11.5px;color:#8fae9f;margin-bottom:9px">Kirim tautanmu ke rekan guru — kebaikanmu dibalas dua arah:</p>'
      +stripTeman
      +duaHadiah
      +'<div style="background:rgba(255,255,255,.05);border-radius:12px;padding:9px 10px;text-align:center;margin:9px 0 0">'
      +'<span style="font-size:11.5px;color:#9db8a8">Temanmu yang sudah selesai: <b style="color:#fff">'+(inf.validN%2)+' dari 2</b></span>'
      +'<div style="margin-top:6px">'+_papanRef(inf,false)+'</div>'
      +(bonusSiap
        ?'<p style="font-size:12.5px;color:#7ee0a8;font-weight:800;margin-top:7px"> Modul bonusmu SIAP dipakai — pilih materi baru di formulir!</p>'
        :'<p style="font-size:11px;color:#8fae9f;margin-top:7px">'+(inf.validN?sisa3+' teman lagi → modul barumu langsung terbuka':'Mulai sekarang — kirim tautanmu ')+'</p>')
      +'</div>'+stripSaldo+tombol+komNote+'</div>';
  };
  var pasang=function(inf){
    target.innerHTML=gambar(inf);target.style.display='block';
    if(inf.bonusSisa>0&&inf.bonusHariIni===0){
      window._refBonusSiap=true;
      var b=$('btnGo');if(b)b.textContent=' Buat Modul Bonus (gratis)';
    }
  };
  if(window._refInfo){pasang(window._refInfo);return;}
  fetch('/api/coba?refinfo=1&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok)+'&nama='+encodeURIComponent((GKLAIM&&GKLAIM.nama)||''))
    .then(function(r){return r.json();})
    .then(function(j){if(j&&j.ok){window._refInfo=j;pasang(j);}})
    .catch(function(){});
}
/* Prefetch senyap saat halaman dibuka: pemilik modul bonus langsung bisa
   membuat modul baru (tanpa menunggu kartu ajakan tampil dulu). */
document.addEventListener('DOMContentLoaded',function(){
  if(!(GAKUN&&GAKUN.email&&GAKUN.tok))return;
  fetch('/api/coba?refinfo=1&email='+encodeURIComponent(GAKUN.email)+'&gtok='+encodeURIComponent(GAKUN.tok))
    .then(function(r){return r.json();})
    .then(function(j){
      if(!(j&&j.ok))return;
      window._refInfo=j;
      if(j.bonusSisa>0&&j.bonusHariIni===0){
        window._refBonusSiap=true;
        var b=$('btnGo');if(b&&window._jatahHabis)b.textContent=' Buat Modul Bonus (gratis)';
        try{aturBarLantai();}catch(e){}
      }
    }).catch(function(){});
});
/* JATAH GRATIS HABIS — perangkat sudah memakai tiga modul gratis. Beda
   dari bukaTawaran (yang bernuansa "berkasmu sudah jadi"): di sini pesannya
   jatah gratis habis + ajakan ambil paket. Server tetap penjaga sebenarnya;
   ini hanya UI supaya tawarannya muncul & tombol tak menyesatkan. */
/* ===== LAYAR CABANG (v2, gantikan tembok panjang) =====
   Dulu: panel jatah habis + kartu ajakan + 3 kartu harga + panel bonus =
   6-7 layar gulir. Kini: SATU layar cabang berisi dua kartu pilihan —
    PENGEN CEPAT (paket) /  PENGEN GRATIS (ajak kawan) — dan isi detail
   hanya terbit untuk jalur yang DIPILIH. Klik jalurnya tetap terlacak
   (pilihcepat/pilihgratis/gantijalan), tetapi kunjungan berikutnya selalu
   kembali ke sapaan agar pengguna tidak merasa langsung dilempar ke kasir. */
function bukaTawaranHabis(alasan,pesan){
  window._tawaranBuka=true;
  clearTimeout(window._jaringJam);
  if(alasan)window._habisAlasan=alasan;
  if(pesan)window._habisPesan=pesan;
  var aj=$('ajakUnduh'),tg=$('tungguUnduh');
  if(aj)aj.style.display='none';
  if(tg)tg.style.display='none';
  /* Kunci jejak dibedakan supaya /admin dapat memisahkan tawaran yang lahir
     dari jatah habis (modul sudah jadi) dan tawaran yang lahir dari kegagalan
     mesin — dua sebab yang sangat berbeda bila salah satunya melonjak. */
  trk('tawaran',{k:alasan==='unduh'?'habisunduh':alasan==='mesinmentok'?'mesinmentok':'habisgratis1'});
  /* penghitung tekanan-berulang: cabang yang tampil ke-3 kalinya dst.
     memunculkan satu baris penuntun (bukan popup) — obat pola "tombol lift" */
  window._habisTekan=(window._habisTekan||0)+1;
  /* TAWARAN TIDAK BOLEH DIPASANG DI RUANG TERSEMBUNYI. Daftar paket tinggal di
     dalam #hasil, yang hanya terlihat sesudah modul digambar. Guru yang datang
     BARU ke /modul — dari halaman SEO (?tawaran=paket) atau menekan "Lanjut
     sekarang" di dinding jeda pada kunjungan berikutnya — belum punya #hasil
     yang terlihat, sehingga tombol berbayar itu diam tanpa jawaban: jalan
     buntu tepat pada guru yang sedang mau membayar. Gambar ulang modul
     klaimnya lebih dulu, sama seperti jatahBlok(). Hanya untuk dua pintu itu:
     jalur lain (mis. mesin gagal di tengah pengisian borang) tidak boleh
     tiba-tiba menimpa layar guru dengan modul lamanya. */
  if((alasan==='seogratishabis'||alasan==='cooldown')&&GKLAIM&&GKLAIM.dok&&$('hasil')&&$('hasil').style.display!=='block'){
    window._noscroll=true;
    try{render({p:null,dok:GKLAIM.dok,sampul:null,jumlah:{}},GKLAIM.p||{},GKLAIM.nama||'Bapak/Ibu Guru');}catch(e){}
  }
  /* Selalu mulai dari sapaan + modul milik pengguna. Preferensi klik lama tidak
     boleh melewati layar ini: pengguna yang kembali perlu melihat bahwa hasil
     lamanya aman sebelum diminta mengambil keputusan berikutnya. */
  renderCabang();
  try{aturBarLantai();}catch(e){}
}
/* PAPAN SISA MATERI SETAHUN — ditaruh SEBELUM harga di layar cabang.
   Guru melihat daftar materi yang memang akan dia ajarkan tahun ini: yang
   sudah jadi miliknya ditandai , sisanya . Kekosongan yang kelihatan jauh
   lebih menggerakkan daripada kata "paket lengkap". Maksimal 6 baris terkunci
   ditampilkan; selebihnya diringkas supaya layar tak memanjang. */
function papanMateri(){
  var semua=window._daftarMateri||[];
  if(semua.length<2)return {html:'',sisa:0,total:0};
  var ku=low(window._materiKu||''), p=(window.GKLAIM&&GKLAIM.p)||{};
  var milik=[],lain=[];
  semua.forEach(function(m){(low(m)===ku?milik:lain).push(m);});
  if(!milik.length){milik=[semua[0]];lain=semua.slice(1);}
  var total=semua.length, sisa=lain.length;
  var TAMPIL=6, ringkas=Math.max(0,sisa-TAMPIL);
  var baris='';
  milik.forEach(function(m){
    baris+='<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;padding:6px 0;border-bottom:1px dashed rgba(255,255,255,.09);line-height:1.35;color:#fff;font-weight:700">'
      +'<span style="flex:0 0 18px;text-align:center"></span>'+esc(m)
      +'<span style="margin-left:auto;font-size:9.5px;font-weight:800;border-radius:999px;padding:2px 8px;background:#173626;color:#7ee0a8;white-space:nowrap">MILIKMU</span></div>';
  });
  lain.slice(0,TAMPIL).forEach(function(m){
    baris+='<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;padding:6px 0;border-bottom:1px dashed rgba(255,255,255,.09);line-height:1.35;color:#a8c4b4">'
      +'<span style="flex:0 0 18px;text-align:center"></span>'+esc(m)
      +'<span style="margin-left:auto;font-size:9.5px;font-weight:800;border-radius:999px;padding:2px 8px;background:rgba(255,255,255,.07);color:#8fae9f;white-space:nowrap">belum</span></div>';
  });
  if(ringkas)baris+='<div style="font-size:11.5px;padding:7px 0 0;color:#8fae9f;text-align:center">…dan <b style="color:#c6dbcd">'+ringkas+' materi lainnya</b> di kelas ini</div>';
  var pct=Math.round(milik.length/total*100);
  var html='<div style="background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.13);border-radius:14px;padding:12px 13px;margin-bottom:14px">'
    +'<div style="font-size:13px;font-weight:800;color:#fff;margin-bottom:2px"> '+esc(p.mapel||'Mapelmu')+(p.kelas?' · Kelas '+esc(p.kelas):'')+' — setahun</div>'
    +'<div style="font-size:11.5px;color:#8fae9f;margin-bottom:9px">Kurikulum kelas ini punya <b style="color:#fff">'+total+' materi</b>. Baru <b style="color:#fff">'+milik.length+'</b> yang jadi milikmu.</div>'
    +'<div style="height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;margin-bottom:4px"><i style="display:block;height:100%;width:'+pct+'%;background:linear-gradient(90deg,#2ED573,#7ee0a8)"></i></div>'
    +'<div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:800;color:#9fe0b8;margin-bottom:11px"><span>'+milik.length+' dari '+total+' selesai</span><span style="color:#FFD976">'+sisa+' materi belum dibuat</span></div>'
    +'<div>'+baris+'</div></div>';   /* div, bukan ul: .lock li::before menempelkan  ke tiap baris */
  return {html:html,sisa:sisa,total:total};
}
function renderCabang(){
  if(window._punyaPaket&&window._akunAdmin!==true)return;
  var dc=$('duaCara');if(!dc)return;
  /* Funnel pembelian satu arah: hasil modul → daftar paket. Referral tetap ada
     di Member Area, tetapi tidak lagi memecah keputusan pada momen pembelian. */
  pilihJalan('cepat',true);
}
function tutupTawaranFokus(){
  window._sedangPilihPaket=false;
  document.body.classList.remove('tawaranModal');
  document.body.classList.remove('jalanCepat');
  pulihkanBarUnduh();
  trk('cta',{k:'tutuptawaran'});
}
function pilihJalan(jalan,diam){
  jalan='cepat';
  /* Penanda keadaan eksplisit lebih tahan daripada hanya membaca class body:
     katalog dapat diketuk ketika DOM sedang digambar ulang atau saat timer
     tawaran lama menyala. Selama mode ini aktif, pustaka tetap bagian dari
     perbandingan paket dan tidak boleh membuka free-offer lagi. */
  window._sedangPilihPaket=true;
  document.body.classList.remove('tawaranModal');
  try{localStorage.setItem('jalanHabis',jalan);}catch(e){}
  if(!diam)trk('cta',{k:jalan==='cepat'?'pilihcepat':'pilihgratis'});
  var dc=$('duaCara');if(!dc)return;
  /* Jangan bergantung pada tombol Back milik HP/browser: di webview perilakunya
     tidak seragam dan bisa menutup halaman. Dua tujuan keluar dibuat eksplisit. */
  var ganti='<nav class="navTawaran" aria-label="Navigasi tawaran">'
    +'<span style="font-size:11px;color:#9fbdac;font-weight:800">PILIH PAKET LENGKAP+</span>'
    +'<a href="#" onclick="return kembaliKeModul()">Kembali ke modul</a></nav>';
  {
    entriHasil(true);
    document.body.classList.add('jalanCepat');
    pasangPdfMelayang();
    var pmCepat=papanMateri();
    var mpCepat=(window.GKLAIM&&GKLAIM.p&&GKLAIM.p.mapel)||'mapel ini';
    var namaCepat=(window.GKLAIM&&GKLAIM.nama)||(window._lastR&&window._lastR.nama)||(($('fNama')||{}).value||'').trim();
    /* JATAH YANG SEBENARNYA — bukan yang diasumsikan.

       Versi lama SELALU mengumumkan "Ketiga modul gratis bertahap sudah
       selesai", termasuk kepada guru yang jatahnya masih dua. Kotak ini terbit
       tepat sesudah unduhan berhasil, sehingga akibatnya berlapis:

         · kalimatnya TIDAK BENAR bagi sebagian besar yang membacanya;
         · momen paling membanggakan dibuka dengan kata "Maaf";
         · dan yang paling merugikan — guru yang diberi tahu jatahnya habis
           padahal belum tidak punya alasan kembali besok, sehingga jeda 18 jam
           yang seharusnya menariknya pulang justru memutus hubungan.

       Bila jumlahnya tidak diketahui, dianggap MASIH ADA. Salah menyebut
       "masih ada" hanya menunda tawaran satu putaran; salah menyebut "sudah
       habis" mengusir guru yang sebenarnya masih berhak. */
    var sisaG=(window.GKLAIM&&typeof GKLAIM.sisa==='number')?GKLAIM.sisa
      :(typeof window._sisaGratis==='number'?window._sisaGratis:2);
    /* Gelar guru berakhir titik ("S.Pd."), jadi kalimatnya tidak boleh ditutup
       titik lagi — versi lama mencetak "S.Pd..". Tanda pisah menghindarinya
       sekaligus membuat sapaannya lebih ringan. */
    var sapaCepat=namaCepat?('Bapak/Ibu <b>'+esc(namaCepat)+'</b> — '):'';
    /* Harga diturunkan dari HARGA_PAKET, bukan ditulis mati: angka mati di sini
       akan berbohong diam-diam begitu harganya berubah. */
    var murahCepat=hargaTermurahPerModul();
    var mtWord=(window.GKLAIM&&((GKLAIM.dok&&GKLAIM.dok.materi)||(GKLAIM.p&&GKLAIM.p.materi)))||'';
    var akhirPromo = window._habisAlasan==='wordkunci'
      ? ('<div id="akhirPromoGratis" role="status" aria-live="polite" style="background:#eef8f1;border:1.5px solid #b6ddc4;border-left:5px solid #1d8f4e;border-radius:12px;padding:11px 12px;margin:4px 0 10px;color:#245c40;text-align:left;line-height:1.45">'
        /* KARTU WORD (pemilik, 8 Des 2026): ikon dokumen .DOCX (gambar sendiri,
           bukan logo Microsoft), tabel PDF gratis vs Word Paket, tombol biru ke
           pilihan paket. PDF gratis lewat kartu melayang (pasangPdfMelayang). */
        +'<div style="display:flex;gap:11px;align-items:center">'+IKON_DOCX
        +'<div style="flex:1;min-width:0"><b style="display:block;font-size:15.5px;color:#14452e;line-height:1.25">Word untuk pemilik Paket</b>'
        +'<span style="display:block;font-size:12px;color:#34483b;margin-top:3px">Modul '+(mtWord?'<b>“'+esc(mtWord)+'”</b> ':'ini ')+'dalam Word — bisa disunting, bersih, lengkap.</span></div></div>'
        +'<table style="width:100%;border-collapse:separate;border-spacing:0;font-size:12px;color:#34483b;margin-top:9px"><tr><th></th><th style="padding:5px 4px;color:#6b7d72;font-size:10.5px;font-weight:700">PDF gratis</th><th style="padding:5px 4px;background:#fff6d8;color:#7a5200;font-size:10.5px;border-radius:8px 8px 0 0;white-space:nowrap">WORD PAKET</th></tr>'
        +BARIS_WORD_PAKET.map(function(r,i,a){return '<tr><td style="padding:5px 2px;border-top:1px solid #dfece3">'+r[0]+'</td><td style="text-align:center;border-top:1px solid #dfece3;color:#8a978f">'+r[1]+'</td><td style="text-align:center;border-top:1px solid #f0dfa8;background:#fff6d8;font-weight:800;color:#7a5200;'+(i===a.length-1?'border-radius:0 0 8px 8px':'')+'">'+r[2]+'</td></tr>';}).join('')+'</table>'
        +'<div style="font-size:12px;margin-top:8px;text-align:center">Word Paket mulai <b>'+murahCepat+' per modul</b> di Paket 60 Modul.</div>'
        +'<button type="button" onclick="keDaftarPaketWord()" style="display:block;width:100%;margin-top:9px;border:none;background:linear-gradient(180deg,#1f6fd6,#1846a3);color:#fff;border-radius:12px;padding:11px 10px;font-weight:900;font-size:14.5px;font-family:inherit;line-height:1.25;cursor:pointer;box-shadow:0 4px 12px rgba(24,70,163,.3)"> Dapatkan Word — pilih paket ↓<small style="display:block;font-weight:600;font-size:11px;color:#dbe7fb;margin-top:2px">bisa disunting · bersih · lengkap</small></button></div>')
      : sisaG>0
      ? ('<div id="akhirPromoGratis" role="status" aria-live="polite" style="background:#eef8f1;border:1.5px solid #b6ddc4;border-left:5px solid #1d8f4e;border-radius:12px;padding:11px 13px;margin:4px 0 10px;color:#245c40;text-align:left;line-height:1.5">'
        +'<b style="display:block;font-size:14px;color:#14452e">'+sapaCepat
        +(namaCepat?'j':'J')+'atah gratis Anda masih <b>'+sisaG+' modul</b> lagi.</b>'
        +'<span style="display:block;font-size:12px;margin-top:4px">Modul yang sudah jadi tetap tersimpan dan dapat diunduh ulang. Untuk melanjutkan tanpa menunggu jeda, paket tersedia mulai <b>'+murahCepat+' per modul</b> di Paket 60 Modul.</span></div>')
      : ('<div id="akhirPromoGratis" role="status" aria-live="polite" style="background:#fff8df;border:1.5px solid #dfbd55;border-left:5px solid #C9A227;border-radius:12px;padding:11px 13px;margin:4px 0 10px;color:#594707;text-align:left;line-height:1.5">'
        +'<b style="display:block;font-size:14px;color:#4b3a00">'+sapaCepat
        +(namaCepat?'k':'K')+'etiga modul gratis Anda sudah terpakai.</b>'
        +'<span style="display:block;font-size:12px;margin-top:4px">Modul gratis Anda tetap tersimpan dan dapat diunduh ulang. Untuk membuat modul berikutnya, silakan pilih paket sesuai kebutuhan dengan harga mulai <b>'+murahCepat+' per modul</b> di Paket 60 Modul.</span></div>');
    dc.innerHTML=akhirPromo+'<div style="background:#0d2b1f;border-radius:14px;padding:11px 13px;margin:4px 0 10px;color:#dfeee5;text-align:left">'
      +ganti
      +'<b style="display:block;font-size:16px;color:#FFD976;margin-top:5px">Lengkapi '+esc(mpCepat)+' untuk setahun</b>'
      +'<span style="display:block;font-size:11.5px;color:#b8d2c2;margin-top:3px;line-height:1.45">'+(pmCepat.sisa?('Buka <b style="color:#fff">'+pmCepat.sisa+' materi sisanya</b>'):'Semua materi siap dibuka')+' · Word + PDF · Kaldik, Prota &amp; Prosem · sekali bayar</span></div>';
    dc.style.display='block';
    document.body.classList.remove('tawaranTutup');
    document.body.classList.add('tawaranBuka');
    /* Tombol "Lihat Paket Modul" berasal dari hasil gratis, sehingga
       render() sebelumnya memang menyembunyikan katalog harga. Saat pengguna
       secara eksplisit meminta paket, buka kembali judul DAN ketiga kartunya;
       tanpa ini layar langsung melompat ke ringkasan Paket 3 bawaan seolah
       pengguna sudah memilih harga Rp75.000. */
    var kepalaHarga=$('lockJudul2');
    var daftarHarga=document.querySelector('.hargagrid');
    /* Daftar materi sudah tersedia ketika guru tiba dari tawaran per-materi.
       Hitung ulang tepat sebelum kartu dibuka agar satuan yang sama pasti ikut
       tampil, termasuk bila render awal terjadi sebelum data materi selesai. */
    isiHargaKartu();
    if(kepalaHarga)kepalaHarga.style.display='';
    if(daftarHarga)daftarHarga.style.display='';
    /* panel bonus DILIPAT di jalur ini (halaman ringkas) — satu baris ketuk */
    var bt=$('bonusTumpuk'),bl=$('bonusLipat');
    if(bt)bt.style.display='none';
    if(bl)bl.style.display='block';
    var uu=$('unduhUlang');if(uu&&window._habisAlasan==='unduh')uu.style.display='block';
    /* Katalog yang panjang dahulu mendorong kartu paket ke bawah fold. Pindah
       setelah jaminan pembayaran dan lipat; manfaat tetap bisa diperiksa. */
    var pb=$('pustakaBox'),gar=$('garBayar');
    if(pb&&gar&&gar.parentNode){
      gar.parentNode.insertBefore(pb,gar.nextSibling);
      pb.classList.remove('bukaMateri');
      if(!pb.querySelector('.lihatMateri')){
        var lm=document.createElement('button');lm.type='button';lm.className='lihatMateri';
        lm.textContent='Lihat daftar materi yang terbuka ▾';
        lm.onclick=function(){var buka=pb.classList.toggle('bukaMateri');this.textContent=buka?'Tutup daftar materi ▴':'Lihat daftar materi yang terbuka ▾';trk('cta',{k:'lihatmateripaket'});};
        pb.appendChild(lm);
      }
    }
    aturBarPaket();
  }
  try{dc.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
  try{aturBarLantai();}catch(e){}
}
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||!document.body.classList.contains('tawaranModal'))return;
  var offerClose=document.querySelector('#freeOfferOverlay .free-offer__close');
  if(offerClose){aksiTutupFreeOffer(offerClose);return;}
  tutupTawaranFokus();
});
function kembaliKeModul(){
  window._sedangPilihPaket=false;
  document.body.classList.remove('tawaranModal','jalanCepat','tawaranBuka');
  document.body.classList.add('tawaranTutup');
  var dc=$('duaCara');if(dc)dc.style.display='none';
  pulihkanBarUnduh();
  trk('cta',{k:'kembalimodul'});
  var tujuan=$('unduhAtas')||$('hasil');
  if(tujuan)try{tujuan.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
  return false;
}
/* MODUL LAMA DIBUKAKAN, MATERI BARU BELUM DIBUAT (17 Okt 2026).
   Guru meminta "Rasio terhadap Waktu", jatah/jeda gratis menolaknya, lalu
   halaman membukakan modul gratis lamanya ("Pecahan dan Desimal") di bawah
   tawaran paket. Tanpa keterangan, tombol "Unduh file Word sekarang" terbaca
   sebagai unduhan materi yang baru diminta — guru mengunduh modul yang salah.
   Kini: (1) pita di atas hasil menyebut kedua judul, (2) tombol unduh memuat
   judulnya, (3) unduhan yang judulnya beda dari yang diminta dikonfirmasi. */
function catatMintaBelum(){
  var p=window._pSusun;
  if(p&&p.materi)window._mintaBelum={materi:p.materi,mapel:p.mapel||'',kelas:p.kelas||''};
}
function judulTampil(){
  var p=(window._lastR&&window._lastR.p)||{},d=window._lastR&&window._lastR.j&&window._lastR.j.dok;
  return (p.materi||(d&&d.materi)||(GKLAIM&&GKLAIM.p&&GKLAIM.p.materi)||'')+'';
}
function mintaBeda(judul){
  var m=window._mintaBelum;
  return !!(m&&m.materi&&judul&&low(m.materi)!==low(judul));
}
function judulUnduhPendek(){
  var t=(GKLAIM&&GKLAIM.p&&GKLAIM.p.materi)||'';
  if(!t)return '';
  t=t.replace(/\s·\sModel\s.*$/,'');
  return ': '+(t.length>26?t.slice(0,25)+'…':t);
}
function pasangPitaLama(){
  var lama=$('pitaLama');if(lama)lama.remove();
  var judul=judulTampil();
  if(!mintaBeda(judul)){if(window._mintaBelum&&low(window._mintaBelum.materi)===low(judul))window._mintaBelum=null;return;}
  var h=$('hasil');if(!h||h.style.display==='none')return;
  var m=window._mintaBelum,cd=Number(window._cooldownUntil||0),jam='';
  if(cd>Date.now()){var t=new Date(cd);jam=('0'+t.getHours()).slice(-2)+'.'+('0'+t.getMinutes()).slice(-2);}
  var d=document.createElement('div');d.id='pitaLama';d.setAttribute('role','alert');
  d.style.cssText='margin:10px 12px 12px;padding:12px 14px;border-radius:14px;background:#FFF4D6;border:1.5px solid #F0A62F;color:#3A2600;font-size:13.5px;line-height:1.5';
  d.innerHTML='<b style="display:block;font-size:14.5px;margin-bottom:4px">️ Materi “'+esc(m.materi)+'” belum dibuat</b>'
    +'Yang tampil di bawah ini adalah <b>modul gratis Anda sebelumnya: “'+esc(judul)+'”</b>. Bila Anda mengunduh sekarang, yang tersimpan adalah modul tersebut.'
    +(jam?'<div style="margin-top:6px"> Modul gratis berikutnya terbuka pukul <b>'+jam+'</b>.</div>':'')
    +'<button type="button" id="pitaLamaPaket" style="margin-top:9px;width:100%;border:none;border-radius:11px;padding:10px;background:linear-gradient(180deg,#FFD166,#F0A62F);color:#3A2600;font-weight:900;font-size:13.5px;font-family:inherit"> Buat “'+esc(m.materi.length>30?m.materi.slice(0,29)+'…':m.materi)+'” sekarang dengan paket</button>';
  h.insertBefore(d,h.firstChild);
  $('pitaLamaPaket').onclick=function(){trk('cta',{k:'pitalamapaket'});bukaTawaranHabis(window._habisAlasan||'cooldown');};
  if(window._pitaDicatat!==m.materi){window._pitaDicatat=m.materi;try{trk('lihat',{t:'modullama',m:m.materi,a:judul});}catch(e){}}
}
/* Pagar unduh: modul yang akan disimpan (klaim) berbeda judul dari materi yang
   terakhir diminta guru → konfirmasi dulu, sekali per pasangan judul. */
function pastikanJudulUnduh(){
  var j=(GKLAIM&&GKLAIM.p&&GKLAIM.p.materi)||'';
  if(!mintaBeda(j))return true;
  var kunci=low(j)+'|'+low(window._mintaBelum.materi);
  if(window._unduhBedaOk===kunci)return true;
  var ok=true;
  try{ok=window.confirm('Yang akan diunduh adalah modul “'+j+'”, BUKAN “'+window._mintaBelum.materi+'” (materi itu belum dibuat).\n\nLanjut unduh “'+j+'”?');}catch(e){ok=true;}
  try{trk('cta',{k:ok?'unduhbedaok':'unduhbedabatal',m:window._mintaBelum.materi,a:j});}catch(e){}
  if(ok)window._unduhBedaOk=kunci;
  return ok;
}
/* Dipanggil saat server menolak generate karena jatah habis (GET perpustakaan
   maupun POST generate). Tutup layar proses, kunci tombol, buka tawaran paket. */
function jatahBlok(alasan,pesan){
  window._jatahHabis=alasan||'habis';
  catatMintaBelum();
  try{layarTutup(false);}catch(e){}
  var b=$('btnGo');if(b){b.disabled=false;b.textContent=' Lihat Paket Lengkap';}
  try{aturBarLantai();}catch(e){}
  /* Jangan jadikan penolakan kuota sebagai jalan buntu. Pengguna lama biasanya
     datang dengan layar form kosong, padahal modul pertamanya masih tersimpan
     di akun. Pulihkan modul itu lebih dahulu, baru tampilkan tawaran yang sama
     dengan momen sesudah unduh. Dengan begitu ia kembali melihat nilai yang
     sudah diterima (dan tombol unduh ulang), bukan hanya pesan penolakan. */
  var adaModul=(GKLAIM&&GKLAIM.dok)||($('hasil')&&$('hasil').style.display==='block');
  if(!adaModul&&GAKUN&&GAKUN.email&&GAKUN.tok){
    var g0=$('galat');if(g0){g0.style.display='block';g0.textContent=' Membuka kembali modul gratismu…';}
    gPost({op:'milikku',email:GAKUN.email,tok:GAKUN.tok}).then(function(x){
      if(!x||!x.ok||!x.k||!x.k.m)throw new Error('modul tidak ditemukan');
      var k=x.k;
      if(k.nm&&$('fNama'))$('fNama').value=k.nm;
      if(k.sek)window._sekPaksa=k.sek;
      if(k.wa&&!GAKUN.wa){GAKUN.wa=k.wa;try{simpanAkun();}catch(e){}}
      var p={jenjang:k.j||'',mapel:k.mp||'',kelas:k.k||'',materi:k.m};
      window._dariRak=true;
      layarBuka(k.nm||'Bapak/Ibu Guru',p,'Membuka kembali modul gratismu…');
      gBukaMilik(p,function(ok){
        try{layarTutup(false);}catch(e){}
        if(ok)setTimeout(function(){bukaTawaranHabis(alasan,pesan);},180);
        else bukaTawaranHabis(alasan,pesan);
      });
    }).catch(function(){
      if(g0){g0.style.display='block';g0.textContent=pesan||'Jatah modul gratis akunmu sudah terpakai.';}
      bukaTawaranHabis(alasan,pesan);
    });
    return;
  }
  if(!adaModul){var g=$('galat');if(g){g.style.display='block';g.textContent=pesan||'Jatah modul gratis perangkat ini sudah habis.';try{g.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}return;}
  /* Klaim lokal juga harus benar-benar digambar ulang. Sebelumnya keberadaan
     gKlaim dianggap cukup, sehingga #hasil tetap tersembunyi dan tawaran
     dipasang di dalam elemen yang tidak terlihat. */
  if(GKLAIM&&GKLAIM.dok&&(!$('hasil')||$('hasil').style.display!=='block')){
    var kp=GKLAIM.p||{};
    window._noscroll=true;
    render({p:null,dok:GKLAIM.dok,sampul:null,jumlah:{}},kp,GKLAIM.nama||'Bapak/Ibu Guru');
  }
  try{pasangPitaLama();}catch(e){}
  bukaTawaranHabis(alasan,pesan);
}
/* MODE ZOOM — hanya bila peramban memperbesar teks sendiri (batas huruf
   minimum / text zoom, lazim di peramban dalam aplikasi WA & Facebook).
   Huruf lembar biasa ±7px; peramban semacam itu memaksanya jauh lebih besar
   sementara kotaknya tetap, sehingga satu modul pecah menjadi puluhan lembar.
   Di mode ini lembar ditata selebar LEBAR_ZOOM (huruf ±25px, di atas batas
   minimum mana pun) lalu diperkecil dengan CSS zoom — batas minimum berlaku
   SEBELUM zoom, jadi tak lagi terpicu. Pembagian halaman tetap sebanding
   dengan cetakan (2,1% lebar). Peramban normal tidak memasuki mode ini. */
var LEBAR_ZOOM=1190;
function teksDiperbesar(){
  try{
    if(/[?&]tampil=zoom(&|$)/.test(location.search))return true;
    var sp=document.createElement('span');
    sp.style.cssText='position:absolute;visibility:hidden;font-size:5px;line-height:1;white-space:nowrap';
    sp.textContent='Xg';document.body.appendChild(sp);
    var h=sp.getBoundingClientRect().height;sp.parentNode.removeChild(sp);
    return h>6.2;
  }catch(e){return false;}
}
function ukurKertas(){
  var ks=document.querySelectorAll('#lembar > .kertas');
  var Z=document.body.classList.contains('lembar-zoom'),lemZ=$('lembar');
  var targetZ=Z&&lemZ?Math.max(120,(lemZ.clientWidth-36)*0.86):0;
  for(var i=0;i<ks.length;i++){
    if(Z){ks[i].style.width=LEBAR_ZOOM+'px';ks[i].style.zoom=(targetZ/LEBAR_ZOOM).toFixed(4);}
    var cw=Z?LEBAR_ZOOM:ks[i].clientWidth;
    // tinggi PASTI rasio A4 (1:1,4142) — isi berlebih dipindah paginasiA4(), bukan memanjangkan lembar
    var t=Math.round(cw*1.4142)+'px';
    // 2,1% lebar kertas ≈ Times New Roman 12pt pada A4 sungguhan — proporsi
    // hasil cetakan; sebelumnya 2,73% (12.5/458) terasa kebesaran
    ks[i].style.fontSize=(cw*0.021).toFixed(2)+'px';
    ks[i].style.height=t;
    if(ks[i].className.indexOf('sampul')>=0){
      var ct=ks[i].querySelector('.ct');
      if(ct){
        ct.style.fontSize=(cw*14/458).toFixed(2)+'px';
        // sebagian ornamen sampul berukuran px tetap; di lembar sempit isinya bisa
        // melebihi tinggi A4 → susutkan seisi sampul agar kotak nama tak terpotong
        ct.style.transform='';ct.style.transformOrigin='50% 0';
        var sh=ks[i].scrollHeight,hh=ks[i].clientHeight;
        ct.style.removeProperty('--ct-skala');
        if(sh>hh+2){ct.style.transform='scale('+(hh/sh).toFixed(3)+')';ct.style.setProperty('--ct-skala','scale('+(hh/sh).toFixed(3)+')');}
      }
    }
  }
}
/* ---- paginasi A4: tiap lembar persis satu halaman cetak ----
   Font ∝ lebar lembar, jadi tata letak dalam satuan em identik di semua lebar
   layar — pemisahan halaman yang dihitung sekali tetap sah saat jendela berubah. */
function buatLanjutan(k){
  var k2=document.createElement('div');
  k2.className=k.className;
  k2.style.cssText=k.style.cssText;
  var d=document.createElement('div');d.className='dok';
  // kop sekolah diulang di lembar lanjutan — seperti dokumen dinas sungguhan
  var kp=k.querySelector('.dok>.kop');
  if(kp)d.appendChild(kp.cloneNode(true));
  k2.appendChild(d);
  var no=k.querySelector('.nohal');
  if(no)k2.appendChild(no.cloneNode(true));
  k.parentNode.insertBefore(k2,k.nextSibling);
  return k2;
}
/* sisip elemen di AWAL isi lembar — tepat setelah kop bila lembar ber-kop */
function sisipAwal(dok,el){
  var f=dok.firstElementChild;
  var ref=(f&&(f.className||'').indexOf('kop')>=0)?f.nextSibling:dok.firstChild;
  dok.insertBefore(el,ref);
}
/* judul yang tak boleh yatim di kaki lembar: pita bagian, judul dokumen,
   dan paragraf pengantar berakhiran ":" (mis. "Tujuan Pembelajaran:") */
function judulYatim(el){
  if(!el)return false;
  if(/(^|\s)(band|doctitle)(\s|$)/.test(el.className||''))return true;
  return el.tagName==='P'&&/:\s*$/.test(el.textContent||'');
}
/* Dua tabel BERSEBELAHAN berkepala sama pada satu lembar selalu sisa
   pembelahan yang tak jadi terpakai: belahTabel memotong tabel agar muat di
   lembar ini, lalu rapatkanKertas menarik potongannya kembali ke lembar yang
   SAMA — dan potongan itu membawa barisan kepalanya sendiri. Akibatnya guru
   melihat satu tabel tahapan tercetak dua kali berkepala ganda dalam satu
   halaman. Cacat ini sudah lama ada, tetapi baru sering muncul setelah baris
   Kegiatan Awal memuat ice breaking sehingga tabelnya lebih tinggi.

   Hanya tabel dengan barisan kepala <th> yang disatukan, dan hanya bila
   kelasnya sama persis: tabel kunci-nilai (identitas) tidak punya <th> dan
   tabel dari bagian berbeda selalu dipisahkan pita atau paragraf. */
function kepalaTabel(t){
  var r=t.rows[0];
  return (r&&r.querySelector('th'))?r.textContent:null;
}
function satukanTabelKembar(){
  var lem=$('lembar');if(!lem)return;
  [].forEach.call(lem.querySelectorAll('.kertas .dok'),function(dok){
    var t=dok.firstElementChild,jaga=0;
    while(t&&jaga++<400){
      var n=t.nextElementSibling;
      var kp=(t.tagName==='TABLE')?kepalaTabel(t):null;
      if(kp!==null&&n&&n.tagName==='TABLE'&&n.className===t.className&&kepalaTabel(n)===kp){
        var badan=t.rows[t.rows.length-1].parentNode;
        while(n.rows.length>1)badan.appendChild(n.rows[1]); // baris kepala kembar dibuang
        n.remove();
        continue;                 // tetangga berikutnya bisa kembar juga
      }
      t=n;
    }
  });
}
function belahTabel(k,tb,dokLanjut,target){
  // pindahkan baris dari bawah ke tabel baru di lembar lanjutan; baris judul (th) diulang
  var adaTh=tb.rows.length&&tb.rows[0].querySelector('th');
  var tb2=tb.cloneNode(false);
  if(adaTh)tb2.appendChild(tb.rows[0].cloneNode(true));
  sisipAwal(dokLanjut,tb2);
  var ref=null,min=adaTh?2:1;
  while(k.scrollHeight>target+2&&tb.rows.length>min){
    var r=tb.rows[tb.rows.length-1];
    tb2.insertBefore(r,ref);ref=r;
  }
  if(!ref)tb2.remove(); // tak ada baris yang jadi pindah
}
function isiKertas(k){
  var dok=k.querySelector('.dok');if(!dok)return;
  var target=Math.round(k.clientWidth*1.4142);
  if(k.scrollHeight<=target+2)return;
  var lanjut=null;
  function dokL(){if(!lanjut)lanjut=buatLanjutan(k);return lanjut.querySelector('.dok');}
  var jaga=0;
  while(k.scrollHeight>target+2&&jaga++<80){
    var ch=dok.lastElementChild;if(!ch)break;
    var pertama=dok.firstElementChild;
    // tabel dibelah DI TEMPAT: baris yang muat tetap mengisi lembar ini,
    // sisanya mengalir ke lembar lanjutan — seperti hasil cetakan sungguhan
    var minB=(ch.tagName==='TABLE'&&ch.rows.length&&ch.rows[0].querySelector('th'))?2:1;
    if(ch.tagName==='TABLE'&&ch.rows.length>minB){
      belahTabel(k,ch,dokL(),target);
      if(k.scrollHeight<=target+2)break;
      sisipAwal(dokL(),ch); // sisa terkecil pun tak muat → pindah utuh
      continue;
    }
    var mentok=(ch===pertama)||(dok.children.length===2&&(pertama.className||'').indexOf('kop')>=0);
    if(mentok)break; // satu elemen non-tabel sendirian — dibiarkan (terserap margin bawah)
    sisipAwal(dokL(),ch);
  }
  // judul bagian / paragraf pengantar jangan yatim di kaki lembar
  if(lanjut){
    var jagaY=0;
    while(judulYatim(dok.lastElementChild)&&jagaY++<3)sisipAwal(lanjut.querySelector('.dok'),dok.lastElementChild);
  }
}
/* pas RAPAT: setelah pemecahan, lembar yang masih lega MENARIK isi lembar
   berikutnya sehingga dokumen mengalir seperti hasil ketikan Word — pita bagian
   baru boleh mulai di tengah halaman, tak ada lagi lembar yang separuh kosong.
   Sampul, halaman kunci, dan halaman Al-Qur'an (tata letak khusus) tidak diusik. */
function bolehRapat(k){return !!(k&&k.classList&&k.classList.contains('kertas'))&&!/sampul|kunci|qhal/.test(k.className);}
function rapatkanKertas(){
  var lem=$('lembar');if(!lem)return;
  var k=lem.firstElementChild,jagaL=0;
  while(k&&jagaL++<400){
    if(!bolehRapat(k)||!k.querySelector('.dok')){k=k.nextElementSibling;continue;}
    var dok=k.querySelector('.dok');
    var target=Math.round(k.clientWidth*1.4142);
    var penuhK=false,jagaB=0;
    while(!penuhK&&jagaB++<250){
      var k2=k.nextElementSibling;
      // lembar 'lepas' (LKPD, bahan ajar, bank soal — dibagikan terpisah ke siswa)
      // selalu mulai kertas baru: isinya tidak ditarik ke lembar sebelumnya,
      // selaras dengan page-break di berkas Word
      if(!bolehRapat(k2)||/lepas/.test(k2.className))break;
      var dok2=k2.querySelector('.dok');
      if(!dok2){k2.remove();continue;}
      // kop lembar sumber dilewati — tiap lembar tujuan sudah punya kop sendiri
      var b=dok2.firstElementChild;
      while(b&&(b.className||'').indexOf('kop')>=0)b=b.nextElementSibling;
      if(!b){k2.remove();continue;} // lembar sumber habis → dibuang, lanjut ke berikutnya
      dok.appendChild(b);
      if(k.scrollHeight<=target+2)continue; // muat utuh — tarik blok berikutnya
      // tak muat utuh: tabel dibelah (baris yang muat ikut naik), selainnya kembali
      var minB=(b.tagName==='TABLE'&&b.rows.length&&b.rows[0].querySelector('th'))?2:1;
      if(b.tagName==='TABLE'&&b.rows.length>minB){
        belahTabel(k,b,dok2,target);
        if(k.scrollHeight>target+2)sisipAwal(dok2,b); // satu baris pun tak muat
      }else sisipAwal(dok2,b);
      penuhK=true;
    }
    // judul bagian / paragraf pengantar jangan yatim di kaki lembar
    // (tidak didorong ke lembar 'lepas' — bagian lepas harus tetap bersih di puncak)
    var k3=k.nextElementSibling;
    if(bolehRapat(k3)&&!/lepas/.test(k3.className)){
      var d3=k3.querySelector('.dok'),jagaY=0;
      while(d3&&judulYatim(dok.lastElementChild)&&jagaY++<3)sisipAwal(d3,dok.lastElementChild);
    }
    k=k.nextElementSibling;
  }
}
function paginasiA4(){
  var lem=$('lembar');if(!lem)return;
  var el=lem.firstElementChild,jaga=0;
  while(el&&jaga++<200){
    var berikut=el.nextElementSibling;
    if(el.classList&&el.classList.contains('kertas')&&!/sampul|kunci/.test(el.className)){
      isiKertas(el);                    // bisa menyisipkan lembar lanjutan tepat setelahnya
      berikut=el.nextElementSibling;    // lembar lanjutan diproses pada putaran berikutnya
    }
    el=berikut;
  }
  rapatkanKertas(); // isi mengalir rapat — halaman berikutnya menambal ruang kosong
  satukanTabelKembar(); // sisa pembelahan yang kembali ke lembar yang sama disatukan lagi
  // nomor halaman ditulis ulang berurutan (sampul = halaman 1, tanpa nomor)
  var ks=lem.querySelectorAll('.kertas');
  for(var i=0;i<ks.length;i++){
    var f=ks[i].querySelector('.nohal');
    /* hanya simpul teks pertama — span .kakiSitus & tautannya tidak ikut diratakan */
    var tn=f&&f.firstChild;
    if(tn&&tn.nodeType===3)tn.nodeValue=tn.nodeValue.replace(/^Halaman\s+\S+/,'Halaman '+(i+1));
    else if(f)f.textContent=f.textContent.replace(/^Halaman\s+\S+/,'Halaman '+(i+1));
  }
}
window.addEventListener('resize',function(){
  if($('hasil').style.display!=='block')return;
  ukurKertas();
  // pembagian halaman dihitung pada lebar saat render; bila lebar berubah jauh
  // (putar layar / ubah jendela), render ulang agar paginasi pas lagi
  if(window._lastR&&Math.abs((window._lastW||innerWidth)-innerWidth)>60){
    window._lastW=innerWidth;window._noscroll=true;
    render(window._lastR.j,window._lastR.p,window._lastR.nama);
  }
});
document.addEventListener('DOMContentLoaded',function(){
  tampilLogoPrev();
  // pengguna lama yang sudah mengisi kop/logo: blok opsional dibuka otomatis
  try{if(LOGO_UP||YAYASAN||localStorage.getItem('cobaSek')){var ko=$('kopOpsi');if(ko)ko.open=true;}}catch(e){}
  var fy=$('fYayasan'); if(fy)fy.value=YAYASAN;
  tampilKopPrev();
  var v=$('viewer');
  if(v)v.addEventListener('scroll',function(){var h=$('vHint');if(h)h.style.display=this.scrollTop>30?'none':'';});
  // pendaratan dari halaman SEO (/modul/..., /modul-ajar/...): pratinjau materi
  // sudah dipilihkan agar guru langsung melihat borang terisi sesuai yang ia cari
  seoPrefill();
  /* Bukti sosial di hero — dipasang PALING AKHIR: ia hiasan kepercayaan, bukan
     bagian borang, jadi tidak boleh mendahului apa pun yang fungsional. */
  try{pasangBuktiHero();}catch(e){}
});

/* Pita sambutan pendaratan SEO. Halaman SEO menjanjikan "modul ini, ±1 menit";
   tanpa pita ini guru mendarat di hero umum dan hasil prefill justru berada di
   bagian borang yang masih meredup — tidak terbaca sebagai "sudah dipilihkan",
   dan janji tadi terasa tidak ditepati. Pita menyebut apa yang sudah terisi dan
   apa yang tersisa, lalu membawa layar ke borangnya. */
/* Melipat kelompok borang yang SUDAH terisi dari halaman SEO.

   Guru yang datang dari halaman SEO sudah memilih mapel, kelas, dan materinya
   di sana, lalu diberi janji "tinggal isi nama dan sekolah". Menampilkan ulang
   belasan kendali membuat janji itu terlihat bohong sejak layar pertama — dan
   borang yang terasa panjang adalah borang yang ditinggalkan.

   Hanya kelompok yang BENAR-BENAR terisi yang dilipat. Kolom wajib yang masih
   kosong (mis. semester untuk materi ketikan bebas) harus tetap terlihat —
   menyembunyikannya berarti guru diblokir oleh kolom yang tak dapat ia lihat.
   Tidak ada yang dibuang: tombol "Ubah" mengembalikan borang utuh. */
function seoLipat(){
  var pasang=[['grpJenjang','fInti'],['grpKelas','fKelas'],['grpMapel','fMapel'],
              ['grpSemester','fSemester'],['grpMateri','fMateri']];
  var terlipat=0;
  pasang.forEach(function(x){
    var g=$(x[0]),el=$(x[1]); if(!g||!el)return;
    var v=el.value||'';
    if(x[1]==='fMapel'&&v==='__lain__')v=(($('fMapelLain')||{}).value||'');
    if(x[1]==='fMateri'&&v==='__lain__')v=(($('fMateriLain')||{}).value||'');
    if(!v)return;
    /* bab bersubbab: "Materi dalam bab" masih wajib dipilih, jadi kolom materi
       tetap terlihat (di dalamnya kotak pilihan subbab) */
    if(x[0]==='grpMateri'){try{if(babSub()&&!SUB.k)return;}catch(e){}}
    g.classList.add('terlipat');terlipat++;
  });
  if(!terlipat)return 0;
  /* Penanda mode ringkas: dipakai CSS untuk melepas peredupan gerbang, dan
     dicabut lagi begitu guru menekan "Ubah" — di borang utuh gerbangnya kembali
     berguna. */
  document.body.classList.add('borangringkas');
  /* Modul gratis selalu 2 pertemuan — pilihan 1 dan 3–8 hanya milik pemegang paket,
     jadi ia dilipat kecuali pengunjungnya memang pembeli. */
  if(window._punyaPaket!==true){var pb=$('pboxPert');if(pb)pb.classList.add('terlipat');var pm=$('pboxModel');if(pm)pm.classList.add('terlipat');}
  var d=$('detilOpsi');if(d)d.removeAttribute('open');
  var b=$('btnGo');if(b)b.textContent='\uD83D\uDCE5 Unduh Modul Saya \u2014 GRATIS';
  return terlipat;
}
function seoBuka(){
  var n=document.querySelectorAll('.lipatseo.terlipat');
  for(var i=0;i<n.length;i++)n[i].classList.remove('terlipat');
  document.body.classList.remove('borangringkas');
  var u=$('seoUbah');if(u)u.style.display='none';
  trk('cta',{k:'seoubah'});
  try{$('grpMapel').scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
  return false;
}
function seoSambut(mp,k,mt,sem){
  var f=$('form'); if(!f||document.getElementById('seoSambut'))return;
  var judul=[mp||'',k?'Kelas '+k:'',mt||''].filter(Boolean).join(' \u00b7 ');
  if(!judul)return;
  var terlipat=seoLipat();
  var keping=[['Jenjang',$('fJenjang')&&$('fJenjang').value],['Mapel',mp],
    ['Kelas',k&&('Kelas '+k)],['Semester',sem&&('Semester '+sem)],['Materi',mt]]
    .filter(function(x){return x[1];})
    .map(function(x){return '<span>'+esc(x[1])+'</span>';}).join('');
  var kurang=[!sem?'semester':'',(function(){try{return (babSub()&&!SUB.k)?'materi dalam bab':'';}catch(e){return '';}})()].filter(Boolean);
  var d=document.createElement('div');
  d.id='seoSambut'; d.className='seosambut';
  d.innerHTML='<b>\uD83D\uDCD7 '+esc(judul)+'</b><span>'
    /* Jangan menyebut "halaman sebelumnya": sebagian pendatang tiba langsung
       dari ChatGPT atau tautan yang dibagikan, tidak pernah melihat halaman
       kita sebelumnya. Kalimat yang menyebut sesuatu yang tak pernah mereka
       lihat menimbulkan ragu persis di detik pertama. */
    +(terlipat?'Sudah kami isikan. ':'')
    +'Tinggal <b>nama Anda</b>, <b>status sekolah</b>, dan <b>nomor &amp; kota</b>'
    +(kurang.length?', serta pilih <b>'+kurang.join(', ')+'</b>':'')
    /* SIAPA YANG MENULIS MODULNYA, DISEBUT DI SINI.

       Halaman hub dahulu berbunyi "belum ada modulnya \u2014 ketuk untuk
       MENYUSUNNYA", sehingga sebagian guru menyeberang sambil mengira dialah
       yang harus mengarang isinya. Borang yang menyambutnya justru
       mengukuhkan dugaan itu: tampak seperti tempat mengetik modul, bukan
       tempat memesannya. Naskah hub sudah diperbaiki, tetapi yang tiba lewat
       tautan lama, tangkapan layar, atau bagikan WhatsApp tetap membawa
       dugaan tadi \u2014 jadi ia diluruskan sekali lagi di detik mendarat,
       dengan dua keterangan yang paling menentukan: mesinnya yang menulis,
       dan lamanya sekitar satu menit. */
    +' \u2014 sisanya <b>ditulis mesin \u00b11 menit</b>, langsung jadi Word + PDF <b>gratis</b> atas nama Anda.</span>'
    +(keping?'<div class="seoisi">'+keping+'</div>':'')
    +(terlipat?'<button type="button" id="seoUbah" class="seoubah" onclick="return seoBuka()">\u270e Ubah mapel / kelas / materi</button>':'');
  f.parentNode.insertBefore(d,f);
  setTimeout(function(){try{d.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}},60);
  trk('lihat',{t:'seosambut',lipat:terlipat,etalase:window._dariEtalase?1:0});
}

/* Prefill dari parameter URL (?jenjang=&mapel=&kelas=&semester=&materi=) yang
   dipakai tautan CTA halaman SEO yulianto.com. Hanya mengisi kolom yang ada &
   valid di borang; tanpa mengunci pilihan guru (tetap bisa diganti).

   Dulu fungsi ini menuntut jenjang+mapel+materi lengkap sekaligus, sehingga
   SELURUH pendaratan dari halaman hub (/modul-ajar/smp/ipa — yang memang tidak
   punya materi) tidak mendapat apa pun. Kini ia mengisi sebanyak yang diketahui. */
function seoPrefill(){
  try{
    var q=new URLSearchParams(location.search), terisi=false;
    var j=q.get('jenjang'), m=q.get('mapel'), k=q.get('kelas'), s=q.get('semester'), mt=q.get('materi');
    /* DATANG DARI HALAMAN SEO DENGAN JATAH GRATIS HABIS. Sebelum ini guru
       semacam itu tetap disodori tombol "GRATIS" di halaman SEO, menyeberang
       ke sini, mengisi delapan langkah borang, dan BARU di ujung diberi tahu
       jatahnya habis. Kini halaman SEO sudah tahu lebih dulu dan mengirimnya
       dengan tanda ini, jadi tawarannya terbuka di atas borang yang sudah
       terisi — bukan sesudah usahanya terbuang.
       Didaftarkan SEBELUM keluar-awal di bawah: CTA dari /modul-ajar tidak
       membawa jenjang/mapel/materi sama sekali, dan guru dari sana tetap
       berhak melihat tawarannya. */
    if(q.get('tawaran')==='paket'){
      setTimeout(function(){
        if(window._punyaPaket||window._akunAdmin===true)return;   // pembeli tidak ditawari lagi
        try{bukaTawaranHabis('seogratishabis');}catch(e){}
      },600);
    }
    /* DATANG DARI ETALASE PREMIUM halaman SEO (?etalase=1). Tombolnya tombol
       unduh GRATIS; penanda ini hanya untuk jejak, supaya /admin dapat melihat
       apakah etalase ikut menggerakkan guru. Sengaja TIDAK ada sapaan Premium
       di sini: borang adalah milik keputusan mengunduh gratis, dan menyebut
       Premium di atasnya bisa membuat guru ragu melanjutkan. */
    if(q.get('etalase')==='1')window._dariEtalase=true;
    /* NAMA DARI HALAMAN SEO. Guru menulisnya di kotak "Coba sendiri" dan
       melihatnya tercetak di sampul; di sini kolomnya sudah terisi. Profil
       akun yang dimuat belakangan tidak menimpanya (lihat _namaSeo). */
    var nmQ=(q.get('nama')||'').replace(/\s+/g,' ').trim().slice(0,80);
    if(nmQ&&$('fNama')){$('fNama').value=nmQ;window._namaSeo=nmQ;}
    /* WAKTU & JUMLAH MURID DARI HALAMAN SEO ("atur lembarnya", 23 Des 2026):
       JP mengisi pilihan yang sudah ada di borang; jumlah murid & halaman Buku Siswa ikut tercetak
       di identitas berkas (layar, PDF, Word). Tanpa keduanya tidak ada yang berubah. */
    var jpQ=String(q.get('jp')||'');
    if(jpQ&&$('fJP')&&[].some.call($('fJP').options,function(o){return o.value===jpQ;})){$('fJP').value=jpQ;try{tampilJP();}catch(e){}}
    var bkQ=String(q.get('buku')||'').replace(/\s+/g,' ').trim().slice(0,90);if(bkQ&&q.get('materi'))window._bukuSeo={m:q.get('materi').trim().toLowerCase(),t:bkQ};
    var mrQ=parseInt(q.get('murid'),10);if(mrQ>=1&&mrQ<=60)window._muridSeo=mrQ;
    if(!j&&!m&&!mt)return;
    /* Selama pemasangan tidak boleh ada kolom yang merebut fokus: pulihMateri()
       bisa jatuh ke "ketik sendiri", dan fokus otomatisnya melompatkan halaman
       ke tengah borang (memunculkan papan ketik di HP) tepat ketika guru baru
       mendarat dan belum membaca apa pun. */
    window._seoPasang=true;
    if(j&&$('fInti')){
      var ada=[].some.call($('fInti').options,function(o){return o.value===j;});
      if(ada){$('fInti').value=j;pilihInti();terisi=true;}
    }
    /* Status sekolah sengaja TIDAK dipilihkan otomatis. Dulu opsi pertama
       (Negeri) dipilih diam-diam: guru sekolah swasta mendapat kop "Negeri"
       tanpa pernah diberi tahu, dan pilihan diam-diam itu pula yang menyalakan
       gerbang tunggu-sek sehingga separuh bawah borang meredup sebelum guru
       sempat membaca apa pun. Biarkan alur memilih yang normal berjalan. */
    if(m){pulihMapel(m);}
    if(k&&$('fKelas')){var adaK=[].some.call($('fKelas').options,function(o){return o.value===k;});if(adaK)$('fKelas').value=k;}
    /* Semester tidak ada di tabel modul sehingga halaman SEO tak bisa
       mengirimnya; turunkan dari posisi materi di daftar setahun. */
    if(!s&&mt){try{s=semesterMateri($('fJenjang').value,$('fMapel').value,$('fKelas').value,mt);}catch(e){}}
    if(s&&$('fSemester')){var adaS=[].some.call($('fSemester').options,function(o){return String(o.value)===String(s);});if(adaS)$('fSemester').value=String(s);}
    /* Pendaratan dari halaman modul bab buku acuan: pilih bukunya dulu, supaya
       babnya ada di daftar dan tidak jatuh ke "ketik sendiri". */
    if(mt&&window.babBuku){try{var bb=window.babBuku($('fJenjang').value,$('fMapel').value,$('fKelas').value,mt);
      if(bb){aturBuku($('fJenjang').value,$('fMapel').value,$('fKelas').value);var sB=$('fBuku');if(sB){sB.value=bb.id;sB.setAttribute('data-sentuh','1');}}}catch(e){}}
    try{isiMateri();}catch(e){}
    if(mt){pulihMateri(mt);
      /* dari halaman SEO sebuah BAB: guru tetap memilih sendiri materi dalam bab */
      try{if(babSub()&&SUB.k==='semua'&&low(SUB.bab)===low(mt)){SUB.k='';isiSubbab();}}catch(e){}}
    try{tampilKopPrev();}catch(e){}
    /* UJI BORANG: pendatang SEO dengan materi jelas didaftarkan ke uji, lalu
       varian kilat mendapat kartu Kilat; varian lama tetap pita sambutan. */
    var bolehUji=terisi&&!!mt&&q.get('from')==='seo'&&!q.get('tawaran');
    if(bolehUji){try{borangDaftar();}catch(e){}}
    if(kilatBoleh(q,terisi,mt)){try{kilatPasang(m,k,mt,s);}catch(e){window._kilatAktif=false;document.body.classList.remove('kilat');try{seoSambut(m,k,mt,s);}catch(e2){}}}
    else if(q.get('siap')==='1'&&mt&&terisi&&q.get('from')==='seo'&&!q.get('tawaran')){
      try{rapiPasang(m,k,mt,s);}catch(e){window._seoRapi=false;document.body.classList.remove('seorapi');try{seoSambut(m,k,mt,s);}catch(e2){}}}
    else{try{seoSambut(m,k,mt,s);}catch(e){}}
    if(terisi)trk('seoprefill',{j:j,m:m||'',k:k||'',mt:mt||'',sem:s||'',hub:mt?0:1,etalase:window._dariEtalase?1:0});
    /* Guru dari halaman SEO mendarat dengan lima kolom sudah terisi. Hitungan
       sisanya harus terlihat SEKARANG, bukan menunggu ia menyentuh sesuatu. */
    try{sinkronLabelGo();}catch(e){}
  }catch(e){}
  finally{window._seoPasang=false;}
}

/* ===== JALUR KILAT (varian "kilat" uji BORANG_AB) ==============================
   Borangnya TETAP borang yang sama — kolom nama, status/yayasan, dan sekolah
   asli dipakai apa adanya, jadi kop, kurikulum, dan validasinya tidak bercabang.
   Yang berubah hanya susunannya untuk pendatang SEO yang materinya sudah jelas:
     · pita sambutan diganti kartu modul (sampul mini ikut nama & sekolah);
     · WhatsApp & email/Google diminta DI SINI, bukan di gerbang halaman hasil;
     · sesudah modul tampil, klaim berjalan sendiri (bukaOtomatisMember, cara
       yang sama dengan pembeli paket) sehingga halaman hasil lama terbuka penuh;
     · bilah kecil "Modulmu siap" diganti kepala "Modul Anda siap" + Unduh Word.
   Unduhnya tetap DIKETUK guru (tombol & kode unduh yang sama dengan borang
   lama) dan penawaran sesudah unduh tidak disentuh — supaya uji A/B membaca
   perbedaan borangnya saja. Semua perubahan dijaga window._kilatAktif. */
window._kilatAktif=false;
function kilatBoleh(q,terisi,mt){
  return BORANG_AB==='kilat'&&KILAT_AKTIF&&!!terisi&&!!mt&&q.get('from')==='seo'&&!q.get('tawaran');
}
function kilatSampulHtml(materi){
  var j=($('fJenjang')||{}).value||'',mad=/^(RA|MI|MTs|MA|MAK)$/i.test(j);
  var P=warnaJenjang(j,mad);
  if(GAYA==='merahputih')P={a:'#9b0f22',b:'#c8102e',c:'#f2c4c4',t:'#7a0c1b'};
  return '<div class="ksm">'+sampulSVG(GAYA,P)
    +'<div class="ksm-t" style="color:'+P.a+'"><span class="ksm-l">MODUL AJAR</span>'
    +'<b class="ksm-j">'+esc(materi)+'</b>'
    +'<span class="ksm-k"><i class="ksm-n">nama Anda</i><i class="ksm-s">sekolah Anda</i></span></div></div>';
}
function kilatPasang(mp,k,mt,sem){
  if(window._kilatAktif)return;
  window._kilatAktif=true;
  document.body.classList.add('kilat','seorapi');
  try{seoLipat();}catch(e){}
  var f=$('form'),w=f&&f.parentNode;if(!f||!w)return;
  /* bilah atas */
  var atas=document.createElement('div');atas.id='kilatAtas';
  atas.innerHTML='<span class="mrk">yulianto<i>.com</i></span><span>Langkah 2 dari 2</span>';
  w.insertBefore(atas,w.firstChild);
  /* kartu modul */
  var jen=(($('fJenjang')||{}).selectedOptions||[])[0];
  var jl=jen?jen.text.trim().split(' ')[0]:'';
  var kp=document.createElement('div');kp.id='kilatKepala';
  kp.innerHTML='<div class="kj"><span class="ok">✓ Pilih modul</span><i></i><span class="kini">② Isi profil</span><i></i><span>③ Unduh</span></div>'
    +(diWebview()?'<div class="kwv"> <span><b>Anda membuka lewat aplikasi (Facebook/Instagram).</b> Isi profil seperti biasa — saat mengunduh, berkasnya kami pindahkan ke Chrome supaya bisa tersimpan. Isian Anda ikut terbawa.</span></div>':'')
    +'<div class="kmod"><div class="ktb" id="kilatSampul">'+kilatSampulHtml(mt)+'</div>'
    +'<div class="ktx"><div class="kal">Modul Ajar '+esc(mp||'')+(k?' · Kelas '+esc(k):'')+'</div>'
    +'<h2>'+esc(mt)+'</h2>'
    +'<div class="kmt">'+[jl,sem?'Semester '+esc(sem):'','Word + PDF'].filter(Boolean).join(' · ')+'</div>'
    +'<span class="kgr">GRATIS</span><a href="#" onclick="return kilatGanti()">✎ ganti materi</a></div></div>';
  w.insertBefore(kp,f);
  /* judul kartu profil + ringkasan guru lama */
  var jd=document.createElement('div');jd.id='kProfJudul';
  jd.innerHTML='<b> Profil Anda</b><small>WAJIB</small><p>Nama &amp; sekolah tercetak di sampul &amp; kop. Isi sekali, tersimpan untuk modul berikutnya.</p>';
  f.insertBefore(jd,f.firstChild);
  var rk=document.createElement('div');rk.id='kilatRingkas';
  rk.innerHTML='<span class="ik">✓</span><div class="tx" id="kRingkasIsi"></div><a href="#" onclick="return kilatUbah()">✎ ubah</a>';
  f.insertBefore(rk,jd.nextSibling);
  /* kolom kop + WA + email, disisipkan sesudah kolom sekolah */
  /* sesudah pratinjau kop lama (kopPrev: "Tercetak di kop & sampul") */
  var sh=$('kopPrev')||$('sekHint')||document.querySelector('#form .sekwrap');
  var tambah=document.createElement('div');tambah.id='kilatTambah';
  var akunMasuk=!!(GAKUN&&GAKUN.email&&GAKUN.tok);
  tambah.innerHTML='<label for="kWa">No. WhatsApp aktif</label>'
    +'<input id="kWa" inputmode="tel" autocomplete="tel" placeholder="0812xxxxxxxx" value="'+esc(GAKUN.wa||'')+'">'
    +'<label>Email <span style="font-weight:400;color:#7a8a80">— untuk membuka modul Anda lagi</span></label>'
    +'<div id="kEmailWrap">'
    +'<div id="kAkun"'+(akunMasuk?'':' hidden')+'>✓ <b id="kAkunEm">'+esc(GAKUN.email||'')+'</b> <a href="#" onclick="return kilatGantiEmail()">ganti</a></div>'
    +'<div id="kMasuk"'+(akunMasuk?' hidden':'')+'>'
    +'<div id="kGoogleWrap" style="display:none"><div id="kBtnG"></div><div class="katau">atau ketik email</div></div>'
    +'<input id="kEmail" type="email" autocomplete="email" placeholder="nama@gmail.com" value="'+esc((!akunMasuk&&GAKUN.email)||'')+'">'
    +'</div><div id="kEmailInfo" class="kinfo"></div></div>'
    +'<p class="kaman"> Nomor &amp; email tidak tercetak di modul. Dipakai untuk membuka modul Anda lagi &amp; bantuan bila berkasnya bermasalah.</p>';
  if(sh&&sh.parentNode===f)f.insertBefore(tambah,sh.nextSibling);else f.insertBefore(tambah,$('btnGo'));
  /* tanda kolom profil (untuk ringkasan guru lama) */
  var tanda=true;
  [].forEach.call(f.children,function(el){
    if(el.id==='kProfJudul'||el.id==='kilatRingkas')return;
    if(el.id==='btnGo')tanda=false;
    if(tanda)el.classList.add('kprof');
  });
  /* kepala halaman hasil */
  var gs=$('gsCepat');
  if(gs){var ks=document.createElement('div');ks.id='kilatSiap';
    ks.innerHTML='<div class="ksj"><span class="ksb">✓</span><div><b>Modul Anda siap</b><span id="ksAtas"></span></div></div>'
      +'<button type="button" class="ksw" onclick="trk(\'cta\',{k:\'kilatword\'});unduhWord(this)"> Unduh Word<small>ber-kop sekolah · bisa diedit</small></button>'
      +'<button type="button" class="ksp" onclick="trk(\'cta\',{k:\'kilatpdf\'});unduhPdf()"> Simpan PDF<small>untuk dicetak atau dikirim ke kepala sekolah</small></button>';
    gs.parentNode.insertBefore(ks,gs);
    if(window._lastR){try{kilatSiapIsi(window._lastR.nama);}catch(e){}}}
  /* pendengar */
  ['fNama','fSekolah','kEmail'].forEach(function(id){var e=$(id);if(e)e.addEventListener('input',kilatSegar);});
  var kw=$('kWa');if(kw)kw.addEventListener('input',function(){var d=waSah(kw.value||'');GAKUN.wa=d||'';try{simpanAkun();}catch(e){}kilatSegar();});
  var sub=document.querySelector('#form .sub');if(sub){sub.setAttribute('data-asli',sub.innerHTML);sub.innerHTML='Modul langsung terbuka penuh · tanpa isi ulang · tanpa bayar apa pun';}
  try{gInitGoogle('kGoogleWrap','kBtnG');}catch(e){}
  kilatSegar();
  trk('lihat',{t:'kilat'});
  /* guru lama: profil lengkap sejak awal → tampil satu baris + tombol */
  Promise.resolve(window._profilAkunSiap).then(function(){setTimeout(kilatRingkasCek,350);},function(){setTimeout(kilatRingkasCek,350);});
  setTimeout(function(){try{kp.scrollIntoView({block:'start'});}catch(e){}},60);
}
/* ===== BORANG LAMA, DIRAPIKAN UNTUK PENDATANG SEO (modul sudah jadi) =====
   Halaman SEO berjanji "unduh"; yang menyambut adalah borang. Dulu yang
   tampil di layar pertama justru hero umum /modul, dan pita sambutannya
   berkata "sisanya ditulis mesin ±1 menit" — padahal guru baru saja melihat
   11 lembar modul yang SUDAH jadi. Di sini: wajah yang sama dengan halaman SEO
   (tema Ceria), kartu modul + sampul mini berlabel "SUDAH JADI", dan peta
   langkah yang sama dengan halaman SEO: Pilih modul ✓ → ① Nama & sekolah →
   ② Unduh. Isian dan urutannya TIDAK berubah: nama & sekolah di sini, email
   & WhatsApp tetap sesudah modul tampil (pilihan pemilik 1 Okt 2026). Hanya
   untuk tautan halaman modul (?siap=1); materi "belum tersedia" tetap memakai
   pita sambutan lama, karena di sana modulnya memang ditulis mesin. */
window._seoRapi=false;
/* UJI BORANG SEO (pemilik, 3 Des 2026): guru dari halaman modul (siap=1)
   dibagi 50:50 — 'lama' borang seperti biasa, 'baru' borang ringkas dengan
   alasan mengisi + angka asli. Varian ikut di setiap jejak (meta.brg) dan
   dibaca /admin op=abborangseo. BRG_SEO_UJI=false → semua 'baru'. */
/* UJI DIHENTIKAN (pemilik, 3 Des 2026: "jangan pakai uji testing, langsung
   ganti pakai yang baru") — semua guru mendapat borang baru; pengunjung lama
   di varian 'lama' ikut dipindah. true = uji 50:50 lagi. */
var BRG_SEO_UJI=false;
function brgSeoVarian(){
  if(!BRG_SEO_UJI){try{localStorage.setItem('brgSeoAB','baru');}catch(e){}return 'baru';}
  try{var v=localStorage.getItem('brgSeoAB');if(v!=='baru'&&v!=='lama'){v=Math.random()<.5?'baru':'lama';localStorage.setItem('brgSeoAB',v);}return v;}catch(e){return 'lama';}
}
/* Angka ASLI saja: guru = email unik yang pernah mengambil modul; unduhan =
   modul diunduh sejak yulianto berdiri (perangkat + materi unik). Tiap kotak
   hanya tampil bila angkanya ≥ BUKTI_MIN_GURU (500). */
function brgBuktiIsi(){
  jumlahGuru().then(function(n){
    var el=$('brgBukti');if(!el)return;
    var u=window._jumlahUnduhLive,h='';
    if(Number.isFinite(n)&&n>=BUKTI_MIN_GURU)h+='<span class="bb-c"><i>‍</i><span><b>'+Number(n).toLocaleString('id-ID')+'</b><small>guru memakai</small></span></span>';
    if(Number.isFinite(u)&&u>=BUKTI_MIN_GURU)h+='<span class="bb-c"><i class="u"></i><span><b>'+Number(u).toLocaleString('id-ID')+'</b><small>modul diunduh</small></span></span>';
    el.innerHTML=h;
  });
}
function kedipWajib(){
  if(!window._seoRapi)return;
  var mau=[];
  try{kurangIsian().forEach(function(x){
    if(x.kunci==='nama'||x.kunci==='status')mau.push(x.el);
    else if(x.kunci==='sekolah'&&x.el)mau.push(x.el.closest('.sekwrap')||x.el);
  });}catch(e){}
  var lama=document.querySelectorAll('.kedipWajib');
  for(var i=0;i<lama.length;i++)if(mau.indexOf(lama[i])<0)lama[i].classList.remove('kedipWajib');
  mau.forEach(function(el){if(el)el.classList.add('kedipWajib');});
}
function rapiPasang(mp,k,mt,sem){
  if(window._seoRapi||window._kilatAktif)return;
  var f=$('form'),w=f&&f.parentNode;if(!f||!w)return;
  window._seoRapi=true;
  document.body.classList.add('seorapi');
  try{seoLipat();}catch(e){}
  var atas=document.createElement('div');atas.id='kilatAtas';
  atas.innerHTML='<span class="mrk">yulianto<i>.com</i></span><span>Langkah 1 dari 2</span>';
  w.insertBefore(atas,w.firstChild);
  var jen=(($('fJenjang')||{}).selectedOptions||[])[0];
  var jl=jen?jen.text.trim().split(' ')[0]:'';
  var kp=document.createElement('div');kp.id='kilatKepala';
  kp.innerHTML='<div class="kj"><span class="ok">✓ Pilih modul</span><i></i><span class="kini">① Nama &amp; sekolah</span><i></i><span>② Unduh</span></div>'
    +'<div class="kmod"><div class="ktb" id="kilatSampul">'+kilatSampulHtml(mt)+'</div>'
    +'<div class="ktx"><div class="kal">Modul Ajar '+esc(mp||'')+(k?' · Kelas '+esc(k):'')+'</div>'
    +'<h2>'+esc(mt)+'</h2>'
    +'<div class="kmt">'+[jl,sem?'Semester '+esc(sem):'','Word + PDF'].filter(Boolean).join(' · ')+'</div>'
    +'<span class="kgr siap">✓ SUDAH JADI · GRATIS</span><a href="#" onclick="return rapiGanti()">✎ ganti</a></div></div>';
  w.insertBefore(kp,f);
  var jd=document.createElement('div');jd.id='kProfJudul';
  var brg=brgSeoVarian();
  if(brg==='baru'){
    document.body.classList.add('brgbaru');
    jd.innerHTML='<span class="bb-h">️ Isi 3 kolom, nama Anda langsung tercetak di modul</span>'
      +'<div class="bb-kn"><b>Kenapa diisi dulu?</b> Supaya sampul, kop sekolah &amp; lembar pengesahan langsung atas nama Anda. Tinggal cetak, tak perlu edit Word.</div>'
      +'<div class="bb-bukti" id="brgBukti"></div>';
  }else jd.innerHTML='<b>️ Untuk kop &amp; sampul modul Anda</b><p>Modulnya sudah jadi. Kami hanya perlu nama &amp; sekolah untuk dicetak.</p>';
  f.insertBefore(jd,f.firstChild);
  if(brg==='baru'){
    var bl=document.createElement('button');bl.type='button';bl.id='brgLanjut';
    bl.textContent='️ Atur lebih lanjut (opsional) ▾';
    bl.onclick=function(){document.body.classList.add('brglanjut');trk('cta',{k:'brglanjut'});};
    var gb=$('btnGo');if(gb&&gb.parentNode===f)f.insertBefore(bl,gb);else f.appendChild(bl);
    try{brgBuktiIsi();}catch(e){}
  }
  var nt=document.createElement('div');nt.id='rapiNanti';
  nt.innerHTML='<span></span><span>Sesudah ini modul Anda tampil dengan nama &amp; kop terpasang. Untuk mengunduh, cukup masuk dengan <b>email atau Google</b> + <b>nomor WhatsApp</b>.</span>';
  var bg=$('btnGo');if(bg&&bg.parentNode===f)f.insertBefore(nt,bg.nextSibling);
  var bf=$('barForm');
  if(bf){var fb=bf.querySelector('button'),fs=bf.querySelector('.bsub2');
    if(fb)fb.textContent='Lanjut — Pasang Nama di Modul →';
    if(fs)fs.textContent='langkah 1 dari 2 · berikutnya unduh Word + PDF';}
  ['fNama','fSekolah'].forEach(function(id){var e=$(id);if(e)e.addEventListener('input',rapiSegar);});
  f.addEventListener('input',function(){setTimeout(kedipWajib,0);});f.addEventListener('click',function(){setTimeout(kedipWajib,0);});
  setTimeout(kedipWajib,0);
  rapiSegar();
  try{sinkronLabelGo();}catch(e){}
  /* Jejak lama tetap dikirim supaya corong admin ("pita sambutan terlihat")
     tetap terbaca; rapi:1 membedakan wajah barunya. */
  trk('lihat',{t:'seosambut',rapi:1,etalase:window._dariEtalase?1:0,brg:brg});
  setTimeout(function(){try{kp.scrollIntoView({block:'start'});}catch(e){}},60);
}
function rapiSegar(){
  if(!window._seoRapi)return;
  var sek='';try{sek=sekolahLengkap()||'';}catch(e){}
  var nm=(($('fNama')||{}).value||'').trim();
  var ks=$('kilatSampul');
  if(ks){var a=ks.querySelector('.ksm-n'),b=ks.querySelector('.ksm-s');
    if(a){a.textContent=nm||'nama Anda';a.classList.toggle('isi',!!nm);}
    if(b){b.textContent=sek||'sekolah Anda';b.classList.toggle('isi',!!sek);}}
}
function rapiGanti(){trk('cta',{k:'rapiganti'});try{seoBuka();}catch(e){}return false;}
function kilatEmailSah(){
  if(GAKUN&&GAKUN.email&&GAKUN.tok)return true;
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((($('kEmail')||{}).value||'').trim());
}
function kilatSegar(){
  if(!window._kilatAktif)return;
  var sek='';try{sek=sekolahLengkap()||'';}catch(e){}
  var nm=(($('fNama')||{}).value||'').trim();
  var ks=$('kilatSampul');
  if(ks){var a=ks.querySelector('.ksm-n'),b=ks.querySelector('.ksm-s');
    if(a){a.textContent=nm||'nama Anda';a.classList.toggle('isi',!!nm);}
    if(b){b.textContent=sek||'sekolah Anda';b.classList.toggle('isi',!!sek);}}
  var kw=$('kWa');if(kw)kw.classList.toggle('sah',!!waSah(kw.value||''));
  var ke=$('kEmail');if(ke)ke.classList.toggle('sah',kilatEmailSah());
  var masuk=!!(GAKUN&&GAKUN.email&&GAKUN.tok);
  var ka=$('kAkun'),km=$('kMasuk');
  if(ka)ka.hidden=!masuk;if(km)km.hidden=masuk;
  var ke2=$('kAkunEm');if(ke2)ke2.textContent=GAKUN.email||'';
  try{sinkronLabelGo();}catch(e){}
}
/* Simpan isian kartu ke akun sebelum mulai(): klaim membaca GAKUN. */
function kilatSimpanAkun(){
  var wa=waSah((($('kWa')||{}).value)||'');if(wa)GAKUN.wa=wa;
  if(!(GAKUN.email&&GAKUN.tok)){
    var em=(($('kEmail')||{}).value||'').trim().toLowerCase();
    if(em&&window.EmailBenar){em=EmailBenar.periksa(em);try{$('kEmail').value=em;}catch(e){}}   // salah ketik domain
    if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))GAKUN.email=em;
  }
  try{simpanAkun();}catch(e){}
}
function kilatRingkasCek(){
  if(!window._kilatAktif||window._kilatRingkasDicek)return;
  window._kilatRingkasDicek=true;
  var kr=[];try{kr=kurangIsian();}catch(e){kr=[1];}
  if(kr.length)return;
  var sek='';try{sek=sekolahLengkap()||'';}catch(e){}
  var wa=String(GAKUN.wa||'').replace(/^62/,'0');
  $('kRingkasIsi').innerHTML='<b>'+esc((($('fNama')||{}).value||'').trim())+'</b><span>'+esc(sek)+'</span>'
    +'<span>'+esc(wa.slice(0,4)+'-'+wa.slice(4,8)+'-'+wa.slice(8))+' · '+esc(GAKUN.email||(($('kEmail')||{}).value||''))+'</span>';
  document.body.classList.add('kilat-siap');
  trk('lihat',{t:'kilatringkas'});
}
function kilatUbah(){document.body.classList.remove('kilat-siap');trk('cta',{k:'kilatubah'});return false;}
function kilatGanti(){trk('cta',{k:'kilatganti'});try{seoBuka();}catch(e){}return false;}
function kilatGantiEmail(){
  GAKUN.email='';GAKUN.tok='';try{simpanAkun();}catch(e){}
  trk('cta',{k:'kilatgantiemail'});kilatSegar();
  try{$('kEmail').value='';$('kEmail').focus();}catch(e){}
  return false;
}
function kilatSiapIsi(nama){
  var a=$('ksAtas');if(!a)return;
  var sek='';try{sek=sekolahLengkap()||'';}catch(e){}
  a.textContent='atas nama '+(nama||'')+(sek?' · '+sek:'');
}

function logoSrc(muh,mad){
  // logo instansi resmi: Muhammadiyah → Dikdasmen · madrasah → Kemenag · umum → Tut Wuri
  return muh?'/img/logo-dikdasmen.png':(mad?'/img/logo-kemenag.png':'/img/logo-twh.png');
}
var LOGO_UP=(function(){try{return localStorage.getItem('logoSek')||'';}catch(e){return '';}})();
var YAYASAN=(function(){try{return localStorage.getItem('yysSek')||'';}catch(e){return '';}})();
var _yysT=null;
function simpanYayasan(){
  YAYASAN=($('fYayasan').value||'').trim();
  try{localStorage.setItem('yysSek',YAYASAN);}catch(e){}
  if(window._lastR){clearTimeout(_yysT);_yysT=setTimeout(function(){window._noscroll=true;render(window._lastR.j,window._lastR.p,window._lastR.nama);},600);}
}
function logoAkhir(muh,mad){
  var st=stSek();
  /* Logo yang sengaja disimpan di Profil adalah pilihan kanonis pemilik akun,
     termasuk sekolah negeri/madrasah. Sebelumnya hanya sekolah berstatus
     swasta yang memakainya sehingga perubahan logo profil terlihat di Member
     Area tetapi kop modul tetap menampilkan logo bawaan. */
  if(LOGO_UP)return LOGO_UP;
  var lgK=kopGenerator().logo; if(lgK)return lgK;   // logo dari Generator Kop Surat
  if(st==='a')return '/img/logo-aisyiyah.png';
  var o=$('fJenjang').selectedOptions[0], lg=o&&o.getAttribute('data-lg');
  if(lg)return lg;
  return logoSrc(muh,mad);
}
function muatLogo(inp){
  var f=inp.files&&inp.files[0]; if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    var img=new Image();
    img.onload=function(){
      var k=Math.min(1,180/Math.max(img.width,img.height));
      var c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(img.width*k)); c.height=Math.max(1,Math.round(img.height*k));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      LOGO_UP=c.toDataURL('image/png');
      try{localStorage.setItem('logoSek',LOGO_UP);}catch(e){}
      tampilLogoPrev();
      simpanLogoAkun(LOGO_UP);
      if(window._lastR){window._noscroll=true;render(window._lastR.j,window._lastR.p,window._lastR.nama);}
    };
    img.src=rd.result;
  };
  rd.readAsDataURL(f);
}
/* Logo borang ikut ditulis ke profil akun (op logoprofil). Tanpa ini,
   terapkanProfilAkun() menimpa logo unggahan dengan logo profil yang masih
   kosong setiap kali halaman dibuka ulang — kop kembali ke logo bawaan. */
function simpanLogoAkun(logo){
  if(!(window.GAKUN&&GAKUN.email&&GAKUN.tok))return;
  var c=$('logoCatat');if(c)c.textContent=' Menyimpan logo ke akun…';
  fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({op:'logoprofil',email:GAKUN.email,tok:GAKUN.tok,logo:logo||''})})
   .then(function(r){return r.json()}).then(function(j){
     if(c)c.textContent=(j&&j.ok)?(logo?' Logo tersimpan di akun — ikut dipakai di Member Area & perangkat lain.':'Logo dihapus dari akun.'):'️ Logo belum tersimpan ke akun — tetap terpakai di perangkat ini.';
   }).catch(function(){if(c)c.textContent='️ Logo belum tersimpan ke akun — tetap terpakai di perangkat ini.';});
}
function hapusLogo(){
  LOGO_UP='';try{localStorage.removeItem('logoSek');}catch(e){}
  simpanLogoAkun('');
  var fl=$('fLogo'); if(fl)fl.value='';
  tampilLogoPrev();
  if(window._lastR){window._noscroll=true;render(window._lastR.j,window._lastR.p,window._lastR.nama);}
}
function tampilLogoPrev(){
  var i=$('logoPrev'),b=$('logoHapus');
  if(!i)return;
  if(LOGO_UP){i.src=LOGO_UP;i.style.display='';b.style.display='';}
  else{i.style.display='none';b.style.display='none';}
}
/* logo persegi (NU / Ma'arif) tidak dipaksa masuk lingkaran emas — tampil apa
   adanya di atas keping putih; logo bundar (Muhammadiyah, Tut Wuri, dsb.) tetap
   memakai lingkaran berbingkai */
function logoKotak(src){return /logo-(nu|maarif)\.png$/.test(src||'');}
function logoSampul(muh,mad){
  var src=logoAkhir(muh,mad);
  if(logoKotak(src))return '<span class="clgflat"><img src="'+src+'" alt="logo"></span>';
  return '<span class="clg"><img src="'+src+'" alt="logo"></span>';
}

window._pakaiKop=true;
function pilihModeKop(pakai){
  pakai=pakai!==false;
  if(window._pakaiKop===pakai)return;
  window._pakaiKop=pakai;
  var ya=$('modeKopYa'),tidak=$('modeKopTidak');
  if(ya){ya.classList.toggle('on',pakai);ya.setAttribute('aria-pressed',pakai?'true':'false');}
  if(tidak){tidak.classList.toggle('on',!pakai);tidak.setAttribute('aria-pressed',pakai?'false':'true');}
  try{trk('formatkop',{v:pakai?'berkop':'tanpa'});}catch(e){}
  if(window._lastR){
    window._noscroll=true;
    render(window._lastR.j,window._lastR.p,window._lastR.nama);
    // Pilihan format adalah kontrol pratinjau: tampilkan halaman isi agar
    // perbedaannya langsung terlihat, bukan menyisakan pengguna di sampul.
    document.body.classList.remove('lipat');
    var buka=$('bukaLembar');if(buka)buka.style.display='none';
  }
}
function sinkronModeKop(){
  var pakai=window._pakaiKop!==false,ya=$('modeKopYa'),tidak=$('modeKopTidak');
  if(ya){ya.classList.toggle('on',pakai);ya.setAttribute('aria-pressed',pakai?'true':'false');}
  if(tidak){tidak.classList.toggle('on',!pakai);tidak.setAttribute('aria-pressed',pakai?'false':'true');}
}
/* Satu entri riwayat untuk layar hasil, supaya Back memulangkan ke borang.
   Hanya sesudah guru mengetuk sesuatu di halaman ini: hasil yang terbuka
   sendiri (hasil kemarin, tautan ?tawaran=paket) tidak menambah apa pun, jadi
   Back langsung kembali ke halaman asalnya. `lapis` = lembar yang dibuka
   dengan ketukan saat entri itu sudah terpakai. */
var _pernahKetuk=false;
['pointerdown','touchstart','keydown'].forEach(function(e){document.addEventListener(e,function(){_pernahKetuk=true;},{capture:true,passive:true});});
function entriHasil(lapis){
  try{
    if(!_pernahKetuk||(history.state&&history.state.c===1))return;
    if(lapis&&($('hasil').style.display!=='block'||(navigator.userActivation&&!navigator.userActivation.isActive)))return;
    history.pushState({c:1},'');
  }catch(e){}
}
/* Kartu di atas borang sesudah guru meninggalkan layar hasil: modulnya masih
   ada dan satu ketukan jauhnya. */
function tampilModulJadi(on){
  var k=$('modulJadi'),R=window._lastR;if(!k)return;
  if(!on||!R||!R.p||!R.p.materi){k.hidden=true;return;}
  $('mjJudul').textContent=R.p.materi;k.hidden=false;
}
function bukaModulJadi(){
  var R=window._lastR;if(!R)return;
  trk('cta',{k:'moduljadi'});render(R.j,R.p,R.nama);
}
function render(j,p,nama){
  window._pRender=p;
  if(j&&j.perbaikan)catatInfoPb(p,j.perbaikan);   // mapel modul yang sedang tampil (ikon kepala LKPD)
  try{cekModelHasil(j);}catch(e){}
  /* warna jenjang untuk gambar (gambar-modul.js) & nomor/garis jawaban lembar */
  try{var TJ=window.GambarModul&&GambarModul.aturTema?GambarModul.aturTema(p&&p.jenjang):null;
    document.body.style.setProperty('--gaksen',TJ?TJ.garis:'#2f5d2e');document.body.style.setProperty('--gmuda',TJ?TJ.muda:'#eef2f0');}catch(e){}
  sinkronModeKop();
  // mode PENUH: dok lengkap dari klaim gratis (j.dok) atau klaim tersimpan yang cocok
  var dokF=(j&&j.dok)||(klaimSesuai(j,p)?GKLAIM.dok:null)||null;
  var penuh=!!dokF;window._penuhMode=penuh;
  setTimeout(function(){try{bannerLengkap();}catch(e){}},0);
  document.body.classList.toggle('hasil-penuh',penuh);
  if(window._kilatAktif){try{kilatSiapIsi(nama);}catch(e){}}
  try{tampilPasang();}catch(e){}
  /* Lebar lembar di mode geser berbeda (86%), jadi kelasnya wajib terpasang
     sebelum ukurKertas() & paginasiA4() mengukur. Pratinjau (belum klaim) ikut
     digeser: tanpa itu guru harus menggulir belasan lembar A4 ke bawah sebelum
     sampai halaman kunci, dan kartu ajakan di kaki lembar nyaris tak terlihat. */
  document.body.classList.toggle('lembar-geser',geserAktif());
  document.body.classList.toggle('lembar-gulir',geserAktif()&&modeGulir());
  if(penuh&&!window._abDicatat){window._abDicatat=1;try{trk('lihat',{t:'hasilab',v:varianHasil()});}catch(e){}}
  if(!penuh&&!window._prDicatat){window._prDicatat=1;try{trk('lihat',{t:'pratinjauv',v:varianHasil()});}catch(e){}}
  sinkronGsCepat(penuh);
  document.body.classList.toggle('lembar-zoom',document.body.classList.contains('lembar-geser')&&teksDiperbesar());
  var d=penuh?dokF:j.p,n=j.jumlah||{},mad=/^(RA|MI|MTs|MA|MAK)$/i.test(p.jenjang);
  var sek=sekolahLengkap();
  var muh=/muhammadiyah/i.test(sek);
  var muhK=muh&&mapelIsmuba(p.mapel,mad);   // label ISMUBA hanya mapel ISMUBA
  var sit=isIT();
  var nuS=/aswaja|ke-?nu-?an/i.test(p.mapel||'');
  var kes=/^paket\s/i.test(p.jenjang||''); // pendidikan kesetaraan (PKBM/SKB)
  var slb=isSLB(p.jenjang); // pendidikan khusus (SLB)
  var kur=slb?'Kurikulum Merdeka Pendidikan Khusus · Pembelajaran Mendalam':kes?'Kurikulum Merdeka Pendidikan Kesetaraan · Pembelajaran Mendalam':(muhK?(mad?'Kurikulum Berbasis Cinta · ISMUBA · Pembelajaran Mendalam':'Kurikulum ISMUBA · Pembelajaran Mendalam'):(mad?'Kurikulum Berbasis Cinta · Pembelajaran Mendalam':(nuS?'Kurikulum Merdeka (Kekhasan NU — LP Ma\u2019arif) · Pembelajaran Mendalam':(sit?'Kurikulum Merdeka (Kekhasan SIT) · Pembelajaran Mendalam':'Kurikulum Merdeka · Pembelajaran Mendalam'))));
  kur=aturanTA(p).kur(kur);
  var ta=taPilih();
  var stK=stSek();
  /* BARIS INSTANSI (pemilik, 11 Nov 2026): urutan bersama kop-instansi.js —
     sama persis dengan kop soal, Prota, ATP & Jurnal di Member Area.
     Isian "Instansi di kop" (Profil / tombol "️ Instansi kop") menang. */
  var kI=kopInstansi(),k1='',k1b='';
  var wil=window._profilWil;if(!wil){try{wil=JSON.parse(localStorage.getItem('profilWil')||'null');}catch(e){wil=null;}}
  var yys=(function(){var o=$('fJenjang').selectedOptions[0];return YAYASAN||(o&&o.getAttribute('data-yys'))||'';})();
  var bK=window.kopBarisBersama?kopBarisBersama({kop1:kI[0],kop2:kI[1],status:muh?'m':stK,yayasan:yys,
    jenjang:p.jenjang,kota:wil&&wil.kota,provinsi:wil&&wil.provinsi}):null;
  if(bK){k1=bK[0];k1b=bK[1];}
  else if(stK==='n'){k1=mad?'KEMENTERIAN AGAMA REPUBLIK INDONESIA':'PEMERINTAH DAERAH — DINAS PENDIDIKAN';}
  /* KOP MASIH UMUM (guru gratis, sekolah negeri): tombol ubah instansi dibuat
     menonjol di dekat unduhan — satu ketukan untuk menulis Pemerintah
     Kabupaten/Provinsi-nya sendiri. */
  window._kopUmum=(k1==='PEMERINTAH DAERAH \u2014 DINAS PENDIDIKAN');
  try{aturTombolKopI();}catch(e){}
  window._lastK1b=k1b;
  window._lastK1=k1;
  window._lastKur=kur;window._lastTa=ta;
  var kopAsli='<div class="kop"><img class="klogo" src="'+logoAkhir(muh,mad)+'" alt="">'
   +'<div class="kteks">'+(k1?'<div class="k1">'+esc(k1)+'</div>':'')+(k1b?'<div class="k1">'+esc(k1b)+'</div>':'')
   /* Nama sekolah di kop KAPITAL semua (guru, 6 Nov 2026: "teks Negeri-nya
      huruf kapital semua") — sesuai pratinjau borang "Tercetak di kop &
      sampul: SD NEGERI 1 …" dan kebiasaan kop surat dinas. */
   +'<div class="k2">'+esc((sek||((mad?'Madrasah':'Sekolah')+' '+p.jenjang)).toUpperCase())+'</div>'
   /* Baris "Modul Ajar … · Tahun Pelajaran …" DIBUANG dari kop (pemilik, 6 Nov
      2026): kop naskah dinas berisi identitas lembaga — logo, pemerintah
      daerah/dinas, nama sekolah, alamat lengkap — bukan judul dokumen. Judul,
      mapel, dan tahun pelajaran sudah tercetak tepat di bawah kop. */
   +(kopAlamat()?'<div class="k4">'+esc(kopAlamat())+'</div>':'')
   +'</div></div>';
  var kop=window._pakaiKop===false?'':kopAsli;

  // ---- halaman 1: SAMPUL satu halaman penuh ----
  var P=warnaJenjang(p.jenjang,mad||muh);
  // merah putih berwarna tetap: judul, pita kurikulum & bingkai senada merah
  if(GAYA==='merahputih')P={a:'#9b0f22',b:'#c8102e',c:'#f2c4c4',t:'#7a0c1b'};
  // mode foto Gemini hanya aktif bila gambarnya TERBUKTI termuat (server selalu
  // mengirim alamatnya walau file belum ada — jangan percaya alamat saja)
  var fotoUrl=j.sampul||null;
  window._fotoCache=window._fotoCache||{};
  var fotoSiap=!!(fotoUrl&&window._fotoCache[fotoUrl]===true)&&!GAYA_TANPA_FOTO[GAYA];
  var putih=!fotoSiap; // sampul hemat tinta (latar putih, hiasan di bingkai)
  var sG={ lab:putih?(' style="color:'+P.a+'"'):'',
    tit:putih?(';color:'+P.a+';text-shadow:none'):'',
    pill:putih?(' style="background:'+P.a+';color:#fff"'):'',
    chip:putih?(' style="background:#fff;border:1.5px solid '+P.a+';color:#22392c"'):'',
    box:'' };
  window._lastR={j:j,p:p,nama:nama};window._lastW=innerWidth;
  setTimeout(function(){try{pasangPitaLama();}catch(e){}try{pasangKartuResep();}catch(e){}try{pasangKartuAtp();}catch(e){}try{pasangKartuPpt();}catch(e){}try{aturTombolWordKunci();}catch(e){}try{pasangKartuSusunUlang();}catch(e){}},0);
  var _simpan={t:Date.now(),j:j,p:p,nama:nama,sek:$('fSekolah').value||'',st:stSek(),pfk:($('fJenjang').selectedOptions[0]&&$('fJenjang').selectedOptions[0].getAttribute('data-pfx'))||'',kota:kotaSek()};
  try{localStorage.setItem('cobaHasil',JSON.stringify(_simpan));}catch(e){}
  simpanRiwayat(_simpan);
  var kurLabel=slb?'KURIKULUM MERDEKA · PENDIDIKAN KHUSUS':kes?'KURIKULUM MERDEKA · KESETARAAN':(muhK?(mad?'KURIKULUM BERBASIS CINTA · ISMUBA':'KURIKULUM ISMUBA'):(mad?'KURIKULUM BERBASIS CINTA':(nuS?'KURIKULUM MERDEKA · NU':(sit?'KURIKULUM MERDEKA · SIT':'KURIKULUM MERDEKA'))));
  var sampul;
  /* bahan sampul PPT (ppt-slide.js sampulModul) — SAMA dengan sampul modul di bawah:
     gaya, logo, lambang, label kurikulum, foto sampul bila gayanya memakai foto */
  window._pptSampul={
    banner:(!mad&&!muh&&stSek()!=='a')?'/img/logo-merdeka.png':'',
    logo2:mad?[logoAkhir(muh,mad),'/img/logo-madrasah.png']:null,
    lambang:mad?'':logoAkhir(muh,mad),
    kur:(GAYA==='gelombang'&&putih)?kurLabel:(muhK?(mad?'KURIKULUM BERBASIS CINTA · ISMUBA':'KURIKULUM ISMUBA'):(mad?'KURIKULUM BERBASIS CINTA':'KURIKULUM MERDEKA')),
    foto:(fotoSiap&&!(GAYA==='gelombang'&&putih))?fotoUrl:'',
    ta:ta
  };
  if(GAYA==='gelombang' && putih){
    var ikOrang='<svg viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 19.5c1.2-3.7 4.1-5.6 7.5-5.6s6.3 1.9 7.5 5.6z"/></svg>';
    var ikSek='<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3l7.5 4.5V9H19v8h-4v-5h-6v5H5V9h-.5V7.5z"/></svg>';
    sampul='<div class="kertas sampul g-gelombang">'+sampulSVG('gelombang',P)
     +'<div class="ct gsam">'
     +(mad?'<div class="glogo2"><img src="'+logoAkhir(muh,mad)+'" alt=""><i></i><img class="lebar" src="'+'/img/logo-madrasah.png'+'" alt=""></div>'
        :((muh||stSek()==='a')?'':'<img class="gbanner" src="'+'/img/logo-merdeka.png'+'" alt="">'))
     +'<div class="gdl" style="color:'+P.a+'"><b>\u25c6</b><span></span>DEEP LEARNING<span></span><b>\u25c6</b></div>'
     +(mad?'':(logoKotak(logoAkhir(muh,mad))
        ?'<span class="clgflat gbig"><img src="'+logoAkhir(muh,mad)+'" alt="logo"></span>'
        :'<span class="clg gbig"><img src="'+logoAkhir(muh,mad)+'" alt="logo"></span>'))
     +'<div><span class="cpill" style="background:'+P.a+';color:#fff">'+kurLabel+'</span></div>'
     +'<div><span class="gpm" style="color:'+P.a+'">\u25c6\u00a0\u00a0PEMBELAJARAN MENDALAM\u00a0\u00a0\u25c6</span></div>'
     +'<div class="cmid"><div class="glab" style="color:'+P.a+'">MODUL AJAR</div>'
     +'<div class="gdia"></div>'
     +'<div class="gtit" style="font-size:'+ukuranJudul(d.materi,2.6)+'em;color:'+P.a+'">'+esc(d.materi)+'</div>'
     +'<div class="gdia"></div>'
     +'<div><span class="gchip" style="border-color:'+P.a+'">'+esc(p.mapel)+'<i>|</i>Kelas '+esc(p.kelas)+'<i>|</i>Fase '+esc(d.fase)+'</span></div></div>'
     +'<div class="gbox" style="border-color:'+P.a+'">'
     +'<span class="gikon" style="background:'+P.a+'">'+ikOrang+'</span>'
     +'<div class="gsub">DISUSUN OLEH</div>'
     +'<div class="gnama" style="color:'+P.a+';'+gayaNama(nama,1.55)+'">'+esc(nama)+'</div>'
     +'<div class="gtitik"></div>'
     +(sek?'<div class="gsek"><span class="gikon2" style="background:'+P.a+'">'+ikSek+'</span>'+esc(sek)+'</div>':'')
     +'<div class="gdia kecil"></div>'
     +'<div class="gthn">Tahun Pelajaran '+ta+'</div>'
     +'</div>'
     +'</div></div>';
  } else {
  sampul='<div class="kertas sampul g-'+GAYA+(fotoSiap?' foto':'')+'">'+sampulSVG(GAYA,P)
   +(fotoSiap?'<img class="bgfoto" src="'+fotoUrl+'" alt="">':'')
   +'<div class="ct">'
   +(mad?'<div class="glogo2"><img src="'+logoAkhir(muh,mad)+'" alt=""><i></i><img class="lebar" src="'+'/img/logo-madrasah.png'+'" alt=""></div>'
      :((!muh&&stSek()!=='a')?'<div class="cmb"><img src="'+'/img/logo-merdeka.png'+'" alt=""></div>':''))
   +(mad?'':logoSampul(muh,mad))
   +'<div><span class="cpill"'+sG.pill+'>'+(muhK?(mad?'KURIKULUM BERBASIS CINTA · ISMUBA':'KURIKULUM ISMUBA'):(mad?'KURIKULUM BERBASIS CINTA':'KURIKULUM MERDEKA'))+'</span></div>'
   +'<div><span class="cdl">\u2726 DEEP LEARNING \u00b7 PEMBELAJARAN MENDALAM \u2726</span></div>'
   +'<div class="cmid"><div class="clab"'+sG.lab+'>MODUL AJAR</div>'
   +'<div class="ctit" style="font-size:'+ukuranJudul(d.materi,2.3)+'em'+sG.tit+'">'+esc(d.materi)+'</div>'
   +'<div class="cgar"></div>'
   +'<div class="cchip"'+sG.chip+'>'+esc(p.mapel)+' \u00b7 Kelas '+esc(p.kelas)+' \u00b7 Fase '+esc(d.fase)+'</div></div>'
   +'<div class="cbox"'+sG.box+'><span>DISUSUN OLEH</span><b style="'+gayaNama(nama,1.32)+'">'+esc(nama)+'</b>'+(sek?'<i>'+esc(sek)+'</i>':'')+'<em>Tahun Pelajaran '+ta+'</em></div>'
   +'</div></div>';
  }

  // ---- halaman 2: identitas + komponen inti ----
  var h2=kop
   +'<div class="doctitle"><span class="dt1">MODUL AJAR</span><div class="dt2">'+esc(d.materi)+'</div><div class="dt3">'+esc(p.mapel)+' · Fase '+esc(d.fase)+' · Kelas '+esc(p.kelas)+(p.semester?' · Semester '+esc(p.semester):'')+' · '+kur+'</div></div>'
   +'<div class="band">A.  IDENTITAS MODUL<span class="chipk">'+aturanTA(p).chipCP(mad)+'</span></div><table class="t">'
   +'<tr><td class="l">Penyusun</td><td><b class="hl">'+esc(nama)+'</b></td></tr>'
   +'<tr><td class="l">Satuan Pendidikan</td><td>'+esc(sek||'…………………')+'</td></tr>'
   +'<tr><td class="l">Mata Pelajaran</td><td>'+esc(p.mapel)+'</td></tr>'
   +'<tr><td class="l">Fase / Kelas</td><td>'+esc(d.fase)+' / '+esc(p.kelas)+'</td></tr>'
   +(p.semester?'<tr><td class="l">Semester</td><td>'+(p.semester==='1'?'1 / Ganjil':'2 / Genap')+'</td></tr>':'')
   +(p.hambatan?'<tr><td class="l">Jenis Hambatan</td><td>'+esc(p.hambatan)+' <span style="color:#7a8a80;font-size:.85em">(seluruh kegiatan &amp; asesmen diadaptasi)</span></td></tr>':'')
   +'<tr><td class="l">Materi Pokok</td><td>'+esc(d.materi)+'</td></tr>'+barisBuku(p)
   +'<tr><td class="l">Alokasi Waktu</td><td>'+esc(d.alokasi||alokasiTeks(p.jenjang))+'</td></tr>'+barisMurid(p)
   +'<tr><td class="l">Tahun Pelajaran</td><td>'+ta+'</td></tr>'
   +'<tr><td class="l">Pendekatan</td><td>Pembelajaran Mendalam</td></tr>'
   +'<tr><td class="l">Model Pembelajaran</td><td>'+esc(d.model)+'</td></tr>'
   /* Baris untuk kepala sekolah, bukan untuk guru — lihat alasan lengkapnya di
      docxgen.js. Wajib sama persis di keempat perakit dokumen, kalau tidak
      guru melihat satu hal di layar dan menyetorkan yang lain. */
   +'<tr><td class="l">Bentuk Dokumen</td><td>Modul Ajar — memuat RPP</td></tr></table>'
   +'<div class="band">B.  KOMPONEN INTI<span class="chipk">8 Dimensi Profil Lulusan</span></div>'
   /* Identifikasi Peserta Didik — sama dengan docxgen.js */
   +((d.kompetensiAwal||p.hambatan)?'<p><b>Identifikasi '+(kes?'Warga Belajar':'Peserta Didik')+':</b></p><table class="t">'
     +'<tr><td class="l">Kesiapan belajar (kompetensi awal)</td><td>'+esc(d.kompetensiAwal||'—')+'</td></tr>'
     +(p.hambatan?'<tr><td class="l">Jenis hambatan</td><td>'+esc(p.hambatan)+' — seluruh kegiatan, media, dan asesmen diadaptasi</td></tr>':'')+'</table>':'')
   /* nilai dimensinya sendiri dulu TIDAK dirender di layar — hanya chip judul;
      guru mencari kata "Profil Lulusan" di isi modul dan tidak menemukannya */
   +(dimensiElemenHtml(d)||dimensiDaftarHtml(d))
   +(d.capaianPembelajaran&&d.capaianPembelajaran.rumusan?'<p><b>Capaian Pembelajaran (CP):</b></p><table class="t">'
     +'<tr><td class="l">Acuan</td><td>'+esc(aturanTA(p).acuanCP(d,mad))+'</td></tr>'
     +'<tr><td class="l">Elemen / Domain</td><td>'+esc(d.capaianPembelajaran.elemen||'')+'</td></tr>'
     +'<tr><td class="l">Rumusan CP Fase</td><td>'+esc(d.capaianPembelajaran.rumusan)+'</td></tr></table>':'')
   +(d.tinjauan?'<p><b>Identifikasi materi — 4 dimensi pengetahuan:</b></p><table class="t">'
     +'<tr><td class="l">Faktual</td><td>'+esc(d.tinjauan.faktual||'')+'</td></tr>'
     +'<tr><td class="l">Konseptual</td><td>'+esc(d.tinjauan.konseptual||'')+'</td></tr>'
     +'<tr><td class="l">Prosedural</td><td>'+esc(d.tinjauan.prosedural||'')+'</td></tr>'
     +'<tr><td class="l">Metakognitif</td><td>'+esc(d.tinjauan.metakognitif||'')+'</td></tr></table>':'')
   +insersiHtml(d)
   +'<p><b>Tujuan Pembelajaran:</b></p><ol>'+d.tujuan.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ol>';

  // ---- halaman 3: pemahaman + DESAIN PEMBELAJARAN (4 Kerangka PM: model = praktik
  //      pedagogis; kemitraan/lingkungan/digital dari Gemini — modul lama boleh kosong) ----
  var kr=d.kerangka||null;
  var h3=kop
   +'<div class="band">B.  KOMPONEN INTI (lanjutan)</div>'
   +'<p><b>Pemahaman bermakna:</b> '+esc(d.pemahaman)+'</p>'
   +'<p><b>Pertanyaan pemantik:</b> <i>"'+esc(d.pemantik)+'"</i></p>'
   +'<div class="band">C.  DESAIN PEMBELAJARAN<span class="chipk">Permendikdasmen 13/2025</span><span class="bsub">4 Kerangka Pembelajaran Mendalam</span></div><table class="t">'
   +'<tr><td class="l">Praktik Pedagogis</td><td>'+esc(d.model)+'</td></tr>'
   +((d.lintasDisiplin&&d.lintasDisiplin.length)?'<tr><td class="l">Lintas Disiplin Ilmu</td><td>'+d.lintasDisiplin.map(esc).join('<br>')+'</td></tr>':'')
   +(kr?'<tr><td class="l">Kemitraan Pembelajaran</td><td>'+esc(kr.kemitraan)+'</td></tr>'
     +'<tr><td class="l">Lingkungan Pembelajaran</td><td>'+esc(kr.lingkungan)+'</td></tr>'
     +'<tr><td class="l">Pemanfaatan Teknologi Digital</td><td>'+esc(kr.digital)+'</td></tr>':'')
   +'</table>';

  // ---- halaman kegiatan: SATU halaman tiap pertemuan. Tiap pertemuan punya model &
  //      tujuannya sendiri; menit tiap tahapan dihitung sistem; tiap tahapan diberi
  //      label prinsip Pembelajaran Mendalam yang diwujudkannya. ----
  var kegs=normKeg(d), mn=menitDok(d,p.jenjang,0);
  var hKegs=kegs.map(function(k,i){
    mn=menitDok(d,p.jenjang,i);
    var no=k.pertemuan||(i+1);
    return kop
     /* "PENGALAMAN BELAJAR" = nama resmi komponen ini di format Modul Ajar/RPM
        Pembelajaran Mendalam (Identifikasi · Desain Pembelajaran · Pengalaman
        Belajar · Asesmen). Guru mencarinya (saran 5 Nov 2026: "Tambahkan
        pengalaman belajar") — isinya sudah ada, judulnya dulu "Kegiatan
        Pembelajaran". Kolom tabel tetap menyebut "Kegiatan Pembelajaran". */
     +'<div class="band">D.'+(kegs.length>1?(i+1):'')+'  PENGALAMAN BELAJAR — PERTEMUAN '+no
     +'<span class="chipk">Rumus 8-3-3-4 · 3 Pengalaman Belajar</span>'
     +'<span class="bsub">'+esc(alokasiPert(mn))+'</span></div>'+pitaAlurHtml(mn,false)+'<table class="t">'
     +'<tr><td class="l">Model Pembelajaran</td><td>'+esc(k.model||d.model||'')+'</td></tr>'
     +(k.tujuan?'<tr><td class="l">Tujuan Pertemuan '+no+'</td><td>'+esc(k.tujuan)+'</td></tr>':'')
     +'</table>'+tabelKeg(k,mn)
     +'<p style="font-size:.8em;color:#54644e">Tahapan inti mengikuti 3 Pengalaman Belajar Pembelajaran Mendalam: <b>memahami → mengaplikasi → merefleksi</b>; label di kolom kiri menunjukkan prinsip yang diwujudkan tiap tahapan.</p>';
  });
  if(!hKegs.length)hKegs=[kop+'<div class="band">D.  PENGALAMAN BELAJAR</div><p>—</p>'];

  /* FORMAT KURIKULUM MERDEKA 2022 (TP ≤ 2024/2025, pemilik 24 Nov 2026 — arsip
     & akreditasi). Isi modulnya SAMA; susunannya mengikuti Panduan
     Pembelajaran & Asesmen yang berlaku saat itu: I. Informasi Umum ·
     II. Komponen Inti · kegiatan Pendahuluan–Inti–Penutup. Bagian khas
     Pembelajaran Mendalam (4 kerangka, 4 dimensi pengetahuan, prinsip
     berkesadaran/bermakna/menggembirakan, insersi KBC) tidak dicetak.
     Wajib sama dengan docxgen.js (opt.format === 'km2022'). */
  if(aturanTA(p).format==='km2022'){
    var ppp=profilPancasilaK(d);
    var hrf='ABCDEFGH'.split(''),ui=0,sub=function(t){return '<p><b>'+hrf[ui++]+'. '+t+'</b></p>';};
    var sarana=kr?[kr.lingkungan,kr.digital].filter(Boolean).join(' · '):'';
    h2=kop
     +'<div class="doctitle"><span class="dt1">MODUL AJAR</span><div class="dt2">'+esc(d.materi)+'</div><div class="dt3">'+esc(p.mapel)+' · Fase '+esc(d.fase)+' · Kelas '+esc(p.kelas)+(p.semester?' · Semester '+esc(p.semester):'')+' · '+kur+'</div></div>'
     +'<div class="band">I.  INFORMASI UMUM<span class="chipk">'+aturanTA(p).chipCP(mad)+'</span></div>'
     +sub('Identitas Modul')+'<table class="t">'
     +'<tr><td class="l">Penyusun</td><td><b class="hl">'+esc(nama)+'</b></td></tr>'
     +'<tr><td class="l">Satuan Pendidikan</td><td>'+esc(sek||'…………………')+'</td></tr>'
     +'<tr><td class="l">Mata Pelajaran</td><td>'+esc(p.mapel)+'</td></tr>'
     +'<tr><td class="l">Fase / Kelas</td><td>'+esc(d.fase)+' / '+esc(p.kelas)+'</td></tr>'
     +(p.semester?'<tr><td class="l">Semester</td><td>'+(p.semester==='1'?'1 / Ganjil':'2 / Genap')+'</td></tr>':'')
     +'<tr><td class="l">Materi Pokok</td><td>'+esc(d.materi)+'</td></tr>'+barisBuku(p)
     +'<tr><td class="l">Alokasi Waktu</td><td>'+esc(d.alokasi||alokasiTeks(p.jenjang))+'</td></tr>'+barisMurid(p)
     +'<tr><td class="l">Tahun Pelajaran</td><td>'+ta+'</td></tr>'
     +'<tr><td class="l">Bentuk Dokumen</td><td>Modul Ajar — memuat RPP</td></tr></table>'
     +sub('Kompetensi Awal')+'<p>'+esc(d.kompetensiAwal||'—')+'</p>'
     +sub('Profil Pelajar Pancasila')+'<ol>'+ppp.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>'
     +(sarana?sub('Sarana dan Prasarana')+'<p>'+esc(sarana)+'</p>':'')
     +sub('Target Peserta Didik')+'<p>'+(p.hambatan?'Peserta didik berkebutuhan khusus — '+esc(p.hambatan)+'; seluruh kegiatan, media, dan asesmen diadaptasi.':(kes?'Warga belajar reguler.':'Peserta didik reguler.'))+'</p>'
     +sub('Model Pembelajaran')+'<p>'+esc(d.model||'')+'</p>';
    ui=0;
    h3=kop
     +'<div class="band">II.  KOMPONEN INTI<span class="chipk">'+aturanTA(p).chipSP+'</span></div>'
     +(d.capaianPembelajaran&&d.capaianPembelajaran.rumusan?'<p><b>Capaian Pembelajaran (CP):</b></p><table class="t">'
       +'<tr><td class="l">Acuan</td><td>'+esc(aturanTA(p).acuanCP(d,mad))+'</td></tr>'
       +'<tr><td class="l">Elemen / Domain</td><td>'+esc(d.capaianPembelajaran.elemen||'')+'</td></tr>'
       +'<tr><td class="l">Rumusan CP Fase</td><td>'+esc(d.capaianPembelajaran.rumusan)+'</td></tr></table>':'')
     +sub('Tujuan Pembelajaran')+'<ol>'+(d.tujuan||[]).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ol>'
     +sub('Pemahaman Bermakna')+'<p>'+esc(d.pemahaman||'—')+'</p>'
     +sub('Pertanyaan Pemantik')+'<p><i>"'+esc(d.pemantik||'')+'"</i></p>';
    hKegs=kegs.map(function(k,i){
      var m2=menitDok(d,p.jenjang,i),no=k.pertemuan||(i+1);
      var th=tahap2022K(k,m2);
      return kop
       +'<div class="band">D.'+(kegs.length>1?(i+1):'')+'  KEGIATAN PEMBELAJARAN — PERTEMUAN '+no+'<span class="bsub">'+esc(alokasiPert(m2))+'</span></div>'+pitaAlurHtml(m2,true)+'<table class="t">'
       +'<tr><td class="l">Model Pembelajaran</td><td>'+esc(k.model||d.model||'')+'</td></tr>'
       +(k.tujuan?'<tr><td class="l">Tujuan Pertemuan '+no+'</td><td>'+esc(k.tujuan)+'</td></tr>':'')
       +'</table>'+(window.DesainModul
         ?tabelKegW(th.map(function(t,ti){return {nama:t.nama,sub:ti===1?(k.model||d.model||''):'',menit:t.menit,warna:['pendahuluan','inti','penutup'][ti],v:t.langkah,ice:ti===0?t.ice:null};}))
         :'<table class="t kegt"><tr><th>Tahap</th><th>Alokasi</th><th>Kegiatan Pembelajaran</th></tr>'
       +th.map(function(t,ti){return '<tr><td class="tp">'+t.nama+(ti===1&&(k.model||d.model)?'<i>'+esc(k.model||d.model)+'</i>':'')+'</td>'
         +'<td class="mn">'+(t.menit!=null?t.menit+' menit':'—')+'</td><td>'+isiTahap({awal:t.langkah,x:t.langkah,ice:ti===0?t.ice:null},ti===0?'awal':'x')+'</td></tr>';}).join('')
       +'</table>');
    });
    if(!hKegs.length)hKegs=[kop+'<div class="band">D.  KEGIATAN PEMBELAJARAN</div><p>—</p>'];
  }

  // ---- halaman 4: pengesahan — nama guru tercetak di kolom tanda tangan ----
  var kepsek=slb?'Kepala SLB':(kes?(stSek()==='n'?'Kepala SKB':'Ketua PKBM'):(mad?'Kepala Madrasah':'Kepala Sekolah'));
  var thn=tahunTtdPilih(p);
  var rujukTeks=mad?aturanTA(p).madrasah:aturanTA(p).sekolah;
  var h4=kop
   +'<div class="band">PENGESAHAN</div>'
   +'<p>Modul ajar <b>"'+esc(d.materi)+'"</b> mata pelajaran '+esc(p.mapel)+' Kelas '+esc(p.kelas)+' ini disusun sesuai ketentuan '+kur+' dan dinyatakan dapat digunakan dalam pembelajaran Tahun Pelajaran '+ta+'.</p>'
   +'<p class="rujuk"><b>Rujukan penyusunan:</b> '+rujukTeks+''+(kes?' · Struktur Kurikulum Pendidikan Kesetaraan (Paket A/B/C) — Permendikbudristek No. 12 Tahun 2024':'')+(slb?' · Kurikulum Pendidikan Khusus — Permendikbudristek No. 12 Tahun 2024 (pembelajaran diadaptasi untuk PDBK'+(window._lastR&&window._lastR.p&&window._lastR.p.hambatan?' '+esc(window._lastR.p.hambatan):'')+')':'')+aturanTA(p).dpl+'.</p>'
   +'<div class="ttd">'
   +'<div class="kol">Mengetahui,<br>'+kepsek+'<div class="nm">'+garisTtd(PDOK.kepsek)+'</div><div class="nip">'+nipTtd(PDOK.nipkep)+'</div></div>'
   +'<div class="kol">'+esc(kotaSek()||'…………………')+', ……………… '+thn+'<br>'+esc(jabatanGuru(kes?'Tutor':'Guru',p.mapel))+'<div class="nm hl">'+esc(nama)+'</div><div class="nip">'+nipTtd(PDOK.nip)+'</div></div>'
   +'</div>';

  /* ubin pilihan tema: gambar mini = bingkai sampulSVG() gaya itu + kerangka
     isi (logo, pita, judul, kotak nama) dengan warna yang benar-benar dipakai */
  var Pdasar=warnaJenjang(p.jenjang,mad||muh);
  var ubinGaya=function(g,label){
    var Pg=g==='merahputih'?{a:'#9b0f22',b:'#c8102e',c:'#f2c4c4',t:'#7a0c1b'}:Pdasar;
    var isi='<svg viewBox="0 0 420 594"><g fill="#c9a13b">'
      +'<circle cx="210" cy="160" r="34" fill="#fff" stroke="#c9a13b" stroke-width="7"/>'
      +'<rect x="135" y="222" width="150" height="26" rx="13" fill="'+Pg.a+'"/>'
      +'<rect x="88" y="284" width="244" height="30" rx="6" fill="'+Pg.a+'"/><rect x="128" y="326" width="164" height="30" rx="6" fill="'+Pg.a+'"/>'
      +'<rect x="170" y="374" width="80" height="6"/>'
      +'<rect x="112" y="420" width="196" height="96" rx="12" fill="#fff" stroke="#c9a13b" stroke-width="6"/>'
      +'<rect x="150" y="452" width="120" height="16" rx="4" fill="'+Pg.a+'"/></g></svg>';
    return '<button type="button" data-g="'+g+'" onclick="gantiGaya(\''+g+'\')"><span class="gsth">'+sampulSVG(g,Pg)+isi+'</span>'+label+'</button>';
  };
  var pilih='<div class="gayasel" id="gayasel">'
   +'<div class="gskep"><b> Pilih Tema Sampul</b><i>ikut ke Word &amp; PDF</i></div>'
   +'<div class="gsgrid">'
   +ubinGaya('klasik','Klasik')+ubinGaya('gelombang','Gelombang')+ubinGaya('minimal','Minimalis')
   +ubinGaya('merahputih','Merah Putih')+ubinGaya('ceria','Ceria')+ubinGaya('geometri','Geometris')
   +'</div></div>';
  // rakit halaman: identitas → kegiatan → (Al-Qur'an + mutaba'ah) → [PENUH: LKPD dst.] → pengesahan
  var haf=d.hafalan||[];
  var htmlHal=sampul+pilih;
  var gw=$('gerbangWrap');
  if(!penuh){
    // model BUKA-SEMUA: seluruh isi bisa dibaca dulu (nilai terbukti → endowment),
    // yang terkunci hanya kunci jawaban + rubrik + unduhan Word/PDF
    var buka=[h2,h3].concat(hKegs);
    // halaman Al-Qur'an ditandai qhal: tata letaknya dihitung khusus, tidak dirapatkan
    if(haf.length)buka=buka.concat(halQuran(haf).map(function(x){return {cls:'qhal',h:kop+x};}));
    if(/tahfidz|tahfiz/i.test(p.mapel))buka.push({cls:'lepas',h:kop+halMutabaah(haf,d.materi)});
    buka=buka.concat(halamanPenuh(d,kop,mad,true,{jenjang:p.jenjang,kelas:p.kelas,menit:menitDok(d,p.jenjang)}));
    for(var bi=0;bi<buka.length;bi++){var itB=buka[bi];htmlHal+=(typeof itB==='string')?halaman(itB,bi+2,d.materi):halaman(itB.h,bi+2,d.materi,itB.cls);}
    htmlHal+=halamanKunciB(kop,n);
    htmlHal+=halaman(h4,'terakhir',d.materi);
    // gerbang tinggal di dalam lembar melayang; kaki halaman cukup kartu ajakan
    var si=$('sheetIsi');
    if(si)si.innerHTML=gerbangHtml(d,nama,haf);
    if(gw){
      gw.innerHTML=kartuAjakHtml(d,nama);
      gw.style.display='';
    }
  }else{
    if(gw){gw.innerHTML='';gw.style.display='none';}
    var si2=$('sheetIsi');if(si2)si2.innerHTML='';
    tutupSheet();
    var isiHal=[h2,h3].concat(hKegs);
    if(haf.length)isiHal=isiHal.concat(halQuran(haf).map(function(x){return {cls:'qhal',h:kop+x};}));
    if(/tahfidz|tahfiz/i.test(p.mapel))isiHal.push({cls:'lepas',h:kop+halMutabaah(haf,d.materi)});
    isiHal=isiHal.concat(halamanPenuh(d,kop,mad,false,{jenjang:p.jenjang,kelas:p.kelas,menit:menitDok(d,p.jenjang)}));
    isiHal.push({cls:'lepas',h:h4}); // lembar pengesahan berdiri sendiri
    for(var hi=0;hi<isiHal.length;hi++){var itH=isiHal[hi];htmlHal+=(typeof itH==='string')?halaman(itH,hi+2,d.materi):halaman(itH.h,hi+2,d.materi,itH.cls);}
  }
  $('lembar').innerHTML=htmlHal;
  /* Pilihan gaya sampul disisipkan tepat sesudah sampul di dalam #lembar. Di
     mode geser ia akan ikut berjajar sebagai "lembar", jadi dipindah ke bawah
     navigasi geser — sebelum pita pojok dihitung dari posisi lembar. Salinan
     dari render sebelumnya (yang sudah dipindah) dibuang agar id tidak kembar. */
  (function(){
    var gsBaru=$('lembar').querySelector('.gayasel');
    [].forEach.call(document.querySelectorAll('.gayasel'),function(x){if(x!==gsBaru&&x.parentNode)x.parentNode.removeChild(x);});
    var nav=$('gsNav');
    var ingat=$('gsIngat'),stlh=(ingat&&ingat.parentNode===(nav&&nav.parentNode))?ingat:nav;   // urutan:   → pengingat → gaya sampul
    if(gsBaru&&nav&&document.body.classList.contains('lembar-geser'))nav.parentNode.insertBefore(gsBaru,stlh.nextSibling);
  })();
  if(!penuh)bukaOtomatisMember();
  if(fotoUrl&&window._fotoCache[fotoUrl]===undefined){
    window._fotoCache[fotoUrl]='cek';
    var _im=new Image();
    _im.onload=function(){window._fotoCache[fotoUrl]=true;if(window._lastR){window._noscroll=true;render(window._lastR.j,window._lastR.p,window._lastR.nama);}};
    _im.onerror=function(){window._fotoCache[fotoUrl]=false;};
    _im.src=fotoUrl;
  }
  // tombol harga → WhatsApp dengan pesan siap kirim
  // paket dibayar lewat checkout OTOMATIS (bukan antre chat) — tiap langkah manual memangkas konversi
  window._beli={nama:nama,mapel:p.mapel+' '+p.jenjang+' kelas '+p.kelas};
  // watermark diagonal — dipasang setelah paginasiA4 agar menutupi tinggi akhir
  // daftar yang didapat saat membuka — hampir semua sudah terbaca, jadi fokus
  // pada yang benar-benar terkunci: kunci, rubrik, dan berkasnya
  var L=[];
  /* Daftar ini dirakit dari isi dokumen yang NYATA — bagian yang tak ada tidak
     disebut, angka nol tidak pernah tampil ("bahan ajar 0 sub-bab" sempat
     terpampang pada modul tua perpustakaan, Agu 2026). */
  var nPert=Array.isArray(p.kegiatan)?p.kegiatan.length:0;
  /* urutannya MENIRU susunan berkas: identitas → pertemuan → LKPD → asesmen →
     ATP → bahan ajar → bank soal → glosarium → pengesahan (jangan ada bagian
     Word yang tak tersebut — pengesahan/glosarium sempat terlewat) */
  var isi1=['identitas',nPert?nPert+' pertemuan':'kegiatan pembelajaran'];
  if(d.lkpd)isi1.push('LKPD');
  if(d.asesmen)isi1.push('asesmen & KKTP');
  if(d.atp)isi1.push('ATP');
  if(n.subBab)isi1.push('bahan ajar '+n.subBab+' sub-bab');
  if(n.pg||n.esai)isi1.push('bank soal');
  if(n.glosarium)isi1.push('glosarium');
  isi1.push('lembar pengesahan');
  L.push('<li class="buka">Seluruh isi modul — '+isi1.join(', ')+' — <b>sudah terbuka untuk dibaca di atas</b></li>');
  if(haf.length)L.push('<li class="buka">Teks Arab Al-Qur’an <b>asli dari mushaf standar</b> (bukan tulisan AI) + terjemah Kemenag</li>');
  if(n.pg||n.esai){
    var kj=[];if(n.pg)kj.push(n.pg+' PG');if(n.esai)kj.push(n.esai+' esai');
    /* kunci jawaban khusus paket — pengguna gratis tidak dijanjikan kunci */
    if(window._punyaPaket||window._akunAdmin===true)L.push('<li><b>KUNCI jawaban '+kj.join(' + ')+'</b> lengkap</li>');
  }
  L.push('<li>Rubrik penilaian 4 tingkat</li>');
  if(n.pancaCinta)L.push('<li>Integrasi <b>Panca Cinta</b> (Kurikulum Berbasis Cinta)</li>');
  var prk=['RPP','Modul','LKPD','Asesmen','ATP'];
  if(n.subBab)prk.push('Bahan Ajar');
  if(n.pg||n.esai)prk.push('Bank Soal');
  /* "gratis / tanpa watermark / atas nama" TIDAK diulang di daftar ini —
     ketiganya sudah dijanjikan kartu ajakan tepat di atasnya (kotak ini
     sempat memantulkan kalimat yang sama tiga kali dalam satu layar). */
  L.push('<li><b>'+prk.length+' perangkat Word</b> ('+prk.join(', ')+') — sekali unduh, bebas diedit</li>');
  var banding='<div class="plus-intro"><span class="plus-kicker">PILIH SESUAI KEBUTUHAN</span><h3>Modul gratismu sudah lengkap.<br>Mau hasil yang lebih mendalam?</h3><p>Tetap unduh versi gratis di atas, atau gunakan Paket Modul untuk analisis Premium, perangkat tambahan, dan kuota yang bebas dipakai lintas mapel maupun kelas.</p></div>'
    /* BUKTI dulu, baru daftar: rak lembar mini di bawah ini memperlihatkan
       lampiran Lengkap+ yang sungguhan, dirakit dari modul guru sendiri.
       Tabel perbandingan menyusul sebagai rinciannya. */
    +pratinjauLampiran(d,kop,mad)
    +'<div class="plus-table-wrap"><table class="plus-table" aria-label="Perbandingan Modul Ajar Gratis dan Paket Modul"><caption class="plus-mulai">Semua kelebihan Paket Modul di bawah ini <b>mulai '+hargaTermurahPerModul()+'/modul</b><small>di Paket 60 Modul · sekali bayar</small></caption><thead><tr><th>Yang didapat</th><th>Gratis</th><th class="plus-paid">Paket Modul</th></tr></thead><tbody>'
    +'<tr><td>Watermark &amp; catatan kaki<small>Word &amp; PDF yang diunduh</small></td><td>Tipis “versi gratis” + baris promosi; PDF modul ke-2 &amp; ke-3 bertanda tegas</td><td class="yes">✓ Bersih tanpa watermark &amp; tanpa catatan kaki</td></tr>'
    +'<tr><td>Word yang bisa diedit<small>modul gratis ke-2 &amp; ke-3: PDF</small></td><td>Modul ke-1 saja</td><td class="yes">✓ Semua modul</td></tr>'
    +'<tr><td>Kedalaman analisis materi</td><td>Standar</td><td class="yes">Premium + 25 kelengkapan</td></tr>'
    +'<tr><td>Modul ajar lengkap</td><td class="yes">✓</td><td class="yes">✓</td></tr>'
    +'<tr><td>Kegiatan tiap pertemuan</td><td class="yes">✓</td><td class="yes">✓</td></tr>'
    /* Keduanya hak paket: resep tidak memintanya pada tier gratis, dan
       batasiGratis() di api/coba.js memangkasnya dari modul perpustakaan.
       Baris ini ikut dijaga uji supaya tandanya tidak pernah bertentangan
       dengan apa yang benar-benar diterima guru. */
    +'<tr><td>Ice breaking pembuka tiap pertemuan</td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Elemen tiap Dimensi Profil Lulusan<small>beserta wujudnya pada materi ini</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>LKPD utama, asesmen &amp; bank soal</td><td class="yes">✓</td><td class="yes">✓</td></tr>'
    /* Angka di dua baris ini mengikuti resep (lib/resep.js buatPrompt) dan
       pemangkas batasiGratis() di api/coba.js: gratis 4–5 sub-bab dan
       5 PG + 3 esai, paket 5–8 sub-bab dan 6 PG + 5 esai. */
    +'<tr><td>Bahan ajar per materi</td><td>4–5 sub-bab</td><td class="yes">5–8 sub-bab</td></tr>'
    +'<tr><td>Bank soal</td><td>5 PG + 3 esai</td><td class="yes">6 PG + 5 esai</td></tr>'
    /* Kunci jawaban khusus paket (Okt 2026): soalnya tetap tampil utuh di
       modul gratis, kuncinya tidak dikirim server (batasiGratis). */
    +'<tr><td>Kunci jawaban<small>PG, esai, menjodohkan &amp; teka-teki LKPD</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +(function(gi){return gi?'<tr><td>Gambar di LKPD &amp; bank soal<small>digambar dari angka soalnya — selalu tepat</small></td><td>'+(gi.gratis?gi.gratis+' gambar':'—')+'</td><td class="yes">Semua '+gi.semua+' gambar</td></tr>':'';})(infoGambar(d))
    /* Empat baris berikut adalah lampiran Lengkap+: hak paket, tetapi baru
       tercetak bila opsinya dicentang saat menyusun. Keterangan kecilnya
       mencegah pembeli merasa dijanjikan sesuatu yang tidak muncul. */
    +'<tr><td>LKPD khusus tiap pertemuan<small>opsi Lengkap+, tanpa biaya tambahan</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Peta konsep materi<small>opsi Lengkap+</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Refleksi peserta didik &amp; guru<small>opsi Lengkap+</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Program remedial &amp; pengayaan<small>opsi Lengkap+</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    /* Modul gratis TETAP punya pertemuan (tepat 2) dan kuota lintas mapel
       (3 modul, satu tiap 18 jam). Tanda "—" dahulu membuatnya tampak tanpa
       keduanya; kini angka nyatanya yang ditampilkan. */
    +'<tr><td>Prompt LKPD berwarna A4<small>1 prompt siap tempel di ChatGPT / Gemini · sesuai jenjang &amp; mapel</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Jumlah pertemuan per materi</td><td>2 (tetap)</td><td class="yes">1–8, pilih sendiri</td></tr>'
    +'<tr><td>Pilih model pembelajaran</td><td>— (dipilihkan mesin)</td><td class="yes">PBL, PjBL, Discovery, Inkuiri, Kooperatif</td></tr>'
    +'<tr><td>Pilih dimensi profil lulusan</td><td>— (dipilihkan mesin)</td><td class="yes">2–3 dari 8 dimensi + elemennya</td></tr>'
    +'<tr><td>Kuota modul lintas mapel &amp; kelas</td><td>3 modul, 1 tiap 18 jam</td><td class="yes">10 / 30 / 60 modul, tanpa jeda</td></tr>'
    +'<tr><td>PPT bahan tayang tiap pertemuan<small>.pptx siap tayang · disusun dari isi modul · kunci kuis di catatan pembicara</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Kalender Pendidikan &amp; Alokasi Waktu<small>libur SKB 3 Menteri terisi · minggu efektif otomatis · versi madrasah</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Program Tahunan (Prota) ber-kop</td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Program Semester (Promes) ber-kop</td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>CP · ATP · KKTP setahun ber-kop<small>dirakit dari modul Anda · pendamping Prota &amp; Prosem</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Jurnal Mengajar semester ber-kop<small>satu baris per pertemuan · tanggal dari kaldik · A4 mendatar</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Modul Kokurikuler (pengganti P5)<small>lintas disiplin · 7 KAIH · cara lainnya · memakai kuota paket modul ajar yang sama</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Soal PTS &amp; PAS per semester<small>Paket 30 &amp; 60 Modul · termasuk kisi-kisi, kunci &amp; kartu soal</small></td><td class="no">—</td><td class="yes">✓</td></tr>'
    +'<tr><td>Analisis butir soal sesudah ujian<small>Paket 30 &amp; 60 Modul · kesukaran, daya pembeda, pengecoh, reliabilitas, ketuntasan &amp; remedial — Word &amp; Excel</small></td><td class="no">—</td><td class="yes">✓</td></tr></tbody></table></div>'
    +'<div class="plus-price"><b> Hemat waktu untuk modul berikutnya</b><div class="amount"><small>mulai</small><strong>'+hargaTermurahPerModul()+'</strong><span>/modul</span></div><small>di Paket 60 Modul.<br>Word + PDF tersimpan di Member Area dan dapat diunduh ulang kapan saja.</small><button type="button" onclick="trk(\'cta\',{k:\'lengkapplus\'});window._habisAlasan=\'lengkapplus\';pilihJalan(\'cepat\',false)">Lihat Pilihan Paket →</button></div>'
    +'<p class="plus-free-note">Belum perlu paket? Tenang, modul gratis ini tetap bisa diunduh (dengan watermark tipis yulianto.com).</p>';
  // Perbandingan hanya membantu pengguna gratis mengambil keputusan. Pembeli
  // tidak perlu melihat promosi yang sama lagi, termasuk saat dokumen penuh
  // belum tersinkron sesaat setelah status paket dipulihkan.
  var tampilBanding=!penuh&&!window._punyaPaket;
  $('isiLock').innerHTML=tampilBanding?banding:'';
  $('isiLock').style.display=tampilBanding?'':'none';
  // sesudah klaim tombol unduhnya pindah ke atas, jadi judul ini tak lagi perlu
  var lj1=$('lockJudul1');
  if(lj1){lj1.textContent=penuh?'':'Lengkap atau Lengkap+?';lj1.style.display='none';}
  var ub=$('unduhBox');if(ub)ub.style.display=penuh?'block':'none';
  if(penuh){try{tandaiPdfWebview();}catch(e){}}
  var bc=$('btnCetak');if(bc)bc.style.display='none';
  // teknik squeeze-page: sebelum login TANPA kartu harga (fokus tunggal ke gerbang
  // gratis); harga tampil sebagai upsell tepat setelah modul terbuka & diunduh
  var lj2=$('lockJudul2');if(lj2)lj2.style.display=penuh?'':'none';
  // kotak masukan (saran mutu) — kini di posisi bekas kotak "setelah bayar",
  // dan tampil begitu modul tersaji (sebelum klaim pun boleh memberi masukan)
  var sbx=$('saranBox');if(sbx){sbx.style.display='block';if(!window._saranKirim)try{saranLipat();}catch(e){}}
  // penilaian satu ketuk di bawah tombol unduh — khusus pembeli, sesudah klaim
  try{pasangNilai(penuh);}catch(e){}
  // perpustakaan terbuka (model Twinkl/TPT): etalase materi lain di kelas ini
  var pb=$('pustakaBox');
  if(pb){
    window._nMateri=0;   // nol dulu, supaya angka modul sebelumnya tak terbawa
    window._daftarMateri=[];   // dipakai papan "sisa materi setahun" di layar cabang
    if(penuh){
      var AL2=window.MAPEL_ALIAS||{};
      var kunciM=[p.mapel]; if(AL2[low(p.mapel)])kunciM.push(AL2[low(p.mapel)]);
      var semuaM=[];
      kunciM.forEach(function(kk){(window.materiUntuk?window.materiUntuk(p.jenjang,kk,p.kelas):[]).forEach(function(x){if(semuaM.indexOf(x)<0)semuaM.push(x);});});
      var sbM=setahunBuku(p);if(sbM)semuaM=sbM.slice();
      if(semuaM.map(low).indexOf(low(p.materi))<0)semuaM.unshift(p.materi);
      window._daftarMateri=semuaM.slice();
      if(semuaM.length>1){
        var it='', tmr=paketTermurah();
        window._sisaMateri=Math.max(0,semuaM.length-1); window._materiKu=p.materi;
        window._nMateri=semuaM.length;   // dipakai kartu Paket 1 — angka yang sama dengan daftar di atas
        var pembeliP=(window._punyaPaket||(GAKUN&&GAKUN.bayar))&&window._akunAdmin!==true;
        semuaM.forEach(function(m,i){
          var milik=low(m)===low(p.materi);
          var siap=TERSEDIA.indexOf(low(m))>=0;
          it+='<button onclick="klikPustaka('+(milik?'true':'false')+','+i+')"><b>'+esc(m)+'</b><span class="stat '+(milik?'milik':'nanti')+'">'+(milik?'✓ milikmu':(pembeliP?'＋ buat modul':' ada di paket'))+'</span></button>';
        });
        pb.innerHTML='<h3> Materi lain di '+esc(p.mapel)+' kelas '+esc(p.kelas)+' ('+semuaM.length+' materi)</h3>'
          +'<div class="plist">'+it+'</div>'
          +'<div class="gar" style="color:#2e7d51;font-weight:700"><b style="font-size:13px">'+rbH(HARGA_PAKET[1])+'</b> untuk seluruh '+semuaM.length+' materi di atas'
            +' — atau <b style="font-size:13px">'+rbH(tmr.satuan)+'/mapel</b> bila ambil '+tmr.n+' <span style="font-size:14px">&darr;</span></div>';
        pb.style.display='block';
      } else pb.style.display='none';
    } else pb.style.display='none';
  }
  var hgg=document.querySelector('.hargagrid');if(hgg)hgg.style.display=penuh?'':'none';
  var gb=$('garBayar');if(gb)gb.style.display=penuh?'':'none';
  /* Gerbang tawaran dipasang di sini: begitu modul terbuka, kartu harga &
     perpustakaan ditahan sampai berkas turun atau salah satu jaring terbuka. */
  if(penuh){tahanTawaran();}
  else{/* Gerbang gratis (sebelum login) = squeeze page: SEMUA unsur harga
          disembunyikan, bukan cuma kartu harga. Dulu class tawaranTutup DICABUT
          di sini, jadi total bayar (.totbayar), tombol "Bayar Sekarang" (#btnBeli)
          dan dua baris keterangan harga bocor tampil padahal modul belum diunduh.
          Kini tawaranTutup tetap DIPASANG supaya seluruh blok harga tertutup;
          ia baru terbuka lewat bukaTawaran() setelah berkas benar-benar turun. */
       document.body.classList.add('tawaranTutup');
       document.body.classList.remove('tawaranBuka');
       window._tawaranBuka=false; clearTimeout(window._jaringJam);
       var aj0=$('ajakUnduh');if(aj0)aj0.style.display='none';
       var tg0=$('tungguUnduh');if(tg0)tg0.style.display='none';
       var uu0=$('unduhUlang');if(uu0)uu0.style.display='none';}
  // tombol WA besar hanya menyertai kartu harga (keputusan berbayar) — di gerbang
  // gratis ia cuma mencuri klik dari aksi 10-detik; di sana cukup tautan kecil
  if(penuh)setTimeout(tampilPasang,400);
  if($('hasil').style.display!=='block')entriHasil();
  window._entriBasi=false;tampilModulJadi(false);
  // modul tampil = produk benar-benar dilihat (sekali per materi, agar tak dobel)
  document.body.classList.add('mode-hasil'); // HALAMAN 3: hasil layar penuh
  $('hasil').style.display='block';
  ukurKertas();
  paginasiA4();
  $('wm').innerHTML='';
  // pita jabaran rumus 8-3-3-4 di pojok kiri atas — muncul HANYA di lembar tempat
  // komponennya berada (deteksi lewat pita bagian hasil paginasi): komponen inti
  // = 8 Dimensi, desain = 4 Kerangka, kegiatan = 3 Prinsip + 3 Pengalaman.
  // Hanya di layar; lembar lain (LKPD, soal, dsb.) tetap bersih tanpa pita.
  var ksPita=document.querySelectorAll('#lembar .kertas');
  var f22Pita=false;try{f22Pita=aturanTA(p).format==='km2022';}catch(e){}
  for(var pti=0;pti<ksPita.length;pti++){
    var kP=ksPita[pti];
    if(/sampul|kunci/.test(kP.className))continue;
    var bandT=[].map.call(kP.querySelectorAll('.band'),function(b){return b.textContent||'';}).join(' | ');
    // jabaran rumus TERBARU: identifikasi (8 dimensi profil + 4 dimensi
    // pengetahuan) → desain (4 kerangka + lintas disiplin) → pengalaman
    // (3 prinsip + 3 pengalaman) → asesmen (Standar Proses) — 4 fase PM resmi.
    // Pita hanya MENGKLAIM apa yang benar-benar ADA di lembar itu: modul lama
    // tanpa tinjauan/lintas disiplin (atau tabel yang mengalir ke lembar lain)
    // memakai label cadangan yang tetap jujur.
    var isiT=kP.textContent||'';
    /* format Kurikulum Merdeka 2022 (TP ≤ 2024/2025): pita menyebut komponen format itu,
       bukan rumus Pembelajaran Mendalam yang belum berlaku saat itu */
    var lblP=f22Pita?(/KEGIATAN PEMBELAJARAN/.test(bandT)?'PENDAHULUAN<br>INTI · PENUTUP'
      :(/ASESMEN/.test(bandT)?'ASESMEN &amp; KKTP<br>STANDAR PROSES'
      :(/INFORMASI UMUM/.test(bandT)?'PROFIL PELAJAR<br>PANCASILA'
      :(/KOMPONEN INTI/.test(bandT)?'PEMAHAMAN<br>BERMAKNA':''))))
      :/DESAIN PEMBELAJARAN/.test(bandT)
      ?(/Lintas Disiplin Ilmu/.test(isiT)?'4 KERANGKA<br>LINTAS DISIPLIN':'4 KERANGKA<br>PEMBELAJARAN')
      :(/KEGIATAN PEMBELAJARAN|PENGALAMAN BELAJAR/.test(bandT)
      ?(/Berkesadaran/.test(isiT)?'3 PRINSIP<br>3 PENGALAMAN':'3 PENGALAMAN<br>BELAJAR')
      :(/ASESMEN/.test(bandT)?'ASESMEN &amp; KKTP<br>STANDAR PROSES'
      :(/KOMPONEN INTI|IDENTITAS MODUL/.test(bandT)
      ?(/Metakognitif/.test(isiT)?'8 DIMENSI<br>4 PENGETAHUAN':'8 DIMENSI<br>PROFIL LULUSAN'):'')));
    if(!lblP)continue;
    var pita=document.createElement('div');
    pita.className='pitakur';
    pita.innerHTML='<i>'+lblP+'</i>';
    // ditempel ke #lembar (bukan ke kertas yang ber-overflow:hidden) supaya
    // ujung pita menjuntai keluar tepi kertas — penanda visual "hanya di layar"
    if(document.body.classList.contains('lembar-zoom')){
      var rP=kP.getBoundingClientRect(),rL=kP.parentNode.getBoundingClientRect();
      /* pita ikut di-zoom sama seperti lembarnya — tanpa itu hurufnya yang
         kecil kembali terkena batas minimum; posisi dalam satuan ter-zoom */
      var zP=Number(kP.style.zoom)||1;
      pita.style.zoom=zP;
      pita.style.left=((rP.left-rL.left+kP.parentNode.scrollLeft)/zP)+'px';
      pita.style.top=((rP.top-rL.top+kP.parentNode.scrollTop)/zP)+'px';
      pita.style.fontSize=(LEBAR_ZOOM*0.021*0.85).toFixed(2)+'px';
    }else{
    pita.style.left=kP.offsetLeft+'px';
    pita.style.top=kP.offsetTop+'px';
    pita.style.fontSize=(kP.clientWidth*0.021*0.85).toFixed(2)+'px';
    }
    kP.parentNode.appendChild(pita);
  }
  if(!penuh){
    // satu cap per lembar (halaman kunci dilewati — sudah jelas terkunci)
    var ksWm=document.querySelectorAll('#lembar .kertas');
    for(var wi=0;wi<ksWm.length;wi++){
      if(/kunci/.test(ksWm[wi].className))continue;
      var cap=document.createElement('div');
      cap.className='capwm';
      cap.textContent='PRATINJAU · yulianto.com';
      ksWm[wi].appendChild(cap);
    }
  }
  var nHal=document.querySelectorAll('#lembar .kertas').length;
  var bukaN=Math.max(0,nHal-1);
  // ---- baris pencapaian: angka yang berbicara, bukan kalimat panjang ----
  var stPg=n.pg||((d.soal&&d.soal.pg)||[]).length||0;
  var stEsai=n.esai||((d.soal&&d.soal.esai)||[]).length||0;
  var stPert=kegs.length||1;
  /* Angka yang paling terasa bagi guru bukan "3 pertemuan", melainkan seberapa
     banyak yang tidak perlu ia ketik sendiri. Jumlah kata dihitung dari isi
     dokumen NYATA (bukan taksiran), lalu diubah menjadi jam mengetik dengan
     kecepatan yang disebutkan terang-terangan supaya bisa ditakar sendiri —
     25 kata/menit adalah laju mengetik naskah, bukan laju menyusunnya, jadi
     angkanya sengaja berada di sisi yang berhati-hati. */
  var stKata=hitungKata(d);
  var stMenit=Math.round(stKata/25);
  var stLama=stMenit<90?(stMenit+' menit'):(String(Math.round(stMenit/6)/10).replace('.',',')+' jam');
  var vb=$('vBar');
  if(vb){
    vb.innerHTML=(penuh
      ?'<div class="rayat"> Modul <b>lengkap milikmu</b> — unduh <b>Word &amp; PDF</b> di bawah </div>'
      :'<div class="rayat"> Modulmu JADI — <b><span id="vbHal">'+bukaN+'</span> halaman terbuka</b></div>')
     +'<div class="rayastat"><span> '+(penuh?nHal:bukaN)+' halaman</span><span>️ '+stPert+' pertemuan</span>'
     +((stPg||stEsai)?'<span> '+stPg+' PG + '+stEsai+' esai</span>':'')
     +(n.subBab?'<span> '+n.subBab+' sub-bab</span>':'')
     +(n.glosarium?'<span> '+n.glosarium+' istilah</span>':'')
     +'<span>LKPD ✓</span><span>ATP ✓</span></div>'
     +(stKata>400?'<div class="rayasub">️ <b>'+Number(stKata).toLocaleString('id-ID')+' kata</b> sudah tersusun atas nama Anda — setara ±<b>'+stLama+'</b> mengetik sendiri pada 25 kata/menit, belum terhitung waktu menyusunnya.</div>':'')
     +(penuh?'':(window._punyaPaket||window._akunAdmin===true)
       ?'<div class="rayasub"> hanya <b>kunci jawaban &amp; rubrik</b> yang terkunci — daftar gratis untuk membuka + unduh <b>Word &amp; PDF</b> atas namamu</div>'
       :'<div class="rayasub"> hanya <b>rubrik</b> yang terkunci — daftar gratis untuk membuka + unduh <b>Word &amp; PDF</b> atas namamu · kunci jawaban khusus member Paket Lengkap</div>');
    // angka berdetak naik — momen "jadi!" terasa
    (function(){var el2=$('vbHal');if(!el2)return;var akhir=bukaN,t0=null;
      function langkah(ts){if(t0===null)t0=ts;var k=Math.min(1,(ts-t0)/800);
        el2.textContent=String(Math.max(1,Math.round(akhir*k)));
        if(k<1)requestAnimationFrame(langkah);}
      try{requestAnimationFrame(langkah);}catch(e){el2.textContent=String(akhir);}})();
  }
  // ---- daftar isi ketuk-lompat: guru MELIHAT seluruh isi tanpa menggulir ----
  var tb=$('tocBar');
  if(tb){
    var ksT=[].slice.call(document.querySelectorAll('#lembar .kertas'));
    var chips=[],adaT={};
    var tocTambah=function(lbl,el3,cls){if(!lbl||adaT[lbl])return;adaT[lbl]=1;chips.push({l:lbl,e:el3,c:cls||''});};
    if(ksT.length)tocTambah('Sampul',ksT[0]);
    ksT.forEach(function(k3){
      if(/kunci/.test(k3.className)){if(!penuh)tocTambah(' Kunci',k3,'kunci');return;}
      // aliran rapat: satu lembar bisa memuat beberapa pita bagian — pindai semuanya
      [].forEach.call(k3.querySelectorAll('.band'),function(b3){
      var t3=b3.textContent||'';
      var m3=t3.match(/PERTEMUAN\s+(\d+)/);
      var lbl=m3?('Pertemuan '+m3[1])
        :/IDENTITAS MODUL/.test(t3)?'Identitas'
        :/LKPD/.test(t3)?'LKPD'
        :/ASESMEN/.test(t3)?'Asesmen'
        :/ALUR TUJUAN/.test(t3)?'ATP'
        :/BAHAN AJAR/.test(t3)?'Bahan Ajar'
        :/PILIHAN GANDA/.test(t3)?'Bank Soal'
        :/KUNCI JAWABAN/.test(t3)?(penuh?'Kunci':null)
        :/RUBRIK/.test(t3)?(penuh?'Rubrik':null)
        :/GLOSARIUM/.test(t3)?'Glosarium'
        :/TEKS AL-QUR|AL-QUR\u2019AN|MUTABA/.test(t3)?(/MUTABA/.test(t3)?'Mutaba\u2019ah':'Al-Qur\u2019an')
        :/PENGESAHAN/.test(t3)?'Pengesahan':null;
      tocTambah(lbl,k3);
      });
    });
    window._tocEls=chips.map(function(c){return c.e;});
    tb.innerHTML=chips.map(function(c,i3){return '<button class="'+c.c+'" onclick="tocLompat('+i3+')">'+c.l+'</button>';}).join('')
      +(penuh?'<button class="kunci" onclick="trk(\'cta\',{k:\'tocunduhword\'});unduhWord(this)"> Unduh Word</button>':'');
  }
  // ---- penanda kedalaman ----
  window._halSheets=[].slice.call(document.querySelectorAll('#lembar .kertas'));
  window._halCur=0;
  aturHalInd();
  // angka halaman di ringkasan gerbang mengikuti jumlah lembar NYATA hasil paginasi
  var ph=$('pkHal');if(ph)ph.textContent=String(nHal);
  var bk=$('barKunciBtn');
  if(bk){
    if(penuh){pulihkanBarUnduh();}
    else{barPdf(false);bk.textContent=punyaPaketAktif()?' Buka & Unduh Modul Saya':' Buka & Unduh Modul Saya — GRATIS';
      bk.onclick=function(){trk('cta',{k:'barkunci'});keGerbang();};}
  }
  var wf=$('wFoot');if(wf)wf.style.display=penuh?'none':'';
  /* ---- setelah klaim: tombol unduh naik ke atas, lembar dilipat ----
     Lipatan dipasang SESUDAH paginasi selesai; kalau lembar disembunyikan
     sebelum diukur, tingginya terbaca nol dan pemenggalan halaman kacau. */
  (function(){
    var ua=$('unduhAtas'), ub=$('unduhBox'), lk=document.querySelector('.lock'), bl=$('bukaLembar');
    if(!ua||!ub||!lk)return;
    if(penuh){
      if(ub.parentNode!==ua)ua.appendChild(ub);
      if(document.body.classList.contains('lembar-geser')){
        /* mode geser: semua lembar sudah terjangkau dengan menggeser — tak perlu dilipat */
        document.body.classList.remove('lipat');
        if(bl)bl.style.display='none';
        try{pasangTawaranWm();}catch(e){}
        try{pasangPenawaranGeser();}catch(e){}
        try{pasangGeser();}catch(e){}
        /* sampul & lembar di paling atas; ringkasan + kotak unduh di bawah kotak geser */
        var gsN=$('gsNav'),gsl=$('gayasel'),jang=(gsl&&gsl.parentNode===gsN.parentNode)?gsl:gsN,vb=$('vBar');
        if(gsN){jang.parentNode.insertBefore(ua,jang.nextSibling);if(vb)ua.parentNode.insertBefore(vb,ua);}
      }else{
        document.body.classList.add('lipat');
        if(bl){bl.style.display='block';bl.textContent=' Lihat isi modul ('+nHal+' halaman) ▾';}
        try{pasangTawaranWm();}catch(e){}
      }
    }else{
      if(ub.parentNode!==lk)lk.insertBefore(ub,$('pustakaBox')||lk.firstChild);
      document.body.classList.remove('lipat');
      if(bl)bl.style.display='none';
      /* pratinjau digeser juga; ujung geserannya halaman kunci (tombol buka
         gratis), jadi halaman penawaran premium tidak dipasang di sini */
      if(document.body.classList.contains('lembar-geser')){try{pasangGeser();}catch(e){}}
    }
    var aj=$('ajakUnduh');if(aj)aj.style.display='none';
    if(penuh)rincianKartu(p);
    if(penuh)isiHargaKartu();   // per-materi kartu ikut jumlah materi mapel ini (bukan angka init)
    // sebut jatah gratisnya sekali, di dekat tombol unduh — supaya guru tidak
    // menunda membeli karena mengira bisa menyusun gratis lagi, lalu kecewa
    var jn=$('jatahNote');
    if(jn){
      jn.style.display=penuh&&!window._punyaPaket?'block':'none';
      if(penuh&&!window._punyaPaket){
        var sg=(window.GKLAIM&&typeof GKLAIM.sisa==='number')?GKLAIM.sisa
          :(typeof window._sisaGratis==='number'?window._sisaGratis:null);
        var kunciW=typeof wordTerkunci==='function'&&wordTerkunci(),keW=(GKLAIM&&GKLAIM.urutGratis)||2;
        jn.innerHTML=kunciW
          ?'Modul gratis ke-'+keW+' siap disimpan sebagai <b>PDF</b> siap cetak (ber-watermark). Word yang bisa diedit: modul gratis pertama &amp; semua modul Paket.'
          :sg===0
          ?'Ketiga modul gratismu telah selesai dan tetap bisa diunduh ulang (modul pertama Word &amp; PDF, berikutnya PDF).'
          :(sg>0
            ?'Modul pertamamu sudah siap — masih ada <b>'+sg+' modul gratis</b> yang terbuka bertahap setiap 18 jam.'
            :'Modul pertama dari 3 modul gratismu siap diunduh dalam Word &amp; PDF (modul berikutnya dalam PDF).');
      }
    }
  })();
  var ed=$('edukasi');if(ed)ed.style.display='none';
  var vh=$('vHint');if(vh){vh.style.display='';
    vh.textContent=window._penuhMode?(' geser di sini — '+document.querySelectorAll('#lembar .kertas').length+' halaman')
      :' geser di sini — lihat isi modulmu';}
  sinkronGaya();
  sinkronTeksPaketAktif();
  if(!window._noscroll){try{window.scrollTo(0,0);}catch(e){}}
  window._noscroll=false;
  $('btnGo').disabled=false;$('btnGo').textContent=window._jatahHabis?' Lihat Paket Lengkap':' Buat Modul Lain';
}

isiJenjang();
try{tampilInfoModel('');}catch(e){}   // keterangan model bawaan (Otomatis)
isiHargaKartu();   // angka kartu paket selalu ikut daftar harga di atas
pilihPaket(_paketPilih,true);   // isi ringkasan diam — jangan catat sebagai klik user
paketBelumDipilih();           // tidak ada paket tercentang sampai guru memilih sendiri (21 Okt 2026)
/* Banner "Lanjut Bayar" di LP: kalau ada tagihan belum lunas (dari klik Bayar
   sebelumnya di HP ini), ajak menyelesaikan pembayaran. Diarahkan ke MEMBER AREA
   (/app) yang memverifikasi lunas/belum — jadi yang sudah bayar tak dinagih. */
(function(){
  try{
    aturPertemuanTier();
    var tg=bacaTagihan(); if(!tg) return;
    if(sessionStorage.getItem('_tgTutup')) return;
    var bar=document.createElement('div');
    bar.id='tagihanBelumLunas';
    bar.style.cssText='position:fixed;left:0;right:0;top:0;z-index:9600;display:flex;align-items:center;gap:9px;background:#fff3d6;border-bottom:2px solid #e2c56e;padding:9px 12px;font-family:inherit;box-shadow:0 6px 18px rgba(0,0,0,.15)';
    bar.innerHTML='<span style="font-size:18px"></span>'
      +'<a href="/app" onclick="try{trk(\'cta\',{k:\'lanjutbayar\'})}catch(e){}" style="flex:1;min-width:0;text-decoration:none;font-size:11.5px;color:#6b5410;line-height:1.35"><b style="display:block;font-size:12.5px;color:#8a6d1f">Pesananmu belum dibayar — Paket '+(Number(tg.pk)*10)+' Modul</b>Rp'+Number(tg.amt).toLocaleString('id-ID')+' · ketuk untuk lanjut bayar →</a>'
      +'<a href="/app" onclick="try{trk(\'cta\',{k:\'lanjutbayar\'})}catch(e){}" style="flex:0 0 auto;background:#F0A62F;color:#3a2f00;font-weight:800;font-size:12px;padding:8px 12px;border-radius:999px;white-space:nowrap;text-decoration:none">Lanjut Bayar</a>'
      +'<span id="_tgX" style="flex:0 0 auto;font-size:18px;color:#8a6d1f;cursor:pointer;padding:2px 5px">&times;</span>';
    document.body.appendChild(bar);
    var x=document.getElementById('_tgX');
    if(x)x.addEventListener('click',function(){try{sessionStorage.setItem('_tgTutup','1');}catch(e){}bar.remove();});
  }catch(e){}
})();
/* Terapkan profil kanonis dari Member Area. Untuk sesi akun, data ini sengaja
   mengganti cache kop lokal: perubahan profil/logo harus langsung berlaku pula
   saat modul lama dibuka ulang dari rak. */
function terapkanProfilAkun(pr){
  if(!pr)return;
  if(pr.logoDaerah!==undefined){
    LOGO_UP=pr.logoDaerah||'';
    try{if(LOGO_UP)localStorage.setItem('logoSek',LOGO_UP);else localStorage.removeItem('logoSek');}catch(e){}
    try{tampilLogoPrev();}catch(e){}
  }
  if(pr.sekolah){window._sekPaksa=pr.sekolah;window._profilSekolahPaksa=pr.sekolah;}
  /* baris instansi kop dari Profil Member Area (kosong = baris umum) */
  if(pr.kopInstansi1!==undefined||pr.kopInstansi2!==undefined){
    var ki=[String(pr.kopInstansi1||'').trim(),String(pr.kopInstansi2||'').trim()];
    if(ki[0]||ki[1]){window._kopInstansi=ki;try{localStorage.setItem('kopInstansi',JSON.stringify(ki));}catch(e){}}
  }
  /* kabupaten/kota & provinsi Profil → baris instansi kop otomatis (sekolah negeri) */
  if(pr.kota!==undefined||pr.provinsi!==undefined){
    window._profilWil={kota:String(pr.kota||''),provinsi:String(pr.provinsi||'')};
    try{localStorage.setItem('profilWil',JSON.stringify(window._profilWil));}catch(e){}
  }
  /* nama yayasan dari Profil Member Area (kop sekolah swasta) */
  if(pr.yayasan){YAYASAN=String(pr.yayasan).trim();try{localStorage.setItem('yysSek',YAYASAN);}catch(e){}try{if($('fYayasan'))$('fYayasan').value=YAYASAN;}catch(e){}}
  /* alamat sekolah dari Profil Member Area (baris akhir kop) */
  if(pr.kopAlamat!==undefined||pr.kopKontak!==undefined){
    var al=[String(pr.kopAlamat||'').trim(),String(pr.kopKontak||'').trim()].filter(Boolean).join(' \u00b7 ');
    window._kopAlamat=al;try{if(al)localStorage.setItem('kopAlamatP',al);else localStorage.removeItem('kopAlamatP');}catch(e){}
  }
  if(pr.nama&&$('fNama')&&!window._namaSeo)$('fNama').value=pr.nama;
}
/* PROFIL AKUN — data yang guru isi saat mengklaim tersimpan di akunnya, jadi saat
   kembali (bahkan dari perangkat lain) form terisi sendiri. */
window._profilAkunSiap=(function(){
  if(!(GAKUN.email&&GAKUN.tok))return;
  window._cekHakPaket=false;
  return fetch('/api/akun',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({op:'status',email:GAKUN.email,tok:GAKUN.tok,ref:REFBY||'',vid:VID})})
   .then(function(r){return r.json()}).then(function(j){
     window._cekHakPaket=true;
     if(!j||!j.ok){tampilCooldownTersimpan();return;}
     if(j.tok){GAKUN.tok=j.tok;simpanAkun();}
     if(j.admin===true){
       /* Akun ADMIN_EMAIL juga merupakan admin penuh walau perangkat ini tidak
          membawa adminTok (mis. login langsung dari HP). Status akun datang
          async, jadi kelas kunci 4–8 yang sudah digambar harus disegarkan saat
          server mengesahkannya, bukan hanya pagar kliknya yang dilewati. */
       window._akunAdmin=true;
       try{aturPertemuanTier();}catch(e){}
       window._cooldownUntil=0;window._jatahHabis=false;
       clearInterval(window._cooldownJam);
       var cdAdmin=$('freeCooldown');if(cdAdmin)cdAdmin.remove();
       try{kunciBorangCooldown(false);}catch(e2){}
       sinkronTeksModeAdmin();
       try{sinkronGerbangPaket();}catch(e3){}
       try{bukaOtomatisMember();}catch(e4){}
     }
     var pr=j.profil;
     // kolom tanda tangan hanya untuk pemilik paket — datanya ikut akun
     window._hakSoal=!!(j.hak&&j.hak.soal);   // sudah punya Soal PTS/PAS → tawaran add-on tidak muncul
     if(j.hak&&j.hak.modul){
       hapusTagihan();
       tandaiPaket();
       /* sisa kuota paket → meteran borang & lanjutan sesudah tambah paket */
       window._kuotaPaket=j.paket||null;
       try{aturKuotaMeter();lanjutSusunSesudahBayar();}catch(eK){}
       if(pr){
         if(pr.nip&&!PDOK.nip)PDOK.nip=pr.nip;
         if(pr.kepsek&&!PDOK.kepsek)PDOK.kepsek=pr.kepsek;
         if(pr.nipkep&&!PDOK.nipkep)PDOK.nipkep=pr.nipkep;
         simpanPdokLokal();
       }
       try{bukaBlokTtd();}catch(e){}
     }else{
       /* Sesi valid tetapi tidak memiliki paket: pastikan borang gratis tidak
          mewarisi tampilan premium dari akun lain pada perangkat yang sama. */
       window._punyaPaket=false;
       document.body.classList.remove('berbayar');
       var pc=$('plusChoice'),fp=$('fPlus');if(pc)pc.hidden=true;if(fp)fp.checked=false;
       try{aturTATier();}catch(e){}
       tampilCooldownTersimpan();
     }
     if(j.admin===true)sinkronTeksModeAdmin();
     if(!pr)return;
     terapkanProfilAkun(pr);
     if(document.body.classList.contains('mode-hasil')){
       /* Status akun datang asynchronous, sering sesudah modul lama sudah
          dirender dari cache. Render ulang sekarang agar sekolah/logo profil
          terbaru langsung mengganti kop yang sedang terlihat dan diunduh. */
       if(window._lastR){window._noscroll=true;render(window._lastR.j,window._lastR.p,pr.nama||window._lastR.nama);}
       return;
     }
     var isi=function(id,v){var e=$(id);if(e&&!(e.value||'').trim()&&v)e.value=v;};
     isi('fNama',pr.nama);
     // urutan penting: jenjang → nama sekolah → daftar mapel disegarkan, sebab
     // mapel khas (Kemuhammadiyahan, Aswaja, dll.) baru muncul setelah nama
     // sekolahnya diketahui
     if(pr.jenjang&&$('fInti')&&!$('fInti').value){
       var ada=[].some.call($('fInti').options,function(o){return o.value===pr.jenjang;});
       if(ada){$('fInti').value=pr.jenjang;pilihInti();}
     }
     if(pr.sekolah&&$('fSekolah')&&!($('fSekolah').value||'').trim()){
       var pfx=($('sekPrefix')||{}).textContent||'';
       var nmSek=String(pr.sekolah);
       if(pfx&&nmSek.toLowerCase().indexOf(pfx.toLowerCase())===0)nmSek=nmSek.slice(pfx.length).trim();
       $('fSekolah').value=nmSek;
       try{sanitasiSekolah();}catch(e){}
       try{isiMapel();}catch(e){}
     }
     if(pr.mapel&&$('fMapel')&&!$('fMapel').value){
       $('fMapel').value=pr.mapel;
       if($('fMapel').value===pr.mapel){isiMateri();}
     }
     if(pr.kelas&&$('fKelas')){
       var adaK=[].some.call($('fKelas').options,function(o){return o.value===pr.kelas;});
       if(adaK)$('fKelas').value=pr.kelas;
     }
     if(pr.wa)GAKUN.wa=GAKUN.wa||pr.wa;
     try{tampilKopPrev();}catch(e){}
     trk('profilpulih',{});
     // logo/sekolah mungkin berubah tanpa ada perubahan kolom formulir.
     try{tampilKopPrev();}catch(e){}
   }).catch(function(){window._cekHakPaket=true;tampilCooldownTersimpan();});
})();
/* Setelah modul terbuka di browser tujuan: LANGSUNG unduh, bukan menyuruh guru
   mencari tombolnya lagi. Word bisa dipicu sendiri (blob). PDF TIDAK BISA —
   dialog cetak/simpan wajib lahir dari sentuhan asli, jadi untuk PDF kita
   sodorkan satu tombol besar (satu ketukan, bukan mencari-cari). Lembar ini
   juga jadi cadangan bila unduhan otomatis Word ditahan setelan browser. */
function unduhOtomatisJembatan(){
  var jenis=window._dlAuto;if(!jenis)return;window._dlAuto='';
  if(!(GKLAIM&&GKLAIM.dok))return;
  /* datang dari browser dalam aplikasi untuk PPT → langsung ke kartu PPT */
  if(jenis==='ppt'){trk('cta',{k:'wvauto',j:'ppt'});try{keKartuPpt();}catch(e){}return;}
  var pdf=(jenis==='pdf');
  try{var b=$('unduhBox');if(b)b.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
  trk('cta',{k:'wvauto',j:jenis});
  var ada=$('wvSheet');if(ada)ada.remove();
  var d=document.createElement('div');d.id='wvSheet';
  d.innerHTML='<div class="wmKotak"><div class="wmJudul">️ Modul Anda sudah terbuka</div>'
   +'<div class="wmTeks">'+(pdf
      ? 'Tinggal <b>satu ketukan</b> untuk menyimpan PDF-nya (browser wajib disentuh dulu sebelum membuka dialog simpan).'
      : 'Berkas Word <b>sedang diunduh otomatis</b> — cek panel notifikasi atau folder Download. Belum muncul? Ketuk tombol di bawah.')+'</div>'
   +'<button class="cta" style="width:100%" onclick="document.getElementById(\'wvSheet\').remove();trk(\'cta\',{k:\'wvautotap\',j:\''+jenis+'\'});'+(pdf?'unduhPdf()':'unduhWord()')+'">'
   +(pdf?'️ Simpan PDF sekarang':' Unduh Word sekarang')+'</button>'
   +'<div class="wmBatal" onclick="document.getElementById(\'wvSheet\').remove()">sudah tersimpan ✓</div></div>';
  document.body.appendChild(d);
  if(!pdf)setTimeout(function(){try{unduhWord();}catch(e){}},500);
  /* Lembar ini cuma konfirmasi — 6 dtk setelah unduhan otomatis berjalan ia
     menutup dirinya, supaya tawaran paket (yang sopan menunggu wvSheet) bisa
     tampil SETELAH guru menerima berkasnya di browser baru — bukan tidak
     pernah tampil karena lembarnya dibiarkan terbuka. Varian PDF butuh
     ketukan guru, jadi dibiarkan sampai disentuh. */
  if(!pdf)setTimeout(function(){try{var s=$('wvSheet');if(s)s.remove();}catch(e){}},6500);
}
/* pendaratan JEMBATAN webview→Chrome: /modul?e=..&tok=..&n=..&w=..&buka=.. —
   sesi ditanam dulu, lalu pembuka rak di bawah yang membuka modulnya.
   HARUS berjalan sebelum IIFE ?buka= (dia butuh GAKUN yang sudah terisi). */
(function(){
  try{
    var q=new URLSearchParams(location.search);
    var em=q.get('e'),tk=q.get('tok');
    if(!em||!tk)return;
    GAKUN.email=em.toLowerCase();GAKUN.tok=tk;
    var w=waSah(q.get('w')||'');if(w)GAKUN.wa=w;
    simpanAkun();
    var n=q.get('n')||'';
    if(n){
      if($('fNama'))$('fNama').value=n;
      GKLAIM=GKLAIM||{};if(!GKLAIM.nama)GKLAIM.nama=n;
    }
    window._jembatan=true;   // penanda utk jaring pengaman pembuka otomatis
    var dl=(q.get('dl')||'').toLowerCase();
    if(dl==='word'||dl==='pdf'||dl==='ppt')window._dlAuto=dl;   // niat unduh dibawa dari webview
    trk('cta',{k:'wvsambung'});
    // kredensial dibuang dari alamat; buka= dibiarkan untuk pembuka rak di bawah
    q.delete('e');q.delete('tok');q.delete('n');q.delete('w');q.delete('dl');
    history.replaceState(history.state,'',location.pathname+(q.toString()?'?'+q.toString():''));
  }catch(e2){}
})();
/* tautan dalam dari RAK member area: /modul?buka=<base64 {j,mp,k,m}> —
   modul milik akun langsung diambil & ditampilkan tanpa mengisi form lagi */
(function(){
  var m=(location.search||'').match(/[?&]buka=([^&]+)/);
  if(!m)return;
  try{
    var o=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
    if(!o||!o.m||!(GAKUN.email&&GAKUN.tok))return; // belum masuk → biarkan alur biasa
    /* Pemeriksaan profil akun (/api/akun) hanya dipakai untuk nama & sekolah
       di kop. Dulu modul baru diminta SESUDAH pemeriksaan itu selesai — bila
       ia lambat, guru menatap layar "Mengambil modul…" lebih lama tanpa
       alasan. Kini ditunggu paling lama 1,5 detik. */
    Promise.race([Promise.resolve(window._profilAkunSiap).catch(function(){}),new Promise(function(r){setTimeout(r,1500);})]).then(function(){
      var nm=($('fNama')&&$('fNama').value)||(GKLAIM&&GKLAIM.nama)||'';
      if(!nm){try{var h=JSON.parse(localStorage.getItem('cobaHasil')||'null');if(h&&h.nama)nm=h.nama;}catch(e) {}}
      if(nm&&$('fNama'))$('fNama').value=nm;
      // Sekolah dari tautan hanya cadangan; profil terbaru sudah memasang _sekPaksa.
      if(o.s&&!window._sekPaksa)window._sekPaksa=o.s;
      var p={jenjang:o.j||'',mapel:o.mp||'',kelas:o.k||'',semester:o.sm||'',materi:o.m};
      window._dariRak=true;window._pRak=p;
      if(o.dm){window._dimK=String(o.dm).split(',').filter(Boolean).slice(0,3);try{segarDimensiChips();}catch(e){}}
      if(o.bk){try{pasangIsiBuku(String(o.bk).split('|'));}catch(e){}}
      if(o.ct&&$('fCatatan'))$('fCatatan').value=String(o.ct).slice(0,200);
      if(o.md){window._modelK=String(o.md);try{tampilInfoModel(window._modelK);}catch(e){}try{[].forEach.call(document.querySelectorAll('#mchips button'),function(b){b.classList.toggle('on',(b.getAttribute('data-m')||'')===window._modelK);});}catch(e){}}
      layarBuka(nm||'Bapak/Ibu Guru',p,'Mengambil modul dari rak Anda…');
      gBukaMilik({jenjang:p.jenjang,mapel:p.mapel,kelas:p.kelas,semester:p.semester,materi:p.materi});
    });
    var jaga=0,iv=setInterval(function(){
      /* ditunggu sampai modul tampil ATAU pengambilannya dinyatakan gagal
         (gBukaGagal: pesan + Coba lagi) — 2 percobaan ≈ 85 dtk */
      if(document.body.classList.contains('mode-hasil')||window._bukaRakGagal||jaga++>320){
        clearInterval(iv);layarTutup(false);
        try{unduhOtomatisJembatan();}catch(e2){}
        /* rak Member Area: tombol " Resep Poster" → buka resepnya langsung */
        if(/[?&]ke=resep(&|$)/.test(location.search))setTimeout(function(){try{bukaResepPoster('rak');}catch(e3){}},600);
        /* rak Member Area: tombol "️ Unduh PPT" → gulir ke kartu PPT (dimuat menyusul) */
        if(/[?&]ke=ppt(&|$)/.test(location.search))keKartuPpt();
        /* rak Member Area: " Susun ulang" → lembar susun ulang terbuka (atau kartu versinya bila sudah dipakai) */
        if(SUSUN_ULANG_AKTIF&&/[?&]ke=ulang(&|$)/.test(location.search)){window._bukaSuNanti=true;try{pasangKartuSusunUlang();}catch(e3){}}
      }
    },250);
  }catch(e){}
})();
/* JARING PENGAMAN JEMBATAN — mendarat dari webview tapi muatan ?buka kosong
   atau tak terbaca (mis. tautan terpotong saat disalin, atau klaim belum
   sempat tersimpan waktu tautan dibuat). Sesi sudah tertanam, jadi tanya
   server: modul apa yang sudah jadi milik akun ini → buka otomatis. Guru
   tidak pernah lagi disuruh mengisi borang dari nol setelah pindah browser. */
(function(){
  try{
    if(!window._jembatan||window._dariRak)return;
    if(!(GAKUN.email&&GAKUN.tok))return;
    gPost({op:'milikku',email:GAKUN.email,tok:GAKUN.tok}).then(function(x){
      if(!x||!x.ok||!x.k||!x.k.m)return;
      if(window._dariRak||document.body.classList.contains('mode-hasil'))return;
      var k=x.k;
      if(k.nm&&$('fNama')&&!($('fNama').value||'').trim())$('fNama').value=k.nm;
      if(k.sek&&!window._sekPaksa)window._sekPaksa=k.sek;
      if(k.wa&&!GAKUN.wa){GAKUN.wa=k.wa;try{simpanAkun();}catch(e){}}
      window._dariRak=true;
      var p={jenjang:k.j||'',mapel:k.mp||'',kelas:k.k||'',semester:k.s||'',materi:k.m};
      var nm=($('fNama')&&$('fNama').value)||k.nm||'Bapak/Ibu Guru';
      trk('cta',{k:'wvpulih'});
      layarBuka(nm,p,'Membuka modul Anda…');
      gBukaMilik(p);
      var jaga=0,iv=setInterval(function(){
        if(document.body.classList.contains('mode-hasil')||jaga++>80){
          clearInterval(iv);layarTutup(false);
          try{unduhOtomatisJembatan();}catch(e2){}
        }
      },250);
    }).catch(function(){});
  }catch(e){}
})();
/* TOMBOL KEMBALI TIDAK PERNAH DITAHAN (pemilik, 26 Des 2026).

   Aturan spam Google "back button hijacking" (berlaku 15 Jun 2026): situs tidak
   boleh mengutak-atik riwayat peramban sehingga pengunjung tidak bisa segera
   kembali ke halaman asalnya. Penangan lama menambah riwayat DI DALAM popstate:
   Back pertama menyodorkan lembar email, dan di daftar paket Back berputar
   tanpa ujung (gantiJalan → pilihJalan membuka daftar yang sama lagi).

   Aturan sekarang — jangan dilanggar:
   · popstate TIDAK PERNAH memanggil pushState dan tidak pernah membuka apa pun;
   · riwayat hanya ditambah entriHasil(), sesudah guru benar-benar mengetuk;
   · ada lembar terbuka → Back menutupnya; selain itu Back ke borang, lalu keluar.
   Pengganti lembar yang dulu disodorkan: kartu #modulJadi di atas borang. */
window.addEventListener('popstate',function(){
  if($('hasil').style.display!=='block'){
    /* sisa entri dari tombol "‹ Ubah isian" (borang sudah tampil): dilewati,
       supaya satu tekanan tidak terasa mati */
    if(window._entriBasi){window._entriBasi=false;try{history.back();}catch(e){}}
    else if(history.state&&history.state.c===1)window._entriBasi=true;
    return;
  }
  if(tutupLapisan())return;
  kembaliForm();
});
/* Lembar yang menutupi modul → ditutup, modulnya kembali terlihat. */
function tutupLapisan(){
  var b=document.body.classList,dc=$('duaCara');
  if(b.contains('sheet-on')){tutupSheet();return true;}
  if($('freeOfferOverlay')){kembaliDariFreeOffer();return true;}
  if(b.contains('tawaranModal')||b.contains('jalanCepat')||(dc&&dc.style.display==='block')){kembaliKeModul();return true;}
  return false;
}
// pulihkan hasil terakhir — browser HP sering memuat ulang halaman diam-diam
// (pull-to-refresh tak sengaja / tab dibuang dari memori saat pindah aplikasi)
(function(){
  try{
    /* Pengguna yang kembali sebelum lima jam langsung melihat status ringkas,
       bukan popup penjualan. Timestamp berasal dari respons server yang ikut
       disimpan dalam gKlaim; reload tidak pernah membuat timer baru. */
    if(GKLAIM&&Number(GKLAIM.nextFreeAt)>Date.now()&&!window._punyaPaket&&window._akunAdmin!==true){
      window._cooldownUntil=Number(GKLAIM.nextFreeAt);
      if(typeof GKLAIM.sisa==='number')window._sisaGratis=GKLAIM.sisa;
      tampilCooldownTersimpan();
    }
    tampilTombolRiwayat();
    // perangkat admin: setiap refresh mulai bersih (riwayat tetap bisa dibuka manual)
    if(KUNCI||TOKA) return;
    if(window._dariRak) return; // sedang membuka modul dari rak member area
    /* DATANG UNTUK MEMBUAT MODUL BARU — jangan buka ulang hasil lama.
       Tombol "️ Buat Modul Baru" di Member Area menuju /modul?src=app; dulu
       hasil modul sebelumnya (cobaHasil, < 24 jam) langsung digambar ulang,
       sehingga pembeli yang ingin menyusun modul berikutnya justru kembali ke
       halaman hasil lamanya (laporan pemilik, 23 Okt 2026). ?baru=1 untuk
       tautan lain yang berniat sama. Modul lama tetap ada di Riwayat dan
       Member Area. */
    /* Sama untuk tombol unduh halaman SEO yang belum menyebut materi
       (halaman juara, hub jenjang/mapel, halaman per kelas): guru datang
       untuk memilih materi, bukan untuk modul lamanya. */
    try{var qb=new URLSearchParams(location.search);if(qb.get('src')==='app'||qb.get('baru')==='1'||(qb.get('from')==='seo'&&!qb.get('materi')))return;}catch(e){}
    var h=JSON.parse(localStorage.getItem('cobaHasil')||'null');
    if(!h||!h.j||!h.p||!h.nama) return;
    if((Date.now()-(h.t||0))>86400000) return; // kadaluarsa 24 jam
    /* Datang membawa MATERI LAIN (tautan halaman SEO modul kedua): jangan
       membuka ulang hasil modul sebelumnya. Dulu guru yang mencari modul
       berikutnya justru disodori modul pertamanya — tepat di perjalanan modul
       kedua, tempat jatah habis dan paket biasanya dibeli. Berlaku untuk
       kedua varian uji borang. */
    try{var qm=(new URLSearchParams(location.search).get('materi')||'').trim().toLowerCase();
      if(qm&&qm!==String(h.p.materi||'').trim().toLowerCase())return;}catch(e){}
    $('fNama').value=h.nama;
    if(h.p.jenjang){pilihJenjang(h.p.jenjang,h.st||'s',h.pfk||'');isiMapel();}
    if(h.sek){$('fSekolah').value=h.sek;sanitasiSekolah();}
    tampilKopPrev();
    if(h.p.hambatan)window._hambatan=h.p.hambatan;
    if(h.p.isiBuku&&h.p.isiBuku.length){try{pasangIsiBuku(h.p.isiBuku);}catch(e){}}
    gambarHambatan();
    pulihMapel(h.p.mapel);
    if(h.p.kelas)$('fKelas').value=h.p.kelas;
    isiMateri();
    pulihMateri(h.p.materi,h.p.bab);
    window._noscroll=true;
    render(h.j,h.p,h.nama);
  }catch(e){}
})();
try{if(history.state&&history.state.c===1&&$('hasil').style.display!=='block')window._entriBasi=true;}catch(e){}
</script>
<script src="/kop-instansi.js"></script>
<script src="/chat-admin.js?v=5"></script>
<script>
/* KOTAK CHAT ADMIN melayang di HALAMAN HASIL (chat-admin.js): hanya untuk
   guru yang sudah masuk (GAKUN bertoken) DAN sudah mengklaim modul dengan
   emailnya (sudahKlaim), dan hanya saat hasil modul tampil.
   Tidak di mode admin. Tombolnya di atas penanda halaman (#halInd, bawah
   86 px) dan bilah bawah, supaya tidak menutupi keduanya. Konteks modul
   yang sedang dibuka ikut terkirim agar admin tahu pesan ini tentang apa. */
if(window.ChatAdmin)ChatAdmin.pasang({
  sumber:'chath', bawah:134, aktif:!ADMIN_MODUL, keWa:'6281935935012', bot:true,
  akun:function(){return (window.GAKUN&&GAKUN.email&&GAKUN.tok)?{email:GAKUN.email,tok:GAKUN.tok}:null;},
  simpanTok:function(t){if(window.GAKUN){GAKUN.tok=t;try{simpanAkun();}catch(e){}}},
  tampil:function(){var h=document.getElementById('hasil');if(!sudahKlaim())return false;return window._chatSaatGagal===true||document.body.classList.contains('mode-hasil')||(!!h&&h.style.display==='block');},
  konteks:function(){var p=((window._lastR||{}).p)||window._pSusun||{};return {j:p.jenjang,mp:p.mapel,k:p.kelas,m:p.materi,nm:p.nama,sek:p.sekolah,wa:(window.GAKUN&&GAKUN.wa)||''};},
  jawabDulu:function(lanjut){return jawabChatUnduh(lanjut);}
});
</script>
<script src="/lanjut-bayar.js" defer></script>
<script src="/tawar-soal.js" defer></script>
<script src="/yakin-bayar.js" defer></script>
<script src="/email-benar.js" defer></script>
</body>
</html>
