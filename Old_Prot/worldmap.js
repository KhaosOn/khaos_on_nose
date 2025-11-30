// World Map - Resource-based District Tiles (editable inline)
// Listen for global refresh broadcasts so the map reloads when demo resets occur elsewhere
(function(){
  const PAGE_ID = 'worldmap-' + Math.random().toString(36).slice(2);
  const REFRESH_KEY = 'rt.refresh';
  function onRefreshMessage(msg){ try{ if (!msg || (msg.source||'').startsWith('worldmap-')) return; location.reload(); }catch{} }
  try{ if (window.BroadcastChannel){ const ch = new BroadcastChannel('rt-refresh'); ch.onmessage = (e)=> onRefreshMessage(e.data); } }catch{}
  window.addEventListener('storage', (e) => { if (e.key === REFRESH_KEY){ try{ onRefreshMessage(JSON.parse(e.newValue||'null')); }catch{} } });
})();
// Defaults used if nothing exists in localStorage
const DEFAULT_DISTRICTS = [
  {
    id: 'verdant-1',
    name: 'Agriculture',
    tier: 1,
    resources: [
  { icon: '\ud83c\udf3e', name: 'Wheat', weight: 'High' },
  { icon: '\ud83d\udc04', name: 'Cows', weight: 'Medium' },
  { icon: '\ud83c\udf3d', name: 'Corn', weight: 'Low' },
    ],
    stats: { available: '50/50', price: '', availability: '' },
    scenery: ['\ud83c\udf32','\u26f2','\ud83c\udfe1'],
    image: ''
  },
  {
    id: 'verdant-2',
    name: 'Woodland Realm',
    tier: 2,
    resources: [
  { icon: '\ud83c\udf47', name: 'Vineyards', weight: 'High' },
  { icon: '\ud83e\uded0', name: 'Berries', weight: 'Medium' },
  { icon: '\ud83c\udf4a', name: 'Citrus', weight: 'Medium' },
    ],
    stats: { available: '50/50', price: '', availability: '' },
    scenery: ['\ud83c\udf47','\ud83c\udff0','\ud83c\udf33'],
    image: ''
  },
  {
    id: 'verdant-3',
  name: 'Cherry Pickings',
    tier: 3,
    resources: [
  { icon: '\ud83c\udf3f', name: 'Herbs', weight: 'High' },
  { icon: '\ud83d\udc10', name: 'Goats', weight: 'Medium' },
  { icon: '\ud83d\udca0', name: 'Crystals', weight: 'Low' },
    ],
    stats: { available: '50/50', price: '', availability: '' },
    scenery: ['\u26f0\ufe0f','\ud83c\udfde\ufe0f','\ud83c\udf32'],
    image: ''
  },
  {
    id: 'verdant-4',
  name: 'BrotherHood Mansion',
    tier: 4,
    resources: [
  { icon: '\ud83d\udc1f', name: 'Fish', weight: 'High' },
  { icon: '\u26f0\ufe0f', name: 'Stone', weight: 'Medium' },
  { icon: '\ud83c\udf49', name: 'Water M.', weight: 'Low' },
    ],
    stats: { available: '50/50', price: '', availability: '' },
    scenery: ['\ud83c\udf0a','\ud83c\udf09','\ud83c\udfe1'],
    image: ''
  },
    {
      id: 'verdant-5',
      name: 'Iron Knights',
      tier: 5,
      resources: [
        { icon: '\ud83d\udd2e', name: 'Runes', weight: 'High' },
        { icon: '\ud83e\udd8c', name: 'Deers', weight: 'Medium' },
        { icon: '\ud83c\udf48', name: 'Bananas', weight: 'Low' },
      ],
      stats: { available: '50/50', price: '', availability: '' },
      scenery: ['\ud83c\udf32','\ud83c\udf05','\ud83c\udff0'],
      image: ''
    },
    {
      id: 'verdant-6',
      name: 'Buffalo Plains',
      tier: 6,
      resources: [
        { icon: '\ud83d\udd25', name: 'Sulfur', weight: 'High' },
        { icon: '\ud83c\udf36\ufe0f', name: 'Spices', weight: 'Medium' },
        { icon: '\ud83c\udf4a', name: 'Oranges', weight: 'Low' },
      ],
      stats: { available: '50/50', price: '', availability: '' },
      scenery: ['\ud83c\udf05','\ud83c\udf0b','\ud83c\udf32'],
      image: ''
    },
    {
      id: 'verdant-7',
  name: "Pipeline Junction",
      tier: 7,
      resources: [
        { icon: '\ud83d\udc0d', name: 'Reptiles', weight: 'High' },
        { icon: '\ud83c\udf53', name: 'Berries', weight: 'Medium' },
        { icon: '\ud83c\udf3f', name: 'Herbs', weight: 'Low' },
      ],
      stats: { available: '50/50', price: '', availability: '' },
      scenery: ['\ud83c\udf33','\ud83c\udf0a','\ud83c\udf32'],
      image: ''
    },
    {
      id: 'verdant-8',
      name: 'Electronics Circuits',
      tier: 8,
      resources: [
        { icon: '\ud83c\udf1e', name: 'Solar', weight: 'High' },
        { icon: '\ud83c\udf3e', name: 'Wheat', weight: 'Medium' },
        { icon: '\ud83c\udf3d', name: 'Corn', weight: 'Low' },
      ],
      stats: { available: '50/50', price: '', availability: '' },
      scenery: ['\ud83c\udf05','\u26f0\ufe0f','\ud83c\udf32'],
      image: ''
    }
    ,
    {
      id: 'verdant-9',
      name: 'Tertiary',
      tier: 9,
      resources: [
        { icon: '\ud83d\udc0e', name: 'Land Tile 1', weight: 'High' },
        { icon: '\ud83d\udc0e', name: 'Land Tile 2', weight: 'Medium' },
        { icon: '\ud83d\udc0e', name: 'Land Tile 3', weight: 'Low' }
      ],
      stats: { available: '50/50', price: '0.4 btc', availability: '' },
      scenery: ['\ud83c\udf32','\ud83c\udf3e','\ud83c\udf3d'],
      image: ''
  },
  {
      id: 'verdant-10',
  name: 'HydroElectricity',
      tier: 10,
      resources: [
        { icon: '\ud83c\udf36', name: 'Pepper', weight: 'High' },
        { icon: '\ud83c\udf36', name: 'Pepper', weight: 'Medium' },
        { icon: '\ud83c\udf36', name: 'Pepper', weight: 'Low' }
      ],
      stats: { available: '50/50', price: '0.4 btc', availability: '' },
      scenery: ['\ud83c\udf32','\ud83c\udf3e','\ud83c\udf3d'],
      image: ''
    },

      {
        id: 'verdant-11',
        name: 'The Cabin',
        tier: 11,
        resources: [
          { icon: '\ud83c\udf0c', name: 'Geothermal', weight: 'High' },
          { icon: '\ud83c\udf31', name: 'Minerals', weight: 'Medium' },
          { icon: '\ud83c\udf3f', name: 'Herbs', weight: 'Low' }
        ],
        stats: { available: '40/40', price: '0.5 btc', availability: '' },
        scenery: ['\ud83c\udf0c','\ud83c\udf31','\ud83c\udf3f'],
        image: ''
      }
      ,
      {
        id: 'verdant-12',
  name: 'Eoliens',
        tier: 12,
        resources: [
          { icon: '\ud83c\udf2c', name: 'Wind', weight: 'High' },
          { icon: '\ud83c\udf3e', name: 'Wheat', weight: 'Medium' },
          { icon: '\ud83c\udf3d', name: 'Corn', weight: 'Low' }
        ],
        stats: { available: '30/30', price: '0.6 btc', availability: '' },
        scenery: ['\ud83c\udf2c','\ud83c\udf3e','\ud83c\udf3d'],
        image: ''
      }
      ,
      {
        id: 'verdant-13',
        name: 'Solaris Fields',
        tier: 13,
        resources: [
          { icon: '\ud83c\udf1e', name: 'Solar', weight: 'High' },
          { icon: '\ud83c\udf3e', name: 'Wheat', weight: 'Medium' },
          { icon: '\ud83c\udf3d', name: 'Corn', weight: 'Low' }
        ],
        stats: { available: '20/20', price: '0.7 btc', availability: '' },
        scenery: ['\ud83c\udf1e','\ud83c\udf3e','\ud83c\udf3d'],
        image: ''
      }
    ,
    {
      id: 'verdant-14',
      name: 'Cacao Cruise',
      tier: 14,
      resources: [
      { icon: '\ud83c\udf1e', name: 'Solar', weight: 'Medium' },
          { icon: '\ud83c\udf3e', name: 'Wheat', weight: 'Medium' },
          { icon: '\ud83c\udf3d', name: 'Corn', weight: 'Low' }
        ],
        stats: { available: '20/20', price: '0.7 btc', availability: '' },
        scenery: ['\ud83c\udf1e','\ud83c\udf3e','\ud83c\udf3d'],
        image: ''
      }
    ,
    {
      id: 'verdant-14',
      name: 'Deer Plains',
      tier: 14,
      resources: [
      { icon: '\ud83c\udf1e', name: 'Solar', weight: 'Medium' },
          { icon: '\ud83c\udf3e', name: 'Wheat', weight: 'Medium' },
          { icon: '\ud83c\udf3d', name: 'Corn', weight: 'Low' }
        ],
        stats: { available: '20/20', price: '0.7 btc', availability: '' },
        scenery: ['\ud83c\udf1e','\ud83c\udf3e','\ud83c\udf3d'],
        image: ''
      }
];

