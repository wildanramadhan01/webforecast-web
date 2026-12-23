/* Data contoh deterministik untuk tabel (dipasang lewat kitTable) dan grafik SVG */
function rng(seed){let s=[...seed].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);return()=>(s=s*1664525+1013904223>>>0)/4294967296}
const R=(n)=>OPT.region[n%8];
/* nilai mentah per sel: angka untuk n/p, teks untuk lainnya (tampilan diatur render di mountTable) */
function cell(kind,name,i,r){
  if(kind==='n')return Math.round(200+r()*9800);
  if(kind==='p')return Math.round(70+r()*29);
  if(kind==='s')return /libur/i.test(name)?(r()>.5?'Ya':'Tidak'):['Selesai','Proses','Belum'][Math.floor(r()*3)];
  if(kind==='datetime'){
    const samplePart=(size,start=0)=>String(start+Math.floor(r()*size)).padStart(2,'0');
    return `2026-${samplePart(12,1)}-${samplePart(28,1)}T${samplePart(24)}:${samplePart(60)}`;
  }
  const L=name.toLowerCase();
  if(L.includes('region'))return R(i+Math.floor(r()*8));
  if(L.includes('fungsi'))return OPT.fungsi[i%OPT.fungsi.length];
  if(L.includes('plant code'))return String(1000+Math.floor(r()*9000));
  if(L.includes('plant'))return 'Plant Contoh '+String(1+Math.floor(r()*20)).padStart(2,'0');
  if(L.includes('material code')||L.includes('code'))return String(10000000+Math.floor(r()*89999999));
  if(L.includes('material')||L.includes('produk'))return OPT.produk[Math.floor(r()*5)];
  if(L.includes('tanggal')||L.includes('waktu')||L.includes('date')||L.includes('update'))return `${String(1+Math.floor(r()*28)).padStart(2,'0')}/${String(1+Math.floor(r()*12)).padStart(2,'0')}/2026`;
  if(L.includes('user')||L.includes('oleh'))return 'user'+(1+Math.floor(r()*9));
  if(L.includes('uom'))return 'KL';
  if(L.includes('division'))return 'Fuel';
  if(L.includes('justifikasi'))return r()>.5?'Menyesuaikan tren musiman':'-';
  if(L.includes('aktivitas'))return ['Login','Upload forecast','Ubah commit','Download aktual'][Math.floor(r()*4)];
  if(L.includes('halaman'))return ['Input M+2','Commit Material','Upload Output'][Math.floor(r()*3)];
  if(L.includes('nama file'))return `forecast_${1+Math.floor(r()*12)}_2026.xlsx`;
  if(L.includes('objective'))return 'Supply '+['A','B','C'][Math.floor(r()*3)];
  if(L.includes('customer'))return 'Customer Contoh '+(1+Math.floor(r()*40));
  if(L.includes('ship'))return String(2000000+Math.floor(r()*899999));
  if(L.includes('ket'))return ['Terminal','Depot','Integrated'][Math.floor(r()*3)];
  if(L.includes('jenis'))return 'Forecast';
  if(L.includes('tipe'))return OPT.ot[1+Math.floor(r()*3)];
  return '-';
}
const STATUS={Active:'success',Success:'success',Selesai:'success',Proses:'warning',Belum:'neutral',Ya:'info',Tidak:'neutral'};
const EDIT_I=ico('M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'),DEL_I=ico('M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2');

/* tableHTML hanya menaruh penanda; MutationObserver di bawah memasang kitTable setiap kali penanda masuk ke #content */
const WT={},WT_ON=new WeakSet(),tableSearch=new WeakMap(),mountedTables=new Map(),pageFacetState={};let wtN=0;
function applyPageTableSearch(table) {
  const search = content.querySelector('[data-page-toolbar] [data-q], #progress-search [data-q]');
  if (search) tableSearch.get(table)?.(search.value, FV.qb);
}
// extra = HTML tambahan di ujung kanan toolbar (sejajar kotak cari), mis. tombol unduh
function tableHTML(cols,seed,per=10,extra='',options={}){const id='wt'+(wtN++);WT[id]={cols,seed:String(seed),per,extra,options};
  const matrix = options.columnGroups?.length;
  return `<div data-table data-wt="${id}" class="min-w-0"><div data-toolbar class="flex flex-wrap items-center gap-2 pb-1.5 sm:pb-2"></div><div class="scroll-x rounded-xl border border-line bg-card${matrix?' max-h-[560px] overflow-y-auto':''}"><table class="w-full text-[13px]${matrix?' forecast-matrix border-separate border-spacing-0':''}"></table></div><div data-footer></div></div>`}
