/* Kestrel kit: small components in plain JS + Tailwind classes. No data inside; pass your own. Needs tailwind.config.js before the Tailwind script runs. */
const K = {
  $: (s, r = document) => r.querySelector(s),
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
};
const KIT_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const KIT_BTN = {
  primary: 'h-7 px-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 disabled:opacity-40 disabled:pointer-events-none',
  secondary: 'h-7 px-3 rounded-lg border border-line bg-field text-soft hover:bg-hover disabled:opacity-40 disabled:pointer-events-none',
  ghost: 'h-6 px-2.5 rounded-md text-soft hover:bg-fg/10',
  danger: 'h-7 px-3 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700',
};
// Badge colours per variant: soft = tinted ("Default", the status badge style), solid = filled ("Secondary"), text = Outline text colour, dot = status dot.
const KIT_BADGE_COLOR = {
  gray: { solid: 'bg-fg text-bg', soft: 'bg-zinc-500/15 text-soft', text: 'text-fg', dot: 'bg-zinc-400' },
  blue: { solid: 'bg-accent text-white', soft: 'bg-accent/15 text-accent', text: 'text-accent', dot: 'bg-accent' },
  red: { solid: 'bg-red-600 text-white', soft: 'bg-red-500/15 text-red-700 dark:text-red-300', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-500' },
  yellow: { solid: 'bg-amber-500 text-white', soft: 'bg-amber-400/25 text-amber-700 dark:text-amber-300', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  green: { solid: 'bg-emerald-600 text-white', soft: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
  purple: { solid: 'bg-violet-600 text-white', soft: 'bg-violet-500/15 text-violet-700 dark:text-violet-300', text: 'text-violet-600 dark:text-violet-400', dot: 'bg-violet-500' },
  pink: { solid: 'bg-pink-600 text-white', soft: 'bg-pink-500/15 text-pink-700 dark:text-pink-300', text: 'text-pink-600 dark:text-pink-400', dot: 'bg-pink-500' },
  orange: { solid: 'bg-orange-600 text-white', soft: 'bg-orange-500/15 text-orange-700 dark:text-orange-300', text: 'text-orange-600 dark:text-orange-400', dot: 'bg-orange-500' },
};
const KIT_STATUS_COLOR = { success: 'green', warning: 'yellow', danger: 'red', info: 'blue', neutral: 'gray' }; // DESIGN.md §1 status → colour
const KIT_BADGE = Object.fromEntries(Object.entries(KIT_STATUS_COLOR).map(([k, c]) => [k, KIT_BADGE_COLOR[c].soft])); // kept for older code
// Badge: variant 'default' (soft) | 'secondary' (solid) | 'outline'; color = a KIT_BADGE_COLOR key or a status (success, warning, danger, info, neutral);
// shape 'rounded' | 'square'; size 'sm' (20px, tables) | 'md' (24px); dot adds a status dot. Returns an HTML string.
function kitBadge(text, { variant = 'default', color = 'gray', shape = 'rounded', size = 'sm', dot = false } = {}) {
  const c = KIT_BADGE_COLOR[KIT_STATUS_COLOR[color] || color] || KIT_BADGE_COLOR.gray;
  const look = variant === 'secondary' ? c.solid : variant === 'outline' ? `border border-line2 bg-transparent ${c.text}` : c.soft;
  const dim = size === 'md' ? 'h-6 px-2.5 text-[13px]' : 'h-5 px-2 text-[12px]';
  const d = dot ? `<span class="w-1.5 h-1.5 rounded-full ${variant === 'secondary' ? 'bg-current opacity-80' : c.dot}" aria-hidden="true"></span>` : '';
  return `<span class="inline-flex items-center gap-1.5 ${dim} ${shape === 'square' ? 'rounded-md' : 'rounded-full'} font-medium whitespace-nowrap ${look}">${d}${K.esc(text)}</span>`;
}

// Sidebar menu: groups = [{ label, open, items: [{ label, href, icon, badge, children: [{ label, href, badge }] }] }].
// The item whose href === active gets the brand highlight; a parent with the active child opens by itself.
// collapsible = group labels fold their items. Add class "kit-rail" on the <aside> for the icon-only mode (kit.css).
const KIT_CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3 shrink-0 transition-transform" data-chev aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
function kitSidebar(el, groups, active, { collapsible = false } = {}) {
  const badge = n => n ? `<span data-label class="grid place-items-center min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-medium tabular-nums">${K.esc(n)}</span>` : '';
  const link = (it, sub) => {
    const selected = it.href === active;
    const icon = sub ? '' : it.icon || '';
    return `<a href="${K.esc(it.href)}" title="${K.esc(it.label)}" ${selected ? 'aria-current="page"' : ''} class="flex items-center gap-2.5 h-7 pl-2.5 pr-2.5 rounded-md text-soft hover:bg-hover hover:text-fg aria-[current=page]:bg-hover aria-[current=page]:text-fg">${icon}<span data-label class="flex-1 truncate">${K.esc(it.label)}</span>${badge(it.badge)}</a>`;
  };
  const item = it => {
    if (!it.children) return link(it);
    const open = it.open || it.children.some(c => c.href === active);
    const has = it.children.some(c => c.href === active); // in rail mode the parent stands in for its hidden active child
    return `<div><button type="button" data-parent ${has ? 'data-active-parent' : ''} aria-expanded="${open}" title="${K.esc(it.label)}" class="w-full flex items-center gap-2.5 h-7 px-2.5 rounded-md text-soft hover:bg-hover hover:text-fg">${it.icon || ''}<span data-label class="flex-1 truncate text-left">${K.esc(it.label)}</span>${badge(it.badge)}<span data-label class="contents">${KIT_CHEV}</span></button>
      <div data-sub class="ml-[19px] pl-3 border-l border-line mt-0.5 space-y-0.5" ${open ? '' : 'hidden'}>${it.children.map(c => link(c, true)).join('')}</div></div>`;
  };
  el.innerHTML = `<nav aria-label="Menu utama" class="h-full overflow-y-auto p-2.5 text-[13px]">${groups.map(g => {
    const open = g.open !== false || g.items.some(it => it.href === active || it.children?.some(c => c.href === active));
    const head = collapsible
      ? `<button type="button" data-group aria-expanded="${open}" class="w-full flex items-center justify-between gap-2 px-2.5 pt-4 pb-1 text-[12px] text-mute hover:text-fg"><span data-glabel>${K.esc(g.label)}</span><span data-glabel class="contents">${KIT_CHEV}</span></button>`
      : `<p data-glabel class="px-2.5 pt-4 pb-1 text-[12px] text-mute">${K.esc(g.label)}</p>`;
    return `<div data-g>${head}<div data-gitems class="space-y-0.5" ${collapsible && !open ? 'hidden' : ''}>${g.items.map(item).join('')}</div></div>`;
  }).join('')}</nav>`;
  el.querySelectorAll('[aria-expanded=true] [data-chev]').forEach(c => c.classList.add('rotate-90'));
  if (el.dataset.kitSide) return;
  el.dataset.kitSide = '1'; // one listener per container, re-renders keep it
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-parent],[data-group]'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    b.querySelector('[data-chev]')?.classList.toggle('rotate-90', open);
    b.nextElementSibling.hidden = !open;
  });
}
// Let every floating menu close itself before another one opens.
const kitAnnouncePopup = panel => document.dispatchEvent(new CustomEvent('kit:popover', { detail: panel }));
// Popover: btn toggles panel (a "hidden fixed z-[60]" element) right under it; closes on outside click, Esc, resize or page scroll. Only one is open at a time.
function kitPopover(btn, panel, { align = 'right', onOpen = () => {} } = {}) {
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  const isOpen = () => !panel.classList.contains('hidden');
  const close = () => { if (!isOpen()) return; panel.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); };
  const open = () => {
    kitAnnouncePopup(panel);
    panel.classList.remove('hidden');
    const r = btn.getBoundingClientRect(), w = panel.offsetWidth;
    Object.assign(panel.style, { top: r.bottom + 6 + 'px', left: Math.max(8, Math.min(align === 'right' ? r.right - w : r.left, innerWidth - w - 8)) + 'px' });
    btn.setAttribute('aria-expanded', 'true');
    onOpen();
  };
  btn.addEventListener('click', e => { e.stopPropagation(); isOpen() ? close() : open(); });
  document.addEventListener('click', e => { if (!panel.contains(e.target)) close(); });
  document.addEventListener('kit:popover', e => { if (e.detail !== panel) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { close(); btn.focus(); } });
  addEventListener('resize', close);
  addEventListener('scroll', e => { if (!panel.contains(e.target)) close(); }, true);
  return { open, close };
}
// Dropdown menu: opts = [[value, label]]; multi = checkbox list; onChange(values). Returns { get, set }.
function kitDropdown(btn, opts, { multi = false, selected = [], icon = '', prefix = '', endIcon = '', clearLabel = '', resetValue, searchable = false, onChange = () => {} } = {}) {
  let sel = [...selected];
  let clear;
  if (clearLabel) {
    const frame = document.createElement('span');
    frame.className = 'kit-clearable-dropdown';
    btn.before(frame);
    frame.append(btn);
    clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'kit-dropdown-clear';
    clear.setAttribute('aria-label', resetValue === undefined ? 'Hapus pilihan ' + clearLabel : 'Kembalikan ' + clearLabel + ' ke ' + resetValue);
    clear.title = resetValue === undefined ? 'Hapus pilihan' : 'Kembalikan ke ' + resetValue;
    clear.innerHTML = KIT_X;
    frame.append(clear);
    clear.onclick = () => { sel = resetValue === undefined ? [] : [resetValue]; items(); paint(); btn.focus(); onChange(sel); };
  }
  btn.classList.add('ddb');
  btn.setAttribute('aria-haspopup', searchable ? 'dialog' : 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  const label = () => {
    if (multi && sel.length>1) return `${sel.length} dipilih`;
    const option = opts.find(([value]) => value === sel[0]);
    return option ? option[2] ?? option[1] : btn.dataset.placeholder || 'Pilih';
  };
  const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0 text-mute" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>';
  const paint = () => {
    const caption = prefix ? `<span class="shrink-0 text-mute" aria-hidden="true">${K.esc(prefix)}</span>` : '';
    const showClear = sel.length > 0 && (resetValue === undefined || sel[0] !== resetValue);
    const clearSpace = clear && showClear ? '<span class="w-4 shrink-0" aria-hidden="true"></span>' : '';
    btn.innerHTML = `${icon}${caption}<span class="flex-1 text-left truncate ${sel.length ? 'text-fg' : 'text-mute'}">${K.esc(label())}</span>${clearSpace}${endIcon || chevron}`;
    if (prefix) btn.setAttribute('aria-label', prefix + ': ' + label());
    if (clear) clear.hidden = !showClear;
  };
  const menu = document.createElement('div');
  menu.className = 'hidden fixed z-50 min-w-[180px] max-h-[60vh] overflow-y-auto p-1.5 rounded-lg border border-line bg-white dark:bg-raise text-fg shadow-lg text-[13px]';
  let list = menu, searchInput = null;
  if (searchable) {
    menu.classList.add('kit-search-dropdown');
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Cari ' + (clearLabel || 'pilihan'));
    menu.innerHTML = `<div class="kit-search-dropdown-bar">${kitSearchField(clearLabel || 'pilihan')}</div><div data-options></div>`;
    list = menu.querySelector('[data-options]');
    searchInput = menu.querySelector('[data-q]');
    kitSearchClear(searchInput);
  }
  list.setAttribute('role', 'listbox');
  if (multi) list.setAttribute('aria-multiselectable', 'true');
  const items = () => {
    const query = searchInput?.value.trim().toLowerCase() ?? '';
    list.innerHTML = opts.map(([v, l], i) => {
      if (query && !l.toLowerCase().includes(query)) return '';
      const on = sel.includes(v);
      const check = multi ? `<span class="grid place-items-center shrink-0 w-3.5 h-3.5 rounded-[4px] border ${on ? 'bg-accent border-accent text-white' : 'border-line2'}">${on ? KIT_CHECK.replace('w-3.5 h-3.5', 'w-2.5 h-2.5') : ''}</span>`
        : `<span class="w-3.5 shrink-0 text-accent">${on ? KIT_CHECK : ''}</span>`;
      const text = `<span class="min-w-0 flex-1 truncate" title="${K.esc(l)}">${K.esc(l)}</span>`;
      return `<button type="button" role="option" aria-selected="${on}" data-i="${i}" class="w-full flex items-center gap-2.5 h-7 pl-2 pr-3 rounded-lg text-left hover:bg-hover focus:bg-hover">${searchable && !multi ? text + check : check + text}</button>`;
    }).join('') || (searchable ? '<p class="px-2 py-2 text-mute">Tidak ada hasil yang cocok.</p>' : '');
    if (query) list.querySelectorAll('[role=option]').forEach(option => kitMark(option, query));
  };
  paint(); items();
  (btn.closest('dialog') || document.body).appendChild(menu); // inside a modal the menu must live in the dialog (top layer)
  const close = () => { menu.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (!menu.classList.contains('hidden')) { close(); return; }
    kitAnnouncePopup(menu);
    const r = btn.getBoundingClientRect();
    const width = Math.min(Math.max(r.width, searchable&&multi?320:180),innerWidth-16);
    Object.assign(menu.style, { top: r.bottom + 4 + 'px', left: Math.max(0, Math.min(r.left, innerWidth - width - 8)) + 'px', minWidth: width + 'px' });
    menu.classList.remove('hidden');
    btn.setAttribute('aria-expanded', 'true');
    if (searchInput) {
      searchInput.value = '';
      items();
      menu.style.width = width + 'px';
      menu.style.maxHeight = 'min(19rem, 60vh)';
      const below = innerHeight - r.bottom - 12;
      const above = r.top - 12;
      const opensAbove = menu.offsetHeight > below && above > below;
      menu.style.maxHeight = Math.min(304, innerHeight * .6, Math.max(0, opensAbove ? above : below)) + 'px';
      menu.style.top = (opensAbove ? r.top - menu.offsetHeight - 4 : r.bottom + 4) + 'px';
      list.scrollTop = 0;
      searchInput.focus({preventScroll:true});
    }
  });
  menu.addEventListener('click', e => {
    e.stopPropagation();
    const b = e.target.closest('[data-i]'); if (!b) return;
    const v = opts[+b.dataset.i][0];
    if (multi) sel = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v];
    else { sel = [v]; close(); if (searchInput) btn.focus({preventScroll:true}); }
    items(); paint();
    if(multi){
      const focus=searchInput||list.querySelector(`[data-i="${b.dataset.i}"]`);
      focus?.focus({preventScroll:true});
    }
    onChange(sel);
  });
  if(!searchInput)menu.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();btn.focus({preventScroll:true});}
  });
  if (searchInput) {
    searchInput.addEventListener('input', () => { items(); list.scrollTop = 0; });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
        btn.focus({preventScroll:true});
        return;
      }
      if (event.key === 'Enter' && event.target === searchInput) {
        event.preventDefault();
        list.querySelector('[data-i]')?.click();
        return;
      }
      if (!['ArrowUp','ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const choices = [...list.querySelectorAll('[data-i]')];
      const index = choices.indexOf(event.target);
      const next = index + (event.key === 'ArrowDown' ? 1 : -1);
      if (next < 0) searchInput.focus();
      else choices[next]?.focus();
    });
    menu.addEventListener('focusout', event => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) close();
    });
  }
  const events=new AbortController();
  document.addEventListener('click', close,{signal:events.signal});
  document.addEventListener('kit:popover', e => { if (e.detail !== menu) close(); },{signal:events.signal});
  addEventListener('scroll', e => { if (!menu.contains(e.target)) close(); },{capture:true,signal:events.signal});
  return { get: () => sel, set: v => { sel = [...v]; items(); paint(); }, destroy:()=>{events.abort();menu.remove();} };
}
// Toast: bottom centre, hides after 2.2s. type = 'success' | 'error' | 'info'
function kitToast(msg, type = 'success') {
  const t = document.createElement('div');
  const icon = type === 'error' ? 'bg-red-500' : type === 'info' ? 'bg-accent' : 'bg-emerald-500';
  t.setAttribute('role', 'status');
  t.className = 'fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-strong text-onstrong text-[13px] shadow-lg transition-opacity duration-300';
  t.innerHTML = `<span class="w-2 h-2 rounded-full ${icon}"></span>${K.esc(msg)}`;
  // next tick: a form method=dialog closes its popup right after submit; an open popup (top layer) would hide a toast placed in body
  setTimeout(() => { (document.querySelector('dialog[open]') || document.body).appendChild(t); setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2200); });
}
// Step bar: labels = ['Langkah 1', …]; current = 1-based step
function kitSteps(el, labels, current) {
  el.innerHTML = labels.map((l, i) => {
    const n = i + 1, done = current > n, on = current === n;
    return `${i ? `<li aria-hidden="true" class="w-6 sm:w-10 h-0.5 rounded-full ${done || on ? 'bg-accent' : 'bg-line2'}"></li>` : ''}<li class="flex items-center gap-2 h-8 pl-1 pr-3 rounded-full border ${on ? 'border-accent/30 bg-accent/10' : 'border-line bg-card'}"${on ? ' aria-current="step"' : ''}><span class="grid place-items-center shrink-0 w-6 h-6 rounded-full text-[12px] font-medium tabular-nums ${done || on ? 'bg-accent text-white' : 'bg-raise text-mute'}">${done ? KIT_CHECK : n}</span><span class="text-[12.5px] whitespace-nowrap ${on ? 'font-medium text-accent' : `hidden sm:inline ${done ? '' : 'text-mute'}`}">${K.esc(l)}</span></li>`;
  }).join('');
}
// Table: cols = [[key, label, sortable = true, filter = false]], rows = [{...}]. Click a header to sort (none → asc → desc → none); empty values ('' or '-') always sort last.
// filter = true adds the column filter icon: a checkbox list of that column's values (with search when there are more than 6), red x clears it.
// Footer (as in Kestrel Loading Order List) goes into [data-footer] inside the closest [data-table] box, created if missing:
// "Menampilkan 1 sampai 10 dari 124 data", numbered pages with ‹ › and …, and "Baris per halaman" (perOptions, default 10 / 50 / 100).
// numbered adds the "No." column (DESIGN.md §4 rule 8).
const kitPageList = (p, n) => n <= 6 ? Array.from({ length: n }, (_, i) => i + 1) : p <= 3 ? [1, 2, 3, 4, '…', n] : p >= n - 2 ? [1, '…', n - 3, n - 2, n - 1, n] : [1, '…', p - 1, p, p + 1, '…', n];
const KIT_FUNNEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M4 5h16l-6 7v6l-4 2v-8z"/></svg>';
const KIT_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3 h-3" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
// stickyLeft = how many data columns (plus No.) stay on the left while scrolling sideways.
// actions = row => [{ key, label, icon, danger }] adds a sticky Action column on the right: one action shows its icon button,
// more than one shows a "⋯" button whose popup lists them; onAction(key, row) runs on a click.
const KIT_MORE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-3.5 h-3.5" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>';
// toolbar = { search, date: key, start, end, maxDays } (search: all columns by default, [keys] to narrow, false to hide) puts the standard table toolbar into [data-toolbar] (created if missing):
// a search bar over those keys and a "Mulai – Sampai" date range (default today) over the date key ('yyyy-mm-dd'). [data-period] shows the period.
function kitSearchField(what) { return `<label class="flex w-full sm:max-w-[294px] items-center gap-2.5 h-7 px-3 rounded-lg border border-line bg-field text-mute focus-within:border-line3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input type="search" data-q placeholder="Cari" aria-label="Cari ${K.esc(what)}" class="w-full bg-transparent outline-none text-fg placeholder:text-mute"></label>`; }

