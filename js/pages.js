/* Render isi halaman dengan kelas Tailwind + komponen kit: filter, tombol aksi, isi halaman, beranda */
const content=document.getElementById('content');
const ALL=['region','fungsi','produk','plant','depot'];
const FV={}; // nilai filter saat ini: key -> teks ('' = belum dipilih)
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
    return [[...new Set([...years,CURRENT_PERIOD.tahun])],period.tahun];
  }
  if(k==='from'||k==='to'){
    const years=[...new Set([OPT.tahun.at(-1),CURRENT_PERIOD.tahun])];
    return [years.flatMap(year=>OPT.bulan.map(month=>`${month} ${year}`)),CURRENT_PERIOD[k]];
  }
  if(k==='qb')return [p.search,p.search[0]];
  const monthly = MONTHLY_INPUTS[p.c];
  if (monthly) {
    if (k === 'region') return [MONTHLY_REGIONS, MONTHLY_REGIONS[0]];
  }
  const fieldOptions = p.exp ? p.dlg?.fields.find(field => field[3] === k)?.[4] : null;
  const req=(p.req||[]).includes(k),all=ALL.includes(k)&&!req;
  const allLabel=p.c==='daily'&&k==='produk'?ALL_DAILY_PRODUCTS:'Semua '+F[k].toLowerCase();
  const o=(all?[allLabel]:[]).concat(fieldOptions?.choices || OPT[k]);
  if (p.c === 'daily' && k === 'produk') return [o, ALL_DAILY_PRODUCTS];
  if (fieldOptions?.initial) return [o, fieldOptions.initial];
  const initial = p.proceedLabel && k === 'fungsi' ? OPT.fungsi[0] : o[0];
  return [o,req?'':initial];
}
function filtersHTML(p) {
  const keys = [...(p.f || []), ...(p.range ? ['from', 'to'] : []), ...(p.search ? ['qb'] : [])];
  const searchField = hasTableToolbar(p) || p.recap ? kitSearchField(p.t) : '';
  const exportButton = ['M+3', 'M+1', 'OT'].includes(p.recap) ? recapExportButton('all', 'Export All Data to Excel')
    : p.exp ? `<button type="button" class="${BTN.secondary} ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" data-toast="Contoh: ${p.exp} tidak mengunduh file di prototipe">${ico(EXPORT_ICO)}${p.exp}</button>` : '';
  const separateSearchRow = p.c === 'daily';
  const search = separateSearchRow
    ? `<div class="flex basis-full min-w-0 items-center gap-2">${searchField}${exportButton}</div>`
    : searchField;
  const fields = keys.map(key => {
    const label = ({ qb: 'Cari berdasarkan', from: 'Mulai', to: 'Sampai' })[key] || F[key];
    return `<div data-f="${key}" class="min-w-0 max-w-full">${inlineFilter('f-' + key, label, p.req?.includes(key))}</div>`;
  }).join('');
  const proceed = p.proceedLabel ? `<button type="button" class="${BTN.primary} ml-auto inline-flex shrink-0 items-center gap-1.5" data-proceed>${ico(DL_ICO)}${p.proceedLabel}</button>` : '';
  const toolbarClass = hasInlineRecapFilters(p.recap) ? 'flex min-w-0 flex-[1_1_30rem] flex-wrap items-center gap-2' : PAGE_TOOLBAR;
  return `<div data-page-toolbar role="group" aria-label="Filter" class="${toolbarClass}">${search}${fields}${separateSearchRow ? '' : exportButton}${proceed}</div>`;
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
    FV[key] = initial;
    button.dataset.placeholder = 'Pilih…';
    kitDropdown(button, options.map(value => [value, value]), {
      prefix: label,
      endIcon: CURRENT_PERIOD[key] ? CALENDAR_ICON : '',
      clearLabel: label,
      resetValue: p.recap === 'OT' || p.id === 'r-chk' ? initial : CURRENT_PERIOD[key],
      selected: initial ? [initial] : [],
      onChange: values => {
        FV[key] = values[0] ?? '';
        setErr(field, '');
        syncReq();
        if (p.liveTable) renderLiveTable(p);
        else if (key === 'qb') applySearch();
        content.querySelector('#recap-tables')?.dispatchEvent(new Event('recap-filter-change'));
      }
    });
  });
  if (p.recap === 'OT') mountOtRecap(search);
  else if (p.recap) mountRecap(p, search);
  if (p.liveTable) renderLiveTable(p);
}
function renderLiveTable(p) {
  const out = document.getElementById('out');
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
  if (p.c === 'daily') {
    out.innerHTML = dailyForecastTable(FV.bulan, FV.tahun, FV.produk, FV.region, FV.fungsi);
    return;
  }
  const monthly = MONTHLY_INPUTS[p.c];
  if (monthly) {
    out.innerHTML = monthlyForecastTable(monthly, FV.bulan, FV.tahun, FV.region);
    return;
  }
  const fungsi = OPT.fungsi.includes(FV.fungsi) ? FV.fungsi : '';
  const proceed = content.querySelector('[data-proceed]');
  if (proceed) proceed.dataset.proceed = fungsi;
  const seed = [p.id, ...(p.f || []).map(key => FV[key])].join('|');
  if (p.id === 'md-p') {
    out.innerHTML = supplyTable(seed);
    return;
  }
  if (p.id === 'md-dep') {
    out.innerHTML = terminalTable(FV.region,FV.fungsi);
    return;
  }
  const fixedValues = p.id === 'r-acc' ? {Material:FV.produk,Region:FV.region}
    : fungsi ? {Fungsi:fungsi} : {};
  out.innerHTML = tableHTML(C[p.c], seed, 10, '', {fixedValues});
}
function actionsHTML(p){
  if(p.hdr||p.liveTable||p.id==='log')return ''; // tanpa bar aksi untuk tabel yang langsung memperbarui hasil
  const sec=(p.a||[]).filter(a=>a!==p.pri&&!(p.dlg&&a===p.dlg.add)).map(a=>`<button class="${BTN.secondary}" type="button" data-toast="Contoh: “${a}” tidak mengirim data di prototipe">${a}</button>`).join('');
  const pri=p.pri?p.pri:(p.c||p.type==='chart'?'Tampilkan Data':null);
  const need=(p.req||[]).length;
  const addB=p.dlg?`<button class="${BTN.secondary} inline-flex items-center gap-1.5" type="button" data-add="1">${ico('M12 5v14M5 12h14')}${p.dlg.add}</button>`:'';
  return `<div class="flex flex-wrap items-center justify-end gap-2 mt-3">${need?`<p id="help" class="mr-auto text-[12.5px] text-mute">Pilih ${(p.req||[]).map(k=>F[k].toLowerCase()).join(', ')} untuk mengaktifkan tombol.</p>`:''}${addB}${sec}${pri?`<button class="${BTN.primary}" type="button" data-run="${p.pri?'act':'show'}" ${need?'disabled aria-describedby="help"':''}>${pri}</button>`:''}</div>`;
}
const DL_ICO='M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4';
const EXPORT_ICO='M11 21H5V3h8l4 4v3M13 3v5h4M11 16h10m-3-3 3 3-3 3';
const UPLOAD_ICO='M12 15V3m-4 4 4-4 4 4M4 16v4h16v-4';
const pageTitle = p => p.recapLevel ? `Rekap Realisasi : ${p.recapLevel}` : p.t;
function head(p){
  const dl=p.dl?`<button class="${BTN.secondary} inline-flex items-center gap-2" data-toast="Contoh: ${p.dl} tidak mengunduh file di prototipe">${ico(DL_ICO)}${p.dl}</button>`:'';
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
  if (OPT.fungsi.includes(FV.fungsi) && FV.fungsi !== 'Gabungan') {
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
  recap.querySelector('[data-recap-toolbar]')?.prepend(search.closest('[data-page-toolbar]'));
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
  if(p.message)return head(p)+`<div class="${PANEL} p-4 text-dim">${K.esc(p.message)}</div>`;
  if(p.recap){
    const info = p.recap === 'OT' ? `<p class="${PANEL} mb-2 px-3 py-2 text-[13px] text-fg">Angka rencana objective throughput rapat koordinasi penetapan konsumsi rev. Januari 2026, rencana Februari 2026, tent. Maret 2026</p>` : '';
    return head(p)+info+filtersHTML(p)+`<div id="recap-tables"></div>`;
  }
  if(p.type==='doc')return head(p)+`<div class="${SEC}"><div class="${PANEL} p-4 grid gap-4 justify-items-start"><p>Panduan lengkap penggunaan Web Forecast System dalam format PDF.</p><button class="${BTN.primary}" type="button" data-toast="Contoh: PDF asli ada di /WebForecast/UserManual/UserManualWebForecast.pdf">Buka User Manual</button></div></div>`;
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
  let body='';FULL=null;
  if(p.type==='chart')body=`<div class="${PANEL} p-4">${lineChart(p.id)}</div>`;
  else if(p.type==='settings')body=`<div class="${PANEL} p-4 text-dim">Pilih periode, region, dan fungsi, lalu proses export. File siap diunduh setelah selesai.</div>`;
  else if(p.type==='upload')body=p.c?tableHTML(C[p.c],p.id,6,p.exp?`<button type="button" class="${BTN.secondary} inline-flex items-center gap-1.5" data-toast="Contoh: ${p.exp} tidak mengunduh file di prototipe">${ico(EXPORT_ICO)}${p.exp}</button>`:''):'';
  else if(REQ[p.id]&&!p.liveTable){FULL=tableHTML(C[p.c],p.id);body=EMPTY('Belum ada data ditampilkan','Isi filter bertanda * lalu klik Tampilkan Data.')}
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
  const comparison = monthly ? `${monthly.forecast} terhadap ${monthly.baseline}` : '';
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
  ${sec('Status commit per region',`<div class="${PANEL} px-3 py-2.5 grid gap-1.5">${reg.map(([r,v])=>`<div class="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2 text-[13px] [&>div]:mt-0"><span>${r}</span>${kitBar(v,100,v<70?'bg-amber-500':'bg-accent')}</div>`).join('')}</div>`)}
  <p class="text-[12px] text-mute">Angka yang ditampilkan merupakan data contoh.</p></div>`;
}
function render(){
  const p=PAGES[PAGE_ID]||PAGES.home;CUR=p;
  document.title=pageTitle(p)+' · Forecast System';
  content.innerHTML=p.id==='home'?homeHTML():pageHTML(p);
  if(p.id!=='home')mountFilters(p);
  content.querySelectorAll('[data-clear-text]').forEach(input=>kitSearchClear(input,{label:input.dataset.clearText,inset:true}));
}
