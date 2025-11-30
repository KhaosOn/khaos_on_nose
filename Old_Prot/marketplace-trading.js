// Add CSS for sell modal (inject early for reliability)
if (!document.getElementById('sell-modal-style')) {
    const sellModalStyle = document.createElement('style');
    sellModalStyle.id = 'sell-modal-style';
    sellModalStyle.innerHTML = `
        .sell-inv-row { display:flex;align-items:center;gap:10px;margin-bottom:8px; }
        .sell-inv-label { display:flex;align-items:center;gap:8px;cursor:pointer;font-size:1.08em;padding:6px 0; }
        .sell-inv-emoji { font-size:1.5em; }
        .sell-inv-name { font-weight:700;color:#fbbf24;margin-right:8px; }
        .sell-inv-meta { color:#94a3b8;font-size:0.98em;margin-right:8px; }
        .sell-inv-qty { color:#38a169;font-weight:600; }
        #sell-modal input[type='number'], #sell-modal select { padding:8px 14px;border-radius:6px;border:1.5px solid #fbbf24;font-size:1.1em;width:120px;margin-right:8px; }
        #sell-modal button.buy-btn { background:linear-gradient(145deg,#10b981,#059669);color:white;border:none;border-radius:8px;padding:12px 20px;font-family:'Cinzel',serif;font-weight:700;font-size:14px;cursor:pointer;transition:all 0.3s;box-shadow:0 4px 12px rgba(16,185,129,0.3); }
        #sell-modal button.sell-btn { background:linear-gradient(145deg,#b91c1c,#991b1b);color:white;border:none;border-radius:8px;padding:12px 20px;font-family:'Cinzel',serif;font-weight:700;font-size:14px;cursor:pointer;transition:all 0.3s;box-shadow:0 4px 12px rgba(220,38,38,0.3); }
        #sell-modal button.buy-btn:hover { background:linear-gradient(145deg,#059669,#047857); }
        #sell-modal button.sell-btn:hover { background:linear-gradient(145deg,#991b1b,#7f1d1d); }
    `;
    document.head.appendChild(sellModalStyle);
}
// Helper to get shared inventory
function getSharedInventory() {
    console.log('[Marketplace] getSharedInventory called');
    if (window.LocalStorageShared && typeof window.LocalStorageShared.loadInventory === 'function') {
        const inv = window.LocalStorageShared.loadInventory();
        console.log('[Marketplace] LocalStorageShared.loadInventory result:', inv);
        if (inv && Array.isArray(inv) && inv.some(itm => itm)) return inv;
    }
    // Fallback to inventorySystem
    if (window.inventorySystem && Array.isArray(window.inventorySystem.inventory)) {
        console.log('[Marketplace] Using window.inventorySystem.inventory:', window.inventorySystem.inventory);
        if (window.inventorySystem.inventory.some(itm => itm)) return window.inventorySystem.inventory;
    }
    // Fallback to localStorage
    try {
        const raw = localStorage.getItem('inventory.state');
        if (raw) {
            const data = JSON.parse(raw);
            if (data && Array.isArray(data.inventory) && data.inventory.some(itm => itm)) {
                console.log('[Marketplace] Loaded inventory from localStorage:', data.inventory);
                return data.inventory;
            }
        }
    } catch (e) { console.log('[Marketplace] Error loading inventory from localStorage:', e); }

    // If no inventory found, create and save a sample inventory
    console.log('[Marketplace] No inventory found, creating sample inventory');
    const sampleInventory = [
        {
            name: 'Starter Bow',
            rarity: 'common',
            slot: 'weapon',
            icon: 'assets/weapons/arc.png',
            emoji: '🏹',
            quantity: 1
        },
        {
            name: 'Iron Sword', rarity: 'common', slot: 'weapon', icon: 'assets/weapons/longsword.png', emoji: '⚔️', quantity: 1
        },
        {
            name: "King's Long Sword", rarity: 'rare', slot: 'weapon', icon: 'assets/weapons/kings_long_sword.png', emoji: '⚔️', quantity: 1
        },
        {
            name: 'Leather Helm', rarity: 'common', slot: 'helmet', icon: 'assets/armors/helmet.png', emoji: '🪖', quantity: 1
        },
        {
            name: 'Chainmail Vest', rarity: 'magic', slot: 'torso', icon: 'assets/armors/torso.png', emoji: '👕', quantity: 1
        },
        {
            name: 'Dragon Scale Armor', rarity: 'legend', slot: 'torso', icon: 'assets/armors/dragon_scale_armor.png', emoji: '🛡️', quantity: 1
        },
        {
            name: 'Leather Bracers', rarity: 'common', slot: 'bracers', icon: 'assets/armors/bracers.png', emoji: '🛡️', quantity: 1
        },
        {
            name: 'Horse Shield', rarity: 'uncommon', slot: 'shield', icon: 'assets/armors/horse_shield.png', emoji: '🛡️', quantity: 1
        },
        {
            name: 'Boots of Speed', rarity: 'magic', slot: 'boots', icon: 'assets/armors/boots.png', emoji: '🥾', quantity: 1
        },
        {
            name: 'Health Potion', rarity: 'common', slot: 'consumable', icon: '🧪', emoji: '🧪', quantity: 5
        }
    ];
    try {
        localStorage.setItem('inventory.state', JSON.stringify({ inventory: sampleInventory }));
        console.log('[Marketplace] Sample inventory saved to localStorage:', sampleInventory);
    } catch (e) { console.log('[Marketplace] Error saving sample inventory:', e); }
    return sampleInventory;
}
// Marketplace Trading System
// Inspired by Albion Online marketplace design with Age of Empires styling

