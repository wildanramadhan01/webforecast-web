/* Render isi halaman dengan kelas Tailwind + komponen kit: filter, tombol aksi, isi halaman, beranda */
const content=document.getElementById('content');
const ALL=['region','fungsi','produk','plant','depot'];
const FV={}; // nilai filter saat ini: key -> teks ('' = belum dipilih)
const selectedValues=(value,choices)=>{
  const selected=[value].flat().filter(item=>choices.includes(item));
  return selected.length?selected:choices;
};
const selectionValue=(values,fallback='')=>values.length>1?values:values[0]??fallback;
const lbl=(id,t,req)=>`<label for="${id}" id="l-${id}" class="block mb-1.5 text-[12.5px] text-fg">${t}${req?'<span class="text-red-500" aria-hidden="true"> *</span>':''}</label>`;
const IN_CLS='w-full h-7 px-3 rounded-lg border border-line bg-field outline-none focus:border-line3 placeholder:text-mute';
const SEC='rounded-2xl border border-line bg-card/60 p-1.5 sm:p-2';
const PANEL='rounded-xl bg-card border border-line';
const CALENDAR_ICON = ico('M4 5h16v16H4zM8 3v4M16 3v4M4 10h16');
const inlineFilter = (id, label, required = false) => `<div data-inline-filter class="min-w-0 max-w-full">
  <button type="button" id="${id}" data-field-label="${K.esc(label)}" aria-label="${K.esc(label)}${required ? ' (wajib)' : ''}"${required ? ` aria-describedby="m-${id}"` : ''}></button>
  <p id="m-${id}" data-msg class="hidden mt-1 text-[12px] text-red-500"></p>
</div>`;
const PAGE_TOOLBAR = 'flex flex-wrap items-start gap-2 pb-1.5 sm:pb-2';
const hasTableToolbar = p => Boolean(p.c && (p.f?.length || p.range || p.search));
const hasInlineRecapFilters = period => ['M+2', 'Realisasi'].includes(period);
/* pilihan tiap dropdown: [daftar, nilai awal] */
function ddOpts(p,k){
  if (p.id === 'r-chk') {
    const options = {
      bulan: OPT.bulan, tahun: MONTHLY_YEARS, fungsi: OPT.fungsi
    };
    return [options[k], DEPOT_MATERIAL_EXAMPLE[k]];
  }
  const period = p.recap === 'OT' ? OT_RECAP_PERIOD : CURRENT_PERIOD;
  if(k==='bulan')return [OPT.bulan,period.bulan];
  if(k==='tahun'){
    const years=MONTHLY_INPUTS[p.c] || hasInlineRecapFilters(p.recap) ? MONTHLY_YEARS : OPT.tahun;
    return [[...new Set([...(p.id==='r-sup'?['2015']:[]),...years,CURRENT_PERIOD.tahun])],period.tahun];
  }
  if(k==='from'||k==='to'){
    const years=p.id?.startsWith('pf-') ? [...new Set(['2015',...OPT.tahun,CURRENT_PERIOD.tahun])]
      : p.report ? [...new Set([...OPT.tahun,CURRENT_PERIOD.tahun])] : [...new Set([OPT.tahun.at(-1),CURRENT_PERIOD.tahun])];
    return [years.flatMap(year=>OPT.bulan.map(month=>`${month} ${year}`)),CURRENT_PERIOD[k]];
  }
  if(k==='qb')return [p.search,p.search[0]];
  if(p.id==='r-cmp' && k==='produk')return [['Semua produk',...realizationMaterials()], 'Semua produk'];
  const monthly = MONTHLY_INPUTS[p.c];
  if (monthly) {
    if (k === 'region') return [MONTHLY_REGIONS, MONTHLY_REGIONS[0]];
  }
  const fieldOptions = p.exp ? p.dlg?.fields.find(field => field[3] === k)?.[4] : null;
  const all=ALL.includes(k);
  const allLabel=p.c==='daily'&&k==='produk'?ALL_DAILY_PRODUCTS:'Semua '+F[k].toLowerCase();
  const o=(all?[allLabel]:[]).concat(fieldOptions?.choices || OPT[k]);
  if (p.c === 'daily' && k === 'produk') return [o, ALL_DAILY_PRODUCTS];
  if (fieldOptions?.initial) return [o, fieldOptions.initial];
  if (p.id==='r-sup' && k==='region') return [o, OPT.region[1]];
  const initial = p.proceedLabel && k === 'fungsi' ? OPT.fungsi[0] : o[0];
  return [o,initial];
}
function filtersHTML(p) {
  const keys = [...(p.f || []), ...(p.range ? ['from', 'to'] : []), ...(p.search ? ['qb'] : [])];
  const searchField = hasTableToolbar(p) || p.recap ? kitSearchField(p.t) : '';
  const exportButton = ['M+3', 'M+1', 'OT'].includes(p.recap) ? recapExportButton('all', 'Export All Data to Excel')
    : p.exp ? `<button type="button" class="${BTN.secondary} ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" data-toast="File ekspor belum tersedia.">${ico(EXPORT_ICO)}${p.exp}</button>` : '';
  const fields = keys.map(key => {
    const label = ({ qb: 'Cari berdasarkan', from: 'Mulai', to: 'Sampai' })[key] || F[key];
    return `<div data-f="${key}" class="min-w-0 max-w-full">${inlineFilter('f-' + key, label, p.req?.includes(key))}</div>`;
  }).join('');
  const proceed = p.proceedLabel ? `<button type="button" class="${BTN.primary} ml-auto inline-flex shrink-0 items-center gap-1.5" data-proceed>${ico(DL_ICO)}${p.proceedLabel}</button>` : '';
  const reportActions=p.report&&!p.progress&&p.id!=='r-chart'?reportActionButtons(true):'';
  return `<div data-page-toolbar role="group" aria-label="Filter" class="grid w-full min-w-0 gap-2 pb-1.5 sm:pb-2">
    ${searchField||exportButton||proceed||reportActions?`<div data-search-row class="flex min-w-0 flex-wrap items-center gap-2">${searchField}${exportButton}${proceed}${reportActions}</div>`:''}
    <div data-main-filters class="flex min-w-0 flex-wrap items-start gap-2">${fields}</div></div>`;
}
function mountFilters(p) {
  const search = content.querySelector('[data-page-toolbar] [data-q]');
  if (search) kitSearchClear(search);
  const applySearch = () => {
    content.querySelectorAll('[data-wt]').forEach(table => applyPageTableSearch(table));
  };
  if (!p.recap) search?.addEventListener('input', applySearch);
  content.querySelectorAll('[data-f]').forEach(field => {
    const key = field.dataset.f;
    const [options, initial] = ddOpts(p, key);
    const button = field.querySelector('button');
    const label = button.dataset.fieldLabel;
    const multi=ALL.includes(key);
    const all=multi?(options.find(value=>value.startsWith('Semua ')||value==='Kantor Pusat')??`Semua ${label.toLowerCase()}`):undefined;
    const choices=multi?options.filter(value=>value!==all):options;
    FV[key]=initial||all||'';
    button.dataset.placeholder = multi?'Semua':'Pilih…';
    kitDropdown(button, choices.map(value => [value, value]), {
      prefix: label,
      endIcon: CURRENT_PERIOD[key] ? CALENDAR_ICON : '',
      clearLabel: label,
      multi,searchable:multi&&(choices.length>6||['depot','plant'].includes(key)),
      resetValue: multi ? undefined : p.recap === 'OT' || p.id === 'r-chk' ? initial : CURRENT_PERIOD[key],
      selected: initial && initial!==all ? [initial] : [],
      onChange: values => {
        FV[key] = selectionValue(values,all??'');
        setErr(field, '');
        if (p.report && !p.progress) showReport(p);
        if (p.liveTable) renderLiveTable(p);
        else if (key === 'qb') applySearch();
        content.querySelector('#recap-tables')?.dispatchEvent(new Event('recap-filter-change'));
      }
    });
  });
  if (p.recap === 'OT') mountOtRecap(search);
  else if (p.recap) mountRecap(p, search);
  if (p.liveTable) renderLiveTable(p);
  if (p.report && !p.progress) showReport(p);
}
function actualSalesTable(month, year, region, fungsi) { const m = OPT.bulan.indexOf(month); if (m < 0 || !year || !region || !fungsi) return EMPTY('Pilih filter', 'Isi Bulan, Tahun, Region, dan Fungsi untuk melihat data.'); const days = new Date(Number(year), m + 1, 0).getDate(); const funcs = selectedValues(fungsi,OPT.fungsi); const rows = OPT.region.flatMap((name, index) => !selectedValues(region,OPT.region).includes(name) ? [] : funcs.flatMap(func => Array.from({ length: 37 }, (_, i) => { const random = rng([year, month, name, func, i].join('|')); const date = `${String(i % days + 1).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${year}`; return [date, func, `Depot Contoh ${index + 1}.${String(i % 10 + 1).padStart(2, '0')}`, OPT.produk[i % OPT.produk.length], Math.round(200 + random() * 9800)]; }))); return tableHTML(C.sales, [month, year, region, fungsi].join('|'), 10, '', { rows }); }
function renderLiveTable(p) {
  const out = document.getElementById('out');
  const fungsi=[FV.fungsi].flat().filter(value=>OPT.fungsi.includes(value)).join(', ');
  const proceed=content.querySelector('[data-proceed]');
  if(proceed)proceed.dataset.proceed=fungsi;
  if (p.id === 'r-chk') {
    out.innerHTML = depotMaterialTable(FV);
    return;
  }
  if (p.id === 'logv') {
    out.innerHTML = forecastValueLogTable(FV);
    return;
  }
  if (reqMissing().length) {
    out.innerHTML = tableHTML(C[p.c],p.id,10,'',{
      rows:[],
      empty:'Pilih Region, Fungsi, dan Produk untuk menampilkan data.'
    });
    return;
  }
  if(p.id==='fd-actual'){out.innerHTML=actualSalesTable(FV.bulan,FV.tahun,FV.region,FV.fungsi);return;}
  if(p.id==='fd-file'){
    const month=String(OPT.bulan.indexOf(FV.bulan)+1).padStart(2,'0');
    const random=rng(`${FV.tahun}-${month}`);
    const rows=Array.from({length:37},(_,i)=>[
      `forecast_${month}_${FV.tahun}_${i+1}.xlsx`,OPT.fungsi[i%OPT.fungsi.length],
      cell('t','Diupload Oleh',i,random),`${String(i%28+1).padStart(2,'0')}/${month}/${FV.tahun}`,cell('s','Status',i,random)
    ]).filter(row=>selectedValues(FV.fungsi,OPT.fungsi).includes(row[1]));
    out.innerHTML=tableHTML(C.file,p.id,10,'',{rows});
    return;
  }
  if (p.c === 'daily') {
    out.innerHTML = dailyForecastTable(FV.bulan, FV.tahun, FV.produk, FV.region, FV.fungsi);
    return;
  }
  const monthly = MONTHLY_INPUTS[p.c];
  if (monthly) {
    out.innerHTML = monthlyForecastTable(monthly, FV.bulan, FV.tahun, FV.region);
    return;
  }
  const seed = [p.id, ...(p.f || []).map(key => FV[key])].join('|');
  if (p.id === 'md-p') {
    out.innerHTML = supplyTable(seed);
    return;
  }
  if (p.id === 'md-dep') {
    out.innerHTML = terminalTable(FV.region,FV.fungsi);
    return;
  }
  if(p.id==='r-acc'){
    const rows=selectedValues(FV.region,OPT.region).flatMap(region=>selectedValues(FV.produk,OPT.produk).flatMap(product=>selectedValues(FV.fungsi,OPT.fungsi).flatMap(func=>{
      const random=rng([p.id,FV.bulan,FV.tahun,region,func,product].join('|'));
      return Array.from({length:37},(_,index)=>C.acc.map(([label,kind])=>label==='Material'?product:label==='Region'?region:cell(kind,label,index,random)));
    })));
    out.innerHTML=tableHTML(C.acc,seed,10,'',{rows});
    return;
  }
  out.innerHTML = tableHTML(C[p.c], seed, 10, '', {fixedValues:fungsi?{Fungsi:fungsi}:{}});
}
function actionsHTML(p){
  if(p.hdr||p.liveTable||p.id==='log')return ''; // tanpa bar aksi untuk tabel yang langsung memperbarui hasil
  const sec=(p.a||[]).filter(a=>a!==p.pri&&!(p.dlg&&a===p.dlg.add)).map(a=>`<button class="${BTN.secondary}" type="button" data-toast="Aksi ${a} belum tersedia.">${a}</button>`).join('');
  const pri=p.pri;
  const need=(p.req||[]).length;
  const addB=p.dlg?`<button class="${BTN.secondary} inline-flex items-center gap-1.5" type="button" data-add="1">${ico('M12 5v14M5 12h14')}${p.dlg.add}</button>`:'';
  if(!addB && !sec && !pri)return '';
  return `<div class="flex flex-wrap items-center justify-end gap-2 mt-3">${addB}${sec}${pri?`<button class="${BTN.primary}" type="button" data-run="act" ${need?'disabled':''}>${pri}</button>`:''}</div>`;
}
const DL_ICO='M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4';
const EXPORT_ICO='M11 21H5V3h8l4 4v3M13 3v5h4M11 16h10m-3-3 3 3-3 3';
const UPLOAD_ICO='M12 15V3m-4 4 4-4 4 4M4 16v4h16v-4';
const pageTitle = p => p.recapLevel ? `Rekap Realisasi : ${p.recapLevel}` : p.report && p.id?.startsWith('pf-') ? `Rekap Progress Forecast Accuracy : ${p.t}` : p.viz==='pusat' ? `Commit Status ${p.t}` : p.t;
function head(p){
  const dl=p.dl?`<button class="${BTN.secondary} inline-flex items-center gap-2" data-toast="Template belum tersedia.">${ico(DL_ICO)}${p.dl}</button>`:'';
  const supplyDefault=p.id==='md-p'? `<button type="button" class="${BTN.secondary} inline-flex items-center gap-2" data-supply-default>${pageIcon(PAGES['md-pm'])}Pola Supply Default</button>`:'';
  const actions=p.hdr?dl+supplyDefault+`<button class="${BTN.primary} inline-flex items-center gap-2" data-add="1">${ico(p.dlg.okBtn==='Upload'?UPLOAD_ICO:'M12 5v14M5 12h14')}${p.dlg.add}</button>`:'';
  return `<div class="flex flex-wrap items-center justify-between gap-3 mb-5">
    <div class="flex items-center gap-2">
      <h1 class="flex items-center gap-2.5 text-[17px] sm:text-[19px] font-medium capitalize"><span class="grid place-items-center w-6 h-6 shrink-0 rounded-md bg-fg/10 dark:bg-black/30 text-soft">${pageIcon(p)}</span>${K.esc(pageTitle(p))}</h1>
    </div>
    ${actions ? `<div class="flex flex-wrap items-center gap-2">${actions}</div>` : ''}
  </div>`;
}
const EMPTY=(b,t)=>`<div class="${PANEL} py-12 px-4 text-center"><p class="font-medium">${b}</p><p class="mt-1 text-mute">${t}</p></div>`;
let reportResult = null;
const PROGRESS_VIEW={from:`${CURRENT_PERIOD.tahun}-01-01`,to:kitIso(),region:OPT.region[1],fungsi:'Retail',produk:'PERTALITE',selected:'',query:''};
const reportMonths = (from=FV.from,to=FV.to) => {
  if(!from||!to)return [];
  const monthIndex=value=>{
    if(/^\d{4}-\d{2}-\d{2}$/.test(value))return Number(value.slice(0,4))*12+Number(value.slice(5,7))-1;
    const [month,year]=value.split(' ');
    return Number(year)*12+OPT.bulan.indexOf(month);
  };
  if(/^\d{4}-/.test(from)&&/^\d{4}-/.test(to)&&from>to)return [];
  const first=monthIndex(from),last=monthIndex(to);
  if (!Number.isFinite(first) || !Number.isFinite(last) || first > last) return [];
  return Array.from({length:last-first+1},(_,i)=>{
    const value=first+i;
    return `${OPT.bulan[value%12]} ${Math.floor(value/12)}`;
  });
};
function reportData(p) {
  if(p.id==='r-cmp')return {columns:C.accuracyComparison,rows:accuracyComparisonRows(FV)};
  if(p.id==='r-sup')return supplyReportData(FV);
  const depot=p.id==='pf-dep';
  const regions=depot?selectedValues(PROGRESS_VIEW.region,OPT.region):OPT.region;
  const periods=reportMonths(PROGRESS_VIEW.from,PROGRESS_VIEW.to);
  const monthLabel=period=>{
    const [month,year]=period.split(' ');
    return `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][OPT.bulan.indexOf(month)]}-${year}`;
  };
  const rows=new Map();
  periods.forEach(period=>{
    const [bulan,tahun]=period.split(' ');
    regions.forEach(region=>{
      const comparison=accuracyComparisonRows({bulan,tahun,region,fungsi:PROGRESS_VIEW.fungsi,produk:PROGRESS_VIEW.produk});
      const values=depot?comparison:[[region,...accuracyComparisonTotal(comparison).slice(1)]];
      values.forEach(([name,forecast,actual,,,accuracy])=>{
        if(!rows.has(name))rows.set(name,[name]);
        rows.get(name).push(forecast||actual?accuracy??0:0);
      });
    });
  });
  return {columns:[[depot?'PlantName':'KetRegion','t'],...periods.map(period=>[monthLabel(period),'percent'])],rows:[...rows.values()]};
}
function realizationMaterials(){return MAT41.filter(material=>!/_MIX$|_TOTAL$/.test(material));}
function supplyReportData({bulan,tahun,region}){
  const first=['AVGAS','AVTUR','PREMIUM','KEROSINE','SOLAR','M.DIESEL','M.BAKAR'];
  const materials=[...first,...realizationMaterials().filter(material=>!first.includes(material))];
  const regions=selectedValues(region,OPT.region);
  const manualNames={
    'Ex UPMS 2':['A103 - Depot-Avitn-SM.Bddin II - PLM','A104 - Depot-Avitn-Radin Inten II - TKG','A105 - Depot-Avitn-Depati Amir - PGK','A130 - Depot-Avitn-Fatmawati - BKS','A132 - Depot-Avitn-Sultan Thaha - DJB'],
    'Ex UPMS 3':['A202 - Depot-Avitn-Pondok Cabe','A203 - Depot-Avitn-Husein SN - BDO','A216 - Depot-Avitn-Halim P.Kusuma','A237 - Depot-Avitn-Soekarno Hatta-CGK','F201 - Trnsit Term - Fuel - T.Gerem','F202 - Depot - Fuel - Plumpang']
  };
  const rows=regions.flatMap(name=>{
    const data=monthlyForecastRows(bulan,`${tahun}|supply`,name);
    const label=regions.length===1?'No Source and No Child':`No Source and No Child · ${name}`;
    const plants=data.map(([depot,code,,...values],index)=>[
      manualNames[name]?.[index]||`${code} - ${depot}`,
      ...materials.map(material=>values[MAT41.indexOf(material)*3]??0)
    ]);
    const random=rng(`${bulan}|${tahun}|${name}|unassigned`);
    const unassigned=materials.map(()=>Math.round(random()*1000));
    if(name==='Ex UPMS 2'&&bulan==='Desember'&&tahun==='2015'){
      unassigned.splice(0,5,0,16000,11742,1500,2475);
      plants.slice(0,5).forEach(row=>row.splice(1,5,0,2000,0,0,0));
    }
    return [[label,...unassigned],...plants];
  });
  return {columns:[['Plant','t'],...materials.map(material=>[material==='KEROSINE'?'KEROSENE':material,'decimal'])],rows};
}
function comparisonMetrics(forecast,actual){
  const ratio=forecast?actual/forecast*100:actual===0?0:null;
  const error=forecast?Math.abs(actual-forecast)/forecast*100:actual===0?0:null;
  return [forecast,actual,ratio,error,error===null?null:Math.max(0,100-error)];
}
function accuracyComparisonRows({bulan,tahun,region,fungsi,produk}){
  const materials=realizationMaterials();
  const selected=selectedValues(produk,materials);
  const indices=selected.map(material=>MAT41.indexOf(material)*3);
  const regions=selectedValues(region,OPT.region);
  const volumes=regions.flatMap(name=>{
    const {rows}=realizationRecapSections(bulan,tahun,'Depot',name,fungsi)[0];
    return rows.map(([depot,...values],index)=>{
      const knownNames=name==='Ex UPMS 3'?WORK_DAY_PLANTS.filter(([,code])=>code.startsWith('12')):name==='Ex UPMS 6'?WORK_DAY_PLANTS.filter(([,code])=>code.startsWith('14')):[];
      const forecast=indices.reduce((total,i)=>total+(values[i]||0),0);
      const actual=indices.reduce((total,i)=>total+(values[i+1]||0),0);
      return [knownNames[index]?.[0]||depot,Math.round(forecast*100)/100,Math.round(actual*100)/100];
    });
  });
  const total=volumes.reduce((sum,[,forecast])=>sum+forecast,0);
  return volumes.map(([depot,forecast,actual])=>[depot,...comparisonMetrics(forecast,actual),total?forecast/total*100:0]);
}
function accuracyComparisonTotal(rows){
  const forecast=rows.reduce((sum,row)=>sum+row[1],0);
  const actual=rows.reduce((sum,row)=>sum+row[2],0);
  return ['Total',...comparisonMetrics(forecast,actual),rows.reduce((sum,row)=>sum+row[6],0)];
}
function realizationChartHTML(filters){
  const [,forecast,actual]=accuracyComparisonTotal(accuracyComparisonRows({...filters,produk:''}));
  const days=new Date(Number(filters.tahun),OPT.bulan.indexOf(filters.bulan)+1,0).getDate();
  const random=rng([filters.tahun,filters.bulan,filters.region,filters.fungsi].join('|'));
  const weights=Array.from({length:days},()=>[.8+random()*.4,.7+random()*.6]);
  const distribute=(total,column)=>{
    const denominator=weights.reduce((sum,row)=>sum+row[column],0);
    const values=weights.map(row=>Math.round(total*row[column]/denominator*100)/100);
    values[days-1]=Math.round((total-values.slice(0,-1).reduce((sum,value)=>sum+value,0))*100)/100;
    return values;
  };
  const planned=distribute(forecast,0),done=distribute(actual,1);
  const max=Math.max(1,Math.ceil(Math.max(...planned,...done)/1000)*1000);
  const width=1120,height=300,left=86,right=26,top=18,bottom=44;
  const x=i=>left+i*(width-left-right)/(days-1),y=v=>height-bottom-v/max*(height-top-bottom);
  const series=(values,color,dash='')=>`<polyline points="${values.map((value,i)=>`${x(i)},${y(value)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" ${dash}/>${values.map((value,i)=>`<circle cx="${x(i)}" cy="${y(value)}" r="3" fill="${color}"/>`).join('')}`;
  const metric=(label,value,unit='KL')=>`<div class="p-3 min-w-0"><p class="text-mute text-[12.5px]">${label}</p><p class="mt-2 text-[20px] font-medium tabular-nums">${forecastNumber.format(value)} <span class="text-[12px] text-mute">${unit}</span></p></div>`;
  return `<div class="${PANEL} p-3 sm:p-4"><div class="grid grid-cols-2 md:grid-cols-4 divide-x divide-line border-b border-line">${metric('Total forecast',forecast)}${metric('Total realisasi',actual)}${metric('Selisih',actual-forecast)}${metric('Realisasi vs forecast',forecast?actual/forecast*100:0,'%')}</div>
    <h2 class="mt-4 font-medium text-[14px]">Forecast vs realisasi harian · ${filters.bulan} ${filters.tahun}</h2>
    <div class="scroll-x mt-3"><svg class="w-full min-w-[680px] h-auto" viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik forecast dan realisasi harian dalam KL">
      ${Array.from({length:5},(_,i)=>{const value=max*i/4;return `<line x1="${left}" x2="${width-right}" y1="${y(value)}" y2="${y(value)}" stroke="rgb(var(--line))"/><text x="${left-10}" y="${y(value)+4}" text-anchor="end" font-size="11" fill="rgb(var(--mute))">${kitFmt(value)}</text>`}).join('')}
      ${Array.from({length:days},(_,i)=>`<text x="${x(i)}" y="${height-16}" text-anchor="middle" font-size="11" fill="rgb(var(--mute))">${i+1}</text>`).join('')}
      ${series(planned,'rgb(var(--accent))')}${series(done,'#10b981','stroke-dasharray="6 4"')}
      ${chartHitAreas(planned.map((value,i)=>({x:x(i),title:`${i+1} ${filters.bulan} ${filters.tahun}`,rows:[['Forecast',`${forecastNumber.format(value)} KL`],['Realisasi',`${forecastNumber.format(done[i])} KL`],['Selisih',`${forecastNumber.format(done[i]-value)} KL`]]})),left,width-right,top,height-bottom)}
    </svg></div><div class="flex items-center gap-4 mt-2 text-[12.5px] text-mute"><span class="flex items-center gap-1.5"><i class="w-3 h-3 rounded-full bg-accent"></i>Forecast</span><span class="flex items-center gap-1.5"><i class="w-3 h-3 rounded-full bg-emerald-500"></i>Realisasi</span><span class="ml-auto">KL per hari</span></div></div>`;
}
function showReport(p) {
  const out=document.getElementById('out');
  reportResult=null;
  content.querySelectorAll('[data-report-action]').forEach(button=>button.disabled=true);
  if([...(p.f||[]),...(p.range?['from','to']:[])].some(key=>!FV[key])){
    out.innerHTML=EMPTY('Filter belum lengkap','Isi semua filter untuk menampilkan data.');
    return;
  }
  if(p.range && !reportMonths().length){
    out.innerHTML=EMPTY('Rentang periode tidak valid','Periode Mulai harus sebelum atau sama dengan Sampai.');
    return;
  }
  if(p.id==='r-chart'){
    out.innerHTML=realizationChartHTML(FV);
    return;
  }
  reportResult=reportData(p);
  const summary=p.id==='r-cmp'?{sumFrom:1,summarize:rows=>Object.fromEntries(accuracyComparisonTotal(rows.map(row=>reportResult.columns.map((_,i)=>row['c'+i]))).map((value,i)=>['c'+i,value]))}:p.id==='r-sup'?{stickyLeft:1}:{};
  out.innerHTML=tableHTML(reportResult.columns,p.id,10,'',{rows:reportResult.rows,empty:'Tidak ada data untuk filter ini.',...summary});
  content.querySelectorAll('[data-report-action]').forEach(button=>button.disabled=!reportResult.rows.length);
}
const progressLabel = p => p.id === 'pf-reg' ? 'Region' : 'Depot';
function progressVisibleData(p) {
  const full=reportData(p);
  full.rows=full.rows.filter(([name])=>
    (!PROGRESS_VIEW.selected || [PROGRESS_VIEW.selected].flat().includes(name)) &&
    name.toLocaleLowerCase('id').includes(PROGRESS_VIEW.query));
  return {full,visible:full};
}
function progressVizHTML(p, {columns,rows}) {
  const label = progressLabel(p).toLowerCase();
  if(columns.length===1)return EMPTY('Rentang periode tidak valid','Periode Mulai harus sebelum atau sama dengan Sampai.');
  if(!rows.length)return EMPTY(progressLabel(p) + ' tidak ditemukan','Coba kata pencarian lain.');
  const chartRows=rows.slice(0,8);
  const months=columns.slice(1).map(([label])=>label);
  const shortMonths=months.map(month=>{const name=month.split('-')[0];return ({May:'Mei',Aug:'Agu',Oct:'Okt',Dec:'Des'})[name]||name;});
  const colors=['rgb(var(--accent))','#10b981','#f59e0b','#a855f7','#ef4444','#06b6d4','#ec4899','#64748b'];
  const minChartWidth=Math.max(300,80+months.length*36);
  const width=Math.max(minChartWidth,(content.clientWidth||900)-68),left=48,right=width-28;
  const x=index=>months.length===1?(left+right)/2:left+index*(right-left)/(months.length-1);
  const floor=Math.max(0,Math.min(85,Math.floor(Math.min(...chartRows.flatMap(row=>row.slice(1)))/5)*5));
  const y=value=>178-(value-floor)/(100-floor)*135;
  const selected=months.length;
  const latest=rows.map(row=>row[selected]);
  const average=index=>rows.reduce((sum,row)=>sum+row[index],0)/rows.length;
  const current=average(selected);
  const change=current-average(1);
  const best=rows[latest.indexOf(Math.max(...latest))];
  const metric=(label,value,detail)=>`<div class="${PANEL} min-w-0 p-3.5"><p class="text-[12px] text-mute">${label}</p><p class="mt-1.5 text-[20px] font-medium tabular-nums">${value}</p><p class="mt-1 text-[12px] text-dim">${detail}</p></div>`;
  return `<section data-progress-viz class="depot-progress-layout mb-3 grid gap-3" aria-label="Ringkasan visual akurasi ${label}">
    <div class="${PANEL} depot-progress-chart min-w-0 p-3.5 sm:p-4">
      <h2 class="text-[14px] font-medium">Tren akurasi per ${label}</h2>
      <div class="scroll-x min-w-0 mt-3"><svg class="block h-auto w-full" style="min-width:${minChartWidth}px" viewBox="0 0 ${width} 210" role="img" aria-label="Tren akurasi ${chartRows.length} ${label} dari ${kitDmy(PROGRESS_VIEW.from)} sampai ${kitDmy(PROGRESS_VIEW.to)}">
        ${Array.from({length:4},(_,i)=>floor+(100-floor)*i/3).map(tick=>`<line x1="${left}" x2="${right}" y1="${y(tick)}" y2="${y(tick)}" stroke="rgb(var(--line2))" stroke-dasharray="3 5"/><text x="${left-10}" y="${y(tick)+4}" text-anchor="end" font-size="11" fill="rgb(var(--mute))">${Math.round(tick)}%</text>`).join('')}
        ${shortMonths.map((month,index)=>`<text x="${x(index)}" y="202" text-anchor="middle" font-size="11" fill="rgb(var(--mute))">${month}</text>`).join('')}
        ${chartRows.map((row,index)=>`<polyline points="${row.slice(1).map((value,month)=>`${x(month)},${y(value)}`).join(' ')}" fill="none" stroke="${colors[index]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${row.slice(1).map((value,month)=>`<circle cx="${x(month)}" cy="${y(value)}" r="4" fill="rgb(var(--card))" stroke="${colors[index]}" stroke-width="2.5"/>`).join('')}`).join('')}
        ${chartHitAreas(months.map((month,i)=>({x:x(i),title:month,rows:chartRows.map(row=>[row[0],`${forecastNumber.format(row[i+1])}%`])})),left,right,40,178)}
      </svg></div>
      <div class="depot-progress-legend mt-2 text-[12px] text-soft">${chartRows.map((row,index)=>`<span><i aria-hidden="true" style="background-color:${colors[index]}"></i>${K.esc(row[0])}</span>`).join('')}</div>
    </div>
    <div class="grid gap-3 sm:grid-cols-3">
      ${metric(`Rata-rata ${months[selected-1]}`,`${forecastNumber.format(current)}%`,`${rows.length} ${label}`)}
      ${metric(`Tertinggi ${months[selected-1]}`,`${forecastNumber.format(best[selected])}%`,K.esc(best[0]))}
      ${metric(`Perubahan sejak ${months[0]}`,`${change>=0?'+':''}${forecastNumber.format(change)} poin`,`Rata-rata ${label}`)}
    </div>
  </section>`;
}
function updateProgress(p) {
  const {full,visible}=progressVisibleData(p);
  reportResult=visible;
  const visualization = document.getElementById('progress-viz');
  visualization.innerHTML = progressVizHTML(p, full);
  visualization.querySelectorAll('.depot-progress-legend span').forEach(label => kitMark(label, PROGRESS_VIEW.query));
  document.getElementById('out').innerHTML=visible.columns.length===1?'':tableHTML(visible.columns,p.id,10,'',{
    rows:visible.rows,stickyLeft:1,disableColumnFilters:true,toolbar:{externalSearch:true,search:['c0']},empty:progressLabel(p)+' tidak ditemukan.'
  });
  content.querySelectorAll('[data-report-action]').forEach(button=>button.disabled=!visible.rows.length);
}
function mountProgress(p) {
  const range=document.getElementById('progress-range');
  kitDateRange(range,{start:PROGRESS_VIEW.from,end:PROGRESS_VIEW.to,def:[PROGRESS_VIEW.from,PROGRESS_VIEW.to],maxDays:Infinity,onChange:({start,end})=>{
    if(start===PROGRESS_VIEW.from&&end===PROGRESS_VIEW.to)return;
    PROGRESS_VIEW.from=start;PROGRESS_VIEW.to=end;updateProgress(p);
  }});
  const field=(id,label,options,initial,change)=>{
    const button=document.getElementById(id);
    button.dataset.placeholder='Semua';
    return kitDropdown(button,options.map(value=>[value,value]),{
      prefix:label,selected:[initial].flat(),multi:true,searchable:true,clearLabel:label,
      onChange:values=>{change(selectionValue(values,`Semua ${label.toLowerCase()}`));updateProgress(p)}
    });
  };
  field('progress-fungsi','Fungsi',OPT.fungsi,PROGRESS_VIEW.fungsi,value=>PROGRESS_VIEW.fungsi=value);
  field('progress-produk','Produk',realizationMaterials(),PROGRESS_VIEW.produk,value=>PROGRESS_VIEW.produk=value);
  const label=progressLabel(p);
  const names=()=>p.id==='pf-reg'?OPT.region:accuracyComparisonRows({bulan:CURRENT_PERIOD.bulan,tahun:CURRENT_PERIOD.tahun,region:PROGRESS_VIEW.region,fungsi:PROGRESS_VIEW.fungsi,produk:PROGRESS_VIEW.produk}).map(([name])=>name);
  const options=names().map(name=>[name,name]);
  const selectorButton=document.getElementById('progress-filter');
  selectorButton.dataset.placeholder='Semua';
  const selector=kitDropdown(selectorButton,options,{
    prefix:label,selected:[PROGRESS_VIEW.selected].flat().filter(Boolean),multi:true,searchable:true,clearLabel:label,
    onChange:values=>{PROGRESS_VIEW.selected=selectionValue(values);updateProgress(p)}
  });
  if(p.id==='pf-dep')field('progress-region','Region',OPT.region,PROGRESS_VIEW.region,value=>{
    PROGRESS_VIEW.region=value;
    const available=names();
    const selected=[PROGRESS_VIEW.selected].flat().filter(name=>available.includes(name));
    PROGRESS_VIEW.selected=selectionValue(selected);
    options.splice(0,options.length,...available.map(name=>[name,name]));
    selector.set(selected);
  });
  const search=document.querySelector('#progress-search [data-q]');
  search.placeholder='Cari '+label.toLowerCase();
  kitSearchClear(search,{label:label.toLowerCase()});
  search.addEventListener('input',()=>{PROGRESS_VIEW.query=search.value.trim().toLocaleLowerCase('id');updateProgress(p)});
  let previousWidth=0;
  new ResizeObserver(([entry])=>{
    const width=Math.round(entry.contentRect.width);
    if(width===previousWidth)return;
    previousWidth=width;
    const visualization=document.getElementById('progress-viz');
    visualization.innerHTML=progressVizHTML(p,progressVisibleData(p).full);
    visualization.querySelectorAll('.depot-progress-legend span').forEach(label=>kitMark(label,PROGRESS_VIEW.query));
  }).observe(content);
}
function reportHTML(p) {
  if(p.progress){
    const {full,visible}=progressVisibleData(p);
    const label=progressLabel(p);
    reportResult=visible;
    return head(p)+`<section class="${SEC} depot-report-section">
      <div class="depot-report-toolbar" role="group" aria-label="Pencarian dan periode laporan">
        <div class="flex basis-full min-w-0 flex-wrap items-center gap-2"><div id="progress-search" class="depot-report-search">${kitSearchField(label.toLowerCase())}</div><div class="depot-report-actions">${reportActionButtons()}</div></div>
        <div id="progress-range" class="min-w-0 max-w-full"></div>
        <button type="button" id="progress-fungsi" class="depot-report-filter" aria-label="Fungsi"></button>
        <button type="button" id="progress-produk" class="depot-report-filter" aria-label="Produk"></button>
        ${p.id==='pf-dep'?'<button type="button" id="progress-region" class="depot-report-filter" aria-label="Region"></button>':''}
        <div class="depot-report-filter"><button type="button" id="progress-filter" aria-label="${label}"></button></div>
      </div>
      <div id="progress-viz">${progressVizHTML(p,full)}</div>
      <div id="out">${tableHTML(visible.columns,p.id,10,'',{rows:visible.rows,stickyLeft:1,disableColumnFilters:true,toolbar:{externalSearch:true,search:['c0']}})}</div></section>`;
  }
  return head(p)+`<section class="${SEC}">${filtersHTML(p)}<div id="out" aria-live="polite"></div></section>`;
}
function reportActionButtons(disabled=false){
  return `<div class="ml-auto flex flex-wrap items-center gap-2"><button type="button" class="${BTN.secondary} inline-flex items-center gap-1.5" data-report-action="print" ${disabled?'disabled':''}>${ico('M6 8V3h12v5M6 17H4V8h16v9h-2M6 14h12v7H6z')}Print</button><button type="button" class="${BTN.secondary} inline-flex items-center gap-1.5" data-report-action="excel" ${disabled?'disabled':''}>${ico(EXPORT_ICO)}Export to Excel</button></div>`;
}
function recapUnavailableReason(period) {
  if (period === 'OT') {
    return FV.bulan === OT_RECAP_PERIOD.bulan && FV.tahun === OT_RECAP_PERIOD.tahun
      ? '' : 'Tidak ada data untuk periode ini.';
  }
  if (period !== 'M+3') return '';
  if (Object.entries(RECAP_PERIOD).some(([key, value]) => FV[key] !== value)) {
    return 'Tidak ada data untuk periode ini.';
  }
  // Snapshot M+3 hanya berisi rekap gabungan tanpa rincian per fungsi.
  if (!selectedValues(FV.fungsi,OPT.fungsi).includes('Gabungan')) {
    return 'Tidak ada data untuk fungsi ini pada periode yang dipilih.';
  }
  return '';
}
function recapExportButton(scope, label) {
  return `<button type="button" data-recap-export="${scope}" class="${BTN.secondary} inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" disabled>${ico(EXPORT_ICO)}${label}</button>`;
}
const recapValue = value => value == null ? '–' : forecastNumber.format(value);
function recapRowHTML([name, ...values], number = '', style = '', note = '') {
  return `<tr class="${style}">
    <td class="recap-key recap-no tabular-nums">${number}</td>
    <th scope="row" class="recap-key">${name?K.esc(name):'<span class="sr-only">Region tanpa label</span>'}${note}</th>
    ${values.map(value=>`<td class="text-right tabular-nums">${recapValue(value)}</td>`).join('')}
  </tr>`;
}
/* Baris tabel bergaya tab Table Commit Material M+1: tiap material 3 kolom (metrics), kolom ketiga = selisih dengan titik warna. */
function recapDvRowHTML([name, ...values], foot = false, number = '') {
  const cell = 'py-2 px-3 text-right whitespace-nowrap tabular-nums' + (foot ? '' : ' border-b border-line');
  const show = (value, index) => {
    if (value == null) return '<span class="text-dim">–</span>';
    if (index % 3 < 2) return forecastNumber.format(value);
    const base = values[index - 2], pct = base ? value / base * 100 : 0;
    return `<span class="inline-flex items-center gap-1.5">${value > 0 ? '+' : value < 0 ? '−' : ''}${forecastNumber.format(Math.abs(value))}<i aria-hidden="true" class="w-2 h-2 rounded-[3px]" style="background:var(--dv-${dvBin(pct)})"></i></span>`;
  };
  return `<tr class="${foot ? 'bg-raise' : 'hover:bg-hover'}">
    <td class="recap-no ${cell}">${number}</td>
    <th scope="row" class="py-2 px-3 text-left whitespace-nowrap kit-stk kit-stk-edge left-0 ${foot ? 'font-medium !bg-raise' : 'font-normal border-b border-line'}">${K.esc(name)}</th>
    ${values.map((value, index) => `<td class="${cell}${index % 3 ? '' : ' border-l border-line'}">${show(value, index)}</td>`).join('')}
  </tr>`;
}
function recapDvTableHTML(period, label, materials, metrics) {
  return `<div class="${PANEL} overflow-hidden"><div class="scroll-x max-h-[560px] overflow-y-auto" tabindex="0" role="region" aria-label="Tabel rekap ${period} per ${label}">
    <table class="w-max min-w-full text-[13px] border-separate border-spacing-0" aria-label="Rekap ${period} per ${label}">
      <thead class="sticky top-0 z-[2] text-[12.5px] text-mute">
        <tr class="bg-raise"><th scope="col" rowspan="2" class="py-2 px-3 text-right font-medium border-b border-line">No.</th><th scope="col" rowspan="2" class="py-2 px-3 text-left font-medium align-bottom border-b border-line kit-stk kit-stk-edge left-0 min-w-[160px]">${label}</th>${materials.map(material => `<th scope="colgroup" colspan="${metrics.length}" class="py-2 px-3 text-center font-medium whitespace-nowrap text-fg border-b border-l border-line">${K.esc(material)}</th>`).join('')}</tr>
        <tr class="bg-raise">${materials.map(() => metrics.map((metric, index) => `<th scope="col" class="py-1.5 px-3 text-right font-medium whitespace-nowrap border-b border-line${index ? '' : ' border-l'}">${metric}</th>`).join('')).join('')}</tr>
      </thead>
      <tbody class="recap-leading"></tbody>
      <tbody data-recap-rows></tbody>
      <tbody data-recap-empty><tr><td colspan="${materials.length * metrics.length + 2}" class="py-10 text-center text-mute"></td></tr></tbody>
      <tfoot class="sticky bottom-0 z-[2] font-medium"></tfoot>
    </table>
  </div></div>`;
}
function recapHTML(period, sections) {
  const hasInlineFilters = hasInlineRecapFilters(period);
  const tables = sections.map(({label, materials, metrics, dv}) => `
    <section data-recap-panel class="${SEC}" aria-label="Rekap ${period} per ${label}">
      <div ${hasInlineFilters ? 'data-recap-toolbar' : ''} class="flex flex-wrap items-center ${hasInlineFilters ? 'justify-end' : 'justify-between'} gap-2 px-2 pb-2 pt-1">
        ${hasInlineFilters ? '' : `<h2 class="font-medium">${label}</h2>`}
        ${recapExportButton(label, 'Export to Excel')}
      </div>
      ${dv ? recapDvTableHTML(period, label, materials, metrics) : `<div class="recap-scroll scroll-x rounded-xl border border-line2 bg-card" tabindex="0" role="region" aria-label="Tabel rekap ${period} per ${label}">
        <table class="recap-table w-max min-w-full border-separate border-spacing-0 text-[13px]" aria-label="Rekap ${period} per ${label}">
          <thead class="bg-raise text-center text-mute">
            <tr><th scope="col" rowspan="3" class="recap-key recap-no">No.</th><th scope="col" rowspan="3" class="recap-key text-left">${label}</th><th scope="colgroup" colspan="${materials.length * (metrics?.length || 1)}" class="text-left text-fg">Material Name</th></tr>
            <tr>${materials.map(material=>`<th scope="${metrics ? 'colgroup' : 'col'}"${metrics ? ` colspan="${metrics.length}"` : ''} class="recap-material font-medium text-fg">${K.esc(material)}</th>`).join('')}</tr>
            <tr>${materials.map(()=>(metrics || [period]).map(metric=>`<th scope="col" class="text-[12px] font-medium whitespace-nowrap">${metric}</th>`).join('')).join('')}</tr>
          </thead>
          <tbody class="recap-leading"></tbody>
          <tbody data-recap-rows></tbody>
          <tbody data-recap-empty><tr><td colspan="${materials.length * (metrics?.length || 1) + 2}" class="text-mute"></td></tr></tbody>
          <tfoot class="font-medium"></tfoot>
        </table>
      </div>`}
      <div data-footer></div>
    </section>`);
  const legend = sections.some(({dv}) => dv)
    ? forecastLegend(period === 'Realisasi' ? 'realisasi terhadap forecast' : 'M2 terhadap M3') : '';
  return `<div class="grid min-w-0 grid-cols-1 gap-3">${tables.join('')}</div>
    ${legend}${period === 'Realisasi' ? '' : forecastJustification(`Justifikasi ${period}`)}`;
}
function otRecapDetailsHTML(periodLabel) {
  const functions = ['Aviasi', 'Retail', 'Inmar', 'KAO', 'S&D', 'BOC'];
  const justification = [...functions.slice(0, 4), 'Own Use (S&D)', 'Own Use (BOC)'];
  return `<div class="grid gap-3">
    <section class="${PANEL} p-3" aria-label="Justifikasi ${periodLabel}">
      <h2 class="text-[13px] font-medium">Justifikasi</h2>
      <dl class="mt-2 grid grid-cols-[minmax(0,max-content)_1fr] gap-x-4 gap-y-1 text-[13px]">
        ${justification.map(name => `<dt class="text-mute">Fungsi ${K.esc(name)}</dt><dd class="text-dim">–</dd>`).join('')}
      </dl>
    </section>
    <section class="${PANEL} p-3" aria-label="Committed By ${periodLabel}">
      <h2 class="text-[13px] font-medium">Committed By</h2>
      <ul class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        ${functions.map(name => `<li class="rounded-lg border border-line bg-raise px-3 py-2 text-[13px]">
          <p class="font-medium">Fungsi ${K.esc(name)}</p>
          <div class="mt-2 text-dim" aria-hidden="true"><p>–</p><p>–</p></div>
          <span class="sr-only">Belum ada data commit.</span>
        </li>`).join('')}
      </ul>
    </section>
  </div>`;
}
function mountOtRecap(search) {
  const recap = content.querySelector('#recap-tables');
  const cellValue = value => value == null ? '' : forecastNumber.format(value);
  const rowHTML = ([name, ...values], number = '') => `<tr>
    <td class="recap-no text-center tabular-nums">${number}</td>
    <th scope="row" class="recap-key">${K.esc(name)}</th>
    ${values.map(value => `<td class="text-right tabular-nums">${cellValue(value)}</td>`).join('')}
  </tr>`;
  const render = () => {
    const unavailable = recapUnavailableReason('OT');
    const query = search.value.trim().toLowerCase();
    const rows = rows => rows.filter(row =>
      row.some((value, column) => (column ? cellValue(value) : value.toLowerCase()).includes(query))
    );
    recap.innerHTML = `<div class="grid min-w-0 grid-cols-1 gap-3">${OT_RECAP_SECTIONS.map(section => {
      const {label, month, columns = OT_RECAP_COLUMNS, rows: data = OT_RECAP_ROWS, totals, details} = section;
      const periodLabel = otRecapSectionName(section);
      const matches = unavailable ? [] : rows(data);
      const summary = unavailable ? [] : rows(totals);
      const empty = !matches.length && !summary.length;
      return `<section class="${SEC} min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 pt-1">
          <div>
            <h2 class="font-medium">${label}</h2>
            <p class="text-[13px] text-mute">${month} ${OT_RECAP_PERIOD.tahun}</p>
          </div>
          ${recapExportButton(periodLabel, 'Export to Excel')}
        </div>
        <div class="recap-scroll scroll-x rounded-xl border border-line2 bg-card" tabindex="0" role="region" aria-label="${periodLabel}">
          <table class="recap-table ot-recap-table ${label === 'M+1 Pusat' ? 'ot-recap-m1' : ''} w-max min-w-full border-separate border-spacing-0 text-[13px]" aria-label="${periodLabel}">
            <thead class="bg-raise text-center text-mute"><tr>
              <th scope="col" class="font-medium">No.</th>
              <th scope="col" class="recap-key">Produk</th>
              ${columns.map(column => `<th scope="col" class="recap-material font-medium text-fg">${K.esc(column)}</th>`).join('')}
            </tr></thead>
            <tbody>${empty ? `<tr><td colspan="${columns.length + 2}" class="text-mute">${unavailable
              || 'Tidak ada data yang cocok dengan pencarian.'}</td></tr>`
              : matches.map((row, index) => rowHTML(row, index + 1)).join('')}</tbody>
            <tfoot class="font-medium">${summary.map(row => rowHTML(row)).join('')}</tfoot>
          </table>
        </div>
      </section>${details ? otRecapDetailsHTML(periodLabel) : ''}`;
    }).join('')}</div>`;
    content.querySelectorAll('[data-recap-export]').forEach(button => { button.disabled = Boolean(unavailable); });
    if (query) recap.querySelectorAll('th[scope="row"], td:not([colspan], .recap-no)').forEach(cell => kitMark(cell, query));
  };
  recap.addEventListener('recap-filter-change', render);
  search.addEventListener('input', render);
  render();
}
function mountRecap(p, search) {
  const period = p.recap;
  const recap = content.querySelector('#recap-tables');
  const readSections = () => recapSections(period, FV.bulan, FV.tahun, p.recapLevel, FV.region, FV.fungsi);
  let sections = readSections();
  recap.innerHTML = recapHTML(period, sections);
  const recapToolbar=recap.querySelector('[data-recap-toolbar]');
  if(recapToolbar){
    const toolbar=search.closest('[data-page-toolbar]');
    const button=recapToolbar.querySelector('[data-recap-export]');
    recapToolbar.prepend(toolbar);
    button.classList.add('ml-auto');
    toolbar.querySelector('[data-search-row]').append(button);
  }
  const exportButtons = content.querySelectorAll('[data-recap-export]');
  const syncExportButtons = () => {
    const unavailable = Boolean(recapUnavailableReason(period));
    exportButtons.forEach(button => { button.disabled = unavailable; });
  };
  recap.addEventListener('recap-filter-change', () => {
    sections = readSections();
    syncExportButtons();
  });
  syncExportButtons();
  recap.querySelectorAll('[data-recap-panel]').forEach((panel, index) => {
    const table = panel.querySelector('table');
    const body = table.querySelector('[data-recap-rows]');
    const leading = table.querySelector('.recap-leading');
    const empty = table.querySelector('[data-recap-empty]');
    const pagination = { page: 1, per: 10 };
    const render = () => {
      const unavailable = recapUnavailableReason(period);
      const { rows, leadingRow, totals, dailyTotals, dv, uncommitted = [] } = sections[index];
      // Region yang belum commit: baris diberi warna peringatan + badge, seperti baris oranye di tabel lama.
      const rowHTML = (row, number) => uncommitted.includes(row[0])
        ? recapRowHTML(row, number, 'recap-warn', ` <span class="ml-1.5 align-middle">${kitBadge('Belum commit', {color: 'warning'})}</span>`)
        : recapRowHTML(row, number);
      const query = search.value.trim().toLowerCase();
      const matches = !unavailable ? rows.map((row, number) => ({ row, number: number + 1 })).filter(({row}) =>
        !query || row.some((value, column) => (column ? recapValue(value) : value.toLowerCase()).includes(query))
      ) : [];
      const start = (pagination.page - 1) * pagination.per;
      body.innerHTML = matches.slice(start, start + pagination.per).map(({row, number}) => dv ? recapDvRowHTML(row, false, number) : rowHTML(row, number)).join('');
      if (query) body.querySelectorAll('th, td:not(.recap-no)').forEach(cell => kitMark(cell, query));
      leading.innerHTML = leadingRow && matches.length && pagination.page === 1 ? recapRowHTML(leadingRow) : '';
      empty.hidden = matches.length > 0;
      empty.rows[0].cells[0].textContent = unavailable || 'Tidak ada data yang cocok dengan pencarian.';
      table.tFoot.innerHTML = !matches.length ? '' : dv ? recapDvRowHTML(totals, true)
        : recapRowHTML(totals) + (dailyTotals ? recapRowHTML(dailyTotals, '', 'text-accent') : '');
      drawPagination(matches.length);
    };
    const drawPagination = kitTablePagination(panel.querySelector('[data-footer]'), pagination, render, [5, 10, 50, 100]);
    const resetPage = () => { pagination.page = 1; render(); };
    recap.addEventListener('recap-filter-change', resetPage);
    search.addEventListener('input', resetPage);
    render();
  });
}
function pageHTML(p){
  if(p.report)return reportHTML(p);
  if(p.message)return head(p)+`<div class="${PANEL} p-4 text-dim">${K.esc(p.message)}</div>`;
  if(p.recap){
    const info = p.recap === 'OT' ? `<p class="${PANEL} mb-2 px-3 py-2 text-[13px] text-fg">Angka rencana objective throughput rapat koordinasi penetapan konsumsi rev. Januari 2026, rencana Februari 2026, tent. Maret 2026</p>` : '';
    return head(p)+info+filtersHTML(p)+`<div id="recap-tables"></div>`;
  }
  if(p.type==='doc')return head(p)+`<div class="${SEC}"><div class="${PANEL} p-4 grid gap-4 justify-items-start"><p>Panduan lengkap penggunaan Web Forecast System dalam format PDF.</p><a class="${BTN.primary} inline-flex items-center" href="${IN_PAGES ? '../' : ''}UserManualWebForecast.pdf" target="_blank" rel="noopener">Buka User Manual</a></div></div>`;
  if(p.type==='time')return head(p)+`<div class="${SEC}"><div class="${PANEL} p-3">
    <div class="grid grid-cols-[minmax(0,180px)_minmax(0,180px)_auto] items-start justify-start gap-x-3 gap-y-1.5">
      <label for="d1" class="col-start-1 row-start-1 text-[12.5px]">Date 1</label>
      <div class="relative col-start-1 row-start-2 min-w-0"><input id="d1" aria-describedby="d1-help" data-clear-text="Date 1" type="number" min="1" max="31" value="1" class="${IN_CLS}"></div>
      <p id="d1-help" class="col-span-full col-start-1 row-start-3 min-w-0 overflow-x-auto whitespace-nowrap text-[12px] text-mute">Tanggal pengunduhan otomatis data aktual tiap bulan.</p>
      <label for="d2" class="col-start-2 row-start-1 text-[12.5px]">Date 2</label>
      <div class="relative col-start-2 row-start-2 min-w-0"><input id="d2" data-clear-text="Date 2" type="number" min="1" max="31" value="15" class="${IN_CLS}"></div>
      <button type="button" data-run="act" class="${BTN.primary} col-start-3 row-start-2" disabled>${p.pri}</button>
    </div>
  </div></div>`;
  let body='';
  if(p.type==='chart')body=`<div class="${PANEL} p-4">${lineChart(p.id)}</div>`;
  else if(p.type==='settings')body=`<div class="${PANEL} p-4 text-dim">Pilih periode, region, dan fungsi, lalu proses export. File siap diunduh setelah selesai.</div>`;
  else if(p.type==='upload')body=p.c?tableHTML(C[p.c],p.id,6,p.exp?`<button type="button" class="${BTN.secondary} inline-flex items-center gap-1.5" data-toast="File ekspor belum tersedia.">${ico(EXPORT_ICO)}${p.exp}</button>`:''):'';
  else if(p.id==='md-pm')body=supplyTable(p.id);
  else if(p.id==='md-ship')body=shipToTable();
  else if(p.id==='md-mat')body=materialTable();
  else if(p.id==='md-work')body=workDaysTable();
  else if(p.id==='log')body=activityLogTable();
  else if(p.id==='md-map'){
    mappingRows=loadMappings();
    body=mappingTable();
  }
  else if(!p.liveTable)body=tableHTML(C[p.c],p.id);
  const up=p.type==='upload'?`<div class="mt-3">${lbl('upl','File Excel',true)}<div id="upl"></div><p id="uplMsg" role="alert" class="hidden mt-1 text-[12px] text-red-500"></p></div>`:'';
  if(p.viz==='depot')return head(p)+depotVizHTML(p); // halaman depot: filter dan tabel utama dihilangkan, section depot saja
  if(p.viz==='pusat')return head(p)+pusatHTML(p);
  const monthly = MONTHLY_INPUTS[p.c];
  const comparison = monthly && !monthly.single ? `${monthly.forecast} terhadap ${monthly.baseline}` : '';
  if(hasTableToolbar(p))return head(p)+`<section class="${SEC}">${filtersHTML(p)}
    ${up}<div id="out">${body}</div>${comparison ? forecastLegend(comparison) : ''}${actionsHTML(p)}</section>`;
  const filters = p.f?.length || p.range ? filtersHTML(p) : '';
  return head(p)+`<div class="grid grid-cols-1 gap-4">${filters}${up}${actionsHTML(p)}<div id="out" class="${SEC}">${body}</div></div>`;
}
function homeHTML(){
  const reg=OPT.region.map((r,i)=>[r,[92,88,76,95,64,81,100,58][i]]);
  const kpi=(l,v,s,c='text-dim')=>`<div class="min-w-[178px] xl:min-w-0 flex-1 border-b-2 border-line px-3 sm:px-4 pt-3.5 pb-3"><div class="text-[12.5px] text-mute">${l}</div><div class="mt-2.5 text-[22px] font-medium leading-none tracking-tight tabular-nums">${v}</div><div class="mt-1.5 text-[12.5px] ${c}">${s}</div></div>`;
  const sec=(t,inner,extra='')=>`<section class="${SEC}"><div class="flex flex-wrap items-center justify-between gap-2 px-2.5 pt-1.5 pb-2"><h2 class="text-[14px] font-medium">${t}</h2>${extra}</div>${inner}</section>`;
  const tabs=`<div role="group" aria-label="Fungsi" id="homeTabs" class="flex p-0.5 rounded-lg bg-raise border border-line text-[12.5px]">${['Retail','Own Use','Industri'].map((t,i)=>`<button type="button" aria-pressed="${!i}" class="h-6 px-2.5 rounded-md text-soft hover:text-fg aria-[pressed=true]:bg-card aria-[pressed=true]:text-fg aria-[pressed=true]:shadow-sm">${t}</button>`).join('')}</div>`;
  return `${head(PAGES.home)}
  <div class="grid grid-cols-1 gap-4">
  <section class="${SEC} overflow-hidden" aria-label="Ringkasan">
    <div class="flex overflow-x-auto rounded-t-xl">${kpi('Forecast accuracy','91,4%','▲ 2,1 poin dari bulan lalu','text-emerald-600 dark:text-emerald-400')}${kpi('Progress commit M+2','78%','3 region belum selesai','text-amber-600 dark:text-amber-400')}${kpi('Total forecast (KL)','1.284.300','Januari 2027')}${kpi('Realisasi (KL)','1.241.870','96,7% dari forecast')}</div>
    <div class="px-3 sm:px-4 pt-3 pb-2">
      <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="font-medium">Forecast vs realisasi</h2>${tabs}</div>
      <div id="homeChart"></div>
    </div>
  </section>
  ${sec('Status commit per region',`<div class="${PANEL} px-3 py-2.5 grid gap-1.5">${reg.map(([r,v])=>`<div ${chartTipAttrs(r,[['Sudah commit',`${v}%`],['Belum commit',`${100-v}%`]])} class="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2 text-[13px] [&>div]:mt-0"><span>${r}</span>${kitBar(v,100,v<70?'bg-amber-500':'bg-accent')}</div>`).join('')}</div>`)}
  </div>`;
}
function render(){
  const p=PAGES[PAGE_ID]||PAGES.home;CUR=p;
  document.title=pageTitle(p)+' · WebForecast';
  content.innerHTML=p.id==='home'?homeHTML():pageHTML(p);
  if(p.id!=='home')mountFilters(p);
  if(p.progress)mountProgress(p);
  content.querySelectorAll('[data-clear-text]').forEach(input=>kitSearchClear(input,{label:input.dataset.clearText,inset:true}));
}
