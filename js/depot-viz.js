/* Section "Forecast A vs B per depot" (halaman dengan viz:'depot': Commit Material M+1 dan M+2; label lewat DV_CFG).
   Peta panas: baris = depot, kolom = material, warna = arah dan besar selisih (diverging biru/merah, abu = hampir sama).
   Angka ada di tooltip dan panel rincian depot (terurut dari selisih terbesar), bukan di tiap sel.
   Data contoh: angka dibuat, hanya struktur 41 material x (M2, M1, SELISIH) yang mengikuti server. */
const DV_EMPTY=/^(M\.DIESEL|AVGAS|MFO 380|PERTAMAX GREEN|BIO FAME|BIOFAME-NPSO|AVTUR|(PREMIUM|KEROSINE|PERTAMAX|PERTAMINA DEX|PERTAMAX TURBO|PDEX50PPM)_MIX)$/; // di server umumnya kosong
/* Nama depot asli dari ComPOT.aspx (10 dari 150, halaman 1). Angka tetap contoh. */
const DV_DEPOT=["Medan", "Kisaran", "Siantar", "Sibolga", "Sitoli", "Sabang", "Lhok Seumawe", "Krueng Raya", "Meulaboh", "Simeulue"];
/* Per halaman: a/b = nama kolom (selisih = b − a), sa/sb = versi pendek untuk kartu,
   code = tampilkan kolom Code, just = judul panel Justifikasi. Kode depot di sini kode contoh, bukan kode asli. */
const DV_CFG={
  'commit-m1':{a:'M2',b:'M1',sa:'M2',sb:'M1'},
  'commit-m2':{a:'M2 Region',b:'M2',sa:'Region',sb:'M2',code:1,just:'Justifikasi M+2'}};
const dvCfg=id=>DV_CFG[id]||DV_CFG['commit-m1'];
function dvData(yr,mo){
  const r=rng('dviz'+yr+'-'+mo),dep=DV_DEPOT.map(n=>'Depot - Fuel - '+n);
  return dep.map((d,i)=>({d,code:'DP'+String(i+1).padStart(2,'0'),v:Object.fromEntries(MAT41.map(m=>{
    if(r()<(DV_EMPTY.test(m)?.85:.08))return [m,null];
    const m2=Math.round(300+r()*8000),pct=(r()+r()+r()-1.5)*.16,m1=Math.round(m2*(1+pct));
    return [m,{m2,m1,sel:m1-m2,pct:(m1-m2)/m2*100}];
  }))}));
}
const dvPct=p=>(p>0?'+':p<0?'−':'')+Math.abs(p).toFixed(1).replace('.',',')+'%';
const dvNum=n=>(n>0?'+':n<0?'−':'')+kitFmt(Math.abs(n));
/* 3 langkah per arah + netral: <1% abu, 1–5, 5–10, ≥10 */
const dvBin=p=>{const a=Math.abs(p);return a<1?'0':(p>0?'b':'r')+(a<5?1:a<10?2:3)};
const NOMATCH='<p class="col-span-full py-10 text-center text-mute">Tidak ada depot yang cocok.</p>';
const DV_BINS=[['r3','Turun ≥10%'],['r2','Turun 5–10%'],['r1','Turun 1–5%'],['0','Selisih <1%'],['b1','Naik 1–5%'],['b2','Naik 5–10%'],['b3','Naik ≥10%']];
function forecastLegend(comparison, mapHint = false) {
  const swatch = (color, label) => `<span class="flex items-center gap-1.5"><i aria-hidden="true" class="w-3 h-3 rounded-[4px]" style="background:var(--dv-${color})"></i>${K.esc(label)}</span>`;
  return `<div class="${PANEL} mt-2 px-3 py-2.5">
    <h3 class="text-[13px] font-medium">Keterangan</h3>
    <p class="mt-0.5 text-[12.5px] text-mute">Warna menunjukkan selisih ${K.esc(comparison)}.${mapHint?' Pilih depot di tab Map untuk melihat angkanya.':''} Data contoh.</p>
    <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-mute">${DV_BINS.map(([color,label])=>swatch(color,label)).join('')}<span class="flex items-center gap-1.5"><i aria-hidden="true" class="w-3 h-3 rounded-[4px] border border-dashed border-line3"></i>Kosong</span></div>
  </div>`;
}

