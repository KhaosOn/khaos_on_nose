// worldmap-ui.js
// UI and systems manager for world map overlays and player stats

// Player stats (example values)
// Listen for cross-tab endurance/HP/mana sync
window.addEventListener('storage', function(e) {
    if (e.key === 'worldmap.playerStats') {
        console.log('[worldmap-ui.js] storage event fired for worldmap.playerStats');
        if (window.LocalStorageShared) {
            const stats = window.LocalStorageShared.loadPlayerStats();
            Object.assign(playerStats, stats);
        } else {
            try {
                const raw = localStorage.getItem('worldmap.playerStats');
                if (raw && raw !== 'null' && raw !== '') {
                    const stats = JSON.parse(raw);
                    Object.assign(playerStats, stats);
                }
            } catch {}
        }
        renderStatsBar();
    }
    if (e.key === 'endurancePoints') {
        // Update endurance and re-render stats bar if points change in sessionStorage
        const endurancePoints = parseInt(sessionStorage.getItem('endurancePoints'), 10) || 0;
        if (typeof playerStats !== 'undefined') {
            playerStats.maxEndurance = 100 + endurancePoints;
            playerStats.endurance = 100 + endurancePoints;
        }
        renderStatsBar();
    }
});
// Load playerStats from localStorage if available, else use defaults
let playerStats;
let selectedCharacterType = localStorage.getItem('selectedCharacterType') || 'Warrior';
if (window.LocalStorageShared) {
    playerStats = window.LocalStorageShared.loadPlayerStats();
    playerStats.characterType = selectedCharacterType;
    console.log('[worldmap-ui.js] Loaded playerStats from LocalStorageShared:', playerStats);
} else {
    // Fallback to legacy logic if shared module not loaded
    function getDefaultStats() {
        return {
            hp: 120,
            maxHp: 120,
            mana: 60,
            maxMana: 60,
            endurance: 100,
            maxEndurance: 100,
            characterType: selectedCharacterType
        };
    }
    playerStats = getDefaultStats();
    try {
        const raw = localStorage.getItem('worldmap.playerStats');
        console.log('[worldmap-ui.js] INIT: raw localStorage value:', raw);
        if (raw && raw !== 'null' && raw !== '') {
            try {
                const stats = JSON.parse(raw);
                if (typeof stats.endurance === 'number' && stats.endurance >= 0) {
                    Object.assign(playerStats, stats);
                    playerStats.characterType = selectedCharacterType;
                    console.log('[worldmap-ui.js] Loaded endurance from localStorage:', playerStats.endurance);
                } else {
                    console.log('[worldmap-ui.js] INIT: Corrupted stats object, attempting recovery.');
                    localStorage.setItem('worldmap.playerStats', JSON.stringify(playerStats));
                    console.log('[worldmap-ui.js] INIT: Recovery - localStorage set to default endurance:', playerStats.endurance);
                }
            } catch (e) {
                console.log('[worldmap-ui.js] INIT: Error parsing localStorage, attempting recovery:', e);
                localStorage.setItem('worldmap.playerStats', JSON.stringify(playerStats));
                console.log('[worldmap-ui.js] INIT: Recovery - localStorage set to default endurance:', playerStats.endurance);
            }
        } else if (raw === null) {
            localStorage.setItem('worldmap.playerStats', JSON.stringify(playerStats));
            console.log('[worldmap-ui.js] INIT: localStorage set to default endurance:', playerStats.endurance, 'at', new Date().toISOString());
        } else {
            console.log('[worldmap-ui.js] INIT: Key exists but is empty or "null", not overwriting.');
        }
    } catch (e) { console.log('[worldmap-ui.js] Error loading endurance from localStorage', e); }
}
// Stub functions to prevent ReferenceError
function setTravelCircleEditMode() {
    // No-op stub
}
function addGlowingTravelCircle() {
    // No-op stub
}

// Settings for map stats and depletion
const MAP_SETTINGS = {
    endurancePerMinute: 2, // Endurance lost per minute of travel
    minEnduranceToTravel: 10, // Minimum endurance required to travel
    minHpToTravel: 10, // Minimum HP required to travel
    minManaToTravel: 0 // Minimum Mana required to travel
};

