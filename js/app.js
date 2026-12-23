/* Interaksi: toast, validasi filter, upload, dialog formulir, navigasi mobile, tema */
let CUR=null,UP=null;
let timeChanges;
const toast=m=>kitToast(m,'info');
const SK=`<div class="${PANEL} p-4 grid gap-2.5" role="status" aria-label="Memuat">${[30,100,90,70,80].map(w=>`<div class="sk h-3" style="width:${w}%"></div>`).join('')}</div>`;
function setErr(w,m){const b=w.querySelector('button.ddb,input,select,textarea');b&&b.classList.toggle('!border-red-500',!!m);const s=w.querySelector('[data-msg]');if(s){s.textContent=m||'';s.classList.toggle('hidden',!m)}}
function reqMissing(){return (CUR.req||[]).filter(k=>!FV[k])}
function mountChartTooltips(){
  const tooltip=document.createElement('div');
  tooltip.className='chart-tooltip';
  tooltip.id='chartTooltip';
  tooltip.setAttribute('role','tooltip');
  tooltip.setAttribute('aria-hidden','true');
  document.body.append(tooltip);
  let active=null;
  const hide=()=>{
    active?.removeAttribute('aria-describedby');
    tooltip.classList.remove('is-visible');
    tooltip.setAttribute('aria-hidden','true');
    active=null;
  };
  const show=(target,pointerY)=>{
    if(active===target)return;
    const {title,rows}=JSON.parse(target.dataset.chartTooltip);
    if(active)active.removeAttribute('aria-describedby');
    active=target;
    tooltip.innerHTML=`<div class="chart-tooltip-title">${K.esc(title)}</div>${rows.map(([label,value])=>`<div class="chart-tooltip-row"><span>${K.esc(label)}</span><strong>${K.esc(value)}</strong></div>`).join('')}`;
    const rect=target.getBoundingClientRect();
    const anchorY=pointerY??(rect.top+rect.height/2);
    const width=tooltip.offsetWidth,height=tooltip.offsetHeight;
    const above=anchorY-height-12>=8;
    const left=Math.max(8,Math.min(rect.left+rect.width/2-width/2,innerWidth-width-8));
    const top=Math.max(8,Math.min(above?anchorY-height-12:anchorY+12,innerHeight-height-8));
    Object.assign(tooltip.style,{left:`${left}px`,top:`${top}px`,transformOrigin:above?'bottom center':'top center'});
    target.setAttribute('aria-describedby',tooltip.id);
    tooltip.setAttribute('aria-hidden','false');
    tooltip.classList.add('is-visible');
  };
  const trigger=target=>target?.closest?.('[data-chart-tooltip]');
  content.addEventListener('pointerover',event=>{
    const target=trigger(event.target);
    if(target)show(target,event.clientY);
  });
  content.addEventListener('pointerout',event=>{
    if(trigger(event.target)===active&&!trigger(event.relatedTarget))hide();
  });
  content.addEventListener('focusin',event=>{const target=trigger(event.target);if(target)show(target)});
  content.addEventListener('focusout',event=>{if(trigger(event.target)===active&&!trigger(event.relatedTarget))hide()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hide()});
  window.addEventListener('scroll',hide,true);
  window.addEventListener('resize',hide);
  new MutationObserver(()=>{if(active&&!active.isConnected)hide()}).observe(content,{childList:true,subtree:true});
}
function watchFormChanges(container, button, readValues) {
  let baseline = readValues();
  const sync = () => {
    button.disabled = !readValues().some((value,index)=>!Object.is(value,baseline[index]));
  };
  container.addEventListener('input', sync);
  container.addEventListener('change', sync);
  sync();
  return {
    sync,
    commit() {
      baseline = readValues();
      sync();
    }
  };
}
const forecastJustificationKey = (page,bulan,tahun,region) =>
  bulan && tahun && region ? `webforecast:${APP_ROLE === 'Region' ? 'region:' : ''}${page}:justifikasi:${tahun}:${bulan}:${region}` : '';
