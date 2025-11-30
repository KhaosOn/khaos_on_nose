// Inventory System JavaScript
class InventorySystem {
    constructor() {
    this.inventory = Array(30).fill(null);
        // Fix: define materialIds to avoid crash in ensureMaterialStacks
        this.materialIds = [
            'leather', 'leather_strip', 'bark', 'gold_nugget', 'metal_bucket'
        ];
        this.equipment = {};
        this.revision = 0; // monotonically increases on each mutation for robust sync
    // Extendable list of global material stacks (auto-created if missing)
  
        this.baseStats = {
            strength: 10,
            dexterity: 10,
            intelligence: 10,
            vitality: 10,
            health: 100,
            mana: 100,
            armor: 10,
            attackPower: 15,
            spellPower: 12
        };
        
        this.equipmentSlots = [
            'helmet', 'neck', 'ring1', 'ring2', 'torso', 
            'bracers', 'gloves', 'weapon', 'belt', 
            'legs', 'shield', 'boots'
        ];

        this.init();
    }

    init() {
        this.createInventorySlots();
        this.setupDragAndDrop();
        const loaded = this.loadState();
        // Fallback: If inventory is empty or corrupted, reload sample items
        if(!loaded || !Array.isArray(this.inventory) || this.inventory.length === 0) {
            this.loadSampleItems();
            this.saveState();
        } else {
            this.renderAll();
        }
        // Always render inventory slots if #inventoryGrid exists (for craft page)
        if (document.getElementById('inventoryGrid')) {
            this.renderAll();
        }
        // Remove all bark items from inventory and log
        let barkRemoved = false;
        for(let i=0;i<this.inventory.length;i++){
            if(this.inventory[i] && this.inventory[i].materialId === 'bark'){
                this.inventory[i] = null;
                barkRemoved = true;
            }
        }
        if(barkRemoved){
            console.log('[InventorySystem] Removed bark from inventory.');
            this.saveState();
            this.renderAll();
        }
        this.ensureMaterialStacks();
        this.normalizeRingIcons();
    // Retroactive guarantee critical showcase items exist
    this.ensureKingsLongSword();
        this.importPendingBags();
        this.injectBagOverlay();
        this.setupBagDelegation();
        this.updateAllStats();
        this.setupCrossTabSync();
    }
    // Ensure item icons use current local asset set (rings, helmet, torso, shield, etc.)
    normalizeRingIcons(){ // kept name for backward references
        let changed=false;
        const fix = (itm)=>{
            if(!itm) return;
            switch(itm.slot){
                case 'ring':
                    // Use assets/jewelry/ring.png for all ring icons (works from all pages)
                    if(!itm.icon || itm.icon.includes('placeholder.com') || !/assets\/jewelry\/ring\.png$/.test(itm.icon)){
                        itm.icon = 'assets/jewelry/ring.png'; changed = true;
                    }
                    if(!itm.emoji){ itm.emoji='💍'; changed=true; }
                    break;
                case 'helmet':
                    // Force migrate all helmets to PNG asset
                    if(itm.icon !== 'assets/armors/helmet.png'){
                        itm.icon = 'assets/armors/helmet.png'; changed=true; }
                    break;
                case 'torso':
                    // Force migrate all torso armor to PNG asset
                    if(itm.icon !== 'assets/armors/torso.png'){
                        itm.icon = 'assets/armors/torso.png'; changed=true; }
                    break;
                case 'shield':
                    if(!itm.icon || itm.icon.includes('placeholder.com') || !/assets\/armors\/shield\.(svg|png)/.test(itm.icon)){
                        itm.icon = 'assets/armors/shield.png'; changed=true; }
                    break;
                case 'bracers':
                    if(!itm.icon || itm.icon.includes('placeholder.com') || !/assets\/armors\/bracers\.(svg|png)/.test(itm.icon) || itm.icon.endsWith('bracers.svg')){
                        itm.icon = 'assets/armors/bracers.png'; changed=true; }
                    break;
                case 'boots':
                    if(itm.icon && itm.icon.includes('placeholder.com')){ itm.icon='assets/armors/boots.png'; changed=true; }
                    break;
                case 'legs':
                    if(itm.icon && itm.icon.includes('placeholder.com')){ itm.icon='assets/armors/leggings.png'; changed=true; }
                    break;
                case 'belt':
                    if(itm.icon && itm.icon.includes('placeholder.com')){ itm.icon='assets/armors/belt.png'; changed=true; }
                    break;
                case 'gloves':
                    if(itm.icon && itm.icon.includes('placeholder.com')){ itm.icon='assets/armors/gloves.png'; changed=true; }
                    break;
            }
            // Normalize materials visuals where we have local assets now
            if(itm && itm.materialId==='gold_nugget'){
                if(itm.icon !== 'assets/resources/Gold/gold_nuggets.png'){ itm.icon = 'assets/resources/Gold/gold_nuggets.png'; changed=true; }
                if(!itm.emoji || itm.emoji==='📦'){ itm.emoji='🪙'; changed=true; }
                if(!itm.name || itm.name==='gold_nugget'){ itm.name='Gold Nuggets'; changed=true; }
            }
            if(itm && itm.materialId==='metal_bucket'){
                // Removed metal_bucket normalization
            }
            // Normalize icons for Lance and Horse Shield if present
            if(itm && (itm.id==='lance' || /(^|\b)Lance(\b|$)/i.test(itm.name||''))){
                if(itm.icon !== 'assets/weapons/lance.png'){ itm.icon = 'assets/weapons/lance.png'; changed=true; }
                if(!itm.emoji || itm.emoji==='📦'){ itm.emoji='🗡️'; changed=true; }
            }
            if(itm && (itm.id==='horse_shield' || /horse\s*shield/i.test(itm.name||''))){
                if(itm.icon !== 'assets/armors/horse_shield.png'){ itm.icon = 'assets/armors/horse_shield.png'; changed=true; }
                if(!itm.emoji || itm.emoji==='📦'){ itm.emoji='🛡️'; changed=true; }
            }
            // Force all longsword icons to use correct path
            if(itm && itm.icon && /longsword\.png$/.test(itm.icon)){
                itm.icon = 'assets/weapons/longsword.png'; changed = true;
            }
        };
    for(let i=0;i<30;i++){ fix(this.inventory[i]); }
        Object.keys(this.equipment).forEach(k=> fix(this.equipment[k]));
        if(changed){
            this.revision++; this.saveState(); this.renderAll();
            try{ localStorage.setItem('inventory.sync.bump', Date.now().toString()); }catch(_){ }
        }
    }
    // Persist inventory & equipment to localStorage
    saveState(){
        try {
            const data = { inventory: this.inventory.slice(0,30), equipment: this.equipment, rev: this.revision };
            localStorage.setItem('inventory.state', JSON.stringify(data));
        } catch(err){ console.warn('Save inventory failed', err); }
    }
    loadState(){
        try {
            const raw = localStorage.getItem('inventory.state');
            if(!raw) return false;
            const data = JSON.parse(raw);
            if(!data || !Array.isArray(data.inventory)) return false;
            // Shallow assign (objects inside are plain JSON)
            this.inventory = data.inventory.slice(0,30); // ensure length
            this.equipment = data.equipment || {};
            if(typeof data.rev === 'number'){ this.revision = data.rev; }
            return true;
        } catch(err){ console.warn('Load inventory failed', err); return false; }
    }
    setupCrossTabSync(){
        // storage event sync (fires on other tabs)
        window.addEventListener('storage', (e)=>{
            if(e.key === 'inventory.state'){
                const beforeHash = this._stateHash();
                const loaded = this.loadState();
                if(loaded){
                    const afterHash = this._stateHash();
                    if(beforeHash !== afterHash){
                        this.renderAll();
                        this.updateAllStats();
                    }
                }
            }
            // External forced bump (lightweight ping if same state but other tab crafted)
            if(e.key === 'inventory.sync.bump'){
                const loaded = this.loadState();
                if(loaded){ this.renderAll(); this.updateAllStats(); }
            }
            // Global reload command (other tabs/pages reload) – initiator writes key, listeners react
            if(e.key === 'global.reload'){
                try { location.reload(); } catch(_){ }
            }
        });
        // BroadcastChannel for immediate same-session updates (optional, ignore errors if unsupported)
        try {
            this._bc = new BroadcastChannel('inventory.sync');
            this._bc.addEventListener('message', (msg)=>{
                if(msg && msg.data === 'update'){ this.loadState(); this.renderAll(); this.updateAllStats(); }
            });
        }catch(_){ /* ignore if not supported */ }
        // Polling fallback every 800ms to catch missed events or legacy browsers
        this._lastHash = this._stateHash();
        setInterval(()=>{
            try{
                const newRaw = localStorage.getItem('inventory.state');
                if(!newRaw) return;
                const currentHash = this._stateHash();
                const parsed = JSON.parse(newRaw);
                // quick length-based hash check without full equality
                const candidateHash = JSON.stringify({i:parsed.inventory,e:parsed.equipment,r:parsed.rev}).length + ':' + (Array.isArray(parsed.inventory)? parsed.inventory.filter(Boolean).length:0) + ':' + (parsed.rev||0);
                if(candidateHash !== currentHash){
                    const hBefore = this._stateHash();
                    const loaded = this.loadState();
                    if(loaded){
                        const hAfter = this._stateHash();
                        if(hAfter !== hBefore){ this.renderAll(); this.updateAllStats(); }
                    }
                }
            }catch(_){ }
        }, 800);
    }
    _stateHash(){
        try{ return JSON.stringify({i:this.inventory,e:this.equipment,r:this.revision}).length + ':' + (this.inventory.filter(Boolean).length) + ':' + this.revision; }catch{ return 'x'; }
    }
    renderAll(){
    for(let i=0;i<30;i++){ this.renderSlot('inventory-'+i); }
        this.equipmentSlots.forEach(s=> this.renderSlot(s));
        // If a bag is open, refresh its grid & title
        if(this.activeBagIndex!=null){ this.updateBagTitle(); this.renderBagGrid(); }
    }
    ensureMaterialStacks(){
        // Removed all fallback and auto-creation logic for bark. Bark is now only available via crafting.
        // Also ensure utility stackables that are globally recognized (e.g., rope) so inventory-only page still sees them if crafted elsewhere
        this.ensureUtilityStacks();
    }
    ensureUtilityStacks(){
        // For now just rope; can extend later (e.g., nails, planks)
        let ropeFound = false;
        for(let i=0;i<20;i++){
            const itm = this.inventory[i];
            if(itm && itm.stackId==='rope'){ ropeFound=true; break; }
        }
        // Do not auto-create rope (should only appear when crafted) – but if a legacy rope item lacks stackId, normalize it
        if(!ropeFound){
            for(let i=0;i<20;i++){
                const itm = this.inventory[i];
                if(itm && itm.name==='Rope' && !itm.stackId){ itm.stackId='rope'; this.renderSlot('inventory-'+i); }
            }
        }
    }
    findMaterialItem(matId){
        for(let i=0;i<20;i++){
            const itm = this.inventory[i];
            if(itm && itm.materialId===matId) return { slot:`inventory-${i}`, item:itm };
        }
        return null;
    }
    adjustMaterial(matId, delta){
        const entry = this.findMaterialItem(matId);
        if(!entry) return false;
        entry.item.quantity = Math.max(0, (entry.item.quantity||0) + delta);
        this.renderSlot(entry.slot);
        document.dispatchEvent(new CustomEvent('inventory:materials', { detail:{ id:matId, quantity: entry.item.quantity }}));
        this.revision++;
        this.saveState();
        if(this._bc){ try{ this._bc.postMessage('update'); }catch(_){ } }
        return true;
    }