function supplyTable(seed) {
  const rows = SUPPLY_DEPOTS.flatMap(source => SUPPLY_DEPOTS
    .filter(child => child.code !== source.code)
    .flatMap(child => OPT.produk.map(product => [source.name,child.code,product])));
  return tableHTML(C.pola,seed,10,'',{rows});
}
function shipToTable() {
  const random = rng('md-ship');
  const rows = SHIP_TO_CUSTOMERS.slice(0,37).map(({code,name},index)=>[
    code,name,R(index),cell('datetime','Create Date',index,random)
  ]);
  return tableHTML(C.ship,'md-ship',10,'',{rows});
}
function materialTable() {
  const rows = MATERIAL_CATALOG.map(({code,name},index)=>{
    const created = new Date(Date.UTC(2026,9,index+1,8,index*7%60)).toISOString().slice(0,16);
    const updated = new Date(Date.UTC(2026,10,index+1,13,index*11%60)).toISOString().slice(0,16);
    return [code,name,'KL','5','Retail','Active',created,updated];
  });
  return tableHTML(C.prod,'md-mat',10,'',{rows});
}
function terminalTable(region, fungsi) {
  const regions=selectedValues(region,OPT.region),functions=selectedValues(fungsi,OPT.fungsi);
  const rows = TERMINAL_PLANTS.filter(plant=>
    regions.includes(plant.region) && functions.includes(plant.fungsi)
  ).map(({code,name,region,fungsi})=>[code,name,region,fungsi,'Terminal']);
  return tableHTML(C.depot,'md-dep',10,'',{rows});
}
function workDaysTable() {
  const rows = WORK_DAY_PLANTS.map(([name,code], index)=>[
    name,code,index%3===0?'Ya':'Tidak',index%5===0?'Tidak':'Ya'
  ]);
  return tableHTML(C.work,'md-work',10,'',{rows});
}
const mappingStorageKey = 'webforecast:plant-material-mapping';
const mappingPeriodKey = ([plant,material,date])=>JSON.stringify([plant,material,date.slice(0,7)]);
const mappingExamples = [
  ['Depot - Fuel - Medan','BIOSOLAR','2026-12-16'],
  ['Depot - Fuel - Medan','BIOFAME','2026-12-16'],
  ['OT Merak','INDUSTRIAL DIESEL OILS (IDO),BULK','2026-12-16'],
  ['Depot - Fuel - Ampana','BIOSOLAR','2026-12-16'],
  ['Depot - Fuel - Pulau Laut','MFO 380','2026-12-16'],
  ['Depot - Fuel - Pendingin','BIOSOLAR-NPSO','2026-12-16'],
  ['Depot Siantan','BIOFAME','2026-11-12'],
  ['Depot Palaran','MFO 180 LOW SULPHUR','2026-11-12'],
  ['Refinery Cilacap','PERTAMAX GREEN','2026-11-12'],
  ['Refinery Balongan','BIOSOLAR B30','2026-11-12'],
  ['STS Tg Uban','MGO 5','2026-11-12'],
  ['Depot-Avitn-Juwata - TRK','AVTUR','2026-12-16'],
  ['Depot-Avitn-Tjilik Riwut - PKY','AVTUR','2026-12-16'],
  ['Depot-Avitn-Iswahudi-WIAR-ICAO','AVGAS 100/130','2026-12-16'],
  ['Depot-Avitn-Juanda - SUB','AVTUR','2026-12-16'],
  ['Depot-Avitn-Malang','AVGAS 100/130','2026-12-16'],
  ['Depot-Avitn-Syamsddin Noor-BDJ','AVTUR','2026-12-16'],
  ['Depot-Avitn-Iskandar','AVTUR','2026-12-16'],
  ['Depot-Avitn-Ngurah Rai - DPS','BLENDED SAF PRODUCT','2026-11-12'],
  ['DPPU Bandara Itl Lombok','AVTUR','2026-11-12'],
  ['Depot-Avitn-Eltari - KOE','AVTUR','2026-11-12'],
  ['Depot-Avitn-Aroeboesman','AVGAS 100/130','2026-11-12']
];
function loadMappings() {
  try {
    const rows = JSON.parse(localStorage.getItem(mappingStorageKey) || '[]');
    return Array.isArray(rows) ? rows.filter(row=>Array.isArray(row)
      && MAPPING_PLANTS.includes(row[0]) && MAPPING_MATERIAL_CHOICES.includes(row[1])
      && /^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(row[2])) : [];
  } catch {
    return [];
  }
}
let mappingRows = [];
function mappingTable() {
  const displayRows = new Map(mappingExamples.map(row=>[mappingPeriodKey(row),row]));
  mappingRows.forEach(row=>displayRows.set(mappingPeriodKey(row),row));
  return tableHTML(C.map,'md-map',10,'',{
    rows:[...displayRows.values()],
    filterChoices:{Plant:MAPPING_PLANTS,Material:MAPPING_MATERIAL_CHOICES},
    empty:'Belum ada mapping. Klik Add Mapping untuk menambahkan.'
  });
}
function addMappings(rows) {
  const merged = new Map([...loadMappings(),...mappingRows].map(row=>[mappingPeriodKey(row),row]));
  let changed = 0;
  for (const row of rows) {
    const key = mappingPeriodKey(row);
    const existing = merged.get(key);
    if (existing?.[2].length === 10) continue;
    merged.set(key,row);
    changed++;
  }
  mappingRows = [...merged.values()];
  try { localStorage.setItem(mappingStorageKey,JSON.stringify(mappingRows)); } catch {}
  return changed;
}
const DEPOT_MATERIAL_EXAMPLE = {
  bulan: 'Januari', tahun: '2027', fungsi: 'Retail',
  materials: [
    'PREMIUM', 'KEROSENE/MINYAK TANAH/AP 0706,BULK', 'SOLAR/HSD/MGO/ADO',
    'INDUSTRIAL FUEL OIL / MFO, BULK', 'PERTAMAX,BULK', 'PERTAMINA DEX, Bulk',
    'PERTAMAX TURBO, BULK', 'BIOSOLAR B30', 'PERTAMINA DEX 50 PPM, BULK',
    'PERTALITE', 'DEXLITE', 'BIOSOLAR B35', 'BIOSOLAR B40', 'BIOSOLARB40-NPSO'
  ]
};
function depotMaterialTable({bulan, tahun, fungsi}) {
  const example = DEPOT_MATERIAL_EXAMPLE;
  const matches = bulan === example.bulan && tahun === example.tahun && selectedValues(fungsi,OPT.fungsi).includes(example.fungsi);
  const rows = WORK_DAY_PLANTS.map(([name, code], index) => [
    name, code, example.fungsi, `${bulan} ${tahun}`,
    example.materials.filter((_, material) => index === 0 || (material + index * 3) % 14 < 4 + index % 9)
  ]);
  return tableHTML(C.mat, 'r-chk', 10, '', {
    rows: matches ? rows : [],
    filterChoices: {
      'Plant Name': WORK_DAY_PLANTS.map(([name]) => name),
      Material: example.materials
    },
    actions: () => [{key:'detail', label:'Lihat detail', icon:ico('M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6')}],
    onAction: (_, row) => openDepotMaterialDetail(row),
    empty: 'Belum ada data material untuk pilihan ini.'
  });
}
function activityLogTable() {
  const date = '2026-12-16';
  const entry = (description, module, action) => [description, module, action, 'retail-contoh', date, 'Success'];
  const save = entry('Success: Save Material By Plant', 'SaveMaterialByPlant', 'Insert Material By Plant');
  const view = period => entry(`Show data View Rekap Data ${period} 01 2026`, period, `View Rekap Data ${period}`);
  return tableHTML(C.log, 'log', 10, '', {
    rows: [...Array(3).fill(save), view('M+3'), ...Array(6).fill(view('M+1'))],
    disableColumnFilters: true,
    toolbar: {date: 'c4', start: '2026-12-01', end: date, endLabel: 'Berakhir'},
    empty: 'Tidak ada aktivitas yang cocok.'
  });
}
function forecastValueLogTable({bulan, tahun}) {
  const month = String(OPT.bulan.indexOf(bulan) + 1).padStart(2, '0');
  const functions = OPT.fungsi.filter(name => name !== 'Gabungan');
  const types = OPT.ot.filter(type => type !== 'ALL');
  const random = rng(`forecast-value|${tahun}|${bulan}`);
  const rows = Array.from({length: 37}, (_, index) => {
    const oldValue = Math.round(random() * 800000) / 100;
    const newValue = Math.round((oldValue + random() * 250) * 100) / 100;
    const day = String(1 + index % 28).padStart(2, '0');
    return [
      String(1001 + index), types[index % types.length], functions[Math.floor(index / types.length) % functions.length],
      WORK_DAY_PLANTS[index % WORK_DAY_PLANTS.length][0], OPT.produk[index % OPT.produk.length],
      oldValue, newValue, `${bulan} ${tahun}`, 'user-contoh',
      `${tahun}-${month}-${day}T09:00`, 'Penyesuaian forecast'
    ];
  });
  return tableHTML(C.logv, 'logv', 10, '', {rows});
}
function mountTable(el){
  WT_ON.add(el);const cfg=WT[el.dataset.wt];if(!cfg)return;const {cols,seed,per,options}=cfg;
  const r=rng(seed),isNo=c=>/^(?:nomor|no\.?)$/i.test(c[0].trim());
  const hasAct=cols.some(c=>c[1]==='a')&&!!(CUR&&CUR.dlg); // tanpa formulir, kolom Action tidak ditampilkan (tidak ada tombol mati)
  const dc=cols.filter(c=>c[1]!=='a'&&!isNo(c)).map(([l,k],i)=>({key:'c'+i,l,k}));
  // shortcut: jumlah baris contoh tetap (37, atau per*3+1 untuk tabel kecil), cukup untuk menguji pagination
  let data=options.rows
    ?options.rows.map(row=>Object.fromEntries(dc.map((c,index)=>[c.key,row[index]])))
    :Array.from({length:per>=10?37:per*3+1},(_,i)=>Object.fromEntries(dc.map(c=>[c.key,options.fixedValues?.[c.l]??cell(c.k,c.l,i,r)])));
  const deltaBase = {};
  dc.forEach((column, index) => {
    if (column.k !== 'delta') return;
    // Kolom Selisih mengikuti dua kolom angka yang dibandingkan.
    deltaBase[column.key] = dc[index - 2].key;
  });
  // filter hanya untuk kolom bernilai pasti (sedikit pilihan), bukan angka atau kode unik (DESIGN.md §4 aturan 7)
  const filterChoices = {};
  const filterState=pageFacetState[CUR.id]??(pageFacetState[CUR.id]={});
  const mainFilterForColumn={region:'region',umps:'region',fungsi:'fungsi',produk:'produk',material:'produk','material name':'produk','nama produk':'produk',depot:'depot','plant name':'plant',plant:'plant'};
  const kc=dc.map(c=>{
    const alreadyInToolbar=CUR.f?.includes(mainFilterForColumn[c.l.toLowerCase()])||c.l==='Periode'&&CUR.f?.includes('bulan')&&CUR.f?.includes('tahun');
    if(options.disableColumnFilters||alreadyInToolbar){delete filterState[c.key];return [c.key,c.l,true,false];}
    const choices=options.filterChoices?.[c.l];
    if(choices){
      filterChoices[c.key]=choices;
      return [c.key,c.l,true,true];
    }
    const count=new Set(data.map(row=>row[c.key])).size;
    return [c.key,c.l,true,!['n','p','percent','decimal','delta','datetime','materials'].includes(c.k)&&(Boolean(filterState[c.key]?.length)||count>1&&count<=12)];
  });
  const kind=Object.fromEntries(dc.map(c=>[c.key,c.k]));
  const render=(row,k)=>{const v=row[k];
    if(kind[k]==='materials'){
      const limit = 2;
      const remaining = v.length - limit;
      return `<div class="grid min-w-[220px] max-w-[480px] gap-1 py-1">
        ${v.slice(0, limit).map((material, index) => `<div class="flex min-w-0 items-center gap-1">
          <span class="min-w-0 overflow-hidden" title="${K.esc(material)}">${kitBadge(material)}</span>
          ${index === limit - 1 && remaining > 0 ? `<span class="shrink-0" title="${remaining} material lainnya">${kitBadge(`(+${remaining})`)}</span>` : ''}
        </div>`).join('')}
      </div>`;
    }
    if(kind[k]==='n')return kitFmt(v);
    if(kind[k]==='datetime'){
      const [date,time]=v.split('T');
      return `${date.split('-').reverse().join('/')} ${time}`;
    }
    if(kind[k]==='dateShort')return kitDmyShort(v);
    if(kind[k]==='logDate')return v.split('-').reverse().join('-');
    if(kind[k]==='decimal')return v==null?'–':forecastNumber.format(v);
    if(kind[k]==='percent')return v==null?'–':forecastNumber.format(v)+'%';
    if(kind[k]==='delta'){
      if(v==null)return '–';
      const amount = Math.round(v * 100) / 100;
      const baseline = row[deltaBase[k]];
      const percent = baseline ? amount / baseline * 100 : amount === 0 ? 0 : null;
      const indicator = percent === null ? '' : `<span aria-hidden="true" class="w-2 h-2 shrink-0 rounded-[3px]" style="background:var(--dv-${dvBin(percent)})"></span>`;
      return `<span class="inline-flex items-center gap-1.5"${percent===null?'':` title="${dvPct(percent)}"`}>${amount>0?'+':''}${forecastNumber.format(amount)}${indicator}</span>`;
    }
    if(kind[k]==='p')return kitBadge(v+'%',{color:v>=90?'success':v>=80?'warning':'danger'});
    if(kind[k]==='s')return kitBadge(v,{color:STATUS[v]||'neutral'});
    return K.esc(v)};
  let api;
  const rowActions = [];
  if (!CUR.deleteOnly) rowActions.push({key:'edit',label:'Ubah',icon:EDIT_I});
  if (CUR.del || CUR.deleteOnly) rowActions.push({key:'del',label:CUR.deleteOnly?'Delete':'Hapus',icon:DEL_I,danger:true});
  api=kitTable(el.querySelector('table'),kc,data,{perPage:per,numbered:true,render,
    stickyLeft:options.stickyLeft,columnGroups:options.columnGroups,sumFrom:options.sumFrom,summarize:options.summarize,empty:options.empty,filterChoices,
    filterLabel:(key,value)=>kind[key]==='dateShort'?kitDmyShort(value):value,
    toolbar:{label:CUR?CUR.t:'data',externalSearch:hasTableToolbar(CUR),search:options.search,columnFilters:true,
      filterContainer:content.querySelector('[data-main-filters]'),filterState,...options.toolbar},
    actions:options.actions ?? (hasAct?()=>rowActions:null),actionLabel:CUR.deleteOnly?'Delete':'Action',
    onAction:async(k,row)=>{
      if(options.onAction){
        options.onAction(k,dc.map(column=>row[column.key]));
        return;
      }
      if(k==='edit'){
        const fields=CUR.dlg.fields;
        const columns=CUR.id==='md-dep'||fields.some(field=>field[4]?.tableColumn)
          ? fields.map(([label, , , , options])=>dc.find(column=>column.l===(options?.tableColumn ?? label)))
          : dc;
        openForm(CUR,columns.map(column=>column ? row[column.key] : ''));
        return;
      }
      if(await kitConfirm({title:'Hapus baris ini?',desc:'Baris akan hilang dari daftar. Tindakan ini tidak bisa dibatalkan.',ok:'Hapus',tone:'danger'})){
        data=data.filter(x=>x!==row);api.setRows(data);kitToast('Baris dihapus')}}});
  tableSearch.set(el, api.setSearch);
  mountedTables.set(el,api);
  applyPageTableSearch(el);
  if(cfg.extra)(el.querySelector('[data-table-search-row]')||el.querySelector('[data-toolbar]')).insertAdjacentHTML('beforeend',`<div class="sm:ml-auto">${cfg.extra}</div>`);
}
new MutationObserver(()=>{
  mountedTables.forEach((api,el)=>{if(!el.isConnected){api.destroy();mountedTables.delete(el);}});
  document.querySelectorAll('#content [data-wt]').forEach(el=>WT_ON.has(el)||mountTable(el));
}).observe(document.getElementById('content'),{childList:true,subtree:true});