let currentTab = 'buy';
let marketplaceItems = [];

// Sample marketplace items
const sampleMarketItems = [
    {
        id: 100,
        name: 'Wood',
        type: 'resource',
        tier: 'common',
        icon: '🌳',
        price: 0.000875,
        currency: 'Tokens',
        seller: 'Marketplace',
        timeRemaining: '24h',
        quantity: 1
    },
    {
        id: 1,
        name: 'Enchanted Longsword',
        type: 'weapon',
        tier: 'epic',
        icon: '⚔️',
        price: 0.00124,
        currency: 'Tokens',
        seller: 'DragonSlayer42',
        timeRemaining: '2h 15m',
        quantity: 1
    },
    {
        id: 2,
        name: 'Dragon Scale Armor',
        type: 'armor',
        tier: 'legend',
        icon: '🛡️',
        price: 0.00317,
        currency: 'Tokens',
        seller: 'ForgeKing',
        timeRemaining: '5h 32m',
        quantity: 1
    },
    {
        id: 3,
        name: 'Health Elixir',
        type: 'consumable',
        tier: 'magic',
        icon: '🧪',
        price: 0.000219,
        currency: 'Tokens',
        seller: 'AlchemyMaster',
        timeRemaining: '1h 45m',
        quantity: 25
    },
    {
        id: 4,
        name: 'Mystic Crystal',
        type: 'misc',
        tier: 'rare',
        icon: '💎',
        price: 0.000653,
        currency: 'Tokens',
        seller: 'CrystalHunter',
        timeRemaining: '3h 20m',
        quantity: 5
    },
    {
        id: 5,
        name: 'Shadow Cloak',
        type: 'armor',
        tier: 'epic',
        icon: '🥷',
        price: 0.00278,
        currency: 'Tokens',
        seller: 'NightAssasin',
        timeRemaining: '4h 10m',
        quantity: 1
    },
    {
        id: 6,
        name: 'Ancient Tome',
        type: 'misc',
        tier: 'legend',
        icon: '📜',
        price: 0.00642,
        currency: 'Tokens',
        seller: 'WiseSage',
        timeRemaining: '6h 05m',
        quantity: 1
    },
    {
        id: 7,
        name: 'Steel Ingots',
        type: 'misc',
        tier: 'common',
        icon: '🔩',
        price: 0.0015,
        currency: 'Tokens',
        seller: 'Blacksmith99',
        timeRemaining: '30m',
        quantity: 100
    },
    {
        id: 8,
        name: 'Fire Ruby Ring',
        type: 'accessory',
        tier: 'epic',
        icon: '💍',
        price: 0.00356,
        currency: 'Tokens',
        seller: 'JewelCrafter',
        timeRemaining: '2h 50m',
        quantity: 1
    },
    {
        id: 9,
        name: 'Mana Crystals',
        type: 'currency',
        tier: 'rare',
        icon: '💠',
        price: 0.000412,
        currency: 'Tokens',
        seller: 'ManaTrader',
        timeRemaining: '1h 15m',
        quantity: 50
    },
    {
        id: 10,
        name: 'Legendary Bow',
        type: 'weapon',
        tier: 'legend',
        icon: '🏹',
        price: 0.00781,
        currency: 'Tokens',
        seller: 'ElfArcher',
        timeRemaining: '7h 40m',
        quantity: 1
    },
    {
        id: 11,
        name: 'Iron Helmet',
        type: 'armor',
        tier: 'common',
        icon: '⛑️',
        price: 0.00168,
        currency: 'Tokens',
        seller: 'ArmorSmith',
        timeRemaining: '45m',
        quantity: 3
    },
    {
        id: 12,
        name: 'Poison Daggers',
        type: 'weapon',
        tier: 'rare',
        icon: '🗡️',
        price: 0.00147,
        currency: 'Tokens',
        seller: 'RogueDealer',
        timeRemaining: '3h 30m',
        quantity: 2
    }
];

