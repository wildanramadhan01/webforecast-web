const navIco = item => `<span data-nav-icon class="grid place-items-center w-5 h-5 shrink-0 rounded">${pageIcon(item,'w-3 h-3')}</span>`;
const navItem = n => ({
  label:n.t, icon:navIco(n),
  href:n.id && hrefFor(n.id), children:n.sub?.map(navItem)
});
const sidebar = document.getElementById('side');
const sidebarMenu = document.getElementById('nav');
const sidebarToggle = document.getElementById('collapseNav');
kitSidebar(sidebarMenu,MENU.map(n=>({
  label:n.g||'', items:(n.items||[n]).map(navItem)
})),hrefFor(PAGE_ID));
document.querySelector('#nav [aria-current]')?.scrollIntoView({block:'nearest'});

const root=document.documentElement;
const desktop=matchMedia('(min-width:1024px)');
const railTooltip = document.createElement('div');
railTooltip.className = 'rail-tooltip';
railTooltip.hidden = true;
railTooltip.setAttribute('aria-hidden', 'true');
document.body.append(railTooltip);
const railItems = sidebarMenu.querySelectorAll('a[title], [data-parent][title]');
let railTooltipItem;
function hideRailTooltip() {
  railTooltip.hidden = true;
  railTooltipItem = null;
}
function showRailTooltip(item) {
  if (!sidebar.classList.contains('kit-rail')) return;
  const {right, top, height} = item.getBoundingClientRect();
  railTooltip.textContent = item.getAttribute('aria-label');
  railTooltip.style.left = `${right + 8}px`;
  railTooltip.style.top = `${top}px`;
  railTooltip.style.height = `${height}px`;
  railTooltip.hidden = false;
  railTooltipItem = item;
}
railItems.forEach(item => {
  item.setAttribute('aria-label', item.title);
  item.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') showRailTooltip(item);
  });
  item.addEventListener('focus', () => showRailTooltip(item));
  ['pointerleave', 'blur'].forEach(event => item.addEventListener(event, () => {
    if (railTooltipItem === item) hideRailTooltip();
  }));
});
sidebarMenu.addEventListener('scroll', hideRailTooltip, true);
sidebarMenu.addEventListener('keydown', e => {
  if (e.key === 'Escape') hideRailTooltip();
});
window.addEventListener('resize', hideRailTooltip);
function collapseNav(collapsed, persist=true){
  root.classList.toggle('nav-collapsed',collapsed);
  const rail = desktop.matches && collapsed;
  sidebar.classList.toggle('kit-rail', rail);
  hideRailTooltip();
  railItems.forEach(item => {
    if (rail) item.removeAttribute('title');
    else item.title = item.getAttribute('aria-label');
  });
  const label = collapsed ? 'Lebarkan sidebar' : 'Ringkas sidebar';
  sidebarToggle.setAttribute('aria-expanded', !collapsed);
  sidebarToggle.setAttribute('aria-label', label);
  sidebarToggle.title = label;
  if(!persist)return;
  try{localStorage.navCollapsed=collapsed?'1':'0'}catch{}
}
sidebarMenu.addEventListener('click', e => {
  const parent = e.target.closest('[data-parent]');
  if (!parent || !sidebar.classList.contains('kit-rail')) return;
  collapseNav(false);
  // Keep the active submenu open when its icon is clicked from the collapsed sidebar.
  if (parent.getAttribute('aria-expanded') === 'true') e.stopPropagation();
}, true);