        injectBagOverlay(){
                if(document.getElementById('bagDock')) return;
                const dock = document.createElement('div');
                dock.id='bagDock';
                dock.style.cssText='position:fixed;top:0;right:0;height:100%;width:340px;max-width:50vw;background:rgba(15,23,42,0.96);backdrop-filter:blur(4px);border-left:1px solid #334155;box-shadow:-4px 0 18px -4px rgba(0,0,0,0.55);display:none;flex-direction:column;z-index:1200;padding:14px;box-sizing:border-box;font-family:Inter,system-ui,sans-serif;transition:box-shadow .15s ease;';
                dock.innerHTML = `
                    <div id="bagDockHeader" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;cursor:move;user-select:none;-webkit-user-select:none;">
                        <h3 id="bagTitle" style="margin:0;font-size:15px;color:#fbbf24;font-weight:600;letter-spacing:.5px;">Bag</h3>
                        <div style="display:flex;align-items:center;gap:6px;">
                             <div id="bagCapacityBar" style="position:relative;width:120px;height:8px;background:#1e293b;border:1px solid #334155;border-radius:4px;overflow:hidden;">
                                 <div id="bagCapacityFill" style="position:absolute;inset:0;width:0;background:linear-gradient(90deg,#fbbf24,#f59e0b);"></div>
                             </div>
                             <button id="closeBagBtn" style="background:#334155;border:1px solid #475569;color:#e2e8f0;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:11px;line-height:1;font-weight:500;">✕</button>
                        </div>
                    </div>
                    <div id="bagGrid" style="flex:1 1 auto;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,56px);gap:8px;align-content:flex-start;padding-right:4px;"></div>
                    <div id="bagHint" style="margin-top:10px;font-size:11px;color:#94a3b8;line-height:1.2;">Drag items between inventory and this bag. Double-click an item here to send it back. Bags cannot go inside bags.</div>
                `;
                document.body.appendChild(dock);
                document.getElementById('closeBagBtn').addEventListener('click', ()=> this.closeBag());
                this.enableBagDockDrag(dock);
                this.restoreBagDockPosition(dock);
        }

