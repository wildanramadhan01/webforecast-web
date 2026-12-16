/* Kerangka aplikasi (gaya Kestrel dari kit/): sidebar, topbar, area konten. Dipakai semua file halaman lewat <body data-page="id">. */
const PAGE_ID = document.body.dataset.page || 'home';
const IN_PAGES = location.pathname.includes('/pages/');
/* Tautan antar halaman: dari index.html -> pages/x.html, dari dalam pages/ -> x.html. Beranda tetap index.html. */
const hrefFor = id => id==='home'
  ? (IN_PAGES ? '../index.html' : 'index.html')
  : (IN_PAGES ? '' : 'pages/') + id + '.html';
const ico = (d,c='w-3.5 h-3.5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${c} shrink-0" aria-hidden="true"><path d="${d}"/></svg>`;
const BTN = KIT_BTN; // primary | secondary | ghost | danger (kit.js)

const pageIcons={
  home:'LayoutDashboard', 'commit-m2':'ClipboardCheck', 'commit-m1':'ClipboardList',
  'cs-region':'MapPinned', 'cs-pusat':'Building2', 'fd-actual':'ChartColumn', 'fd-file':'FileSpreadsheet',
  'in-day':'CalendarDays', 'in-m1':'CalendarCheck', 'in-m2':'CalendarPlus',
  'md-pm':'Network', 'md-p':'Workflow', 'md-ship':'Truck', 'md-mat':'Package',
  'md-time':'Clock', 'md-dep':'Warehouse', 'md-map':'Waypoints', 'md-work':'CalendarDays',
  'r-acc':'Target', 'r-chk':'ListChecks', 'r-chart':'ChartLine', 'r-cmp':'GitCompare', 'r-sup':'Workflow',
  bars:'ChartColumn', table:'Table2', edit:'PencilLine', book:'BookOpen', list:'List', theme:'SunMoon'
};
function pageIcon(item,size='w-3.5 h-3.5'){
  const icons=window.lucide?.icons;
  const icon=icons?.[pageIcons[item.id]||pageIcons[item.i]||'Table2'];
  if(!icon)return ico(ICON[item.i]||ICON.file,size);
  const svg=lucide.createElement(icon);
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('class',size+' shrink-0');
  return svg.outerHTML;
}
const panelIcon=ico('M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M9 3v18');
const menuSearchIcon=ico('M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z','w-4 h-4');
const brand=`<span class="flex items-center gap-2 text-[14px] font-medium"><span class="grid place-items-center w-5 h-5 rounded-md bg-blue-500 text-white">${ico('M3 17l6-6 4 4 8-9M15 6h6v6','w-3 h-3')}</span>Forecast System</span>`;
const themeHTML=`    <button id="themeBtn" type="button" class="grid place-items-center w-7 h-7 rounded-lg border border-line bg-field text-mute hover:text-fg hover:bg-hover" aria-label="Ganti tema terang/gelap" title="Tema">
      <span class="dark:hidden">${ico('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z')}</span><span class="hidden dark:block">${ico('M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z')}</span>
    </button>
`;
document.body.className='font-sans text-fg bg-bg antialiased min-h-screen';
document.body.insertAdjacentHTML('afterbegin',`
<aside id="side" class="fixed inset-y-0 left-0 z-50 w-[var(--nav-w)] flex flex-col bg-side border-r border-line" aria-label="Navigasi utama">
  <div class="flex items-center justify-between pl-5 pr-3.5 pt-3.5">
    <a href="${hrefFor('home')}">${brand}</a>
    <button id="closeNav" class="lg:hidden p-1.5 rounded-md hover:bg-hover" aria-label="Tutup menu">${ico('M18 6 6 18M6 6l12 12')}</button>
    <button id="collapseNav" class="hidden lg:grid place-items-center w-6 h-6 -mr-1 rounded-md text-mute hover:bg-hover hover:text-fg" title="Sembunyikan menu (Ctrl + \)" aria-controls="side">${panelIcon}</button>
  </div>
  <div class="px-2.5 mt-3"><button data-jump class="w-full flex items-center gap-2.5 h-8 pl-2.5 pr-1.5 rounded-md bg-raise border border-line text-mute hover:text-fg">
    <span class="grid place-items-center w-5">${menuSearchIcon}</span>Cari menu…
  </button></div>
  <div id="nav" class="flex-1 min-h-0"></div>
  <footer class="flex items-center justify-between pl-5 pr-3.5 h-11 shrink-0 border-t border-line">
    <span class="text-mute text-[12px]">Retail · Prototipe</span>
  </footer>
</aside>
<div id="scrim" class="fixed inset-0 z-40 bg-black/60 lg:hidden"></div>
<div id="workspace" class="lg:pl-[var(--nav-w)]">
<header class="sticky top-0 z-30 flex items-center justify-between bg-side/95 backdrop-blur border-b border-line px-3 sm:px-4 lg:px-5 h-12 gap-2">
  <button id="menuBtn" class="lg:hidden p-2 -ml-2 rounded-lg hover:bg-hover" aria-label="Buka menu" aria-controls="side">${panelIcon}</button>
  <button id="expandNav" class="hidden place-items-center w-7 h-7 -ml-1 rounded-lg text-mute hover:bg-hover hover:text-fg" title="Tampilkan menu (Ctrl + \\)" aria-controls="side">${panelIcon}</button>
  <div class="min-w-0 flex-1 lg:hidden">${brand}</div>
  <button data-jump class="lg:hidden p-2 rounded-lg hover:bg-hover" aria-label="Cari menu">${menuSearchIcon}</button>
  <div class="ml-auto flex shrink-0 items-center gap-2">
    ${themeHTML}
    <div id="profileMenu" class="relative shrink-0">
      <button id="profileBtn" type="button" class="grid place-items-center w-7 h-7 rounded-full bg-accent text-white text-[11px] font-semibold hover:ring-2 hover:ring-accent/30 focus-visible:ring-2 focus-visible:ring-accent/40" aria-label="Menu profil" aria-expanded="false" aria-controls="profilePopup"><span aria-hidden="true">R9</span></button>
      <div id="profilePopup" hidden class="profile-popup absolute right-0 top-full mt-2 w-[204px] rounded-2xl border border-line bg-card text-fg shadow-lg p-1.5">
        <div class="flex items-center gap-3 px-3 py-2.5 border-b border-line">
          <span class="grid place-items-center shrink-0 w-10 h-10 rounded-full bg-accent text-white text-[14px] font-semibold" aria-hidden="true">R9</span>
          <div class="min-w-0"><div class="font-medium text-[14px]">retail9</div><div class="text-[12px] text-mute">Fungsi Retail</div></div>
        </div>
        <div class="pt-1.5"><button type="button" id="profileLogout" class="profile-item text-red-500">${ico('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9')}Keluar</button></div>
      </div>
    </div>
  </div>
</header>
  <main id="content" class="px-3 sm:px-4 lg:px-5 py-3 lg:py-4 max-w-[1500px] mx-auto outline-none" tabindex="-1"></main>
</div>
<dialog id="palette" aria-label="Cari menu" class="mx-auto mt-[12vh] p-0 w-[calc(100%-32px)] max-w-xl rounded-2xl border border-line bg-card text-fg shadow-lg backdrop:bg-black/60">
  <label class="flex items-center gap-3 px-4 h-12 border-b border-line text-mute">
    ${menuSearchIcon}
    <input id="q" type="search" aria-label="Cari menu atau tema" placeholder="Cari halaman atau tema" class="bg-transparent outline-none text-fg min-w-0 flex-1" autocomplete="off" role="combobox" aria-controls="results" aria-expanded="true">
  </label>
  <div id="results" role="listbox" class="max-h-[50vh] overflow-y-auto p-2 text-[13px]"></div>
</dialog>`);
