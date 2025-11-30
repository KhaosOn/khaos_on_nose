// localstorage-shared.js
// Centralized localStorage access for player stats

const PLAYER_STATS_KEY = 'worldmap.playerStats';
const PLAYER_INVENTORY_KEY = 'inventory.state';

function loadPlayerStats() {
    try {
        const raw = localStorage.getItem(PLAYER_STATS_KEY);
        if (raw && raw !== 'null' && raw !== '') {
            const stats = JSON.parse(raw);
            if (typeof stats.endurance === 'number' && stats.endurance >= 0) {
                return stats;
            }
        }
    } catch (e) { console.log('[localstorage-shared.js] Error loading playerStats:', e); }
    // Return default if missing or corrupted
    return {
        hp: 120,
        maxHp: 120,
        mana: 60,
        maxMana: 60,
        endurance: 100,
        maxEndurance: 100
    };
}

// Loads inventory from localStorage (shared)
function loadInventory() {
    try {
        const raw = localStorage.getItem(PLAYER_INVENTORY_KEY);
        if (raw && raw !== 'null' && raw !== '') {
            const data = JSON.parse(raw);
            if (data && Array.isArray(data.inventory)) {
                return data.inventory;
            }
        }
    } catch (e) { console.log('[localstorage-shared.js] Error loading inventory:', e); }
    // Return empty inventory if missing or corrupted
    return Array(30).fill(null);
}

function savePlayerStats(stats) {
    try {
        localStorage.setItem(PLAYER_STATS_KEY, JSON.stringify(stats));
        console.log('[localstorage-shared.js] Saved playerStats:', stats);
    } catch (e) { console.log('[localstorage-shared.js] Error saving playerStats:', e); }
}

window.LocalStorageShared = {
    loadPlayerStats,
    savePlayerStats,
    loadInventory,
    PLAYER_STATS_KEY,
    PLAYER_INVENTORY_KEY
};