function forecastJustification(title, region) {
  const empty = 'Belum ada justifikasi.';
  return `<section class="${PANEL} mt-2 p-3" aria-label="${K.esc(title)}">
    <h3 class="text-[13px] font-medium">${K.esc(title)}</h3>
    ${region
      ? `<dl class="mt-2 grid grid-cols-[minmax(96px,auto)_1fr] gap-x-4 gap-y-1 text-[13px]"><dt class="text-mute">${K.esc(region)}</dt><dd class="text-dim">${empty}</dd></dl>`
      : `<p class="mt-2 text-[13px] text-dim">${empty}</p>`}
  </section>`;
}

function depotVizHTML(p){
  const C=dvCfg(p.id);
  return `<section class="${SEC} mt-4" aria-labelledby="dvH">
  <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-2.5 pt-1.5 pb-2">
    <div><h2 id="dvH" class="text-[14px] font-medium">Forecast ${C.a} vs ${C.b} per depot</h2></div>
    <label class="flex items-center gap-2 text-[13px] text-soft cursor-pointer"><button type="button" id="dvMix" class="tog off" role="switch" aria-checked="false" aria-label="Tampilkan material _MIX dan _TOTAL"></button>Tampilkan _MIX dan _TOTAL</label>
  </div>
  <div id="dvTiles" class="flex overflow-x-auto rounded-t-xl"></div>
  <div class="mt-2 ${PAGE_TOOLBAR}">
    <div class="w-full sm:max-w-[294px]"><div id="dvQWrap" class="relative"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-mute pointer-events-none" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input id="dvQ" aria-label="Cari depot" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="dvQList" autocomplete="off" placeholder="Cari depot" class="w-full h-7 pl-9 pr-9 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute"><ul id="dvQList" role="listbox" class="hidden absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto p-1 rounded-xl border border-line bg-card shadow-lg text-[13px]"></ul></div></div>
    ${inlineFilter('dvBulan','Bulan')}${inlineFilter('dvTahun','Tahun')}
  </div>
  <div id="dvTabs" class="mt-2">
  <div role="tablist" aria-label="Tampilan" class="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">
    <button type="button" role="tab" id="dvT2" aria-controls="dvP2" aria-selected="true" class="h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">Table</button>
    <button type="button" role="tab" id="dvT1" aria-controls="dvP1" aria-selected="false" class="h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">Card</button>
    <button type="button" role="tab" id="dvT0" aria-controls="dvP0" aria-selected="false" class="h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium">Map</button>
  </div>
  <div role="tabpanel" id="dvP2" aria-labelledby="dvT2" hidden class="pt-2"><div class="${PANEL} overflow-hidden"><div class="scroll-x max-h-[560px] overflow-y-auto"><table id="dvTable" class="w-max min-w-full text-[13px] border-separate border-spacing-0"></table></div></div></div>
  <div role="tabpanel" id="dvP1" aria-labelledby="dvT1" hidden class="pt-2"><div id="dvCards" class="grid sm:grid-cols-2 xl:grid-cols-3 gap-2"></div></div>
  <div role="tabpanel" id="dvP0" aria-labelledby="dvT0" class="pt-2"><div class="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-2">
    <div class="${PANEL} p-3 min-w-0">
      <div class="scroll-x pb-1"><div id="dvGrid" class="grid gap-[2px] w-max"></div></div>
    </div>
    <div id="dvDetail" class="${PANEL} p-3 min-w-0" aria-live="polite"></div>
  </div>
  </div>
  </div>
  ${forecastLegend(`${C.b} terhadap ${C.a}`,true)}
  ${C.just ? forecastJustification(C.just, 'Region 3') : ''}
  <div id="dvTip" role="tooltip" class="hidden fixed z-50 pointer-events-none min-w-[200px] rounded-xl border border-line bg-card text-[12.5px] shadow-lg p-2.5"></div>
</section>`;
}