        enableBagDockDrag(dock){
            const header = dock.querySelector('#bagDockHeader');
            if(!header) return;
            let dragging = false; let startX=0, startY=0, origX=0, origY=0;
            const onMouseDown = (e)=>{
                dragging = true;
                const rect = dock.getBoundingClientRect();
                origX = rect.left; origY = rect.top;
                startX = e.clientX; startY = e.clientY;
                dock.style.willChange = 'transform';
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            };
            const clamp = (val, min, max)=> Math.min(Math.max(val, min), max);
            const onMouseMove = (e)=>{
                if(!dragging) return;
                const dx = e.clientX - startX; const dy = e.clientY - startY;
                let newX = origX + dx; let newY = origY + dy;
                const vw = window.innerWidth; const vh = window.innerHeight;
                const rect = dock.getBoundingClientRect();
                newX = clamp(newX, 0 - rect.width*0.6, vw - rect.width*0.4); // allow slight offscreen
                newY = clamp(newY, 0, vh - 80); // leave some room bottom
                dock.style.left = newX + 'px';
                dock.style.top = newY + 'px';
                dock.style.right = 'auto';
                dock.style.height = 'calc(100% - ' + newY + 'px)'; // maintain bottom anchoring look
                dock.style.cursor='grabbing';
            };
            const onMouseUp = ()=>{
                if(dragging){ dragging=false; dock.style.willChange=''; dock.style.cursor=''; this.persistBagDockPosition(dock); }
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };
            header.addEventListener('mousedown', onMouseDown);
            // Touch support
            header.addEventListener('touchstart', (e)=>{ if(e.touches.length!==1) return; const t=e.touches[0]; onMouseDown({ clientX:t.clientX, clientY:t.clientY }); e.preventDefault(); }, {passive:false});
            document.addEventListener('touchmove', (e)=>{ if(!dragging) return; const t=e.touches[0]; onMouseMove({ clientX:t.clientX, clientY:t.clientY }); }, {passive:false});
            document.addEventListener('touchend', ()=> onMouseUp());
        }

        persistBagDockPosition(dock){
            try{
                const rect = dock.getBoundingClientRect();
                const data = { left: dock.style.left||null, top: dock.style.top||null, right: dock.style.right||null, height: dock.style.height||null };
                localStorage.setItem('inventory.bagDock.pos', JSON.stringify(data));
            }catch(err){ console.warn('Persist bag dock failed', err); }
        }

        restoreBagDockPosition(dock){
            try{
                const raw = localStorage.getItem('inventory.bagDock.pos');
                if(!raw) return;
                const data = JSON.parse(raw);
                if(data.left){ dock.style.left = data.left; dock.style.right='auto'; }
                if(data.top){ dock.style.top = data.top; }
                if(data.height){ dock.style.height = data.height; }
            }catch(err){ console.warn('Restore bag dock failed', err); }
        }

        openBag(invIndex){
                const bagItem = this.inventory[invIndex];
                if(!bagItem || !bagItem.bag) return;
                this.activeBagIndex = invIndex;
            const dock = document.getElementById('bagDock');
            // Position dock immediately adjacent to inventory grid when possible
            try {
                const invGrid = document.getElementById('inventoryGrid');
                if(invGrid){
                    const rect = invGrid.getBoundingClientRect();
                    const vw = window.innerWidth;
                    const desiredLeft = rect.right + 12; // gap
                    const dockWidth = Math.min(340, Math.floor(vw * 0.5));
                    // Prefer right side adjacency; if not enough room, move to left side of grid
                    if(desiredLeft + dockWidth <= vw){
                        dock.style.left = desiredLeft + 'px';
                        dock.style.right = 'auto';
                        dock.style.top = rect.top + 'px';
                        dock.style.height = 'calc(100% - ' + Math.max(0, rect.top) + 'px)';
                        dock.style.borderLeft = '1px solid #334155';
                        dock.style.borderRight = 'none';
                        dock.style.boxShadow = '-4px 0 18px -4px rgba(0,0,0,0.55)';
                    } else {
                        // Place to immediate left
                        const leftPos = Math.max(0, rect.left - dockWidth - 12);
                        dock.style.left = leftPos + 'px';
                        dock.style.right = 'auto';
                        dock.style.top = rect.top + 'px';
                        dock.style.height = 'calc(100% - ' + Math.max(0, rect.top) + 'px)';
                        dock.style.borderRight = '1px solid #334155';
                        dock.style.borderLeft = 'none';
                        dock.style.boxShadow = '4px 0 18px -4px rgba(0,0,0,0.55)';
                    }
                }
            } catch(_){ /* fallback keeps previous position */ }
            dock.style.display='flex';
                this.updateBagTitle();
                this.renderBagGrid();
        }

        closeBag(){
                const dock = document.getElementById('bagDock');
                if(dock) dock.style.display='none';
                this.activeBagIndex = null;
        }

    renderBagGrid(){
        const bagItem = this.inventory[this.activeBagIndex];
        if(!bagItem || !bagItem.bag) return;
        const grid = document.getElementById('bagGrid');
        grid.innerHTML='';
        for(let i=0;i<bagItem.bag.capacity;i++){
            const slot = document.createElement('div');
            slot.className='slot empty-placeholder';
            slot.dataset.slot = `bag-${this.activeBagIndex}-${i}`;
            const itm = bagItem.bag.items[i];
            if(itm){
                slot.classList.remove('empty-placeholder');
                slot.innerHTML = this.createItemHTML(itm);
                const itemElement = slot.querySelector('.item-wrapper');
                if(itemElement){
                    itemElement.draggable = true;
                    itemElement.addEventListener('dragstart', this.handleDragStart.bind(this));
                    itemElement.addEventListener('dblclick', ()=>{
                        // remove to inventory
                        const target = this.findFirstEmptyInventorySlot();
                        if(!target){ this.showToast('Inventory full'); return; }
                        this.addItemToSlot(target, itm);
                        this.removeItemFromSlot(slot.dataset.slot);
                        this.renderBagGrid();
                        this.updateBagTitle();
                    });
                }
            }
            grid.appendChild(slot);
        }
        // Allow drop operations
        grid.querySelectorAll('.slot').forEach(sl=>{
            sl.addEventListener('dragover', this.handleDragOver.bind(this));
            sl.addEventListener('drop', this.handleDrop.bind(this));
            sl.addEventListener('dragenter', this.handleDragEnter.bind(this));
            sl.addEventListener('dragleave', this.handleDragLeave.bind(this));
        });
    }

