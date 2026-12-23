/* Data statis: pilihan filter, kolom tabel, peta menu, indeks halaman, dialog */
/* ===== peta menu asli (38 halaman) -> struktur sidebar ===== */
const F={bulan:'Bulan',tahun:'Tahun',fungsi:'Fungsi',region:'Region',depot:'Depot',produk:'Produk',ot:'Tipe OT',plant:'Plant'};
const OPT={
  bulan:['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],
  tahun:['2023','2024','2025','2026'],
  fungsi:['Retail','Own Use','Industri','Key Account Officer','Aviasi','BOC','Gabungan'],
  region:['Ex UPMS 1','Ex UPMS 2','Ex UPMS 3','Ex UPMS 4','Ex UPMS 5','Ex UPMS 6','Ex UPMS 7','Ex UPMS 8'],
  depot:['TBBM Contoh 01','TBBM Contoh 02','TBBM Contoh 03'],plant:['Plant Contoh 01','Plant Contoh 02','Plant Contoh 03'],
  produk:['PREMIUM','PERTALITE','BIOSOLAR','DEXLITE','KEROSENE'],ot:['ALL','M+3','M+2','M+1']
};
const CURRENT_PERIOD = (() => {
  const today = new Date();
  const bulan = OPT.bulan[today.getMonth()];
  const tahun = String(today.getFullYear());
  return {bulan,tahun,from:`${bulan} ${tahun}`,to:`${bulan} ${tahun}`};
})();
const ALL_DAILY_PRODUCTS = 'Semua Produk';
const DAILY_PRODUCTS = [
  'PREMIUM',
  'KEROSENE/MINYAK TANAH/AP 0706,BULK',
  'SOLAR/HSD/MGO/ADO',
  'INDUSTRIAL DIESEL OILS (IDO),BULK',
  'INDUSTRIAL FUEL OIL / MFO, BULK',
  'PERTAMAX,BULK',
  'BIOFAME',
  'PERTAMINA DEX, Bulk',
  'BIOFAME-NPSO',
  'PERTAMAX TURBO, BULK',
  'BIOSOLAR B30',
  'PERTAMINA DEX 50 PPM, BULK',
  'AVTUR',
  'AVGAS 100/130',
  'MFO 380',
  'PERTALITE',
  'DEXLITE',
  'BIOSOLAR B35',
  'PERTAMAX GREEN',
  'BIOSOLAR B40',
  'BIOSOLARB40-NPSO'
];
const T=(k,l,p)=>({k,l,p}); // kolom: k=jenis (t teks, n angka, p persen, s status, a aksi)
const DEPOT_COLUMNS = [['Depot','t'],['Code','t'],['UMPS','t']];
// Pasangan nama dan kode yang terlihat pada tangkapan layar WebForecast.
const WORK_DAY_PLANTS = [
  ['Depot - Fuel - Medan','1101'],
  ['Depot - Fuel - Kisaran','1103'],
  ['Depot - Fuel - Siantar','1104'],
  ['Depot - Fuel - Sibolga','1105'],
  ['Depot - Fuel - Sitoli','1106'],
  ['Depot - Fuel - Sabang','1107'],
  ['Depot - Fuel - Lhok Seumawe','1108'],
  ['Depot - Fuel - Krueng Raya','1109'],
  ['Depot - Fuel - Meulaboh','1110'],
  ['Depot - Fuel - Simeulue','1111'],
  ['Trnsit Term - Fuel - T.Gerem','1201'],
  ['Depot - Fuel - Plumpang','1202'],
  ['Depot - Fuel - T Priok','1203'],
  ['Depot - Fuel - Cikampek','1204'],
  ['Depot - Fuel - Samarinda','1402'],
  ['Depot - Fuel - Tarakan','1403'],
  ['Depot - Fuel - Banjarmasin','1404'],
  ['Depot - Fuel - Pulang Pisau','1406'],
  ['Depot - Fuel - Pangkalan Bun','1407'],
  ['Depot - Fuel - Sampit','1408'],
  ['Depot - Fuel - Sintang','1410'],
  ['Depot - Fuel - Jobber Ketapang','1411'],
  ['Depot - Fuel - Jobber Berau','1452'],
  ['Depot - Fuel - Jobber Sanggau','1453']
];
const SUPPLY_DEPOTS = OPT.depot.map((name,index)=>({name,code:String(1001+index)}));
const SHIP_TO_CUSTOMERS = Array.from({length:45},(_,index)=>({
  code:String(2000001+index),
  name:`Customer Contoh ${String(index+1).padStart(2,'0')}`
}));
const MATERIAL_CATALOG = DAILY_PRODUCTS.map((name,index)=>({
  code:String(10000001+index),
  name
}));
const TERMINAL_PLANTS = OPT.fungsi.flatMap((fungsi,group)=>OPT.region.map((region,index)=>{
  const serial = group*OPT.region.length+index+1;
  return {code:String(1200+serial),name:`Terminal BBM Contoh ${String(serial).padStart(2,'0')}`,region,fungsi};
}));
// Pilihan yang terbaca di tangkapan layar Mapping dari aplikasi lama.
const MAPPING_MATERIALS = [
  'INDUSTRIAL DIESEL OILS (IDO),BULK', 'PERTAMAX PLUS', 'BIOPREMIUM', 'BIOSOLAR',
  'BIOFAME', 'BIOSOLAR-NPSO', 'PERTAMAX RACING', 'BIOSOLAR-TRANSPORTASI-NPSO',
  'BIOSOLAR-PLN', 'BIOFAME-NPSO', 'AVTUR', 'AVGAS 100/130', 'MGO 5', 'MFO 380',
  'PERTAMAX GREEN', 'MFO 180 LOW SULPHUR', 'MFO 380 LOW SULPHUR', 'BIOSOLAR B35 LS',
  'NEAT SUSTAINABLE AVIATION FUEL', 'BIOFAME PSO', 'BIOSOLARB40 PSO',
  'BLENDED SAF PRODUCT', 'LPG MIX,BULK'
];
const MAPPING_MATERIAL_CHOICES = [
  ...MAPPING_MATERIALS, 'PERTAMAX TURBO, BULK', 'BIOSOLAR B30', 'PERTAMINA DEX 50 PPM, BULK'
];
const MAPPING_PLANTS = [
  'Depot - Fuel - Medan', 'OT Merak', 'Depot - Fuel - Ampana', 'Depot - Fuel - Pulau Laut',
  'Depot - Fuel - Pendingin', 'Depot Siantan', 'Depot Palaran', 'Refinery Cilacap',
  'Refinery Balongan', 'STS Tg Uban', 'Depot-Avitn-Juwata - TRK', 'Depot-Avitn-Tjilik Riwut - PKY',
  'Depot-Avitn-Iswahudi-WIAR-ICAO', 'Depot-Avitn-Juanda - SUB', 'Depot-Avitn-Malang',
  'Depot-Avitn-Syamsddin Noor-BDJ', 'Depot-Avitn-Iskandar', 'Depot-Avitn-Ngurah Rai - DPS',
  'Depot-Avitn-Selaparang - AMI', 'DPPU Bandara Itl Lombok', 'Depot-Avitn-Eltari - KOE',
  'DPPU Komoro Dilli', 'Depot-Avitn-Mau Hau', 'Depot-Avitn-Wai Oti', 'Depot-Avitn-Aroeboesman'
];
// Bagian tabel M+3 yang terbaca lengkap pada tangkapan layar WebForecast.
// Periode contoh untuk data lampiran tanpa tanggal.
const RECAP_PERIOD = {bulan:'Desember',tahun:'2026'};
const OT_RECAP_PERIOD = {bulan:'Januari',tahun:'2026'};
const RECAP_M3 = [
  {
    label:'Region',
    materials:[
      'PERTAMAX TURBO COMPONENT','PERTAMAX TURBO TOTAL','BIOSOLAR-B30','BIOSOLAR-B30 COMPONENT',
      'BIOSOLAR-B30 TOTAL','PDEX50PPM','PDEX50PPM COMPONENT','PDEX50PPM TOTAL',
      'AVTUR','AVTUR COMPONENT','AVTUR TOTAL','AVGAS','AVGAS COMPONENT'
    ],
    names:OPT.region,
    showLeadingRow:true
  },
  {
    label:'Depot',
    materials:[
      'BIOSOLAR-NPSO','PERTAMAX RACING','PERTAMINA DEX','PERTAMINA DEX COMPONENT','PERTAMINA DEX TOTAL',
      'BIOSOLAR-TNPSO','BIOSOLAR-PLN','BIOFAME-NPSO','BIOFAME-NPSO COMPONENT','BIOFAME-NPSO TOTAL',
      'PERTAMAX TURBO','PERTAMAX TURBO COMPONENT','PERTAMAX TURBO TOTAL'
    ],
    names:[
      '3rd party - data SND','3rd Party - S&D Region 5','Depot - Fuel - Ampana','Depot - Fuel - Ampenan',
      'Depot - Fuel - Atapupu','Depot - Fuel - Badas','Depot - Fuel - Balikpapan',
      'Depot - Fuel - Banggai','Depot - Fuel - Banjarmasin'
    ],
  }
].map(({names,materials,showLeadingRow,...layout})=>({
  ...layout,
  materials,
  // Sel data, Total, dan Total Daily yang terbaca pada lampiran semuanya 0,00.
  leadingRow:showLeadingRow?['',...materials.map(()=>0)]:null,
  rows:names.map(name=>[name,...materials.map(()=>0)]),
  totals:['Total',...materials.map(()=>0)],
  dailyTotals:['Total Daily',...materials.map(()=>0)]
}));
const COMMIT_COLUMNS = [['Material','t'],['Plant','t'],['Forecast (KL)','n'],['Commit (KL)','n']];
const MONTHLY_INPUTS = {
  forecastM1:{period:'M+1',baseline:'Forecast M2',forecast:'Forecast M1'},
  forecastM2:{period:'M+2',baseline:'Forecast M2 Region',forecast:'Forecast M2'}
};
const MONTHLY_YEARS = [...OPT.tahun, '2027'];
const MONTHLY_REGIONS = ['Kantor Pusat', ...OPT.region];
const C={ // kolom tabel per jenis data
 mat:[['No.','n'],['Plant Name','t'],['Plant Code','t'],['Fungsi','t'],['Periode','t'],['Material','materials'],['Action','a']],
 daily:[...DEPOT_COLUMNS,['Produk','t']],
 stat:[['Region','t'],['Fungsi','t'],['Status','s'],['Progress','p'],['Update Terakhir','t']],
 sales:[['Tanggal','t'],['Fungsi','t'],['Plant','t'],['Material','t'],['Volume (KL)','n']],
 rekap:[['Region','t'],['Material','t'],['Forecast (KL)','n'],['Realisasi (KL)','n'],['Accuracy','p']],
 acc:[['Material','t'],['Region','t'],['Forecast','n'],['Aktual','n'],['Accuracy','p'],['Status','s']],
 file:[['Nama File','t'],['Fungsi','t'],['Diupload Oleh','t'],['Waktu','t'],['Status','s']],
 pola:[['No.','t'],['Objective Supply','t'],['Plant Code','t'],['Produk','t'],['','a']],
 ship:[['No.','t'],['Ship To','t'],['Customer Name','t'],['Region','t'],['Create Date','datetime'],['','a']],
 prod:[['No.','t'],['Material Code','t'],['Material Name','t'],['UoM','t'],['Division','t'],['Jenis Data','t'],['Status','s'],['Create Date','datetime'],['Last Update','datetime'],['','a']],
 depot:[['No.','t'],['Plant Code','t'],['Plant Name','t'],['Region','t'],['Fungsi','t'],['Keterangan','t'],['','a']],
 work:[['No.','t'],['Plant Name','t'],['Plant Code','t'],['Sabtu Libur','s'],['Minggu Libur','s'],['','a']],
 map:[['No.','t'],['Plant','t'],['Material','t'],['Periode','dateShort']],
 log:[['Keterangan','t'],['Modul','t'],['Action','t'],['Employee','t'],['Date','logDate'],['Status','s']],
 logv:[['ID','t'],['OT','t'],['Fungsi','t'],['Plant','t'],['Material Name','t'],['Value Old','decimal'],['Value New','decimal'],['Periode','t'],['Updated By','t'],['Updated On','datetime'],['Notes','t']]
};
/* tipe halaman: table | chart | upload | settings | doc */
const APP_ROLE = (() => {
  try { return localStorage.getItem('forecastRole') === 'Region' ? 'Region' : 'Pusat'; }
  catch { return 'Pusat'; }
})();
const MENU=[
 {id:'home',t:'Beranda',i:'home',type:'home'},
 {g:'Commit',items:[
  {id:'commit-m2',t:'Commit Material M+2',f:['bulan','tahun'],a:['Simpan Commit'],c:'mat',pri:'Simpan Commit',d:'Tetapkan volume commit per material untuk dua bulan ke depan.'},
  {id:'commit-m1',t:'Commit Material M+1',f:['bulan','tahun'],a:['Simpan Commit'],c:'mat',pri:'Simpan Commit',d:'Tetapkan volume commit per material untuk bulan depan.'},
  {id:'cs-region',t:'Region',viz:'pusat',d:'Status commit region Ex UPMS 3 per fungsi, M+2 dan M+1.'},
  {id:'cs-pusat',t:'Pusat',viz:'pusat',d:'Status commit di kantor pusat per fungsi, M+2 dan M+1.'}]},
 {g:'Forecast Data',items:[
  {id:'fd-actual',t:'Actual Sales',f:['bulan','tahun','region','fungsi'],liveTable:true,proceedLabel:'Proceed Exceed File',c:'sales',d:'Lihat penjualan aktual hasil unduhan dari sistem sumber.'},
  {id:'fd-file',t:'Data File Forecast Pro',f:['bulan','tahun','fungsi'],c:'file',hdr:1,d:'Riwayat file Forecast Pro yang sudah diunggah.'}]},
 {g:'Maintain Data',items:[
  {t:'Input Revisi Forecast',i:'edit',sub:[
    {id:'in-day',t:'Input Harian',f:['bulan','tahun','produk','region','fungsi'],hdr:1,dl:'Download Template',exp:'Export to Excel',c:'daily',liveTable:true,d:'Revisi forecast per hari.'},
    {id:'in-m2',t:'Input M+2',f:['bulan','tahun','region'],hdr:1,dl:'Download Template Excel',exp:'Export to Excel',c:'forecastM2',liveTable:true,d:'Revisi forecast M+2 beserta justifikasi.'},
    {id:'in-m1',t:'Input M+1',f:['bulan','tahun','region'],exp:'Export to Excel',c:'forecastM1',liveTable:true,d:'Penetapan forecast M+1.'}]},
  {id:'md-pm',t:'Pola Suplai Master (default)',c:'pola',hdr:1,d:'Pola suplai bawaan antar plant.'},
  {id:'md-p',t:'Pola Suplai',f:['bulan','tahun'],c:'pola',hdr:1,liveTable:true,d:'Pola suplai per periode.'},
  {id:'md-ship',t:'Ship To',c:'ship',hdr:1,deleteOnly:true,d:'Data pelanggan tujuan kirim.'},
  {id:'md-mat',t:'Material',c:'prod',hdr:1,d:'Master produk dan material.'},
  {id:'md-time',t:'Downloader Time Setting',type:'time',pri:'Apply',d:'Atur tanggal pengunduhan data otomatis.'},
  {id:'md-dep',t:'Terminal BBM',f:['region','fungsi'],c:'depot',hdr:1,liveTable:true,d:'Master terminal dan fungsinya.'},
  {id:'md-map',t:'Mapping Function Material Plant',c:'map',hdr:1,d:'Hubungan material dan plant per periode.'},
  {id:'md-work',t:'Work Days Plant',c:'work',hdr:1,d:'Hari kerja tiap plant.'}]},
 {g:'Report',items:[
  {id:'r-acc',t:'Forecast Accuracy',f:['bulan','tahun','region','fungsi','produk'],c:'acc',liveTable:true,d:'Akurasi forecast per material dan region.'},
  {t:'Rekap Data',i:'table',sub:[
    {id:'r-m3',t:'View Rekap Data M+3',f:['bulan','tahun','fungsi'],recap:'M+3'},
    {id:'r-m2',t:'View Rekap Data M+2',f:['bulan','tahun','fungsi'],recap:'M+2'},
    {id:'r-m1',t:'View Rekap Data M+1',f:['bulan','tahun','fungsi'],recap:'M+1'},
    {id:'r-ot',t:'View Rekap OT',f:['bulan','tahun'],recap:'OT'}]},
  {id:'r-chk',t:'Check Material per Depot',f:['bulan','tahun','fungsi'],c:'mat',liveTable:true,d:'Cek material yang tersedia di tiap depot.'},
  {id:'r-chart',t:'See Realization Chart',message:'Tampilan di web nya gada kontennya dan error.'},
  {id:'r-cmp',t:'Accuracy Comparison',message:'Tampilan di web nya gada kontennya dan error.'},
  {id:'r-sup',t:'Pola Suplai',message:'Tampilan di web nya gada kontennya dan error.'},
  {t:'Rekap Progress Forecast Accuracy',i:'bars',sub:[
    {id:'pf-reg',t:'Region',message:'Tampilan di web nya gada kontennya dan error.'},
    {id:'pf-dep',t:'Depot',message:'Tampilan di web nya gada kontennya dan error.'}]},
  {t:'Rekap Realisasi',i:'bars',sub:[
    {id:'rr-reg',t:'Region',f:['bulan','tahun','fungsi'],recap:'Realisasi',recapLevel:'Region'},
    {id:'rr-dep',t:'Depot',f:['bulan','tahun','region','fungsi'],recap:'Realisasi',recapLevel:'Depot'}]}]},
 {g:'Bantuan & Audit',items:[
  {id:'help',t:'User Manual WFS',i:'book',type:'doc',d:'Panduan pengguna (PDF).'},
  {id:'log',t:'Log Activity',i:'list',c:'log',d:'Catatan aktivitas pengguna.'},
  {id:'logv',t:'Log Activity Forecast Value',f:['bulan','tahun'],c:'logv',liveTable:true,d:'Riwayat perubahan nilai forecast.'}]}
];
if (APP_ROLE === 'Region') {
  // Konfigurasi prototipe role Region; semua data dan aksi tetap simulasi.
  MONTHLY_REGIONS.shift();
  MONTHLY_INPUTS.forecastM2.baseline = 'Forecast M3';
  MONTHLY_INPUTS.forecastM3 = {period:'M+3', forecast:'Forecast M3', single:true};
  const regionCommit = MENU.find(g => g.g === 'Commit');
  regionCommit.items = regionCommit.items.filter(p => p.id !== 'commit-m1');
  Object.assign(regionCommit.items.find(p => p.id === 'commit-m2'), {f:['bulan','tahun','region'], hdr:1, c:'forecastM2', liveTable:true, d:'Tinjau forecast M+3 dan M+2 per depot sebelum commit.'});
  MENU.splice(MENU.findIndex(g => g.g === 'Forecast Data'), 1);
  const regionMaintain = MENU.find(g => g.g === 'Maintain Data');
  const regionInputs = regionMaintain.items.find(p => p.t === 'Input Revisi Forecast');
  const regionM2 = regionInputs.sub.find(p => p.id === 'in-m2');
  regionM2.d = 'Revisi forecast M+2 Region berdasarkan M+3.';
  regionInputs.t = 'Input Revisi Forecast Summary';
  regionInputs.sub = [{id:'in-m3',t:'Input M+3',f:['bulan','tahun','region'],hdr:1,dl:'Download Template Excel',exp:'Export to Excel',c:'forecastM3',liveTable:true,d:'Input forecast M+3 Region.'}, regionM2];
  regionMaintain.items = regionMaintain.items.filter(p => p === regionInputs || ['md-mat','md-work'].includes(p.id));
  const reportPages = MENU.find(g => g.g === 'Report').items.flatMap(p => p.sub || [p]);
  for (const report of [
    {id:'r-chart',t:'See Realization Chart',f:['bulan','tahun','region','fungsi'],report:true},
    {id:'r-cmp',t:'Accuracy Comparison',f:['bulan','tahun','region','fungsi','produk'],report:true},
    {id:'r-sup',t:'Pola Suplai',f:['bulan','tahun','region'],report:true},
    {id:'pf-reg',t:'Region',report:true,sampleOnly:true},
    {id:'pf-dep',t:'Depot',report:true,sampleOnly:true}
  ]) {
    const page = reportPages.find(p => p.id === report.id);
    delete page.message;
    Object.assign(page, report);
  }
}
const ICON={home:'M3 11l9-8 9 8M5 10v10h14V10',check:'M4 12l5 5L20 6',edit:'M4 20h4L19 9l-4-4L4 16v4z',table:'M3 5h18v14H3zM3 10h18M9 5v14',bars:'M5 20V10M12 20V4M19 20v-7',book:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',file:'M7 3h7l5 5v13H7zM14 3v5h5',dot:'M12 12h.01'};
const svg=(p,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" aria-hidden="true"><path d="M6 9l6 6 6-6" vector-effect="non-scaling-stroke"/></svg>';
/* ===== indeks halaman ===== */
const PAGES={};
(function walk(list,trail){list.forEach(n=>{
  if(n.g){walk(n.items,[n.g]);return}
  if(n.sub){walk(n.sub,[...trail,n.t]);return}
  PAGES[n.id]={...n,trail}
})})(MENU,[]);
PAGES.home.trail=[];
const REQ={'r-acc':['region','fungsi','produk']};
const DLG={
 'md-mat':{
  add:'Add New Product',title:'Tambah material',ok:'Material tersimpan',
  fields:[
   ['Kode Material','select',1,'material',{searchable:true,choices:MATERIAL_CATALOG.map(({code,name})=>[code,`${code} — ${name}`])}],
   ['Alias','text',0],
   ['Fungsi','select',1,'fungsi']
  ]
 },
 'md-work':{
  add:'Add New Plant',title:'Tambah plant hari kerja',checkboxGroup:'Hari Libur',ok:'Plant tersimpan',
  fields:[
   ['Plant','select',1,'plant',{searchable:true,choices:WORK_DAY_PLANTS.map(([name,code])=>[name,`${code} — ${name}`]),tableColumn:'Plant Name'}],
   ['Sabtu','check',0,null,{tableColumn:'Sabtu Libur'}],
   ['Minggu','check',0,null,{tableColumn:'Minggu Libur'}]
  ]
 },
 'md-dep':{
  add:'Add Data',title:'Tambah terminal BBM',ok:'Terminal tersimpan',
  fields:[
   ['Plant Code','select',1,'plantCode',{searchable:true,choices:TERMINAL_PLANTS.map(({code,name})=>[code,`${code} — ${name}`,code])}],
   ['Plant Name','select',1,'plantName',{searchable:true,choices:TERMINAL_PLANTS.map(({code,name})=>[name,`${name} — ${code}`,name])}],
   ['Keterangan','text',0],['Region','select',1,'region'],['Fungsi','select',1,'fungsi'],['Aviasi','check']
  ]
 },
 'md-ship':{
  add:'Add Ship To',title:'Add Ship To',ok:'Ship To tersimpan',okBtn:'Save',cancelBtn:'Cancel',
  fields:[
   ['Ship To','select',1,'shipTo',{searchable:true,choices:SHIP_TO_CUSTOMERS.map(({code,name})=>[code,`${code} — ${name}`])}],
   ['Region','select',1,'region']
  ]
 },
 'md-pm':{
  add:'Add Pola Supplai',title:'Tambah pola suplai',okBtn:'Add',ok:'Pola tersimpan',
  fields:[
   ['Depot Source','select',1,'depot'],
   ['Depot Child','select',1,'depot',{choices:SUPPLY_DEPOTS.map(({code,name})=>[code,name])}],
   ['Produk','select',1,'produk']
  ]
 },
 'fd-file':{add:'Upload Output Forecast Pro',title:'Upload Output Forecast Pro',fields:[['Region','select',1,'region'],['Depot','select',1,'depot'],['Bulan','select',1,'bulan'],['Tahun','select',1,'tahun'],['Fungsi','select',1,'fungsi'],['File Excel','file',1]],ok:'File Forecast Pro diunggah',okBtn:'Upload'},
 'in-day':{
  add:'Upload Data Forecast',title:'Upload Data Forecast',columns:2,compactFile:true,
  fields:[
   ['Bulan','select',1,'bulan',{initial:CURRENT_PERIOD.bulan}],
   ['Tahun','select',1,'tahun',{initial:CURRENT_PERIOD.tahun}],
   ['Produk','select',1,'produk',{initial:'BIOFAME',choices:DAILY_PRODUCTS,wide:true}],
   ['Region','select',1,'region',{initial:'Ex UPMS 3'}],
   ['Fungsi','select',1,'fungsi',{initial:'Retail',locked:true}],
   ['File Excel','file',1,null,{wide:true}]
  ],
  ok:'File dipilih. Pengiriman belum tersedia.',okBtn:'Upload'
 },
 'in-m2':{
  add:'Upload Data Forecast',title:'Upload Data Forecast',columns:2,compactFile:true,usePageFilters:true,
  fields:[
   ['Bulan','select',1,'bulan',{initial:CURRENT_PERIOD.bulan}],
   ['Tahun','select',1,'tahun',{initial:CURRENT_PERIOD.tahun,choices:MONTHLY_YEARS}],
   ['Region','select',1,'region',{initial:MONTHLY_REGIONS[0],choices:MONTHLY_REGIONS,wide:true}],
   ['File Excel','file',1,null,{wide:true}],
   ['Justifikasi','textarea',0,'justifikasi',{wide:true}]
  ],
  ok:'File dipilih. Pengiriman belum tersedia.',okBtn:'Upload'
 },
 'md-map':{add:'Add Mapping',title:'Mapping Plant Function Material'}
};
if (APP_ROLE === 'Region') {
  DLG['in-m3'] = {...DLG['in-m2'], title: 'Upload Data Forecast M+3'};
  DLG['commit-m2'] = {add:'Justifikasi', title:'Commit Material M+2', fields:[['Justifikasi','textarea',1,'justifikasi',{wide:true}]], ok:'Justifikasi tersimpan. Pengiriman commit belum tersedia.', okBtn:'Commit'};
}
Object.keys(REQ).forEach(k=>PAGES[k]&&(PAGES[k].req=REQ[k]));
Object.keys(DLG).forEach(k=>PAGES[k]&&(PAGES[k].dlg=DLG[k]));
if (APP_ROLE === 'Pusat') {
  PAGES['md-p'].dlg={...DLG['md-pm'],add:'Add Pola Suplai'};
  ['md-dep','md-pm','md-p'].forEach(k=>PAGES[k].del=1);
}
const COUNT=Object.keys(PAGES).length;
/* Kelompok material di tabel Commit Material M+1 (ComPOT.aspx): 41 kelompok, tiap kelompok punya Value Forecast M2, Value Forecast M1, SELISIH.
   Arti akhiran _MIX dan _TOTAL belum dikonfirmasi (dugaan: campuran / total dari material induk). */
const MAT41=['PREMIUM','PREMIUM_MIX','PREMIUM_TOTAL','KEROSINE','KEROSINE_MIX','KEROSINE_TOTAL','SOLAR','SOLAR_MIX','SOLAR_TOTAL','M.DIESEL','M.BAKAR',
 'PERTAMAX','PERTAMAX_MIX','PERTAMAX_TOTAL','BIO FAME','BIO FAME_MIX','BIO FAME_TOTAL','PERTAMINA DEX','PERTAMINA DEX_MIX','PERTAMINA DEX_TOTAL',
 'BIOFAME-NPSO','BIOFAME-NPSO_MIX','BIOFAME-NPSO_TOTAL','PERTAMAX TURBO','PERTAMAX TURBO_MIX','PERTAMAX TURBO_TOTAL','BIOSOLAR-B30',
 'PDEX50PPM','PDEX50PPM_MIX','PDEX50PPM_TOTAL','AVTUR','AVTUR_MIX','AVTUR_TOTAL','AVGAS','MFO 380','PERTALITE','DEXLITE','BIOSOLAR-B35',
 'PERTAMAX GREEN','BIOSOLAR-B40','BIOSOLAR B40-NPSO'];
if (APP_ROLE === 'Pusat') {
  PAGES['commit-m1'].viz='depot';PAGES['commit-m2'].viz='depot';
}