function mountDepotViz(){
  const C=dvCfg(CUR.id);
  let yr=CURRENT_PERIOD.tahun,mo=OPT.bulan.indexOf(CURRENT_PERIOD.bulan),q='';
  let D=dvData(yr,mo),grid=document.getElementById('dvGrid'),det=document.getElementById('dvDetail'),tip=document.getElementById('dvTip'),tog=document.getElementById('dvMix');
  let mix=false,sel=0;
  const V=()=>D.map((_,i)=>i).filter(i=>!q||D[i].d.toLowerCase().includes(q)); // indeks depot yang lolos pencarian
  const VD=()=>V().map(i=>D[i]);
  const mats=()=>MAT41.filter(m=>mix||!/_(MIX|TOTAL)$/.test(m));
  const tiles=()=>{let a=0,b=0;VD().forEach(x=>mats().forEach(m=>{const c=x.v[m];if(c){a+=c.m2;b+=c.m1}}));const s=b-a;
    document.getElementById('dvTiles').innerHTML=kitTile({label:'Total Value Forecast '+C.a,value:a,unit:'KL'})+kitTile({label:'Total Value Forecast '+C.b,value:b,unit:'KL'})
      +`<div class="rounded-xl border border-line bg-active px-3.5 pt-3 pb-3"><div class="text-[12.5px] text-soft">Selisih (${C.b} − ${C.a})</div><div class="mt-2.5 text-[22px] leading-none tracking-tight tabular-nums">${dvNum(s)} <span class="text-[12.5px] tracking-normal text-mute">KL</span></div><div class="mt-1.5 text-[12.5px] text-dim tabular-nums">${dvPct(a?s/a*100:0)} dari ${C.a}</div></div>`};
  const paintGrid=()=>{const ms=mats();
    grid.style.gridTemplateColumns=`minmax(132px,auto) repeat(${ms.length},22px)`;
    grid.innerHTML=`<span class="sticky left-0 z-[1] bg-card"></span>${ms.map(m=>`<span class="h-[112px] flex items-end justify-center pb-1.5 text-[11.5px] text-mute whitespace-nowrap [writing-mode:vertical-rl] rotate-180" title="${K.esc(m)}">${K.esc(m)}</span>`).join('')}`
      +D.map((x,i)=>!V().includes(i)?'':`<button type="button" data-dep="${i}" aria-pressed="${i===sel}" class="sticky left-0 z-[1] bg-card h-[22px] pl-2 pr-1.5 flex items-center gap-1.5 whitespace-nowrap text-left text-[12.5px] rounded-md border border-line text-soft cursor-pointer hover:bg-hover hover:text-fg hover:border-line2 aria-[pressed=true]:text-accent aria-[pressed=true]:border-accent aria-[pressed=true]:font-medium" aria-label="Rincian ${K.esc(x.d)}">${K.esc(x.d)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3 ml-auto shrink-0 opacity-60" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>`
        +ms.map(m=>{const c=x.v[m];return c?`<span data-dep="${i}" data-m="${K.esc(m)}" class="h-[22px] rounded-[4px] cursor-pointer" style="background:var(--dv-${dvBin(c.pct)})"></span>`
          :`<span data-dep="${i}" data-m="${K.esc(m)}" class="h-[22px] rounded-[4px] border border-dashed border-line2 cursor-pointer"></span>`}).join('')).join('');
    if (q) grid.querySelectorAll('button[data-dep]').forEach(button => kitMark(button, q));
  };
  const paintDetail=()=>{if(sel<0){det.innerHTML=NOMATCH;return}const x=D[sel],rows=mats().map(m=>[m,x.v[m]]),has=rows.filter(r=>r[1]).sort((a,b)=>Math.abs(b[1].pct)-Math.abs(a[1].pct)),none=rows.filter(r=>!r[1]).map(r=>r[0]);
    const up=has.filter(r=>r[1].pct>=1).length,dn=has.filter(r=>r[1].pct<=-1).length,cap=25;
    det.innerHTML=`<div class="flex items-baseline justify-between gap-2"><h3 class="font-medium">${K.esc(x.d)}</h3><span class="text-[12px] text-mute">${has.length} material</span></div>
      <p class="mt-0.5 text-[12.5px] text-mute">${up} naik · ${dn} turun · ${has.length-up-dn} hampir sama</p>
      <div class="mt-2.5 grid grid-cols-[minmax(0,1fr)_minmax(76px,38%)_64px] gap-x-2 text-[11.5px] text-mute pb-1 border-b border-line"><span>Material</span><span class="flex justify-between"><span>← Turun</span><span>Naik →</span></span><span class="text-right">Selisih</span></div>
      <ul class="max-h-[360px] overflow-y-auto divide-y divide-line">${has.map(([m,c])=>{const w=Math.min(Math.abs(c.pct)/cap,1)*100,col=c.pct>0?'var(--dv-b3)':'var(--dv-r3)';
        return `<li class="grid grid-cols-[minmax(0,1fr)_minmax(76px,38%)_64px] items-center gap-x-2 py-1.5" title="${C.a} ${kitFmt(c.m2)} KL → ${C.b} ${kitFmt(c.m1)} KL (${dvNum(c.sel)} KL)">
          <span class="min-w-0"><span class="block truncate text-[13px]">${K.esc(m)}</span><span class="block text-[11.5px] text-mute tabular-nums">${kitFmt(c.m2)} → ${kitFmt(c.m1)} KL</span></span>
          <span class="grid grid-cols-2 h-2 relative" aria-hidden="true"><span class="flex justify-end">${c.pct<0?`<i class="h-2 rounded-l-[4px]" style="width:${w}%;background:${col}"></i>`:''}</span><span class="flex">${c.pct>0?`<i class="h-2 rounded-r-[4px]" style="width:${w}%;background:${col}"></i>`:''}</span><i class="absolute left-1/2 -top-1 -bottom-1 w-px bg-line3"></i></span>
          <span class="text-right text-[13px] tabular-nums">${dvPct(c.pct)}</span></li>`}).join('')}</ul>
      ${none.length?`<details class="mt-2 text-[12.5px] text-mute"><summary class="cursor-pointer hover:text-fg">${none.length} material tanpa nilai</summary><p class="mt-1">${none.map(K.esc).join(', ')}</p></details>`:''}`;
    if (q) kitMark(det.querySelector('h3'), q);
  };
  /* Kartu: satu kartu per depot, kolom sama dengan tabel lama (M2, M1, SELISIH) per material; material kosong dilipat ke bawah */
  const paintCards=()=>{const ms=mats(),G='grid grid-cols-[minmax(0,1fr)_64px_64px_76px] gap-x-2';
    const cards = document.getElementById('dvCards');
    cards.innerHTML=VD().map(x=>{const has=ms.filter(m=>x.v[m]),none=ms.filter(m=>!x.v[m]);
      let a=0,b=0;has.forEach(m=>{a+=x.v[m].m2;b+=x.v[m].m1});const s=b-a,p=a?s/a*100:0;
      return `<article class="${PANEL} p-3 min-w-0 flex flex-col" aria-label="${K.esc(x.d)}">
        <div class="flex items-baseline justify-between gap-2"><h3 class="font-medium truncate">${K.esc(x.d)}${C.code?`<span class="font-normal text-mute"> · ${x.code}</span>`:''}</h3><span class="shrink-0 text-[12px] text-mute">${has.length} material</span></div>
        <dl class="mt-2 grid grid-cols-3 gap-2 text-[12px]">${[['Forecast '+C.sa,kitFmt(a)],['Forecast '+C.sb,kitFmt(b)],['Selisih',dvNum(s)]].map(([k,v])=>`<div class="rounded-lg bg-active px-2 py-1.5 min-w-0"><dt class="text-mute">${k}</dt><dd class="mt-0.5 text-[14px] tabular-nums truncate">${v}</dd></div>`).join('')}</dl>
        <p class="mt-1 text-[12px] text-mute tabular-nums">KL · ${dvPct(p)} dari ${C.a}</p>
        <div class="mt-2 ${G} text-[11.5px] text-mute pb-1 border-b border-line"><span>Material</span><span class="text-right">${C.sa}</span><span class="text-right">${C.sb}</span><span class="text-right">Selisih</span></div>
        <ul class="max-h-[264px] overflow-y-auto divide-y divide-line">${has.map(m=>{const c=x.v[m];
          return `<li class="${G} items-center py-1.5 text-[12.5px] tabular-nums" title="${K.esc(m)}: ${dvPct(c.pct)}"><span class="truncate">${K.esc(m)}</span><span class="text-right">${kitFmt(c.m2)}</span><span class="text-right">${kitFmt(c.m1)}</span><span class="flex items-center justify-end gap-1.5">${dvNum(c.sel)}<i aria-hidden="true" class="w-2 h-2 shrink-0 rounded-[3px]" style="background:var(--dv-${dvBin(c.pct)})"></i></span></li>`}).join('')}</ul>
        ${none.length?`<details class="mt-auto pt-2 text-[12px] text-mute"><summary class="cursor-pointer hover:text-fg">${none.length} material tanpa nilai</summary><p class="mt-1">${none.map(K.esc).join(', ')}</p></details>`:''}
      </article>`}).join('')||NOMATCH;
    if (q) cards.querySelectorAll('h3').forEach(heading => kitMark(heading, q));
  };
  /* Tabel: susunan sama dengan tabel lama (Depot | per material: M2, M1, SELISIH) + baris total; header dan kolom Depot menempel */
  const paintTable=()=>{const ms=mats(),c='py-2 px-3 text-right whitespace-nowrap tabular-nums border-b border-line',g=' border-l border-line',tot={};
    const cells=v=>v?[kitFmt(v.m2),kitFmt(v.m1),`<span class="inline-flex items-center gap-1.5">${dvNum(v.sel)}<i aria-hidden="true" class="w-2 h-2 rounded-[3px]" style="background:var(--dv-${dvBin(v.pct)})"></i></span>`]:['<span class="text-dim">–</span>','<span class="text-dim">–</span>','<span class="text-dim">–</span>'];
    VD().forEach(x=>ms.forEach(m=>{const v=x.v[m];if(!v)return;const t=tot[m]||(tot[m]={m2:0,m1:0});t.m2+=v.m2;t.m1+=v.m1}));
    const table = document.getElementById('dvTable');
    table.innerHTML=`<thead class="sticky top-0 z-[2] text-[12.5px] text-mute"><tr class="bg-raise"><th scope="col" rowspan="2" class="py-2 px-3 text-center font-medium border-b border-line">No.</th><th scope="col" rowspan="2" class="py-2 px-3 text-left font-medium align-bottom border-b border-line kit-stk kit-stk-edge left-0 min-w-[160px]">Depot</th>${C.code?'<th scope="col" rowspan="2" class="py-2 px-3 text-left font-medium align-bottom border-b border-line">Code</th>':''}${ms.map(m=>`<th scope="colgroup" colspan="3" class="py-2 px-3 text-center font-medium whitespace-nowrap text-fg border-b border-line${g}">${K.esc(m)}</th>`).join('')}</tr>
      <tr class="bg-raise">${ms.map(()=>['Forecast '+C.a,'Forecast '+C.b,'Selisih'].map((h,i)=>`<th scope="col" class="py-1.5 px-3 text-right font-medium whitespace-nowrap border-b border-line${i?'':g}">${h}</th>`).join('')).join('')}</tr></thead>
      <tbody>${VD().map((x, index)=>`<tr class="hover:bg-hover"><td class="py-2 px-3 text-center tabular-nums border-b border-line">${index + 1}</td><th scope="row" class="py-2 px-3 text-left font-normal whitespace-nowrap border-b border-line kit-stk kit-stk-edge left-0">${K.esc(x.d)}</th>${C.code?`<td class="py-2 px-3 border-b border-line tabular-nums text-mute">${x.code}</td>`:''}${ms.map(m=>cells(x.v[m]).map((v,i)=>`<td class="${c}${i?'':g}">${v}</td>`).join('')).join('')}</tr>`).join('')||`<tr><td colspan="${ms.length * 3 + (C.code ? 3 : 2)}" class="py-10 text-center text-mute">Tidak ada depot yang cocok.</td></tr>`}</tbody>
      <tfoot class="sticky bottom-0 z-[2] font-medium"><tr class="bg-raise"><td></td><th scope="row" class="py-2 px-3 text-left font-medium kit-stk kit-stk-edge left-0 !bg-raise">Total</th>${C.code?'<td></td>':''}${ms.map(m=>{const t=tot[m];return cells(t&&{...t,sel:t.m1-t.m2,pct:(t.m1-t.m2)/t.m2*100}).map((v,i)=>`<td class="${c.replace(' border-b border-line','')}${i?'':g}">${v}</td>`).join('')}).join('')}</tr></tfoot>`;
    if (q) table.querySelectorAll('tbody th[scope="row"]').forEach(cell => kitMark(cell, q));
  };
  const all=()=>{const v=V();if(!v.includes(sel))sel=v.length?v[0]:-1;tiles();paintGrid();paintDetail();paintCards();paintTable()};
  const reload=()=>{D=dvData(yr,mo);sel=0;all()};
  kitTabs(document.getElementById('dvTabs'));
  grid.addEventListener('click',e=>{const t=e.target.closest('[data-dep]');if(!t)return;sel=+t.dataset.dep;paintGrid();paintDetail();
    if(t.tagName==='BUTTON')grid.querySelector(`button[data-dep="${sel}"]`).focus()});
  grid.addEventListener('pointerover',e=>{const t=e.target.closest('[data-m]');if(!t){tip.classList.add('hidden');return}
    const x=D[+t.dataset.dep],m=t.dataset.m,c=x.v[m];
    tip.innerHTML=`<div class="font-medium">${K.esc(m)}</div><div class="text-mute mb-1.5">${K.esc(x.d)}</div>`+(c?[['Value Forecast '+C.a,kitFmt(c.m2)+' KL'],['Value Forecast '+C.b,kitFmt(c.m1)+' KL'],['Selisih',dvNum(c.sel)+' KL ('+dvPct(c.pct)+')']]
      .map(([a,b])=>`<div class="flex justify-between gap-4"><span class="text-mute">${a}</span><span class="tabular-nums">${b}</span></div>`).join(''):'<div class="text-mute">Tidak ada nilai</div>');
    const r=t.getBoundingClientRect();tip.classList.remove('hidden');
    Object.assign(tip.style,{left:Math.max(8,Math.min(r.left+r.width/2-tip.offsetWidth/2,innerWidth-tip.offsetWidth-8))+'px',top:(r.top-tip.offsetHeight-8<8?r.bottom+8:r.top-tip.offsetHeight-8)+'px'})});
  grid.addEventListener('pointerleave',()=>tip.classList.add('hidden'));
  addEventListener('scroll',()=>tip.classList.add('hidden'),true);
  document.body.appendChild(tip); // di luar section: ancestor dengan transform (.rise) membuat fixed salah posisi
  tog.addEventListener('change',()=>{mix=tog.getAttribute('aria-checked')==='true';all()}); // kit.js sudah membalik toggle saat diklik
  kitDropdown(document.getElementById('dvBulan'),OPT.bulan.map(x=>[x,x]),{
    prefix:'Bulan',endIcon:CALENDAR_ICON,clearLabel:'Bulan',resetValue:CURRENT_PERIOD.bulan,selected:[OPT.bulan[mo]],
    onChange:([month])=>{mo=OPT.bulan.indexOf(month);reload()}
  });
  kitDropdown(document.getElementById('dvTahun'),[...new Set([...MONTHLY_YEARS,CURRENT_PERIOD.tahun])].map(x=>[x,x]),{
    prefix:'Tahun',endIcon:CALENDAR_ICON,clearLabel:'Tahun',resetValue:CURRENT_PERIOD.tahun,selected:[yr],
    onChange:([year])=>{yr=year;reload()}
  });
  const qi=document.getElementById('dvQ'),ql=document.getElementById('dvQList');
  kitSearchClear(qi);qi.nextElementSibling.classList.add('absolute','right-2','top-1/2','-translate-y-1/2'); // X di dalam field
  // dropdown pencarian: saran = depot yang namanya memuat teks; klik saran = pilih depot itu saja
  const pick=d=>{qi.value=d;q=d.toLowerCase();ql.classList.add('hidden');qi.setAttribute('aria-expanded','false');all()};
  qi.addEventListener('input',()=>{const t=qi.value.trim().toLowerCase(),m=t?D.map(x=>x.d).filter(d=>d.toLowerCase().includes(t)).slice(0,8):[];
    q=t;ql.innerHTML=m.map(d=>`<li role="option"><button type="button" data-pick="${K.esc(d)}" class="w-full h-8 px-2.5 rounded-lg text-left hover:bg-hover">${K.esc(d)}</button></li>`).join('');
    kitMark(ql, t);
    ql.classList.toggle('hidden',!m.length);qi.setAttribute('aria-expanded',String(!!m.length));all()});
  ql.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b)pick(b.dataset.pick)});
  qi.addEventListener('keydown',e=>{if(e.key==='Escape')ql.classList.add('hidden');if(e.key==='Enter'){const f=ql.querySelector('[data-pick]');if(f){e.preventDefault();pick(f.dataset.pick)}}});
  document.addEventListener('click',e=>{if(!e.target.closest('#dvQWrap'))ql.classList.add('hidden')});
  all();
}
