/**
 * INVESTMENT DASHBOARD UI
/**
 * INVESTMENT DASHBOARD UI (Rebuilt)
 * Only displays owned NFTs, profit/loss, and wallet info. No business activities.
 */

class InvestmentDashboard {
    /**
     * Deposit T1 resources from playerInventory to dashboard resources
     * Enforces a maximum of 5500 T1 resources per deposit
     */
    depositT1Resources(resourceType, amount) {
        // Disable deposit for now
        alert('Depositing resources to the dashboard is only available in the Main Town City. Move to the correct location to deposit.');
        return;
    }

    /**
     * Handle resource trading at the bank
     * TODO: MAP INTEGRATION - This function will need to check if player is at bank location
     * Before allowing trades. Future implementation will include:
     * - Player position/location tracking
     * - Map travel system
     * - Bank location requirement check
     * For now, trading is available from anywhere (temporary)
     */
    handleTradeResources(resourceType, amount, tokensToAdd, modal) {
        const user = accountManager.currentUser;
        if (!user) {
            alert('You must be logged in.');
            modal.remove();
            return;
        }
        
        // TODO: Add location check when map is implemented
        // Example: if (!playerAtBankLocation()) { alert('You must travel to the bank!'); return; }
        
        // Deduct resources
        if (!user.resources) user.resources = {};
        // Only update the specific resource key, preserving all others
        user.resources[resourceType] = (user.resources[resourceType] || 0) - amount;
        if (user.resources[resourceType] < 0) user.resources[resourceType] = 0;
        // Add bank tokens
        user.bankTokens = (user.bankTokens || 0) + tokensToAdd;
        // Save and update UI
        accountManager.saveUsers();
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user });
        }
        modal.remove();
        alert(`Traded ${amount} ${resourceType} for ${tokensToAdd} Bank Token(s)!`);
    }

    showTradeResourcesModal() {
        const user = accountManager.currentUser;
        if (!user) {
            alert('You must be logged in to trade resources.');
            return;
        }
        // Remove existing modal if present
        const existing = document.getElementById('tradeResourcesModal');
        if (existing) existing.remove();

        // Get user's resource inventory (simulate as user.resources or fallback)
    const resources = user.resources || { wood: 0, stone: 0, metals: 0, cloth: 0, leather: 0, electricity: 0 };
        // Get user's bank tokens (simulate as user.bankTokens)
        const bankTokens = user.bankTokens || 0;

        // Modal HTML
        const modal = document.createElement('div');
        modal.id = 'tradeResourcesModal';
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.width = '100vw';
        modal.style.height = '100vh';
        modal.style.background = 'rgba(0,0,0,0.5)';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.zIndex = '10030';
        modal.innerHTML = `
            <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:340px;max-width:95vw;box-shadow:0 2px 16px #0002;">
                <h3>Trade Resources for Bank Tokens</h3>
                <div style="margin-bottom:12px;font-size:0.98em;color:#444;">
                    <b>Your Resources:</b><br>
                    <ul style='margin: 8px 0 12px 18px; padding: 0;'>
                        <li>Wood: <b>${resources.wood || 0}</b></li>
                        <li>Stone: <b>${resources.stone || 0}</b></li>
                        <li>Metals: <b>${resources.metals || 0}</b></li>
                        <li>Cloth: <b>${resources.cloth || 0}</b></li>
                        <li>Leather: <b>${resources.leather || 0}</b></li>
                        <li>Electricity: <b>${resources.electricity || 0}</b> ⚡</li>
                    </ul>
                    <span style='color:#8e44ad'><b>Bank Tokens:</b> ${bankTokens}</span>
                </div>
                <label for="resourceTypeSelect" style="display:block;margin-bottom:6px;font-weight:600;">Select Resource to Trade:</label>
                <select id="resourceTypeSelect" style="width:100%;padding:8px 4px;margin-bottom:12px;">
                    <option value="wood">Wood</option>
                    <option value="stone">Stone</option>
                    <option value="metals">Metals</option>
                    <option value="cloth">Cloth</option>
                    <option value="leather">Leather</option>
                    <option value="electricity">Electricity ⚡</option>
                </select>
                <label for="resourceAmountInput" style="display:block;margin-bottom:6px;font-weight:600;">Amount to Trade (100 = 1 Bank Token):</label>
                <input id="resourceAmountInput" type="number" min="100" step="100" value="100" style="width:100%;padding:8px;margin-bottom:12px;" />
                <div id="bankTokenResult" style="margin-bottom:12px;color:#444;font-size:0.97em;"></div>
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button id="tradeResourcesCancelBtn" style="padding:8px 16px;">Cancel</button>
                    <button id="tradeResourcesConfirmBtn" style="padding:8px 16px;background:#8e44ad;color:#fff;border:none;border-radius:4px;">Trade</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Live update of bank token result
        const updateResult = () => {
            const type = document.getElementById('resourceTypeSelect').value;
            const amt = parseInt(document.getElementById('resourceAmountInput').value, 10) || 0;
            const maxAmt = resources[type] || 0;
            let msg = '';
            if (amt > maxAmt) {
                msg = `<span style='color:#e74c3c'>You only have ${maxAmt} ${type}.</span>`;
            } else if (amt < 100) {
                msg = `<span style='color:#e67e22'>Minimum trade is 100.</span>`;
            } else {
                msg = `You will receive <b>${Math.floor(amt/100)}</b> Bank Token(s).`;
            }
            document.getElementById('bankTokenResult').innerHTML = msg;
        };
        document.getElementById('resourceTypeSelect').addEventListener('change', updateResult);
        document.getElementById('resourceAmountInput').addEventListener('input', updateResult);
        updateResult();

        document.getElementById('tradeResourcesCancelBtn').onclick = () => modal.remove();
        document.getElementById('tradeResourcesConfirmBtn').onclick = () => {
            const type = document.getElementById('resourceTypeSelect').value;
            const amt = parseInt(document.getElementById('resourceAmountInput').value, 10) || 0;
            if (amt < 100 || amt > (resources[type] || 0)) {
                alert('Invalid amount.');
                return;
            }
            const tokensToAdd = Math.floor(amt/100);
            if (tokensToAdd < 1) {
                alert('You must trade at least 100 resources for 1 bank token.');
                return;
            }
            this.handleTradeResources(type, amt, tokensToAdd, modal);
        };
    }
    constructor() {
        this.isVisible = false;
        this.init();
    }

    init() {
        this.createDashboardHTML();
        this.setupEventListeners();
        this.setupAccountListeners();
    }

    createDashboardHTML() {
        // Dashboard overlay with tab navigation
        const dashboardHTML = `
            <div id="investmentDashboard" class="dashboard-overlay">
                <div class="dashboard-container">
                    <div class="dashboard-header">
                        <h2><i class="fas fa-chart-line"></i> Investment Dashboard</h2>
                        <button class="dashboard-close" id="dashboardClose">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="dashboard-content">
                        <div id="notLoggedInSection" class="not-logged-in-section">
                            <div class="login-prompt">
                                <i class="fas fa-user-circle" style="font-size: 3rem; color: var(--gray-400); margin-bottom: 16px;"></i>
                                        <h3 id="userName" style="margin-bottom: 20px; font-size: 1.5rem;">Player</h3>
                                <p>Please create an account or login using the account menu in the navigation bar to access the investment dashboard.</p>
                                <button class="close-dashboard-btn" id="closeForLogin">
                                    <i class="fas fa-arrow-left"></i> Close Dashboard
                                </button>
                            </div>
                        </div>
                        <div id="dashboardMain" class="dashboard-main hidden">
                            <!-- Tab Navigation -->
                            <div style="display: flex; margin-bottom: 24px; border-bottom: 2px solid #ddd; gap: 12px;">
                                <button class="dashboard-tab active" data-tab="wallet" style="padding: 16px 36px; font-size: 1.15rem; background: #007bff; color: white; border: none; border-radius: 8px 8px 0 0; cursor: pointer; font-weight: 700; transition: all 0.3s;">
                                    <i class="fas fa-wallet" style="font-size: 1.25em; margin-right: 8px;"></i> Wallet
                                </button>
                                <button class="dashboard-tab" data-tab="nfts" style="padding: 16px 36px; font-size: 1.15rem; background: #f8f9fa; color: #333; border: none; border-radius: 8px 8px 0 0; cursor: pointer; font-weight: 700; transition: all 0.3s;">
                                    <i class="fas fa-image" style="font-size: 1.25em; margin-right: 8px;"></i> My NFTs
                                </button>
                                <button class="dashboard-tab" data-tab="resources" style="padding: 16px 36px; font-size: 1.15rem; background: #f8f9fa; color: #333; border: none; border-radius: 8px 8px 0 0; cursor: pointer; font-weight: 700; transition: all 0.3s;">
                                    <i class="fas fa-boxes" style="font-size: 1.25em; margin-right: 8px;"></i> Resources
                                </button>
                                <button class="dashboard-tab" data-tab="buildings" style="padding: 16px 36px; font-size: 1.15rem; background: #f8f9fa; color: #333; border: none; border-radius: 8px 8px 0 0; cursor: pointer; font-weight: 700; transition: all 0.3s;">
                                    <i class="fas fa-home" style="font-size: 1.25em; margin-right: 8px;"></i> Buildings
                                </button>
                                <button class="dashboard-tab" data-tab="bonuses" style="padding: 16px 36px; font-size: 1.15rem; background: #f8f9fa; color: #333; border: none; border-radius: 8px 8px 0 0; cursor: pointer; font-weight: 700; transition: all 0.3s;">
                                    <i class="fas fa-gift" style="font-size: 1.25em; margin-right: 8px;"></i> Bonuses
                                </button>
                                <button class="dashboard-tab" data-tab="generate" style="padding: 16px 36px; font-size: 1.15rem; background: #f8f9fa; color: #333; border: none; border-radius: 8px 8px 0 0; cursor: pointer; font-weight: 700; transition: all 0.3s;">
                                    <i class="fas fa-plus-circle" style="font-size: 1.25em; margin-right: 8px;"></i> Generate NFTs
                                </button>
                            </div>
                             <!-- Town Resource Dropdown UI (only in Resources tab) -->
                             <div id="townResourceSection" class="tab-extra" data-tab="resources" style="display:none; margin: 24px 0; padding: 18px; background: #f8f9fa; border-radius: 8px;">
                                 <h3 style="margin-bottom: 12px; color: #222;">Town Storage</h3>
                                 <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px;">
                                     <label for="townResourceDropdown" style="margin-right: 8px; font-weight: 600;">Select Town:</label>
                                     <select id="townResourceDropdown" style="padding: 6px 12px; border-radius: 4px; border: 1px solid #ddd;"></select>
                                     <span id="townStorageCapacity" style="margin-left: auto; color: #666; font-size: 0.95rem;"></span>
                                 </div>
                                 <div style="display: flex; gap: 12px; margin-bottom: 16px;">
                                     <button id="depositToTownBtn" style="padding: 10px 20px; background: #22c55e; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                                         <i class="fas fa-arrow-down"></i> Deposit
                                     </button>
                                     <button id="withdrawFromTownBtn" style="padding: 10px 20px; background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; display: flex; align-items: center; gap: 8px;">
                                         <i class="fas fa-arrow-up"></i> Withdraw
                                     </button>
                                 </div>
                                 <div id="townResourceList" style="margin-top: 16px;"></div>
                             </div>
                             <!-- Town Buildings Dropdown UI (only in Buildings tab) -->
                             <div id="townBuildingSection" class="tab-extra" data-tab="buildings" style="display:none; margin: 24px 0; padding: 18px; background: #f8f9fa; border-radius: 8px;">
                                 <h3 style="margin-bottom: 12px; color: #222;">Buildings by Town</h3>
                                 <label for="townBuildingDropdown" style="margin-right: 8px;">Select Town:</label>
                                 <select id="townBuildingDropdown" style="padding: 6px 12px;"></select>
                                 <div id="townBuildingList" style="margin-top: 16px;"></div>
                             </div>

                            <!-- WALLET TAB -->
                            <div id="walletTabContent" class="tab-content" style="display: block;">
                                <!-- Player Wallet Section -->
                                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 24px; border-radius: 12px; margin: 20px 0; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                                    <h4 style="color: white; margin-bottom: 16px; font-size: 1.3rem; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-wallet"></i> <span id="walletOwnerName">Player</span> Wallet
                                    </h4>
                                    <div style="display: flex; gap: 32px; flex-wrap: wrap; justify-content: flex-start;">
                                        <div style="background: #fafbfc; border-radius: 16px; box-shadow: 0 2px 8px #0001; padding: 24px 32px; min-width: 220px; display: flex; align-items: center; gap: 18px;">
                                            <span style="color: #f7931a; font-size: 2.2rem; font-weight: bold; display: flex; align-items: center; gap: 8px;"><i class="fab fa-btc"></i> <span style="font-size: 1.6rem; font-weight: 700;">BTC:</span></span>
                                            <span id="btcBalance" style="color: #222; font-size: 1.6rem; font-weight: 700; margin-left: 12px;">0.00</span>
                                        </div>
                                        <div style="background: #fafbfc; border-radius: 16px; box-shadow: 0 2px 8px #0001; padding: 24px 32px; min-width: 220px; display: flex; align-items: center; gap: 18px;">
                                            <span style="color: #297cff; font-size: 2.2rem; font-weight: bold; display: flex; align-items: center; gap: 8px;"><i class="fab fa-ethereum"></i> <span style="font-size: 1.6rem; font-weight: 700;">ETH:</span></span>
                                            <span id="ethBalance" style="color: #222; font-size: 1.6rem; font-weight: 700; margin-left: 12px;">0.00</span>
                                        </div>
                                        <div style="background: #fafbfc; border-radius: 16px; box-shadow: 0 2px 8px #0001; padding: 24px 32px; min-width: 220px; display: flex; align-items: center; gap: 18px;">
                                            <span style="color: #FFD700; font-size: 2.2rem; font-weight: bold; display: flex; align-items: center; gap: 8px;"><i class="fas fa-coins"></i> <span style="font-size: 1.6rem; font-weight: 700;">GT:</span></span>
                                            <span id="gcBalance" style="color: #222; font-size: 1.6rem; font-weight: 700; margin-left: 12px;">0</span>
                                        </div>
                                       
                                    </div>
                                </div>
                            </div>

                            <!-- MY NFTs TAB -->
                            <div id="nftsTabContent" class="tab-content" style="display: none;">
                                <div class="portfolio-section">
                                    <h4 style="margin-bottom: 16px; font-size: 1.5rem; color: #222;">
                                        <i class="fas fa-image"></i> Owned NFTs
                                    </h4>
                                    <div class="portfolio-items dashboard-nft-list" id="ownedNFTs"></div>
                                </div>
                            </div>

                            <!-- RESOURCES TAB -->
                            <div id="resourcesTabContent" class="tab-content" style="display: none;">
                                <div class="resource-inventory" id="resourceInventory" style="padding: 12px; background: #fff; border-radius: 8px;">
                                    <h2 style="margin-bottom: 24px; font-size: 2rem; color: #222; font-weight: 700;">Resource Management</h2>
                                    <div id="resourceList" style="display: flex; gap: 24px; flex-wrap: wrap; justify-content: flex-start;">
                                        <!-- Resource cards will be injected here -->
                                    </div>
                                </div>
                            </div>

                            <!-- BUILDINGS TAB -->
                            <div id="buildingsTabContent" class="tab-content" style="display: none;">
                                <div class="buildings-section" style="padding: 20px; background: #f8f9fa; border-radius: 8px;">
                                    <h4 style="margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-home"></i> Buildings Owned
                                    </h4>
                                    <div id="ownedBuildings" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;"></div>
                                </div>
                            </div>

                            <!-- BONUSES TAB -->
                            <div id="bonusesTabContent" class="tab-content" style="display: none;">
                                <div class="bonuses-section" style="padding: 20px; background: #f8f9fa; border-radius: 8px;">
                                    <h4 style="margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-gift"></i> Active Bonuses
                                    </h4>
                                    <div id="playerBonuses" style="font-size:1.1rem;"></div>
                                </div>
                            </div>

                            <!-- GENERATE NFTs TAB -->
                            <div id="generateTabContent" class="tab-content" style="display: none;">
                                <div style="padding: 20px; background: #f8f9fa; border-radius: 8px;">
                                    <h4 style="margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-plus-circle"></i> Generate Demo NFTs
                                    </h4>
                                    <p style="color: #666; margin-bottom: 20px;">Generate demo NFTs for testing purposes. These will be added to your collection.</p>
                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
                                        <button class="demo-town-btn" id="demoTownBtn" style="background: #3498db; color: #fff; border: none; border-radius: 8px; padding: 16px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.3s;">
                                            <i class="fas fa-city"></i> Generate Demo Town NFT
                                        </button>
                                        <button class="demo-country-btn" id="demoCountryBtn" style="background: #e74c3c; color: #fff; border: none; border-radius: 8px; padding: 16px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.3s;">
                                            <i class="fas fa-flag"></i> Generate Demo Country NFT
                                        </button>
                                        <button class="demo-province-btn" id="demoProvinceBtn" style="background: #f39c12; color: #fff; border: none; border-radius: 8px; padding: 16px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.3s;">
                                            <i class="fas fa-map-marked-alt"></i> Generate Demo Province NFT
                                        </button>
                                        <button class="demo-land-btn" id="demoLandBtn" style="background: #27ae60; color: #fff; border: none; border-radius: 8px; padding: 16px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.3s;">
                                            <i class="fas fa-mountain"></i> Generate Demo Land NFT
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', dashboardHTML);
    }

    setupEventListeners() {
        // ...existing code...
        document.getElementById('dashboardClose').addEventListener('click', () => {
            this.hide();
        });
        // Show/hide tab extras on tab switch
        document.querySelectorAll('.dashboard-tab').forEach(tabBtn => {
            tabBtn.addEventListener('click', function() {
                // Always get latest user object
                const user = accountManager.currentUser;
                const tab = tabBtn.getAttribute('data-tab');
                document.querySelectorAll('.tab-extra').forEach(extra => {
                    extra.style.display = extra.getAttribute('data-tab') === tab ? 'block' : 'none';
                });
                // Update dropdowns when tab is shown
                if (tab === 'resources') {
                    updateTownResourceDropdown();
                    updateTownResourceList();
                }
                if (tab === 'buildings') {
                    updateTownBuildingDropdown();
                    updateTownBuildingList();
                }
            });
        });
        // Town Resource Dropdown event
        const user = accountManager.currentUser;
        // Town data structure: user.unlockedTowns = ['central_castle', 'iron_mountains', ...]
        function updateTownResourceDropdown() {
            const dropdown = document.getElementById('townResourceDropdown');
            dropdown.innerHTML = '';
            // Always get latest user object
            const latestUser = accountManager.currentUser;
            if (latestUser && latestUser.unlockedTowns && latestUser.unlockedTowns.length > 0) {
                // Get player's current location
                const currentLocation = typeof locationManager !== 'undefined' ? locationManager.currentLocation : 'central_castle';
                
                latestUser.unlockedTowns.forEach(townId => {
                    const opt = document.createElement('option');
                    opt.value = townId;
                    // Format town name for display
                    opt.textContent = townId.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                    dropdown.appendChild(opt);
                });
                
                // Set dropdown to current location if it's in the unlocked towns
                if (latestUser.unlockedTowns.includes(currentLocation)) {
                    dropdown.value = currentLocation;
                } else if (dropdown.options.length > 0) {
                    dropdown.value = dropdown.options[0].value;
                }
            } else {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'No towns unlocked';
                dropdown.appendChild(opt);
            }
        }
        function updateTownResourceList() {
            const dropdown = document.getElementById('townResourceDropdown');
            const list = document.getElementById('townResourceList');
            const capacityDisplay = document.getElementById('townStorageCapacity');
            list.innerHTML = '';
            
            // Always get latest user object
            const latestUser = accountManager.currentUser;
            if (latestUser && dropdown.value && dropdown.value !== '') {
                // Get storage capacity for this town (includes warehouse bonuses)
                const townId = dropdown.value;
                const capacity = typeof getLocationStorageCapacity !== 'undefined' 
                    ? getLocationStorageCapacity(townId, latestUser) 
                    : 100;
                
                // Get warehouse info
                let warehouseInfo = '';
                if (typeof getWarehouseInfo !== 'undefined') {
                    const whInfo = getWarehouseInfo(townId, latestUser);
                    if (whInfo.count > 0) {
                        warehouseInfo = ` (+${whInfo.bonusCapacity} from ${whInfo.count} warehouse${whInfo.count > 1 ? 's' : ''})`;
                    }
                }
                
                // Update capacity display
                if (capacityDisplay) {
                    capacityDisplay.innerHTML = `<i class="fas fa-warehouse"></i> Storage: <strong>${capacity}</strong> per resource${warehouseInfo}`;
                }
                
                // Initialize town data structure if it doesn't exist
                if (!latestUser.townData) latestUser.townData = {};
                if (!latestUser.townData[townId]) {
                    latestUser.townData[townId] = { resources: {}, buildings: [] };
                }
                const resources = latestUser.townData[townId].resources || {};
                if (Object.keys(resources).length > 0) {
                    let html = '<div style="background: white; border-radius: 8px; padding: 16px;"><ul style="list-style: none; padding: 0; margin: 0;">';
                    Object.entries(resources).forEach(([res, amt]) => {
                        const displayName = res.replace(/_t(\d+)/, ' T$1').replace(/^\w/, c => c.toUpperCase());
                        const percentage = Math.min(100, (amt / capacity) * 100);
                        const barColor = percentage > 90 ? '#ef4444' : percentage > 70 ? '#f59e0b' : '#22c55e';
                        html += `
                            <li style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #f0f0f0;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                                    <span style="font-weight: 600; color: #333;">${displayName}</span>
                                    <span style="color: #666;"><b>${amt}</b> / ${capacity}</span>
                                </div>
                                <div style="width: 100%; height: 8px; background: #e5e7eb; border-radius: 4px; overflow: hidden;">
                                    <div style="width: ${percentage}%; height: 100%; background: ${barColor}; transition: width 0.3s;"></div>
                                </div>
                            </li>
                        `;
                    });
                    html += '</ul></div>';
                    list.innerHTML = html;
                } else {
                    list.innerHTML = '<i style="color: #999;">No resources in this town yet. Collect and deposit resources here.</i>';
                }
            } else {
                list.innerHTML = '<i style="color: #999;">No resources in this town.</i>';
                if (capacityDisplay) capacityDisplay.textContent = '';
            }
        }
        const townDropdown = document.getElementById('townResourceDropdown');
        if (townDropdown) {
            townDropdown.addEventListener('change', () => {
                updateTownResourceList();
            });
            updateTownResourceDropdown();
            updateTownResourceList();
        }
        
        // Deposit button handler
        const depositBtn = document.getElementById('depositToTownBtn');
        if (depositBtn) {
            depositBtn.addEventListener('click', () => {
                const selectedTown = document.getElementById('townResourceDropdown')?.value;
                if (!selectedTown) {
                    alert('Please select a town first.');
                    return;
                }
                showDepositModal(selectedTown);
            });
        }
        
        // Withdraw button handler
        const withdrawBtn = document.getElementById('withdrawFromTownBtn');
        if (withdrawBtn) {
            withdrawBtn.addEventListener('click', () => {
                console.log('[Dashboard] Withdraw button clicked');
                const selectedTown = document.getElementById('townResourceDropdown')?.value;
                if (!selectedTown) {
                    alert('Please select a town first.');
                    return;
                }
                console.log('[Dashboard] Opening withdraw modal for town:', selectedTown);
                showWithdrawModal(selectedTown);
            });
        } else {
            console.warn('[Dashboard] Withdraw button not found!');
        }
        
        // Town Building Dropdown event
        function updateTownBuildingDropdown() {
            const dropdown = document.getElementById('townBuildingDropdown');
            dropdown.innerHTML = '';
            // Always get latest user object
            const latestUser = accountManager.currentUser;
            if (latestUser && latestUser.unlockedTowns && latestUser.unlockedTowns.length > 0) {
                latestUser.unlockedTowns.forEach(townId => {
                    const opt = document.createElement('option');
                    opt.value = townId;
                    // Format town name for display
                    opt.textContent = townId.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                    dropdown.appendChild(opt);
                });
                if (dropdown.options.length > 0) dropdown.value = dropdown.options[0].value;
            } else {
                const opt = document.createElement('option');
                opt.value = '';
                opt.textContent = 'No towns unlocked';
                dropdown.appendChild(opt);
            }
        }
        function updateTownBuildingList() {
            const dropdown = document.getElementById('townBuildingDropdown');
            const list = document.getElementById('townBuildingList');
            list.innerHTML = '';
            // Always get latest user object
            const latestUser = accountManager.currentUser;
            if (latestUser && dropdown.value && dropdown.value !== '') {
                // Initialize town data structure if it doesn't exist
                if (!latestUser.townData) latestUser.townData = {};
                if (!latestUser.townData[dropdown.value]) {
                    latestUser.townData[dropdown.value] = { resources: {}, buildings: [] };
                }
                const buildings = latestUser.townData[dropdown.value].buildings || [];
                if (buildings.length > 0) {
                    let html = '<ul>';
                    buildings.forEach(bld => {
                        const displayName = bld.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                        html += `<li>${displayName}</li>`;
                    });
                    html += '</ul>';
                    list.innerHTML = html;
                } else {
                    list.innerHTML = '<i>No buildings in this town yet. Purchase land and build structures here.</i>';
                }
            } else {
                list.innerHTML = '<i>No buildings in this town.</i>';
            }
        }
        const buildingDropdown = document.getElementById('townBuildingDropdown');
        if (buildingDropdown) {
            buildingDropdown.addEventListener('change', updateTownBuildingList);
            updateTownBuildingDropdown();
            updateTownBuildingList();
        }
        const closeForLogin = document.getElementById('closeForLogin');
        if (closeForLogin) {
            closeForLogin.addEventListener('click', () => {
                this.hide();
            });
        }

        // Tab switching functionality
        const tabButtons = document.querySelectorAll('.dashboard-tab');
        tabButtons.forEach(tab => {
            tab.addEventListener('click', () => {
                // Update tab styles (inactive)
                tabButtons.forEach(t => {
                    t.style.background = '#f8f9fa';
                    t.style.color = '#333';
                    t.classList.remove('active');
                });
                
                // Active tab style
                tab.style.background = '#007bff';
                tab.style.color = 'white';
                tab.classList.add('active');
                
                // Hide all content
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.style.display = 'none';
                });
                
                // Show selected content
                const targetTab = tab.dataset.tab;
                const targetContent = document.getElementById(`${targetTab}TabContent`);
                if (targetContent) {
                    targetContent.style.display = 'block';
                }
                
                // Refresh buildings and bonuses when switching to those tabs
                if (targetTab === 'buildings' && accountManager.currentUser) {
                    this.renderOwnedBuildings(accountManager.currentUser);
                }
                if (targetTab === 'bonuses' && accountManager.currentUser) {
                    this.renderPlayerBonuses(accountManager.currentUser);
                }
            });
        });

        // Demo NFT buttons
        const demoTownBtn = document.getElementById('demoTownBtn');
        if (demoTownBtn) {
            demoTownBtn.addEventListener('click', () => {
                this.generateDemoTownNFT();
            });
        }

        const demoCountryBtn = document.getElementById('demoCountryBtn');
        if (demoCountryBtn) {
            demoCountryBtn.addEventListener('click', () => {
                this.generateDemoCountryNFT();
            });
        }

        const demoProvinceBtn = document.getElementById('demoProvinceBtn');
        if (demoProvinceBtn) {
            demoProvinceBtn.addEventListener('click', () => {
                this.generateDemoProvinceNFT();
            });
        }

        const demoLandBtn = document.getElementById('demoLandBtn');
        if (demoLandBtn) {
            demoLandBtn.addEventListener('click', () => {
                this.generateDemoLandNFT();
            });
        }

        window.addEventListener('userResourcesUpdated', (e) => {
            if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                investmentDashboard.updateDashboard({ user: e.detail.user });
            }
        });
    }

    generateDemoTownNFT() {
        if (!accountManager.currentUser) {
            alert('You must be logged in to generate a demo Town NFT.');
            return;
        }
        // Generate a unique townId for demo
        const demoTownId = 'demoTown_' + Math.random().toString(36).substr(2, 6) + '_' + Date.now();
        const demoTown = {
            townId: demoTownId,
            fromProvince: 'DemoProvince',
            mintedAt: new Date().toISOString(),
            purchasePrice: 0
        };
        // Add to user's portfolio
        if (!accountManager.currentUser.portfolio.townNFTs) accountManager.currentUser.portfolio.townNFTs = [];
        accountManager.currentUser.portfolio.townNFTs.push(demoTown);
        // Save and update UI
        accountManager.saveUsers();
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user: accountManager.currentUser });
        }
        alert('Demo Town NFT generated and added to your dashboard!');
    }

    generateDemoCountryNFT() {
        if (!accountManager.currentUser) {
            alert('You must be logged in to generate a demo Country NFT.');
            return;
        }
        // Generate a unique countryId for demo
        const demoCountryId = 'demoCountry_' + Math.random().toString(36).substr(2, 6) + '_' + Date.now();
        const demoCountry = {
            landId: demoCountryId,
            type: 'country',
            purchasePrice: 0,
            mintedAt: new Date().toISOString()
        };
        
        // Add entry to LAND_DATABASE so it can be rendered
        if (typeof LAND_DATABASE !== 'undefined') {
            LAND_DATABASE[demoCountryId] = {
                id: demoCountryId,
                name: `Country #${demoCountryId.slice(-8)}`,
                town: 'country',
                townName: 'Country',
                type: 'country',
                rarity: 'epic',
                price: 0,
                priceUSD: 0,
                image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
                description: `A demo Country NFT. This epic country land can be minted into Province NFTs.`,
                owner: accountManager.currentUser.username,
                forSale: false,
                auction: false,
                stats: {
                    yield: 'Country: 1000/day',
                    size: '100 acres',
                    powerRequired: 20,
                    buildable: true
                },
                resources: ['gold', 'diamond', 'stone'],
                coordinates: { x: 200, y: 350 },
                features: ['Country NFT', 'Demo', 'Can Mint Provinces', 'High Yield'],
                lastSold: null,
                views: 0,
                favorites: 0,
                dateAdded: new Date().toISOString()
            };
        }
        
        // Add to user's portfolio
        if (!accountManager.currentUser.portfolio.individualLands) accountManager.currentUser.portfolio.individualLands = [];
        accountManager.currentUser.portfolio.individualLands.push(demoCountry);
        // Save and update UI
        accountManager.saveUsers();
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user: accountManager.currentUser });
        }
        alert('Demo Country NFT generated and added to your dashboard!');
    }

    generateDemoProvinceNFT() {
        if (!accountManager.currentUser) {
            alert('You must be logged in to generate a demo Province NFT.');
            return;
        }
        // Generate a unique provinceId for demo
        const demoProvinceId = 'demoProvince_' + Math.random().toString(36).substr(2, 6) + '_' + Date.now();
        const demoProvince = {
            provinceId: demoProvinceId,
            fromLand: 'DemoCountry',
            mintedAt: new Date().toISOString(),
            purchasePrice: 0
        };
        // Add to user's portfolio
        if (!accountManager.currentUser.portfolio.provinceNFTs) accountManager.currentUser.portfolio.provinceNFTs = [];
        accountManager.currentUser.portfolio.provinceNFTs.push(demoProvince);
        // Save and update UI
        accountManager.saveUsers();
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user: accountManager.currentUser });
        }
        alert('Demo Province NFT generated and added to your dashboard!');
    }

    generateDemoLandNFT() {
        if (!accountManager.currentUser) {
            alert('You must be logged in to generate a demo Land NFT.');
            return;
        }
        // Generate a unique landId for demo
        const demoLandId = 'demoLand_' + Math.random().toString(36).substr(2, 6) + '_' + Date.now();
        const demoLand = {
            landId: demoLandId,
            fromTown: 'DemoTown',
            purchasePrice: 0,
            mintedAt: new Date().toISOString(),
            image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop'
        };
        // Add to user's portfolio
        if (!accountManager.currentUser.portfolio.individualLands) accountManager.currentUser.portfolio.individualLands = [];
        accountManager.currentUser.portfolio.individualLands.push(demoLand);
        // Save and update UI
        accountManager.saveUsers();
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user: accountManager.currentUser });
        }
        alert('Demo Land NFT generated and added to your dashboard!');
    }

    setupAccountListeners() {
        window.addEventListener('accountUpdate', (e) => {
            this.updateDashboard(e.detail);
        });
        
        // Listen to userDataUpdated events from accountManager
        window.addEventListener('userDataUpdated', (e) => {
            if (accountManager.currentUser && this.isVisible) {
                this.updateDashboard({ user: accountManager.currentUser });
            }
        });
    }

    show() {
        const dashboard = document.getElementById('investmentDashboard');
        dashboard.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.isVisible = true;
        
        // Update dashboard with current user data
        if (accountManager.currentUser) {
            this.updateDashboard({ user: accountManager.currentUser });
        }
    }

    hide() {
        const dashboard = document.getElementById('investmentDashboard');
        dashboard.classList.remove('active');
        document.body.style.overflow = '';
        document.body.style.removeProperty('overflow');
        this.isVisible = false;
        
        // Clean up any leftover modals
        const modals = ['mintModal', 'mintLandsModal', 'mintTownsModal', 'sellTownModal', 'sellLandModal', 'sellProvinceModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal) modal.remove();
        });
    }

    handleLogout() {
        accountManager.switchPlayer(null);
        this.hide();
        if (window.landSeaApp && window.landSeaApp.updateUserDisplay) {
            window.landSeaApp.updateUserDisplay();
        }
    }

    updateDashboard(data) {
        // Debounce to prevent multiple rapid updates
        if (this._updateTimeout) {
            console.log('⏱️ Debouncing - canceling previous updateDashboard');
            clearTimeout(this._updateTimeout);
        }
        
        console.log('📊 updateDashboard called, will execute in 100ms');
        this._updateTimeout = setTimeout(() => {
            console.log('🎬 Executing _performDashboardUpdate');
            this._performDashboardUpdate(data);
        }, 100);
    }
    
    _performDashboardUpdate(data) {
        if (data.user) {
            // Update player name in header and wallet
            document.getElementById('userName').textContent = data.user.username;
            const walletOwnerName = document.getElementById('walletOwnerName');
            if (walletOwnerName) {
                walletOwnerName.textContent = data.user.username + "'s";
            }
            
            // Update wallet balances
            let ethBalance = (typeof data.user.balance === 'object' && typeof data.user.balance.eth === 'number') ? data.user.balance.eth : 250;
            const ethElement = document.getElementById('ethBalance');
            if (ethElement) ethElement.textContent = ethBalance.toFixed(0);
            
            // BTC Balance (default to 5 if not set)
            let btcBalance = (typeof data.user.balance === 'object' && typeof data.user.balance.btc === 'number') ? data.user.balance.btc : 5;
            const btcElement = document.getElementById('btcBalance');
            if (btcElement) btcElement.textContent = btcBalance;
            
            // GT Balance (game_tokens from resources)
            let gcBalance = (data.user.resources && typeof data.user.resources.game_tokens === 'number') ? data.user.resources.game_tokens : 100000;
            const gcElement = document.getElementById('gcBalance');
            if (gcElement) gcElement.textContent = gcBalance.toLocaleString();
            
            // Bank Token balance
            let bankTokens = typeof data.user.bankTokens === 'number' ? data.user.bankTokens : 0;
            const bankTokenElement = document.getElementById('bankTokenBalance');
            if (bankTokenElement) bankTokenElement.textContent = bankTokens;
            
            // Update resource inventory
            const resourceList = document.getElementById('resourceList');
            if (resourceList) {
                const resources = data.user.resources || {};
                resourceList.innerHTML = '';
                // Emoji icons for each resource
                const resourceEmojis = {
                    wood: '🪵',
                    stone: '🪨',
                    metals: '⚒️',
                    cloth: '🧵',
                    leather: '🦌',
                    electricity: '⚡'
                };
                const resourceNames = {
                    wood: 'Wood',
                    stone: 'Stone',
                    metals: 'Metals',
                    cloth: 'Cloth',
                    leather: 'Leather',
                    electricity: 'Electricity'
                };
                
                // Group resources by base type and tier
                const resourceGroups = {};
                Object.keys(resources).forEach(key => {
                    if (key === 'game_tokens') return; // Skip game_tokens
                    const match = key.match(/^(.+)_t(\d+)$/);
                    if (match) {
                        const [, baseType, tier] = match;
                        if (!resourceGroups[baseType]) {
                            resourceGroups[baseType] = {};
                        }
                        resourceGroups[baseType][`t${tier}`] = resources[key];
                    }
                });
                
                // Render each resource group with tier dropdown
                Object.keys(resourceGroups).forEach(resourceId => {
                    const tiers = resourceGroups[resourceId];
                    const tierKeys = Object.keys(tiers).sort();
                    const defaultTier = tierKeys[0] || 't1';
                    
                    resourceList.innerHTML += `
                        <div class="resource-card" style="background: #fafbfc; border-radius: 16px; box-shadow: 0 2px 8px #0001; padding: 24px 16px; min-width: 180px; display: flex; flex-direction: column; align-items: center; gap: 12px;">
                            <span style="font-size: 3rem;">${resourceEmojis[resourceId] || '📦'}</span>
                            <span style="font-size: 1.25rem; color: #222; font-weight: 600;">${resourceNames[resourceId] || resourceId}</span>
                            <select class="tier-selector" data-resource="${resourceId}" style="padding: 6px 12px; border-radius: 8px; border: 1px solid #ddd; font-size: 0.95rem; cursor: pointer; margin-bottom: 8px;">
                                ${tierKeys.map(tier => `<option value="${tier}">${tier.toUpperCase()}</option>`).join('')}
                            </select>
                            <span class="resource-amount" data-resource="${resourceId}" style="font-size: 2rem; color: #297cff; font-weight: 700;">${tiers[defaultTier]?.toLocaleString() || 0}</span>
                        </div>
                    `;
                });
                
                // Attach tier selector change events
                setTimeout(() => {
                    document.querySelectorAll('.tier-selector').forEach(select => {
                        select.addEventListener('change', (e) => {
                            const resourceId = e.target.dataset.resource;
                            const selectedTier = e.target.value;
                            const amountSpan = document.querySelector(`.resource-amount[data-resource="${resourceId}"]`);
                            if (amountSpan) {
                                const amount = resourceGroups[resourceId][selectedTier] || 0;
                                amountSpan.textContent = amount.toLocaleString();
                            }
                        });

                        // Debounce dashboard update while dropdown is focused
                        let debounceTimeout;
                        select.addEventListener('focus', () => {
                            if (window.dashboardUpdateInterval) {
                                clearInterval(window.dashboardUpdateInterval);
                                window.dashboardUpdateInterval = null;
                            }
                        });
                        select.addEventListener('blur', () => {
                            debounceTimeout = setTimeout(() => {
                                if (!window.dashboardUpdateInterval) {
                                    window.dashboardUpdateInterval = setInterval(() => {
                                        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                                            investmentDashboard.updateDashboard({ user: accountManager.currentUser });
                                        }
                                    }, 5000);
                                }
                            }, 1000);
                        });
                    });
                }, 0);
            }
            this.renderOwnedNFTs(data.user);
            this.renderOwnedBuildings(data.user);
            this.renderPlayerBonuses(data.user);
            this.showDashboardMain();
        } else {
            // Show default info for not-logged-in or new user
            document.getElementById('userName').textContent = 'Player';
            const walletOwnerName = document.getElementById('walletOwnerName');
            if (walletOwnerName) walletOwnerName.textContent = "Player's";
            
            const ethElement = document.getElementById('ethBalance');
            if (ethElement) ethElement.textContent = '250';
            const btcElement = document.getElementById('btcBalance');
            if (btcElement) btcElement.textContent = '5';
            const gcElement = document.getElementById('gcBalance');
            if (gcElement) gcElement.textContent = '100,000';
            const bankTokenElement = document.getElementById('bankTokenBalance');
            if (bankTokenElement) bankTokenElement.textContent = '0';
            
            // Clear resource inventory
            const resourceList = document.getElementById('resourceList');
            if (resourceList) resourceList.innerHTML = '';
            this.renderOwnedNFTs({ portfolio: { townNFTs: [], landPacks: [], individualLands: [] } });
            this.showAuthSection();
        }
    }

    renderOwnedNFTs(user) {
                            const renderTimestamp = Date.now();
                            console.log(`🎨 ===== renderOwnedNFTs START [${renderTimestamp}] =====`);
                            
                            // Check for duplicate IDs
                            const allContainers = document.querySelectorAll('#ownedNFTs');
                            console.log(`🔍 [${renderTimestamp}] Found ${allContainers.length} elements with id="ownedNFTs"`);
                            
                            const container = document.getElementById('ownedNFTs');
                            if (!container) {
                                console.warn('❌ ownedNFTs container not found!');
                                return;
                            }
                            console.log(`🗑️ [${renderTimestamp}] Clearing container, currently has ${container.children.length} children`);
                            const childrenBefore = container.children.length;
                            container.innerHTML = '';
                            console.log(`✅ [${renderTimestamp}] Container cleared! Before: ${childrenBefore}, After: ${container.children.length}`);
                            
                            // CRITICAL DEBUG: Log what portfolio we received
                            console.log(`[${renderTimestamp}] 📊 Portfolio received:`, {
                                individualLands: user.portfolio?.individualLands?.length || 0,
                                provinceNFTs: user.portfolio?.provinceNFTs?.length || 0,
                                townNFTs: user.portfolio?.townNFTs?.length || 0,
                                username: user.username
                            });
                            console.log(`[${renderTimestamp}] 📊 Detailed portfolio:`, {
                                individualLands: user.portfolio?.individualLands?.map(l => ({ landId: l.landId.slice(-10), type: l.type })) || [],
                                provinceNFTs: user.portfolio?.provinceNFTs?.map(p => p.provinceId.slice(-10)) || [],
                                townNFTs: user.portfolio?.townNFTs?.map(t => t.townId.slice(-10)) || []
                            });
                            
                            // Country NFTs (from individualLands)
                            if (user.portfolio.individualLands && user.portfolio.individualLands.length > 0) {
                                user.portfolio.individualLands.forEach(nft => {
                                    if (nft.type === 'country') {
                                        console.log(`[${renderTimestamp}] 🏳️ Rendering Country NFT:`, nft.landId);
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card land-card';
                                        card.style.marginBottom = '16px';
                                        
                                        // Get image from LAND_DATABASE if available
                                        let countryImage = nft.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop';
                                        if (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[nft.landId]) {
                                            countryImage = LAND_DATABASE[nft.landId].image;
                                        }
                                        
                                        const countryName = nft.name || (LAND_DATABASE && LAND_DATABASE[nft.landId] ? LAND_DATABASE[nft.landId].name : `Country #${nft.landId.slice(-8)}`);
                                        
                                        card.innerHTML = `
                                            <div class="land-card-image">
                                                <img src="${countryImage}" alt="Country NFT" loading="lazy">
                                                <div class="land-status-badge" style="background: #DC2626">COUNTRY</div>
                                            </div>
                                            <div class="land-card-content">
                                                <div class="land-card-header">
                                                    <div>
                                                        <h3 class="land-name">${countryName}</h3>
                                                    </div>
                                                </div>
                                                <div class="land-card-footer">
                                                    <div class="land-price">
                                                        <div class="land-price-label">Type</div>
                                                        <div class="land-price-value" style="font-size: 0.8rem;">Country NFT</div>
                                                    </div>
                                                </div>
                                            </div>
                                        `;
                                        
                                        // Add Mint Provinces button
                                        const mintBtn = document.createElement('button');
                                        mintBtn.className = 'dashboard-mint-btn';
                                        mintBtn.innerHTML = '<i class="fas fa-coins"></i> Mint Provinces';
                                        mintBtn.onclick = (e) => {
                                            e.stopPropagation();
                                            showMintProvincesModal(nft, user, card);
                                        };
                                        card.appendChild(mintBtn);
                                        
                                        // Add Sell button
                                        const sellBtn = document.createElement('button');
                                        sellBtn.className = 'dashboard-resell-btn';
                                        sellBtn.innerHTML = '<i class="fas fa-tag"></i> Sell';
                                        sellBtn.onclick = (e) => {
                                            e.stopPropagation();
                                            showSellCountryModal(nft, user);
                                        };
                                        card.appendChild(sellBtn);
                                        container.appendChild(card);
                                    }
                                });
                            }
                            
                            // Provinces NFTs
                            if (user.portfolio.provinceNFTs && user.portfolio.provinceNFTs.length > 0) {
                                console.log(`[${renderTimestamp}] 🏰 Rendering ${user.portfolio.provinceNFTs.length} Province NFTs`);
                                user.portfolio.provinceNFTs.forEach(prov => {
                                    console.log(`[${renderTimestamp}] 🏰 Province:`, prov.provinceId);
                                    const card = document.createElement('div');
                                    card.className = 'dashboard-land-card land-card';
                                    card.style.marginBottom = '16px';
                                    
                                    card.innerHTML = `
                                        <div class="land-card-image">
                                            <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop" alt="Province NFT" loading="lazy">
                                            <div class="land-status-badge" style="background: #7C3AED">PROVINCE</div>
                                        </div>
                                        <div class="land-card-content">
                                            <div class="land-card-header">
                                                <div>
                                                    <h3 class="land-name">Province #${prov.provinceId.slice(-8)}</h3>
                                                </div>
                                            </div>
                                            <div class="land-card-footer">
                                                <div class="land-price">
                                                    <div class="land-price-label">Minted From</div>
                                                    <div class="land-price-value" style="font-size: 0.8rem;">${prov.fromLand || 'Country'}</div>
                                                </div>
                                            </div>
                                        </div>
                                    `;
                                    
                                    // Only show Mint Towns button if this Province NFT was minted by the user (not purchased)
                                    if (!prov.purchasePrice) {
                                        const mintBtn = document.createElement('button');
                                        mintBtn.className = 'dashboard-mint-btn';
                                        mintBtn.innerHTML = '<i class="fas fa-coins"></i> Mint Towns';
                                        mintBtn.onclick = (e) => {
                                            e.stopPropagation();
                                            showMintTownsModal([prov], user, card);
                                        };
                                        card.appendChild(mintBtn);
                                    }
                                    
                                    // Add Sell button
                                    const sellBtn = document.createElement('button');
                                    sellBtn.className = 'dashboard-resell-btn';
                                    sellBtn.innerHTML = '<i class="fas fa-tag"></i> Sell';
                                    sellBtn.onclick = (e) => {
                                        e.stopPropagation();
                                        showSellProvinceModal(prov, user);
                                    };
                                    card.appendChild(sellBtn);
                                    container.appendChild(card);
                                });
                            }
                            // Town NFTs
                            if (user.portfolio.townNFTs && user.portfolio.townNFTs.length > 0) {
                                console.log(`[${renderTimestamp}] 🏘️ Rendering ${user.portfolio.townNFTs.length} Town NFTs`);
                                user.portfolio.townNFTs.forEach(town => {
                                    console.log(`[${renderTimestamp}] 🏘️ Town:`, town.townId);
                                    const card = document.createElement('div');
                                    card.className = 'dashboard-land-card land-card';
                                    card.style.marginBottom = '16px';
                                    card.innerHTML = `
                                        <div class="land-card-image">
                                            <img src="https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop" alt="Town NFT" loading="lazy">
                                            <div class="land-status-badge" style="background: #2563EB">TOWN</div>
                                        </div>
                                        <div class="land-card-content">
                                            <div class="land-card-header">
                                                <div>
                                                    <h3 class="land-name">Town #${town.townId.slice(-8)}</h3>
                                                </div>
                                            </div>
                                            <div class="land-card-footer">
                                                <div class="land-price">
                                                    <div class="land-price-label">Minted From</div>
                                                    <div class="land-price-value" style="font-size: 0.8rem;">${town.fromProvince || town.fromLand || 'Province'}</div>
                                                </div>
                                            </div>
                                        </div>
                                    `;
                                    // Only show Mint Lands button if this Town NFT was minted by the user (not purchased)
                                    if (!town.purchasePrice) {
                                        const mintBtn = document.createElement('button');
                                        mintBtn.className = 'dashboard-mint-btn';
                                        mintBtn.innerHTML = '<i class="fas fa-coins"></i> Mint';
                                        mintBtn.onclick = (e) => {
                                            e.stopPropagation();
                                            showMintLandsModal(town, user, card);
                                        };
                                        card.appendChild(mintBtn);
                                    }
                                    // Always show Sell button
                                    const sellBtn = document.createElement('button');
                                    sellBtn.className = 'dashboard-resell-btn';
                                    sellBtn.innerHTML = '<i class="fas fa-tag"></i> Sell';
                                    sellBtn.onclick = (e) => {
                                        e.stopPropagation();
                                        showSellTownModal(town, user);
                                    };
                                    card.appendChild(sellBtn);
                                    container.appendChild(card);
                                });
                            }
                            // Individual Lands (all types including regular Land NFTs)
                            if (user.portfolio.individualLands && user.portfolio.individualLands.length > 0) {
                                console.log('[Dashboard] Rendering individualLands:', user.portfolio.individualLands.length, 'items');
                                user.portfolio.individualLands.forEach(nft => {
                                    console.log('[Dashboard] Processing NFT:', nft.landId, 'type:', nft.type, 'fromTown:', nft.fromTown);
                                    
                                    if (nft.type === 'inn_keeper') {
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card land-card';
                                        card.style.marginBottom = '16px';
                                        card.innerHTML = `
                                            <div class="land-card-image">
                                                <img src="${nft.image}" alt="Inn Keeper NFT" loading="lazy">
                                                <div class="land-status-badge" style="background: #8B5CF6">SPECIAL</div>
                                            </div>
                                            <div class="land-card-content">
                                                <div class="land-card-header">
                                                    <h3 class="land-name">${nft.name || 'Inn Keeper NFT'}</h3>
                                                </div>
                                                <div class="land-card-footer">
                                                    <div class="land-price-label">Minted Joy:</div>
                                                    <div class="land-price-value" style="font-size: 0.8rem;">${nft.mintedJoy || 0}</div>
                                                </div>
                                            </div>
                                        `;
                                        container.appendChild(card);
                                    }
                                    if (nft.type === 'horse_production') {
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card land-card';
                                        card.style.marginBottom = '16px';
                                        card.innerHTML = `
                                            <div class="land-card-image">
                                                <img src="${nft.image}" alt="Horse Production NFT" loading="lazy">
                                                <div class="land-status-badge" style="background: #8B5CF6">SPECIAL</div>
                                            </div>
                                            <div class="land-card-content">
                                                <div class="land-card-header">
                                                    <h3 class="land-name">${nft.name || 'Horse Production NFT'}</h3>
                                                </div>
                                                <div class="land-card-footer">
                                                    <div class="land-price-label">Minted Horses:</div>
                                                    <div class="land-price-value" style="font-size: 0.8rem;" id="horsesReady_${nft.location}">${nft.horsesReady || 0}</div>
                                                    <button id="collectHorsesBtn_${nft.location}" style="display:block;margin:8px 0 8px 0;padding:8px 18px;background:#22c55e;color:#fff;border:none;border-radius:6px;cursor:pointer;position:static;">Collect Horse NFT</button>
                                                    <button id="sellHorseProductionBtn_${nft.location}" style="display:block;margin:8px 0 0 0;padding:8px 18px;background:#f59e0b;color:#fff;border:none;border-radius:6px;cursor:pointer;position:static;">Sell Horse Production NFT</button>
                                                </div>
                                            </div>
                                        `;
                                        container.appendChild(card);
                                        // Minting timer logic
                                        if (!nft._mintInterval) {
                                            nft._mintInterval = setInterval(() => {
                                                nft.horsesReady = (nft.horsesReady || 0) + 1;
                                                const horsesReadyElem = document.getElementById(`horsesReady_${nft.location}`);
                                                if (horsesReadyElem) horsesReadyElem.textContent = nft.horsesReady;
                                                nft.lastMint = Date.now();
                                                accountManager.saveUsers();
                                            }, 1000);
                                        }
                                        setTimeout(() => {
                                            const collectBtn = document.getElementById(`collectHorsesBtn_${nft.location}`);
                                            if (collectBtn) {
                                                collectBtn.onclick = () => {
                                                    if (nft.horsesReady > 0) {
                                                        nft.horsesReady -= 1;
                                                        document.getElementById(`horsesReady_${nft.location}`).textContent = nft.horsesReady;
                                                        // Add Horse NFT to portfolio
                                                        user.portfolio.individualLands.push({
                                                            type: 'horses',
                                                            name: 'Horse NFT',
                                                            location: nft.location + '_horse_' + Date.now(),
                                                            rarity: 'rare',
                                                            image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
                                                            speedBonus: 5
                                                        });
                                                        accountManager.saveUsers();
                                                        window.dispatchEvent(new Event('userDataUpdated'));
                                                    } else {
                                                        alert('No Horse NFTs ready to collect!');
                                                    }
                                                };
                                            }
                                            const sellBtn = document.getElementById(`sellHorseProductionBtn_${nft.location}`);
                                            if (sellBtn) {
                                                sellBtn.onclick = () => {
                                                    const price = prompt('Set your price in GT for Horse Production NFT:');
                                                    if (price && !isNaN(price) && Number(price) > 0) {
                                                        nft.forSale = true;
                                                        nft.price = Number(price);
                                                        const marketNft = {
                                                            ...nft,
                                                            id: 'horse_production_' + (nft.location || '') + '_' + Date.now(),
                                                            seller: user.username || 'unknown',
                                                            listedAt: Date.now(),
                                                            type: 'horse_production',
                                                            town: 'speed',
                                                        };
                                                        if (window.LAND_DATABASE) {
                                                            if (!Array.isArray(window.LAND_DATABASE.market)) {
                                                                window.LAND_DATABASE.market = [];
                                                            }
                                                            window.LAND_DATABASE.market.push(marketNft);
                                                            // Also add to LAND_DATABASE object for marketplace grid
                                                            window.LAND_DATABASE[marketNft.id] = marketNft;
                                                        }
                                                        alert('Horse Production NFT listed for sale at ' + price + ' GT!');
                                                        accountManager.saveUsers();
                                                        window.dispatchEvent(new Event('userDataUpdated'));
                                                    } else {
                                                        alert('Invalid price.');
                                                    }
                                                };
                                            }
                                        }, 100);
                                    }
                                    if (nft.type === 'horses') {
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card land-card';
                                        card.style.marginBottom = '16px';
                                        card.innerHTML = `
                                            <div class="land-card-image">
                                                <img src="${nft.image}" alt="Horse NFT" loading="lazy">
                                                <div class="land-status-badge" style="background: #F59E0B">SPEED</div>
                                            </div>
                                            <div class="land-card-content">
                                                <div class="land-card-header">
                                                    <h3 class="land-name">${nft.name || 'Horse NFT'}</h3>
                                                </div>
                                                <div class="land-card-footer">
                                                    <div class="land-price-label">Speed Bonus:</div>
                                                    <div class="land-price-value" style="font-size: 0.8rem;">5</div>
                                                    <button id="sellHorseBtn_${nft.location}" style="display:block;margin:8px 0 0 0;padding:8px 18px;background:#f59e0b;color:#fff;border:none;border-radius:6px;cursor:pointer;position:static;">Sell Horse NFT</button>
                                                </div>
                                            </div>
                                        `;
                                        container.appendChild(card);
                                        setTimeout(() => {
                                            const sellBtn = document.getElementById(`sellHorseBtn_${nft.location}`);
                                            if (sellBtn) {
                                                sellBtn.onclick = () => {
                                                    const price = prompt('Set your price in GT for Horse NFT:');
                                                    if (price && !isNaN(price) && Number(price) > 0) {
                                                        nft.forSale = true;
                                                        nft.price = Number(price);
                                                        const marketNft = {
                                                            ...nft,
                                                            id: 'horse_' + (nft.location || '') + '_' + Date.now(),
                                                            seller: user.username || 'unknown',
                                                            listedAt: Date.now(),
                                                            type: 'horses',
                                                            town: 'speed',
                                                        };
                                                        if (window.LAND_DATABASE) {
                                                            if (!Array.isArray(window.LAND_DATABASE.market)) {
                                                                window.LAND_DATABASE.market = [];
                                                            }
                                                            window.LAND_DATABASE.market.push(marketNft);
                                                            // Also add to LAND_DATABASE object for marketplace grid
                                                            window.LAND_DATABASE[marketNft.id] = marketNft;
                                                        }
                                                        alert('Horse NFT listed for sale at ' + price + ' GT!');
                                                        accountManager.saveUsers();
                                                        window.dispatchEvent(new Event('userDataUpdated'));
                                                    } else {
                                                        alert('Invalid price.');
                                                    }
                                                };
                                            }
                                        }, 100);
                                    }
                                    
                                    // Regular Land NFTs (minted from Towns) - type='minted_land'
                                    // These support staking and resource collection
                                    if (nft.type === 'minted_land') {
                                        console.log(`[${renderTimestamp}] ✅ Rendering Minted Land NFT:`, nft.landId);
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card land-card';
                                        card.style.marginBottom = '16px';
                                        
                                        // Use the image from the NFT or default
                                        const landImage = nft.image || 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop';
                                        
                                        // Calculate accumulated yield if staking
                                        let accumulatedYield = 0;
                                        if (nft.isStaking && nft.lastCollected) {
                                            const now = Date.now();
                                            const elapsedSeconds = Math.floor((now - nft.lastCollected) / 1000);
                                            accumulatedYield = Math.floor(elapsedSeconds * (nft.yieldPerSecond || 10));
                                            accumulatedYield += (nft.uncollectedYield || 0);
                                        }
                                        
                                        card.innerHTML = `
                                            <div class="land-card-image">
                                                <img src="${landImage}" alt="Land NFT" loading="lazy">
                                                <div class="land-status-badge" style="background: ${nft.isStaking ? '#f59e0b' : '#10b981'}">${nft.isStaking ? 'STAKING' : 'LAND'}</div>
                                            </div>
                                            <div class="land-card-content">
                                                <div class="land-card-header">
                                                    <h3 class="land-name">Land #${nft.landId.slice(-8)}</h3>
                                                </div>
                                                <div class="land-card-footer">
                                                    ${nft.isStaking ? `
                                                        <div class="land-price">
                                                            <div class="land-price-label">Staking: ${nft.yieldType || 'Wood'}</div>
                                                            <div class="land-price-value" style="font-size: 0.9rem;">${nft.yieldPerSecond || 10}/sec</div>
                                                        </div>
                                                        <div class="land-price" style="margin-top: 8px;">
                                                            <div class="land-price-label">Accumulated</div>
                                                            <div class="land-price-value" style="font-size: 0.9rem; color: #10b981;" id="accumulated_${nft.landId}">${accumulatedYield} ${nft.yieldType || 'Wood'}</div>
                                                        </div>
                                                    ` : `
                                                        <div class="land-price">
                                                            <div class="land-price-label">Minted From</div>
                                                            <div class="land-price-value" style="font-size: 0.8rem;">Town #${nft.fromTown.slice(-8)}</div>
                                                        </div>
                                                    `}
                                                </div>
                                            </div>
                                        `;
                                        
                                        // Create button container for proper layout
                                        const btnContainer = document.createElement('div');
                                        btnContainer.style.cssText = 'display: flex; flex-direction: column; gap: 8px; padding: 0 12px 12px 12px;';
                                        
                                        // Add action buttons
                                        if (nft.isStaking) {
                                            // Collect button for staking lands
                                            const collectBtn = document.createElement('button');
                                            collectBtn.className = 'dashboard-resell-btn';
                                            collectBtn.style.cssText = 'position: relative !important; background: #10b981; width: 100%; margin: 0; bottom: auto; right: auto; left: auto;';
                                            collectBtn.id = `collectBtn_${nft.landId}`;
                                            collectBtn.innerHTML = `<i class="fas fa-coins"></i> Collect (${accumulatedYield})`;
                                            collectBtn.onclick = (e) => {
                                                e.stopPropagation();
                                                // Recalculate at click time for accuracy
                                                const now = Date.now();
                                                const elapsedSeconds = Math.floor((now - nft.lastCollected) / 1000);
                                                const currentYield = Math.floor(elapsedSeconds * (nft.yieldPerSecond || 10)) + (nft.uncollectedYield || 0);
                                                collectMintedLandResources(nft, user, currentYield);
                                            };
                                            btnContainer.appendChild(collectBtn);
                                            
                                            // Set up auto-update for the collect button and accumulated display
                                            // Store interval ID on the card element for cleanup
                                            if (card._updateInterval) {
                                                clearInterval(card._updateInterval);
                                            }
                                            
                                            card._updateInterval = setInterval(() => {
                                                const btn = document.getElementById(`collectBtn_${nft.landId}`);
                                                const accDisplay = document.getElementById(`accumulated_${nft.landId}`);
                                                if (!btn || !document.body.contains(btn)) {
                                                    clearInterval(card._updateInterval);
                                                    return;
                                                }
                                                const now = Date.now();
                                                const elapsedSeconds = Math.floor((now - nft.lastCollected) / 1000);
                                                const currentYield = Math.floor(elapsedSeconds * (nft.yieldPerSecond || 10)) + (nft.uncollectedYield || 0);
                                                btn.innerHTML = `<i class="fas fa-coins"></i> Collect (${currentYield})`;
                                                if (accDisplay) {
                                                    accDisplay.textContent = `${currentYield} ${nft.yieldType || 'Wood'}`;
                                                }
                                            }, 1000); // Update every second
                                        } else {
                                            // Stake button for non-staking lands
                                            const stakeBtn = document.createElement('button');
                                            stakeBtn.className = 'dashboard-resell-btn';
                                            stakeBtn.style.cssText = 'position: relative !important; background: #f59e0b; width: 100%; margin: 0; bottom: auto; right: auto; left: auto;';
                                            stakeBtn.innerHTML = '<i class="fas fa-layer-group"></i> Stake';
                                            stakeBtn.onclick = (e) => {
                                                e.stopPropagation();
                                                showStakeMintedLandModal(nft, user);
                                            };
                                            btnContainer.appendChild(stakeBtn);
                                        }
                                        
                                        // Always add Sell button
                                        const sellBtn = document.createElement('button');
                                        sellBtn.className = 'dashboard-resell-btn';
                                        sellBtn.style.cssText = 'position: relative !important; width: 100%; margin: 0; bottom: auto; right: auto; left: auto;';
                                        sellBtn.innerHTML = '<i class="fas fa-tag"></i> Sell';
                                        sellBtn.onclick = (e) => {
                                            e.stopPropagation();
                                            showSellLandNFTModal(nft, user);
                                        };
                                        btnContainer.appendChild(sellBtn);
                                        
                                        card.appendChild(btnContainer);
                                        container.appendChild(card);
                                        console.log(`[${renderTimestamp}] ➕ Added minted_land card to container. Total children now: ${container.children.length}`);
                                    }
                                    
                                    // All other NFT types (royal_castle, barracks, crafting buildings, etc.)
                                    // These have a type property but are NOT special types handled above
                                    if (nft.type && nft.type !== 'inn_keeper' && nft.type !== 'horse_production' && nft.type !== 'horses' && nft.type !== 'country' && !nft.fromTown) {
                                        console.log('[Dashboard] ✅ Rendering Generic NFT:', nft.type, nft.name);
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card land-card';
                                        card.style.marginBottom = '16px';
                                        let badgeColor = '#8B5CF6'; // Default purple
                                        let badgeText = nft.type.toUpperCase().replace(/_/g, ' ');
                                        const nftImage = nft.image || 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop';
                                        card.innerHTML = `
                                            <div class="land-card-image">
                                                <img src="${nftImage}" alt="${nft.name || 'NFT'}" loading="lazy">
                                                <div class="land-status-badge" style="background: ${badgeColor}">${badgeText}</div>
                                            </div>
                                            <div class="land-card-content">
                                                <div class="land-card-header">
                                                    <h3 class="land-name">${nft.name || nft.type}</h3>
                                                </div>
                                                <div class="land-card-footer" id="royalCastleFooter_${nft.landId}">
                                                    ${nft.isStaking ? `
                                                        <div class="land-price">
                                                            <div class="land-price-label">Staking: ${nft.yieldType || 'Resources'}</div>
                                                            <div class="land-price-value" style="font-size: 0.8rem;">${nft.yieldPerSecond || 0}/sec</div>
                                                        </div>
                                                    ` : `
                                                        <div class="land-price">
                                                            <div class="land-price-label">Purchase Price</div>
                                                            <div class="land-price-value">${nft.purchasePrice || 0} GT</div>
                                                        </div>
                                                    `}
                                                </div>
                                            </div>
                                        `;
                                        // Royal Castle resource minting logic
                                        if (nft.type === 'royal_castle') {
                                            // Resource selection dropdown if not chosen
                                            const footer = card.querySelector(`#royalCastleFooter_${nft.landId}`);
                                            if (!nft.selectedResource) {
                                                const select = document.createElement('select');
                                                select.innerHTML = `
                                                    <option value="Wood">Wood</option>
                                                    <option value="Stone">Stone</option>
                                                    <option value="Gold">Gold</option>
                                                    <option value="Food">Food</option>
                                                    <option value="Iron">Iron</option>
                                                `;
                                                select.value = 'Wood';
                                                const selectLabel = document.createElement('div');
                                                selectLabel.textContent = 'Select Resource to Mint:';
                                                selectLabel.style.margin = '8px 0 4px 0';
                                                footer.appendChild(selectLabel);
                                                footer.appendChild(select);
                                                const confirmBtn = document.createElement('button');
                                                confirmBtn.textContent = 'Confirm Resource';
                                                confirmBtn.className = 'dashboard-resell-btn';
                                                confirmBtn.style.marginLeft = '8px';
                                                confirmBtn.onclick = () => {
                                                    nft.selectedResource = select.value;
                                                    accountManager.saveUsers();
                                                    window.dispatchEvent(new Event('userDataUpdated'));
                                                };
                                                footer.appendChild(confirmBtn);
                                            } else {
                                                // Minting logic
                                                if (!nft._mintInterval) {
                                                    nft.mintedAmount = nft.mintedAmount || 0;
                                                    nft._mintInterval = setInterval(() => {
                                                        nft.mintedAmount += 1;
                                                        accountManager.saveUsers();
                                                        const mintedElem = document.getElementById(`mintedAmount_${nft.landId}`);
                                                        if (mintedElem) mintedElem.textContent = nft.mintedAmount;
                                                    }, 2000); // Mint every 2 seconds
                                                }
                                                const mintedDiv = document.createElement('div');
                                                mintedDiv.innerHTML = `<span>Minted ${nft.selectedResource}: <span id="mintedAmount_${nft.landId}">${nft.mintedAmount || 0}</span></span>`;
                                                mintedDiv.style.margin = '8px 0';
                                                footer.appendChild(mintedDiv);
                                                const collectBtn = document.createElement('button');
                                                collectBtn.textContent = `Collect ${nft.selectedResource}`;
                                                collectBtn.className = 'dashboard-resell-btn';
                                                collectBtn.style.marginLeft = '8px';
                                                collectBtn.onclick = () => {
                                                    const amt = nft.mintedAmount || 0;
                                                    if (amt > 0) {
                                                        // Add to playerInventory as T1 resource (e.g., wood_t1)
                                                        user.playerInventory = user.playerInventory || {};
                                                        const tieredKey = `${nft.selectedResource.toLowerCase()}_t1`;
                                                        user.playerInventory[tieredKey] = (user.playerInventory[tieredKey] || 0) + amt;
                                                        nft.mintedAmount = 0;
                                                        accountManager.saveUsers();
                                                        window.dispatchEvent(new Event('userDataUpdated'));
                                                        alert(`Collected ${amt} ${nft.selectedResource} (T1) and added to your inventory!`);
                                                        const mintedElem = document.getElementById(`mintedAmount_${nft.landId}`);
                                                        if (mintedElem) mintedElem.textContent = 0;
                                                    } else {
                                                        alert('No resources to collect yet!');
                                                    }
                                                };
                                                footer.appendChild(collectBtn);
                                            }
                                        }
                                        container.appendChild(card);
                                    }
                                });
                            }
// Show modal to mint Lands from Town NFTs
function showMintLandsModal(town, user, cardElement) {
    // Remove existing modal if present
    const existing = document.getElementById('mintLandsModal');
    if (existing) existing.remove();

    // Simulate rarity and available lands per town
    const rarityTotals = {
        'common': 10,
        'uncommon': 15,
        'rare': 20,
        'legendary': 25,
        'epic': 30
    };
    // For demo, use 'common' or allow expansion
    const rarity = 'common';
    const totalForRarity = rarityTotals[rarity] || 10;
    const available = totalForRarity;
    function getDivisors(n) {
        const divisors = [];
        for (let i = 1; i <= n; i++) {
            if (n % i === 0) divisors.push(i);
        }
        return divisors;
    }
    const options = getDivisors(available);

    const modal = document.createElement('div');
    modal.id = 'mintLandsModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10010';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Mint Lands NFT</h3>
            <p>This Town NFT will mint exactly <b>10 Lands</b>.</p>
            <div style="margin-bottom:8px;font-size:0.95em;color:#444;">
                <b>Lands to mint:</b> 10
            </div>
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="mintLandsCancelBtn" style="padding:8px 16px;cursor:pointer;">Cancel</button>
                <button id="mintLandsConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;cursor:pointer;position:relative;z-index:10001;">Mint 10 Lands</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('mintLandsCancelBtn').onclick = () => modal.remove();
    document.getElementById('mintLandsConfirmBtn').onclick = () => {
        const qty = 10; // Always mint 10 lands
        const yieldType = 'Wood'; // Default to Wood for regular lands
        let mintTown = town;
        if (!mintTown.townId && mintTown.landId) {
            mintTown = { townId: mintTown.landId, fromProvince: mintTown.fromProvince || mintTown.fromLand };
        }
        try {
            handleMintLands(mintTown, qty, modal, user, cardElement, yieldType);
        } catch (error) {
            alert('Error minting lands: ' + error.message);
        }
    };
}

// Mint logic: add Lands NFT, remove Town NFT
let _mintingInProgress = false; // Guard flag to prevent double execution
function handleMintLands(town, qty, modal, user, cardElement, yieldType) {
    if (_mintingInProgress) {
        console.warn('⚠️ handleMintLands already in progress, ignoring duplicate call');
        return;
    }
    _mintingInProgress = true;
    
    if (!user) user = accountManager.currentUser;
    if (!user) {
        alert('You must be logged in to mint.');
        modal.remove();
        _mintingInProgress = false;
        return;
    }
    
    console.log('🎯 handleMintLands START:', { town, qty, user: user.username, portfolioLandsBefore: user.portfolio.individualLands?.length });
    
    // Remove the town from townNFTs (it's being consumed to create lands)
    const beforeLength = user.portfolio.townNFTs ? user.portfolio.townNFTs.length : 0;
    if (!user.portfolio.townNFTs) user.portfolio.townNFTs = [];
    user.portfolio.townNFTs = user.portfolio.townNFTs.filter(t => t.townId !== town.townId);
    console.log(`Removed town NFT. Before: ${beforeLength}, After: ${user.portfolio.townNFTs.length}`);
    
    // Remove the Town NFT from LAND_DATABASE if it was listed there
    if (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[town.townId]) {
        delete LAND_DATABASE[town.townId];
        console.log(`Removed Town NFT from LAND_DATABASE: ${town.townId}`);
    }
    
    // Add Lands NFTs to user's portfolio (NOT for sale yet, user must sell them manually)
    if (!user.portfolio.individualLands) user.portfolio.individualLands = [];
    
    const portfolioLengthBeforeAdd = user.portfolio.individualLands.length;
    console.log(`📦 Portfolio before adding lands: ${portfolioLengthBeforeAdd} items`);
    
    // Map yield types to Unsplash images with a fun, fantasy/gaming vibe
    // Fantasy RPG-style icons from game-icons.net (open source)
    const yieldTypeImages = {
        Wood: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stump.svg', // wood log/stump
        Stone: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stone-pile.svg', // stone pile
        Metals: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/ingot.svg', // metal ingot
        Cloth: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/clothes.svg', // cloth bundle
        Leather: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/leather-boot.svg', // leather boot
        Electricity: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/lightning-bolt.svg' // electricity bolt
    };
    for (let i = 0; i < qty; i++) {
        const landId = `${town.townId}-land-${Date.now()}-${i}`;
        user.portfolio.individualLands.push({
            landId: landId,
            type: 'minted_land', // Explicit type for minted lands from towns
            fromTown: town.townId,
            mintedAt: new Date().toISOString(),
            image: yieldTypeImages[yieldType] || yieldTypeImages['Wood'],
            // Staking fields - initialized but not active yet
            isStaking: false,
            yieldType: null,
            yieldPerSecond: 0,
            lastCollected: null,
            uncollectedYield: 0
        });
        console.log(`  ➕ Created Land ${i+1}/${qty}: ${landId}`);
    }
    
    const portfolioLengthAfterAdd = user.portfolio.individualLands.length;
    console.log(`📦 Portfolio after adding lands: ${portfolioLengthAfterAdd} items (added ${portfolioLengthAfterAdd - portfolioLengthBeforeAdd})`);
    
    // Save changes to user
    if (typeof accountManager !== 'undefined' && typeof accountManager.saveUsers === 'function') {
        accountManager.saveUsers();
        // Don't save portfolio separately - single source of truth is gameUsers
        // Don't call updateDashboard here - saveUsers() triggers userDataUpdated event which updates dashboard
    }
    
    // Remove card visually if provided
    if (cardElement && cardElement.parentNode) {
        cardElement.parentNode.removeChild(cardElement);
    }
    
    // Refresh main page if the landSeaApp is available
    if (typeof window.landSeaApp !== 'undefined' && typeof window.landSeaApp.applyFiltersAndRender === 'function') {
        window.landSeaApp.applyFiltersAndRender();
    }
    
    console.log('✅ handleMintLands END:', { portfolioLandsAfter: user.portfolio.individualLands?.length });
    
    modal.remove();
    _mintingInProgress = false; // Reset flag
    alert(`Successfully minted ${qty} Lands NFT! Town NFT destroyed. They are now in your dashboard and can be sold when ready.`);
}

// Modal to sell Town NFT
function showSellTownModal(town, user) {
    const existing = document.getElementById('sellTownModal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.id = 'sellTownModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10020';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Sell Town NFT</h3>
            <p>ID: <b>${town.townId}</b></p>
            <label for="sellTownPriceInput">Set your price (ETH):</label>
            <input id="sellTownPriceInput" type="number" min="0.0001" step="0.0001" style="width:100%;padding:8px;margin:8px 0 16px 0;" />
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="sellTownCancelBtn" style="padding:8px 16px;">Cancel</button>
                <button id="sellTownConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">List for Sale</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('sellTownCancelBtn').onclick = () => modal.remove();
    document.getElementById('sellTownConfirmBtn').onclick = () => {
        const price = parseFloat(document.getElementById('sellTownPriceInput').value);
        if (!price || price <= 0) {
            alert('Please enter a valid price.');
            return;
        }
        listTownForSale(town, user, price);
        modal.remove();
    };
}

// List Town NFT for sale (adds to main page marketplace)
function listTownForSale(town, user, price) {
    if (typeof LAND_DATABASE !== 'undefined') {
        LAND_DATABASE[town.townId] = {
            id: town.townId,
            name: `Town #${town.townId.slice(-8)}`,
            town: 'towns',
            townName: 'Towns',
            type: 'town',
            rarity: 'uncommon',
            price: price,
            priceUSD: price * 1700,
            image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
            description: `A Town NFT minted from ${town.fromProvince || town.fromLand || ''}. This uncommon town land offers new opportunities for growth and trade.`,
            owner: null,
            forSale: true,
            auction: false,
            stats: {
                yield: 'Town: 200/day',
                size: '20 acres',
                powerRequired: 5,
                buildable: true
            },
            resources: ['wood', 'stone'],
            coordinates: { x: 200, y: 300 },
            features: ['Town NFT', 'Minted from Province', 'Tradeable', 'Growth Potential'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: new Date().toISOString(),
            townData: {
                fromProvince: town.fromProvince,
                mintedAt: town.mintedAt,
                seller: user.username || 'Player'
            }
        };
        
        // Save LAND_DATABASE to localStorage
        localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
    }
    alert(`Town NFT listed for sale at ${price} ETH! It will now appear in the Towns dropdown on the main page.`);
    user.portfolio.townNFTs = user.portfolio.townNFTs.filter(t => t.townId !== town.townId);
    
    // Save user data to localStorage
    if (typeof accountManager !== 'undefined') {
        accountManager.saveUsers();
        // Don't save portfolio separately - single source of truth is gameUsers
    }
    
    if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
        investmentDashboard.updateDashboard({ user });
    }
    if (typeof window.landSeaApp !== 'undefined' && typeof window.landSeaApp.applyFiltersAndRender === 'function') {
        window.landSeaApp.applyFiltersAndRender();
    }
}

// Show modal to sell Land NFT
function showSellLandModal(land, user) {
    const existing = document.getElementById('sellLandModal');
    if (existing) existing.remove();
    
    // Check if this NFT was purchased with Game Tokens (check LAND_DATABASE)
    let priceCurrency = 'ETH';
    let priceLabel = 'ETH';
    let priceStep = '0.0001';
    let priceMin = '0.0001';
    
    if (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[land.landId]) {
        const nftData = LAND_DATABASE[land.landId];
        if (nftData.priceCurrency === 'game_tokens') {
            priceCurrency = 'game_tokens';
            priceLabel = 'Game Tokens (GT)';
            priceStep = '1';
            priceMin = '1';
        }
    }
    
    const modal = document.createElement('div');
    modal.id = 'sellLandModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10020';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Sell Land NFT</h3>
            <p>ID: <b>${land.landId}</b></p>
            <p style="font-size:0.9rem;color:#666;">Currency: <b>${priceLabel}</b></p>
            <label for="sellLandPriceInput">Set your price (${priceLabel}):</label>
            <input id="sellLandPriceInput" type="number" min="${priceMin}" step="${priceStep}" style="width:100%;padding:8px;margin:8px 0 16px 0;" />
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="sellLandCancelBtn" style="padding:8px 16px;">Cancel</button>
                <button id="sellLandConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">List for Sale</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    document.getElementById('sellLandCancelBtn').onclick = () => modal.remove();
    document.getElementById('sellLandConfirmBtn').onclick = () => {
        const price = parseFloat(document.getElementById('sellLandPriceInput').value);
        if (!price || price <= 0) {
            alert('Please enter a valid price.');
            return;
        }
        listLandForSale(land, user, price, priceCurrency);
        modal.remove();
    };
}

// List Land NFT for sale (adds to main page marketplace)
function listLandForSale(land, user, price, priceCurrency = 'ETH') {
    if (typeof LAND_DATABASE !== 'undefined') {
        // Check if this land already exists in LAND_DATABASE (e.g., Country NFT)
        const existingEntry = LAND_DATABASE[land.landId];
        
        if (existingEntry) {
            // Land already exists in database (like Country NFT or Royal Castle) - preserve all properties, just update sale status and price
            existingEntry.price = price;
            // Set priceUSD based on currency type
            if (priceCurrency === 'game_tokens') {
                existingEntry.priceUSD = null; // No USD conversion for game_tokens
                existingEntry.priceCurrency = 'game_tokens';
            } else {
                existingEntry.priceUSD = price * 1700;
                // Remove priceCurrency if it exists (ETH-priced NFTs don't have this field)
                delete existingEntry.priceCurrency;
            }
            existingEntry.owner = null;
            existingEntry.forSale = true;
            existingEntry.auction = false;
            // Categorize map-purchased staking NFTs under "Staking NFTs" category
            if (priceCurrency === 'game_tokens' && (existingEntry.type === 'royal_castle' || existingEntry.type === 'barracks' || existingEntry.type === 'market')) {
                existingEntry.town = 'staking_nfts';
                existingEntry.townName = 'Staking NFTs';
            }
            // Always preserve original resources and type
            if (land.yieldType) existingEntry.yieldType = land.yieldType;
            if (land.resources) existingEntry.resources = land.resources;
            if (land.image) existingEntry.image = land.image;
            if (!existingEntry.landData) {
                existingEntry.landData = {};
            }
            existingEntry.landData.seller = user.username || 'Player';
        } else {
            // This is a new minted land from Town - create new entry with land/common defaults
            const yieldTypeImages = {
                Wood: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?fit=crop&w=400&q=80',
                Stone: 'https://images.unsplash.com/photo-1465101178521-c1a9136a3b99?fit=crop&w=400&q=80',
                Metals: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?fit=crop&w=400&q=80',
                Cloth: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?fit=crop&w=400&q=80',
                Leather: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?fit=crop&w=400&q=80',
                Electricity: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?fit=crop&w=400&q=80'
            };
            const imageUrl = land.image || yieldTypeImages[land.yieldType] || yieldTypeImages['Wood'];
            
            LAND_DATABASE[land.landId] = {
                id: land.landId,
                name: `Land #${land.landId.slice(-8)}`,
                town: 'lands',
                townName: 'Lands',
                type: 'land',
                rarity: 'common',
                price: price,
                priceUSD: price * 1700,
                image: imageUrl,
                description: `A Land NFT minted from Town. This common land offers basic resources and building opportunities.`,
                owner: null,
                forSale: true,
                auction: false,
                yieldType: land.yieldType || null,
                stats: {
                    yield: 'Land: 50/day',
                    size: '5 acres',
                    powerRequired: 2,
                    buildable: true
                },
                resources: ['wood', 'stone'],
                coordinates: { x: 100, y: 150 },
                features: ['Land NFT', 'Minted from Town', 'Tradeable', 'Basic Resources'],
                lastSold: null,
                views: 0,
                favorites: 0,
                dateAdded: new Date().toISOString(),
                landData: {
                    fromTown: land.fromTown,
                    mintedAt: land.mintedAt,
                    seller: user.username || 'Player'
                }
            };
        }
        
        // Save LAND_DATABASE to localStorage
        localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
    }
    
    const currencyDisplay = priceCurrency === 'game_tokens' ? 'GT' : 'ETH';
    const categoryDisplay = priceCurrency === 'game_tokens' ? 'Staking NFTs' : 'Lands';
    alert(`NFT listed for sale at ${price} ${currencyDisplay}! It will now appear in the "${categoryDisplay}" dropdown on the main page.`);
    
    // Remove from user's portfolio
    user.portfolio.individualLands = user.portfolio.individualLands.filter(l => l.landId !== land.landId);
    
    // Save user data to localStorage
    if (typeof accountManager !== 'undefined') {
        accountManager.saveUsers();
        // Don't save portfolio separately - single source of truth is gameUsers
    }
    
    // Update dashboard
    if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
        investmentDashboard.updateDashboard({ user });
    }
    
    // Refresh main page if the landSeaApp is available
    if (typeof window.landSeaApp !== 'undefined' && typeof window.landSeaApp.applyFiltersAndRender === 'function') {
        window.landSeaApp.applyFiltersAndRender();
    }
}

// Show modal to sell Province NFT
function showSellProvinceModal(prov, user) {
    // Remove existing modal if present
    const existing = document.getElementById('sellProvinceModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'sellProvinceModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10020';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Sell Province NFT</h3>
            <p>ID: <b>${prov.provinceId}</b></p>
            <label for="sellPriceInput">Set your price (ETH):</label>
            <input id="sellPriceInput" type="number" min="0.0001" step="0.0001" style="width:100%;padding:8px;margin:8px 0 16px 0;" />
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="sellProvinceCancelBtn" style="padding:8px 16px;">Cancel</button>
                <button id="sellProvinceConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">List for Sale</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('sellProvinceCancelBtn').onclick = () => modal.remove();
    document.getElementById('sellProvinceConfirmBtn').onclick = () => {
        const price = parseFloat(document.getElementById('sellPriceInput').value);
        if (!price || price <= 0) {
            alert('Please enter a valid price.');
            return;
        }
        listProvinceForSale(prov, user, price);
        modal.remove();
    };
}

// List Province NFT for sale (adds to main page marketplace)
function listProvinceForSale(prov, user, price) {
    // Add Province NFT to the main LAND_DATABASE so it appears on the main page
    if (typeof LAND_DATABASE !== 'undefined') {
        LAND_DATABASE[prov.provinceId] = {
            id: prov.provinceId,
            name: `Province #${prov.provinceId.slice(-8)}`,
            town: 'provinces',
            townName: 'Provinces',
            type: 'province',
            rarity: 'rare',
            price: price,
            priceUSD: price * 1700, // ETH to USD conversion
            image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
            description: `A Province NFT minted from ${prov.fromLand}. This rare province land offers unique opportunities for expansion and resource generation.`,
            owner: null,
            forSale: true,
            auction: false,
            stats: {
                yield: 'Province: 500/day',
                size: '50 acres',
                powerRequired: 10,
                buildable: true
            },
            resources: ['gold', 'stone', 'wood'],
            coordinates: { x: 150, y: 250 },
            features: ['Province NFT', 'Minted from Country', 'Tradeable', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: new Date().toISOString(),
            provinceData: {
                fromLand: prov.fromLand,
                mintedAt: prov.mintedAt,
                seller: user.username || 'Player'
            }
        };
        
        // Save LAND_DATABASE to localStorage
        localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
    }
    
    alert(`Province NFT listed for sale at ${price} ETH! It will now appear in the Provinces dropdown on the main page.`);
    
    // Remove from user's portfolio
    user.portfolio.provinceNFTs = user.portfolio.provinceNFTs.filter(p => p.provinceId !== prov.provinceId);
    
    // Save user data to localStorage
    if (typeof accountManager !== 'undefined') {
        accountManager.saveUsers();
        // Don't save portfolio separately - single source of truth is gameUsers
    }
    
    // Update dashboard
    if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
        investmentDashboard.updateDashboard({ user });
    }
    
    // Refresh main page if the landSeaApp is available
    if (typeof window.landSeaApp !== 'undefined' && typeof window.landSeaApp.applyFiltersAndRender === 'function') {
        window.landSeaApp.applyFiltersAndRender();
    }
}

// Show modal to mint Provinces from Country NFT
function showMintProvincesModal(country, user, cardElement) {
    const existing = document.getElementById('mintProvincesModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'mintProvincesModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10010';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Mint Provinces NFT</h3>
            <p>This Country NFT will mint exactly <b>5 Provinces</b>.</p>
            <div style="margin-bottom:8px;font-size:0.95em;color:#444;">
                <b>Provinces to mint:</b> 5
            </div>
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="mintProvincesCancelBtn" style="padding:8px 16px;cursor:pointer;">Cancel</button>
                <button id="mintProvincesConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;cursor:pointer;">Mint 5 Provinces</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('mintProvincesCancelBtn').onclick = () => modal.remove();
    document.getElementById('mintProvincesConfirmBtn').onclick = () => {
        const qty = 5;
        
        // Initialize provinceNFTs array if it doesn't exist
        if (!user.portfolio.provinceNFTs) user.portfolio.provinceNFTs = [];
        
        // Mint 5 Province NFTs
        for (let i = 0; i < qty; i++) {
            const provinceId = 'province_' + Math.random().toString(36).substr(2, 6) + '_' + Date.now() + '_' + i;
            const province = {
                provinceId: provinceId,
                fromLand: country.landId,
                mintedAt: new Date().toISOString()
            };
            user.portfolio.provinceNFTs.push(province);
        }
        
        // Remove Country NFT from portfolio
        user.portfolio.individualLands = user.portfolio.individualLands.filter(l => l.landId !== country.landId);
        
        // Save to localStorage
        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
            // Don't save portfolio separately - single source of truth is gameUsers
            // Don't call updateDashboard here - saveUsers() triggers userDataUpdated event which updates dashboard
        }
        
        // Remove card if provided
        if (cardElement && cardElement.parentNode) {
            cardElement.parentNode.removeChild(cardElement);
        }
        
        modal.remove();
        alert(`Successfully minted ${qty} Province NFTs! Country NFT destroyed. They are now in your dashboard.`);
    };
}

// Show modal to mint Towns from Province NFTs
function showMintTownsModal(provinces, user, cardElement) {
    const existing = document.getElementById('mintTownsModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'mintTownsModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10010';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Mint Towns NFT</h3>
            <p>This Province NFT will mint exactly <b>5 Towns</b>.</p>
            <div style="margin-bottom:8px;font-size:0.95em;color:#444;">
                <b>Towns to mint:</b> 5
            </div>
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="mintTownsCancelBtn" style="padding:8px 16px;cursor:pointer;">Cancel</button>
                <button id="mintTownsConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;cursor:pointer;">Mint 5 Towns</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('mintTownsCancelBtn').onclick = () => modal.remove();
    document.getElementById('mintTownsConfirmBtn').onclick = () => {
        const qty = 5;
        const province = provinces[0]; // Get the first province
        
        // Initialize townNFTs array if it doesn't exist
        if (!user.portfolio.townNFTs) user.portfolio.townNFTs = [];
        
        // Mint 5 Town NFTs
        for (let i = 0; i < qty; i++) {
            const townId = 'town_' + Math.random().toString(36).substr(2, 6) + '_' + Date.now() + '_' + i;
            const town = {
                townId: townId,
                fromProvince: province.provinceId,
                mintedAt: new Date().toISOString()
            };
            user.portfolio.townNFTs.push(town);
        }
        
        // Remove Province NFT from portfolio
        if (user.portfolio.provinceNFTs) {
            user.portfolio.provinceNFTs = user.portfolio.provinceNFTs.filter(p => p.provinceId !== province.provinceId);
        }
        
        // Save to localStorage
        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
            // Don't call updateDashboard here - saveUsers() triggers userDataUpdated event which updates dashboard
        }
        
        // Remove card if provided
        if (cardElement && cardElement.parentNode) {
            cardElement.parentNode.removeChild(cardElement);
        }
        
        modal.remove();
        alert(`Successfully minted ${qty} Town NFTs! Province NFT destroyed. They are now in your dashboard.`);
    };
}

// Show modal to sell Country NFT
function showSellCountryModal(country, user) {
    const existing = document.getElementById('sellCountryModal');
    if (existing) existing.remove();

    const countryName = country.name || (LAND_DATABASE && LAND_DATABASE[country.landId] ? LAND_DATABASE[country.landId].name : `Country #${country.landId.slice(-8)}`);

    const modal = document.createElement('div');
    modal.id = 'sellCountryModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10020';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Sell Country NFT</h3>
            <p><b>${countryName}</b></p>
            <label for="sellCountryPriceInput">Set your price (ETH):</label>
            <input id="sellCountryPriceInput" type="number" min="0.0001" step="0.0001" style="width:100%;padding:8px;margin:8px 0 16px 0;" />
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="sellCountryCancelBtn" style="padding:8px 16px;">Cancel</button>
                <button id="sellCountryConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">List for Sale</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('sellCountryCancelBtn').onclick = () => modal.remove();
    document.getElementById('sellCountryConfirmBtn').onclick = () => {
        const price = parseFloat(document.getElementById('sellCountryPriceInput').value);
        if (!price || price <= 0) {
            alert('Please enter a valid price.');
            return;
        }
        listCountryForSale(country, user, price);
        modal.remove();
    };
}

// List Country NFT for sale
function listCountryForSale(country, user, price) {
    if (typeof LAND_DATABASE !== 'undefined') {
        // Get existing data or create new
        const existingData = LAND_DATABASE[country.landId] || {};
        
        LAND_DATABASE[country.landId] = {
            ...existingData,
            id: country.landId,
            name: country.name || existingData.name || `Country #${country.landId.slice(-8)}`,
            town: 'country',
            townName: 'Country',
            type: 'country',
            price: price,
            priceUSD: price * 1700,
            image: country.image || existingData.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
            description: existingData.description || `A Country NFT. Can mint Province NFTs.`,
            owner: null,
            forSale: true,
            auction: false,
            stats: existingData.stats || {
                yield: 'Country: 1000/day',
                size: '100 acres',
                powerRequired: 20,
                buildable: true
            },
            resources: existingData.resources || ['gold', 'diamond', 'stone'],
            coordinates: existingData.coordinates || { x: 200, y: 350 },
            features: existingData.features || ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: existingData.views || 0,
            favorites: existingData.favorites || 0,
            dateAdded: existingData.dateAdded || new Date().toISOString()
        };
        
        localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
    }
    
    alert(`Country NFT listed for sale at ${price} ETH! It will now appear in the Country dropdown on the main page.`);
    
    // Remove from user's portfolio
    user.portfolio.individualLands = user.portfolio.individualLands.filter(l => l.landId !== country.landId);
    
    // Save user data
    if (typeof accountManager !== 'undefined') {
        accountManager.saveUsers();
        // Don't save portfolio separately - single source of truth is gameUsers
    }
    
    // Update dashboard
    if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
        investmentDashboard.updateDashboard({ user });
    }
    
    // Refresh main page
    if (typeof window.landSeaApp !== 'undefined' && typeof window.landSeaApp.applyFiltersAndRender === 'function') {
        window.landSeaApp.applyFiltersAndRender();
    }
}

// Show modal to sell Land NFT (minted from Town)
function showSellLandNFTModal(land, user) {
    const existing = document.getElementById('sellLandNFTModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'sellLandNFTModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10020';
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Sell Land NFT</h3>
            <p>Land #<b>${land.landId.slice(-8)}</b></p>
            <label for="sellLandNFTPriceInput">Set your price (ETH):</label>
            <input id="sellLandNFTPriceInput" type="number" min="0.0001" step="0.0001" style="width:100%;padding:8px;margin:8px 0 16px 0;" />
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="sellLandNFTCancelBtn" style="padding:8px 16px;">Cancel</button>
                <button id="sellLandNFTConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">List for Sale</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('sellLandNFTCancelBtn').onclick = () => modal.remove();
    document.getElementById('sellLandNFTConfirmBtn').onclick = () => {
        const price = parseFloat(document.getElementById('sellLandNFTPriceInput').value);
        if (!price || price <= 0) {
            alert('Please enter a valid price.');
            return;
        }
        listLandNFTForSale(land, user, price);
        modal.remove();
    };
}

// List Land NFT for sale
function listLandNFTForSale(land, user, price) {
    if (typeof LAND_DATABASE !== 'undefined') {
        LAND_DATABASE[land.landId] = {
            id: land.landId,
            name: `Land #${land.landId.slice(-8)}`,
            town: 'lands',
            townName: 'Lands',
            type: 'land',
            price: price,
            priceUSD: price * 1700,
            image: land.image || 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop',
            description: `A Land NFT minted from Town #${land.fromTown.slice(-8)}. Ready for building and development.`,
            owner: null,
            forSale: true,
            auction: false,
            stats: {
                yield: 'Land: 50/day',
                size: '2 acres',
                powerRequired: 0,
                buildable: true
            },
            resources: ['wood', 'stone'],
            coordinates: { x: 300, y: 400 },
            features: ['Land NFT', 'Buildable', 'Resource Production'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: new Date().toISOString()
        };
        
        localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
    }
    
    alert(`Land NFT listed for sale at ${price} ETH! It will now appear in the Lands dropdown on the main page.`);
    
    // Remove from user's portfolio
    user.portfolio.individualLands = user.portfolio.individualLands.filter(l => l.landId !== land.landId);
    
    // Save user data
    if (typeof accountManager !== 'undefined') {
        accountManager.saveUsers();
        // Don't save portfolio separately - single source of truth is gameUsers
    }
    
    // Update dashboard
    if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
        investmentDashboard.updateDashboard({ user });
    }
    
    // Refresh main page
    if (typeof window.landSeaApp !== 'undefined' && typeof window.landSeaApp.applyFiltersAndRender === 'function') {
        window.landSeaApp.applyFiltersAndRender();
    }
}

                            // Individual Lands (render as land cards, clickable for mint)
                            if (user.portfolio.individualLands && user.portfolio.individualLands.length > 0) {
                                console.log(`[${renderTimestamp}] 🔄 Processing individualLands section 3 (Final Tier Lands)`);
                                user.portfolio.individualLands.forEach(land => {
                                    console.log(`[${renderTimestamp}] 🔍 Checking land:`, land.landId?.slice(-10), 'type:', land.type, 'fromTown:', !!land.fromTown);
                                    // Skip country NFTs and minted_land - they are already rendered above
                                    if (land.type === 'country' || land.type === 'minted_land') {
                                        console.log(`[${renderTimestamp}] ⏭️ SKIPPING (already rendered):`, land.type);
                                        return;
                                    }
                                    
                                    // Check if this land was minted from a Town (final tier) OR was purchased (has purchasePrice)
                                    const isFinalTierLand = land.fromTown !== undefined || land.purchasePrice !== undefined;
                                    
                                    if (isFinalTierLand) {
                                        // Check if land is already staking OR if it's a purchased NFT (treat all purchased NFTs as staking)
                                        const isStaking = land.isStaking === true || land.purchasePrice !== undefined;
                                        const isPurchasedNFT = land.purchasePrice !== undefined;
                                        
                                        const card = document.createElement('div');
                                        card.className = 'dashboard-land-card';
                                        card.style.marginBottom = '16px';
                                        
                                        // Get image from land or from LAND_DATABASE
                                        let landImage = land.image;
                                        if (!landImage && typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[land.landId]) {
                                            landImage = LAND_DATABASE[land.landId].image;
                                        }
                                        if (!landImage) {
                                            landImage = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=300&fit=crop';
                                        }
                                        
                                        if (!isStaking && !isPurchasedNFT) {
                                            // Not staking yet - show Activate Staking button (for minted lands only, as purchased NFTs are always staking)
                                            // Get NFT data from LAND_DATABASE for proper display
                                            let nftData = land;
                                            if (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[land.landId]) {
                                                nftData = LAND_DATABASE[land.landId];
                                            }
                                            
                                            const displayName = land.name || nftData.name || `NFT #${land.landId.slice(-8)}`;
                                            const nftType = land.type || nftData.type || 'land';
                                            const rarity = land.rarity || nftData.rarity || 'common';
                                            const origin = land.fromTown ? 'Minted from Town' : (land.purchasePrice ? 'Purchased' : 'Unknown');
                                            
                                            // Use map-style NFT card structure
                                            card.className = 'nft-detail-card nft-owned';
                                            card.style.marginBottom = '16px';
                                            card.style.position = 'relative';
                                            
                                            card.innerHTML = `
                                                <div class="nft-state-badge">✓ OWNED</div>
                                                <div class="nft-preview">
                                                    <img src="${landImage}" alt="${displayName}" loading="lazy">
                                                </div>
                                                <div class="nft-detail-info">
                                                    <h5>${displayName}</h5>
                                                    <div class="nft-type-badge">${nftType.replace(/_/g, ' ')}</div>
                                                    <div class="nft-rarity rarity-${rarity}">${rarity}</div>
                                                    ${land.purchasePrice ? `<div class="nft-price">${land.purchasePrice.toLocaleString()} GT</div>` : ''}
                                                    <div style="font-size: 0.7rem; color: #999; margin-top: 4px;">${origin}</div>
                                                </div>
                                            `;
                                            
                                            // Add Activate Staking button
                                            const mintBtn = document.createElement('button');
                                            mintBtn.className = 'dashboard-mint-btn';
                                            mintBtn.style.marginTop = '8px';
                                            mintBtn.style.width = '100%';
                                            mintBtn.innerHTML = '<i class="fas fa-coins"></i> Activate Staking';
                                            mintBtn.onclick = (e) => {
                                                e.stopPropagation();
                                                showActivateStakingModal(land, user);
                                            };
                                            card.appendChild(mintBtn);
                                        }

                                        // Only append and add sell button if card was actually rendered (not a purchased NFT)
                                        if (!isStaking && !isPurchasedNFT) {
                                            // Add Sell button
                                            const sellBtn = document.createElement('button');
                                            sellBtn.className = 'dashboard-resell-btn';
                                            sellBtn.style.padding = '4px 8px';
                                            sellBtn.style.fontSize = '0.82rem';
                                            sellBtn.style.borderRadius = '5px';
                                            sellBtn.innerHTML = '<i class="fas fa-tag"></i> Sell';
                                            sellBtn.onclick = (e) => {
                                                e.stopPropagation();
                                                showSellLandModal(land, user);
                                            };
                                            card.appendChild(sellBtn);
                                            container.appendChild(card);
                                        }
                                    } else {
                                        // This is a Country/Province land that can be minted - render as simplified LandCard with Mint button
                                        if (typeof LAND_DATABASE === 'undefined') {
                                            console.error('LAND_DATABASE is not defined in dashboard context');
                                            container.innerHTML += '<div style="color:red">LAND_DATABASE missing</div>';
                                            return;
                                        }
                                        if (typeof LandCard === 'undefined') {
                                            console.error('LandCard is not defined in dashboard context');
                                            container.innerHTML += '<div style="color:red">LandCard missing</div>';
                                            return;
                                        }
                                        
                                        const landData = LAND_DATABASE[land.landId];
                                        if (!landData) {
                                            console.warn('No landData for', land.landId);
                                            return;
                                        }
                                        try {
                                            const card = new LandCard(landData);
                                            const cardElement = card.render();
                                            cardElement.classList.add('dashboard-land-card');
                                            cardElement.style.cursor = 'pointer';
                                            
                                            // Add mint button
                                            const mintBtn = document.createElement('button');
                                            mintBtn.className = 'dashboard-mint-btn';
                                            mintBtn.innerHTML = '<i class="fas fa-coins"></i> Mint';
                                            mintBtn.onclick = (e) => {
                                                e.stopPropagation();
                                                // Check if this is a Province land (should mint Towns) or Country land (should mint Provinces)
                                                if (landData.type === 'province') {
                                                    // Province → Mint Towns
                                                    showMintTownsModal([{ provinceId: land.landId, fromLand: landData.name }], accountManager.currentUser, cardElement);
                                                } else if (landData.type === 'town') {
                                                    // Town → Mint Lands
                                                    showMintLandsModal({ townId: land.landId, fromProvince: landData.fromProvince || landData.fromLand }, accountManager.currentUser, cardElement);
                                                } else {
                                                    // Country → Mint Provinces
                                                    showMintModal(land, cardElement);
                                                }
                                            };
                                            cardElement.appendChild(mintBtn);
                                            
                                            // Add sell button
                                            const sellBtn = document.createElement('button');
                                            sellBtn.className = 'dashboard-resell-btn';
                                            sellBtn.innerHTML = '<i class="fas fa-tag"></i> Sell';
                                            sellBtn.onclick = (e) => {
                                                e.stopPropagation();
                                                // Determine which sell modal to show based on type
                                                if (landData.type === 'province') {
                                                    showSellProvinceModal({ provinceId: land.landId, fromLand: landData.name }, user);
                                                } else if (landData.type === 'town') {
                                                    showSellTownModal({ townId: land.landId, fromProvince: landData.fromProvince || landData.fromLand }, user);
                                                } else {
                                                    // For country type, create a generic sell modal
                                                    showSellLandModal(land, user);
                                                }
                                            };
                                            cardElement.appendChild(sellBtn);
                                            
                                            // Make card clickable for details
                                            cardElement.onclick = () => {
                                                card.showLandDetails();
                                            };
                                            container.appendChild(cardElement);
                                        } catch (e) {
                                            console.error('Error rendering LandCard for', land.landId, e);
                                        }
                                    }
                                });
                            }
                            if (container.innerHTML === '') {
                                container.innerHTML = '<p class="no-items">No NFTs owned yet.</p>';
                            }
                            console.log(`🏁 ===== renderOwnedNFTs END [${renderTimestamp}] - Final count: ${container.children.length} children =====`);
                        }

    renderOwnedBuildings(user) {
        const container = document.getElementById('ownedBuildings');
        if (!container) return;
        container.innerHTML = '';
        const buildings = user?.portfolio?.buildings || [];
        // Calculate total power from building bonuses
        let totalPower = 0;
        buildings.forEach(b => {
            const match = b.bonus && b.bonus.match(/\+(\d+)\s*Power/i);
            if (match) totalPower += parseInt(match[1]);
        });
        // Move total power display to the right of the Buildings Owned header
        const header = document.querySelector('#buildingsTabContent .buildings-section h4');
        if (header) {
            let powerSpan = header.querySelector('.dashboard-total-power');
            if (!powerSpan) {
                powerSpan = document.createElement('span');
                powerSpan.className = 'dashboard-total-power';
                powerSpan.style.marginLeft = '18px';
                powerSpan.style.fontSize = '1.15rem';
                powerSpan.style.color = '#22c55e';
                powerSpan.style.fontWeight = 'bold';
                powerSpan.innerHTML = `<i class=\"fas fa-bolt\"></i> Total Power: ${totalPower}`;
                header.appendChild(powerSpan);
            } else {
                powerSpan.innerHTML = `<i class=\"fas fa-bolt\"></i> Total Power: ${totalPower}`;
            }
        }
        if (buildings.length === 0) {
            container.innerHTML += '<div style="color:#888; font-size:1.1rem;">No buildings owned yet.</div>';
            return;
        }
        buildings.forEach(building => {
            container.innerHTML += `
                <div class="building-card" style="background: #fff; border-radius: 14px; box-shadow: 0 2px 8px #0001; padding: 20px 16px; min-width: 180px; display: flex; flex-direction: column; align-items: flex-start; gap: 10px;">
                    <span style="font-size: 2.5rem;">🏠</span>
                    <span style="font-size: 1.15rem; color: #222; font-weight: 600;">${building.type}</span>
                    <span style="font-size: 1rem; color: #555;">Location: ${building.location}</span>
                    <span style="font-size: 1rem; color: #22c55e;">Bonus: ${building.bonus}</span>
                    <span style="font-size: 0.95rem; color: #888;">Built: ${new Date(building.builtAt).toLocaleString()}</span>
                </div>
            `;
        });
    }

    renderPlayerBonuses(user) {
        const container = document.getElementById('playerBonuses');
        if (!container) return;
        container.innerHTML = '';
        const buildings = user?.portfolio?.buildings || [];
        if (buildings.length === 0) {
            container.innerHTML = '<div style="color:#888; font-size:1.1rem;">No bonuses yet. Build something to earn bonuses!</div>';
            return;
        }
        let totalPower = 0;
        buildings.forEach(b => {
            const match = b.bonus.match(/\+(\d+)\s*Power/i);
            if (match) totalPower += parseInt(match[1]);
        });
        container.innerHTML = `
            <div style="background: #fff; border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 2px 8px #0001;">
                <h5 style="margin-bottom: 12px; color: #333; font-size: 1.2rem;">Total Power Bonus: <span style="color: #22c55e; font-weight: bold;">+${totalPower}</span></h5>
            </div>
            <div style="background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px #0001;">
                <h5 style="margin-bottom: 12px; color: #333; font-size: 1.1rem;">Buildings:</h5>
                ${buildings.map(b => `<div style='margin-bottom:8px; padding: 8px; background: #f8f9fa; border-radius: 6px;'>🏠 <b>${b.type}</b> (${b.location}): <span style='color:#22c55e;'>${b.bonus}</span></div>`).join('')}
            </div>
        `;
    }

    showDashboardMain() {
        document.getElementById('dashboardMain').classList.remove('hidden');
        document.getElementById('notLoggedInSection').classList.add('hidden');
    }

    showAuthSection() {
        document.getElementById('dashboardMain').classList.add('hidden');
        document.getElementById('notLoggedInSection').classList.remove('hidden');
    }
}