// Pricing per tier (BTC)
function tierPrice(t){
  switch(Number(t)){
    case 1: return '0.4 btc';
    case 2: return '0.5 btc';
    case 3: return '0.6 btc';
    case 4: return '0.7 btc';
    default: return '0.4 btc';
  }
}

function loadDistricts(){
  try{
    const raw = localStorage.getItem('worldmap.districts');
      if (!raw) return [...DEFAULT_DISTRICTS]; // Load default districts if none exist
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_DISTRICTS];
  }catch(e){
    console.warn('Failed to load districts from storage, using defaults', e);
    return [...DEFAULT_DISTRICTS];
  }
}

function saveDistricts(districts){
  try{
    localStorage.setItem('worldmap.districts', JSON.stringify(districts));
    }catch(e){ // Handle errors during saving
    console.error('Failed to save districts', e);
  }
function renameFrosthollowToCity2() {
  const cityEls = document.querySelectorAll('[data-city-id], .city-label, .city-name');
  cityEls.forEach(el => {
    if (el.textContent && el.textContent.trim().toLowerCase() === 'frosthollow') {
      el.textContent = "city2";
    }
    if (el.dataset && el.dataset.cityId === 'frosthollow') {
      el.dataset.cityId = "city2";
    }
  });
  // If there is a Frosthollow marker, update its tooltip/title
  const frostEl = document.getElementById('frosthollow');
  if (frostEl) {
    frostEl.id = 'city2';
    if (frostEl.title) frostEl.title = "city2";
    if (frostEl.dataset) frostEl.dataset.cityId = "city2";
  }
}
document.addEventListener('DOMContentLoaded', renameFrosthollowToCity2);
}

// expose helpers for editor
window.WorldMapData = {
  loadDistricts,
  saveDistricts,
  DEFAULT_DISTRICTS
};

// Catalogs for click-to-select (no uploads)
const RESOURCES_CATALOG = [
  { key:'wheat', icon:'\ud83c\udf3e', name:'Wheat' },
  { key:'corn', icon:'\ud83c\udf3d', name:'Corn' },
  { key:'berries', icon:'\ud83e\uded0', name:'Berries' },
  { key:'chickens', icon:'\ud83e\udeb6', name:'Chickens' },
  { key:'chickens', icon:'\ud83e\udeb6', name:'Chickens' },
  { key:'deers', icon:'\ud83e\udd8c', name:'Deers' },
  { key:'goats', icon:'\ud83d\dc10', name:'Goats' },
  { key:'sheeps', icon:'\ud83d\udc11', name:'Sheeps' },
  { key:'vine', icon:'\ud83c\udf47', name:'Vineyards' },
  { key:'fish', icon:'\ud83d\udc1f', name:'Fish' },
  { key:'stone', icon:'\u26f0\ufe0f', name:'Stone' },
  { key:'iron', icon:'\u26cf\ufe0f', name:'Iron' },
  { key:'herbs', icon:'\ud83c\udf3f', name:'Herbs' },
  { key:'oranges', icon:'\ud83c\udf4a', name:'Oranges' },
  { key:'citrus', icon:'\ud83c\udf4b', name:'Citrus' },
  { key:'cherries', icon:'\ud83c\udf52', name:'Cherries' },
  { key:'crystals', icon:'\ud83d\udca0', name:'Crystals' },
  { key:'spice', icon:'\ud83e\uddc2', name:'Spices' },
  { key:'honey', icon:'\ud83c\udf6f', name:'Honey' },
  { key:'salt', icon:'\ud83e\uddc2', name:'Salt' },
];

const SCENERY_CATALOG = [
  '\ud83c\udf32','\u26f2','\ud83c\udfe1','\ud83c\udff0','\u26f0\ufe0f','\ud83c\udfde\ufe0f','\ud83c\udf3e','\ud83c\udf2c\ufe0f','\ud83c\udf0a','\ud83c\udf09','\ud83c\udf05','\ud83d\udee4\ufe0f','\ud83c\udf0b','\ud83c\udf15'
];

const NAME_SUGGESTIONS = [
  'Hivericks','Esandclarks','BeeWill','Lodgetown',
  'Greenfields','Highgrove','Meadowgate','Riverside','Oakridge','Sunvale','Windmere'
];

window.WorldMapCatalog = { RESOURCES_CATALOG, SCENERY_CATALOG, NAME_SUGGESTIONS };

// Availability options (click-to-set). By request, keep 50/50.
const AVAIL_OPTIONS = ['50/50'];

// Inline edit mode state/UI
let EDIT_MODE = false;
function setEditMode(flag){
  EDIT_MODE = !!flag;
  // update button label if present
  const btn = document.getElementById('toggleEditMode');
  if (btn) btn.textContent = EDIT_MODE ? 'Exit Edit Mode' : 'Enter Edit Mode';
  // refresh tiles for affordances
  renderDistrictTiles('districtsContainer');
}
function toggleEditMode(){ setEditMode(!EDIT_MODE); }
function getEditMode(){ return EDIT_MODE; }
window.WorldMapUI = { setEditMode, toggleEditMode, getEditMode };