function saveForecastJustification(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function exportRecap(period, scope) {
  if (recapUnavailableReason(period)) return;
  const data = period === 'OT' ? OT_RECAP_SECTIONS
    : recapSections(period, FV.bulan, FV.tahun, CUR.recapLevel, FV.region, FV.fungsi);
  const sectionName = period === 'OT' ? otRecapSectionName : section => section.label;
  const sections = scope === 'all' ? data : data.filter(section => sectionName(section) === scope);
  if (!sections.length) return;
  const xmlRow = values=>`<Row>${values.map((value,column)=>{
    if (value == null && period === 'OT') return '<Cell/>';
    const type=typeof value==='number'?'Number':'String';
    return `<Cell${type==='Number' && column>0?' ss:StyleID="Volume"':''}><Data ss:Type="${type}">${K.esc(value)}</Data></Cell>`;
  }).join('')}</Row>`;
  const sheets=sections.map(section=>{
    const {label,materials,metrics,leadingRow,rows,totals,dailyTotals,columns} = section;
    const worksheetRows = period === 'OT' ? [
      ['No.', 'Produk', ...(columns ?? OT_RECAP_COLUMNS)],
      ...(rows ?? OT_RECAP_ROWS).map((row, index) => [index + 1, ...row]),
      ...totals.map(row => ['', ...row])
    ] : [
      ['No.',label,...materials.flatMap(material=>metrics?metrics.map(metric=>`${material} ${metric}`):[`${material} ${period}`])],
      ...(leadingRow ? [['',...leadingRow]] : []),
      ...rows.map((row,index)=>[index+1,...row]),['',...totals],
      ...(dailyTotals ? [['',...dailyTotals]] : [])
    ];
    return `<Worksheet ss:Name="${K.esc(sectionName(section))}"><Table>${worksheetRows.map(xmlRow).join('')}</Table></Worksheet>`;
  }).join('');
  const xml=`<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>
    <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
      <Styles><Style ss:ID="Volume"><NumberFormat ss:Format="0.00"/></Style></Styles>${sheets}
    </Workbook>`;
  const url=URL.createObjectURL(new Blob([xml],{type:'application/xml;charset=utf-8'}));
  const download=document.createElement('a');
  download.href=url;
  const suffix = scope === 'all' ? '' : `-${scope}`;
  download.download=`Rekap-Data-${period}${suffix}.xml`;
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
content.addEventListener('click',e=>{
  const reportAction=e.target.closest('[data-report-action]');
  if(reportAction && !reportAction.disabled && reportResult){
    const {columns,rows}=reportResult;
    const comparison=CUR.id==='r-cmp';
    const numbered=comparison||CUR.id==='r-sup';
    const values=comparison?[...rows,accuracyComparisonTotal(rows)]:rows;
    const headers=columns.map(([label])=>label);
    const displayRows=values.map((row,i)=>{
      const cells=row.map((value,index)=>value==null?'–':columns[index][1]==='percent'?`${forecastNumber.format(value)}%`:numbered&&typeof value==='number'?forecastNumber.format(value):value);
      return numbered?[i<rows.length?i+1:'',...cells]:cells;
    });
    if(numbered)headers.unshift('No.');
    if(reportAction.dataset.reportAction==='excel'){
      const csv=[headers,...displayRows].map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(';')).join('\r\n');
      const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
      const link=document.createElement('a');link.href=url;
      link.download=CUR.progress?`${CUR.id}-${PROGRESS_VIEW.from}-${PROGRESS_VIEW.to}.csv`:`${comparison?'Accuracy-Comparison':'Pola-Suplai'}-${FV.bulan}-${FV.tahun}.csv`;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }else{
      const printWindow=window.open('','_blank');
      if(!printWindow){toast('Izinkan jendela baru untuk Print.');return}
      const tr=row=>`<tr>${row.map(value=>`<td>${K.esc(String(value))}</td>`).join('')}</tr>`;
      const selected=CUR.progress?PROGRESS_VIEW:FV;
      const keys=CUR.progress?['from','to','fungsi','produk',...(CUR.id==='pf-dep'?['region']:[])]:[...(CUR.f||[]),...(CUR.range?['from','to']:[])];
      const context=`Filter: ${keys.map(key=>`${{from:'Mulai',to:'Sampai'}[key]||F[key]}: ${selected[key]}`).join(' · ')}`;
      printWindow.document.write(`<!doctype html><html lang="id"><meta charset="utf-8"><title>${K.esc(pageTitle(CUR))} · WebForecast</title><style>body{font:13px Arial;margin:24px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:6px;text-align:left}th{background:#eee}@page{size:landscape}</style><h1>${K.esc(pageTitle(CUR))}</h1><p>${K.esc(context)}</p><table><thead>${tr(headers)}</thead><tbody>${displayRows.map(tr).join('')}</tbody></table></html>`);
      printWindow.document.close();printWindow.focus();printWindow.print();
    }
    return;
  }
  const recapExport = e.target.closest('[data-recap-export]');
  if (recapExport && !recapExport.disabled) {
    exportRecap(CUR.recap, recapExport.dataset.recapExport);
    return;
  }
  const t=e.target.closest('[data-toast]');if(t){toast(t.dataset.toast);return}
  const pr=e.target.closest('[data-proceed]');if(pr){const f=pr.dataset.proceed;const nm=f?' '+f:'';kitConfirm({title:'Proceed Exceed File'+nm+'?',desc:'Apakah Anda ingin melanjutkan proses?',ok:'Proceed'}).then(ok=>{if(ok)kitToast('Proses download belum tersedia.')});return}
  const p=CUR;
  if(e.target.closest('[data-supply-default]')){
    if(!FV.bulan || !FV.tahun){toast('Pilih Bulan dan Tahun terlebih dahulu.');return}
    renderLiveTable(p);
    dlg.innerHTML=`<form method="dialog" class="p-5">
      <h2 id="dlgH" class="text-[15px] font-medium">Perubahan sukses, menggunakan pola suplai default</h2>
      <div class="mt-4 flex justify-end"><button type="submit" class="${BTN.primary}" autofocus>OK</button></div>
    </form>`;
    dlg.showModal();
    return;
  }
  if(e.target.closest('[data-add]')){openForm(p,null);return}
  const b=e.target.closest('[data-run]');
  if(!b||b.disabled||!p)return;
  if(p.type==='time'){
    const fields=[document.getElementById('d1'),document.getElementById('d2')];
    const invalid=fields.find(field=>!field.value || !field.checkValidity());
    if(invalid){toast('Isi tanggal dengan angka 1 sampai 31.');invalid.focus();return}
    timeChanges.commit();
    kitToast('Perubahan tersimpan');
    return;
  }
  const out=document.getElementById('out');
  if(!out.dataset.orig)out.dataset.orig=out.innerHTML;
  const miss=reqMissing();
  if(miss.length){miss.forEach(k=>setErr(content.querySelector(`[data-f="${k}"]`),'Wajib dipilih'));document.getElementById('f-'+miss[0]).focus();return}
  if(b.dataset.run==='act'){
    const file=p.type==='upload'?UP.get()[0]:null;
    if(p.type==='upload'){const f=file,m=document.getElementById('uplMsg');
      m.textContent=f?'':'File belum dipilih. Pilih file Excel (.xlsx) dulu.';m.classList.toggle('hidden',!!f);if(!f)return}
    b.disabled=true;out.innerHTML=SK;
    setTimeout(()=>{b.disabled=false;
      out.innerHTML=out.dataset.orig;
      kitToast(file?'File “'+file.name+'” diunggah':p.type==='settings'?'File siap diunduh':'Perubahan tersimpan')},700);return}
});
document.querySelector('header').addEventListener('click',e=>{const t=e.target.closest('[data-toast]');if(t)toast(t.dataset.toast)});

/* ===== dialog formulir (gaya kit/popup-form.html) ===== */
const dlg=document.createElement('dialog');
dlg.className='w-[calc(100vw-24px)] max-w-[440px] max-h-[calc(100vh-48px)] p-0 rounded-2xl border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
dlg.setAttribute('aria-labelledby','dlgH');document.body.append(dlg);kitDialog(dlg);
function openDepotMaterialDetail([name, code, fungsi, period, available]) {
  const unavailable = DEPOT_MATERIAL_EXAMPLE.materials.filter(material => !available.includes(material));
  const materialList = (title, materials, color) => `<section class="rounded-xl border border-line p-3">
    <h3 class="flex items-center justify-between gap-2 font-medium">${title}${kitBadge(materials.length, {color})}</h3>
    ${materials.length ? `<ul class="mt-2 space-y-1 text-dim">${materials.map(material =>
      `<li>${K.esc(material)}</li>`).join('')}</ul>` : '<p class="mt-2 text-mute">Tidak ada.</p>'}
  </section>`;
  dlg.innerHTML = `<div class="space-y-4 p-5 text-[13px]">
    <h2 id="dlgH" class="text-[15px] font-medium">Detail material depot</h2>
    <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
      ${[['Plant Name', name], ['Plant Code', code], ['Fungsi', fungsi], ['Periode', period]].map(([label, value]) =>
        `<dt class="text-mute">${label}</dt><dd>${K.esc(value)}</dd>`).join('')}
    </dl>
    ${materialList('Material tersedia', available, 'success')}
    ${materialList('Material tidak tersedia', unavailable, 'neutral')}
    <div class="flex justify-end"><button type="button" data-close class="${BTN.secondary}">Tutup</button></div>
  </div>`;
  dlg.showModal();
}
function openMappingForm(title) {
  const modes = [
    {id:'plant', tab:'By Plant', label:'Plant', choices:MAPPING_PLANTS, checkLabel:'Material', checks:MAPPING_MATERIALS},
    {id:'material', tab:'By Material', label:'Material', choices:MAPPING_MATERIAL_CHOICES, checkLabel:'Plant', checks:MAPPING_PLANTS}
  ];
  const modeCards = modes.map(({id,tab},index)=>`<label class="min-w-0">
    <input type="radio" name="mapping-mode" value="${id}" class="peer sr-only"${index===0?' checked':''}>
    <span class="block cursor-pointer rounded-lg border border-line bg-field px-3 py-2 text-center font-medium peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent">${tab}</span>
  </label>`).join('');
  const anchors = modes.map(({id,label},index)=>`<div data-mapping-anchor="${id}" class="min-w-0"${index===0?'':' hidden'}>
    <label for="mapping-${id}" class="mb-1.5 block text-[12.5px]">${label} <span aria-hidden="true" class="text-red-500">*</span></label>
    <button type="button" id="mapping-${id}" class="!w-full" data-placeholder="Pilih ${label.toLowerCase()}…"></button>
  </div>`).join('');
  const panels = modes.map(({id,checkLabel,checks},index)=>`
    <fieldset data-mapping-panel="${id}" class="min-w-0"${index===0?'':' hidden'}>
      <legend class="mb-2 text-[12.5px] font-medium">${checkLabel} <span aria-hidden="true" class="text-red-500">*</span></legend>
      <div class="mapping-options rounded-xl border border-line bg-field">
        <div class="mapping-options-grid">
          ${checks.map(value=>`<label class="flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md px-2 hover:bg-hover">
            <input type="checkbox" class="cb shrink-0" value="${K.esc(value)}"><span>${K.esc(value)}</span>
          </label>`).join('')}
        </div>
      </div>
    </fieldset>`).join('');
  dlg.innerHTML=`<form data-mapping-form method="dialog" class="flex max-h-[calc(100vh-48px)] flex-col">
    <div class="flex items-center gap-3 border-b border-line px-5 py-3">
      <h2 id="dlgH" class="min-w-0 flex-1 text-[15px] font-medium">${K.esc(title)}</h2>
      <button type="button" data-close aria-label="Tutup" class="-mr-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-mute hover:bg-hover hover:text-fg">${ico('M18 6 6 18M6 6l12 12')}</button>
    </div>
    <div class="grid gap-4 overflow-y-auto overscroll-contain px-5 py-4">
      <fieldset class="min-w-0"><legend class="sr-only">Metode mapping</legend><div class="grid grid-cols-2 gap-2">${modeCards}</div></fieldset>
      <div class="grid grid-cols-2 gap-3">
        ${anchors}
        <div class="min-w-0">
          <label for="mapping-period-input" class="mb-1.5 block text-[12.5px]">Periode <span aria-hidden="true" class="text-red-500">*</span></label>
          <div id="mapping-period"></div>
        </div>
      </div>
      ${panels}
    </div>
    <div class="flex justify-end gap-2 border-t border-line px-5 py-3.5">
      <button type="button" data-close class="${BTN.secondary}">Batal</button>
      <button type="submit" class="${BTN.primary}" disabled>Simpan</button>
    </div>
  </form>`;
  const form=dlg.querySelector('[data-mapping-form]');
  const submit=form.querySelector('[type="submit"]');
  const dropdowns=new Map();
  const activeMode=()=>form.querySelector('[name="mapping-mode"]:checked').value;
  const activePanel=()=>form.querySelector(`[data-mapping-panel="${activeMode()}"]`);
  const mappedRows=()=>{
    const mode=activeMode();
    const anchor=dropdowns.get(mode)?.get()[0];
    const date=period.get();
    if(!anchor || !date)return [];
    return [...activePanel().querySelectorAll('input:checked')].map(({value})=>
      mode==='plant'?[anchor,value,date]:[value,anchor,date]);
  };
  const sync=()=>{
    const mode=activeMode();
    form.querySelectorAll('[data-mapping-panel]').forEach(panel=>{panel.hidden=panel.dataset.mappingPanel!==mode});
    form.querySelectorAll('[data-mapping-anchor]').forEach(field=>{field.hidden=field.dataset.mappingAnchor!==mode});
    submit.disabled=mappedRows().length===0;
  };
  const period=kitDateField(form.querySelector('#mapping-period'),{label:'Periode',form:true,onChange:sync});
  period.input.id='mapping-period-input';
  modes.forEach(({id,label,choices})=>{
    const button=form.querySelector(`#mapping-${id}`);
    dropdowns.set(id,kitDropdown(button,choices.map(value=>[value,value]),{
      searchable:true,clearLabel:label,onChange:sync
    }));
  });
  form.addEventListener('input',sync);
  form.addEventListener('change',sync);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const rows=mappedRows();
    if(!rows.length)return;
    if(!addMappings(rows)){toast('Mapping sudah ada untuk periode ini.');return}
    document.getElementById('out').innerHTML=mappingTable();
    dlg.close();
    kitToast('Mapping tersimpan.');
  });
  sync();
  dlg.showModal();
}
function field(f,i,vals){const [l,t,r,x,options={}]=f,id='d'+i,v=vals?vals[i]??'':options.initial??'';
  const layout=options.wide?'class="sm:col-span-2"':'';
  if(t==='file')return `<div ${layout} data-r="${r?1:0}" data-file="1">${lbl(id,l,r)}<div id="${id}"></div><p data-msg class="hidden mt-1 text-[12px] text-red-500"></p></div>`;
  if(t==='check')return `<label class="flex items-center gap-2 text-[13px]"><input type="checkbox" class="cb" id="${id}"${v===true||v==='Ya'?' checked':''}> ${l}</label>`;
  if(t==='select')return `<div ${layout} data-r="${r?1:0}" data-sel="${x}" data-field-index="${i}">
    ${lbl(id,l,r)}<button type="button" id="${id}" data-v="${K.esc(v)}" class="!w-full"${options.locked?' disabled':''}></button>
    <p data-msg class="hidden mt-1 text-[12px] text-red-500"></p></div>`;
  if(t==='textarea')return `<div ${layout} data-r="${r?1:0}">${lbl(id,l,r)}<div class="relative"><textarea id="${id}" name="${K.esc(x)}" data-clear-text="${K.esc(l)}" rows="3" placeholder="Tulis alasan revisi forecast" class="block w-full resize-y rounded-lg border border-line bg-field px-3 py-2">${K.esc(v)}</textarea></div><p data-msg class="hidden mt-1 text-[12px] text-red-500"></p></div>`;
  return `<div data-r="${r?1:0}">${lbl(id,l,r)}<div class="relative"><input id="${id}" data-clear-text="${K.esc(l)}" value="${K.esc(v)}" autocomplete="off" class="${IN_CLS}"></div><p data-msg class="hidden mt-1 text-[12px] text-red-500"></p></div>`;
}
function openForm(p,vals){
  const d=p.dlg;if(!d){toast('Formulir belum tersedia.');return}
  if(p.id==='md-map'){openMappingForm(d.title);return}
  const title=vals?'Ubah '+d.title.replace(/^Tambah /,''):d.title;
  const fields=d.fields;
  const submitLabel=vals ? 'Simpan' : d.okBtn || 'Simpan';
  const fieldValues=vals || (d.usePageFilters ? fields.map(([, , , key])=>FV[key]) : null);
  const controls=fields.map((f,i)=>field(f,i,fieldValues));
  const formFields=d.checkboxGroup ? `${controls.filter((_,i)=>fields[i][1]!=='check').join('')}
    <fieldset class="grid gap-2.5"><legend class="mb-2 text-[12.5px] font-medium">${K.esc(d.checkboxGroup)}</legend>
    ${controls.filter((_,i)=>fields[i][1]==='check').join('')}</fieldset>` : controls.join('');
  dlg.innerHTML=`<form method="dialog" novalidate class="flex flex-col max-h-[calc(100vh-48px)]">
    <div class="flex items-center gap-3 px-5 py-3 border-b border-line">
      <h3 id="dlgH" class="min-w-0 flex-1 text-[15px] font-medium capitalize">${K.esc(title)}</h3>
      <button type="button" data-close aria-label="Tutup" class="grid place-items-center w-7 h-7 shrink-0 rounded-lg text-mute hover:bg-hover hover:text-fg -mr-1.5">${ico('M18 6 6 18M6 6l12 12')}</button>
    </div>
    <div class="px-5 py-4 overflow-y-auto grid gap-3.5 ${d.columns===2?'sm:grid-cols-2':''}">${formFields}</div>
    <div class="flex justify-end gap-2 px-5 py-3.5 border-t border-line"><button type="button" data-close class="${BTN.secondary}">${d.cancelBtn||'Batal'}</button><button type="submit" class="${BTN.primary} inline-flex items-center gap-1.5" disabled>${submitLabel==='Upload'?ico(UPLOAD_ICO):''}${submitLabel}</button></div></form>`;
  const form=dlg.querySelector('form'),SEL={};
  const submit=form.querySelector('[type="submit"]');
  const plantFields=new Map();
  let changes;
  let getFile=()=>null;
  const fw=form.querySelector('[data-file]');
  if(fw){
    const fileField=fw.querySelector('div[id]');
    const fileOptions={accept:'.xlsx,.xls',maxMB:10};
    if(d.compactFile){
      const picker=kitFileField(fileField,{...fileOptions,label:'File Excel',onChange:file=>{if(file)setErr(fw,'');changes?.sync()}});
      getFile=picker.get;
    }else{
      const picker=kitUpload(fileField,{...fileOptions,onChange:files=>{if(files.length)setErr(fw,'');changes?.sync()}});
      getFile=()=>picker.get()[0];
    }
  }
  form.querySelectorAll('[data-sel]').forEach(w=>{
    const b=w.querySelector('button');
    const options=fields[Number(w.dataset.fieldIndex)][4];
    const choices=(options?.choices||OPT[w.dataset.sel]||OPT.depot)
      .map(choice=>Array.isArray(choice)?choice:[choice,choice]);
    const resetValue=CURRENT_PERIOD[w.dataset.sel];
    if(resetValue && !choices.some(([value])=>value===resetValue))choices.push([resetValue,resetValue]);
    const value=choices.some(([key])=>key===b.dataset.v)?b.dataset.v:'';
    SEL[b.id]=value;
    b.dataset.placeholder='Pilih…';
    const key=w.dataset.sel;
    const isPlantPair=key==='plantCode'||key==='plantName';
    const dropdown=kitDropdown(b,choices,{
      searchable:options?.searchable,
      resetValue,
      clearLabel:b.disabled?'':w.querySelector('label').textContent.trim(),
      selected:value?[value]:[],
      onChange:selection=>{
        const value=selection[0]??'';
        SEL[b.id]=value;
        setErr(w,'');
        if(isPlantPair){
          const property=key==='plantCode'?'code':'name';
          const plant=TERMINAL_PLANTS.find(item=>item[property]===value);
          const paired=plantFields.get(key==='plantCode'?'plantName':'plantCode');
          const pairedValue=(key==='plantCode'?plant?.name:plant?.code)??'';
          paired.dropdown.set(pairedValue?[pairedValue]:[]);
          SEL[paired.button.id]=pairedValue;
          setErr(paired.field,'');
        }
        changes?.sync();
      }
    });
    if(isPlantPair)plantFields.set(key,{dropdown,button:b,field:w});
  });
  form.querySelectorAll('[data-clear-text]').forEach(input=>kitSearchClear(input,{label:input.dataset.clearText,inset:true}));
  changes=watchFormChanges(form,submit,()=>fields.map(([,type],index)=>{
    const id='d'+index;
    if(type==='file')return getFile() ?? null;
    if(type==='select')return SEL[id] ?? '';
    const control=form.querySelector('#'+id);
    return type==='check'?control.checked:control.value.trim();
  }));
  const val=w=>{if(w.dataset.file)return getFile()?'file':'';const i=w.querySelector('input,textarea');return i?i.value.trim():SEL[w.querySelector('button').id]||''};
  form.onsubmit=e=>{e.preventDefault();if(submit.disabled)return;let first=null;
    form.querySelectorAll('[data-r="1"]').forEach(field=>{
      const error=val(field)?'':'Wajib diisi';
      setErr(field,error);
      if(error&&!first)first=field.querySelector('[data-pick-file]')||field.querySelector('input,button,textarea');
    });
    if(first){first.focus();return}
    const note=form.elements.namedItem('justifikasi')?.value.trim();
    if(note){
      const selected=key=> {
        const button=form.querySelector(`[data-sel="${key}"] button`);
        return button ? SEL[button.id] : FV[key];
      };
      saveForecastJustification(forecastJustificationKey(p.id,selected('bulan'),selected('tahun'),selected('region')),note);
    }
    dlg.close();kitToast(d.ok)};
  dlg.showModal();form.querySelector('[data-r] input,[data-r] button,[data-r] textarea')?.focus()}