// Function to activate staking on Land NFT with resource selection
function showActivateStakingModal(land, user) {
    // Remove existing modal if present
    const existing = document.getElementById('activateStakingModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'activateStakingModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10010';
    
    modal.innerHTML = `
        <div id="activateStakingModalContent" style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Activate Land Staking</h3>
            <p>Choose which resource type to stake and earn 15/sec!</p>
            
            <label for="stakingResourceType" style="display:block;margin-bottom:6px;font-weight:600;">Select Resource Type:</label>
            <select id="stakingResourceType" style="width:100%;padding:8px 4px;margin-bottom:16px;">
                <option value="Wood">Wood</option>
                <option value="Stone">Stone</option>
                <option value="Metals">Metals</option>
                <option value="Cloth">Cloth</option>
                <option value="Leather">Leather</option>
                <option value="Electricity">Electricity</option>
            </select>
            
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="activateStakingCancelBtn" style="padding:8px 16px;">Cancel</button>
                <button id="activateStakingConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">Activate Staking</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Close modal when clicking background
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    };

    document.getElementById('activateStakingCancelBtn').onclick = () => modal.remove();
    document.getElementById('activateStakingConfirmBtn').onclick = () => {
        const stakingResourceType = document.getElementById('stakingResourceType').value;
        
        // Activate staking on the land
        land.isStaking = true;
        land.yieldType = stakingResourceType;
        land.yieldPerSecond = 15;
        land.lastCollected = Date.now();
        land.uncollectedYield = 0;
        
        // Update the image based on new resource type
        const yieldTypeImages = {
            Wood: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stump.svg',
            Stone: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stone-pile.svg',
            Metals: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/ingot.svg',
            Cloth: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/clothes.svg',
            Leather: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/leather-boot.svg',
            Electricity: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/lightning-bolt.svg'
        };
        land.image = yieldTypeImages[stakingResourceType] || yieldTypeImages['Wood'];
        
        // Save to account manager
        if (typeof accountManager !== 'undefined' && typeof accountManager.saveUsers === 'function') {
            accountManager.saveUsers();
            // Don't save portfolio separately - single source of truth is gameUsers
        }
        
        // Update dashboard
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user });
        }
        
        modal.remove();
        alert(`Staking activated! Your land is now earning ${stakingResourceType} at 15/sec.`);
    };
}

// Function to show wrap to staking modal for regular Land NFTs
function showWrapToStakingModal(land, user) {
    // Remove existing modal if present
    const existing = document.getElementById('wrapToStakingModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'wrapToStakingModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10010';
    
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Wrap Land to Staking NFT</h3>
            <p>Convert your Land NFT into a Wrapped_NFT_Land for enhanced staking!</p>
            <p>Current yield: <b>10/sec</b> → Enhanced yield: <b>15/sec</b></p>
            
            <label for="stakingResourceType" style="display:block;margin-bottom:6px;font-weight:600;">Choose Staking Resource Type:</label>
            <select id="stakingResourceType" style="width:100%;padding:8px 4px;margin-bottom:16px;">
                <option value="Wood" ${land.yieldType === 'Wood' ? 'selected' : ''}>Wood</option>
                <option value="Stone" ${land.yieldType === 'Stone' ? 'selected' : ''}>Stone</option>
                <option value="Metals" ${land.yieldType === 'Metals' ? 'selected' : ''}>Metals</option>
                <option value="Cloth" ${land.yieldType === 'Cloth' ? 'selected' : ''}>Cloth</option>
                <option value="Leather" ${land.yieldType === 'Leather' ? 'selected' : ''}>Leather</option>
                <option value="Electricity" ${land.yieldType === 'Electricity' ? 'selected' : ''}>Electricity ⚡</option>
            </select>
            
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="wrapCancelBtn" style="padding:8px 16px;cursor:pointer;">Cancel</button>
                <button id="wrapConfirmBtn" style="padding:8px 16px;background:#8b5cf6;color:#fff;border:none;border-radius:4px;cursor:pointer;">Wrap to Staking</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);

    document.getElementById('wrapCancelBtn').onclick = () => modal.remove();
    document.getElementById('wrapConfirmBtn').onclick = () => {
        const stakingResourceType = document.getElementById('stakingResourceType').value;
        
        // Convert the regular land to wrapped land
        land.isWrapped = true;
        land.yieldPerSecond = 15; // Enhanced yield
        land.stakingResourceType = stakingResourceType;
        land.yieldType = stakingResourceType;
        
        // Update the image based on new resource type
        const yieldTypeImages = {
            Wood: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stump.svg',
            Stone: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stone-pile.svg',
            Metals: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/ingot.svg',
            Cloth: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/clothes.svg',
            Leather: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/leather-boot.svg',
            Electricity: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/lightning-bolt.svg'
        };
        land.image = yieldTypeImages[stakingResourceType] || yieldTypeImages['Wood'];
        
        // Save to account manager
        if (typeof accountManager !== 'undefined' && typeof accountManager.saveUsers === 'function') {
            accountManager.saveUsers();
            // Don't save portfolio separately - single source of truth is gameUsers
        }
        
        // Update dashboard
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user });
        }
        
        modal.remove();
        alert(`Land successfully wrapped! Now earning ${stakingResourceType} at 15/sec (enhanced yield).`);
    };
}

// Function to show change resource modal for Wrapped_NFT_Lands
function showChangeResourceModal(land, user) {
    // Remove existing modal if present
    const existing = document.getElementById('changeResourceModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'changeResourceModal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100vw';
    modal.style.height = '100vh';
    modal.style.background = 'rgba(0,0,0,0.5)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '10010';
    
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:320px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3>Change Staking Resource</h3>
            <p>Current staking resource: <b>${land.yieldType}</b></p>
            <p>Choose a new resource type to stake:</p>
            
            <label for="newResourceType" style="display:block;margin-bottom:6px;font-weight:600;">New Resource Type:</label>
            <select id="newResourceType" style="width:100%;padding:8px 4px;margin-bottom:16px;">
                <option value="Wood" ${land.yieldType === 'Wood' ? 'selected' : ''}>Wood</option>
                <option value="Stone" ${land.yieldType === 'Stone' ? 'selected' : ''}>Stone</option>
                <option value="Metals" ${land.yieldType === 'Metals' ? 'selected' : ''}>Metals</option>
                <option value="Cloth" ${land.yieldType === 'Cloth' ? 'selected' : ''}>Cloth</option>
                <option value="Leather" ${land.yieldType === 'Leather' ? 'selected' : ''}>Leather</option>
                <option value="Electricity" ${land.yieldType === 'Electricity' ? 'selected' : ''}>Electricity ⚡</option>
            </select>
            
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="changeResourceCancelBtn" style="padding:8px 16px;cursor:pointer;">Cancel</button>
                <button id="changeResourceConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;cursor:pointer;">Change Resource</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);

    document.getElementById('changeResourceCancelBtn').onclick = () => modal.remove();
    document.getElementById('changeResourceConfirmBtn').onclick = () => {
        const newResourceType = document.getElementById('newResourceType').value;
        
        // Update the land's resource type
        land.yieldType = newResourceType;
        land.stakingResourceType = newResourceType;
        
        // Update the image based on new resource type
        const yieldTypeImages = {
            Wood: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stump.svg',
            Stone: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stone-pile.svg',
            Metals: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/ingot.svg',
            Cloth: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/clothes.svg',
            Leather: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/leather-boot.svg',
            Electricity: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/lightning-bolt.svg'
        };
        land.image = yieldTypeImages[newResourceType] || yieldTypeImages['Wood'];
        
        // Save to account manager
        if (typeof accountManager !== 'undefined' && typeof accountManager.saveUsers === 'function') {
            accountManager.saveUsers();
            // Don't save portfolio separately - single source of truth is gameUsers
        }
        
        // Update dashboard
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user });
        }
        
        modal.remove();
        alert(`Staking resource changed to ${newResourceType}! Your Wrapped_NFT_Land will now generate ${newResourceType} at 15/sec.`);
    };
}

// Show deposit modal - deposits from playerInventory to town storage (Resource Management)
function showDepositModal(townId) {
    const user = accountManager.currentUser;
    if (!user) {
        alert('You must be logged in.');
        return;
    }
    
    // Check if player is at the town
    const currentLocation = typeof locationManager !== 'undefined' ? locationManager.currentLocation : 'central_castle';
    if (currentLocation !== townId) {
        // Show error with travel option
        const townName = townId.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const result = confirm(`You need to be at ${townName} to deposit.\n\nTravel to ${townName}?`);
        if (result && typeof locationManager !== 'undefined') {
            locationManager.setLocation(townId);
            alert(`You have traveled to ${townName}. You can now deposit resources.`);
            return;
        }
        return;
    }
    
    // Get player inventory (what player is carrying - NOT the town storage)
    const inventory = user.playerInventory || {};
    const inventoryKeys = Object.keys(inventory).filter(k => inventory[k] > 0);
    
    if (inventoryKeys.length === 0) {
        alert('Your inventory is empty. Collect resources from your lands first!');
        return;
    }
    
    // Get town storage capacity (includes warehouse bonuses)
    const capacity = typeof getLocationStorageCapacity !== 'undefined' 
        ? getLocationStorageCapacity(townId, user) 
        : 100;
    
    // Create modal
    const existing = document.getElementById('depositModal');
    if (existing) existing.remove();
    
    const modal = document.createElement('div');
    modal.id = 'depositModal';
    modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10020;';
    
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:400px;max-width:90vw;max-height:80vh;overflow-y:auto;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-bottom:16px;">Deposit Resources to ${townId.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h3>
            <p style="color:#666;margin-bottom:16px;">Storage Capacity: ${capacity} per resource</p>
            
            <div style="margin-bottom:16px;">
                <label for="depositResourceSelect" style="display:block;margin-bottom:8px;font-weight:600;">Select Resource:</label>
                <select id="depositResourceSelect" style="width:100%;padding:8px;border-radius:4px;border:1px solid #ddd;">
                    ${inventoryKeys.map(key => {
                        const displayName = key.replace(/_t(\d+)/, ' T$1').replace(/^\w/, c => c.toUpperCase());
                        return `<option value="${key}">${displayName} (${inventory[key]} available)</option>`;
                    }).join('')}
                </select>
            </div>
            
            <div style="margin-bottom:16px;">
                <label for="depositAmountInput" style="display:block;margin-bottom:8px;font-weight:600;">Amount:</label>
                <input id="depositAmountInput" type="number" min="1" value="1" style="width:100%;padding:8px;border-radius:4px;border:1px solid #ddd;" />
                <div id="depositWarning" style="margin-top:8px;color:#ef4444;font-size:0.9rem;"></div>
            </div>
            
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="depositCancelBtn" style="padding:10px 20px;border:1px solid #ddd;background:#fff;border-radius:6px;cursor:pointer;">Cancel</button>
                <button id="depositConfirmBtn" style="padding:10px 20px;background:#22c55e;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600;">Deposit</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const resourceSelect = document.getElementById('depositResourceSelect');
    const amountInput = document.getElementById('depositAmountInput');
    const warningDiv = document.getElementById('depositWarning');
    
    // Update max amount and warnings
    const updateWarning = () => {
        const selectedResource = resourceSelect.value;
        const amount = parseInt(amountInput.value) || 0;
        const available = inventory[selectedResource] || 0;
        
        // Check current stored amount in user.resources (the main Resource Management display)
        if (!user.resources) user.resources = {};
        const currentStored = user.resources[selectedResource] || 0;
        const spaceLeft = capacity - currentStored;
        
        if (amount > available) {
            warningDiv.textContent = `You only have ${available} ${selectedResource} in inventory.`;
            return false;
        } else if (amount > spaceLeft) {
            warningDiv.textContent = `Storage full! Only ${spaceLeft} space left (${currentStored}/${capacity} used).`;
            return false;
        } else {
            warningDiv.textContent = `Will deposit ${amount}. Remaining space: ${spaceLeft - amount}`;
            warningDiv.style.color = '#666';
            return true;
        }
    };
    
    resourceSelect.addEventListener('change', updateWarning);
    amountInput.addEventListener('input', updateWarning);
    updateWarning();
    
    document.getElementById('depositCancelBtn').onclick = () => modal.remove();
    document.getElementById('depositConfirmBtn').onclick = () => {
        if (!updateWarning()) {
            alert('Cannot deposit: check the warning message.');
            return;
        }
        
        const selectedResource = resourceSelect.value;
        const amount = parseInt(amountInput.value) || 0;
        
        // Deduct from playerInventory (what player is carrying)
        user.playerInventory[selectedResource] = (user.playerInventory[selectedResource] || 0) - amount;
        if (user.playerInventory[selectedResource] <= 0) {
            delete user.playerInventory[selectedResource];
        }
        
        console.log('[Deposit] Removed from inventory:', selectedResource, amount);
        console.log('[Deposit] Remaining in inventory:', user.playerInventory[selectedResource] || 0);
        
        // Add to user.resources (the main Resource Management display - this is the 5000 wood display)
        if (!user.resources) user.resources = {};
        user.resources[selectedResource] = (user.resources[selectedResource] || 0) + amount;
        
        console.log('[Deposit] Added to Resource Management:', selectedResource, amount);
        console.log('[Deposit] Total in storage:', user.resources[selectedResource]);
        
        // Save
        accountManager.saveUsers();
        console.log('[Deposit] User data saved');
        
        // Update UI - this will update the main resources display
        if (typeof investmentDashboard !== 'undefined') {
            investmentDashboard.updateDashboard({ user });
        }
        
        modal.remove();
        alert(`Successfully deposited ${amount} ${selectedResource} to Resource Management!\n\nNote: Deposited resources are removed from your inventory and stored safely. Withdraw them back to your inventory if you need them for traveling or unlocking locations.`);
    };
}

// Show withdraw modal - withdraws from Resource Management (user.resources) to playerInventory
function showWithdrawModal(townId) {
    console.log('[Withdraw Modal] Opening for town:', townId);
    const user = accountManager.currentUser;
    if (!user) {
        alert('You must be logged in.');
        return;
    }
    
    // Use user.resources (the main Resource Management display - this is the 5000 wood)
    if (!user.resources) user.resources = {};
    const resourceStorage = user.resources;
    console.log('[Withdraw Modal] Available resources:', resourceStorage);
    const storageKeys = Object.keys(resourceStorage).filter(k => k !== 'game_tokens' && k !== 'power' && resourceStorage[k] > 0);
    console.log('[Withdraw Modal] Filtered storage keys:', storageKeys);
    
    if (storageKeys.length === 0) {
        alert('No resources in Resource Management!');
        return;
    }
    
    // Check carry capacity
    const strength = user.stats?.strength || 10;
    const carryCapacity = typeof getCarryCapacity !== 'undefined' ? getCarryCapacity(strength) : 300;
    
    // Calculate current inventory weight
    let currentWeight = 0;
    if (typeof calculateTotalWeight !== 'undefined' && user.playerInventory) {
        currentWeight = calculateTotalWeight(user.playerInventory);
    }
    
    // Create modal
    const existing = document.getElementById('withdrawModal');
    if (existing) existing.remove();
    
    const modal = document.createElement('div');
    modal.id = 'withdrawModal';
    modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10020;';
    
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:400px;max-width:90vw;max-height:80vh;overflow-y:auto;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-bottom:16px;">Withdraw from ${townId.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h3>
            <p style="color:#666;margin-bottom:16px;">Carry Capacity: ${currentWeight}/${carryCapacity}</p>
            
            <div style="margin-bottom:16px;">
                <label for="withdrawResourceSelect" style="display:block;margin-bottom:8px;font-weight:600;">Select Resource:</label>
                <select id="withdrawResourceSelect" style="width:100%;padding:8px;border-radius:4px;border:1px solid #ddd;">
                    ${storageKeys.map(key => {
                        const displayName = key.replace(/_t(\d+)/, ' T$1').replace(/^\w/, c => c.toUpperCase());
                        return `<option value="${key}">${displayName} (${resourceStorage[key]} in storage)</option>`;
                    }).join('')}
                </select>
            </div>
            
            <div style="margin-bottom:16px;">
                <label for="withdrawAmountInput" style="display:block;margin-bottom:8px;font-weight:600;">Amount:</label>
                <input id="withdrawAmountInput" type="number" min="1" value="1" style="width:100%;padding:8px;border-radius:4px;border:1px solid #ddd;" />
                <div id="withdrawWarning" style="margin-top:8px;color:#ef4444;font-size:0.9rem;"></div>
            </div>
            
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="withdrawCancelBtn" style="padding:10px 20px;border:1px solid #ddd;background:#fff;border-radius:6px;cursor:pointer;">Cancel</button>
                <button id="withdrawConfirmBtn" style="padding:10px 20px;background:#ef4444;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600;">Withdraw</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const resourceSelect = document.getElementById('withdrawResourceSelect');
    const amountInput = document.getElementById('withdrawAmountInput');
    const warningDiv = document.getElementById('withdrawWarning');
    
    // Update warnings
    const updateWarning = () => {
        const selectedResource = resourceSelect.value;
        const amount = parseInt(amountInput.value) || 0;
        const available = resourceStorage[selectedResource] || 0;
        
        // Calculate weight of withdrawal
        let withdrawWeight = 0;
        if (typeof RESOURCE_WEIGHTS !== 'undefined') {
            const baseType = selectedResource.replace(/_t\d+$/, '');
            withdrawWeight = (RESOURCE_WEIGHTS[baseType] || 1) * amount;
        } else {
            withdrawWeight = amount; // Fallback
        }
        
        const newWeight = currentWeight + withdrawWeight;
        
        if (amount > available) {
            warningDiv.textContent = `Only ${available} ${selectedResource} available in Resource Management.`;
            return false;
        } else if (newWeight > carryCapacity) {
            const maxCanCarry = Math.floor((carryCapacity - currentWeight) / (withdrawWeight / amount));
            warningDiv.textContent = `Too heavy! You can only carry ${maxCanCarry} more (weight: ${newWeight}/${carryCapacity}).`;
            return false;
        } else {
            warningDiv.textContent = `Will withdraw ${amount}. New weight: ${newWeight}/${carryCapacity}`;
            warningDiv.style.color = '#666';
            return true;
        }
    };
    
    resourceSelect.addEventListener('change', updateWarning);
    amountInput.addEventListener('input', updateWarning);
    updateWarning();
    
    document.getElementById('withdrawCancelBtn').onclick = () => modal.remove();
    document.getElementById('withdrawConfirmBtn').onclick = () => {
        if (!updateWarning()) {
            alert('Cannot withdraw: check the warning message.');
            return;
        }
        
        const selectedResource = resourceSelect.value;
        const amount = parseInt(amountInput.value) || 0;
        
        // Deduct from user.resources (Resource Management - the main display)
        user.resources[selectedResource] -= amount;
        if (user.resources[selectedResource] <= 0) {
            delete user.resources[selectedResource];
        }
        
        console.log('[Withdraw] Removed from Resource Management:', selectedResource, amount);
        console.log('[Withdraw] Remaining in storage:', user.resources[selectedResource] || 0);
        
        // Add to playerInventory (what player is carrying)
        if (!user.playerInventory) user.playerInventory = {};
        user.playerInventory[selectedResource] = (user.playerInventory[selectedResource] || 0) + amount;
        
        console.log('[Withdraw] Added to inventory:', selectedResource, amount);
        console.log('[Withdraw] Total in inventory:', user.playerInventory[selectedResource]);
        
        // Save
        accountManager.saveUsers();
        console.log('[Withdraw] User data saved');
        
        // Update UI
        if (typeof investmentDashboard !== 'undefined') {
            const dropdown = document.getElementById('townResourceDropdown');
            if (dropdown) {
                const updateFunc = window.updateTownResourceListFunc;
                if (updateFunc) updateFunc();
            }
            investmentDashboard.updateDashboard({ user });
        }
        
        modal.remove();
        alert(`Successfully withdrew ${amount} ${selectedResource} to your inventory!\n\nYou can now use these resources for traveling and unlocking locations.`);
    };
}

// Helper function to add background click handler to modals
function addModalBackgroundClickHandler(modal) {
    if (modal && !modal.dataset.clickHandlerAdded) {
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        };
        modal.dataset.clickHandlerAdded = 'true';
    }
}

// Add background click handlers to all existing modals on page
if (typeof document !== 'undefined') {
    // Use MutationObserver to detect when modals are added to the DOM
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1 && node.style && node.style.position === 'fixed' && node.style.zIndex >= '10000') {
                    addModalBackgroundClickHandler(node);
                }
            });
        });
    });
    
    observer.observe(document.body, { childList: true });
}

// Function to show stake modal for minted lands
function showStakeMintedLandModal(land, user) {
    // Remove existing modal if present
    const existing = document.getElementById('stakeMintedLandModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'stakeMintedLandModal';
    modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10020;';
    
    modal.innerHTML = `
        <div style="background:#fff;padding:32px 24px;border-radius:12px;min-width:400px;max-width:90vw;box-shadow:0 2px 16px #0002;">
            <h3 style="margin-bottom:16px;color:#333;">🏗️ Stake Land NFT</h3>
            <p style="color:#666;margin-bottom:20px;">
                Activate staking to start earning resources passively! Your land will generate resources over time.
            </p>
            
            <div style="background:#f3f4f6;padding:16px;border-radius:8px;margin-bottom:20px;">
                <p style="margin:0;color:#666;font-size:0.9rem;">
                    <strong style="color:#333;">Yield Rate:</strong> 10 resources per second<br>
                    <strong style="color:#333;">Land ID:</strong> #${land.landId.slice(-8)}
                </p>
            </div>
            
            <label for="stakingResourceSelect" style="display:block;margin-bottom:8px;font-weight:600;color:#333;">Select Resource to Stake:</label>
            <select id="stakingResourceSelect" style="width:100%;padding:10px;margin-bottom:20px;border:1px solid #ddd;border-radius:6px;font-size:1rem;">
                <option value="Wood">🪵 Wood</option>
                <option value="Stone">🪨 Stone</option>
                <option value="Metals">⚙️ Metals</option>
                <option value="Cloth">🧵 Cloth</option>
                <option value="Leather">🦌 Leather</option>
                <option value="Electricity">⚡ Electricity</option>
            </select>
            
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="stakeModalCancelBtn" style="padding:10px 20px;background:#e5e7eb;border:none;border-radius:6px;cursor:pointer;font-weight:600;">Cancel</button>
                <button id="stakeModalConfirmBtn" style="padding:10px 20px;background:#f59e0b;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600;">Start Staking</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // Close modal when clicking background
    modal.onclick = (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    };

    document.getElementById('stakeModalCancelBtn').onclick = () => modal.remove();
    document.getElementById('stakeModalConfirmBtn').onclick = () => {
        const selectedResource = document.getElementById('stakingResourceSelect').value;
        
        // Activate staking on the land
        land.isStaking = true;
        land.yieldType = selectedResource;
        land.yieldPerSecond = 10; // 10 resources per second
        land.lastCollected = Date.now();
        land.uncollectedYield = 0;
        
        // Update the image based on resource type
        const yieldTypeImages = {
            Wood: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stump.svg',
            Stone: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/stone-pile.svg',
            Metals: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/ingot.svg',
            Cloth: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/clothes.svg',
            Leather: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/leather-boot.svg',
            Electricity: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/lightning-bolt.svg'
        };
        land.image = yieldTypeImages[selectedResource] || yieldTypeImages['Wood'];
        
        // Save to account manager
        if (typeof accountManager !== 'undefined' && typeof accountManager.saveUsers === 'function') {
            accountManager.saveUsers();
        }
        
        modal.remove();
        
        // Update dashboard after modal is closed and alert is shown
        // Use setTimeout to avoid blocking the UI
        setTimeout(() => {
            if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                investmentDashboard.updateDashboard({ user });
            }
        }, 100);
        
        alert(`✅ Staking activated! Your land is now earning ${selectedResource} at 10/sec.`);
    };
}