function ensureOverlay(){
  let wrap = document.getElementById('districtEditorOverlay');
  if (wrap) return wrap;
  wrap = document.createElement('div');
  wrap.id = 'districtEditorOverlay';
  wrap.className = 'overlay-backdrop';
  wrap.innerHTML = `
    <div class="overlay">
      <div class="overlay-header">
        <h3>Edit District</h3>
        <button class="overlay-close" aria-label="Close">\u2715</button>
      </div>
      <div class="overlay-body">
        <div class="overlay-section">
          <div class="overlay-subtitle">Name</div>
          <input type="text" id="nameInput" class="text-input" placeholder="Enter district name" maxlength="40" />
          <div class="palette-grid" id="namePalette"></div>
        </div>
        <div class="overlay-section">
          <div class="overlay-subtitle">Tier</div>
          <div class="palette-row" id="tierPalette"></div>
        </div>
        <div class="overlay-section">
          <div class="overlay-subtitle">Resources (pick up to 3)</div>
          <div class="palette-grid" id="resourcePalette"></div>
        </div>
        <div class="overlay-section">
          <div class="overlay-subtitle">Scenery (pick up to 3)</div>
          <div class="palette-grid" id="sceneryPalette"></div>
        </div>
      </div>
      <div class="overlay-footer">
        <button class="btn-secondary" id="cancelEdit">Cancel</button>
        <button class="btn-primary" id="saveEdit">Save</button>
      </div>
    </div>`;
  document.body.appendChild(wrap);
  return wrap;
}

let CURRENT_EDIT_ID = null;
function openEditor(d){
  const overlay = ensureOverlay();
  overlay.style.display = 'flex';
  CURRENT_EDIT_ID = d.id;
  // Populate palettes
  const namePal = document.getElementById('namePalette');
  const nameInput = document.getElementById('nameInput');
  const tierPal = document.getElementById('tierPalette');
  const resPal = document.getElementById('resourcePalette');
  const scnPal = document.getElementById('sceneryPalette');
  const availPal = document.getElementById('availPalette');
  namePal.innerHTML = '';
  tierPal.innerHTML = '';
  resPal.innerHTML = '';
  scnPal.innerHTML = '';
  if (availPal) availPal.innerHTML = '';

  // prefill name input
  if (nameInput) nameInput.value = (d.name || '').trim();

  NAME_SUGGESTIONS.forEach(n => {
    const item = document.createElement('button');
    item.className = 'palette-item';
    item.textContent = n;
    if (n === d.name) item.classList.add('selected');
    item.addEventListener('click', () => {
      // toggle selection to this name
      namePal.querySelectorAll('.palette-item').forEach(el=>el.classList.remove('selected'));
      item.classList.add('selected');
      if (nameInput) nameInput.value = n;
    });
    namePal.appendChild(item);
  });

  [1,2,3,4,5,6,7,8,9,10].forEach(t => {
    const chip = document.createElement('button');
    chip.className = 'palette-item';
    chip.textContent = `Tier ${t}`;
    if (t === d.tier) chip.classList.add('selected');
    chip.addEventListener('click', () => {
      tierPal.querySelectorAll('.palette-item').forEach(el=>el.classList.remove('selected'));
      chip.classList.add('selected');
    });
    tierPal.appendChild(chip);
  });

  const selectedRes = new Set((d.resources||[]).map(r=>r.name));
  RESOURCES_CATALOG.forEach(r => {
    const item = document.createElement('button');
    item.className = 'palette-item';
    item.innerHTML = `<span class="ico">${r.icon}</span><span>${r.name}</span>`;
    if (selectedRes.has(r.name)) item.classList.add('selected');
    item.addEventListener('click', () => {
      // toggle, cap 3
      if (item.classList.contains('selected')){
        item.classList.remove('selected');
      }else{
        const count = resPal.querySelectorAll('.palette-item.selected').length;
        if (count >= 3) return;
        item.classList.add('selected');
      }
    });
    resPal.appendChild(item);
  });

  const selectedScn = new Set((d.scenery||[]).filter(Boolean));
  SCENERY_CATALOG.forEach(s => {
    const item = document.createElement('button');
    item.className = 'palette-item';
    item.textContent = s;
    if (selectedScn.has(s)) item.classList.add('selected');
    item.addEventListener('click', () => {
      if (item.classList.contains('selected')){
        item.classList.remove('selected');
      }else{
        const count = scnPal.querySelectorAll('.palette-item.selected').length;
        if (count >= 3) return;
        item.classList.add('selected');
      }
    });
    scnPal.appendChild(item);
  });

  // Availability palette
  if (availPal){
    const current = (d.stats && d.stats.available) || '63/120';
    AVAIL_OPTIONS.forEach(v => {
      const item = document.createElement('button');
      item.className = 'palette-item';
      item.textContent = v;
      if (v === current) item.classList.add('selected');
      item.addEventListener('click', () => {
        availPal.querySelectorAll('.palette-item').forEach(el=>el.classList.remove('selected'));
        item.classList.add('selected');
      });
      availPal.appendChild(item);
    });
  }

  // wire buttons
  overlay.querySelector('.overlay-close').onclick = () => closeEditor();
  document.getElementById('cancelEdit').onclick = () => closeEditor();
  document.getElementById('saveEdit').onclick = () => saveEditor();
}

function getOverlaySelections(){
  const nameEl = document.querySelector('#namePalette .palette-item.selected');
  const nameInput = document.getElementById('nameInput');
  const tierEl = document.querySelector('#tierPalette .palette-item.selected');
  const resEls = Array.from(document.querySelectorAll('#resourcePalette .palette-item.selected'));
  const scnEls = Array.from(document.querySelectorAll('#sceneryPalette .palette-item.selected'));
  const availEl = document.querySelector('#availPalette .palette-item.selected');
  const typedName = nameInput ? nameInput.value.trim() : '';
  return {
    name: typedName || (nameEl ? nameEl.textContent : null),
    tier: tierEl ? parseInt(tierEl.textContent.replace(/\D+/g,''),10) : null,
    resources: resEls.map(el => {
      const text = el.textContent.trim();
      const r = RESOURCES_CATALOG.find(x => text.includes(x.name));
      return r ? { icon: r.icon, name: r.name, weight: 'Medium' } : null;
    }).filter(Boolean),
    scenery: scnEls.map(el => el.textContent.trim()),
    available: availEl ? availEl.textContent.trim() : null
  };
}

function saveEditor(){
  const districts = loadDistricts();
  const idx = districts.findIndex(x => x.id === CURRENT_EDIT_ID);
  if (idx < 0) return closeEditor();
  const d = districts[idx];
  const sel = getOverlaySelections();
  if (sel.name) d.name = sel.name;
  if (sel.tier) d.tier = sel.tier;
  if (sel.resources && sel.resources.length) d.resources = sel.resources;
  if (sel.scenery && sel.scenery.length) d.scenery = sel.scenery;
  d.stats = d.stats || {};
  if (sel.available) d.stats.available = sel.available;
  saveDistricts(districts);
  closeEditor();
  renderDistrictTiles('districtsContainer');
}

function closeEditor(){
  const overlay = document.getElementById('districtEditorOverlay');
  if (overlay) overlay.style.display = 'none';
  CURRENT_EDIT_ID = null;
}