const forecastNumber = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const OT_RECAP_COLUMNS = [
  'Premium', 'Premium Component', 'Premium Total',
  'Kerosine', 'Kerosine Component', 'Kerosine Total',
  'Solar', 'Solar Component', 'Solar Total',
  'M.Diesel', 'M.Bakar', 'Pertamax', 'Pertamax Component'
];
const otRecapRow = name => [name, ...OT_RECAP_COLUMNS.map(column =>
  column.endsWith(' Component') ||
  (['Aviasi', 'Key Account Officer'].includes(name) && ['M.Diesel', 'M.Bakar'].includes(column))
    ? null : 0
)];
const OT_RECAP_ROWS = ['Aviasi', 'BOC', 'Industri', 'Key Account Officer', 'Own Use', 'Retail'].map(otRecapRow);
const OT_RECAP_TOTALS = ['Total Konsumsi (KL)', 'DOT (KL)'].map(otRecapRow);
const OT_RECAP_DIFFERENCES = ['SELISIH OT REV 1 - REV 0 (KL)', 'SELISIH OT DOT REV 1 - REV 0 (KL)'].map(otRecapRow);
const OT_REGION_COLUMNS = [...OT_RECAP_COLUMNS.slice(1), 'Pertamax Total'];
const OT_REGION_VOLUMES = {
  'Premium Total': 6, Kerosine: 6, 'Kerosine Total': 6, Solar: 6,
  'Solar Component': 10.7, 'Solar Total': 16.7, Pertamax: 6, 'Pertamax Total': 6
};
const OT_REGION_ROWS = OT_RECAP_ROWS.map(([name, ...values]) => [
  name, ...OT_REGION_COLUMNS.map((column, index) =>
    (name === 'Own Use' ? OT_REGION_VOLUMES[column] : undefined) ??
    (column === 'Pertamax Total' ? 0 : values[index + 1])
  )
]);
const OT_REGION_TOTALS = [
  ['Total Konsumsi (KL)', ...OT_REGION_COLUMNS.map(column =>
    OT_REGION_VOLUMES[column] ?? (column.endsWith(' Component') ? null : 0)
  )],
  ['DOT (KL)', ...OT_REGION_COLUMNS.map(column =>
    column in OT_REGION_VOLUMES ? Number((OT_REGION_VOLUMES[column] / 31).toFixed(2))
      : column.endsWith(' Component') ? null : 0
  )]
];
const OT_RECAP_SECTIONS = [
  { label: 'M+2 Pusat', month: 'Januari', totals: OT_RECAP_TOTALS },
  { label: 'M+1 Pusat', month: 'Januari', totals: [...OT_RECAP_TOTALS, ...OT_RECAP_DIFFERENCES], details: true },
  { label: 'M+2 Pusat', month: 'Februari', totals: OT_RECAP_TOTALS, details: true },
  { label: 'M+3 Region', month: 'Maret', columns: OT_REGION_COLUMNS, rows: OT_REGION_ROWS, totals: OT_REGION_TOTALS }
];
const otRecapSectionName = ({label, month}) => `${label} ${month} ${OT_RECAP_PERIOD.tahun}`;
function dailyForecastTable(month, year, product, region, fungsi) {
  const monthIndex = OPT.bulan.indexOf(month);
  if (monthIndex < 0 || !year || !product) {
    return EMPTY('Pilih periode dan produk', 'Isi Bulan, Tahun, dan Produk untuk melihat forecast harian.');
  }
  const days = new Date(Number(year), monthIndex + 1, 0).getDate();
  const cols = [...C.daily,
    ...Array.from({length:days}, (_, index)=>[String(index + 1), 'decimal'])];
  const products=selectedValues(product,DAILY_PRODUCTS);
  const regions=selectedValues(region,OPT.region);
  const functions=Array.isArray(fungsi)?fungsi:[fungsi];
  const rows = OPT.region.flatMap((name, index) => {
    if (!regions.includes(name)) return [];
    const umps = index + 1;
    return Array.from({length:10}, (_, depot) => {
      const code = String(1000 + umps * 100 + depot + 1);
      const depotName = `Depot Contoh ${umps}.${String(depot + 1).padStart(2, '0')}`;
      return products.map(material => {
        const series=functions.map(func=>{
          const random=rng([year,month,material,func,code].join('|'));
          return Array.from({length:days},()=>{const value=random();return value<.25?0:Math.round(value*42000)/100;});
        });
        const values=Array.from({length:days},(_,day)=>Math.round(series.reduce((sum,row)=>sum+row[day],0)*100)/100);
        return [depotName, code, String(umps), material, ...values];
      });
    }).flat();
  });
  return tableHTML(cols, [month,year,product].join('|'), 10, '', {rows,stickyLeft:3});
}