    updateBagTitle(){
        if(this.activeBagIndex==null) return;
        const bagItem = this.inventory[this.activeBagIndex];
        if(!bagItem || !bagItem.bag) return;
        const used = bagItem.bag.items.filter(Boolean).length;
        const title = document.getElementById('bagTitle');
        if(title) title.textContent = `${bagItem.name} (${used}/${bagItem.bag.capacity})`;
        const fill = document.getElementById('bagCapacityFill');
        if(fill){
            const pct = (used / bagItem.bag.capacity) * 100;
            fill.style.width = pct + '%';
        }
    }

    importPendingBags(){
        try{
            const raw = localStorage.getItem('inventory.pendingBags');
            if(!raw) return;
            const queue = JSON.parse(raw);
            if(!Array.isArray(queue) || queue.length===0) return;
            let changed = false;
            queue.forEach(b => {
                const emptySlot = this.findFirstEmptyInventorySlot();
                if(!emptySlot) return; // inventory full; leave remaining
                const idx = parseInt(emptySlot.split('-')[1]);
                this.inventory[idx] = {
                    name: b.name,
                    rarity: 'common',
                    slot: 'bag_container',
                    icon: b.icon || '🎒',
                    emoji: '🎒',
                    description: `Bag Capacity: ${b.capacity} slots (empty)`, // normalized; legacy 'Queued for inventory' removed
                    bag: { id: b.id, capacity: b.capacity, items: [] }
                };
                this.renderSlot(`inventory-${idx}`);
                this.bindBagSlotEvents(`inventory-${idx}`);
                changed = true;
            });
            // Clear queue if at least one imported
            if(changed){ localStorage.removeItem('inventory.pendingBags'); }
        }catch(err){ console.warn('Bag import failed', err); }
    }

    // Central helper to (re)bind bag open events ensuring both click & dblclick work after dynamic insertion
    bindBagSlotEvents(slotId){
        const slot = document.querySelector(`[data-slot="${slotId}"]`);
        if(!slot) return;
        const item = this.getItemInSlot(slotId);
        if(!item || !item.bag) return;
        const wrapper = slot.querySelector('.item-wrapper');
        if(!wrapper) return; // rely on renderSlot having produced markup
        const open = ()=>{ try{ const invIndex = parseInt(slotId.split('-')[1]); this.openBag(invIndex); }catch(_){}};
        if(!wrapper.__bagBound){
            wrapper.draggable = true;
            wrapper.addEventListener('dragstart', this.handleDragStart.bind(this));
            wrapper.addEventListener('click', open);
            wrapper.addEventListener('dblclick', open);
            wrapper.__bagBound = true;
        }
        if(!slot.__bagBound){
            slot.addEventListener('dblclick', open);
            slot.__bagBound = true;
        }
    }

    // Delegated dblclick fallback (in case direct handlers missed due to re-render timing)
    setupBagDelegation(){
        const grid = document.getElementById('inventoryGrid');
        if(!grid || grid.__bagDelegated) return;
        grid.addEventListener('dblclick', (e)=>{
            const wrap = e.target.closest('.item-wrapper'); if(!wrap) return;
            let data; try{ data = JSON.parse(wrap.dataset.item); }catch(_){ return; }
            if(!data || !data.bag) return;
            const slot = wrap.closest('.slot'); if(!slot) return; const slotId = slot.dataset.slot; if(!slotId.startsWith('inventory-')) return; 
            try{ const invIndex = parseInt(slotId.split('-')[1]); this.openBag(invIndex); }catch(_){ }
        });
        grid.__bagDelegated = true;
    }

    createInventorySlots() {
        const grid = document.getElementById('inventoryGrid');
        grid.innerHTML = '';
        let inv = [];
        try {
            const raw = localStorage.getItem('inventory.state');
            if (raw) inv = JSON.parse(raw).inventory || [];
        } catch { inv = []; }
        for (let i = 0; i < 30; i++) {
            const slot = document.createElement('div');
            slot.className = 'slot' + (!inv[i] ? ' empty-placeholder' : '');
            slot.dataset.slot = `inventory-${i}`;
            slot.tabIndex = 0;
            slot.draggable = false;
            if (inv[i]) {
                // Render item with fallback for missing fields
                let content = '';
                if (inv[i].emoji) {
                    content = `<span class='emoji-fallback'>${inv[i].emoji}</span>`;
                } else if (inv[i].icon && typeof inv[i].icon === 'string') {
                    content = `<span class='item-wrapper'><img src='${inv[i].icon}' alt='' style='max-width:90%;max-height:90%;' onerror='this.style.display=\'none\';'></span>`;
                } else {
                    content = `<span class='emoji-fallback'>📦</span>`;
                }
                if (inv[i].quantity) {
                    content += `<span class='qty'>${inv[i].quantity}</span>`;
                }
                slot.innerHTML = content;
                slot.title = inv[i].name || 'Item';
            } else {
                slot.innerHTML = `<span class='emoji-fallback'>📦</span>`;
            }
            grid.appendChild(slot);
        }
    }

    setupDragAndDrop() {
        const allSlots = document.querySelectorAll('.slot');
        
        allSlots.forEach(slot => {
            slot.addEventListener('dragover', this.handleDragOver.bind(this));
            slot.addEventListener('drop', this.handleDrop.bind(this));
            slot.addEventListener('dragenter', this.handleDragEnter.bind(this));
            slot.addEventListener('dragleave', this.handleDragLeave.bind(this));
        });
    }