function renderDistrictTiles(containerId = 'districtsContainer'){
  const container = document.getElementById(containerId);
  if (!container) return;

  container.id = 'districts';
  container.classList.add('districts-grid');
  container.innerHTML = '';

  const districts = loadDistricts();
  districts.forEach(d => {
  const tile = document.createElement('div');
  tile.className = `district-tile tier-${d.tier}`;
  tile.dataset.districtId = d.id;
    if (getEditMode()) tile.classList.add('editable');
    // When not in edit mode and district is named, clicking the tile opens Lands
    if (!getEditMode()){
      tile.style.cursor = 'pointer';
      tile.addEventListener('click', (e) => {
        // avoid double-handling when clicking inner inspect button
        const inBtn = e.target && (e.target.closest && e.target.closest('[data-action="inspect"]'));
        if (inBtn) return;
        const hasName = (d.name && d.name.trim());
        if (!hasName) return openEditor(d);
        openDistrict(d);
      });
    }

    // Header
    const header = document.createElement('div');
    header.className = 'tile-header';
    const displayName = (d.name && d.name.trim()) ? d.name : 'Unnamed District';
    header.innerHTML = `
      <div class="tile-title"><span>\ud83c\udfde\ufe0f</span> ${displayName}</div>
      <span style="display:flex; align-items:center; gap:6px;">
        <span class="tile-badge">Tier ${d.tier}</span>
        ${getEditMode() ? '<button class="tile-edit-btn" title="Edit">\u270e</button>' : ''}
      </span>
    `;

    // Preview
    const preview = document.createElement('div');
    preview.className = 'tile-preview';
    if (d.image && typeof d.image === 'string'){
      preview.style.backgroundImage = `url('${d.image}')`;
      preview.style.backgroundSize = 'cover';
      preview.style.backgroundPosition = 'center';
    }
    const [a,b,c] = d.scenery || [];
    const s1 = document.createElement('div'); s1.className = 'icon-scenery i1';
    const s2 = document.createElement('div'); s2.className = 'icon-scenery i2';
    const s3 = document.createElement('div'); s3.className = 'icon-scenery i3';


    [[s1,a],[s2,b],[s3,c]].forEach(([el, val]) => {
      if (!val) return;
      if (typeof val === 'string' && /^https?:|^data:/.test(val)){
        const img = document.createElement('img');
        img.src = val;
        img.alt = 'scenery';
        img.style.width = '48px';
        img.style.height = '48px';
        img.style.objectFit = 'cover';
        el.appendChild(img);
      }else{
        el.textContent = val;
      }
    });
    preview.appendChild(s1); preview.appendChild(s2); preview.appendChild(s3);

    // Body
    const body = document.createElement('div');
    body.className = 'tile-body';

    // Left column: Avail + Explore button
    const leftCol = document.createElement('div');
    leftCol.className = 'tile-left';
    const stats = document.createElement('div');
    stats.className = 'tile-stats with-inspect';
    const availVal = (d.stats && d.stats.available) ? d.stats.available : '50/50';
    const hasName = (d.name && d.name.trim());
    // Build three uniform panels: Avail, Price, Inspect/Name
    const inspectLabel = hasName ? 'Inspect' : 'Name';
    stats.innerHTML = `
      <div class="tile-stat tile-avail" role="group" aria-label="Availability"><i class='bx bx-box'></i> <span class="k">Avail</span> <span class="v">${availVal}</span></div>
      <div class="tile-stat tile-price" role="group" aria-label="Price"><i class='bx bx-bitcoin'></i> <span class="k">Price</span> <span class="v">${tierPrice(d.tier)}</span></div>
      <span class="tile-stat-btns" style="display:inline-flex;align-items:center;gap:6px;">
  <button class="tile-stat tile-buy district-buy-btn" type="button" aria-label="Buy district" style="background:#fbbf24;color:#222;font-weight:bold;font-size:0.92em;padding:3px 10px;border:1.5px solid #f59e0b;border-radius:7px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;min-width:0;height:34px;line-height:1.1;font-family:inherit;">
          <span style="font-size:1.2em;color:#22c55e;vertical-align:middle;display:inline-block;line-height:1;">
            <!-- SVG: up-down-up zig-zag with a prominent upward arrowhead, stock market style -->
            <svg width="32" height="28" viewBox="0 0 32 28" style="vertical-align:middle;" xmlns="http://www.w3.org/2000/svg">
              <polyline points="4,24 12,12 20,20 28,6" fill="none" stroke="#22c55e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
              <!-- Upward arrowhead at the end -->
              <polygon points="28,0 24,8 32,8" fill="#22c55e"/>
            </svg>
          </span> <span class="k">Buy</span>
        </button>
  <button class="tile-stat tile-inspect" type="button" aria-label="${inspectLabel} district" data-action="inspect" style="font-size:0.92em;padding:3px 10px;height:34px;line-height:1.1;gap:4px;">
          <i class='bx bx-show'></i> <span class="k">${inspectLabel}</span>
        </button>
      </span>
    `;
    // Attach handler to the Inspect button
    const inspectBtn = stats.querySelector('[data-action="inspect"]');
    if (inspectBtn){
      inspectBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!hasName) return openEditor(d);
        if (getEditMode()) return openEditor(d);
        openDistrict(d);
      });
    }
    // Attach handler to the Buy button
    const buyBtn = stats.querySelector('.district-buy-btn');
    if (buyBtn) {
      buyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        // Get BTC price from the price panel (e.g., '0.4 btc')
        let priceStr = tierPrice(d.tier);
        if (d.stats && d.stats.price && d.stats.price.trim()) priceStr = d.stats.price.trim();
        const priceMatch = priceStr.match(/([\d.]+)\s*btc/i);
        const price = priceMatch ? parseFloat(priceMatch[1]) : 0.4;

        // Get wallet from localStorage (rt.currencies.v1)
        let raw = {};
        try { raw = JSON.parse(localStorage.getItem('rt.currencies.v1')||'null') || {}; } catch {}
        let btc = typeof raw.bitcoin === 'number' ? raw.bitcoin : 25.0;
        if (btc < price) {
          showGameModal({
            title: 'Insufficient BTC',
            message: `You need ${price.toFixed(2)} BTC to buy this district, but you only have ${btc.toFixed(2)} BTC.`,
            confirmText: 'OK',
            hideCancel: true
          });
          return;
        }
        btc -= price;
        raw.bitcoin = btc;
        localStorage.setItem('rt.currencies.v1', JSON.stringify(raw));
        // Update topbar display if present
        if (window.syncTopbarCurrencyDisplay) window.syncTopbarCurrencyDisplay();
        showGameModal({
          title: 'District Purchased!',
          message: `You have bought the district: <b>${displayName}</b> for <b>${price.toFixed(2)} BTC</b>!`,
          confirmText: 'OK',
          hideCancel: true
        });
      });
    }
    leftCol.appendChild(stats);

    // Right column: resources (one per row)
    const rightCol = document.createElement('div');
    rightCol.className = 'tile-right';
    const list = document.createElement('div');
    list.className = 'resource-list';
    d.resources.forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = 'resource-row';
      row.title = `${r.name} \u2022 ${r.weight}`;
      row.innerHTML = `<span class="ico" style="font-size:1.1em;">${r.icon}</span><span class="lbl">${r.name}</span>`;
      // Remove extra margin so the panel height matches the button row
      list.appendChild(row);
    });
    rightCol.appendChild(list);

    if (getEditMode()){
      const editBtn = header.querySelector('.tile-edit-btn');
      if (editBtn) editBtn.addEventListener('click', (e) => { e.stopPropagation(); openEditor(d); });
      // make the preview clickable too
      preview.style.cursor = 'pointer';
      preview.addEventListener('click', () => openEditor(d));
    }
  body.appendChild(leftCol);
  body.appendChild(rightCol);

    tile.appendChild(header);
    tile.appendChild(preview);
    tile.appendChild(body);

    container.appendChild(tile);
  });
}