// Tabel lama menulis _MIX sebagai COMPONENT (PREMIUM COMPONENT, KEROSINE COMPONENT, ...).
const monthlyMaterialLabel = material => material.replace(/_MIX$/, ' COMPONENT').replaceAll('_', ' ');

function monthlyForecastRows(month, year, region) {
  const regions=selectedValues(region,OPT.region);
  return OPT.region.flatMap((name, index) => {
    if (!regions.includes(name)) return [];
    const umps = index + 1;
    return Array.from({ length: 10 }, (_, depotIndex) => {
      const serial = depotIndex + 1;
      const code = String(1000 + umps * 100 + serial);
      const depot = index === 0 ? 'Depot - Fuel - ' + DV_DEPOT[depotIndex] : `Depot Contoh ${umps}.${String(serial).padStart(2,'0')}`;
      const random = rng([year, month, code].join('|'));
      const values = MAT41.flatMap(material => {
        if (material.endsWith('_MIX') && random() < .7) return [null, null, null];
        const base = random();
        const forecastRegion = base < .25 ? 0 : Math.round(base * 850000);
        const adjustment = forecastRegion ? Math.round((random() - .5) * forecastRegion * .15) : 0;
        return [forecastRegion / 100, (forecastRegion + adjustment) / 100, adjustment / 100];
      });
      return [depot, code, String(umps), ...values];
    });
  });
}