// Render the vertical stats bar on the right side
function renderStatsBar() {
    let bar = document.getElementById('worldmap-stats-bar');
    const endurancePoints = parseInt(sessionStorage.getItem('endurancePoints'), 10) || 0;
    if (typeof playerStats !== 'undefined') {
        playerStats.maxEndurance = 100 + endurancePoints;
        playerStats.endurance = parseFloat(sessionStorage.getItem('currentEndurance')) || playerStats.maxEndurance;
    }
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'worldmap-stats-bar';
        bar.style.cssText = `
            position: fixed;
            top: 50%;
            right: 0;
            transform: translateY(-50%);
            width: 38px;
            background: linear-gradient(135deg,#23234a 60%,#1a1a2e 100%);
            border-radius: 12px 0 0 12px;
            box-shadow: 0 2px 12px #000b;
            z-index: 1500;
            padding: 10px 4px 10px 4px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            border: 2px solid #3a3a7a;
        `;
        document.body.appendChild(bar);
    }
    bar.innerHTML = `
        <div style="width:32px;text-align:center;">
            <div style="height:100px;width:18px;background:#222;border-radius:8px;display:inline-block;position:relative;overflow:hidden;">
                <div style="position:absolute;bottom:0;left:0;width:100%;height:${Math.max(0, Math.round(100 * playerStats.endurance / playerStats.maxEndurance))}px;background:linear-gradient(180deg,#38a169 60%,#68d391 100%);border-radius:8px;"></div>
            </div>
            <br><span style="color:#fff;">${playerStats.maxEndurance}</span>
        </div>
        <div style="width:32px;text-align:center;margin-bottom:8px;">
            <div style="height:100px;width:18px;background:#222;border-radius:8px;display:inline-block;position:relative;overflow:hidden;margin-bottom:4px;">
                <div style="position:absolute;bottom:0;left:0;width:100%;height:${Math.max(0, Math.round(100 * playerStats.hp / playerStats.maxHp))}px;background:linear-gradient(180deg,#e53e3e 60%,#feb2b2 100%);border-radius:8px;"></div>
            </div>
            <br><span style="color:#fff;">${playerStats.maxHp}</span>
        </div>
        <div style="width:32px;text-align:center;margin-bottom:8px;">
            <div style="height:100px;width:18px;background:#222;border-radius:8px;display:inline-block;position:relative;overflow:hidden;margin-bottom:4px;">
                <div style="position:absolute;bottom:0;left:0;width:100%;height:${Math.max(0, Math.round(100 * playerStats.mana / playerStats.maxMana))}px;background:linear-gradient(180deg,#3182ce 60%,#90cdf4 100%);border-radius:8px;"></div>
            </div>
            <br><span style="color:#fff;">${playerStats.maxMana}</span>
        </div>
    `;
}

// Call this after movement to deplete endurance
function depleteEndurance(travelMinutes) {
    // Always update endurance from sessionStorage before depleting
    const endurancePoints = parseInt(sessionStorage.getItem('endurancePoints'), 10) || 0;
    if (typeof playerStats !== 'undefined') {
        playerStats.maxEndurance = 100 + endurancePoints;
        // Only deplete current endurance, not max
        playerStats.endurance = Math.max(0, playerStats.endurance - (MAP_SETTINGS.endurancePerMinute * travelMinutes));
        // Save current endurance to sessionStorage for cross-page sync
        sessionStorage.setItem('currentEndurance', playerStats.endurance);
    }
    renderStatsBar();
}

// Example: update HP and Mana (call these when needed)
function setHp(newHp) {
    playerStats.hp = Math.max(0, Math.min(playerStats.maxHp, newHp));
    try {
    localStorage.setItem('worldmap.playerStats', JSON.stringify(playerStats));
    console.log('[worldmap-ui.js] setHp: localStorage updated, hp:', playerStats.hp, 'endurance:', playerStats.endurance, 'at', new Date().toISOString());
    } catch {}
    renderStatsBar();
}
function setMana(newMana) {
    playerStats.mana = Math.max(0, Math.min(playerStats.maxMana, newMana));
    try {
    localStorage.setItem('worldmap.playerStats', JSON.stringify(playerStats));
    console.log('[worldmap-ui.js] setMana: localStorage updated, mana:', playerStats.mana, 'endurance:', playerStats.endurance, 'at', new Date().toISOString());
    } catch {}
    renderStatsBar();
}

// Check if player can travel given the distance (in minutes)
function canTravel(travelMinutes) {
    const enduranceLoss = travelMinutes * MAP_SETTINGS.endurancePerMinute;
    return (
        playerStats.endurance >= enduranceLoss &&
        playerStats.endurance >= MAP_SETTINGS.minEnduranceToTravel &&
        playerStats.hp >= MAP_SETTINGS.minHpToTravel &&
        playerStats.mana >= MAP_SETTINGS.minManaToTravel
    );
}