// Function to collect resources from minted lands
function collectMintedLandResources(land, user, accumulatedYield) {
    if (!land.isStaking || accumulatedYield <= 0) {
        alert('No resources to collect!');
        return;
    }
    
    // Determine the resource key with tier (T1)
    const resourceKey = `${land.yieldType.toLowerCase()}_t1`;
    
    // Initialize player inventory if needed
    if (!user.playerInventory) user.playerInventory = {};
    
    // Add accumulated yield to player inventory
    user.playerInventory[resourceKey] = (user.playerInventory[resourceKey] || 0) + accumulatedYield;
    
    // Reset land collection data
    land.lastCollected = Date.now();
    land.uncollectedYield = 0;
    
    // Save to account manager
    if (typeof accountManager !== 'undefined' && typeof accountManager.saveUsers === 'function') {
        accountManager.saveUsers();
    }
    
    alert(`✅ Collected ${accumulatedYield} ${land.yieldType} (T1)!\nAdded to your inventory.`);
    
    // Update dashboard after alert - use setTimeout to avoid blocking
    // This prevents interference with the Skills modal
    setTimeout(() => {
        if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
            investmentDashboard.updateDashboard({ user });
        }
    }, 100);
}

// Initialize dashboard ONCE and attach to window for global access
if (typeof window !== 'undefined') {
    window.investmentDashboard = new InvestmentDashboard();
}

// Export for use in other modules (Node/CommonJS)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = InvestmentDashboard;
}