function monthlyForecastTable(config, month, year, region) {
  if (!month || !year || !region) {
    return EMPTY('Pilih periode dan region', `Isi Bulan, Tahun, dan Region untuk melihat forecast ${config.period}.`);
  }
  const metrics = config.single ? [[`Value ${config.forecast}`,'decimal']] : [[`Value ${config.baseline}`,'decimal'],[`Value ${config.forecast}`,'decimal'],['Selisih','delta']];
  const cols = [...DEPOT_COLUMNS, ...MAT41.flatMap(() => metrics)];
  const columnGroups = [['', DEPOT_COLUMNS.length], ...MAT41.map(material => [monthlyMaterialLabel(material), metrics.length])];
  const rows = monthlyForecastRows(month, year, region).map(row => config.single ? [...row.slice(0, DEPOT_COLUMNS.length), ...row.slice(DEPOT_COLUMNS.length).filter((_, i) => i % 3 === 1)] : row);
  return tableHTML(cols, [month,year,region].join('|'), 10, '', {
    rows, stickyLeft: DEPOT_COLUMNS.length, columnGroups, sumFrom: DEPOT_COLUMNS.length, search:['c0','c1','c2']
  });
}

const RECAP_M2_METRICS = ['Value Forecast M3', 'Value Forecast M2', 'Selisih'];
const RECAP_M1_METRICS = ['Value Forecast M2', 'Value Forecast M1', 'Selisih'];
const sumColumns = rows => rows[0].slice(1).map((_, index) => {
  const column = rows.map(row => row[index + 1]).filter(Number.isFinite);
  return column.length ? column.reduce((sum, value) => sum + Math.round(value * 100), 0) / 100 : null;
});
/* Rekap M+1: Region mengikuti tangkapan layar lama (satu region belum commit, nilai 0,00, kolom COMPONENT kosong); Depot berisi angka contoh. */
function recapM1Sections(month, year, fungsi) {
  const materials = MAT41.map(monthlyMaterialLabel);
  const zeros = MAT41.flatMap(() => [0, 0, 0]);
  const regionRow = ['Ex UPMS 5', ...MAT41.flatMap(material => material.endsWith('_MIX') ? [null, null, null] : [0, 0, 0])];
  // `|M+1` hanya mengubah seed, supaya angka contoh tidak sama dengan Rekap M+2.
  const functions=Array.isArray(fungsi)?fungsi:[fungsi];
  const data=functions.map(func=>monthlyForecastRows(month,`${year}|M+1${OPT.fungsi.includes(func)&&func!=='Gabungan'?'|'+func:''}`,MONTHLY_REGIONS[0]).map(([depot,,, ...values])=>[depot,...values]));
  const depotRows=data[0].map((row,index)=>[row[0],...sumColumns(data.map(items=>items[index]))]);
  const depotTotals = sumColumns(depotRows);
  const days = new Date(Number(year), OPT.bulan.indexOf(month) + 1, 0).getDate() || 30;
  return [
    { label: 'Region', materials, metrics: RECAP_M1_METRICS, rows: [regionRow], uncommitted: ['Ex UPMS 5'],
      totals: ['Total', ...zeros], dailyTotals: ['Total Daily', ...zeros] },
    { label: 'Depot', materials, metrics: RECAP_M1_METRICS, rows: depotRows, totals: ['Total', ...depotTotals],
      dailyTotals: ['Total Daily', ...depotTotals.map(value => value == null ? null : Math.round(value / days * 100) / 100)] }
  ];
}
function realizationRecapSections(month, year, level, region, fungsi) {
  const regions = level === 'Depot' ? selectedValues(region,OPT.region) : OPT.region;
  const functions=Array.isArray(fungsi)?fungsi:[fungsi];
  const rows = regions.flatMap(name => {
    const byFunction=functions.map(func=>monthlyForecastRows(month,`${year}|Realisasi|${func}`,name).map(([depot,,, ...values])=>[depot,...values]));
    const depots=byFunction[0].map((row,index)=>[row[0],...sumColumns(byFunction.map(data=>data[index]))]);
    return level === 'Region' ? [[name, ...sumColumns(depots)]] : depots;
  });
  return [{
    label: level, materials: MAT41.map(monthlyMaterialLabel),
    metrics: ['Value Forecast', 'Value Realisasi', 'Selisih'],
    dv: true, rows, totals: ['Total', ...sumColumns(rows)]
  }];
}
function recapSections(period, month, year, level, region, fungsi) {
  if (period === 'Realisasi') return realizationRecapSections(month, year, level, region, fungsi);
  if (period === 'M+3') return RECAP_M3;
  if (period === 'M+1') return recapM1Sections(month, year, fungsi);
  // Tabel lama: tiap material punya Value Forecast M3, Value Forecast M2, SELISIH (M2 − M3).
  const functions=Array.isArray(fungsi)?fungsi:[fungsi];
  const data=functions.map(func=>monthlyForecastRows(month,OPT.fungsi.includes(func)&&func!=='Gabungan'?`${year}|${func}`:year,MONTHLY_REGIONS[0]).map(([depot,,, ...values])=>[depot,...values]));
  const rows=data[0].map((row,index)=>[row[0],...sumColumns(data.map(items=>items[index]))]);
  return [{ label: 'Depot', materials: MAT41.map(monthlyMaterialLabel), metrics: RECAP_M2_METRICS, dv: true, rows, totals: ['Total', ...sumColumns(rows)] }];
}

