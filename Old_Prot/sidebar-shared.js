// Shared Sidebar Menu Injection
// Ensures consistent navigation across all pages.
(function(){
  // ================= Persistent Resource Ticker =================
  function injectResourceTicker(){
    // Only show ticker on world map, district lands, and token exchange pages
    const allowedPages = [
      '/boatloaned.html', // world map
      '/marketplace.html' // token exchange
    ];
    const currentPath = location.pathname.replace(/\\/g, '/').toLowerCase();
    if (!allowedPages.some(page => currentPath.endsWith(page))) {
      // Remove ticker if present
      const ticker = document.getElementById('resourceTicker');
      if (ticker) ticker.remove();
      return;
    }
    // Inject marketplace-wallstreet.js only once for global TOKENS and live prices
    if (!window._marketWallstreetInjected) {
      if (!document.querySelector('script[src$="marketplace-wallstreet.js"]')) {
        var script = document.createElement('script');
        // Always inject from root, regardless of current folder
        var rootPath = location.pathname.split('/').slice(0,1)[0] === '' ? '/' : '';
        script.src = rootPath + 'marketplace-wallstreet.js';
        script.defer = true;
        document.head.appendChild(script);
      }
      window._marketWallstreetInjected = true;
    }
    if(document.getElementById('resourceTicker')) {
      // Only update prices, do not re-inject or reset animation
      if(window._persistentTickerInjected && typeof window._updateTickerPrices === 'function') {
        window._updateTickerPrices();
      }
      return;
    }
    const ticker = document.createElement('div');
    ticker.id = 'resourceTicker';
    ticker.style = "position:fixed;bottom:0;left:0;width:100vw;height:48px;z-index:99999;background:linear-gradient(90deg,#101828 60%,#1e293b 100%);box-shadow:0 -2px 16px rgba(0,0,0,0.45);display:flex;align-items:center;overflow:hidden;font-family:'Inter',sans-serif;font-size:1.25em;font-weight:600;letter-spacing:.02em;user-select:none;";
    ticker.innerHTML = "<div id='tickerMarquee' style='display:flex;align-items:center;gap:36px;will-change:transform;'><span id='tickerLoading' style='color:#fbbf24;'>Loading token prices...</span></div>";
    document.body.appendChild(ticker);
    // Wait for TOKENS before rendering prices
    let waitForTokens = setInterval(function() {
      if (window.TOKENS) {
        if (typeof window._updateTickerPrices === 'function') window._updateTickerPrices();
        document.getElementById('tickerLoading')?.remove();
        clearInterval(waitForTokens);
      }
    }, 100);
    // Add styles
    if(!document.getElementById('resourceTickerStyles')){
      const st = document.createElement('style');
      st.id = 'resourceTickerStyles';
      st.textContent = "#resourceTicker span { white-space:nowrap; }";
      document.head.appendChild(st);
    }
    // Add script logic if not present
    if(!window._persistentTickerInjected){
      window._persistentTickerInjected = true;
      window._persistentTickerResources = [
        { icon:'🌲', name:'Wood', sym:'WOOD' },
        { icon:'🪙', name:'Gold', sym:'GLD' },
        { icon:'🪨', name:'Stone', sym:'STONE' },
        { icon:'🐖', name:'Pork', sym:'PORK' },
        { icon:'🛢️', name:'Oil', sym:'OIL' },
        { icon:'🌾', name:'Wheat', sym:'WHT' },
        { icon:'🥚', name:'Eggs', sym:'EGG' },
        { icon:'🥩', name:'Beef', sym:'BEEF' },
        { icon:'🐟', name:'Fish', sym:'FISH' },
        { icon:'🍎', name:'Apple', sym:'APPLE' },
        { icon:'🥔', name:'Potato', sym:'POTATO' },
        { icon:'🌽', name:'Corn', sym:'CORN' },
        { icon:'🧂', name:'Salt', sym:'SALT' },
        { icon:'🥛', name:'Milk', sym:'MILK' },
        { icon:'🍇', name:'Grapes', sym:'GRAPES' },
        { icon:'🥕', name:'Carrot', sym:'CARROT' },
        { icon:'🍗', name:'Chicken', sym:'CHICKEN' },
        { icon:'🍫', name:'Chocolate', sym:'CHOC' },
        { icon:'🫘', name:'Beans', sym:'BEANS' },
        { icon:'🍚', name:'Rice', sym:'RICE' },
        { icon:'🥈', name:'Silver', sym:'SILVER' },
        { icon:'🥉', name:'Copper', sym:'COPPER' },
        { icon:'🐔', name:'Poultry', sym:'POULTRY' },
        { icon:'₿', name:'Bitcoin', sym:'BTC' }
      ];
      function getArrow(change) {
        if (change > 0) return `<span style='color:#22c55e;font-size:1.2em;'>⬆</span> <span style='color:#22c55e;font-size:0.95em;'>(+${change.toFixed(1)}%)</span>`;
        if (change < 0) return `<span style='color:#ef4444;font-size:1.2em;'>⬇</span> <span style='color:#ef4444;font-size:0.95em;'>(${change.toFixed(1)}%)</span>`;
        return `<span style='color:#22c55e;font-size:1.2em;'>➡</span> <span style='color:#22c55e;font-size:0.95em;'>(+0.0%)</span>`;
      }
  function renderTicker() {
  // Expose a function to update prices only, without resetting animation
  window._updateTickerPrices = renderTicker;
        const marquee = document.getElementById('tickerMarquee');
        if (!marquee) return;
        marquee.innerHTML = '';
        for (let loop = 0; loop < 2; loop++) {
          window._persistentTickerResources.forEach(r => {
            let price = 0;
            let change = 0;
            if (window.TOKENS) {
              const t = window.TOKENS.find(tk => tk.sym === r.sym);
              if (t) {
                price = t.price;
                change = t.change24h;
              }
            }
            marquee.innerHTML += `<span style='display:flex;align-items:center;gap:8px;'><span style='font-size:1.3em;'>${r.icon}</span> ${r.name}: <span style='color:#fbbf24;'>${price.toFixed(6)}</span> ${getArrow(change)}</span>`;
          });
        }
      }
      renderTicker();
      let offset = 0;
      function animateTicker() {
        const marquee = document.getElementById('tickerMarquee');
        if (!marquee) return;
        offset -= 1.1;
        marquee.style.transform = `translateX(${offset}px)`;
        if (Math.abs(offset) > marquee.scrollWidth / 2) offset = 0;
        requestAnimationFrame(animateTicker);
      }
      animateTicker();
      setInterval(() => {
        renderTicker();
      }, 5000);
      window.addEventListener('spa:pageLoaded', renderTicker);
    }
  }
  injectResourceTicker();
  window.addEventListener('spa:pageLoaded', injectResourceTicker);
// Guarantee TOKENS and ticker after SPA navigation
window.addEventListener('spa:pageLoaded', function() {
  if (!window.TOKENS) {
    if (!document.querySelector('script[src$="marketplace-wallstreet.js"]')) {
      var script = document.createElement('script');
      // Always inject from root, regardless of current folder
      var rootPath = location.pathname.split('/').slice(0,1)[0] === '' ? '/' : '';
      script.src = rootPath + 'marketplace-wallstreet.js';
      script.defer = true;
      document.head.appendChild(script);
    }
  }
  injectResourceTicker();
});
  if (window.injectSharedSidebar) return; // prevent duplicate definitions

  // Flat menu (no section headers) per new requirement
  const FLAT_LINKS = [
    // Top 5 only (exact order)
  { href:'boatloaned.html', icon:'emoji', emoji:'🗺️', text:'World Map' },
  { href:'boatloaned.html#districts', icon:'emoji', emoji:'🏞️', text:'District Lands' },
  { href:'lands/my-lands.html', icon:'emoji', emoji:'🏠', text:'My Lands' },
  { href:'marketplace.html', icon:'emoji', emoji:'💹', text:'Token Exchange' },
  { href:'marketplace-trading.html', icon:'emoji', emoji:'🛒', text:'Marketplace' },
  { href:'inventory.html', icon:'emoji', emoji:'🎒', text:'Inventory' },
  { href:'bank.html', icon:'emoji', emoji:'🏦', text:'Bank' },
  { href:'quest.html', icon:'emoji', emoji:'📜', text:'Quest Menu' },
  { href:'Crafts/craft.html', icon:'emoji', emoji:'🛠️', text:'Skills', extraClass:'reload-crafts-link' },
  { href:'player-xp.html', icon:'emoji', emoji:'💪', text:"Player's XP" }
  ];

  function resolvePath(href){
    // Keep external or anchor untouched
    if(/^(https?:)/i.test(href) || href.startsWith('#')) return href;
    
    // Get current location info
    const currentPath = location.pathname.replace(/\\/g, '/');

    // If we're in the Crafts folder, always go up one level for root pages
    const inCraftsFolder = currentPath.includes('/Crafts/');
    if (inCraftsFolder && !href.startsWith('Crafts/')) {
      return '../' + href;
    }

    // Check if we're currently in the /lands/ folder
    const inLandsFolder = currentPath.includes('/lands/');
    const targetInLands = href.includes('lands/');
    if (inLandsFolder && targetInLands) {
      return href.replace('lands/', './');
    } else if (inLandsFolder && !targetInLands) {
      return '../' + href;
    } else if (!inLandsFolder && targetInLands) {
      return href;
    }
    return href;
  }

  function buildSidebar(){
    const sb = document.querySelector('.sidebar');
    if (!sb) return;
    sb.innerHTML = '';
    // Ensure consistent font (Inter) for epic theme pages too
    sb.classList.add('sidebar-font-inter');
    const currentPath = location.pathname.replace(/\\/g,'/');
    FLAT_LINKS.forEach(link => {
      const a = document.createElement('a');
      const raw = link.href;
      const resolvedHref = resolvePath(raw);
      a.href = resolvedHref;
      if(link.icon === 'emoji' && link.emoji) {
        a.innerHTML = `<span style="font-size:1.3em;vertical-align:middle;">${link.emoji}</span> ${link.text}`;
      } else {
        a.innerHTML = `<i class='${link.icon}'></i>${link.text}`;
      }
      if (link.extraClass) a.classList.add(link.extraClass);
      // If this is the crafts menu link and we're already on crafts, reload instead of navigating
      if (link.extraClass === 'reload-crafts-link' && currentPath.toLowerCase().includes('/crafts/craft.html')) {
        a.addEventListener('click', function(e) {
          e.preventDefault();
          location.reload();
        });
      }
      // More precise active link detection
      const normalizedCurrent = currentPath.replace(/\\/g, '/').toLowerCase();
      const normalizedRaw = raw.toLowerCase();
      if (normalizedCurrent.endsWith('/' + normalizedRaw) || 
          normalizedCurrent.endsWith('\\' + normalizedRaw.replace(/\//g, '\\')) ||
          (normalizedCurrent.includes('/' + normalizedRaw) && normalizedCurrent.split('/').pop() === normalizedRaw.split('/').pop())) {
        a.classList.add('active');
      }
      sb.appendChild(a);
    });
    ensureWalletToggle();
    // Font normalization (ensure Inter across sidebar regardless of theme)
    if (!document.getElementById('sidebarFontNormalize')){
      const style = document.createElement('style');
      style.id = 'sidebarFontNormalize';
      style.textContent = `.sidebar, .sidebar a, #sidebarThemeToggle{ font-family:'Inter', sans-serif !important; }`;
      document.head.appendChild(style);
    }
    // Dispatch event for listeners (theme toggle or other future hooks)
    document.dispatchEvent(new CustomEvent('sidebar:ready'));
    // After base links, append servers section
    renderServersSection();
    ensureTopbarBaseResources();
  }

  function injectSharedSidebar(){ buildSidebar(); }
  window.injectSharedSidebar = injectSharedSidebar;
  document.addEventListener('DOMContentLoaded', injectSharedSidebar);

  // Inject base currency/resource indicators into topbar if not present
  function ensureTopbarBaseResources(){
    const res = document.querySelector('.topbar .resources');
    if(!res) return;
    // ...existing code...
    // Do not auto-inject coins panel on pages that don't need it; keep UI minimal per inventory topbar rules
    // Removed shoe token panel (was showing 0 and deemed unnecessary on world map)
  }

  // Ensure Boxicons font is available globally
  function ensureIconFont(){
    const hasBoxicons = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .some(l => /boxicons/i.test(l.href||''));
    if(!hasBoxicons){
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css';
      document.head.appendChild(link);
    }
  }

  // Inject minimal styles so the topbar looks consistent even on pages without worldmap CSS
  function ensureTopbarStyles(){
    if(document.getElementById('globalTopbarStyles')) return;
    const st = document.createElement('style');
    st.id = 'globalTopbarStyles';
    st.textContent = `
      .topbar{display:flex;justify-content:space-between;align-items:center;background:#101828;padding:10px 20px;border-bottom:1px solid #1e293b}
      .topbar .logo{font-size:20px;font-weight:700;color:#fbbf24;display:flex;align-items:center;gap:8px}
      .topbar .resources{display:flex;gap:8px;align-items:center}
      .wallet-btn{padding:8px 22px;background:#fbbf24;color:#000;border-radius:10px;font-weight:700;font-size:14px;display:flex;align-items:center;gap:8px;cursor:pointer;border:none;letter-spacing:.4px;box-shadow:0 3px 10px rgba(251,191,36,.28), inset 0 0 3px rgba(255,255,255,.35);transition:background .25s, transform .18s, box-shadow .25s}
      .wallet-btn:hover{background:#f59e0b;transform:translateY(-2px);box-shadow:0 6px 18px rgba(251,191,36,.55), inset 0 0 6px rgba(255,255,255,.5)}
      .wallet-btn i{font-size:20px}
      .resource-box{display:flex;align-items:center;gap:6px;font-size:13px;color:#e2e8f0;padding:3px 10px 4px;border:1px solid #fff;border-radius:6px;cursor:default;line-height:1.1}
      .resource-box i{font-size:16px}
      .resource-btc i{color:#facc15}
      .resource-coin i{color:#38bdf8}
      body.has-fixed-topbar .main{padding-top:20px}
      .sidebar, .sidebar a, .sidebar .servers-section, .sidebar .servers-title, .sidebar .server-btn,
      .topbar, .topbar .logo, .topbar-btn, .main, .header, .cards, .stat-card, .stat-label, .stat-value,
      .tier-system-inline, .tier-inline-item, .tier-badge, .tier-inline-desc {
        font-family: 'Inter', sans-serif !important;
        font-weight: 700 !important;
      }
    `;
    document.head.appendChild(st);
  }

  // Keep topbar currency displays in sync with currency store
  function syncTopbarCurrencyDisplay(){
    try{
      const raw = JSON.parse(localStorage.getItem('rt.currencies.v1')||'null') || {};
      const btc = typeof raw.bitcoin === 'number' ? raw.bitcoin : 25.0;
      const coins = typeof raw.coins === 'number' ? raw.coins : 5_000_000;
      const btcEl = document.getElementById('rtBtcAmt');
      const coinEl = document.getElementById('rtCoinAmt');
      if(btcEl) btcEl.textContent = btc.toFixed(1);
      if(coinEl) coinEl.textContent = coins.toLocaleString();
    }catch{}
  }
  window.addEventListener('storage', (e)=>{ if(e.key==='rt.currencies.v1') syncTopbarCurrencyDisplay(); });

  // ================= Single-Page Style Navigation (Lightweight) =================
  // Intercepts sidebar link clicks and loads target page's main content via fetch
  // without a full page reload. Falls back gracefully if fetch or parsing fails.
  function enableSpaNavigation(){
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;
    sidebar.addEventListener('click', async (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href === '#' || href.startsWith('http')) return; // external or placeholder
      // Normalize to absolute URL
      const abs = new URL(a.href, location.origin).toString();
      // If already on this logical page (simple contains check) prevent redundant load
      if (location.pathname === new URL(abs).pathname) return; // let default handle initial load case
      e.preventDefault();
      await loadPageIntoMain(abs, { push:true });
    });
    window.addEventListener('popstate', () => {
      loadPageIntoMain(location.href, { push:false });
    });
  }

  async function loadPageIntoMain(url, opts){
    try{
      const main = document.querySelector('.main');
      if (!main) return (location.href = url); // fallback full
      main.classList.add('spa-loading');
      const res = await fetch(url, { credentials:'same-origin' });
      if (!res.ok){ main.classList.remove('spa-loading'); return (location.href = url); }
      const html = await res.text();
      const temp = document.createElement('div');
      temp.innerHTML = html;
      // Try to find .main in fetched document
      const fetchedMain = temp.querySelector('.main');
      if (!fetchedMain){ main.classList.remove('spa-loading'); return (location.href = url); }
      // Swap content
      main.innerHTML = fetchedMain.innerHTML;
      // Update active link styling
      updateActiveLinks(url);
      // Load any page-specific scripts that were not yet loaded
      loadPageScripts(temp, url);
      // If the fetched page contains the tech tree container but the tech tree script wasn't previously loaded, load it now.
      if(main.querySelector('#techTree')){
        if(!window.__techTreeLoaded){
          const s = document.createElement('script');
          s.src = 'tech-tree.js';
          s.onload = ()=>{ document.dispatchEvent(new Event('tech:maybeRender')); };
          document.head.appendChild(s);
        } else {
          // Script already present; trigger a render refresh
            document.dispatchEvent(new Event('tech:maybeRender'));
        }
      }
      if (opts && opts.push){ history.pushState({}, '', url); }
      main.classList.remove('spa-loading');
      // Dispatch event after content swap
      document.dispatchEvent(new CustomEvent('spa:pageLoaded', { detail:{ url } }));
    }catch(err){ console.warn('SPA load failed, falling back', err); location.href = url; }
  }

  function updateActiveLinks(targetUrl){
    const path = new URL(targetUrl, location.origin).pathname;
    document.querySelectorAll('.sidebar a').forEach(a => {
      a.classList.remove('active');
      try{
        const aPath = new URL(a.href, location.origin).pathname;
        if (aPath === path) a.classList.add('active');
      }catch{}
    });
  }

  function loadPageScripts(rootFragment, url){
    // External src scripts (avoid reloading duplicates)
    const existingSrc = Array.from(document.querySelectorAll('script[src]')).map(s=>s.getAttribute('src'));
    rootFragment.querySelectorAll('script[src]').forEach(scr => {
      const src = scr.getAttribute('src');
      if(!src) return;
      if(existingSrc.includes(src)) return;
      const s = document.createElement('script');
      s.src = src;
      s.defer = true;
      document.head.appendChild(s);
    });
    // Inline scripts inside fetched fragment need to be executed manually
    rootFragment.querySelectorAll('script:not([src])').forEach(inline => {
      if(!inline.textContent.trim()) return;
      try{
        const exec = document.createElement('script');
        exec.textContent = inline.textContent + '\n//# sourceURL=spa-inline-' + Date.now();
        document.head.appendChild(exec);
        exec.remove();
      }catch(err){ console.warn('Inline script exec failed', err); }
    });
  }

  // Minimal CSS for loading state (injected once)
  (function ensureSpaStyle(){
    if (document.getElementById('spaNavStyles')) return;
    const st = document.createElement('style');
    st.id = 'spaNavStyles';
    st.textContent = `.spa-loading{ opacity:0.35; filter:blur(1px); transition:opacity .25s; }`;
    document.head.appendChild(st);
  })();

  // Disable SPA navigation entirely on file:// to prevent broken relative fetches
  if(location.protocol !== 'file:'){
    document.addEventListener('sidebar:ready', enableSpaNavigation);
  }

  // Re-apply font normalization after SPA page loads and theme toggle
  function applySidebarFontNormalization(){
    try{
      const sb = document.querySelector('.sidebar');
      if(!sb) return;
      sb.classList.add('sidebar-font-inter');
    }catch{}
  }
  document.addEventListener('spa:pageLoaded', applySidebarFontNormalization);
  document.addEventListener('sidebar:ready', applySidebarFontNormalization);
  document.addEventListener('DOMContentLoaded', applySidebarFontNormalization);

  // Inject a style block once for the font class
  (function ensureSidebarFontStyle(){
    if(document.getElementById('sidebarFontInterClass')) return;
    const st = document.createElement('style'); st.id='sidebarFontInterClass';
    st.textContent = `.sidebar.sidebar-font-inter, .sidebar.sidebar-font-inter a, .sidebar.sidebar-font-inter #sidebarThemeToggle, .sidebar.sidebar-font-inter button{ font-family:'Inter',sans-serif !important; }`;
    document.head.appendChild(st);
  })();

  // ===================== Servers Section =====================
  const SERVER_KEY = 'rt.current.server';
  const SERVER_COUNTS_KEY = 'rt.server.counts';
  const SERVERS = [
    { id:'na-1', name:'North America 1', capacity:5000 },
    { id:'na-2', name:'North America 2', capacity:5000 },
    { id:'na-3', name:'North America 3', capacity:5000 },
    { id:'eu-1', name:'Europe 1', capacity:5000 },
    { id:'eu-2', name:'Europe 2', capacity:5000 },
    { id:'eu-3', name:'Europe 3', capacity:5000 },
    { id:'asia-1', name:'Asia 1', capacity:5000 },
    { id:'asia-2', name:'Asia 2', capacity:5000 },
    { id:'asia-3', name:'Asia 3', capacity:5000 },
    { id:'oce-1', name:'Oceania 1', capacity:5000 },
    { id:'oce-2', name:'Oceania 2', capacity:5000 },
    { id:'sa-1', name:'South America 1', capacity:5000 },
    { id:'sa-2', name:'South America 2', capacity:5000 },
    { id:'af-1', name:'Africa 1', capacity:5000 },
    { id:'af-2', name:'Africa 2', capacity:5000 },
    { id:'me-1', name:'Middle East 1', capacity:5000 },
    { id:'me-2', name:'Middle East 2', capacity:5000 },
    { id:'ru-1', name:'Russia 1', capacity:5000 },
    { id:'ru-2', name:'Russia 2', capacity:5000 },
    { id:'global-1', name:'Global Event 1', capacity:5000 },
    { id:'global-2', name:'Global Event 2', capacity:5000 }
  ];
  function loadCurrentServer(){ try{ return localStorage.getItem(SERVER_KEY) || SERVERS[0].id; }catch{ return SERVERS[0].id; } }
  function saveCurrentServer(id){ try{ localStorage.setItem(SERVER_KEY,id); }catch{} }
  function loadServerCounts(){ try{ const o = JSON.parse(localStorage.getItem(SERVER_COUNTS_KEY)||'{}'); return o&&typeof o==='object'? o : {}; }catch{ return {}; } }
  function saveServerCounts(o){ try{ localStorage.setItem(SERVER_COUNTS_KEY, JSON.stringify(o)); }catch{} }
  function simulateCounts(){
    const counts = loadServerCounts();
    SERVERS.forEach(s => {
      let base = counts[s.id];
      if(typeof base !== 'number') {
        // Initialize near capacity: 170 - 195
        base = 170 + Math.floor(Math.random()*26); // 170..195
      }
      // Small fluctuation -3 .. +4
      const delta = Math.floor(Math.random()*8) - 3; // -3..+4
      let next = base + delta;
      if(next < 165) next = 165 + Math.floor(Math.random()*10); // bounce back into high range
      if(next >= s.capacity) next = s.capacity - 1 - Math.floor(Math.random()*2); // avoid full 200 to show headroom
      counts[s.id] = next;
    });
    saveServerCounts(counts);
    return counts;
  }
  let serverRefreshTimer = null;
  function startServerSimulation(){
    if(serverRefreshTimer) return;
    serverRefreshTimer = setInterval(()=>{ simulateCounts(); updateServersLive(); }, 8000);
  }
  function stopServerSimulation(){ if(serverRefreshTimer){ clearInterval(serverRefreshTimer); serverRefreshTimer=null; } }

  function renderServersSection(){
    const sb = document.querySelector('.sidebar');
    if(!sb) return;
    // Remove old section if any (during rebuild)
    const old = sb.querySelector('.servers-section'); if(old) old.remove();
    const wrap = document.createElement('div'); wrap.className='servers-section';
    const title = document.createElement('div'); title.className='servers-title'; title.textContent='Servers';
    const list = document.createElement('div'); list.className='servers-list';
    const counts = simulateCounts();
    const current = loadCurrentServer();
    SERVERS.forEach(s => {
      const btn = document.createElement('button');
      btn.type='button'; btn.className='server-btn';
      const c = counts[s.id] ?? 0;
      const pct = Math.min(100, Math.round((c / s.capacity)*100));
      btn.innerHTML = `<span class='srv-name'>${s.name}</span><span class='srv-count'>${c}/${s.capacity}</span><span class='srv-bar'><span style='width:${pct}%;'></span></span>`;
      if(s.id === current) btn.classList.add('active');
      btn.addEventListener('click', ()=>{
        saveCurrentServer(s.id);
        updateServersLive();
        document.dispatchEvent(new CustomEvent('server:changed', { detail:{ server:s.id } }));
      });
      list.appendChild(btn);
    });
    wrap.appendChild(title); wrap.appendChild(list);
    sb.appendChild(wrap);
    ensureServerStyles();
    startServerSimulation();
  }

  function updateServersLive(){
    const sb = document.querySelector('.sidebar'); if(!sb) return;
    const counts = loadServerCounts();
    const current = loadCurrentServer();
    sb.querySelectorAll('.servers-section .server-btn').forEach(btn => {
      const nameEl = btn.querySelector('.srv-name'); if(!nameEl) return;
      const server = SERVERS.find(s => s.name === nameEl.textContent);
      if(!server) return;
      const c = counts[server.id] ?? 0;
      const pct = Math.min(100, Math.round((c / server.capacity)*100));
      const countEl = btn.querySelector('.srv-count'); if(countEl) countEl.textContent = `${c}/${server.capacity}`;
      const bar = btn.querySelector('.srv-bar span'); if(bar) bar.style.width = pct + '%';
      btn.classList.toggle('active', server.id === current);
    });
  }

  function ensureServerStyles(){
    if(document.getElementById('serversSectionStyles')) return;
    const st = document.createElement('style'); st.id='serversSectionStyles';
    st.textContent = `
      .servers-section{margin:14px 10px 18px;padding:12px 10px 14px;border:1px solid rgba(255,255,255,0.15);border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02));font-family:'Inter',sans-serif;}
      .servers-section .servers-title{font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#fbbf24;margin:0 2px 8px;display:flex;align-items:center;gap:6px;}
      body.theme-parchment .servers-section .servers-title{color:#8b4b12;}
      .servers-section .servers-list{display:flex;flex-direction:column;gap:6px;}
      .servers-section .server-btn{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border:1px solid rgba(255,255,255,0.15);background:rgba(0,0,0,0.25);color:#e2e8f0;border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;letter-spacing:.3px;transition:background .25s,border-color .25s;}
      .servers-section .server-btn .srv-name{flex:1;text-align:left;}
      .servers-section .server-btn .srv-count{font-weight:700;font-size:11px;color:#fbbf24;}
      .servers-section .server-btn .srv-bar{position:absolute;inset:auto 4px 4px 4px;height:4px;background:rgba(255,255,255,0.08);border-radius:3px;overflow:hidden;}
      .servers-section .server-btn .srv-bar span{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#0ea5e9);box-shadow:0 0 4px rgba(56,189,248,0.6);transition:width .6s;}
      .servers-section .server-btn:hover{background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.35);}
      .servers-section .server-btn.active{background:rgba(251,191,36,0.15);border-color:#fbbf24;box-shadow:0 0 0 1px rgba(251,191,36,0.4),0 2px 8px rgba(0,0,0,0.4);}
      body.theme-parchment .servers-section .server-btn{background:linear-gradient(90deg,rgba(255,255,255,0.55),rgba(255,255,255,0.15));border:1px solid rgba(139,75,18,0.4);color:#3c2f25;}
      body.theme-parchment .servers-section .server-btn .srv-count{color:#8b4b12;}
      body.theme-parchment .servers-section .server-btn .srv-bar{background:rgba(139,75,18,0.15);}
      body.theme-parchment .servers-section .server-btn .srv-bar span{background:linear-gradient(90deg,#c89d36,#8b4b12);box-shadow:0 0 4px rgba(139,75,18,0.5);}
      body.theme-parchment .servers-section .server-btn.active{background:linear-gradient(90deg,#f9e4b5,#efd9a4);border-color:#8b4b12;box-shadow:0 0 0 1px rgba(139,75,18,0.45),0 2px 8px rgba(0,0,0,0.35);}
    `;
    document.head.appendChild(st);
  }

  // Re-render servers after SPA navigation or theme toggle
  document.addEventListener('spa:pageLoaded', renderServersSection);
  document.addEventListener('sidebar:ready', renderServersSection);
  document.addEventListener('server:changed', updateServersLive);
  document.addEventListener('DOMContentLoaded', () => setTimeout(updateServersLive, 100));

  // ================= Global Economy & Wallet Panel =================
  (function initGlobalEconomy(){
    if(window.GameEconomy) return; // singleton
    window.GameEconomy = {
      // Treat mainBalance as BTC holdings
      mainBalance: 10, // 10 BTC initial
      realmTokens: 10 * 100000, // 1,000,000 realm tokens default (100,000 x BTC amount)
      exchangeRates: {
        btcToRealm: 100000, // 1 BTC = 100,000 Realm Tokens
        realmToPit: 1       // 1 Realm Token -> 1 Pit token (internal casino unit)
      }
    };
    // Initialize pit wallet with 20,000 pit tokens if lottery exists later
    document.addEventListener('pit:ready', ()=>{
      if(window.PitLottery && !window.PitLottery.__initialSeed){
        window.PitLottery.addPitFunds(20000);
        window.PitLottery.__initialSeed = true;
      }
    });
  })();

  function ensureWalletStyles(){
    if(document.getElementById('walletPanelStyles')) return;
    const st = document.createElement('style');
    st.id = 'walletPanelStyles';
    st.textContent = `
  /* Removed injected wallet button; using existing .wallet-btn on page */
    #walletPanel{position:absolute;top:46px;right:10px;width:300px;background:#0f172a;border:1px solid #334155;border-radius:10px;padding:14px 16px;font-size:12px;color:#cbd5e1;z-index:1500;box-shadow:0 4px 18px rgba(0,0,0,.4);display:none;}
    #walletPanel h3{margin:0 0 8px;font-size:14px;color:#fbbf24;}
    #walletPanel section{margin-top:10px;padding-top:10px;border-top:1px solid #1e293b;}
    #walletPanel label{display:block;margin:6px 0 4px;font-weight:600;font-size:11px;letter-spacing:.5px;color:#94a3b8;text-transform:uppercase;}
    #walletPanel input{width:100%;background:#1e293b;border:1px solid #334155;color:#f1f5f9;padding:6px 8px;border-radius:6px;font-size:12px;}
    #walletPanel button.action{margin-top:6px;width:100%;background:#fbbf24;color:#000;border:none;padding:6px 10px;font-weight:600;border-radius:6px;cursor:pointer;font-size:12px;}
    #walletPanel button.action.secondary{background:#38bdf8;color:#082f49;}
    #walletPanel .balances{display:flex;flex-direction:column;gap:4px;font-size:12px;margin-bottom:4px;}
    #walletPanel .small{font-size:11px;color:#64748b;margin-top:4px;}
    #walletPanel .close-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;}
    #walletPanel .close-row button{background:#1e293b;color:#94a3b8;border:1px solid #334155;padding:2px 6px;border-radius:4px;font-size:11px;cursor:pointer;}
    `;
    document.head.appendChild(st);
  }

  function ensureWalletToggle(){
    ensureWalletStyles();
    // Do not create a new button; hook existing .wallet-btn if present
    buildWalletPanel();
    updateWalletDisplay();
    // Ensure we have a dedicated wallet button (some pages reused .wallet-btn for Refresh)
    try{
      // Find all wallet-btn elements
      const btns = Array.from(document.querySelectorAll('.wallet-btn'));
      // Identify a refresh-style button (icon refresh or text contains Refresh)
      const isRefreshBtn = b => /refresh/i.test(b.textContent) || (b.querySelector('i') && /bx-refresh/.test(b.querySelector('i').className));
      const walletExists = btns.find(b => b.dataset.role==='wallet' || /wallet/i.test(b.textContent));
      let refreshBtns = btns.filter(isRefreshBtn);
      // Wallet button injection removed
      // Recompute after potential insertion
      const walletButton = document.querySelector('.wallet-btn[data-role="wallet"], .wallet-btn#globalWalletBtn');
      if(walletButton && !walletButton.dataset.walletBound){
        walletButton.addEventListener('click', toggleWalletPanel);
        walletButton.dataset.walletBound='1';
      }
      // Bind refresh buttons to hard reset (full game reset) if not already bound
      function performGlobalReset(){
        try{
          // Reset sessionStorage stats for XP/endurance
          sessionStorage.setItem('endurancePoints', '0');
          sessionStorage.setItem('strengthPoints', '0');
          sessionStorage.setItem('currentEndurance', '100');
          // ...existing code for localStorage reset...
          const prefixes = [
            'inventory.', 'lands.tiles.', 'lands.migrated.', 'landManagement', 'rt.currencies.',
            'worldmap.', 'player.', 'pit.', 'eggHunt', 'pinball.', 'shoes.', 'income.shoes', 'skills.',
            'bankVaultData'
          ];
          const toRemove = [];
          for(let i=0;i<localStorage.length;i++){
            const k = localStorage.key(i);
            if(prefixes.some(p => k.startsWith(p))) toRemove.push(k);
          }
          toRemove.push('lands.my');
          toRemove.push('lands.ownership');
          toRemove.push('bank.vault');
          toRemove.forEach(k => localStorage.removeItem(k));
          try{
            const payload = { source: 'global-reset-'+Date.now(), at: Date.now() };
            localStorage.setItem('rt.refresh', JSON.stringify(payload));
            if(window.BroadcastChannel){ const ch = new BroadcastChannel('rt-refresh'); ch.postMessage(payload); }
          }catch{}
        }catch{}
        location.reload();
      }
      window.performGlobalReset = window.performGlobalReset || performGlobalReset;
      refreshBtns = Array.from(document.querySelectorAll('.wallet-btn')).filter(isRefreshBtn); // update list
      refreshBtns.forEach(b => {
        if(!b.dataset.refreshBound){
          b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); performGlobalReset(); });
          b.dataset.refreshBound='1';
        }
      });
    }catch(e){ /* non-fatal */ }
  }

  // Ensure a unified topbar (BTC, Coins, Wallet, Refresh) exists on every page.
  // If a page lacks .topbar, we create a minimal one at body start.
  function ensureGlobalTopbar(){
    ensureIconFont();
    ensureTopbarStyles();
    let topbar = document.querySelector('.topbar');
    if(!topbar){
      topbar = document.createElement('div');
      topbar.className='topbar';
      topbar.style.display='flex';
      topbar.style.justifyContent='space-between';
      topbar.style.alignItems='center';
      topbar.style.background='#101828';
      topbar.style.padding='10px 20px';
      topbar.style.borderBottom='1px solid #1e293b';
      // Insert at top
      document.body.insertBefore(topbar, document.body.firstChild);
    }
    // Ensure left logo present
    if(!topbar.querySelector('.logo')){
      const logo = document.createElement('div');
      logo.className='logo';
      logo.innerHTML = "<i class='bx bxs-castle'></i> Realm Traders";
      topbar.appendChild(logo);
    }
    // Ensure resources cluster
    let resources = topbar.querySelector('.resources');
    if(!resources){
      resources = document.createElement('div');
      resources.className='resources';
      resources.style.display='flex';
      resources.style.gap='8px';
      resources.style.alignItems='center';
      topbar.appendChild(resources);
    }
    // Wallet button injection removed
    // Add Reset All button to the right of the wallet button
    if(!resources.querySelector('.wallet-btn.reset-all-btn')){
      const resetBtn = document.createElement('button');
      resetBtn.className = 'wallet-btn reset-all-btn';
  resetBtn.innerHTML = "<i class='bx bx-reset'></i> Refresh";
      resources.appendChild(resetBtn);
      resetBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        if(window.performGlobalReset) window.performGlobalReset();
      });
    }
    // After structural guarantees, inject resource boxes & bind wallet/reset
    ensureTopbarBaseResources && ensureTopbarBaseResources();
    ensureWalletToggle();
    syncTopbarCurrencyDisplay();

    // Remove wallet/currency summary from topbar. Only Change Character and Refresh remain.
  }
  window.ensureGlobalTopbar = window.ensureGlobalTopbar || ensureGlobalTopbar;
  document.addEventListener('DOMContentLoaded', ()=>{ try{ ensureGlobalTopbar(); }catch{} });

  function buildWalletPanel(){
    if(document.getElementById('walletPanel')) return;
    const panel = document.createElement('div');
    panel.id = 'walletPanel';
    panel.innerHTML = `
      <div class='close-row'><h3>Wallet</h3><button id='walletCloseBtn'>&times;</button></div>
      <div class='balances' id='walletBalances'></div>
      <section>
        <label>BTC -> Realm Tokens</label>
        <input type='number' id='convertMainToRealmInput' placeholder='BTC amount'>
        <button class='action' id='convertMainToRealmBtn'>Acquire Realm Tokens</button>
        <div class='small'>Rate: 1 BTC =&gt; ${window.GameEconomy.exchangeRates.btcToRealm.toLocaleString()} Realm</div>
      </section>
      <section>
        <label>Realm Tokens -> Pit Wallet</label>
        <input type='number' id='realmToPitInput' placeholder='Realm token amount'>
        <button class='action secondary' id='realmToPitBtn'>Swap To Pit</button>
        <div class='small'>Rate: 1 Realm =&gt; ${window.GameEconomy.exchangeRates.realmToPit} Pit</div>
      </section>
      <section>
        <label style='opacity:.6;'>Pit Wallet -> BTC</label>
        <div class='small'>Direct withdrawal disabled.</div>
      </section>
    `;
    document.body.appendChild(panel);
    panel.querySelector('#walletCloseBtn').addEventListener('click', ()=>{ panel.style.display='none'; });
    panel.querySelector('#convertMainToRealmBtn').addEventListener('click', ()=>{
      const amt = Number(panel.querySelector('#convertMainToRealmInput').value);
      if(!amt || amt<=0) return;
      if(GameEconomy.mainBalance < amt) return alert('Not enough BTC');
      GameEconomy.mainBalance -= amt;
      GameEconomy.realmTokens += amt * GameEconomy.exchangeRates.btcToRealm;
      document.dispatchEvent(new CustomEvent('economy:changed'));
      updateWalletDisplay();
      panel.querySelector('#convertMainToRealmInput').value='';
    });
    panel.querySelector('#realmToPitBtn').addEventListener('click', ()=>{
      const amt = Number(panel.querySelector('#realmToPitInput').value);
      if(!amt || amt<=0) return;
      if(GameEconomy.realmTokens < amt) return alert('Not enough realm tokens');
      GameEconomy.realmTokens -= amt;
      if(window.PitLottery){
        window.PitLottery.addPitFunds(amt * GameEconomy.exchangeRates.realmToPit);
      }
      document.dispatchEvent(new CustomEvent('economy:changed'));
      updateWalletDisplay();
      panel.querySelector('#realmToPitInput').value='';
    });
    // Removed pit -> main withdraw pathway
  }

  function toggleWalletPanel(){
    const panel = document.getElementById('walletPanel');
    if(!panel) return;
    panel.style.display = panel.style.display === 'none' || panel.style.display === '' ? 'block' : 'none';
    if(panel.style.display === 'block') updateWalletDisplay();
  }

  function formatCompact(num){
    if(num < 100000) return num.toLocaleString();
    if(num < 1_000_000) return (num/1000).toFixed(1).replace(/\.0$/,'')+ 'K';
    if(num < 1_000_000_000) return (num/1_000_000).toFixed(2).replace(/\.0+$/,'').replace(/\.([0-9])0$/,'.$1') + 'M';
    return (num/1_000_000_000).toFixed(2).replace(/\.0+$/,'').replace(/\.([0-9])0$/,'.$1') + 'B';
  }

  function updateWalletDisplay(){
    const el = document.getElementById('walletBalances');
    if(!el) return;
    const pitBal = window.PitLottery ? window.PitLottery.getPitBalance() : 0;
    const realmInBtc = GameEconomy.realmTokens / GameEconomy.exchangeRates.btcToRealm;
    el.innerHTML = `
      <div>BTC Balance: <span style='color:#fbbf24;'>${GameEconomy.mainBalance.toFixed(8)}</span></div>
      <div>Realm Tokens: <span style='color:#38bdf8;'>${formatCompact(GameEconomy.realmTokens)}</span> <span style='color:#94a3b8;'>(≈ ${realmInBtc.toFixed(8)} BTC)</span></div>
      <div>Pit Wallet: <span style='color:#34d399;'>${pitBal.toFixed(2)}</span></div>
    `;
  }

  document.addEventListener('pit:balanceChanged', updateWalletDisplay);
  document.addEventListener('economy:changed', updateWalletDisplay);
})();