const roleSwitch = document.getElementById('roleSwitch');
const roleOptions = document.getElementById('roleOptions');
const rolePopup = kitPopover(roleSwitch, roleOptions, {
  align: 'left',
  onOpen() {
    roleOptions.style.top = `${Math.max(8, roleSwitch.getBoundingClientRect().top - roleOptions.offsetHeight - 6)}px`;
    roleOptions.querySelector('[aria-pressed=true]')?.focus();
  }
});
function selectRole(role) {
  const selected = role === 'Region' ? 'Region' : 'Pusat';
  document.body.dataset.role = selected;
  document.getElementById('roleLabel').textContent = 'Role ' + selected;
  document.getElementById('profileRole').textContent = 'Fungsi Retail · ' + selected;
  roleSwitch.setAttribute('aria-label', 'Ganti role. Role aktif: ' + selected);
  roleSwitch.title = 'Role ' + selected;
  roleOptions.querySelectorAll('[data-role-option]').forEach(button => {
    const active = button.dataset.roleOption === selected;
    button.setAttribute('aria-pressed', String(active));
    button.querySelector('[data-role-check]').hidden = !active;
  });
}
selectRole(APP_ROLE);
roleOptions.addEventListener('click', event => {
  const option = event.target.closest('[data-role-option]');
  if (!option) return;
  rolePopup.close();
  roleSwitch.focus();
  const role = option.dataset.roleOption;
  if (role === APP_ROLE) return;
  try { localStorage.setItem('forecastRole', role); }
  catch { kitToast('Role tidak dapat disimpan. Aktifkan penyimpanan browser.'); return; }
  location.reload();
});

const palette=document.getElementById('palette');
const query=document.getElementById('q');
const results=document.getElementById('results');
const commands=[
  ...Object.values(PAGES).map(p=>({label:p.t,group:p.trail.join(' / '),id:p.id,i:p.i,run:()=>location.assign(hrefFor(p.id))})),
  ...['Terang','Gelap','Ikuti sistem'].map((label,i)=>({label,i:'theme',group:'Tema',run:()=>changeTheme(['light','dark','system'][i])}))
];
let matches=[], activeIndex=0;
function highlight(index){
  if(!matches.length)return;
  results.children[activeIndex]?.setAttribute('aria-selected','false');
  activeIndex=(index+matches.length)%matches.length;
  const item=results.children[activeIndex];
  item.setAttribute('aria-selected','true');
  query.setAttribute('aria-activedescendant',item.id);
  item.scrollIntoView({block:'nearest'});
}
function searchCommands(){
  const term=query.value.trim().toLowerCase();
  matches=commands.filter(c=>(c.group+' '+c.label).toLowerCase().includes(term));
  query.removeAttribute('aria-activedescendant');
  results.innerHTML=matches.map((c,i)=>`<div role="option" id="cmd-${i}" data-index="${i}" class="flex items-center gap-3 px-3 min-h-8 rounded-lg cursor-pointer aria-selected:bg-hover">
    ${pageIcon(c)}<span>${K.esc(c.label)}</span><small class="ml-auto text-right text-mute">${K.esc(c.group)}</small></div>`).join('')||'<p class="text-center text-mute py-8">Menu tidak ditemukan</p>';
  if (term) results.querySelectorAll('[role=option]').forEach(option => kitMark(option, term));
  highlight(0);
}
function openCommands(){
  if(palette.open){palette.close();return}
  setNav(false);
  query.value='';
  palette.showModal();
  query.focus();
  searchCommands();
}
function runCommand(index){
  if(!matches[index])return;
  palette.close();
  matches[index].run();
}
query.oninput=searchCommands;
results.onpointermove=e=>{
  const option=e.target.closest('[data-index]');
  if(option && +option.dataset.index!==activeIndex)highlight(+option.dataset.index);
};
results.onclick=e=>runCommand(e.target.closest('[data-index]')?.dataset.index);
palette.onclick=e=>{if(e.target===palette)palette.close()};
document.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=openCommands);
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]:not(#palette)'))return;
  const mod=e.ctrlKey||e.metaKey;
  if((mod&&e.key.toLowerCase()==='k')||(e.key==='/'&&!e.target.matches('input,textarea,select'))){
    e.preventDefault();openCommands();return;
  }
  if(palette.open){
    if(['ArrowUp','ArrowDown','Tab','Enter'].includes(e.key))e.preventDefault();
    if(e.key==='ArrowDown')highlight(activeIndex+1);
    if(e.key==='ArrowUp')highlight(activeIndex-1);
    if(e.key==='Enter')runCommand(activeIndex);
  }else if(mod&&e.key==='\\'&&desktop.matches){
    e.preventDefault();collapseNav(!root.classList.contains('nav-collapsed'));
  }
});