/* ===== grafik SVG ===== */
function chartTipAttrs(title, rows, focusable=true){
  const data={title,rows};
  const label=[title,...rows.map(([name,value])=>`${name}: ${value}`)].join(', ');
  return `data-chart-tooltip="${K.esc(JSON.stringify(data))}" ${focusable?'tabindex="0" ':''}aria-label="${K.esc(label)}"`;
}
function chartHitAreas(points,left,right,top,bottom){
  return points.map((point,index)=>{
    const start=index?(points[index-1].x+point.x)/2:left;
    const end=index<points.length-1?(point.x+points[index+1].x)/2:right;
    return `<rect class="chart-hit-area" x="${start}" y="${top}" width="${end-start}" height="${bottom-top}" ${chartTipAttrs(point.title,point.rows)}></rect>`;
  }).join('');
}
function lineChart(seed,w=640,h=240){
  w=Math.max(w,480);
  const r=rng(seed),p=32,fc=[],rl=[];
  for(let i=0;i<12;i++){const b=520+Math.sin(i/2)*60;fc.push(b+r()*30);rl.push(b+(r()-.5)*70)}
  const mx=700,mn=380,X=i=>p+i*(w-p*2)/11,Y=v=>h-p-(v-mn)/(mx-mn)*(h-p*2);
  const path=a=>a.map((v,i)=>{
    if(!i)return `M${X(i)} ${Y(v)}`;
    const mid=(X(i-1)+X(i))/2;
    return `C${mid} ${Y(a[i-1])} ${mid} ${Y(v)} ${X(i)} ${Y(v)}`;
  }).join(' ');
  const mon=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  return `<div class="scroll-x min-w-0"><svg class="w-full min-w-[480px] h-auto" viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik forecast dan realisasi per bulan">
   ${[0,1,2,3].map(i=>`<line x1="${p}" x2="${w-p}" y1="${p+i*(h-p*2)/3}" y2="${p+i*(h-p*2)/3}" stroke-dasharray="4 4" stroke="rgb(var(--line))"/>`).join('')}
   ${mon.map((m,i)=>`<text x="${X(i)}" y="${h-8}" font-size="11" text-anchor="middle" fill="rgb(var(--mute))">${m}</text>`).join('')}
   <path d="${path(fc)}" fill="none" stroke="rgb(var(--accent))" stroke-width="2" stroke-linecap="round"/>
   <path d="${path(rl)}" fill="none" stroke="#10b981" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 4"/>
   ${rl.map((value,i)=>`<circle cx="${X(i)}" cy="${Y(value)}" r="2.5" fill="#10b981"/>`).join('')}
   ${chartHitAreas(mon.map((month,i)=>({x:X(i),title:`${OPT.bulan[i]} ${CURRENT_PERIOD.tahun}`,rows:[['Forecast',`${forecastNumber.format(fc[i])} KL`],['Realisasi',`${forecastNumber.format(rl[i])} KL`],['Selisih',`${forecastNumber.format(rl[i]-fc[i])} KL`]]})),p,w-p,p,h-p)}
</svg></div>
   <div class="mt-2 flex gap-4 text-[12.5px] text-mute"><span class="flex items-center gap-1.5"><i aria-hidden="true" class="w-4 h-0 border-t-2 border-accent"></i>Forecast</span><span class="flex items-center gap-1.5"><i class="w-2.5 h-2.5 border-t-2 border-dotted border-emerald-500 !h-0"></i>Realisasi</span></div>`;
}
