/* Halaman Commit Status > Pusat dan Region (viz:'pusat'): tab per fungsi, tiap tab berisi tabel Commit Status M+2 dan M+1.
   Region = tampilan yang sama, hanya baris region pengguna (contoh: Ex UPMS 3); lihat PS_CFG.
   Susunan mengikuti ComStatusOT.aspx: baris = region, kolom = material (grup "Material"), sel = status commit. Tanpa pagination.
   Daftar material per fungsi dan statusnya data contoh. Baris fungsi di bawah nama material hanya di tab Gabungan,
   karena di tab lain isinya sama semua. */
const PS_MAT={Retail:['PERTALITE','PERTAMAX','PERTAMAX TURBO','DEXLITE','PERTAMINA DEX','BIOSOLAR-B40'],'Own Use':['SOLAR','M.DIESEL'],
  Industri:['SOLAR','MFO 380','M.BAKAR','KEROSINE'],'Key Account Officer':['PERTAMAX','DEXLITE','BIOSOLAR-B40'],
  Aviasi:['AVTUR','AVGAS','NEAT SUSTAINABLE AVIATION FUEL'],BOC:['SOLAR','MFO 380']};
const PS_TABS=[...Object.keys(PS_MAT),'Gabungan'];
const PS_CFG={'cs-pusat':{t:'Pusat'},'cs-region':{t:'Region',reg:['Ex UPMS 3']}};
const psCfg=id=>PS_CFG[id]||PS_CFG['cs-pusat'];

function pusatHTML(p){
  const C=psCfg(p.id);
  const tab='h-9 px-3 sm:px-4 border-b-2 border-transparent whitespace-nowrap text-mute hover:text-fg aria-selected:border-accent aria-selected:text-fg aria-selected:font-medium';
  return `<section aria-label="Commit Status ${C.t}">
  <div id="psTabs" class="${SEC}">
    <div class="${PAGE_TOOLBAR}"><div class="basis-full min-w-0">${kitSearchField('region')}</div>${inlineFilter('psBulan','Bulan')}${inlineFilter('psTahun','Tahun')}</div>
    <div role="tablist" aria-label="Fungsi" class="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_rgb(var(--line))]">${PS_TABS.map((f,i)=>`<button type="button" role="tab" id="psT${i}" aria-controls="psP${i}" aria-selected="${!i}" class="${tab}">${K.esc(f)}</button>`).join('')}</div>
    ${PS_TABS.map((f,i)=>`<div role="tabpanel" id="psP${i}" aria-labelledby="psT${i}" class="pt-2"${i?' hidden':''}></div>`).join('')}
  </div>
</section>`;
}

function mountPusat(){
  const C=psCfg(CUR.id);
  let yr=CURRENT_PERIOD.tahun,mo=OPT.bulan.indexOf(CURRENT_PERIOD.bulan),query='';
  // [material, fungsi] per kolom; Gabungan = semua fungsi berurutan
  const cols=f=>f==='Gabungan'?Object.entries(PS_MAT).flatMap(([g,ms])=>ms.map(m=>[m,g])):PS_MAT[f].map(m=>[m,f]);
  // status per sel ditentukan oleh kuncinya, jadi tab Gabungan sama dengan tab fungsinya: null = material tidak ada di region itu
  const stat=(...k)=>{const r=rng(k.join('|'));return r()<.25?null:r()<.45};
  const B=' border-b border-line',L=' border-l border-line';
  const table=(f,t)=>{const cs=cols(f),gab=f==='Gabungan';
    const rows=(C.reg||OPT.region).filter(region=>region.toLowerCase().includes(query)).map(g=>[g,cs.map(([m,fn])=>stat(yr,mo,t,fn,m,g))]),all=rows.flatMap(r=>r[1]).filter(v=>v!=null);
    return `<div class="${PANEL} overflow-hidden">
      <div class="flex flex-wrap items-baseline justify-between gap-2 px-3 pt-2.5 pb-2"><h3 class="text-[13px] font-medium">Commit Status ${C.t} ${t}</h3><span class="text-[12px] text-mute tabular-nums">${all.filter(Boolean).length} dari ${all.length} sudah commit</span></div>
      <div class="scroll-x"><table class="w-max min-w-full text-[13px] border-separate border-spacing-0">
        <thead class="text-[12.5px] text-mute"><tr class="bg-raise"><th scope="col" rowspan="${gab?3:2}" class="py-2 px-3 text-center font-medium${B} border-t">No.</th><th scope="col" rowspan="${gab?3:2}" class="py-2 px-3 text-left font-medium align-bottom${B} border-t kit-stk kit-stk-edge left-0 min-w-[120px]">Region</th><th scope="colgroup" colspan="${cs.length}" class="py-2 px-3 text-left font-medium border-t${B}${L}">Material</th></tr>
          <tr class="bg-raise">${cs.map(([m])=>`<th scope="col" class="py-2 px-3 min-w-[120px] max-w-[160px] text-center font-medium text-fg${B}${L}">${K.esc(m)}</th>`).join('')}</tr>
          ${gab?`<tr class="bg-raise">${cs.map(([,g])=>`<th scope="col" class="py-1.5 px-3 text-center font-normal whitespace-nowrap${B}${L}">${K.esc(g)}</th>`).join('')}</tr>`:''}</thead>
        <tbody>${rows.map(([g,vs], index)=>`<tr class="hover:bg-hover"><td class="py-2 px-3 text-center tabular-nums${B}">${index + 1}</td><th scope="row" class="py-2 px-3 text-left font-normal whitespace-nowrap${B} kit-stk kit-stk-edge left-0">${K.esc(g)}</th>${vs.map(v=>`<td class="py-2 px-3 text-center${B}${L}">${v==null?'<span class="text-dim" aria-label="Tidak ada">–</span>':kitBadge(v?'Sudah commit':'Belum commit',{color:v?'success':'warning'})}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cs.length + 2}" class="px-3 py-6 text-center text-mute">Tidak ada region yang cocok.</td></tr>`}</tbody>
      </table></div></div>`};
  const paint = () => PS_TABS.forEach((f, i) => {
    const panel = document.getElementById('psP' + i);
    panel.innerHTML = `<div class="grid gap-3">${table(f,'M+2')}${table(f,'M+1')}</div>`;
    if (query) panel.querySelectorAll('tbody th[scope="row"]').forEach(cell => kitMark(cell, query));
  });
  const search=document.querySelector('#psTabs [data-q]');
  kitSearchClear(search);
  search.addEventListener('input',()=>{query=search.value.trim().toLowerCase();paint()});
  kitDropdown(document.getElementById('psBulan'),OPT.bulan.map(x=>[x,x]),{
    prefix:'Bulan',endIcon:CALENDAR_ICON,clearLabel:'Bulan',resetValue:CURRENT_PERIOD.bulan,selected:[OPT.bulan[mo]],
    onChange:([month])=>{mo=OPT.bulan.indexOf(month);paint()}
  });
  kitDropdown(document.getElementById('psTahun'),[...new Set([...OPT.tahun,CURRENT_PERIOD.tahun])].map(x=>[x,x]),{
    prefix:'Tahun',endIcon:CALENDAR_ICON,clearLabel:'Tahun',resetValue:CURRENT_PERIOD.tahun,selected:[yr],
    onChange:([year])=>{yr=year;paint()}
  });
  kitTabs(document.getElementById('psTabs'));
  paint();
}