function openDistrict(district){
  // Navigate to lands view for this district
  location.href = `./lands/district-lands.html?id=${encodeURIComponent(district.id)}`;
}

// auto-init when on world map page
// Wire edit mode toggle and resource library render if present
function renderResourceLibrary(containerId='resourceLibrary'){
  const el = document.getElementById(containerId);
  if (!el) return;
  el.classList.add('library-grid');
  el.innerHTML = '';
  RESOURCES_CATALOG.forEach(r => {
    const item = document.createElement('div');
    item.className = 'library-item';
    item.innerHTML = `<div class="ico">${r.icon}</div><div class="lbl">${r.name}</div>`;
    el.appendChild(item);
  });
}

function initWorldMapUI(){
  // Ensure defaults exist on first load
  if (!localStorage.getItem('worldmap.districts')){
    try{ saveDistricts([...DEFAULT_DISTRICTS]); }catch{}
  }

  // Early correction: ensure Brimwatch (verdant-2) stored as tier 2 and no stale 0.4 price
  try {
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      if (d.id === 'verdant-2') {
        if (d.tier !== 2) { d.tier = 2; changed = true; }
        d.stats = d.stats || {};
        if ((d.stats.price||'').trim().toLowerCase() === '0.4 btc') { d.stats.price = ''; changed = true; }
      }
    });
    if (changed) saveDistricts(all);
  }catch{/* ignore */}

  renderDistrictTiles('districtsContainer');
  // Resource library removed from main page; safe-guard call
  try{ renderResourceLibrary('resourceLibrary'); }catch{}

  const btn = document.getElementById('toggleEditMode');
  if (btn){ btn.addEventListener('click', toggleEditMode); setEditMode(false); }

  const addBtn = document.getElementById('addDistrictBtn');
  if (addBtn){
    addBtn.addEventListener('click', () => {
      const all = loadDistricts();
      const id = `district-${Date.now()}`;
      all.push({ id, name:'', tier:1, resources:[], stats:{ available:'63/120', price:'', availability:''}, scenery:['','',''], image:'' });
      saveDistricts(all);
      renderDistrictTiles('districtsContainer');
      if (!getEditMode()) setEditMode(true);
      const d = all.find(x=>x.id===id); if (d) openEditor(d);
    });
  }

  const resetBtn = document.getElementById('resetDefaultsBtn');
  if (resetBtn){
    resetBtn.addEventListener('click', () => {
      if (!confirm('Reset all districts to defaults?')) return;
      saveDistricts([...DEFAULT_DISTRICTS]);
      renderDistrictTiles('districtsContainer');
    });
  }
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initWorldMapUI);
}else{
  initWorldMapUI();
}

// Migrate availability to 50/50
(function migrateAvailability(){
  try{
    if (localStorage.getItem('worldmap.migrated.avail50')) return;
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      d.stats = d.stats || {};
      if (d.stats.available !== '50/50'){
        d.stats.available = '50/50';
        d.stats.price = '';
        d.stats.availability = '';
        changed = true;
      }
    });
    if (changed){ saveDistricts(all); }
    localStorage.setItem('worldmap.migrated.avail50','1');
  }catch(e){ /* noop */ }
})();

// Ensure Duskendale (verdant-4) is upgraded to tier 4 (bright purple)
(function migrateDuskendaleTier(){
  try{
    if (localStorage.getItem('worldmap.migrated.duskendale.t4')) return;
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      if (d.id === 'verdant-4' && d.tier !== 4){ d.tier = 4; changed = true; }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.duskendale.t4','1');
  }catch(e){ /* noop */ }
})();