    handleDragStart(e) {
        const itemData = JSON.parse(e.target.dataset.item);
        const sourceSlot = e.target.closest('.slot').dataset.slot;
        
        e.dataTransfer.setData('text/plain', JSON.stringify({
            item: itemData,
            sourceSlot: sourceSlot
        }));
        
        e.dataTransfer.effectAllowed = 'move';
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    handleDragEnter(e) {
        e.preventDefault();
        const slot = e.currentTarget;
        
        if (!slot.classList.contains('slot')) return;
        
        try {
            const dragData = e.dataTransfer.getData('text/plain');
            if (dragData) {
                const { item } = JSON.parse(dragData);
                const targetSlot = slot.dataset.slot;
                
                if (this.canEquipItem(item, targetSlot)) {
                    slot.classList.add('drag-target-valid');
                } else {
                    slot.classList.add('drag-target-invalid');
                }
            }
        } catch (err) {
            // Ignore error during drag enter
        }
    }

    handleDragLeave(e) {
        const slot = e.currentTarget;
        slot.classList.remove('drag-target-valid', 'drag-target-invalid');
    }

    handleDrop(e) {
        e.preventDefault();
        const targetSlot = e.currentTarget;
        targetSlot.classList.remove('drag-target-valid', 'drag-target-invalid');
        
        try {
            const dragData = JSON.parse(e.dataTransfer.getData('text/plain'));
            const { item, sourceSlot } = dragData;
            const targetSlotId = targetSlot.dataset.slot;
            
            this.moveItem(sourceSlot, targetSlotId, item);
        } catch (err) {
            console.error('Error handling drop:', err);
        }
    }

    canEquipItem(item, targetSlot) {
        // Check if item can be equipped in target slot
        if (targetSlot.startsWith('inventory-')) {
            return true; // Can always move to inventory
        }
        if (targetSlot.startsWith('bag-')) {
            // Accept only if destination bag has space & item is not a bag
            if(item.slot === 'bag_container' || item.bag){ return false; }
            return true;
        }
        
        // Check equipment slot compatibility
        const slotType = targetSlot.replace(/\d+$/, ''); // Remove numbers from ring slots
        return item.slot === slotType || (item.slot === 'ring' && slotType === 'ring');
    }

    moveItem(sourceSlot, targetSlot, item) {
        if (!this.canEquipItem(item, targetSlot)) {
            return;
        }

        // Remove item from source
        this.removeItemFromSlot(sourceSlot);
        
        // Handle target slot
        const existingItem = this.getItemInSlot(targetSlot);
        if (existingItem) {
            // Swap items
            this.removeItemFromSlot(targetSlot);
            this.addItemToSlot(sourceSlot, existingItem);
        }
        
        // Add item to target
        this.addItemToSlot(targetSlot, item);
        
        this.updateAllStats();
    }

    getItemInSlot(slotId) {
        if (slotId.startsWith('bag-')) {
            // format bag-{inventoryIndex}-{innerIndex}
            const parts = slotId.split('-');
            const invIndex = parseInt(parts[1]);
            const innerIndex = parseInt(parts[2]);
            const bagItem = this.inventory[invIndex];
            if(bagItem && bagItem.bag){ return bagItem.bag.items[innerIndex] || null; }
            return null;
        }
        if (slotId.startsWith('inventory-')) {
            const index = parseInt(slotId.split('-')[1]);
            return this.inventory[index];
        }
        return this.equipment[slotId];
    }

    removeItemFromSlot(slotId) {
        if (slotId.startsWith('bag-')) {
            const parts = slotId.split('-');
            const invIndex = parseInt(parts[1]);
            const innerIndex = parseInt(parts[2]);
            const bagItem = this.inventory[invIndex];
            if(bagItem && bagItem.bag){ bagItem.bag.items[innerIndex] = null; }
        } else if (slotId.startsWith('inventory-')) {
            const index = parseInt(slotId.split('-')[1]);
            this.inventory[index] = null;
        } else {
            delete this.equipment[slotId];
        }
        this.renderSlot(slotId);
        document.dispatchEvent(new CustomEvent('inventory:updated'));
        this.revision++;
        this.saveState();
        if(this._bc){ try{ this._bc.postMessage('update'); }catch(_){ } }
        // Force bump so passive pages (that missed hash difference due to timing) refresh immediately
        try{ localStorage.setItem('inventory.sync.bump', Date.now().toString()); }catch(_){ }
    }

    addItemToSlot(slotId, item) {
        if (slotId.startsWith('bag-')) {
            const parts = slotId.split('-');
            const invIndex = parseInt(parts[1]);
            const innerIndex = parseInt(parts[2]);
            const bagItem = this.inventory[invIndex];
            if(bagItem && bagItem.bag){ bagItem.bag.items[innerIndex] = item; }
        } else if (slotId.startsWith('inventory-')) {
            const index = parseInt(slotId.split('-')[1]);
            this.inventory[index] = item;
        } else {
            this.equipment[slotId] = item;
        }
        this.renderSlot(slotId);
        if(item && item.bag && slotId.startsWith('inventory-')){
            this.bindBagSlotEvents(slotId);
        }
        document.dispatchEvent(new CustomEvent('inventory:updated'));
        this.revision++;
        this.saveState();
        if(this._bc){ try{ this._bc.postMessage('update'); }catch(_){ } }
        // Force bump for guaranteed cross-page visibility (even if same-length state)
        try{ localStorage.setItem('inventory.sync.bump', Date.now().toString()); }catch(_){ }
    }

    renderSlot(slotId) {
        const slot = document.querySelector(`[data-slot="${slotId}"]`);
        if (!slot) return;

        const item = this.getItemInSlot(slotId);
        
        if (item) {
            slot.classList.remove('empty-placeholder');
            slot.innerHTML = this.createItemHTML(item);
            if(item.bag){ this.bindBagSlotEvents(slotId); }
            
            const itemElement = slot.querySelector('.item-wrapper');
            if (itemElement) {
                itemElement.draggable = true;
                itemElement.addEventListener('dragstart', this.handleDragStart.bind(this));
                // Double-click still needed for non-bag items equip/unequip
                if(!item.bag){
                    itemElement.addEventListener('dblclick', () => {
                        try { const data = JSON.parse(itemElement.dataset.item); this.handleDoubleClick(slotId, data); }catch(_){ }
                    });
                }
            }
        } else {
            slot.classList.add('empty-placeholder');
            slot.innerHTML = this.getPlaceholderIcon(slotId);
        }
    }

    // Handle double-click behavior: equip from inventory or unequip to inventory
    handleDoubleClick(sourceSlotId, item) {
        console.log('[DEBUG] Double-click handler fired:', { sourceSlotId, item });
        if (item && item.fromLand) {
            console.log('[DEBUG] Item has fromLand=true:', item);
        }
        if (!item) return;

        // Exception: If on bank.html, do not auto-equip from inventory (let bank handle double-click)
        if (window.location.pathname.endsWith('bank.html') && sourceSlotId.startsWith('inventory-')) {
            // Do nothing, let bank.html's handler manage deposit
            return;
        }

        // Always deposit resources (fromLand=true) to warehouse, never treat as equipment
        if (sourceSlotId.startsWith('inventory-') && item && item.fromLand) {
            let warehouseRaw = localStorage.getItem('warehouse.state');
            let warehouse = warehouseRaw ? JSON.parse(warehouseRaw) : { slots: Array(60).fill(null) };
            let slotIdx = warehouse.slots.findIndex(x => !x);
            if (slotIdx === -1) {
                this.showToast('Warehouse is full');
                return;
            }
                warehouse.slots[slotIdx] = { name: item.name, emoji: item.emoji, icon: item.icon, quantity: 1, fromLand: true };
            // Remove one resource from inventory
            const invIdx = parseInt(sourceSlotId.split('-')[1]);
            if (this.inventory[invIdx].quantity > 1) {
                this.inventory[invIdx].quantity -= 1;
            } else {
                this.inventory[invIdx] = null;
            }
            localStorage.setItem('warehouse.state', JSON.stringify(warehouse));
            this.saveState();
            window.dispatchEvent(new StorageEvent('storage', { key: 'warehouse.state' }));
            this.renderAll();
            this.showToast(item.name + ' deposited to warehouse');
            return;
        }

        // From inventory -> equip
        if (sourceSlotId.startsWith('inventory-')) {
            if (!this.isEquipable(item)) {
                this.showToast('This item cannot be equipped');
                return;
            }
            // Stat requirements for sword and ring
            if (item.strengthRequired) {
                let strength = 0;
                if (sessionStorage.getItem('strengthPoints')) {
                    strength = parseInt(sessionStorage.getItem('strengthPoints'), 10) || 0;
                } else {
                    try {
                        const statsRaw = localStorage.getItem('worldmap.playerStats');
                        if (statsRaw) {
                            const stats = JSON.parse(statsRaw);
                            strength = stats.strength || 0;
                        }
                    } catch (e) {}
                }
                if (strength < item.strengthRequired) {
                    this.showToast('You need at least ' + item.strengthRequired + ' strength to equip this item');
                    return;
                }
            }
            if (item.enduranceRequired) {
                let endurance = 0;
                if (sessionStorage.getItem('endurancePoints')) {
                    endurance = parseInt(sessionStorage.getItem('endurancePoints'), 10) || 0;
                } else {
                    try {
                        const statsRaw = localStorage.getItem('worldmap.playerStats');
                        if (statsRaw) {
                            const stats = JSON.parse(statsRaw);
                            endurance = stats.endurance || 0;
                        }
                    } catch (e) {}
                }
                if (endurance < item.enduranceRequired) {
                    this.showToast('You need at least ' + item.enduranceRequired + ' endurance to equip this item');
                    return;
                }
            }
            const target = this.findTargetEquipmentSlotForItem(item);
            if (!target) {
                this.showToast('No valid slot to equip');
                return;
            }
            if (!this.canEquipItem(item, target)) {
                this.showToast('Cannot equip to that slot');
                return;
            }
            this.moveItem(sourceSlotId, target, item);
            return;
        }

        // From equipment -> unequip to first empty inventory slot
        const emptyInv = this.findFirstEmptyInventorySlot();
        if (!emptyInv) {
            this.showToast('Inventory is full');
            return;
        }
        this.moveItem(sourceSlotId, emptyInv, item);
    }

    isEquipable(item) {
    // Always treat resources (fromLand=true) as non-equipment
    if(item && item.fromLand) return false;
    if(item.slot === 'bag_container' || item.bag) return false;
    // Only allow equipment types
    return item.slot === 'ring' || this.equipmentSlots.includes(item.slot);
    }

    findTargetEquipmentSlotForItem(item) {
        if (item.slot === 'ring') {
            if (!this.equipment['ring1']) return 'ring1';
            if (!this.equipment['ring2']) return 'ring2';
            // both occupied -> default to ring1 (will swap)
            return 'ring1';
        }
        if (this.equipmentSlots.includes(item.slot)) return item.slot;
        return null;
    }

    findFirstEmptyInventorySlot() {
        for (let i = 0; i < 20; i++) {
            if (!this.inventory[i]) return `inventory-${i}`;
        }
        return null;
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed; top: 16px; right: 16px; z-index: 1000;
            background: rgba(15, 23, 42, 0.95); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.1);
            padding: 8px 12px; border-radius: 8px; box-shadow: 0 6px 18px rgba(0,0,0,0.5);
            font-size: 13px; backdrop-filter: blur(2px); opacity: 0; transform: translateY(-8px);
            transition: opacity .2s ease, transform .2s ease;
        `;
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-8px)';
            setTimeout(() => toast.remove(), 200);
        }, 1600);
    }

    createItemHTML(item) {
        const rarity = item.rarity || 'common';
        const tooltip = this.createTooltipHTML(item);
        let bagOverlay = '';
        if(item.bag){
            const used = item.bag.items.filter(Boolean).length;
            bagOverlay = `<div class="bag-cap" data-bag-cap="${used}/${item.bag.capacity}">${used}/${item.bag.capacity}</div>`;
        }
        // Immediate fallback strategy: show emoji instantly, fade image in once loaded.
        const safeJSON = JSON.stringify(item).replace(/</g,'&lt;');
        return `
            <div class="item-wrapper${item.bag? ' is-bag':''}" data-item='${safeJSON}'>
                <span class="emoji-fallback" style="display:inline-block;position:relative;z-index:1;">${item.emoji || '📦'}</span>
                <img src="${item.icon}" alt="${item.name}" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .15s ease;" 
                    onload="this.style.opacity='1'; this.previousElementSibling.style.visibility='hidden';" 
                    onerror="this.remove();">
                ${item.quantity > 1 ? `<div class="qty">${item.quantity}</div>` : ''}
                ${bagOverlay}
                <div class="tooltip rarity-${rarity}">
                    ${tooltip}
                </div>
            </div>`;
    }

    // Programmatic equip (used by PvM double-click). Returns { ok, slot, replaced }
    equipFromInventory(index){
        const itm = this.inventory[index];
        if(!itm) return { ok:false, reason:'empty' };
        // If resource is fromLand, transfer to warehouse instead of equipping
        if (itm.fromLand) {
            // Find warehouse state
            let warehouseRaw = localStorage.getItem('warehouse.state');
            let warehouse = warehouseRaw ? JSON.parse(warehouseRaw) : { slots: Array(60).fill(null) };
            let whIdx = warehouse.slots.findIndex(x => !x);
            if (whIdx === -1) return { ok:false, reason:'warehouse-full' };
                warehouse.slots[whIdx] = { name: itm.name, emoji: itm.emoji, icon: itm.icon, quantity: 1, fromLand: true };
            itm.quantity -= 1;
            if (itm.quantity <= 0) this.inventory[index] = null;
            localStorage.setItem('warehouse.state', JSON.stringify(warehouse));
            localStorage.setItem('inventory.state', JSON.stringify({ inventory: this.inventory, equipment: this.equipment }));
            if (window.inventorySystem && typeof window.inventorySystem.renderAll === 'function') {
                window.inventorySystem.renderAll();
            }
            window.dispatchEvent(new Event('storage'));
            return { ok:true, reason:'transferred-to-warehouse' };
        }
        if(itm.slot==='consumable' || itm.materialId || itm.bag) return { ok:false, reason:'not-equippable' };
        let targetSlot = itm.slot;
        if(targetSlot==='ring'){
            if(!this.equipment.ring1) targetSlot='ring1'; else if(!this.equipment.ring2) targetSlot='ring2'; else targetSlot='ring1';
        }
        if(!this.equipmentSlots.includes(targetSlot)) return { ok:false, reason:'invalid-slot' };
        const replaced = this.equipment[targetSlot] || null;
        this.equipment[targetSlot] = itm;
        this.inventory[index] = null;
        this.renderSlot(targetSlot);
        this.renderSlot('inventory-'+index);
        this.revision++; this.saveState();
        if(this._bc){ try{ this._bc.postMessage('update'); }catch(_){ } }
        try{ localStorage.setItem('inventory.sync.bump', Date.now().toString()); }catch(_){ }
        document.dispatchEvent(new CustomEvent('inventory:equipment', { detail:{ slot:targetSlot, item:itm, replaced } }));
        this.updateAllStats();
        return { ok:true, slot:targetSlot, replaced };
    }

    createTooltipHTML(item) {
        let html = `
            <div class="t-rarity">${item.rarity || 'common'}</div>
            <div class="t-name">${item.name}</div>
        `;
        if(item.bag){
            const used = item.bag.items.filter(Boolean).length;
            html += `<div style="margin-top:4px;font-size:11px;color:#fbbf24;">Capacity: ${used}/${item.bag.capacity}</div>`;
        }
        
        if (item.stats && Object.keys(item.stats).length > 0) {
            html += '<div class="stats">';
            for (const [stat, value] of Object.entries(item.stats)) {
                const sign = value > 0 ? '+' : '';
                const className = value > 0 ? 'value-positive' : 'value-negative';
                html += `<div class="stat">
                    <span>${this.formatStatName(stat)}</span>
                    <span class="${className}">${sign}${value}</span>
                </div>`;
            }
            html += '</div>';
        }
        
        if (item.affixes && item.affixes.length > 0) {
            html += '<div class="affixes">';
            item.affixes.forEach(affix => {
                html += `<div class="affix ${affix.rarity || 'common'}">${affix.text}</div>`;
            });
            html += '</div>';
        }
        
        if (item.description) {
            html += `<div class="sep"></div><div style="font-size:11px;color:#94a3b8;">${item.description}</div>`;
        }
        
        return html;
    }

    getPlaceholderIcon(slotId) {
        const icons = {
            helmet: '🪖',
            neck: '📿',
            ring1: '💍',
            ring2: '💍',
            torso: '👕',
            bracers: '🤲',
            gloves: '🧤',
            weapon: '⚔️',
            belt: '🔗',
            legs: '👖',
            shield: '🛡️',
            boots: '👢'
        };
        
        const icon = icons[slotId] || '📦';
        return `<span class="placeholder-icon">${icon}</span>`;
    }

    formatStatName(stat) {
        const names = {
            strength: 'Strength',
            dexterity: 'Dexterity',
            intelligence: 'Intelligence',
            vitality: 'Vitality',
            health: 'Health',
            mana: 'Mana',
            armor: 'Armor',
            attackPower: 'Attack Power',
            spellPower: 'Spell Power',
            critChance: 'Critical Chance',
            critDamage: 'Critical Damage',
            fireRes: 'Fire Resistance',
            coldRes: 'Cold Resistance',
            lightningRes: 'Lightning Resistance',
            poisonRes: 'Poison Resistance',
            moveSpeed: 'Movement Speed',
            attackSpeed: 'Attack Speed',
            blockChance: 'Block Chance',
            dodge: 'Dodge Chance'
        };
        
        return names[stat] || stat;
    }

    calculateStats() {
        const stats = { ...this.baseStats };
        
        // Add equipment bonuses
        Object.values(this.equipment).forEach(item => {
            if (item && item.stats) {
                Object.entries(item.stats).forEach(([stat, value]) => {
                    stats[stat] = (stats[stat] || 0) + value;
                });
            }
        });
        
        // Calculate derived stats
        stats.health = stats.vitality * 10 + (stats.health - this.baseStats.health);
        stats.mana = stats.intelligence * 8 + (stats.mana - this.baseStats.mana);
        stats.attackPower = Math.floor(stats.strength * 1.2) + (stats.attackPower - Math.floor(this.baseStats.strength * 1.2));
        stats.spellPower = Math.floor(stats.intelligence * 1.1) + (stats.spellPower - Math.floor(this.baseStats.intelligence * 1.1));
        
        return stats;
    }

    updateAllStats() {
        const stats = this.calculateStats();
        
        // Update primary attributes
        this.updateStat('strength', stats.strength);
        this.updateStat('dexterity', stats.dexterity);
        this.updateStat('intelligence', stats.intelligence);
        this.updateStat('vitality', stats.vitality);
        
        // Update combat stats
        this.updateStat('attack', stats.attackPower);
        this.updateStat('spell-power', stats.spellPower);
        this.updateStat('crit-chance', `${stats.critChance || 5}%`);
        this.updateStat('crit-damage', `${stats.critDamage || 150}%`);
        this.updateStat('attack-speed', (stats.attackSpeed || 1.0).toFixed(1));
        
        // Update defense stats
        this.updateStat('health', stats.health);
        this.updateStat('mana', stats.mana);
        this.updateStat('armor', stats.armor);
        this.updateStat('block-chance', `${stats.blockChance || 0}%`);
        
        // Update resistances
        this.updateStat('fire-res', `${stats.fireRes || 0}%`);
        this.updateStat('cold-res', `${stats.coldRes || 0}%`);
        this.updateStat('lightning-res', `${stats.lightningRes || 0}%`);
        this.updateStat('poison-res', `${stats.poisonRes || 0}%`);
        
        // Update movement stats
        this.updateStat('move-speed', `${stats.moveSpeed || 100}%`);
        this.updateStat('dodge', `${stats.dodge || 0}%`);
        
        // Update regeneration stats
        this.updateStat('health-regen', `${Math.floor(stats.vitality / 5) + 2}/sec`);
        this.updateStat('mana-regen', `${Math.floor(stats.intelligence / 3) + 5}/sec`);
    }

    updateStat(statId, value) {
        const element = document.getElementById(`stat-${statId}`);
        if (element) {
            const oldValue = element.textContent;
            element.textContent = value;
            
            if (oldValue !== value.toString()) {
                element.classList.add('changed');
                setTimeout(() => element.classList.remove('changed'), 1600);
            }
        }
    }

    loadSampleItems() {
        // Sample weapons
        this.addItemToSlot('inventory-0', {
            name: 'Iron Sword',
            rarity: 'common',
            slot: 'weapon',
            icon: 'assets/weapons/longsword.png',
            emoji: '⚔️',
            stats: { attackPower: 15, strength: 2 },
            strengthRequired: 25,
            description: 'A sturdy iron blade. Requires 25 strength to wield.'
        });
        this.addItemToSlot('inventory-1', {
            name: 'Starter Bow',
            rarity: 'common',
            slot: 'weapon',
            icon: 'assets/weapons/arc.png',
           
            stats: { attackPower: 10, dexterity: 3 },
            description: 'A basic bow for new adventurers.'
        });
        this.addItemToSlot('inventory-2', {
            name: 'Silver Ring of Dexterity',
            rarity: 'magic',
            slot: 'ring',
            icon: 'assets/jewelry.png',
            emoji: '💍',
            stats: { dexterity: 4, critChance: 3 },
            affixes: [ { text: '+5% Attack Speed', rarity: 'magic' } ],
            enduranceRequired: 13,
            description: 'A finely crafted ring that enhances agility. Requires 13 endurance to wear.'
        });
    }
    // Ensure King's Long Sword exists for previously saved inventories where slot collision overwrote it
    ensureKingsLongSword(){
        const exists = this.inventory.some(it=> it && it.name === "King's Long Sword");
        if(exists) return;
        let slot = this.findFirstEmptyInventorySlot();
        if(!slot) slot = 'inventory-19';
        this.addItemToSlot(slot, {
            name: "King's Long Sword",
            rarity: 'rare',
            slot: 'weapon',
            icon: 'assets/weapons/kings_long_sword.png',
            emoji: '⚔️',
            stats: { attackPower: 28, strength: 4, critChance: 3 },
            affixes: [ { text: '+8% Critical Damage', rarity: 'rare' }, { text: '+2 Strength', rarity: 'magic' } ],
            description: 'A regal blade said to have belonged to an ancient monarch.'
        });
    }

    // Ensure baseline Leather Bracers exist for legacy inventories (non-destructive)
    ensureLeatherBracers(){
        const hasBracers = this.inventory.some(it=> it && it.slot==='bracers');
        if(hasBracers) return;
        let slot = this.findFirstEmptyInventorySlot();
        if(!slot) slot = 'inventory-19';
        this.addItemToSlot(slot, {
            name: 'Leather Bracers',
            rarity: 'common',
            slot: 'bracers',
            icon: 'assets/armors/bracers.png',
            emoji: '🛡️',
            stats: { armor: 3 },
            description: 'Simple forearm protection.'
        });
    }
    // Ensure Lance (weapon) and Horse Shield (shield) exist in inventory for showcase
    ensureShieldAndLance(){
        const hasLance = this.inventory.some(it=> it && (it.id==='lance' || /(^|\b)Lance(\b|$)/i.test(it.name||'')));
        const hasHorseShield = this.inventory.some(it=> it && (it.id==='horse_shield' || /horse\s*shield/i.test(it.name||'')));
        if(!hasLance){
            let slot = this.findFirstEmptyInventorySlot(); if(!slot) slot = 'inventory-19';
            this.addItemToSlot(slot, {
                id: 'lance',
                name: 'Lance',
                rarity: 'uncommon',
                slot: 'weapon',
                icon: 'assets/weapons/lance.png',
                emoji: '🗡️',
                stats: { attackPower: 18, strength: 2 },
                description: 'A long-reaching piercing weapon favored by cavalry.'
            });
        }
        if(!hasHorseShield){
            let slot = this.findFirstEmptyInventorySlot(); if(!slot) slot = 'inventory-19';
            this.addItemToSlot(slot, {
                id: 'horse_shield',
                name: 'Horse Shield',
                rarity: 'uncommon',
                slot: 'shield',
                icon: 'assets/armors/horse_shield.png',
                emoji: '🛡️',
                stats: { armor: 12, blockChance: 12 },
                description: 'A sturdy shield emblazoned with a rearing stallion.'
            });
        }
    }
    // Also re-adds guaranteed material stacks and normalizes ring icons.
    restoreBaseline(){
        const proceed = typeof confirm === 'function' ? confirm('Restore inventory to default layout? This will remove all current items, equipment, and bags. Continue?') : true;
        if(!proceed) return;
        try {
            // Clear internal state
            this.inventory = new Array(20).fill(null);
            this.equipment = {};
            this.activeBagIndex = null;
            // Remove persisted state / bag queues / dock position so we start fresh
            try{ localStorage.removeItem('inventory.state'); }catch(_){ }
            try{ localStorage.removeItem('inventory.pendingBags'); }catch(_){ }
            // Do not remove revision intentionally; bump instead so other tabs know it's a big change
            this.revision++;
            // Repopulate baseline sample items
            this.loadSampleItems();
            // Ensure baseline materials are present (and utility stacks) and ring visuals normalized
            this.ensureMaterialStacks();
            this.normalizeRingIcons();
            // Final render & stat update (loadSampleItems already rendered, but do again to ensure placeholders clean)
            this.renderAll();
            this.updateAllStats();
            this.saveState();
            if(this._bc){ try{ this._bc.postMessage('update'); }catch(_){ } }
            try{ localStorage.setItem('inventory.sync.bump', Date.now().toString()); }catch(_){ }
            this.showToast('Inventory restored to default');
        } catch(err){ console.error('Restore baseline failed', err); this.showToast('Restore failed'); }
    }
}

// Initialize the inventory system when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.inventorySystem = new InventorySystem();
    // Provide a helper to trigger a cross-page full reload (writes a timestamp so storage listeners fire)
    if(!window.forceGlobalReload){
        window.forceGlobalReload = function(){
            try { localStorage.setItem('global.reload', Date.now().toString()); }catch(_){ }
            // Immediate reload for this page; others will reload via storage event
            try { location.reload(); } catch(_){ }
        };
    }
});

// Utility functions for testing/debugging
window.addTestItem = function(slotId) {
    const testItem = {
        name: 'Test Item',
        rarity: 'epic',
        slot: 'weapon',
        icon: 'https://via.placeholder.com/48/800080/fff?text=🗡️',
        emoji: '🗡️',
        stats: {
            attackPower: 25,
            critChance: 10,
            strength: 5
        },
        affixes: [
            { text: '+15% Critical Damage', rarity: 'epic' }
        ],
        description: 'A powerful test weapon.'
    };
    
    window.inventorySystem.addItemToSlot(slotId, testItem);
};

window.clearSlot = function(slotId) {
    window.inventorySystem.removeItemFromSlot(slotId);
};