/* ===== navigasi mobile + tema ===== */
const mb=document.getElementById('menuBtn'),setNav=o=>{document.body.dataset.nav=o?'open':'';mb.setAttribute('aria-expanded',o);
  document.getElementById('workspace').inert=o;
  if(!o&&!desktop.matches&&document.activeElement.closest('#side'))mb.focus()};
mb.onclick=()=>{
  setNav(true);
  document.getElementById('closeNav').focus();
};
document.getElementById('closeNav').onclick=document.getElementById('scrim').onclick=()=>setNav(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.dataset.nav==='open')setNav(false)});
/* Menu profil */
const profileMenu=document.getElementById('profileMenu'),profileBtn=document.getElementById('profileBtn'),profilePopup=document.getElementById('profilePopup');
function setProfileOpen(open){profilePopup.hidden=!open;profileBtn.setAttribute('aria-expanded',String(open))}
profileBtn.onclick=()=>setProfileOpen(profilePopup.hidden);
document.addEventListener('click',e=>{if(!profileMenu.contains(e.target))setProfileOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!profilePopup.hidden){setProfileOpen(false);profileBtn.focus()}});
document.getElementById('profileLogout').onclick=()=>{
  setProfileOpen(false);
  forecastSession.end();
  location.replace(forecastSession.loginHref());
};
/* Kompatibilitas tautan lama: index.html#/r-acc pindah ke file halaman barunya */
if (REQUESTED_PAGE_ID !== PAGE_ID) location.replace(hrefFor('home'));
else if(location.hash.startsWith('#/')&&PAGE_ID==='home'){const id=location.hash.slice(2);if(PAGES[id])location.replace(hrefFor(id))}
render();
mountChartTooltips();
if(CUR.type==='time'){
  const fields=[document.getElementById('d1'),document.getElementById('d2')];
  timeChanges=watchFormChanges(content,content.querySelector('[data-run="act"]'),
    ()=>fields.map(field=>field.value===''?null:field.valueAsNumber));
}
collapseNav(root.classList.contains('nav-collapsed'),false);
sidebarToggle.onclick=()=>collapseNav(!root.classList.contains('nav-collapsed'));
desktop.onchange=()=>{
  setNav(false);
  collapseNav(root.classList.contains('nav-collapsed'),false);
};
const themeButton=document.getElementById('themeBtn');
function themeLabel(){
  themeButton.title=root.classList.contains('dark')?'Gunakan tema terang':'Gunakan tema gelap';
  themeButton.setAttribute('aria-label',themeButton.title);
}
function changeTheme(mode){
  const apply=()=>{kitTheme(mode);themeLabel()};
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return apply();
  const rect=themeButton.getBoundingClientRect(),x=rect.left+14,y=rect.top+14;
  const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  document.startViewTransition(apply).ready.then(()=>root.animate({
    clipPath:[0,radius].map(r=>`circle(${r}px at ${x}px ${y}px)`)
  },{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
}
themeLabel();
themeButton.onclick=()=>changeTheme(root.classList.contains('dark')?'light':'dark');
matchMedia('(prefers-color-scheme: dark)').onchange=()=>{
  let pref;
  try{pref=localStorage.theme}catch{}
  if(!pref||pref==='system'){kitTheme('system');themeLabel()}
};
if(PAGE_ID==='home'){
  const chart=document.getElementById('homeChart');
  const tabs=document.getElementById('homeTabs');
  let seed='homeRetail',width=0;
  const drawChart=()=>{if(width>0)chart.innerHTML=lineChart(seed,width,width<600?160:192)};

  new ResizeObserver(([entry])=>{
    const nextWidth=Math.floor(entry.contentRect.width);
    if(nextWidth===width)return;
    width=nextWidth;
    drawChart();
  }).observe(chart);

  tabs.addEventListener('click',event=>{
    const tab=event.target.closest('button');
    if(!tab)return;
    tabs.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',button===tab));
    seed='home'+tab.textContent;
    drawChart();
  });
}
if(CUR.viz==='depot')mountDepotViz();
if(CUR.viz==='pusat')mountPusat();
if(CUR.type==='upload')UP=kitUpload(document.getElementById('upl'),{accept:'.xlsx,.xls',maxMB:10,onChange:f=>{if(f.length)document.getElementById('uplMsg').classList.add('hidden')}});