function kitTablePagination(foot, st, onChange, perOptions = [10, 50, 100]) {
  if (!foot.className) foot.className = 'grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-1 py-3 sm:px-2 text-[13px]';
  foot.innerHTML = `<span data-info class="text-mute tabular-nums" aria-live="polite"></span><nav data-pages aria-label="Halaman tabel" class="flex flex-wrap items-center gap-1 xl:justify-center"></nav><div class="flex items-center gap-2 xl:justify-end"><span class="text-mute">Baris per halaman:</span><button type="button" data-per class="ddb !min-w-0" aria-label="Baris per halaman"></button></div>`;
  const perOpts = [...new Set([st.per, ...perOptions])].sort((a, b) => a - b);
  kitDropdown(foot.querySelector('[data-per]'), perOpts.map(n => [n, String(n)]), { selected: [st.per], onChange: v => { st.per = v[0]; st.page = 1; onChange(); } });
  foot.addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b || b.disabled) return;
    st.page = +b.dataset.p; onChange();
    foot.querySelector(`[data-p="${st.page}"][aria-current]`)?.focus(); // the re-render replaced the clicked button
  });
  return total => {
    const pages = Math.max(1, Math.ceil(total / st.per));
    const off = (st.page - 1) * st.per;
    foot.querySelector('[data-info]').textContent = `Menampilkan ${total ? off + 1 : 0} sampai ${Math.min(off + st.per, total)} dari ${kitFmt(total)} data`;
    const p = st.page, arrow = 'grid place-items-center w-7 h-7 rounded-lg border border-line bg-field text-fg enabled:hover:bg-hover disabled:bg-hover disabled:text-mute disabled:cursor-not-allowed';
    const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="${d}"/></svg>`;
    foot.querySelector('[data-pages]').innerHTML = `<button type="button" data-p="${p - 1}" class="${arrow} mr-1" aria-label="Halaman sebelumnya" ${p === 1 ? 'disabled' : ''}>${chev('m15 18-6-6 6-6')}</button>`
      + kitPageList(p, pages).map(x => x === '…' ? '<span class="grid place-items-center w-7 h-7 text-mute" aria-hidden="true">…</span>'
        : `<button type="button" data-p="${x}" class="grid place-items-center min-w-7 h-7 px-2 rounded-lg tabular-nums ${x === p ? 'bg-blue-600 text-white font-semibold' : 'text-soft hover:bg-hover hover:text-fg'}" ${x === p ? 'aria-current="page"' : ''} aria-label="Halaman ${x}">${x}</button>`).join('')
      + `<button type="button" data-p="${p + 1}" class="${arrow} ml-1" aria-label="Halaman berikutnya" ${p === pages ? 'disabled' : ''}>${chev('m9 18 6-6-6-6')}</button>`;
  };
}

function kitTable(table, cols, rows, { perPage = 10, perOptions = [10, 50, 100], render, numbered = false, empty = 'Belum ada data.', filterLabel, filterChoices = {}, stickyLeft = 0, columnGroups = [], sumFrom = null, summarize, actions, actionLabel = 'Action', onAction = () => {}, toolbar = null } = {}) {
  const st = { key: null, dir: 0, page: 1, per: perPage };
  const filt = toolbar?.filterState || {}; // column key → selected values (as text)
  let data = rows, pop = null;
  const resizedWidths = new Map();
  let defaultWidths = [], drag = null;
  const box = table.closest('[data-table]') || table.parentElement;
  // columns as wide as their content; when they don't fit the card the wrapper scrolls sideways with the Kestrel scrollbar (kit.css .scroll-x)
  table.classList.remove('w-full'); table.classList.add('w-max', 'min-w-full', 'kit-data-table');
  if (table.parentElement !== box) table.parentElement.classList.add('scroll-x');
  const fv = (r, k) => r[k] == null || r[k] === '' ? '-' : String(r[k]);
  const facetValues = (r, k) => Array.isArray(r[k]) ? r[k].map(String) : [fv(r, k)];
  const fl = (k, v) => v === '-' ? '(Kosong)' : filterLabel ? filterLabel(k, v) : v;
  const tb = { q: '', searchKey: '', start: null, end: null, error: '' }; // toolbar state
  // like Kestrel the search covers every column; pass search: [keys] to narrow it or search: false to hide the search bar
  const sKeys = !toolbar || toolbar.search === false ? [] : Array.isArray(toolbar.search) ? toolbar.search : cols.map(c => c[0]);
  // search matches the text shown in the cell (as Kestrel: dates dd/mm/yyyy, "16 KL", badge labels), not the raw value
  const shownText = (r, k) => String(render ? render(r, k) ?? '' : r[k] ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').toLowerCase();
  const pass = r => Object.entries(filt).every(([k, v]) => !v.length || facetValues(r, k).some(value => v.includes(value)))
    && (!tb.q || (tb.searchKey ? [tb.searchKey] : sKeys).some(k => shownText(r, k).includes(tb.q)))
    && (!toolbar?.date || (!tb.error && r[toolbar.date] >= tb.start && r[toolbar.date] <= tb.end));
  const cmp = (a, b) => { const x = a[st.key], y = b[st.key]; if (x === '' || x === '-' || x == null) return 1; if (y === '' || y === '-' || y == null) return -1; return typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true }); };
  const headerCells = () => [...table.tHead.rows[table.tHead.rows.length - 1].cells];
  function positionStickyColumns() {
    if (!stickyLeft) return;
    const heads = headerCells().slice(0, stickyLeft + (numbered ? 1 : 0));
    let x = 0;
    heads.forEach((head, index) => {
      head.style.left = x + 'px';
      for (const row of table.tBodies[0].rows) {
        const cell = row.cells[index];
        if (cell?.colSpan === 1) cell.style.left = x + 'px';
      }
      const totalCell = table.tFoot?.rows[0]?.cells[index];
      if (totalCell) totalCell.style.left = x + 'px';
      x += head.getBoundingClientRect().width;
    });
  }
  function applyColumnWidths() {
    table.querySelector('colgroup')?.remove();
    if (resizedWidths.size) {
      const widths = defaultWidths.map((width, index) => resizedWidths.get(index) ?? width);
      const group = document.createElement('colgroup');
      for (const width of widths) {
        const column = document.createElement('col');
        column.style.width = width + 'px';
        group.append(column);
      }
      table.prepend(group);
      table.style.tableLayout = 'fixed';
      table.style.minWidth = '0';
      table.style.width = widths.reduce((total, width) => total + width, 0) + 'px';
    } else {
      table.style.tableLayout = '';
      table.style.minWidth = '';
      table.style.width = '';
    }
    positionStickyColumns();
  }
  function resizeColumn(index, width) {
    if (!resizedWidths.size) {
      defaultWidths = headerCells().map(cell => cell.getBoundingClientRect().width);
    }
    resizedWidths.set(index, Math.max(Math.min(56, defaultWidths[index]), width));
    applyColumnWidths();
  }
  function resetColumn(index) {
    if (resizedWidths.delete(index)) applyColumnWidths();
  }
  function totalsHTML(shown, stickyClass) {
    if (sumFrom === null || !shown.length) return '';
    const totals = {};
    for (const [key] of cols.slice(sumFrom)) {
      const values = shown.map(row => row[key]).filter(Number.isFinite);
      totals[key] = values.length ? values.reduce((sum, value) => sum + value, 0) : null;
    }
    if (summarize) Object.assign(totals, summarize(shown));
    const cells = cols.map(([key], index) => {
      const style = `px-3 py-2 tabular-nums${stickyClass(index)}`;
      if (index === 0) return `<th class="${style} text-left" scope="row">Total</th>`;
      const value = index < sumFrom ? '' : totals[key] === null ? '–' : render ? render(totals, key) : K.esc(totals[key]);
      return `<td class="${style}">${value}</td>`;
    });
    return `<tfoot class="bg-raise font-medium border-t border-line"><tr>${numbered ? `<td class="${stickyClass(0)}"></td>` : ''}${cells.join('')}</tr></tfoot>`;
  }
  const ui = () => {
    const shown = data.filter(pass);
    const sorted = st.dir ? [...shown].sort((a, b) => cmp(a, b) * st.dir) : shown;
    const pages = Math.max(1, Math.ceil(sorted.length / st.per)); st.page = Math.min(st.page, pages);
    const off = (st.page - 1) * st.per, slice = sorted.slice(off, off + st.per), n = cols.length + (numbered ? 1 : 0) + (actions ? 1 : 0);
    const stk = ci => ci < stickyLeft ? ` kit-stk${ci === stickyLeft - 1 ? ' kit-stk-edge' : ''}` : ''; // ci = data column index
    const stkNo = stickyLeft ? ' kit-stk' : '';
    const th = ([k, l, sortable = true, filter = false], ci) => {
      filter=filter&&!toolbar?.columnFilters;
      const on = filt[k]?.length;
      return `<th scope="col" class="py-2 px-3 text-left font-medium whitespace-nowrap${stk(ci)}"><div class="flex items-center gap-1">${sortable ? `<button type="button" data-sort="${k}" class="inline-flex min-w-0 items-center gap-1 rounded hover:text-fg ${st.key === k && st.dir ? 'text-accent' : ''}"><span class="truncate">${K.esc(l)}</span><span aria-hidden="true" class="shrink-0 text-[11px]">${st.key === k && st.dir === 1 ? '↑' : st.key === k && st.dir === -1 ? '↓' : '↑↓'}</span></button>` : `<span class="truncate">${K.esc(l)}</span>`}${filter ? `<button type="button" data-filter="${k}" aria-expanded="${pop?.dataset.k === k}" aria-label="Filter ${K.esc(l)}${on ? ` (${on} dipilih)` : ''}" title="Filter" class="grid shrink-0 place-items-center w-5 h-5 rounded hover:bg-hover hover:text-fg ${on ? 'text-accent' : ''}">${KIT_FUNNEL}</button>${on ? `<button type="button" data-fclear="${k}" aria-label="Hapus filter ${K.esc(l)}" title="Hapus filter" class="grid shrink-0 place-items-center w-5 h-5 rounded text-red-500 hover:bg-red-500/10">${KIT_X}</button>` : ''}` : ''}</div></th>`;
    };
    const groups = columnGroups.length ? `<tr class="bg-raise text-[13px]">${columnGroups.map(([label,span],index) =>
      `<th colspan="${span + (index === 0 && numbered ? 1 : 0)}" ${label?'scope="colgroup"':'aria-hidden="true"'} class="px-3 py-2 text-center font-medium whitespace-nowrap border-b border-l border-line${index===0 && stickyLeft?' kit-stk kit-stk-edge left-0':''}">${K.esc(label)}</th>`
    ).join('')}</tr>` : '';
    table.innerHTML = `<thead>${groups}<tr class="h-9 bg-raise text-[13px] text-mute">${numbered ? `<th scope="col" class="w-px whitespace-nowrap py-2 px-2 text-center font-medium${stkNo}">No.</th>` : ''}${cols.map(th).join('')}${actions ? `<th scope="col" class="w-14 py-2 px-3 text-center font-medium kit-stk kit-stk-r">${K.esc(actionLabel)}</th>` : ''}</tr></thead>
      <tbody class="divide-y divide-line">${slice.length ? slice.map((r, i) => `<tr class="h-10 hover:bg-hover/40">${numbered ? `<td class="whitespace-nowrap py-2 px-2 text-center tabular-nums text-mute${stkNo}">${off + i + 1}</td>` : ''}${cols.map(([k], ci) => `<td class="py-2 px-3 truncate tabular-nums${stk(ci)}">${render ? render(r, k) : K.esc(r[k])}</td>`).join('')}${actions ? `<td class="py-1.5 px-3 kit-stk kit-stk-r">${actBtn(r)}</td>` : ''}</tr>`).join('') : `<tr><td colspan="${n}" class="py-10 text-center text-mute">${K.esc(tb.error ? 'Perbaiki rentang tanggal untuk menampilkan data.' : tb.q || Object.values(filt).some(v => v.length) ? 'Tidak ada data yang cocok dengan pencarian atau filter.' : empty)}</td></tr>`}</tbody>${totalsHTML(shown, stk)}`;
    if (tb.q) [...table.tBodies[0].rows].forEach(tr => cols.forEach(([k], ci) => { const td = tr.cells[ci + (numbered ? 1 : 0)]; if (td && td.colSpan === 1 && (tb.searchKey ? tb.searchKey === k : sKeys.includes(k))) kitMark(td, tb.q); }));
    headerCells().slice(0, -1).forEach((head, index) => {
      const label = numbered && index === 0 ? 'No.' : cols[index - Number(numbered)][1];
      const handle = document.createElement('button');
      handle.type = 'button';
      handle.className = 'kit-col-resize';
      handle.dataset.resizeColumn = index;
      handle.setAttribute('aria-label', 'Ubah lebar kolom ' + label);
      handle.title = 'Geser untuk mengubah lebar. Klik dua kali untuk mengembalikan.';
      head.append(handle);
    });
    applyColumnWidths();
    const period = box.querySelector('[data-period]');
    if (period && toolbar?.date) period.textContent = tb.error ? '' : kitPeriod(tb.start, tb.end);
    drawPagination(shown.length);
  };
  const btnCls = a => `grid place-items-center w-7 h-7 mx-auto rounded-lg ${a.danger ? 'text-red-500 hover:bg-red-500/10' : 'text-mute hover:bg-hover hover:text-fg'}`;
  const actBtn = r => {
    const acts = actions(r), i = data.indexOf(r);
    if (!acts.length) return '';
    if (acts.length === 1) { const a = acts[0]; return `<button type="button" data-act="${K.esc(a.key)}" data-row="${i}" aria-label="${K.esc(a.label)}" title="${K.esc(a.label)}" class="${btnCls(a)}">${a.icon || K.esc(a.label)}</button>`; }
    return `<button type="button" data-actmenu="${i}" aria-expanded="${pop?.dataset.k === 'act' + i}" aria-haspopup="menu" aria-label="Aksi" title="Aksi" class="${btnCls({})}">${KIT_MORE}</button>`;
  };
  const closePop = () => {
    if (!pop) return;
    const key = pop.dataset.k;
    const trigger = [...table.querySelectorAll('[data-filter], [data-actmenu]')].find(button =>
      (button.dataset.filter ?? 'act' + button.dataset.actmenu) === key
    );
    trigger?.setAttribute('aria-expanded', 'false');
    pop.remove();
    pop = null;
  };
  const openActions = (btn, i) => {
    closePop();
    pop = document.createElement('div');
    pop.setAttribute('role', 'menu');
    pop.className = 'fixed z-50 min-w-[160px] p-1 rounded-xl border border-line bg-card text-fg shadow-lg text-[13px]';
    pop.innerHTML = actions(data[i]).map(a => `${a.danger ? '<div class="my-1 h-px bg-line" role="separator"></div>' : ''}<button type="button" role="menuitem" data-act="${K.esc(a.key)}" data-row="${i}" class="w-full flex items-center gap-2.5 h-8 px-2.5 rounded-lg text-left ${a.danger ? 'text-red-500 hover:bg-red-500/10' : 'hover:bg-hover'}"><span class="${a.danger ? '' : 'text-mute'}">${a.icon || ''}</span>${K.esc(a.label)}</button>`).join('');
    pop.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; closePop(); onAction(b.dataset.act, data[+b.dataset.row]); });
    (table.closest('dialog') || document.body).appendChild(pop);
    kitAnnouncePopup(pop);
    const r = btn.getBoundingClientRect();
    Object.assign(pop.style, { top: r.bottom + 4 + 'px', left: Math.max(8, Math.min(r.right - pop.offsetWidth, innerWidth - pop.offsetWidth - 8)) + 'px' });
    pop.querySelector('[role=menuitem]')?.focus();
  };
  const openFilter = (btn, k) => {
    const label = cols.find(c => c[0] === k)[1];
    const values = [...new Set([...(filterChoices[k] || []), ...data.flatMap(r => facetValues(r, k))])]
      .sort((a, b) => (a === '-') - (b === '-') || a.localeCompare(b, 'id', { numeric: true }));
    closePop();
    pop = document.createElement('div');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', `Filter ${label}`);
    pop.className = 'fixed z-50 w-60 p-1.5 rounded-2xl border border-line bg-card text-fg shadow-lg text-[13px]';
    pop.innerHTML = `${values.length > 6 ? `<label class="flex items-center gap-2 h-7 px-3 mb-1 rounded-lg border border-line bg-field text-mute focus-within:border-line3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><input type="search" placeholder="Cari ${K.esc(label.toLowerCase())}" aria-label="Cari pilihan ${K.esc(label)}" class="w-full min-w-0 bg-transparent outline-none text-fg placeholder:text-mute"></label>` : ''}<div data-list class="max-h-56 overflow-y-auto"></div>`;
    const list = pop.querySelector('[data-list]'), q = pop.querySelector('input');
    const paint = () => {
      const s = (q?.value || '').trim().toLowerCase(), vis = values.filter(v => fl(k, v).toLowerCase().includes(s));
      list.innerHTML = vis.map(v => `<label class="flex items-center gap-2 h-7 px-2 rounded-md hover:bg-hover cursor-pointer"><input type="checkbox" class="cb" value="${K.esc(v)}" ${filt[k]?.includes(v) ? 'checked' : ''}><span class="truncate">${K.esc(fl(k, v))}</span></label>`).join('') || '<p class="px-2 py-3 text-center text-mute">Tidak ada pilihan yang cocok.</p>';
      if (s) list.querySelectorAll('label').forEach(option => kitMark(option, s));
    };
    paint();
    if (q) { q.addEventListener('input', paint); kitSearchClear(q); }
    list.addEventListener('change', e => { const v = e.target.value, cur = filt[k] || []; filt[k] = e.target.checked ? [...cur, v] : cur.filter(x => x !== v); st.page = 1; ui(); });
    (table.closest('dialog') || document.body).appendChild(pop);
    kitAnnouncePopup(pop);
    const r = btn.getBoundingClientRect();
    Object.assign(pop.style, { top: r.bottom + 4 + 'px', left: Math.max(8, Math.min(r.left, innerWidth - 248)) + 'px' });
    (q || list.querySelector('input'))?.focus();
  };
  table.addEventListener('pointerdown', event => {
    const handle = event.target.closest('[data-resize-column]');
    if (!handle || event.button !== 0 || drag) return;
    drag = {
      id: event.pointerId,
      index: Number(handle.dataset.resizeColumn),
      start: event.clientX,
      width: handle.parentElement.getBoundingClientRect().width
    };
    handle.setPointerCapture(event.pointerId);
  });
  table.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.start;
    if (!delta && !drag.moved) return;
    drag.moved = true;
    resizeColumn(drag.index, drag.width + delta);
  });
  table.addEventListener('lostpointercapture', event => {
    if (drag?.id === event.pointerId) drag = null;
  });
  table.addEventListener('dblclick', event => {
    const handle = event.target.closest('[data-resize-column]');
    if (handle) resetColumn(Number(handle.dataset.resizeColumn));
  });
  table.addEventListener('keydown', event => {
    const handle = event.target.closest('[data-resize-column]');
    if (!handle) return;
    const index = Number(handle.dataset.resizeColumn);
    if (event.key === 'Enter' || event.key === 'Home') {
      event.preventDefault();
      resetColumn(index);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const delta = event.key === 'ArrowLeft' ? -8 : 8;
      resizeColumn(index, handle.parentElement.getBoundingClientRect().width + delta);
    }
  });
  table.addEventListener('click', e => {
    const am = e.target.closest('[data-actmenu]'), a1 = e.target.closest('[data-act]');
    if (am) { e.stopPropagation(); if (pop?.dataset.k === 'act' + am.dataset.actmenu) { closePop(); return; } openActions(am, +am.dataset.actmenu); pop.dataset.k = 'act' + am.dataset.actmenu; am.setAttribute('aria-expanded', 'true'); return; }
    if (a1) { onAction(a1.dataset.act, data[+a1.dataset.row]); return; }
    const f = e.target.closest('[data-filter]'), c = e.target.closest('[data-fclear]'), s = e.target.closest('[data-sort]');
    if (f) { e.stopPropagation(); const k = f.dataset.filter; if (pop?.dataset.k === k) { closePop(); return; } openFilter(f, k); pop.dataset.k = k; f.setAttribute('aria-expanded', 'true'); return; }
    if (c) { delete filt[c.dataset.fclear]; closePop(); st.page = 1; ui(); return; }
    if (!s) return;
    const k = s.dataset.sort;
    if (st.key !== k) { st.key = k; st.dir = 1; } else st.dir = st.dir === 1 ? -1 : st.dir === -1 ? 0 : 1;
    if (!st.dir) st.key = null;
    ui();
  });
  const tableEvents=new AbortController();
  document.addEventListener('click', e => { if (pop && !pop.contains(e.target)) closePop(); },{signal:tableEvents.signal});
  document.addEventListener('kit:popover', e => { if (pop && e.detail !== pop) closePop(); },{signal:tableEvents.signal});
  addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { e.preventDefault(); closePop(); } },{signal:tableEvents.signal});
  addEventListener('scroll', e => { if (pop && !pop.contains(e.target)) closePop(); },{capture:true,signal:tableEvents.signal});
  // footer: info | pages | rows per page
  let foot = box.querySelector('[data-footer]');
  if (!foot) { foot = document.createElement('div'); foot.dataset.footer = ''; (table.closest('.scroll-x, .overflow-x-auto') || table).after(foot); }
  const drawPagination = kitTablePagination(foot, st, ui, perOptions);
  const setSearch = (value, column) => {
    const searchKey = column ? cols.find(([, label]) => label === column)?.[0] ?? '' : '';
    const query = value.trim().toLowerCase();
    if (tb.q === query && tb.searchKey === searchKey) return;
    tb.q = query;
    tb.searchKey = searchKey;
    st.page = 1;
    ui();
  };
  let facetHost=null,facetControls=[];
  const clearFacets=()=>{
    facetControls.forEach(control=>control.destroy());
    facetControls=[];
    facetHost?.replaceChildren();
  };
  const mountFacets=()=>{
    if(!facetHost)return;
    clearFacets();
    cols.filter(([, , ,filter])=>filter).forEach(([key,label])=>{
      const values=[...new Set([...(filterChoices[key]||[]),...data.flatMap(row=>facetValues(row,key)),...(filt[key]||[])])]
        .sort((a,b)=>(a==='-')-(b==='-')||a.localeCompare(b,'id',{numeric:true}));
      if(!values.length)return;
      const button=document.createElement('button');
      button.type='button';
      button.dataset.placeholder='Semua';
      facetHost.append(button);
      facetControls.push(kitDropdown(button,values.map(value=>[value,String(fl(key,value))]),{
        prefix:label,selected:filt[key]||[],multi:true,searchable:values.length>6||/plant|depot/i.test(label),clearLabel:label,
        onChange:selection=>{filt[key]=selection;st.page=1;ui();}
      }));
    });
  };
  if (toolbar) {
    let bar = box.querySelector('[data-toolbar]');
    if (!bar) { bar = document.createElement('div'); bar.dataset.toolbar = ''; bar.className = 'flex flex-wrap items-start gap-2 pb-2'; (table.closest('.scroll-x, .overflow-x-auto') || table).before(bar); }
    const what = toolbar.label || 'data';
    const ownSearch=toolbar.search!==false&&!toolbar.externalSearch;
    const hasFacets=toolbar.columnFilters&&cols.some(([, , ,filter])=>filter);
    const ownFilters=hasFacets&&!toolbar.filterContainer;
    bar.className='grid min-w-0 gap-2 pb-1.5 sm:pb-2';
    bar.innerHTML = `${ownSearch?`<div data-table-search-row class="flex min-w-0 flex-wrap items-center gap-2">${kitSearchField(what)}</div>`:''}${toolbar.date||ownFilters?`<div data-table-filter-row class="flex min-w-0 flex-wrap items-start gap-2">${toolbar.date?'<div data-range></div><p data-range-err role="alert" class="hidden basis-full px-1 text-[12px] text-red-500"></p>':''}</div>`:''}`;
    if(hasFacets){
      facetHost=document.createElement('div');facetHost.dataset.tableFacets='';facetHost.className='contents';
      (toolbar.filterContainer||bar.querySelector('[data-table-filter-row]')).append(facetHost);
      mountFacets();
    }
    const qIn = bar.querySelector('[data-q]');
    if (qIn) { kitSearchClear(qIn); qIn.addEventListener('input', e => setSearch(e.target.value)); }
    if (toolbar.date) {
      tb.start = toolbar.start || kitIso(); tb.end = toolbar.end || tb.start;
      kitDateRange(bar.querySelector('[data-range]'), { start: tb.start, end: tb.end, endLabel: toolbar.endLabel, maxDays: toolbar.maxDays || 31, errorEl: bar.querySelector('[data-range-err]'), onChange: v => { Object.assign(tb, v); st.page = 1; ui(); } });
    }
  }
  ui();
  return { refresh: ui, setSearch, setRows: r => { data = r; st.page = 1; mountFacets(); ui(); }, filters: () => filt,
    destroy:()=>{clearFacets();facetHost?.remove();tableEvents.abort();closePop();} };
}
// Dialog helpers: <dialog> with a [data-close] button and a click on the backdrop to close
function kitDialog(dlg) {
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  return { open: () => dlg.showModal(), close: () => dlg.close() };
}
// Dark mode: 'light' | 'dark' | 'system' stored in localStorage.theme (same as Kestrel)
function kitTheme(mode) {
  try { localStorage.setItem('theme', mode); } catch {}
  const d = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', d);
  document.documentElement.style.colorScheme = d ? 'dark' : 'light';
}
// Toggle: <button type="button" class="tog" role="switch" aria-checked="true">; a click flips it and fires a bubbling "change" event
document.addEventListener('click', e => {
  const t = e.target.closest('button.tog');
  if (!t || t.disabled) return;
  const on = t.getAttribute('aria-checked') !== 'true';
  t.setAttribute('aria-checked', on);
  t.classList.toggle('off', !on);
  t.dispatchEvent(new Event('change', { bubbles: true }));
});
// Confirmation popup (same look as Kestrel): resolves true on OK, false on cancel/Esc/backdrop.
// tone = 'danger' uses a red button. 'warning', 'info', and 'success' use the accent button. reason = { label, placeholder } adds a required textarea and resolves with its text.
function kitConfirm({ title, desc = '', ok = 'Ya', cancel = 'Batal', tone = 'info', reason = null } = {}) {
  const buttonColor = tone === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-accent hover:bg-accenthover';
  const d = document.createElement('dialog'), id = 'kc' + Math.random().toString(36).slice(2, 8);
  d.setAttribute('role', 'alertdialog');
  d.setAttribute('aria-labelledby', id + 'h');
  d.setAttribute('aria-describedby', id + 'p');
  d.className = 'w-[calc(100vw-24px)] max-w-[420px] p-0 rounded-2xl border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  d.innerHTML = `<form method="dialog" class="p-5" novalidate>
    <h2 id="${id}h" class="text-[15px] font-medium capitalize">${K.esc(title)}</h2>
    <p id="${id}p" class="mt-1 text-[13px] leading-5 text-dim">${K.esc(desc)}</p>
    ${reason ? `<label for="${id}r" class="block mt-4 mb-1.5 text-[12.5px] text-fg">${K.esc(reason.label || 'Alasan')}<span class="text-red-500" aria-hidden="true"> *</span></label><textarea id="${id}r" rows="3" required placeholder="${K.esc(reason.placeholder || 'Tulis alasan')}" class="w-full px-3 py-2 rounded-xl border border-line bg-field outline-none focus:border-line3 placeholder:text-mute resize-y"></textarea>` : ''}
    <div class="mt-5 flex justify-end gap-2">
      <button type="button" data-no class="h-7 px-3 rounded-lg border border-line bg-field text-soft hover:bg-hover">${K.esc(cancel)}</button>
      <button type="submit" data-yes ${reason ? 'disabled' : ''} class="h-7 px-3 rounded-lg text-white font-medium disabled:opacity-40 disabled:pointer-events-none ${buttonColor}">${K.esc(ok)}</button>
    </div></form>`;
  document.body.appendChild(d);
  const r = d.querySelector('textarea'), yes = d.querySelector('[data-yes]');
  r?.addEventListener('input', () => { yes.disabled = !r.value.trim(); });
  return new Promise(res => {
    let settled = false;
    // resolve right on the click; the 'close' event (Esc) is only the fallback, browsers may deliver it late
    const done = v => { if (settled) return; settled = true; if (d.open) d.close(); d.remove(); res(v); };
    d.querySelector('form').addEventListener('submit', e => { e.preventDefault(); done(reason ? r.value.trim() : true); });
    d.querySelector('[data-no]').addEventListener('click', () => done(false));
    d.addEventListener('click', e => { if (e.target === d) done(false); });
    d.addEventListener('close', () => done(false));
    d.showModal();
    (r || d.querySelector('[data-no]')).focus();
  });
}
// File upload: renders a drop zone into el. accept = '.pdf,.jpg', maxMB, multiple. onChange(files) after every change; returns { get, clear }.
function kitUpload(el, { accept = '', maxMB = 5, multiple = false, hint, onChange = () => {} } = {}) {
  let files = [];
  const id = 'ku' + Math.random().toString(36).slice(2, 8);
  const exts = accept.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  el.innerHTML = `<label for="${id}" data-zone class="flex flex-col items-center justify-center gap-1.5 px-4 py-5 rounded-xl border border-dashed border-line2 bg-field text-center cursor-pointer hover:bg-hover focus-within:border-accent">
      <span class="grid place-items-center w-9 h-9 rounded-full bg-accent/10 text-accent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg></span>
      <span><span data-pick class="font-medium text-accent">Pilih file</span> <span class="text-soft">atau tarik ke sini</span></span>
      <span class="text-[12px] text-mute">${K.esc(hint || [exts.map(x => x.replace('.', '').toUpperCase()).join(', '), `maks. ${maxMB} MB`].filter(Boolean).join(' · '))}</span>
      <input id="${id}" type="file" class="sr-only" ${accept ? `accept="${K.esc(accept)}"` : ''} ${multiple ? 'multiple' : ''}>
    </label>
    <p data-err class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>
    <ul data-files class="mt-2 space-y-1.5 empty:hidden"></ul>`;
  const zone = el.querySelector('[data-zone]'), input = el.querySelector('input'), err = el.querySelector('[data-err]'), list = el.querySelector('[data-files]');
  const paint = () => {
    list.innerHTML = files.map((f, i) => `<li class="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-line bg-card"><span class="grid place-items-center shrink-0 w-7 h-7 rounded-md bg-raise text-mute"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg></span><span class="min-w-0 flex-1"><span class="block truncate">${K.esc(f.name)}</span><span class="block text-[12px] text-mute">${size(f.size)}</span></span><button type="button" data-rm="${i}" aria-label="Hapus ${K.esc(f.name)}" title="Hapus" class="grid place-items-center w-7 h-7 rounded-lg text-mute hover:bg-hover hover:text-fg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></li>`).join('');
    el.querySelector('[data-pick]').textContent = !multiple && files.length ? 'Ganti file' : 'Pilih file';
  };
  const add = picked => {
    const bad = [];
    const ok = [...picked].filter(f => {
      const ext = '.' + f.name.split('.').pop().toLowerCase();
      if (exts.length && !exts.includes(ext)) { bad.push(`${f.name}: format tidak didukung.`); return false; }
      if (f.size > maxMB * 1048576) { bad.push(`${f.name}: ukuran lebih dari ${maxMB} MB.`); return false; }
      return true;
    });
    err.textContent = bad.join(' ');
    err.classList.toggle('hidden', !bad.length);
    if (ok.length) files = multiple ? [...files, ...ok] : [ok[0]];
    input.value = '';
    paint(); onChange(files);
  };
  input.addEventListener('change', () => add(input.files));
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('!border-accent', '!bg-accent/5'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('!border-accent', '!bg-accent/5'));
  zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('!border-accent', '!bg-accent/5'); add(e.dataTransfer.files); });
  list.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; files.splice(+b.dataset.rm, 1); paint(); onChange(files); });
  return { get: () => files, clear: () => { files = []; err.classList.add('hidden'); paint(); } };
}
// Tabs: el holds [role=tablist] with [role=tab][aria-controls] buttons and the [role=tabpanel] panels. Styling comes from aria-selected:* classes.
function kitTabs(el, { onChange = () => {} } = {}) {
  const tabs = [...el.querySelectorAll('[role=tab]')];
  const show = tab => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
    onChange(tab);
  };
  el.querySelector('[role=tablist]').addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) show(t); });
  el.querySelector('[role=tablist]').addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (j == null) return;
    e.preventDefault(); const t = tabs[(j + tabs.length) % tabs.length]; show(t); t.focus();
  });
  show(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  return { show: i => show(tabs[i]) };
}
// Dashboard section helpers (Analytics Overview, Shipment Summary, Order Preparation). They return HTML strings.
const kitFmt = n => Number(n).toLocaleString('id-ID');
const kitPct = (n, t) => t ? `${(n / t * 100).toFixed(1).replace('.', ',')}%` : '0%';
// Stat tile: total = the darker "Total" card; dot = a Tailwind bg class for the status dot
function kitTile({ label, value, unit = '', sub = '', dot = '', total = false }) {
  return `<div class="rounded-xl border border-line ${total ? 'bg-active' : 'bg-card'} px-3.5 pt-3 pb-3">
    <div class="flex items-center gap-1.5 text-[12.5px] ${total ? 'text-soft' : 'text-mute'}">${dot ? `<span class="w-1.5 h-1.5 rounded-full ${dot}"></span>` : ''}${K.esc(label)}</div>
    <div class="mt-2.5 text-[22px] leading-none tracking-tight tabular-nums">${kitFmt(value)}${unit ? ` <span class="text-[12.5px] tracking-normal text-mute">${K.esc(unit)}</span>` : ''}</div>
    ${sub ? `<div class="mt-1.5 text-[12.5px] text-dim tabular-nums">${sub}</div>` : ''}
  </div>`;
}
// Progress bar with percentage: n of total
function kitBar(n, total, cls = 'bg-accent') {
  return `<div class="mt-2.5 flex items-center gap-2"><span class="flex-1 h-1.5 rounded-full bg-hover overflow-hidden" role="presentation"><span class="block h-full rounded-full ${cls}" style="width:${total ? Math.min(100, n / total * 100) : 0}%"></span></span><span class="w-11 text-right text-[12.5px] text-dim tabular-nums">${kitPct(n, total)}</span></div>`;
}
// Stage timeline (Shipment Summary): el = <ol class="grid … gap-px bg-line">, stages = [[label, count]]. Arrows between stages show from breakpoint bp.
// An odd number of stages makes the last cell 2 columns wide below bp, so a 2- or 4-column grid has no empty gap (as in Kestrel).
function kitTimeline(el, stages, total, { bp = 'xl', pct = true } = {}) {
  const span = stages.length % 2 ? ` last:col-span-2 ${bp}:last:col-span-1` : '';
  el.innerHTML = stages.map(([l, n], i) => `<li class="relative bg-card px-3.5 pt-3 pb-3${span}">
    ${i ? `<span class="hidden ${bp}:grid absolute z-[1] -left-[8px] top-3 place-items-center w-[15px] h-[15px] rounded-full border border-line bg-card text-mute" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="w-2.5 h-2.5"><path d="m9 18 6-6-6-6"/></svg></span>` : ''}
    <div class="flex items-center gap-1.5 text-[12.5px] text-mute"><span class="tabular-nums text-mute/70">${i + 1}</span>${K.esc(l)}</div>
    <div class="mt-2.5 text-[22px] leading-none tracking-tight tabular-nums">${kitFmt(n)}</div>
    ${pct ? kitBar(n, total) : ''}
  </li>`).join('');
}
// Navbar notifications: btn holds a <span data-dot hidden>; panel is a "hidden fixed z-[60]" popover box.
// items = [{ text, time, source, unread }]; onOpenItem(item) runs when one is clicked (it is marked read first). Returns { add, unread }.
function kitNotif(btn, panel, items, { onOpenItem = () => {} } = {}) {
  panel.innerHTML = `<div class="flex items-center justify-between gap-3 px-2.5 pt-1.5 pb-2"><span class="text-[14px] font-medium">Notifikasi</span><button type="button" data-all class="text-[12.5px] text-accent hover:underline disabled:text-mute disabled:no-underline">Tandai semua dibaca</button></div><div data-list class="max-h-[60vh] overflow-y-auto"></div>`;
  const render = () => {
    const n = items.filter(x => x.unread).length;
    btn.querySelector('[data-dot]').hidden = !n;
    btn.setAttribute('aria-label', n ? `Notifikasi, ${n} belum dibaca` : 'Notifikasi');
    panel.querySelector('[data-all]').disabled = !n;
    panel.querySelector('[data-list]').innerHTML = items.length ? items.map((x, i) => `<button type="button" data-i="${i}" class="w-full flex gap-3 px-2.5 py-2.5 rounded-lg text-left hover:bg-hover"><span class="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 ${x.unread ? 'bg-accent' : ''}" ${x.unread ? 'aria-label="Belum dibaca"' : ''}></span><span class="min-w-0"><span class="block text-[13px] leading-5 ${x.unread ? 'text-fg font-medium' : 'text-dim'}">${K.esc(x.text)}</span><span class="block mt-0.5 text-[12px] text-mute">${K.esc([x.time, x.source].filter(Boolean).join(' · '))}</span></span></button>`).join('') : '<p class="px-2.5 py-6 text-center text-mute">Belum ada notifikasi.</p>';
  };
  const pop = kitPopover(btn, panel);
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (b) { const x = items[+b.dataset.i]; x.unread = false; render(); pop.close(); onOpenItem(x); }
    if (e.target.closest('[data-all]')) { items.forEach(x => { x.unread = false; }); render(); }
  });
  render();
  return { add: x => { items.unshift({ unread: true, ...x }); render(); }, unread: () => items.filter(x => x.unread).length };
}
// Navbar app updates: btn holds a <span data-dot hidden>; panel lists versions; a click opens the release-notes popup.
// versions = [{ v, date, title, unread, items: { new: [], fix: [], ui: [] } }]
function kitUpdates(btn, panel, versions, { name = 'Aplikasi' } = {}) {
  const SEC = [['new', 'Pembaruan', 'bg-accent/15 text-accent'], ['fix', 'Perbaikan Bug', 'bg-amber-500/15 text-amber-700 dark:text-amber-300'], ['ui', 'Penyesuaian Tampilan', 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300']];
  panel.innerHTML = `<div class="flex items-center justify-between gap-3 px-2.5 pt-1.5 pb-2"><span class="text-[14px] font-medium">Update ${K.esc(name)}</span><span class="text-[12px] text-mute">Riwayat pembaruan</span></div><div data-list class="max-h-[60vh] overflow-y-auto"></div>`;
  const d = document.createElement('dialog');
  d.setAttribute('aria-label', `Update ${name}`);
  d.className = 'w-[calc(100vw-24px)] max-w-[760px] max-h-[calc(100vh-48px)] p-0 rounded-2xl border border-line bg-card text-fg shadow-lg backdrop:bg-black/60';
  d.innerHTML = `<div class="flex flex-col max-h-[calc(100vh-48px)]">
    <div class="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-line"><div class="min-w-0"><p class="text-[12px] font-medium tracking-wide text-accent uppercase">Update ${K.esc(name)}</p><h2 data-h class="mt-1 text-[17px] font-medium"></h2><p data-meta class="mt-0.5 text-[12.5px] text-mute"></p></div><button type="button" data-x aria-label="Tutup" class="grid place-items-center w-7 h-7 -mr-1.5 rounded-lg text-mute hover:text-fg hover:bg-hover">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button></div>
    <div class="flex min-h-0 flex-1"><nav data-nav aria-label="Versi" class="hidden sm:block w-48 shrink-0 overflow-y-auto border-r border-line p-2"></nav><div data-body class="min-w-0 flex-1 overflow-y-auto px-5 py-4 space-y-5"></div></div></div>`;
  document.body.appendChild(d);
  const list = () => {
    const n = versions.filter(u => u.unread).length;
    btn.querySelector('[data-dot]').hidden = !n;
    panel.querySelector('[data-list]').innerHTML = versions.map((u, i) => `<button type="button" data-u="${i}" class="w-full flex gap-3 px-2.5 py-2.5 rounded-lg text-left hover:bg-hover"><span class="mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 ${u.unread ? 'bg-accent' : ''}" ${u.unread ? 'aria-label="Belum dibaca"' : ''}></span><span class="min-w-0"><span class="block text-[13px] leading-5 ${u.unread ? 'text-fg font-medium' : 'text-dim'}">Versi ${K.esc(u.v)} · ${K.esc(u.title)}</span><span class="block mt-0.5 text-[12px] text-mute">${K.esc(u.date)} · ${SEC.map(([k, l]) => `${(u.items[k] || []).length} ${l.toLowerCase()}`).join(', ')}</span></span></button>`).join('');
  };
  const show = i => {
    const u = versions[i]; u.unread = false; list();
    d.querySelector('[data-h]').textContent = `Versi ${u.v} · ${u.title}`;
    d.querySelector('[data-meta]').textContent = `Dirilis ${u.date}`;
    d.querySelector('[data-nav]').innerHTML = versions.map((x, j) => `<button type="button" data-v="${j}" ${j === i ? 'aria-current="true"' : ''} class="w-full px-2.5 py-2 rounded-lg text-left ${j === i ? 'bg-hover' : 'hover:bg-hover'}"><span class="block text-[13px] font-medium">Versi ${K.esc(x.v)}</span><span class="block text-[12px] text-mute">${K.esc(x.date)}</span></button>`).join('');
    d.querySelector('[data-body]').innerHTML = SEC.map(([k, l, c]) => (u.items[k] || []).length ? `<section><h3 class="flex items-center gap-2 text-[13px] font-medium"><span class="inline-flex items-center h-5 px-2 rounded-full text-[12px] ${c}">${l}</span><span class="text-mute font-normal tabular-nums">${u.items[k].length}</span></h3><ul class="mt-2 list-disc pl-5 space-y-1.5 text-[13px] leading-5 text-soft marker:text-mute">${u.items[k].map(t => `<li>${K.esc(t)}</li>`).join('')}</ul></section>` : '').join('');
    d.querySelector('[data-body]').scrollTop = 0;
    if (!d.open) d.showModal();
  };
  const pop = kitPopover(btn, panel);
  panel.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) { pop.close(); show(+b.dataset.u); } });
  d.addEventListener('click', e => { const v = e.target.closest('[data-v]'); if (v) show(+v.dataset.v); if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  list();
  return { show };
}
// Dates: values are 'yyyy-mm-dd' strings (local time); shown as dd/mm/yyyy (DESIGN.md §6).
const KIT_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const KIT_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const kitIsoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const kitIso = (days = 0) => { const d = new Date(); d.setDate(d.getDate() + days); return kitIsoOf(d); }; // today + days
const kitDmy = v => v ? v.split('-').reverse().join('/') : '';
const kitDmyShort = iso => {
  if (!iso) return '';
  const [year,month,day] = iso.split('-');
  return `${day ?? '–'}/${month}/${year.slice(-2)}`;
};
const kitFromDmy = s => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || ''); if (!m) return null; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? kitIsoOf(d) : null; };
const KIT_CAL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/></svg>';
// one calendar popup shared by every date field (days / months / years views, like Kestrel)
const kitCal = { el: null, f: null, view: 'days', y: 0, m: 0 };
function kitCalRender() {
  const c = kitCal, sel = c.f.get() || '', today = kitIso();
  const seg = (v, label) => `<button type="button" data-cv="${v}" aria-pressed="${c.view === v}" class="px-1.5 h-8 rounded-lg ${c.view === v ? 'bg-accent/10 text-accent' : 'hover:bg-hover'}">${label}</button>`;
  const nav = (n, d, label) => `<button type="button" data-cn="${n}" aria-label="${label}" class="grid place-items-center w-8 h-8 rounded-lg border border-line bg-field text-soft hover:bg-hover"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5" aria-hidden="true"><path d="${d}"/></svg></button>`;
  let body;
  if (c.view === 'days') {
    const first = new Date(c.y, c.m, 1).getDay(), len = new Date(c.y, c.m + 1, 0).getDate();
    const cells = Array.from({ length: Math.ceil((first + len) / 7) * 7 }, (_, i) => new Date(c.y, c.m, i - first + 1));
    body = `<div class="grid grid-cols-7 gap-0.5 text-center">${KIT_HARI.map(h => `<div class="h-8 leading-8 text-[12px] text-mute">${h}</div>`).join('')}${cells.map(d => {
      const v = kitIsoOf(d), on = v === sel, out = d.getMonth() !== c.m;
      return `<button type="button" data-cd="${v}" aria-pressed="${on}" aria-label="${d.getDate()} ${KIT_BULAN[d.getMonth()]} ${d.getFullYear()}" class="h-9 rounded-lg tabular-nums ${on ? 'bg-accent text-white font-medium' : out ? 'text-mute/70 hover:bg-hover' : 'hover:bg-hover'} ${v === today && !on ? 'ring-1 ring-inset ring-accent/50' : ''}">${d.getDate()}</button>`;
    }).join('')}</div>`;
  } else if (c.view === 'months') {
    body = `<div class="grid grid-cols-3 gap-1">${KIT_BULAN.map((b, i) => `<button type="button" data-cm="${i}" aria-pressed="${i === c.m}" aria-label="${b} ${c.y}" class="h-12 rounded-lg ${i === c.m ? 'bg-accent text-white font-medium' : 'hover:bg-hover'}">${b.slice(0, 3)}</button>`).join('')}</div>`;
  } else {
    const now = new Date().getFullYear();
    body = `<div data-years class="grid grid-cols-3 gap-1 overflow-y-auto pr-1" style="max-height:252px">${Array.from({ length: 41 }, (_, i) => now - 30 + i).map(y => `<button type="button" data-cy="${y}" aria-pressed="${y === c.y}" class="h-10 rounded-lg tabular-nums ${y === c.y ? 'bg-accent text-white font-medium' : 'hover:bg-hover'}">${y}</button>`).join('')}</div>`;
  }
  const unit = c.view === 'months' ? 'tahun' : 'bulan';
  c.el.innerHTML = `<div class="flex items-center justify-between gap-2 mb-2"><div class="flex items-center text-[15px] font-medium">${seg('months', KIT_BULAN[c.m])}<span class="px-0.5 text-mute">/</span>${seg('years', c.y)}</div>${c.view === 'years' ? '' : `<div class="flex gap-1.5">${nav(-1, 'm15 18-6-6 6-6', unit + ' sebelumnya')}${nav(1, 'm9 18 6-6-6-6', unit + ' berikutnya')}</div>`}</div>${body}`;
  const list = c.el.querySelector('[data-years]'), cur = list?.querySelector('[aria-pressed="true"]');
  if (cur) list.scrollTop = cur.offsetTop - list.clientHeight / 2 + cur.offsetHeight / 2;
}
function kitCalPlace() {
  const r = kitCal.f.box.getBoundingClientRect(), el = kitCal.el, w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  el.style.top = Math.max(8, innerHeight - r.bottom - 8 >= h || innerHeight - r.bottom >= r.top ? r.bottom + 4 : r.top - h - 4) + 'px';
}
function kitCalClose(refocus) {
  const c = kitCal; if (!c.f) return;
  c.el.classList.add('hidden'); c.f.calBtn.setAttribute('aria-expanded', 'false');
  if (refocus) c.f.input.focus();
  c.f = null;
}
function kitCalOpen(f) {
  const c = kitCal;
  if (!c.el) {
    c.el = document.createElement('div');
    c.el.setAttribute('role', 'dialog'); c.el.setAttribute('aria-label', 'Pilih tanggal');
    c.el.className = 'fixed z-[60] hidden w-[296px] max-w-[calc(100vw-16px)] max-h-[calc(100dvh-16px)] overflow-y-auto overscroll-contain rounded-[21px] border border-line bg-white dark:bg-raise text-fg p-3 shadow-lg dark:shadow-[0_16px_40px_rgba(0,0,0,0.7),0_4px_12px_rgba(0,0,0,0.5)] text-[13px]';
    c.el.addEventListener('click', e => {
      e.stopPropagation(); // a re-render detaches the target; keep the outside-click handler from closing
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.cd) { c.f.set(d.cd, true); kitCalClose(true); return; }
      if (d.cv) c.view = c.view === d.cv ? 'days' : d.cv;
      else if (d.cn) { if (c.view === 'months') c.y += +d.cn; else { const t = new Date(c.y, c.m + +d.cn, 1); c.y = t.getFullYear(); c.m = t.getMonth(); } }
      else if (d.cm) { c.m = +d.cm; c.view = 'days'; }
      else if (d.cy) { c.y = +d.cy; c.view = 'months'; }
      kitCalRender(); kitCalPlace();
      const focusTarget = d.cv ? c.el.querySelector(`[data-cv="${d.cv}"]`)
        : d.cn ? c.el.querySelector(`[data-cn="${d.cn}"]`)
        : c.view === 'months' ? c.el.querySelector('[data-cm][aria-pressed="true"]')
        : c.el.querySelector(`[data-cd="${kitIsoOf(new Date(c.y,c.m,1))}"]`);
      focusTarget?.focus({preventScroll:true});
    });
    c.el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kitCalClose(true); } });
    document.addEventListener('click', () => kitCalClose(false));
    document.addEventListener('kit:popover', e => { if (e.detail !== c.el) kitCalClose(false); });
    addEventListener('scroll', e => { if (c.f && !c.el.contains(e.target)) kitCalClose(false); }, true);
  }
  kitCalClose(false);
  kitAnnouncePopup(c.el);
  c.f = f;
  (f.box.closest('dialog') || document.body).appendChild(c.el); // inside a modal the calendar must sit in its top layer
  const cur = f.get() || kitIso();
  Object.assign(c, { view: 'days', y: +cur.slice(0, 4), m: +cur.slice(5, 7) - 1 });
  kitCalRender();
  c.el.classList.remove('hidden');
  kitCalPlace();
  f.calBtn.setAttribute('aria-expanded', 'true');
  (c.el.querySelector('[data-cd][aria-pressed="true"]') || c.el.querySelector('[data-cd]')).focus({ preventScroll: true });
}
// Date fields display DD/MM/YY and keep full ISO dates for storage and comparisons.
const KIT_SEG = [[0, 2], [3, 5], [6, 8]], KIT_PH = ['dd', 'mm', 'yy'];
function kitDateField(el, { label = 'Tanggal', prefix = '', value = kitIso(), def = kitIso(), fullYear = false, placeholder = fullYear?'dd/mm/yyyy':'dd/mm/yy', form = false, onChange = () => {} } = {}) {
  let val = value;
  let yearHint = Number((value || def || kitIso()).slice(0,4));
  let seg = 0, fresh = true, extErr = false;
  const format=fullYear?kitDmy:kitDmyShort;
  const segments=fullYear?[[0,2],[3,5],[6,10]]:KIT_SEG;
  const yearLength=fullYear?4:2;
  const placeholders=fullYear?['dd','mm','yyyy']:KIT_PH;
  const p = value ? format(value).split('/') : ['', '', ''];
  el.innerHTML = `<div data-date-box class="ddb cursor-text ${form ? 'w-full !justify-start' : ''}">
    ${prefix ? `<span class="text-mute">${K.esc(prefix)}</span>` : ''}
    <input type="text" inputmode="numeric" placeholder="${K.esc(placeholder)}" maxlength="${fullYear?10:8}" autocomplete="off" aria-label="${K.esc(label)} (${fullYear?'dd/mm/yyyy':'dd/mm/yy'})" class="${form ? 'flex-1 min-w-0' : fullYear?'w-[88px]':'w-[70px]'} bg-transparent outline-none text-fg tabular-nums placeholder:text-mute">
    <button type="button" data-x class="kit-date-reset grid place-items-center w-5 h-5 shrink-0 rounded text-mute hover:text-fg" hidden aria-label="Kembalikan ${K.esc(label.toLowerCase())} ke default" title="Kembalikan ke default">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>
    <button type="button" data-cal class="grid place-items-center w-5 h-5 shrink-0 -mr-1 rounded text-mute hover:text-fg" aria-label="Buka kalender ${K.esc(label.toLowerCase())}" aria-haspopup="dialog" aria-expanded="false">${KIT_CAL_ICON}</button>
  </div>`;
  const box = el.querySelector('[data-date-box]'), input = el.querySelector('input');
  const reset = el.querySelector('[data-x]'), calBtn = el.querySelector('[data-cal]');
  const text = () => p.every(v => !v) ? '' : p.map((v,i)=>v ? (i===2&&fullYear?v:v.padStart(2,'0')) : placeholders[i]).join('/');
  const show = (select = false) => {
    input.value = text();
    reset.hidden = input.value === format(def) && val === def;
    box.classList.toggle('!border-red-500', val === null || extErr);
    if (select && document.activeElement === input && input.value) input.setSelectionRange(...segments[seg]);
  };
  const commit = () => {
    let next = null;
    if (p.every(part=>!part)) next = '';
    else if (p[0] && p[1] && p[2].length === yearLength) {
      const year = fullYear?Number(p[2]):Number(p[2]) + 100 * Math.round((yearHint - Number(p[2])) / 100);
      next = kitFromDmy(`${p[0].padStart(2,'0')}/${p[1].padStart(2,'0')}/${year}`);
    }
    if (next !== val) {
      val = next;
      onChange(val);
    }
  };
  const f = {
    box, input, calBtn,
    get: () => val,
    set(v, fire) {
      val = v;
      if (v) yearHint = Number(v.slice(0,4));
      p.splice(0,3,...(v ? format(v).split('/') : ['', '', '']));
      seg = 0;
      fresh = true;
      show();
      if (fire) onChange(val);
    },
    setError(on) {
      extErr = !!on;
      box.classList.toggle('!border-red-500', val === null || extErr);
    }
  };
  const allSelected = () => input.value && input.selectionStart === 0 && input.selectionEnd === input.value.length;
  function digit(key) {
    if (allSelected()) { p.fill(''); seg = 0; fresh = true; }
    const part = (fresh ? '' : p[seg]) + key;
    p[seg] = part;
    fresh = false;
    if (part.length === (seg===2?yearLength:2) || (seg === 0 && +part > 3) || (seg === 1 && +part > 1)) {
      p[seg] = part.padStart(2,'0');
      seg = Math.min(2,seg+1);
      fresh = true;
    }
    commit(); show(true);
  }
  function erase(backwards) {
    if (allSelected()) { p.fill(''); seg = 0; }
    else {
      if (!p[seg] && backwards && seg > 0) seg--;
      p[seg] = '';
    }
    fresh = true;
    commit(); show(true);
  }
  function readDigits(value) {
    const digits = value.replace(/\D/g,'');
    if (digits.length === 8) yearHint = Number(digits.slice(4));
    p.splice(0,3,digits.slice(0,2),digits.slice(2,4),fullYear?digits.slice(4,8):digits.length === 8 ? digits.slice(6) : digits.slice(4,6));
    seg = Math.min(2,Math.floor(digits.length/2));
    fresh = true;
    commit(); show(true);
  }
  box.addEventListener('click', event=>{if(!event.target.closest('input,button'))input.focus()});
  input.addEventListener('focus',()=>{seg=0;fresh=true;show(true)});
  input.addEventListener('click',()=>{
    seg = !input.value || input.selectionStart <= 2 ? 0 : input.selectionStart <= 5 ? 1 : 2;
    fresh = true; show(true);
  });
  input.addEventListener('blur',()=>{commit();show()});
  input.addEventListener('keydown', event=>{
    const key = event.key;
    if (event.altKey && key === 'ArrowDown') { event.preventDefault(); kitCalOpen(f); return; }
    if (event.ctrlKey || event.metaKey || event.altKey || ['Tab','Enter','Escape','Shift'].includes(key)) return;
    event.preventDefault();
    if (/^\d$/.test(key)) digit(key);
    else if (key === 'Backspace' || key === 'Delete') erase(key === 'Backspace');
    else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      seg = Math.max(0,Math.min(2,seg + (key === 'ArrowLeft' ? -1 : 1)));
      fresh = true; show(true);
    }
  });
  input.addEventListener('beforeinput', event=>{
    if (event.inputType === 'insertText') {
      event.preventDefault();
      if (/^\d$/.test(event.data ?? '')) digit(event.data);
      else if (/^[\d/]+$/.test(event.data??'') && /^\d{6,8}$/.test(event.data.replace(/\//g,''))) readDigits(event.data);
    } else if (event.inputType === 'deleteContentBackward' || event.inputType === 'deleteContentForward') {
      event.preventDefault();
      erase(event.inputType === 'deleteContentBackward');
    }
  });
  input.addEventListener('paste', event=>{
    event.preventDefault();
    readDigits(event.clipboardData.getData('text'));
  });
  input.addEventListener('input',()=>readDigits(input.value));
  reset.addEventListener('click',()=>{f.set(def,true);input.focus()});
  calBtn.addEventListener('click', event=>{
    event.stopPropagation();
    kitCal.f === f ? kitCalClose(true) : kitCalOpen(f);
  });
  show();
  return f;
}
// Date range "Mulai – Sampai" (table toolbar standard, as Kestrel). Default today – today. Error texts are the Kestrel ones;
// they show in errorEl (e.g. a line under the whole toolbar) or under the fields. onChange({ start, end, error }). Returns { get, set }.
function kitDateRange(el, { start = kitIso(), end = start, def = [kitIso(), kitIso()], maxDays = 31, label = 'Tanggal', endLabel = 'Sampai', errorEl = null, onChange = () => {} } = {}) {
  el.innerHTML = `<div class="flex flex-wrap items-center gap-2"><span data-s></span><span data-e></span></div>${errorEl ? '' : '<p data-err class="hidden mt-1 text-[12px] text-red-500" role="alert"></p>'}`;
  const err = errorEl || el.querySelector('[data-err]');
  const check = () => {
    const s = a.get(), e = b.get();
    const n = s && e ? Math.round((new Date(e + 'T00:00') - new Date(s + 'T00:00')) / 864e5) + 1 : 0;
    const msg = s === null || e === null ? 'Tanggal tidak valid. Gunakan format dd/mm/yyyy.' : !s || !e ? 'Isi tanggal mulai dan sampai.' : s > e ? 'Tanggal sampai tidak boleh sebelum tanggal mulai.' : n > maxDays ? `Rentang maksimal ${maxDays} hari.` : '';
    err.textContent = msg; err.classList.toggle('hidden', !msg);
    a.setError(msg); b.setError(msg);
    onChange({ start: s, end: e, error: msg });
  };
  const a = kitDateField(el.querySelector('[data-s]'), { label: `${label} mulai`, prefix: 'Mulai', value: start, def: def[0], fullYear:true,onChange: check });
  const b = kitDateField(el.querySelector('[data-e]'), { label: `${label} ${endLabel.toLowerCase()}`, prefix: endLabel, value: end, def: def[1], fullYear:true,onChange: check });
  check(); // validate the starting range too, so a bad default shows right away
  return { get: () => ({ start: a.get(), end: b.get() }), set: (s, e) => { a.set(s); b.set(e); check(); } };
}
// Period text for a header meta: "Hari ini", one date, or a range.
const kitPeriod = (s, e) => s === kitIso() && e === s ? 'Hari ini' : s === e ? kitDmy(s) : `${kitDmy(s)} – ${kitDmy(e)}`;
// Multi-select with chips: each chosen item becomes a chip inside the field with a red x to remove it. Typing filters the list,
// Enter picks the first match, Backspace in an empty field removes the last chip. opts = [[value, label]]. Returns { get, set }.
function kitTagSelect(el, opts, { selected = [], placeholder = 'Pilih', label = 'Pilihan', onChange = () => {} } = {}) {
  let sel = [...selected];
  const id = 'kt' + Math.random().toString(36).slice(2, 8), name = v => opts.find(o => o[0] === v)?.[1] ?? v;
  el.innerHTML = `<div data-box class="relative flex flex-wrap items-center gap-1.5 min-h-9 w-full pl-2 pr-8 py-[5px] rounded-xl border border-line bg-field cursor-text focus-within:border-line3">
      <span data-chips class="contents"></span>
      <input data-q type="text" role="combobox" aria-expanded="false" aria-controls="${id}" aria-autocomplete="list" aria-label="${K.esc(label)}" autocomplete="off" class="flex-1 min-w-[48px] h-6 px-1 bg-transparent outline-none text-fg placeholder:text-mute">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-mute pointer-events-none" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>
    </div>`;
  const box = el.querySelector('[data-box]'), chipsEl = el.querySelector('[data-chips]'), q = el.querySelector('[data-q]');
  const menu = document.createElement('div');
  menu.id = id; menu.setAttribute('role', 'listbox'); menu.setAttribute('aria-multiselectable', 'true');
  menu.className = 'hidden fixed z-50 max-h-[60vh] overflow-y-auto p-1.5 rounded-lg border border-line bg-white dark:bg-raise text-fg shadow-lg text-[13px]';
  (el.closest('dialog') || document.body).appendChild(menu); // inside a modal the list must live in the dialog (top layer)
  const isOpen = () => !menu.classList.contains('hidden');
  const chips = () => {
    chipsEl.innerHTML = sel.map((v, i) => `<span class="inline-flex items-center gap-1 max-w-full h-6 pl-2 pr-0.5 rounded-md border border-line bg-raise text-[12.5px] font-medium text-fg"><span class="truncate">${K.esc(name(v))}</span><button type="button" data-rm="${i}" aria-label="Hapus ${K.esc(name(v))}" title="Hapus" class="grid place-items-center shrink-0 w-5 h-5 rounded text-red-500 hover:bg-red-500/10">${KIT_X}</button></span>`).join('');
    q.placeholder = sel.length ? '' : placeholder;
  };
  const list = () => {
    const s = q.value.trim().toLowerCase(), vis = opts.filter(([, l]) => l.toLowerCase().includes(s));
    menu.innerHTML = vis.length ? vis.map(([v, l]) => { const on = sel.includes(v); return `<button type="button" role="option" aria-selected="${on}" data-v="${opts.findIndex(o => o[0] === v)}" class="w-full flex items-center gap-2 h-7 px-2 rounded-md text-left text-soft hover:bg-hover hover:text-fg"><span class="grid place-items-center shrink-0 w-3.5 h-3.5 rounded-[4px] border ${on ? 'bg-accent border-accent text-white' : 'border-line2'}">${on ? KIT_CHECK.replace('w-3.5 h-3.5', 'w-2.5 h-2.5') : ''}</span><span class="truncate">${K.esc(l)}</span></button>`; }).join('') : '<p class="px-2 py-3 text-center text-mute">Tidak ada pilihan yang cocok.</p>';
    if (s) menu.querySelectorAll('[role=option]').forEach(option => kitMark(option, s));
  };
  const place = () => { const r = box.getBoundingClientRect(); Object.assign(menu.style, { top: r.bottom + 4 + 'px', left: r.left + 'px', width: r.width + 'px' }); };
  const open = () => { kitAnnouncePopup(menu); list(); menu.classList.remove('hidden'); place(); q.setAttribute('aria-expanded', 'true'); };
  const close = () => { menu.classList.add('hidden'); q.setAttribute('aria-expanded', 'false'); };
  const change = () => { chips(); if (isOpen()) { list(); place(); } onChange(sel); };
  const toggle = v => { sel = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v]; q.value = ''; change(); };
  box.addEventListener('click', e => {
    e.stopPropagation();
    const rm = e.target.closest('[data-rm]');
    if (rm) { sel.splice(+rm.dataset.rm, 1); change(); q.focus(); return; }
    q.focus(); if (!isOpen()) open();
  });
  q.addEventListener('input', () => { if (!isOpen()) open(); else { list(); } });
  q.addEventListener('keydown', e => {
    if (e.key === 'Backspace' && !q.value && sel.length) { sel.pop(); change(); }
    else if (e.key === 'Enter') { e.preventDefault(); const first = menu.querySelector('[data-v]'); if (isOpen() && first) toggle(opts[+first.dataset.v][0]); }
    else if (e.key === 'Escape' && isOpen()) { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (!isOpen()) open(); menu.querySelector('[data-v]')?.focus(); }
  });
  menu.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-v]'); if (b) { toggle(opts[+b.dataset.v][0]); q.focus(); } });
  menu.addEventListener('keydown', e => {
    const items = [...menu.querySelectorAll('[data-v]')], i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (items[i + (e.key === 'ArrowDown' ? 1 : -1)] || (e.key === 'ArrowUp' ? q : items[i]))?.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); q.focus(); }
  });
  document.addEventListener('click', e => { if (!el.contains(e.target) && !menu.contains(e.target)) close(); });
  document.addEventListener('kit:popover', e => { if (e.detail !== menu) close(); });
  addEventListener('scroll', e => { if (isOpen() && !menu.contains(e.target)) close(); }, true);
  chips();
  return { get: () => sel, set: v => { sel = [...v]; q.value = ''; change(); }, setError: on => box.classList.toggle('!border-red-500', !!on) };
}
// File field: one file in a field-sized box (button "Pilih file" + name + red x), for forms where a large drop zone is too much.
// accept = '.pdf,.jpg', maxMB. onChange(file | null). Returns { get, clear, setError }.
function kitFileField(el, { accept = '', maxMB = 5, label = 'File', placeholder = 'Belum ada file dipilih', onChange = () => {} } = {}) {
  let file = null;
  const id = 'kf' + Math.random().toString(36).slice(2, 8);
  const exts = accept.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const size = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  el.innerHTML = `<div class="flex items-center gap-2">
    <div data-box class="flex min-w-0 flex-1 items-center gap-2 h-7 pl-3 pr-2 rounded-lg border border-line bg-field focus-within:border-line3">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0 text-mute" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
      <span data-name class="flex-1 min-w-0 truncate text-mute">${K.esc(placeholder)}</span>
      <button type="button" data-rm aria-label="Hapus file" title="Hapus file" class="hidden grid place-items-center shrink-0 w-6 h-6 rounded-md text-red-500 hover:bg-red-500/10">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>
    </div>
    <button type="button" data-pick-file class="${KIT_BTN.secondary} shrink-0 whitespace-nowrap" aria-label="Pilih file untuk ${K.esc(label)}">Pilih file</button>
    <input id="${id}" type="file" tabindex="-1" class="sr-only" ${accept ? `accept="${K.esc(accept)}"` : ''} aria-label="${K.esc(label)}">
    </div>
    <p data-hint class="mt-1 text-[12px] text-mute">${K.esc([exts.map(x => x.replace('.', '').toUpperCase()).join(', '), `maks. ${maxMB} MB`].filter(Boolean).join(' · '))}</p>`;
  const box = el.querySelector('[data-box]'), input = el.querySelector('input'), nameEl = el.querySelector('[data-name]'), rm = el.querySelector('[data-rm]'), hint = el.querySelector('[data-hint]');
  const pickButton = el.querySelector('[data-pick-file]');
  const hintText = hint.textContent;
  const paint = (err = '') => {
    nameEl.innerHTML = file ? `<span class="text-fg">${K.esc(file.name)}</span> <span class="text-mute">· ${size(file.size)}</span>` : K.esc(placeholder);
    nameEl.classList.toggle('text-mute', !file);
    rm.classList.toggle('hidden', !file); // a class, not the hidden attribute: .grid would override it
    hint.textContent = err || hintText;
    hint.classList.toggle('text-red-500', !!err); hint.classList.toggle('text-mute', !err);
    box.classList.toggle('!border-red-500', !!err);
  };
  const pick = f => {
    if (!f) return;
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    const err = exts.length && !exts.includes(ext) ? `${f.name}: format tidak didukung.` : f.size > maxMB * 1048576 ? `${f.name}: ukuran lebih dari ${maxMB} MB.` : '';
    if (!err) { file = f; onChange(file); }
    input.value = ''; paint(err);
  };
  pickButton.addEventListener('click', () => input.click());
  input.addEventListener('change', () => pick(input.files[0]));
  box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('!border-accent'); });
  box.addEventListener('dragleave', () => box.classList.remove('!border-accent'));
  box.addEventListener('drop', e => { e.preventDefault(); box.classList.remove('!border-accent'); pick(e.dataTransfer.files[0]); });
  rm.addEventListener('click', () => { file = null; paint(); onChange(null); pickButton.focus(); });
  return { get: () => file, clear: () => { file = null; paint(); }, setError: msg => paint(msg) };
}
// Search clear (x), as in Kestrel: put after a search input; shown only while it has text (kit.css), a click empties it,
// re-runs its own filter (input event) and focuses it. Runs for every input[type=search] on the page at load; call it for search fields added later.
function kitSearchClear(input, { label = 'pencarian', inset = false } = {}) {
  if (input.dataset.kitClear) return;
  input.dataset.kitClear = '1';
  if (!input.placeholder) input.placeholder = ' '; // the x hides via :placeholder-shown
  input.insertAdjacentHTML('afterend', `<button type="button" class="in-clear shrink-0 place-items-center w-5 h-5 rounded text-mute hover:text-fg hover:bg-hover ${inset ? 'absolute right-2 top-1/2 -translate-y-1/2' : '-mr-1'}" aria-label="Hapus isi ${K.esc(label)}" title="Hapus">${KIT_X.replace('w-3 h-3', 'w-3.5 h-3.5')}</button>`);
  const clear = input.nextElementSibling;
  if (inset) {
    input.classList.add('!pr-8');
    const sync = () => { clear.hidden = !input.value; };
    input.addEventListener('input', sync);
    sync();
  }
  clear.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });
}
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('input[type=search]').forEach(kitSearchClear));
// Search hit highlight (as Kestrel hl()): wraps each case-insensitive match of q in the text of el (skips svg) in <mark>.
function kitMark(el, q) {
  el.querySelectorAll('mark.kit-search-hit').forEach(mark => {
    const parent = mark.parentNode;
    mark.replaceWith(mark.textContent);
    parent.normalize();
  });
  q = (q || '').trim().toLowerCase();
  if (!q) return;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg, mark, script') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = [];
  while (walk.nextNode()) if (walk.currentNode.nodeValue.toLowerCase().includes(q)) nodes.push(walk.currentNode);
  nodes.forEach(n => {
    const t = n.nodeValue, low = t.toLowerCase(), frag = document.createDocumentFragment();
    let i = 0, j;
    while ((j = low.indexOf(q, i)) !== -1) {
      frag.append(t.slice(i, j));
      const m = document.createElement('mark'); m.className = 'kit-search-hit'; m.textContent = t.slice(j, j + q.length); frag.append(m);
      i = j + q.length;
    }
    frag.append(t.slice(i));
    n.replaceWith(frag);
  });
}