// Initialize the marketplace
function initMarketplace() {
    marketplaceItems = [...sampleMarketItems];
    renderItems();
    updateListingsHeader();
}

// Switch between Buy and Sell tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update tab buttons
    document.getElementById('buyTab').classList.toggle('active', tab === 'buy');
    document.getElementById('sellTab').classList.toggle('active', tab === 'sell');
    
    // Update listings header
    updateListingsHeader();
    
    // Re-render items
    renderItems();
    if(tab === 'sell') {
        showSellItemButton();
    } else {
        hideSellItemButton();
    }
}

// Update the listings header based on current tab
function updateListingsHeader() {
    const header = document.getElementById('listingsHeader');
    if (currentTab === 'buy') {
        header.innerHTML = '<i class="bx bx-shopping-bag"></i> Available Items';
    } else {
        header.innerHTML = '<i class="bx bx-money"></i> Your Listings';
    }
}

// Filter items based on search and filters
function filterItems() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const itemType = document.getElementById('itemTypeFilter').value;
    const tier = document.getElementById('tierFilter').value;
    
    let filteredItems = marketplaceItems;
    
    // Apply search filter
    if (searchTerm) {
        filteredItems = filteredItems.filter(item => 
            item.name.toLowerCase().includes(searchTerm) ||
            item.type.toLowerCase().includes(searchTerm) ||
            item.seller.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply item type filter
    if (itemType) {
        filteredItems = filteredItems.filter(item => item.type === itemType);
    }
    
    // Apply tier filter
    if (tier) {
        filteredItems = filteredItems.filter(item => item.tier === tier);
    }
    
    renderItems(filteredItems);
}

// Render items in the listings panel
function renderItems(items = marketplaceItems) {
    const container = document.getElementById('itemListings');
    
    if (items.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class='bx bx-search'></i>
                <div>No items found matching your criteria</div>
            </div>
        `;
        return;
    }
    
    // Sort items by price (ascending)
    const sortedItems = [...items].sort((a, b) => a.price - b.price);
    
    container.innerHTML = sortedItems.map(item => createItemCard(item)).join('');
    if(currentTab === 'sell') {
        showSellItemButton();
    } else {
        hideSellItemButton();
    }
// Show Sell Item button in Sell tab
function showSellItemButton() {
    let btn = document.getElementById('sellItemBtn');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'sellItemBtn';
        btn.textContent = 'Sell Item from Inventory';
        btn.className = 'buy-btn';
        btn.style.margin = '18px 0 0 0';
        btn.onclick = openSellItemModal;
        const container = document.getElementById('itemListings');
        if (container) container.parentElement.insertBefore(btn, container);
    }
    btn.style.display = 'block';
}

function hideSellItemButton() {
    const btn = document.getElementById('sellItemBtn');
    if (btn) btn.style.display = 'none';
}

// Modal to select inventory item and list for sale
function openSellItemModal() {
    const sharedInv = getSharedInventory();
    console.log('[Marketplace] openSellItemModal sharedInv:', sharedInv);
    if (!sharedInv || !Array.isArray(sharedInv) || sharedInv.length === 0 || sharedInv.every(itm => !itm)) {
        showMarketplaceNotification('Inventory not loaded!', 'error');
        return;
    }
    // Build modal HTML
    let modal = document.getElementById('sell-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'sell-modal';
    modal.innerHTML = `
        <div style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(20,20,30,0.85);z-index:2100;display:flex;align-items:center;justify-content:center;">
            <div style="background:#181820;border:2px solid #fbbf24;border-radius:14px;box-shadow:0 0 18px #000b;padding:32px 36px;min-width:320px;max-width:90vw;text-align:center;position:relative;">
                <h2 style="font-family:'Cinzel',serif;font-size:1.3rem;color:#fbbf24;margin-bottom:18px;">Sell Item from Inventory</h2>
                <div id="inventory-items-list" style="margin-bottom:18px;text-align:left;max-height:220px;overflow-y:auto;"></div>
                <div style="margin-bottom:12px;">
                    <input id="sellPriceInput" type="number" min="1" placeholder="Set price..." style="padding:8px 14px;border-radius:6px;border:1.5px solid #fbbf24;font-size:1.1em;width:120px;">
                    <select id="sellCurrencyInput" style="padding:8px 14px;border-radius:6px;border:1.5px solid #fbbf24;font-size:1.1em;width:120px;">
                        <option value="Gold">Gold</option>
                        <option value="Gems">Gems</option>
                        <option value="BTC">BTC</option>
                    </select>
                </div>
                <button id="confirmSellBtn" class="buy-btn" style="margin-right:12px;">List for Sale</button>
                <button id="cancelSellBtn" class="sell-btn">Cancel</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    // Populate inventory items
    const list = modal.querySelector('#inventory-items-list');
    list.innerHTML = sharedInv.map((itm, idx) => {
        if (!itm) return '';
        // If icon is a path, show image, else fallback to emoji
        let iconHtml = '';
        if (itm.icon && typeof itm.icon === 'string' && itm.icon.startsWith('assets/')) {
            iconHtml = `<img src="${itm.icon}" alt="${itm.name}" style="width:32px;height:32px;object-fit:contain;vertical-align:middle;">`;
        } else {
            iconHtml = `<span class="sell-inv-emoji">${itm.emoji || ''}</span>`;
        }
        return `<div class="sell-inv-row">
            <input type="radio" name="sellItemSelect" value="${idx}" id="sellItem${idx}">
            <label for="sellItem${idx}" class="sell-inv-label">
                ${iconHtml}
                <span class="sell-inv-name">${itm.name}</span>
                <span class="sell-inv-meta">${itm.rarity || itm.slot || ''}</span>
                ${itm.quantity ? `<span class='sell-inv-qty'>x${itm.quantity}</span>` : ''}
            </label>
        </div>`;
    }).join('');
    // Button handlers
    modal.querySelector('#cancelSellBtn').onclick = () => modal.remove();
    modal.querySelector('#confirmSellBtn').onclick = () => {
        const selected = modal.querySelector('input[name="sellItemSelect"]:checked');
        if (!selected) {
            showMarketplaceNotification('Select an item to sell!', 'error');
            return;
        }
        const idx = parseInt(selected.value);
        const item = sharedInv[idx];
        if (!item) {
            showMarketplaceNotification('Item not found!', 'error');
            return;
        }
        const price = parseInt(modal.querySelector('#sellPriceInput').value);
        const currency = modal.querySelector('#sellCurrencyInput').value;
        if (!price || price < 1) {
            showMarketplaceNotification('Enter a valid price!', 'error');
            return;
        }
        // List item for sale (do NOT remove from inventory)
        const newItem = {
            ...item,
            id: Date.now() + Math.floor(Math.random()*10000),
            seller: 'You',
            price,
            currency,
            quantity: item.quantity || 1,
            timeRemaining: '24h',
            tier: item.rarity || 'common',
            type: item.slot || 'misc',
        };
        marketplaceItems.push(newItem);
        showMarketplaceNotification(`${item.name} listed for sale!`, 'success');
        filterItems();
        modal.remove();
    };
}
}

// Create an item card HTML
function createItemCard(item) {
    const rarityClass = `rarity-${item.tier}`;
    const buttonClass = currentTab === 'buy' ? 'buy-btn' : 'sell-btn';
    const buttonText = currentTab === 'buy' ? 'Buy Now' : 'Remove';
    const buttonIcon = currentTab === 'buy' ? 'bx-shopping-bag' : 'bx-trash';
    
    // Show 4 decimals for all token prices below 1
    const priceDisplay = (item.price < 1) ? item.price.toFixed(4) : item.price.toLocaleString();
    return `
        <div class="item-card ${rarityClass}">
            <div class="item-icon">
                ${item.icon}
            </div>
            <div class="item-info">
                <div class="item-name">${item.name}</div>
                <div class="item-tier">${item.tier.charAt(0).toUpperCase() + item.tier.slice(1)} • ${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</div>
                <div class="item-seller">Sold by: ${item.seller}</div>
                ${item.quantity > 1 ? `<div class="item-seller">Quantity: ${item.quantity.toLocaleString()}</div>` : ''}
            </div>
            <div class="item-time">
                <i class='bx bx-time'></i>
                <div class="time-remaining">${item.timeRemaining}</div>
            </div>
            <div class="item-price">
                <div class="price-amount">${priceDisplay}</div>
                <div class="price-currency">${item.currency}</div>
            </div>
            <button class="${buttonClass}" onclick="handleItemAction(${item.id})">
                <i class='bx ${buttonIcon}'></i>
                ${buttonText}
            </button>
        </div>
    `;
}

// Handle item actions (buy/sell)
function handleItemAction(itemId) {
    const item = marketplaceItems.find(i => i.id === itemId);
    if (!item) return;
    
    if (currentTab === 'buy') {
        handleBuyItem(item);
    } else {
        handleRemoveItem(item);
    }
}

// Handle buying an item
function handleBuyItem(item) {
    // Show 4 decimals for all token prices below 1 in modal
    const priceDisplay = (item.price < 1) ? item.price.toFixed(4) : item.price.toLocaleString();
    showGameModal({
        title: `Purchase ${item.name}?`,
        message: `Price: <span style='color:#fbbf24'>${priceDisplay} ${item.currency}</span><br>Seller: <span style='color:#fbbf24'>${item.seller}</span><br>Quantity: <span style='color:#fbbf24'>${item.quantity}</span><br><br>This will add the item to your inventory.`,
        confirmText: 'Buy',
        cancelText: 'Cancel',
        onConfirm: () => {
            marketplaceItems = marketplaceItems.filter(i => i.id !== item.id);
            showMarketplaceNotification(`Successfully purchased ${item.name}!`, 'success');
            filterItems();
        }
    });
}

// Handle removing an item from sell listings
function handleRemoveItem(item) {
    showGameModal({
        title: `Remove Item?`,
        message: `Remove <span style='color:#fbbf24'>${item.name}</span> from marketplace?`,
        confirmText: 'Remove',
        cancelText: 'Cancel',
        onConfirm: () => {
            marketplaceItems = marketplaceItems.filter(i => i.id !== item.id);
            showMarketplaceNotification(`${item.name} removed from marketplace.`, 'info');
            filterItems();
        }
    });
}

// Game-style modal pop-up (shared with worldmap.js)
function showGameModal({ title, message, confirmText = 'OK', cancelText = 'Cancel', onConfirm, onCancel, hideCancel = false }) {
    const oldModal = document.getElementById('game-modal');
    if (oldModal) oldModal.remove();
    const modal = document.createElement('div');
    modal.id = 'game-modal';
    // Use a normal solid gameplay background for all purchase modals
    modal.innerHTML = `
        <div style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(20,20,30,0.85);z-index:2000;display:flex;align-items:center;justify-content:center;">
            <div style="background:#222;border:4px solid #fbbf24;border-radius:18px;box-shadow:0 0 32px #000b;padding:32px 40px;min-width:320px;max-width:90vw;text-align:center;position:relative;">
                <h2 style="font-family:'Cinzel',serif;font-size:2rem;color:#fbbf24;text-shadow:0 2px 8px #000b;margin-bottom:18px;">${title}</h2>
                <div style="font-size:1.15rem;color:#fff;margin-bottom:28px;">${message}</div>
                <div style="display:flex;gap:18px;justify-content:center;">
                    <button id="game-modal-confirm" style="background:#fbbf24;color:#222;font-weight:bold;font-size:1.1rem;padding:10px 28px;border-radius:8px;border:none;box-shadow:0 2px 8px #000b;cursor:pointer;">${confirmText}</button>
                    ${hideCancel ? '' : `<button id=\"game-modal-cancel\" style=\"background:#444;color:#fff;font-weight:bold;font-size:1.1rem;padding:10px 28px;border-radius:8px;border:none;box-shadow:0 2px 8px #000b;cursor:pointer;\">${cancelText}</button>`}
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

// Game-style notification
function showMarketplaceNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 32px;
        right: 32px;
        padding: 16px 28px;
        border-radius: 12px;
        font-weight: 700;
        z-index: 2100;
        box-shadow: 0 6px 18px #000b;
        color: #fff;
        font-size: 1.15rem;
        border: 2px solid #fbbf24;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#dc2626' : '#3b82f6'};
    `;
    notification.innerHTML = message;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Simulate time countdown for listings
function updateTimeCountdowns() {
    marketplaceItems.forEach(item => {
        // Simple time simulation - in real implementation this would sync with server
        const timeElement = document.querySelector(`[onclick="handleItemAction(${item.id})"]`)?.closest('.item-card')?.querySelector('.time-remaining');
        if (timeElement) {
            // Randomly decrease time occasionally for demo purposes
            if (Math.random() < 0.1) {
                // Update time remaining logic here
                // This is simplified for demo
            }
        }
    });
}

// Initialize marketplace when page loads
document.addEventListener('DOMContentLoaded', () => {
    initMarketplace();
    
    // Update time countdowns every 30 seconds
    setInterval(updateTimeCountdowns, 30000);
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});