// Show travel confirmation pop-up
function showTravelConfirmation(travelMinutes, onConfirm, destinationName) {
    const enduranceLoss = +(travelMinutes * MAP_SETTINGS.endurancePerMinute).toFixed(1);
    let requirements = [];
    if (playerStats.endurance < enduranceLoss) requirements.push(`<span style='color:#38a169;font-family:Press Start 2P,Cinzel,serif;font-size:0.95rem;'>Endurance: ${enduranceLoss} required</span>`);
    if (playerStats.hp < MAP_SETTINGS.minHpToTravel) requirements.push(`<span style='color:#e53e3e;font-family:Press Start 2P,Cinzel,serif;font-size:0.95rem;'>HP: ${MAP_SETTINGS.minHpToTravel} required</span>`);
    if (playerStats.mana < MAP_SETTINGS.minManaToTravel) requirements.push(`<span style='color:#3182ce;font-family:Press Start 2P,Cinzel,serif;font-size:0.95rem;'>Mana: ${MAP_SETTINGS.minManaToTravel} required</span>`);
    const canTravelNow = canTravel(travelMinutes);
    window.WorldMapUIStats.renderStatsBar();
    window.showGameModal({
        title: destinationName ? `<span style=\"font-family:'Press Start 2P','Cinzel',serif;font-size:1.35rem;color:#fbbf24;letter-spacing:1px;\">Travel to ${destinationName}</span>` : `<span style=\"font-family:'Press Start 2P','Cinzel',serif;font-size:1.35rem;color:#fbbf24;letter-spacing:1px;\">Travel Confirmation</span>`,
        message: `<span style=\"font-family:'Press Start 2P','Cinzel',serif;font-size:1.25rem;color:#38a169;letter-spacing:1px;\">Endurance cost: ${enduranceLoss}</span><br><span style=\"font-family:'Press Start 2P','Cinzel',serif;font-size:1.25rem;color:#fbbf24;letter-spacing:1px;\">Travel distance: ${travelMinutes} min</span><br>` +
            (requirements.length ? `<br>Requirements:<br>${requirements.join('<br>')}` : ''),
        confirmText: canTravelNow ? '<span style="font-family:Press Start 2P,Cinzel,serif;font-size:1.15rem;">Travel</span>' : '<span style="font-family:Press Start 2P,Cinzel,serif;font-size:1.15rem;">Cannot Travel</span>',
        cancelText: '<span style="font-family:Press Start 2P,Cinzel,serif;font-size:1.15rem;">Cancel</span>',
        onConfirm: () => {
            if (canTravelNow) {
                window.WorldMapUIStats.depleteEndurance(travelMinutes);
                if (onConfirm) onConfirm();
            }
        }
    });
}

// Patch worldmap-ui.js to always use sessionStorage endurancePoints for both maxEndurance and endurance
if (typeof playerStats !== 'undefined') {
  const endurancePoints = parseInt(sessionStorage.getItem('endurancePoints'), 10) || 0;
  playerStats.maxEndurance = 100 + endurancePoints;
  playerStats.endurance = 100 + endurancePoints;
}

// Patch: update endurance and maxEndurance from sessionStorage if available
try {
  const endurancePoints = parseInt(sessionStorage.getItem('endurancePoints'), 10) || 0;
  if (playerStats) {
    playerStats.maxEndurance = 100 + endurancePoints;
    playerStats.endurance = 100 + endurancePoints;
  }
  // Always re-render stats bar after updating endurance
  if (typeof renderStatsBar === 'function') renderStatsBar();
} catch (e) {
  console.log('[worldmap-ui.js] Error updating endurance from sessionStorage', e);
}

// Initialize bar on page load
function updateStatsFromStorage() {
    try {
        const raw = localStorage.getItem('worldmap.playerStats');
        if (raw) {
            const stats = JSON.parse(raw);
            Object.assign(playerStats, stats);
            renderStatsBar();
        }
    } catch {}
}
window.addEventListener('storage', function(e) {
    if (e.key === 'worldmap.playerStats') {
        updateStatsFromStorage();
        console.log('[worldmap-ui.js] Synced endurance from localStorage:', playerStats.endurance);
    }
});
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        updateStatsFromStorage();
        renderStatsBar();
        addGlowingTravelCircle();
    });
} else {
    updateStatsFromStorage();
    renderStatsBar();
    addGlowingTravelCircle();
}

// Refresh all stats and endurance
function refreshAllStats() {
    sessionStorage.setItem('endurancePoints', 0);
    sessionStorage.setItem('strengthPoints', 0);
    sessionStorage.setItem('currentEndurance', 100);
    if (typeof playerStats !== 'undefined') {
        playerStats.endurance = 100;
        playerStats.maxEndurance = 100;
    }
    renderStatsBar();
    window.dispatchEvent(new StorageEvent('storage', { key: 'endurancePoints' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'strengthPoints' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'currentEndurance' }));
}
function attachRefreshButtonAll() {
    const btn = document.querySelector('.wow-refresh-btn');
    if (btn) {
        btn.addEventListener('click', function() {
            refreshAllStats();
        });
    }
}
document.addEventListener('DOMContentLoaded', attachRefreshButtonAll);

// Export functions for use in worldmap.js
window.WorldMapUIStats = {
    renderStatsBar,
    depleteEndurance,
    setHp,
    setMana,
    canTravel,
    playerStats
};
// Expose edit mode toggle for integration
window.setTravelCircleEditMode = setTravelCircleEditMode;