// Migration: rename legacy default names to new canonical ones if still present
(function migrateRenameLegacyDefaults(){
  try{
    if (localStorage.getItem('worldmap.migrated.renameDefaults.v1')) return;
    const all = loadDistricts();
    let changed = false;
    const map = {
      'verdant-1': ['Hivericks','HIVERICKS'],
      'verdant-2': ['Esandclarks','ESANDCLARKS'],
      'verdant-3': ['BeeWill','BEEWILL'],
      'verdant-4': ['Lodgetown','LODGETOWN']
    };
    const target = {
  'verdant-1': "Agriculture",
      'verdant-2': 'Brimwatch',
  'verdant-3': 'Cherry Pickings',
      'verdant-4': 'Duskendale'
    };
    all.forEach(d => {
      const cur = (d.name||'').trim();
      const list = map[d.id];
      if (list && list.some(x => x.toLowerCase() === cur.toLowerCase())){
        d.name = target[d.id];
        changed = true;
      }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.renameDefaults.v1','1');
  }catch(e){ /* noop */ }
})();

// Enforce canonical tier mapping (verdant-1..4 => tiers 1,2,3,4)
(function migrateCanonicalTiers(){
  try{
    if (localStorage.getItem('worldmap.migrated.canonicalTiers.v1')) return;
    const desired = { 'verdant-1':1, 'verdant-2':2, 'verdant-3':3, 'verdant-4':4 };
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      if (desired[d.id] && d.tier !== desired[d.id]){ d.tier = desired[d.id]; changed = true; }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.canonicalTiers.v1','1');
  }catch(e){ /* noop */ }
})();

// Ensure Brimwatch (verdant-2) price reflects 0.5 btc even if stale cached stats still hold 0.4 btc
(function migrateBrimwatchPriceFix(){
  try{
    if (localStorage.getItem('worldmap.migrated.brimwatchPrice.0_5')) return;
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      if (d.id === 'verdant-2'){
        // enforce tier 2
        if (d.tier !== 2){ d.tier = 2; changed = true; }
        d.stats = d.stats || {};
        if ((d.stats.price||'').trim().toLowerCase() === '0.4 btc'){ d.stats.price = '0.5 btc'; changed = true; }
      }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.brimwatchPrice.0_5','1');
  }catch(e){ /* noop */ }
})();

// One-time migration to clear preset district names so players can choose names
(function migratePresetNames(){
  try{
    if (localStorage.getItem('worldmap.migrated.blankNames')) return;
    const all = loadDistricts();
    let changed = false;
    const presetNameRe = /^Verdant District \d+$/;
    all.forEach(d => {
      const nm = (d.name || '').trim();
      if (!nm) return; // already blank
      if (presetNameRe.test(nm) || nm === 'New District'){
        d.name = '';
        changed = true;
      }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.blankNames','1');
  }catch(e){ /* noop */ }
})();

// One-time migration to set new requested default names if missing, and add verdant-4 if absent
(function migrateSetRequestedNames(){
  try{
    if (localStorage.getItem('worldmap.migrated.setRequestedNames')) return;
    const all = loadDistricts();
    let changed = false;
    const byId = Object.fromEntries(all.map(d => [d.id, d]));
    const maybeSet = (id, wantName, alsoIfNameIs) => {
      const d = byId[id];
      if (!d) return;
      const nm = (d.name || '').trim();
      const placeholders = new Set(['', 'New District']);
      (alsoIfNameIs || []).forEach(x => placeholders.add(x));
      if (placeholders.has(nm)){
        d.name = wantName;
        changed = true;
      }
    };
    maybeSet('verdant-1', 'Hivericks', ['Cancud', 'Verdant District 1']);
    maybeSet('verdant-2', 'Esandclarks', ['Verdant District 2']);
    maybeSet('verdant-3', 'BeeWill', ['Verdant District 3']);

    if (!byId['verdant-4']){
      all.push({
        id: 'verdant-4',
        name: 'Lodgetown',
        tier: 1,
        resources: [
          { icon: '\ud83d\udc1f', name: 'Fish', weight: 'High' },
          { icon: '\ud83e\udea8', name: 'Stone', weight: 'Medium' },
          { icon: '\ud83e\uddf1', name: 'Clay', weight: 'Low' },
        ],
        stats: { available: '63/120', price: '', availability: '' },
        scenery: ['\ud83c\udf0a','\ud83c\udf09','\ud83c\udfe1'],
        image: ''
      });
      changed = true;
    }
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.setRequestedNames','1');
  }catch(e){ /* noop */ }
})();

// Migration: Update resource taxonomy (game->goats, rare finds->crystals, wool->sheeps; remove dairy, clay, woodcraft; livestock->cows)
// and introduce new resources (corn, berries, pigs, oranges, citrus, water m., etc.) without exceeding 3 per district.
(function migrateResourceTaxonomy(){
  try{
    if (localStorage.getItem('worldmap.migrated.resourceTaxonomy.v1')) return;
    const all = loadDistricts();
    let changed = false;
    const renameMap = {
      'Game':'Goats',
      'Rare Finds':'Crystals',
      'Wool':'Sheeps',
  'Livestock':'Chickens'
    };
    const removeSet = new Set(['Dairy','Clay','Woodcraft']);
    const iconFor = {
      'Goats':'\ud83d\udc10',
      'Crystals':'\ud83d\udca0',
      'Sheeps':'\ud83d\udc11',
      'Chickens':'\ud83e\udeb6'
    };
    // candidate pool to supplement if district drops below 3
    const supplementPool = [
      { icon:'\ud83c\udf3d', name:'Corn', weight:'Medium' },
      { icon:'\ud83e\uded0', name:'Berries', weight:'Medium' },
  { icon:'\ud83d\udc04', name:'Cows', weight:'Medium' },
      { icon:'\ud83e\udd8c', name:'Deers', weight:'Medium' },
      { icon:'\ud83c\udf4a', name:'Oranges', weight:'Medium' },
      { icon:'\ud83c\udf4b', name:'Citrus', weight:'Medium' },
      { icon:'\ud83c\udf49', name:'Water M.', weight:'Medium' },
    ];
    all.forEach(d => {
      if (!Array.isArray(d.resources)) return;
      let res = d.resources.map(r => {
        if (removeSet.has(r.name)) return null;
        if (renameMap[r.name]){
          changed = true;
          return { icon: iconFor[renameMap[r.name]] || r.icon, name: renameMap[r.name], weight: r.weight };
        }
        return r;
      }).filter(Boolean);
      if (res.length !== d.resources.length) changed = true;
      // de-dup by name
      const seen = new Set();
      res = res.filter(r => { if (seen.has(r.name)) { changed = true; return false; } seen.add(r.name); return true; });
      // top off to 3 if short
      while (res.length < 3 && supplementPool.length){
        const pick = supplementPool[Math.floor(Math.random()*supplementPool.length)];
        if (!res.find(x=>x.name===pick.name)){
          res.push({...pick});
          changed = true;
        }else{
          // all picked? break to avoid infinite loop
          if (res.length >= 3) break;
          const allNames = new Set(res.map(x=>x.name));
          const unused = supplementPool.filter(x=>!allNames.has(x.name));
          if (!unused.length) break;
        }
      }
      d.resources = res.slice(0,3); // ensure max 3
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.resourceTaxonomy.v1','1');
  }catch(e){ /* noop */ }
})();

// Migration: Update Stone icon from older rock (\ud83e\udea8) or corrupted replacement to mountain (\u26f0\ufe0f)
(function migrateStoneIcon(){
  try{
    if (localStorage.getItem('worldmap.migrated.stoneIcon.v1')) return;
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      if (!Array.isArray(d.resources)) return;
      d.resources.forEach(r => {
        if (r && r.name === 'Stone'){
          if (r.icon !== '\u26f0\ufe0f'){
            r.icon = '\u26f0\ufe0f';
            changed = true;
          }
        }
      });
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.stoneIcon.v1','1');
  }catch(e){ /* noop */ }
})();

// Migration: Rename resource display 'Water Melons' -> 'Water M.'
(function migrateWaterMelonsRename(){
  try{
    if (localStorage.getItem('worldmap.migrated.waterMelonsRename.v1')) return;
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      if (!Array.isArray(d.resources)) return;
      d.resources.forEach(r => {
        if (r && r.name === 'Water Melons'){
          r.name = 'Water M.';
          changed = true;
        }
      });
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.waterMelonsRename.v1','1');
  }catch(e){ /* noop */ }
})();

// Migration: Adjust tiers for specific named districts per latest pricing request
// Requirement: Thornhelm => Tier 2 (0.5 BTC), Greenfield/Greenfields => Tier 3 (0.6 BTC), Meadowgate => Tier 4 (0.7 BTC)
// This only changes tier (price auto-derives); idempotent and name-insensitive to plural S for Greenfield(s)
(function migrateNamedDistrictTierAdjustments(){
  try{
    if (localStorage.getItem('worldmap.migrated.namedTierAdjust.v1')) return;
    const targetTiers = {
      'thornhelm': 2,
      'greenfield': 3,
      'greenfields': 3,
      'meadowgate': 4,
    };
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      const nm = (d.name||'').trim().toLowerCase();
      if (targetTiers[nm] && d.tier !== targetTiers[nm]){
        d.tier = targetTiers[nm];
        changed = true;
      }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.namedTierAdjust.v1','1');
  }catch(e){ /* noop */ }
})();

// Migration: Rename Thornwick -> Cherry Pickings
 (function migrateThornwickToCherryPickings(){
  try{
    if (localStorage.getItem('worldmap.migrated.renameThornwick.v1')) return;
    const all = loadDistricts();
    let changed = false;
    all.forEach(d => {
      const nm = (d.name||'').trim().toLowerCase();
      if (nm === 'thornwick'){
  d.name = 'Cherry Pickings';
        changed = true;
      }
    });
    if (changed) saveDistricts(all);
    localStorage.setItem('worldmap.migrated.renameThornwick.v1','1');
  }catch(e){ /* noop */ }
})();

// Migration: Append new default districts verdant-5..8 to existing saves if missing
(function migrateAppendTiers5to8(){
  try{
    if (localStorage.getItem('worldmap.migrated.append.tiers5_8')) return;
    const existing = loadDistricts();
    const byId = Object.fromEntries(existing.map(d => [d.id, d]));
    let changed = false;
    const toAdd = DEFAULT_DISTRICTS.filter(d => /^(verdant-[5-8])$/.test(d.id)).filter(d => !byId[d.id]);
    if (toAdd.length){
      existing.push(...toAdd.map(d => ({...d, id: d.id })));
      changed = true;
    }
    if (changed) saveDistricts(existing);
    localStorage.setItem('worldmap.migrated.append.tiers5_8','1');
  }catch(e){ /* noop */ }
})();

// Character Movement and Marketplace Interaction System
(function() {
    let playerPosition = { x: 56, y: 78 }; // Starting position (percentage) - middle bottom of map
    let isMoving = false;
    let travelInterval = null;
    let travelStart = null;
    let travelEnd = null;
    let travelDuration = 0;
    
    const MARKETPLACE_ACCESS_DISTANCE = 10; // Percentage distance to access marketplace
    
    function convertDistanceToMinutes(percentageDistance) {
        // Convert percentage distance to minutes (1% ≈ 0.5 minutes)
        return (percentageDistance * 0.5).toFixed(1);
    }
    
    function initializeCharacterSystem() {
        const mapContainer = document.getElementById('mapContainer');
        const playerCharacter = document.getElementById('playerCharacter');
        
        if (!mapContainer || !playerCharacter) return;
        
        // Load saved position
        loadPlayerPosition();
        updatePlayerPosition();
        updateMarketplaceStates();
        
        // Add click handler for movement
        mapContainer.addEventListener('click', handleMapClick);
        
        // Add marketplace click handlers
        document.querySelectorAll('.marketplace-location').forEach(marketplace => {
            marketplace.addEventListener('click', handleMarketplaceClick);
        });
        
        // Add other player click handlers
        document.querySelectorAll('.other-player').forEach(player => {
            player.addEventListener('click', handleOtherPlayerClick);
        });
    }
    
    function handleMapClick(event) {
        if (isMoving) return;
        const mapContainer = document.getElementById('mapContainer');
        const rect = mapContainer.getBoundingClientRect();
        // Calculate click position as percentage
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        // Constrain to map bounds
        const newX = Math.max(5, Math.min(95, x));
        const newY = Math.max(5, Math.min(95, y));
        // Calculate travel distance (Euclidean)
        const dx = newX - playerPosition.x;
        const dy = newY - playerPosition.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const travelMinutes = parseFloat(convertDistanceToMinutes(distance));
        // Require confirmation
    if (window.WorldMapUIStats && window.showTravelConfirmation) {
      window.showTravelConfirmation(travelMinutes, () => {
        if (window.WorldMapUIStats && typeof window.WorldMapUIStats.depleteEndurance === 'function') {
          window.WorldMapUIStats.depleteEndurance(travelMinutes);
        }
        startTravel(newX, newY);
      }, "Location");
    } else {
      // Fallback: start travel without confirmation
      if (window.WorldMapUIStats && typeof window.WorldMapUIStats.depleteEndurance === 'function') {
        window.WorldMapUIStats.depleteEndurance(travelMinutes);
      }
      startTravel(newX, newY);
    }
    }
    
    function movePlayerTo(x, y) {
        const playerCharacter = document.getElementById('playerCharacter');
        if (!playerCharacter) return;
        
        isMoving = true;
        
        // Update position
        playerCharacter.style.left = x + '%';
        playerCharacter.style.top = y + '%';
        
        // Save position
        savePlayerPosition();
        
        // Update marketplace accessibility after movement
        setTimeout(() => {
            isMoving = false;
            updateMarketplaceStates();
        }, 800);
    }
    
    function startTravel(targetX, targetY) {
        if (isMoving) return;
        
        isMoving = true;
        const startX = playerPosition.x;
        const startY = playerPosition.y;
        const dx = targetX - startX;
        const dy = targetY - startY;
        const distance = Math.sqrt(dx * dx + dy * dy);
  const speed = 10; // % per second
        travelDuration = (distance / speed) * 1000; // ms
        travelStart = Date.now();
        travelEnd = travelStart + travelDuration;
        
        // Draw line
        const svg = document.getElementById('pathSvg');
        svg.innerHTML = `<line x1="${startX}%" y1="${startY}%" x2="${targetX}%" y2="${targetY}%" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,5"/>`;
        
        // Show timer
        const timer = document.getElementById('travelTimer');
        timer.style.display = 'block';
        timer.style.left = startX + '%';
        timer.style.top = (startY - 5) + '%';
        
        // Start interval
        travelInterval = setInterval(() => {
            const now = Date.now();
            const elapsed = now - travelStart;
            const progress = Math.min(elapsed / travelDuration, 1);
            const currentX = startX + dx * progress;
            const currentY = startY + dy * progress;
            playerPosition.x = currentX;
            playerPosition.y = currentY;
            movePlayerTo(currentX, currentY);
            
            // Update line
            const line = svg.querySelector('line');
            if (line) {
                line.setAttribute('x1', currentX + '%');
                line.setAttribute('y1', currentY + '%');
            }
            
            // Update timer
            const remaining = Math.ceil((travelEnd - now) / 1000);
            timer.textContent = remaining + 's';
            timer.style.left = currentX + '%';
            timer.style.top = (currentY - 5) + '%';
            
            if (progress >= 1) {
                clearInterval(travelInterval);
                travelInterval = null;
                isMoving = false;
                svg.innerHTML = '';
                timer.style.display = 'none';
                updateMarketplaceStates();
            }
        }, 100);
    }
    
    function updateMarketplaceStates() {
        const marketplaces = document.querySelectorAll('.marketplace-location');
        
        marketplaces.forEach(marketplace => {
            const distance = getDistanceToMarketplace(marketplace);
            
            // Remove all state classes
            marketplace.classList.remove('nearby', 'accessible');
            
            if (distance <= MARKETPLACE_ACCESS_DISTANCE) {
                marketplace.classList.add('accessible');
            } else if (distance <= MARKETPLACE_ACCESS_DISTANCE * 1.5) {
                marketplace.classList.add('nearby');
            }
        });
    }
    
    function getDistanceToMarketplace(marketplace) {
        // Use predefined positions based on marketplace ID (matching CSS)
    const marketplacePositions = {
  'city2': { x: 46, y: 48 }, // City2
  'city3': { x: 62.5, y: 46.5 }, // City3
  'city4': { x: 23.5, y: 63 }, // City4
  'city5': { x: 73.8, y: 26.5 }, // City5
  'city6': { x: 56, y: 76 }, // Beginner's Town
  'city8': { x: 50, y: 32 }, // City8
  'city11': { x: 45.5, y: 63 }, // City11
  'marketplace1': { x: 32.5, y: 45 }, // Central Marketplace
  'marketplace2': { x: 67, y: 55 }, // Desert Trading Post
  'marketplace3': { x: 25, y: 31 }, // Castle Market
  'city12': { x: 39, y: 29 }, // City12
  'city13': { x: 68, y: 31 }, // City13
  'city14': { x: 52.5, y: 45 }, // City14
  'city15': { x: 70, y: 40 }, // City15
  'city16': { x: 20, y: 55 }, // City16
  'city17': { x: 72, y: 61 }, // City17
  'city18': { x: 30, y: 70 }, // City18
  'city19': { x: 80, y: 75 }, // City19
  'city20': { x: 81.5, y: 47 }, // City20
  'city21': { x: 57, y: 67 }, // City21
  'city22': { x: 17.5, y: 80 }, // City22
  'city23': { x: 38.5, y: 79 }, // City23
  'city24': { x: 38.5, y: 79 }  // City24
    };
        
        const marketPosition = marketplacePositions[marketplace.id];
        if (!marketPosition) {
            return Infinity;
        }
        
        // Calculate distance
        const dx = playerPosition.x - marketPosition.x;
        const dy = playerPosition.y - marketPosition.y;
        
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    function handleMarketplaceClick(event) {
        event.stopPropagation();
        const marketplace = event.currentTarget;
        const distance = getDistanceToMarketplace(marketplace);
    if (distance <= MARKETPLACE_ACCESS_DISTANCE) {
      const marketplaceName = marketplace.dataset.name || 'Marketplace';
      showGameModal({
        title: `<span style=\"font-family:'Press Start 2P', 'Cinzel', serif; font-size:1.4rem; color:#fbbf24; letter-spacing:1px;\">Enter ${marketplaceName}</span>`,
        message: '',
        confirmText: 'Enter',
        cancelText: 'Cancel',
        onConfirm: () => {
          if (marketplace.id === 'city2') {
            window.location.href = 'city2.html';
            return;
          }
          // All cities use travel logic only, no page navigation
          // Prevent entering districts for now
          // Character moves freely to desired location
          // This modal just closes, travel is handled below
        }
      });
        } else {
            // Get marketplace position
    const marketplacePositions = {
  'city2': { x: 46, y: 48 }, // City2
  'city3': { x: 62.5, y: 46.5 }, // City3
  'city4': { x: 23.5, y: 63 }, // City4
  'city5': { x: 73.8, y: 26.5 }, // City5
  'city6': { x: 56, y: 76 }, // Beginner's Town
  'city7': { x: 60, y: 20 }, // City7
  'city8': { x: 50, y: 32 }, // City8
  'city11': { x: 45.5, y: 63 }, // City11
  'marketplace1': { x: 32.5, y: 45 }, // Central Marketplace
  'marketplace2': { x: 67, y: 55 }, // Desert Trading Post
  'marketplace3': { x: 25, y: 31 }, // Castle Market
  'city12': { x: 39, y: 29 }, // City12
  'city13': { x: 75.5, y: 40 }, // City13
  'city14': { x: 52.5, y: 45 }, // City14
  'city15': { x: 68, y: 31 }, // City15
  'city16': { x: 20, y: 55 }, // City16
  'city17': { x: 72, y: 61 }, // City17
  'city19': { x: 72, y: 75 }, // City19
  'city20': { x: 81.5, y: 47 }, // City20
  'city21': { x: 57, y: 67 }, // City21
  'city22': { x: 17.5, y: 80 }, // City22
  'city23': { x: 38.5, y: 79 }, // City23
  'city24': { x: 38.5, y: 79 }  // City24
    };
            const marketPosition = marketplacePositions[marketplace.id];
           
            if (marketPosition) {
                const travelMinutes = parseFloat(convertDistanceToMinutes(distance));
                const destinationName = marketplace.dataset.name || 'Unknown City';
                // Require confirmation and endurance check
                if (window.WorldMapUIStats && window.showTravelConfirmation) {
                    window.showTravelConfirmation(travelMinutes, () => {
                        startTravel(marketPosition.x, marketPosition.y);
                    }, destinationName);
                } else {
                    // Fallback: start travel without confirmation
                    startTravel(marketPosition.x, marketPosition.y);
                }
            } else {
                // No position found, show error
                showGameModal({
                    title: 'Error',
                    message: 'Unable to travel to this location.',
                    confirmText: 'OK',
                    hideCancel: true
                });
            }
        }
    }
    
    function handleOtherPlayerClick(event) {
        event.stopPropagation();
        const player = event.currentTarget;
        const targetX = parseFloat(player.style.left);
        const targetY = parseFloat(player.style.top);
        const dx = targetX - playerPosition.x;
        const dy = targetY - playerPosition.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const travelMinutes = parseFloat(convertDistanceToMinutes(distance));
        
        const destinationName = player.querySelector('.character-name').textContent;
        if (window.WorldMapUIStats && window.showTravelConfirmation) {
            window.showTravelConfirmation(travelMinutes, () => {
                startTravel(targetX, targetY);
            }, destinationName);
        } else {
            startTravel(targetX, targetY);
        }
    }
    
    function showMessage(text) {
        // Create temporary message
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.9);
            color: #fbbf24;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 600;
            z-index: 1000;
            border: 1px solid rgba(251, 191, 36, 0.3);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6);
        `;
        message.textContent = text;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.remove();
        }, 3000);
    }
    
    function savePlayerPosition() {
        try {
            localStorage.setItem('worldmap.playerPosition', JSON.stringify(playerPosition));
        } catch(e) {
            // Silent fail
        }
    }
    
    function loadPlayerPosition() {
        try {
            const saved = localStorage.getItem('worldmap.playerPosition');
            if (saved) {
                playerPosition = JSON.parse(saved);
            }
        } catch(e) {
            // Use default position - middle bottom of map
            playerPosition = { x: 50, y: 85 };
        }
    }
    
    function updatePlayerPosition() {
        const playerCharacter = document.getElementById('playerCharacter');
        if (!playerCharacter) return;
        
        playerCharacter.style.left = playerPosition.x + '%';
        playerCharacter.style.top = playerPosition.y + '%';
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeCharacterSystem);
    } else {
        initializeCharacterSystem();
    }
})();

// Game-style modal pop-up
function showGameModal({ title, message, confirmText = 'OK', cancelText = 'Cancel', onConfirm, onCancel, hideCancel = false }) {
    // Remove any existing modal
    const oldModal = document.getElementById('game-modal');
    if (oldModal) oldModal.remove();
    const modal = document.createElement('div');
    modal.id = 'game-modal';
    modal.innerHTML = `
        <div style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(20,20,30,0.85);z-index:2000;display:flex;align-items:center;justify-content:center;">
            <div style="background:#181820;border:2px solid #222;border-radius:12px;box-shadow:0 0 18px #000b;padding:24px 28px;min-width:220px;max-width:90vw;text-align:center;position:relative;">
                <h2 style="font-family:'Cinzel',serif;font-size:1.3rem;color:#fbbf24;text-shadow:0 1px 4px #000b;margin-bottom:12px;">${title}</h2>
                <div style="font-size:1rem;color:#fff;margin-bottom:18px;">${message}</div>
                <div style="display:flex;gap:12px;justify-content:center;">
                    <button id="game-modal-confirm" style="background:#fbbf24;color:#222;font-weight:bold;font-size:1rem;padding:7px 18px;border-radius:6px;border:none;box-shadow:0 1px 4px #000b;cursor:pointer;">${confirmText}</button>
                    ${hideCancel ? '' : `<button id=\"game-modal-cancel\" style=\"background:#222;color:#fff;font-weight:bold;font-size:1rem;padding:7px 18px;border-radius:6px;border:none;box-shadow:0 1px 4px #000b;cursor:pointer;\">${cancelText}</button>`}
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('game-modal-confirm').onclick = () => {
        modal.remove();
        if (onConfirm) onConfirm();
    };
    if (!hideCancel) {
        document.getElementById('game-modal-cancel').onclick = () => {
            modal.remove();
            if (onCancel) onCancel();
        };
    }
}
