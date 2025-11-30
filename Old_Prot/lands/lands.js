// Lands System: District Tiles, Listings, Sales, Ownership, and My Lands
/* Lightweight but complete implementation matching First5Menus HTML. */
(function(){
// F12 debug: log district and tile info
window.addEventListener('keydown', function(e) {
	if (e.key === 'F12') {
		const grid = document.querySelector('#landGrid');
		if (grid) {
			const tiles = Array.from(grid.children).map(el => ({
				id: el.dataset.tileId,
				row: el.dataset.row,
				col: el.dataset.col,
				classes: el.className
			}));
			console.log('F12 DEBUG:', {
				district: window.location.search,
				tiles
			});
			alert('F12 Debug: See console for district/tile info');
		}
	}
});
	const LANDS_KEYS = {
		ownership: 'lands.ownership',
		my: 'lands.my',
		tilesPrefix: 'lands.tiles.'
	};
	// Grid dimensions for the land tiles layout
	const GRID_COLS = 11;
	// Cross-page refresh bus: reset origin to tile #1 when user clicks Refresh
	const REFRESH_KEY = 'rt.refresh';
	function resetOriginsToStart(){
		try {
			Object.keys(PRESETS||{}).forEach(did => {
				setOriginIndex(did, 0);
				// Reset all tiles for this district
				const count = resolveTilesCount(did);
				const tiles = Array.from({length: count}, (_, i) => ({
					id: `${did}#${i+1}`,
					districtId: did,
					listed: false,
					price: null,
					owner: null,
					sold: false,
					resource: PRESETS[did]?.resource || 'Chicken',
					icon: PRESETS[did]?.icon || '\uD83D\uDC14'
				}));
				// Seed marketplace cluster and special tiles
				MARKET_CLUSTER_IDX.forEach(i => { if (i >= 0 && i < tiles.length) { tiles[i].marketplace = true; } });
				const marketIdx = 28 - 1;
				if (tiles[marketIdx]) tiles[marketIdx].specialMarket = true;
				const bankIdx = 41 - 1;
				if (tiles[bankIdx]) tiles[bankIdx].specialBank = true;
				saveTiles(did, tiles);
			});
		} catch {}
	}
	function onRefreshMessage(msg){
		try{
			let lands = [];
			lands = JSON.parse(localStorage.getItem(LANDS_KEYS.my)||'[]');
			if (!lands.includes('verdant-1#2')) {
				lands.unshift('verdant-1#2');
				localStorage.setItem(LANDS_KEYS.my, JSON.stringify(lands));
			}
			return lands;
			// If on a district page, update pawn and clear travel UI
			const grid = qs('#landGrid'); if (grid){
				let { id } = parseQ();
				if (!id || !PRESETS[id]){ const keys = Object.keys(PRESETS); if(keys.length) id = keys[0]; }
				if (id){ placePawn(id); clearTravelHighlights(); const inf=qs('#travelInfo'); if(inf) inf.innerHTML=''; }
			}
		}catch{}
	}
	try{ if (window.BroadcastChannel){ const ch = new BroadcastChannel('rt-refresh'); ch.onmessage = (e)=> onRefreshMessage(e.data); } }catch{}
	window.addEventListener('storage', (e) => { if (e.key === REFRESH_KEY){ try{ onRefreshMessage(JSON.parse(e.newValue||'null')); }catch{} } });
	const POS_PREFIX = 'lands.position.'; // per-district origin index
	const SECONDS_PER_TILE = 3; // base travel time per orthogonal step
	// Endurance, HP, Mana now use worldmap-ui.js system
	// Pending move selection
	let PENDING_MOVE = null; // { did, fromIndex, toIndex, steps, seconds, endCost }
	// Transit state
	const TRAVEL_PROGRESS_SECONDS = 3; // visual travel time
	let IN_TRANSIT = false;
	let __transitInterval = null;
	let __transitTimeout = null;
	// Inventory
	const INV_KEY = 'player.inventory.v1';
	const PRESETS = {
	'verdant-1': { name: 'District 1', tier: 1, tiles: 5000, resource: 'Chicken', icon: '\uD83D\uDC14' },
	'verdant-2': { name: 'District 2',   tier: 2, tiles: 5000, resource: 'Wood', icon: '\uD83C\uDF32' },
	'verdant-3': { name: 'District 3',   tier: 3, tiles: 5000, resource: 'Cherry Pickings', icon: '\uD83C\uDF52' },
	'verdant-4': { name: 'District 4',  tier: 4, tiles: 5000, resource: 'Gold', icon: '\uD83D\uDC8E' },
	// New higher-tier districts
	'verdant-5': { name: 'District 5',  tier: 5, tiles: 5000, resource: 'Iron', icon: '<img src="../assets/resources/Metals/iron.png" alt="Iron" style="width:1em;height:1em;vertical-align:middle;object-fit:contain;" />' },
	'verdant-6': { name: 'District 6',  tier: 6, tiles: 5000, resource: 'Fire Essence', icon: '\uD83D\uDD25' },
	'verdant-7': { name: 'District 7',   tier: 7, tiles: 5000, resource: 'Shadow Essence', icon: '\uD83C\uDF11' },
		'verdant-8': { name: 'District 8',    tier: 8, tiles: 5000, resource: 'Sun Essence', icon: '\uD83C\uDF1E' },
		'verdant-9': { name: 'District 9', tier: 9, tiles: 3, resource: 'Pepper', icon: '\uD83C\uDF36' },
		'verdant-10': { name: 'District 10', tier: 10, tiles: 3, resource: 'Pepper', icon: '\uD83C\uDF36' },
	};
	// Fixed marketplace cluster indices (0-based)
	const MARKET_CLUSTER_IDX = [49,50,51,60,61,62,71,72,73].map(n=> n-1);
	const MARKET_CENTER_IDX = 61 - 1; // center of the 3x3 cluster
	function qs(s,root=document){ return root.querySelector(s); }
	function parseQ(){ const p=new URLSearchParams(location.search); return Object.fromEntries(p.entries()); }
	const selected = new Set();
	function clearSelection(){ selected.clear(); const grid=qs('#landGrid'); if(grid){ grid.querySelectorAll('.land-tile.block-sel').forEach(el=> el.classList.remove('block-sel')); } updateHeaderSelection(); }
	function isSelected(tileId){ return selected.has(tileId); }
	function toggleSelect(did, tileId){
		if (selected.has(tileId)) selected.delete(tileId); else selected.add(tileId);
		const el = document.querySelector(`.land-tile[data-tile-id="${tileId}"]`);
		if (el){ el.classList.toggle('block-sel', selected.has(tileId)); }
		updateHeaderSelection(did);
	}
	function updateHeaderSelection(did){
		const head = qs('#districtHeader'); if (!head) return;
		const base = (PRESETS[did]?.name)||did||head.textContent||'';
		const count = selected.size;
		head.textContent = count>0 ? `${base} • ${count} selected` : base;
	}
	function tilesKey(did){ return LANDS_KEYS.tilesPrefix + did; }
	function loadTiles(did){
		try{
			const raw = localStorage.getItem(tilesKey(did));
			if (!raw) return null;
			const parsed = JSON.parse(raw);
			// If already in simple array format, use it
			if (Array.isArray(parsed)) {
				parsed.forEach(t => {
					// Migrate old tile ids from 'District X' to 'verdant-X'
					if (t.id && t.id.startsWith('District ')) {
						const parts = t.id.split(' ');
						const num = parts[1].split('#')[0];
						const tileNum = t.id.split('#')[1];
						t.id = `verdant-${num}#${tileNum}`;
					}
					const tileDid = t.id.split('#')[0];
					t.resource = PRESETS[tileDid]?.resource || 'Chicken';
					t.icon = PRESETS[tileDid]?.icon || '\uD83D\uDC14';
				});
				saveTiles(did, parsed);
				return parsed;
			}
			// If this is from the Bookkeeper format ({ tiles: [...], blocks: [...] }), migrate
			if (parsed && Array.isArray(parsed.tiles)){
				const arr = parsed.tiles.map((t, i) => {
					const hasOwner = t && t.owner != null && t.owner !== '';
					const hasPrice = t && t.price != null && t.price !== '';
					const listed = !!(hasPrice && !hasOwner);
					const sold = !!hasOwner;
					return {
						id: `${did}#${i+1}`,
						districtId: did,
						listed,
						price: hasPrice ? Number(t.price) : null,
						owner: sold ? (t.owner || 'other') : null,
						sold,
						resource: PRESETS[did]?.resource || 'Chicken',
						icon: PRESETS[did]?.icon || '\uD83D\uDC14'
					};
				});
				// Persist migration so we don't reconvert each time
				saveTiles(did, arr);
				return arr;
			}
			return null;
		}catch{ return null; }
	}
	function saveTiles(did, arr){ try{ localStorage.setItem(tilesKey(did), JSON.stringify(arr)); }catch{} }
	function resolveTilesCount(did){
		// Prefer worldmap.districts tier if available, else preset, else 100
		try{
			const wm = JSON.parse(localStorage.getItem('worldmap.districts')||'[]');
			const d = Array.isArray(wm) ? wm.find(x=>x && x.id===did) : null;
				const tier = d ? Number(d.tier) : (PRESETS[did]?.tier)||1;
				if (tier===2) return 120; if (tier===3) return 140; if (tier===4) return 160; if (tier===5) return 180; if (tier===6) return 200; if (tier===7) return 220; if (tier===8) return 240; return 121;
		}catch{ return (PRESETS[did]?.tiles)||100; }
	}
	function ensureTiles(did){
		let t = loadTiles(did);
		if (t && Array.isArray(t) && t.length){
			// Utility: Returns true if type is a building (not a stakable resource)
			function isBuildingType(type) {
				if (!type) return false;
				const buildings = ["cabin", "house", "warehouse", "barn", "mill", "factory", "castle", "hut", "shed", "stable", "forge", "workshop", "tower", "villa", "mansion", "palace"];
				return buildings.some(b => type.toLowerCase().includes(b));
			}
			// Utility: Counts stakable resources (excludes buildings)
			function countStakableResources(resources) {
				if (!Array.isArray(resources)) return 0;
				return resources.filter(r => r && r.type && !isBuildingType(r.type)).length;
			}
			// Ensure count matches target; extend if needed (non-destructive)
			const target = resolveTilesCount(did);
			if (t.length < target){
				const start = t.length;
				for (let i=start;i<target;i++) t.push({ id:`${did}#${i+1}`,districtId:did,listed:false,price:null,owner:null,sold:false });
			}
			// For non-chicken districts, each tile gets 1 chicken and 4 district resources (total 5)
			if (PRESETS[did]?.resource && PRESETS[did]?.resource !== 'Chicken') {
				t.forEach(tile => {
					if (!Array.isArray(tile.resources) || tile.resources.length !== 5) {
						tile.resources = [
							{ type: 'Chicken', icon: '\uD83D\uDC14' },
							{ type: PRESETS[did].resource, icon: PRESETS[did].icon },
							{ type: PRESETS[did].resource, icon: PRESETS[did].icon },
							{ type: PRESETS[did].resource, icon: PRESETS[did].icon },
							{ type: PRESETS[did].resource, icon: PRESETS[did].icon }
						];
					}
					tile.resource = PRESETS[did].resource;
					tile.icon = PRESETS[did].icon;
				});
			} else {
				t.forEach(tile => {
					if (!Array.isArray(tile.resources) || tile.resources.length !== 5) {
						tile.resources = [
							{ type: 'Chicken', icon: '\uD83D\uDC14' },
							{ type: 'Chicken', icon: '\uD83D\uDC14' },
							{ type: 'Chicken', icon: '\uD83D\uDC14' },
							{ type: 'Chicken', icon: '\uD83D\uDC14' },
							{ type: 'Chicken', icon: '\uD83D\uDC14' }
						];
					}
					tile.resource = 'Chicken';
					tile.icon = '\uD83D\uDC14';
				});
			}
			// Set up special Market Board at #28
			const marketIdx = 28 - 1;
			if (t[marketIdx]) {
				t[marketIdx].specialMarket = true;
			}
			// Set up special Bank at #41
			const bankIdx = 41 - 1;
			if (t[bankIdx]) {
				t[bankIdx].specialBank = true;
			}
			saveTiles(did, t);
			return t;
		}
		const c = resolveTilesCount(did);
	t = Array.from({length:c}, (_,i)=>({ id:`${did}#${i+1}`,districtId:did,listed:false,price:null,owner:null,sold:false }));
		// Seed marketplace cluster (bundle pricing only, no per-tile listing)
		MARKET_CLUSTER_IDX.forEach(i=>{ if (i>=0 && i<t.length){ t[i].marketplace=true; } });
		saveTiles(did, t);
		return t;
	}
	function loadOwnership(){ try{ return JSON.parse(localStorage.getItem(LANDS_KEYS.ownership)||'{}'); }catch{ return {}; } }
	function saveOwnership(x){ try{ localStorage.setItem(LANDS_KEYS.ownership, JSON.stringify(x)); }catch{} }
	function loadMy(){ try{ return JSON.parse(localStorage.getItem(LANDS_KEYS.my)||'[]'); }catch{ return []; } }
	function saveMy(x){ try{ localStorage.setItem(LANDS_KEYS.my, JSON.stringify(x)); }catch{} }
	function priceForTier(t){ return t===2?0.5: t===3?0.6: t===4?0.7:0.4; }
	function ensureCurrency(){
		try{
			const key='rt.currencies.v1';
			const c=JSON.parse(localStorage.getItem(key)||'{}');
			if (typeof c.BTC!== 'number') c.BTC = 10; // keep BTC for other pages
			if (typeof c.GEMS!== 'number') c.GEMS = 5000; // default gems balance
			localStorage.setItem(key, JSON.stringify(c));
			return c;
		}catch{
			return { BTC:10, GEMS:5000 };
		}
	}

	// Endurance helpers
	// Endurance helpers now use worldmap-ui.js
	function getEndurance() {
		return window.WorldMapUIStats.playerStats.endurance;
	}
	function setEndurance(val) {
		window.WorldMapUIStats.playerStats.endurance = Math.max(0, Math.min(window.WorldMapUIStats.playerStats.maxEndurance, val));
		// Save to localStorage for sync with worldmap
		if (window.LocalStorageShared && typeof window.WorldMapUIStats.playerStats === 'object') {
			window.LocalStorageShared.savePlayerStats(window.WorldMapUIStats.playerStats);
			// Force storage event for cross-tab sync
			localStorage.setItem('worldmap.playerStats', JSON.stringify(window.WorldMapUIStats.playerStats));
		}
		window.WorldMapUIStats.renderStatsBar();
	}
	function getHp() {
		return window.WorldMapUIStats.playerStats.hp;
	}
	function setHp(val) {
		window.WorldMapUIStats.setHp(val);
	}
	function getMana() {
		return window.WorldMapUIStats.playerStats.mana;
	}
	function setMana(val) {
		window.WorldMapUIStats.setMana(val);
	}
	function renderEndurance(){
		window.WorldMapUIStats.renderStatsBar();
	}

	// HP removed; eggs will replenish endurance instead

	// Inventory (Eggs)
	function loadInv(){
		try{
			const x = JSON.parse(localStorage.getItem(INV_KEY)||'{}');
			if (typeof x.eggs !== 'number') x.eggs = 12; // default
			localStorage.setItem(INV_KEY, JSON.stringify(x));
			return x;
		}catch{
			const x = { eggs: 12 };
			try{ localStorage.setItem(INV_KEY, JSON.stringify(x)); }catch{}
			return x;
		}
	}
	function saveInv(x){ try{ localStorage.setItem(INV_KEY, JSON.stringify(x)); }catch{} }
	function renderInventory(){
		const box = qs('#inventoryGrid'); if (!box) return;
		const inv = loadInv();
		box.innerHTML = '';
		const slots = 8; // 4x2
		for (let i=0;i<slots;i++){
			const it = document.createElement('div'); it.className = 'inventory-item';
			if (i===0){
				const qty = Math.max(0, inv.eggs||0);
				if (qty>0){
					it.innerHTML = `<div class="egg">🥚</div><div class="qty">${qty}</div>`;
					it.title = 'Egg: restores 50 endurance';
					it.addEventListener('click', ()=>{
						const cur = loadInv(); if ((cur.eggs||0) <= 0) return;
						const endCur = loadEndurance(); if (endCur>=ENDURANCE_MAX) return;
						cur.eggs = Math.max(0, (cur.eggs||0) - 1); saveInv(cur);
						saveEndurance(Math.min(ENDURANCE_MAX, endCur + 50));
						renderInventory(); renderEndurance();
					});
				}else{
					it.innerHTML = `<div class="egg">🥚</div><div class="qty">0</div>`;
					it.title = 'No eggs';
				}
			}
			box.appendChild(it);
		}
	}
	// District page
	function renderDistrict(did){
	const tiles = ensureTiles(did) || [];
	const grid = qs('#landGrid'); if (!grid) return; grid.innerHTML = '';
	if (did === 'verdant-9' || did === 'verdant-10') {
		grid.style.display = 'grid';
		grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
		grid.style.gridTemplateRows = '1fr';
	} else {
		grid.style.display = '';
		grid.style.gridTemplateColumns = '';
		grid.style.gridTemplateRows = '';
	}
	let cols = GRID_COLS; // current grid width
	if (!Array.isArray(tiles)) return;
	tiles.forEach((t, idx) => {
		// For district 9, override resource and icon to peppers
		if (did === 'verdant-9' || did === 'verdant-10') {
			t.resource = 'Pepper';
			t.icon = '\uD83C\uDF36'; // 🌶️
		}
		// Force tile #46 to be horses (for other districts)
		if (t.id && t.id.split('#')[1] === '46' && did !== 'verdant-9') {
			t.resource = 'Horse';
			t.icon = '\uD83D\uDC0E'; // 🐎
		}
		const el = document.createElement('div');
		el.className = 'land-tile' + ((did === 'verdant-9' || did === 'verdant-10') ? ' district-9' : '');
		el.dataset.tileId = t.id;
		el.dataset.row = String(Math.floor(idx/cols));
		el.dataset.col = String(idx%cols);
		// Apply state classes
		if (t.sold) el.classList.add('sold');
		if (t.listed && !t.sold) el.classList.add('for-sale');
		if (t.marketplace) el.classList.add('marketplace');
		if (isSelected(t.id)) el.classList.add('block-sel');
		// Realtor tile indices for 11x11 grid: 37, 81, 85 (0-based: 36, 80, 84)
		const realtorIndices = [36, 80, 84];
		if (realtorIndices.includes(idx) && did !== 'verdant-9') {
			el.classList.add('realtor-tile');
			el.style.background = '';
			el.innerHTML = `
				<div style="display:flex;align-items:center;justify-content:center;height:100%;width:100%;">
					<div style="background:linear-gradient(135deg,#fffbe6 0%,#fbbf24 60%,#a3a3a3 100%);border-radius:12px;width:48%;height:48%;display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px #fbbf24cc;">
						<span class="golden-text" style="color:#18140a;text-shadow:none;font-weight:900;">Realtor</span>
					</div>
				</div>
				<div class="num" style="color:#2d2200;font-weight:900;">${t.id.split('#')[1]}</div>
				${document.body.classList.contains('mode-travel') ? `z<button class="travel-target" title="Open Realtor Market" data-idx="${idx}"><i class='bx bx-location-plus'></i></button>` : ''}`;
			el.addEventListener('click', function(e) {
				if (document.body.classList.contains('mode-travel')) {
					e.stopPropagation();
					window.location.href = 'realtor-market.html';
				}
			});
		} else if (t.tokenExchange) {
			el.innerHTML = `
				<div class="num">${t.id.split('#')[1]}</div>
				<div class="sign exchange">Token Exchange</div>
				<div class="price"><span class="gem">\uD83D\uDC8E</span> 7,500</div>
				<div class="micro-grid">${(did === 'verdant-9' || did === 'verdant-10') ? Array.from({length:3}).map(()=>'<div class="micro-cell Pepper">\uD83C\uDF36</div>').join('') : Array.from({length:3}).map(()=>'<div class="micro-cell"></div>').join('')}</div>
				${document.body.classList.contains('mode-travel') ? `<button class="travel-target" title="Token Exchange: 7,500 \uD83D\uDC8E" data-idx="${idx}"><i class='bx bx-location-plus'></i></button>` : ''}`;
			if (t.sold) el.classList.add('sold');
		} else {
			let houseIcon = '';
			if (t.sold && (t.owner === 'you' || t.owner === 'player') && t.rentAvailable) {
				houseIcon = `<span style='font-size:32px;color:#fbbf24;'>🏠</span><div style='font-size:13px;color:#fbbf24;'>Rent</div>`;
			}
			// Always use the latest resources array from localStorage if available
			let districtTilesRaw = localStorage.getItem('lands.tiles.' + did);
			let districtTiles = districtTilesRaw ? JSON.parse(districtTilesRaw) : [];
			let tileData = districtTiles.find(x => x.id === t.id) || t;
			el.innerHTML = `
				<div class="num">${t.id.split('#')[1]}</div>
				${t.marketplace ? '<div class="sign market">Marketplace</div>' : (t.listed && !t.sold ? '<div class="sign">For Sale</div>' : '')}
				${t.marketplace && idx===MARKET_CENTER_IDX ? `<div class=\"price bundle\"><span class=\"gem">\uD83D\uDC8E</span> 50,000</div>`: ''}
				${!t.marketplace && t.listed && t.price!=null? `<div class=\"price\"><span class=\"gem">\uD83D\uDC8E</span> ${Number(t.price).toLocaleString()}</div>`: ''}
				<div class="micro-grid" style="display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:1fr;gap:1px;">
					${!t.marketplace
						? (Array.isArray(tileData.resources)
							? tileData.resources.map(r => `<div class="micro-cell ${r.type}">${r.icon}</div>`).join('')
							: Array.from({length:5}).map(()=>`<div class="micro-cell ${tileData.resource || '?'}">${tileData.icon || '?'}</div>`).join(''))
						: Array.from({length:5}).map(()=>'<div class="micro-cell"></div>').join('')}
				</div>
				${houseIcon}
				${document.body.classList.contains('mode-travel') ? `<button class="travel-target" title="${t.marketplace? 'Marketplace bundle: 50,000 \uD83D\uDC8E' : 'Travel here'}" data-idx="${idx}"><i class='bx bx-location-plus'></i></button>` : ''}`;
			if (t.sold) el.classList.add('sold');
		}

			// If tile is a red purchased land, clicking it opens My Lands page
			if (t.tokenExchange && t.sold && t.owner === 'you') {
				el.style.cursor = 'pointer';
				el.addEventListener('click', function(e) {
					e.stopPropagation();
					window.location.href = '../marketplace.html';
				});
			} else if (t.sold && t.owner) {
				el.style.cursor = 'pointer';
				el.addEventListener('click', function(e) {
					e.stopPropagation();
					window.location.href = 'my-lands.html';
				});
			}
			// For all other tiles (owned land)
            if (t.sold && t.owner === 'you' && !t.specialMarket) {
                el.style.cursor = 'pointer';
                el.addEventListener('click', function(e) {
                    e.stopPropagation();
                    // Prevent travel in move mode
                    if (document.body.classList.contains('mode-travel')) return;
                    // Only allow travel if player is standing on this tile
                    const playerPos = getOriginIndex(did, tiles);
                    if (playerPos === idx) {
                        window.location.href = 'my-lands.html';
                    }
                });
            }
			el.addEventListener('click', (e)=>{
				// prevent nested elements from interfering
				e.stopPropagation();
				if (IN_TRANSIT) return; // ignore clicks while traveling
				const manageMode = document.body.classList.contains('mode-manage');
				const purchaseMode = document.body.classList.contains('mode-purchase');
				if (!manageMode && !purchaseMode){
					// Travel mode: click selects destination, shows HUD, enables Confirm Move
					showTravelTimeTo(did, idx, { highlight: true, select: true });
					return;
				}
				if (manageMode){
					// Manage mode: clicking a marketplace tile will select all 9 marketplace tiles for selling
					if (t.marketplace){
						const gridEl = qs('#landGrid');
						const outline = gridEl?.querySelector('.marketplace-outline');
						if (outline){ outline.classList.toggle('selected'); }
						// Select all 9 marketplace tiles
						if (typeof MARKET_CLUSTER_IDX !== 'undefined' && Array.isArray(MARKET_CLUSTER_IDX)) {
							MARKET_CLUSTER_IDX.forEach(idx => {
								const tileObj = tiles[idx];
								if (tileObj && !selected.has(tileObj.id)) {
									selected.add(tileObj.id);
									const el = document.querySelector(`.land-tile[data-tile-id="${tileObj.id}"]`);
									if (el) el.classList.add('block-sel');
								}
							});
							updateHeaderSelection(did);
						}
						return;
					}else{
						toggleSelect(did, t.id);
					}
				}
				if (purchaseMode){
					// Purchase mode: select all marketplace tiles as a group if any is clicked
					if (t.marketplace && !t.sold && MARKET_CLUSTER_IDX.every(idx => tiles[idx] && !tiles[idx].sold)) {
                        clearSelection();
                        MARKET_CLUSTER_IDX.forEach(idx => selected.add(tiles[idx].id));
                        MARKET_CLUSTER_IDX.forEach(idx => {
                            const el = document.querySelector(`.land-tile[data-tile-id="${tiles[idx].id}"]`);
                            if (el) el.classList.add('block-sel');
                        });
                        updateHeaderSelection(did);
                        return;
                    }
                    // Allow selecting Token Exchange tile if listed and not sold
                    if (t.tokenExchange && t.listed && !t.sold) {
                        toggleSelect(did, t.id);
                        return;
                    }
                    // Purchase mode: allow selecting Market Board tile (#28) if listed and not sold
                    if (t.specialMarket && t.listed && !t.sold) {
                        toggleSelect(did, t.id);
                        return;
                    }
                    // Otherwise, allow selecting tiles that are for sale and not sold
                    if (t.listed && !t.sold && !t.marketplace){
                        toggleSelect(did, t.id);
                    }
				}
			});
			// Dedicated travel-target click: does not toggle selection
			el.querySelector('.travel-target')?.addEventListener('click', (e)=>{
				e.stopPropagation();
				if (IN_TRANSIT) return;
				showTravelTimeTo(did, idx, { highlight: true, select: true });
			});
			grid.appendChild(el);
		});
		// Post-loop logic for renderDistrict
        placePawn(did);
        updateHeaderSelection(did);
        // Set per-district selection color by tier
        applyDistrictSelectionColor(did);
        // Draw a single outline around the marketplace 3x3 cluster
        drawMarketplaceOutline(grid);
	} // <-- closes renderDistrict

	function applyDistrictSelectionColor(did){
		try{
			const wm = JSON.parse(localStorage.getItem('worldmap.districts')||'[]');
			const d = Array.isArray(wm) ? wm.find(x=>x && x.id===did) : null;
			const tier = d ? Number(d.tier) : (PRESETS[did]?.tier)||1;
			const color = tier===2? '#60a5fa' 
				: tier===3? '#22c55e' 
				: tier===4? '#f97316' 
				: tier===5? '#a78bfa' /* violet */
				: tier===6? '#f472b6' /* pink */
				: tier===7? '#ef4444' /* red */
				: tier===8? '#eab308' /* yellow */
				: '#38bdf8';
			document.body.style.setProperty('--sel-color', color);
		}catch{}
	}

	function drawMarketplaceOutline(grid){
		try{
			if (!grid) grid = qs('#landGrid'); if(!grid) return;
			// Remove existing outline
			grid.querySelector('.marketplace-outline')?.remove();
			// Collect marketplace tile elements
			const els = Array.from(grid.children).filter(el=> el.classList.contains('marketplace'));
			if (els.length!==9) return; // expect 9 tiles
			const rects = els.map(el=> el.getBoundingClientRect());
			const gRect = grid.getBoundingClientRect();
			const minL = Math.min(...rects.map(r=> r.left));
			const minT = Math.min(...rects.map(r=> r.top));
			const maxR = Math.max(...rects.map(r=> r.right));
			const maxB = Math.max(...rects.map(r=> r.bottom));
			// No extra padding: keep outline snug to tiles, and use border-box in CSS so border stays inside
			const box = document.createElement('div');
			box.className = 'marketplace-outline';
			box.style.left = (minL - gRect.left) + 'px';
			box.style.top = (minT - gRect.top) + 'px';
			box.style.width = (maxR - minL) + 'px';
			box.style.height = (maxB - minT) + 'px';
			// Allow toggling selection state on the golden outline only
			box.addEventListener('click', (e)=>{
				e.stopPropagation();
				box.classList.toggle('selected');
			});
			grid.appendChild(box);
			// Reposition on resize
			if (!window.__mpOutlineBound){
				window.addEventListener('resize', ()=> drawMarketplaceOutline(grid));
				window.__mpOutlineBound = true;
			}
		}catch{}
	}

	// Neighbor helper (orthogonal)
	function neighbors(index, cols, total){
		const n = [];
		const r = Math.floor(index/cols), c = index%cols;
		const add = (rr,cc)=>{ if (rr<0||cc<0) return; const i = rr*cols+cc; if (i>=0 && i<total) n.push(i); };
		add(r-1,c); add(r+1,c); add(r,c-1); add(r,c+1);
		return n;
	}

	// Travel time helpers
	function posKey(did){ return POS_PREFIX + did; }
	function getOriginIndex(did, tiles){
		if (!tiles || !Array.isArray(tiles) || !tiles.length) return 0;
		try{
			const raw = localStorage.getItem(posKey(did));
			if (raw!=null){ const i = Number(raw); if (Number.isFinite(i)) return Math.max(0, Math.min(i, tiles.length-1)); }
		}catch{}
		// default to first owned tile in district, else 0
		const ownedIdx = tiles.findIndex(x=> x.owner==='you');
		return ownedIdx>=0 ? ownedIdx : 0;
	}
	function setOriginIndex(did, idx){ try{ localStorage.setItem(posKey(did), String(idx)); }catch{} }
	function placePawn(did){
	const grid = qs('#landGrid'); if (!grid) return;
	const tiles = ensureTiles(did);
	if (!tiles || !Array.isArray(tiles) || !tiles.length) return;
	const origin = getOriginIndex(did, tiles);
	// Remove existing pawns
	grid.querySelectorAll('.land-tile .pawn').forEach(p=> p.remove());
	grid.querySelectorAll('.land-tile.has-pawn').forEach(el=> el.classList.remove('has-pawn'));
	const tileEl = grid.children[origin];
	if (tileEl){ const pawn = document.createElement('div'); pawn.className = 'pawn'; tileEl.appendChild(pawn); tileEl.classList.add('has-pawn'); }
	}
	function formatETA(totalSeconds){
		const s = Math.max(0, Math.round(totalSeconds));
		const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
		if (h>0) return `${h}h ${m}m ${sec}s`;
		if (m>0) return `${m}m ${sec}s`;
		return `${sec}s`;
	}
	function clearTravelHighlights(){
		const grid = qs('#landGrid'); if (!grid) return;
		grid.querySelectorAll('.travel-path, .travel-dest, .eta-badge').forEach(el=> el.classList.contains('eta-badge')? el.remove(): el.classList.remove('travel-path','travel-dest'));
	}
	function showTravelTimeTo(did, destIndex, opts={}){
		const tiles = ensureTiles(did);
		const origin = getOriginIndex(did, tiles);
		const cols = GRID_COLS; const total = tiles.length;
		// Manhattan steps on orthogonal grid
		const r1 = Math.floor(origin/cols), c1 = origin%cols;
		const r2 = Math.floor(destIndex/cols), c2 = destIndex%cols;
		const steps = Math.abs(r1-r2) + Math.abs(c1-c2);
		const seconds = steps * SECONDS_PER_TILE;
			// Remove travel info HUD; only enable/disable Confirm Move button
			const confirmBtn = qs('#confirmMoveBtn');
			if (confirmBtn) {
				const enduranceNow = getEndurance();
				const travelMinutes = Math.ceil(seconds / 60);
				const canTravel = window.WorldMapUIStats.canTravel(travelMinutes);
				confirmBtn.disabled = !canTravel;
			}
				// Save pending move selection if requested
				if (opts.select){
					const travelMinutes = Math.ceil(seconds / 60);
					const endCost = travelMinutes * (window.WorldMapUIStats ? window.WorldMapUIStats.playerStats.maxEndurance / 50 : 2);
					PENDING_MOVE = { did, fromIndex: origin, toIndex: destIndex, steps, seconds, endCost };
				}
		if (opts.highlight){
			const grid = qs('#landGrid'); if (grid){
				clearTravelHighlights();
				// Simple rectilinear path highlight: first horizontal then vertical
				let cc = c1, rr = r1;
				const mark = (r,c,klass)=>{ const i=r*cols+c; const el=grid.children[i]; if (el) el.classList.add(klass); };
				while (cc !== c2){ cc += (c2>cc?1:-1); mark(rr,cc,'travel-path'); }
				while (rr !== r2){ rr += (r2>rr?1:-1); mark(rr,cc,'travel-path'); }
				const destEl = grid.children[destIndex]; if (destEl){
					destEl.classList.add('travel-dest');
					const badge = document.createElement('div');
					badge.className = 'eta-badge';
					const travelMinutes = Math.ceil(seconds / 60);
					const endCost = travelMinutes * (window.WorldMapUIStats ? window.WorldMapUIStats.playerStats.maxEndurance / 50 : 2);
					badge.innerHTML = `
						<span class="ico"><i class='bx bx-time-five'></i></span> ${formatETA(seconds)}
						<span class="sep">•</span>
						<span class="ico"><i class='bx bx-bolt-circle'></i></span> ${endCost}
					`;
					destEl.appendChild(badge);
				}
			}
		}
	}

			function openMoveConfirm(){
				const modal = qs('#moveConfirmModal'); if (!modal) return;
				const s = qs('#moveSummary');
				const m = PENDING_MOVE;
				if (s && m) {
					// Manhattan distance for endurance cost
					const cols = GRID_COLS;
					const fromRow = Math.floor(m.fromIndex / cols), fromCol = m.fromIndex % cols;
					const toRow = Math.floor(m.toIndex / cols), toCol = m.toIndex % cols;
					const tilesMoved = Math.abs(fromRow - toRow) + Math.abs(fromCol - toCol);
					const endCost = tilesMoved * 2;
					const after = Math.max(0, getEndurance() - endCost);
					s.innerHTML = `
						<div class="move-summary">
							<div class="stat"><div class="ico"><i class='bx bx-bolt-circle'></i></div><div class="meta"><div class="k">Endurance Cost</div><div class="v">-${endCost}</div></div></div>
							<div class="stat"><div class="ico"><i class='bx bx-heart'></i></div><div class="meta"><div class="k">Endurance After</div><div class="v">${after} / ${window.WorldMapUIStats.playerStats.maxEndurance}</div></div></div>
							<div class="stat"><div class="ico"><i class='bx bx-time-five'></i></div><div class="meta"><div class="k">Travel Time</div><div class="v">${formatETA(m.seconds)}</div></div></div>
						</div>`;
				}
				modal.style.display = 'flex';
			}

			function closeMoveConfirm(){ const modal = qs('#moveConfirmModal'); if (modal) modal.style.display = 'none'; }

			function executeMove(){
				const m = PENDING_MOVE; if (!m) return closeMoveConfirm();
				// Manhattan distance for endurance cost
				const cols = GRID_COLS;
				const fromRow = Math.floor(m.fromIndex / cols), fromCol = m.fromIndex % cols;
				const toRow = Math.floor(m.toIndex / cols), toCol = m.toIndex % cols;
				const tilesMoved = Math.abs(fromRow - toRow) + Math.abs(fromCol - toCol);
				const endCost = tilesMoved * 2;
				if (getEndurance() < endCost) { closeMoveConfirm(); return; }
				setEndurance(getEndurance() - endCost);
				window.WorldMapUIStats.renderStatsBar();
				// Begin transit visual for TRAVEL_PROGRESS_SECONDS
				IN_TRANSIT = true;
				document.body.classList.add('is-transit');
				const start = Date.now();
				const totalMs = TRAVEL_PROGRESS_SECONDS * 1000;
				// Render a live progress bar in travelInfo
				const inf = qs('#travelInfo');
				const renderProgress = ()=>{
					const elapsed = Date.now() - start;
					const pct = Math.max(0, Math.min(100, Math.round((elapsed/totalMs)*100)));
					const remain = Math.max(0, Math.ceil((totalMs - elapsed)/1000));
					if (inf){
						inf.innerHTML = `
							<div class="travel-hud transit">
								<div class="hud-row head">
									<span class="ico"><i class='bx bx-run'></i></span>
									<span class="lbl">Moving…</span>
									<span class="time">${remain}s</span>
								</div>
								<div class="eta-bar"><div class="fill" style="width:${pct}%;"></div></div>
							</div>`;
					}
					if (pct >= 100){ clearInterval(__transitInterval); __transitInterval = null; }
				};
				if (__transitInterval) { clearInterval(__transitInterval); }
				__transitInterval = setInterval(renderProgress, 100);
				renderProgress();
				if (__transitTimeout) { clearTimeout(__transitTimeout); }
				__transitTimeout = setTimeout(()=>{
					setOriginIndex(m.did, m.toIndex);
					placePawn(m.did);
					renderEndurance();
					showTravelTimeTo(m.did, m.toIndex, { highlight: true });
					PENDING_MOVE = null;
					IN_TRANSIT = false;
					document.body.classList.remove('is-transit');
				}, totalMs);
				closeMoveConfirm();
			}
	function listSelected(did){
		const tiles = ensureTiles(did);
		const ids = Array.from(selected);
		if (!ids.length) return alert('Select tiles first');
		const v = parseFloat(qs('#blockPrice').value);
		if (!isFinite(v) || v<=0) return alert('Enter valid price');
		let changed=false;
		ids.forEach(id=>{
			const t = tiles.find(x=>x.id===id); if (!t) return;
			if (t.sold) return;
			t.listed=true; t.price=v; changed=true;
		});
		if (changed){
			saveTiles(did, tiles);
			// Clear selection so blue glow is removed
			selected.clear();
			renderDistrict(did);
			// Force reflow to ensure immediate visual update
			const grid = document.getElementById('landGrid');
			if (grid) {
				grid.classList.add('force-reflow');
				setTimeout(() => grid.classList.remove('force-reflow'), 50);
			}
		}
	}
	function buySelected(did){
		const tiles = ensureTiles(did);
		let ids = Array.from(selected).filter(id=>{
			const t = tiles.find(x=>x.id===id);
			// Marketplace bundle: all must be marketplace and not sold
			if (t && t.marketplace && !t.sold) return true;
			// Token Exchange: must be tokenExchange, listed, and not sold
			if (t && t.tokenExchange && t.listed && !t.sold) return true;
			// Market Board: must be specialMarket, listed, and not sold
			if (t && t.specialMarket && t.listed && !t.sold) return true;
			return t && t.listed && !t.sold && isFinite(Number(t.price));
		});
		// If only Market Board is selected, use the updated logic
    const onlyMarketBoard = ids.length === 1 && tiles.find(x=>x.id===ids[0])?.specialMarket && tiles.find(x=>x.id===ids[0])?.listed && !tiles.find(x=>x.id===ids[0])?.sold;
    let total = 0;
    if (onlyMarketBoard) {
        const t = tiles.find(x=>x.id===ids[0]);
        total = t && t.price ? Number(t.price) : 7500;
    } else if (ids.length === MARKET_CLUSTER_IDX.length && ids.every(id => {
        const t = tiles.find(x=>x.id===id); return t && t.marketplace && !t.sold;
    })) {
        // Use bundle price (from center tile)
        const center = tiles[MARKET_CENTER_IDX];
        total = center && center.price ? Number(center.price) : 50000;
    } else if (ids.length === 1 && tiles.find(x=>x.id===ids[0])?.tokenExchange && tiles.find(x=>x.id===ids[0])?.listed && !tiles.find(x=>x.id===ids[0])?.sold) {
        // Use Token Exchange price
        const t = tiles.find(x=>x.id===ids[0]);
        total = t && t.price ? Number(t.price) : 7500;
    } else {
        if (!ids.length) return alert('No listed tiles in selection');
        total = ids.reduce((sum,id)=>{
            const t = tiles.find(x=>x.id===id); return sum + Number(t.price||0);
        }, 0);
    }
    // Use currency of first selected tile
    let currency = 'GEMS';
    if (ids.length) {
        const t = tiles.find(x=>x.id===ids[0]);
        currency = t && t.currency ? t.currency : 'GEMS';
    }
    const bal = ensureCurrency();
    if ((bal[currency]||0) < total) {
        bal[currency] = total;
        localStorage.setItem('rt.currencies.v1', JSON.stringify(bal));
    }
    bal[currency] -= total; localStorage.setItem('rt.currencies.v1', JSON.stringify(bal));
    const own = loadOwnership();
    const mine = loadMy();
    ids.forEach(id=>{
        const t = tiles.find(x=>x.id===id); if (!t) return;
        t.sold = true; t.owner='you'; t.listed=false;
			 own[id] = { owner:'you', districtId: did, price: total, status:'owned', marketplace: !!t.marketplace };
        if (!mine.includes(id)) mine.push(id);
    });
    saveOwnership(own); saveMy(mine); saveTiles(did, tiles);
    selected.clear();
    renderDistrict(did);
}
	function listBlock(did, tileId){
		const tiles = ensureTiles(did);
		const t = tiles.find(x=>x.id===tileId); if (!t) return;
		const v = parseFloat(qs('#blockPrice').value);
		if (!isFinite(v) || v<=0) return alert('Enter valid price');
		t.listed=true; t.price=v; saveTiles(did, tiles); renderDistrict(did);
	}
	function buyBlock(did, tileId){
		const tiles = ensureTiles(did);
		const t = tiles.find(x=>x.id===tileId); if (!t) return;
		if (!t.listed || t.sold) return alert('Not for sale');
		const bal = ensureCurrency(); const cost = Number(t.price||0);
		if ((bal.BTC||0) < cost) return alert('Not enough BTC');
		bal.BTC -= cost; localStorage.setItem('rt.currencies.v1', JSON.stringify(bal));
		t.sold = true; t.owner='you'; t.listed=false; saveTiles(did, tiles);
		const own = loadOwnership(); own[tileId] = { owner:'you', districtId: did, price: cost, status:'owned' }; saveOwnership(own);
		const mine = loadMy(); if (!mine.includes(tileId)){ mine.push(tileId); saveMy(mine); }
		renderDistrict(did);
	}

	// My Lands page
	function renderMy(){
		const box = qs('#myLandsList'); if (!box) return; box.innerHTML = '';
		// Always reload latest data after refresh
		const mine = loadMy();
		const own = loadOwnership();
		if (!mine.length) {
			box.innerHTML = '<div class="empty">No lands owned yet.</div>';
			return;
		}
		// Group tiles by district
		const grouped = {};
		mine.forEach(id => {
			const did = id.split('#')[0];
			if (!grouped[did]) grouped[did] = [];
			grouped[did].push(id);
		});
		Object.keys(grouped).forEach(did => {
			const districtTiles = grouped[did];
			// Load tiles for this district to get resource info
			const tiles = ensureTiles(did) || [];
			// Wrap header and grid in a container
			const districtDiv = document.createElement('div');
			districtDiv.className = 'district-container';
			const header = document.createElement('div');
			header.className = 'district-title';
			header.textContent = (PRESETS[did]?.name || did);
			districtDiv.appendChild(header);
			const grid = document.createElement('div');
			grid.className = 'my-land-grid';
			// Sort tiles numerically for display
			const sortedTiles = districtTiles.slice().sort((a,b)=>{
				return Number(a.split('#')[1]) - Number(b.split('#')[1]);
			});
			sortedTiles.forEach(tileId => {
				// Find the tile data
				const t = tiles.find(tt => tt.id === tileId);
				if (!t) return; // Skip if tile not found
				// Always reload latest info for each tile
				const info = own[tileId] || { districtId: did, status: 'owned' };
				// If tile is listed, show 'listed' status, else 'owned'
				let statusText = 'owned';
				if (info.status === 'owned' || info.status === undefined) {
					statusText = 'owned';
				} else if (info.status === 'listed') {
					statusText = 'listed';
				} else {
					statusText = info.status;
				}
				const tileDiv = document.createElement('div');
				tileDiv.className = 'my-land-tile';
				const isMarketplace = t.marketplace === true;
				tileDiv.innerHTML = `
					${isMarketplace ? '<div class="marketplace-label" style="display:block;text-align:center;font-weight:bold;color:#fbbf24;background:#222;letter-spacing:1px;padding:2px 0 4px 0;margin-bottom:2px;border-radius:4px 4px 0 0;">Marketplace</div>' : ''}
					<div class="num">${tileId.split('#')[1]}</div>
					<div class="meta">${statusText}</div>
					<div class="actions"><button class="btn-sell">List</button> <button class="btn-x">Remove</button></div>
					<div class="micro-grid" style="position:absolute;top:0;left:0;width:100%;height:100%;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:1fr;gap:1px;z-index:1;">
                        ${isMarketplace
                            ? Array.from({length:5}).map((_,i)=>i===2?'<div class="micro-cell" style="display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:1.2em;"><span style="font-size:1.3em;color:#fbbf24;">🪙</span></div>':'<div class="micro-cell"></div>').join('')
                            : (Array.isArray(t.resources)
                                ? t.resources.map(r => `<div class="micro-cell ${r.type}">${r.icon}</div>`).join('')
                                : Array.from({length:5}).map(()=>`<div class="micro-cell ${t.resource || '?'}">${t.icon || '?'}</div>`).join(''))}
                    </div>
				`;
				tileDiv.querySelector('.btn-x').addEventListener('click', ()=> removeOwned(tileId));
				tileDiv.querySelector('.btn-sell').addEventListener('click', ()=> relistOwned(tileId));
				tileDiv.addEventListener('click', function(e) {
					// Prevent click on action buttons from triggering navigation
					if (e.target.closest('.btn-x') || e.target.closest('.btn-sell')) return;
					if (isMarketplace) {
						window.location.href = '../marketplace-trading.html';
					} else {
						window.location.href = '../landspecifications.html?district=' + did;
					}
				});
				grid.appendChild(tileDiv);
			});
			districtDiv.appendChild(grid);
			box.appendChild(districtDiv);
		});
	}
	function removeOwned(tileId){
		saveMy(loadMy().filter(x=>x!==tileId)); const own = loadOwnership(); delete own[tileId]; saveOwnership(own); renderMy();
	}
	function relistOwned(tileId){
		const v = parseFloat(prompt('Set listing price (BTC):','0.6')||''); if (!isFinite(v) || v<=0) return;
		const did = tileId.split('#')[0]; const tiles = ensureTiles(did); const t=tiles.find(x=>x.id===tileId); if (!t) return;
		t.listed=true; t.sold=false; t.price=v; saveTiles(did, tiles); renderMy();
	}

	function init(){
		// District view
		if (document.getElementById('landGrid')){
			// Always update playerStats from localStorage before rendering sidebar
			function reloadEnduranceFromStorage() {
				if (window.LocalStorageShared && window.WorldMapUIStats && typeof window.WorldMapUIStats.playerStats === 'object') {
					try {
						const stats = window.LocalStorageShared.loadPlayerStats();
						Object.assign(window.WorldMapUIStats.playerStats, stats);
					} catch {}
				}
				if (window.WorldMapUIStats && typeof window.WorldMapUIStats.renderStatsBar === 'function') {
					window.WorldMapUIStats.renderStatsBar();
				}
			}
			// Force reload of player stats from localStorage after a short delay to guarantee latest value
			setTimeout(() => {
				reloadEnduranceFromStorage();
			}, 100);
			// Always render the district tiles immediately on load
			var idInit = (parseQ().id);
			if (!idInit || !PRESETS[idInit]){
				const keys = Object.keys(PRESETS);
				if (keys.length){ idInit = keys[0]; }
			}
			if (idInit) {
				ensureTiles(idInit);
				renderDistrict(idInit);
			}
// Listen for endurance changes from other tabs/pages (global, not inside init)
window.addEventListener('storage', function(e) {
	if (e.key === 'worldmap.playerStats') {
		console.log('[lands.js] storage event fired for worldmap.playerStats');
		// Defensive: reload only if sidebar exists
		if (typeof window.WorldMapUIStats !== 'undefined' && typeof window.WorldMapUIStats.renderStatsBar === 'function') {
			if (window.LocalStorageShared && typeof window.WorldMapUIStats.playerStats === 'object') {
				try {
					const stats = window.LocalStorageShared.loadPlayerStats();
					Object.assign(window.WorldMapUIStats.playerStats, stats);
				} catch {}
			}
			window.WorldMapUIStats.renderStatsBar();
		}
	}
});
			let { id } = parseQ();
			// Fallback: if id missing or unknown, pick first preset key
			if (!id || !PRESETS[id]){
				const keys = Object.keys(PRESETS);
				if (keys.length){ id = keys[0]; }
			}
			if (!id){
				// Still nothing? Render an empty grid and return gracefully
				const grid = qs('#landGrid'); if (grid) grid.innerHTML = '<div class="empty">No district selected.</div>';
				return;
			}
			// Prefer worldmap.districts name if present
			const h=qs('#districtHeader'); if (h){
				let nm = (PRESETS[id]?.name)||id;
				try{
					const wm = JSON.parse(localStorage.getItem('worldmap.districts')||'[]');
					const d = Array.isArray(wm) ? wm.find(x=>x && x.id===id) : null;
					if (d && d.name) nm = d.name;
				}catch{}
				h.textContent = nm;
			}
			renderDistrict(id);
			renderInventory();
			// Wire control buttons for batch ops
			const listBtn=qs('#listBlockBtn'); if (listBtn){ listBtn.onclick = ()=> listSelected(id); }
			const buyBtn=qs('#buyBlockBtn'); if (buyBtn){ buyBtn.onclick = ()=> buySelected(id); }
			// Mode toggle: Manage vs Travel vs Purchase
			document.body.classList.add('mode-travel');
			const mManage = qs('#modeManageBtn'); const mTravel = qs('#modeTravelBtn'); const mPurchase = qs('#modePurchaseBtn');
			if (mManage && mTravel && mPurchase){
				mManage.classList.remove('active'); mTravel.classList.add('active'); mPurchase.classList.remove('active');
				mManage.addEventListener('click', ()=>{
					document.body.classList.add('mode-manage');
					document.body.classList.remove('mode-travel');
					document.body.classList.remove('mode-purchase');
					mManage.classList.add('active'); mTravel.classList.remove('active'); mPurchase.classList.remove('active');
					clearTravelHighlights();
				});
				mTravel.addEventListener('click', ()=>{
					document.body.classList.add('mode-travel');
					document.body.classList.remove('mode-manage');
					document.body.classList.remove('mode-purchase');
					mTravel.classList.add('active'); mManage.classList.remove('active'); mPurchase.classList.remove('active');
					clearSelection();
					const inf = qs('#travelInfo'); if (inf){
						inf.innerHTML = `<div class=\"travel-hud\"><div class=\"hud-row\"><span class=\"chip\"><span class=\"ico\"><i class='bx bx-walk'></i></span> Move mode active</span><span class=\"arrow\"><i class='bx bx-chevrons-right'></i></span><span class=\"chip\"><span class=\"ico\"><i class='bx bx-user-pin'></i></span> Click a tile, then Confirm Move</span></div>`;
					}
					renderEndurance(); renderInventory();
				});
				mPurchase.addEventListener('click', ()=>{
					document.body.classList.add('mode-purchase');
					document.body.classList.remove('mode-manage');
					document.body.classList.remove('mode-travel');
					mPurchase.classList.add('active'); mManage.classList.remove('active'); mTravel.classList.remove('active');
					clearSelection();
				});
			}
				// Wire confirm move modal
				const confirmBtn = qs('#confirmMoveBtn');
				if (confirmBtn){ confirmBtn.addEventListener('click', ()=>{ if (PENDING_MOVE) openMoveConfirm(); }); }
				const modal = qs('#moveConfirmModal');
				if (modal){
					modal.querySelector('.overlay-close')?.addEventListener('click', closeMoveConfirm);
					const cancel = qs('#cancelMove'); if (cancel) cancel.addEventListener('click', closeMoveConfirm);
					const doMove = qs('#doMove'); if (doMove) doMove.addEventListener('click', executeMove);
				}
			renderEndurance(); renderInventory();
			// Optional: deep-link ETA via ?from / ?fromId and ?to / ?toId
			try{
				const q = parseQ();
				const tiles = ensureTiles(id);
				let fromIdx = null, toIdx = null;
				if (q.from){ const num = Number(q.from); if (Number.isFinite(num) && num>=1) fromIdx = num-1; }
				if (q.fromId){ const i = tiles.findIndex(t=> t.id===q.fromId); if (i>=0) fromIdx = i; }
				if (q.to){ const num = Number(q.to); if (Number.isFinite(num) && num>=1) toIdx = num-1; }
				if (q.toId){ const i = tiles.findIndex(t=> t.id===q.toId); if (i>=0) toIdx = i; }
				if (fromIdx!=null){ setOriginIndex(id, fromIdx); placePawn(id); }
				if (toIdx!=null){ showTravelTimeTo(id, toIdx); }
			}catch{}
		}
		// My lands
		if (document.getElementById('myLandsList')){
			renderMy();
			const topUp = qs('#purchaseLandBtn'); if (topUp){ topUp.addEventListener('click', ()=>{
				const c=ensureCurrency(); c.BTC=(c.BTC||0)+1; localStorage.setItem('rt.currencies.v1', JSON.stringify(c)); renderMy();
			}); }
			const refresh = qs('#myLandsRefresh');
			if (refresh) refresh.addEventListener('click', () => {
				// Broadcast refresh event for all pages (district lands, etc.)
				try {
					if (window.BroadcastChannel) {
						const ch = new BroadcastChannel('rt-refresh');
						ch.postMessage({ type: 'full-refresh', ts: Date.now() });
					}
				} catch {}
				// Clear all owned lands and ownership
				try {
					localStorage.removeItem('lands.my');
					localStorage.removeItem('lands.ownership');
				} catch {}
				// Reset all tiles for every district to brand new state
				try {
					Object.keys(PRESETS).forEach(did => {
						const count = resolveTilesCount(did);
						const tiles = Array.from({length: count}, (_,i)=>({ id:`${did}#${i+1}`,districtId:did,listed:false,price:null,owner:null,sold:false }));
						// Seed marketplace cluster (bundle pricing only, no per-tile listing)
						MARKET_CLUSTER_IDX.forEach(idx=>{ if (idx>=0 && idx<tiles.length){ tiles[idx].marketplace=true; } });
						saveTiles(did, tiles);
						// Reset origin index for district
						setOriginIndex(did, 0);
					});
				} catch {}
				// Re-render both district and my lands if present
				if (document.getElementById('landGrid')) {
					let { id } = parseQ();
					if (!id || !PRESETS[id]){
						const keys = Object.keys(PRESETS);
						if (keys.length){ id = keys[0]; }
					}
					if (id) renderDistrict(id);
				}
				if (document.getElementById('myLandsList')) {
					renderMy();
				}
			});
		}
	}
	document.addEventListener('DOMContentLoaded', init);
})();
// Legacy fix: ensure all owned marketplace tiles have marketplace:true in ownership
(function fixLegacyMarketplaceOwnership() {
    try {
        const own = loadOwnership();
        Object.keys(own).forEach(tileId => {
            const did = tileId.split('#')[0];
            const idx = Number(tileId.split('#')[1]) - 1;
            if (Array.isArray(MARKET_CLUSTER_IDX) && MARKET_CLUSTER_IDX.includes(idx)) {
                own[tileId].marketplace = true;
            }
        });
        saveOwnership(own);
    } catch {}
})();
