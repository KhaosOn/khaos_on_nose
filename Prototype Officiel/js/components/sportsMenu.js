/**
 * SPORTS MENU UI COMPONENT
 * Interactive menu for sports system - players, arenas, training, staking
 */

class SportsMenu {
    constructor() {
        this.currentView = 'lands'; // Default to lands view
        this.selectedSport = null;
        this.selectedPlayer = null;
        
        this.init();
    }

    init() {
        // Listen for sports menu button click (always attach, even if already present)
        const attachSportsBtnHandler = () => {
            const sportsMenuBtn = document.getElementById('sportsMenuBtn');
            if (sportsMenuBtn && !sportsMenuBtn._sportsHandlerAttached) {
                sportsMenuBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.show();
                });
                sportsMenuBtn._sportsHandlerAttached = true;
                
                // Update button appearance based on unlock status
                this.updateSportsButtonStatus();
            }
        };
        attachSportsBtnHandler();
        // Also re-attach if DOM changes (for SPA or dynamic nav)
        const observer = new MutationObserver(attachSportsBtnHandler);
        observer.observe(document.body, { childList: true, subtree: true });
        
        // Listen for user changes to update button status
        document.addEventListener('userDataChanged', () => {
            this.updateSportsButtonStatus();
        });
    }
    
    /**
     * Update sports button appearance based on unlock status
     */
    updateSportsButtonStatus() {
        const sportsMenuBtn = document.getElementById('sportsMenuBtn');
        if (!sportsMenuBtn) return;
        
        const user = accountManager?.currentUser;
        const isSportsUnlocked = user?.unlockedTowns?.includes('sports_district_north');
        
        if (!isSportsUnlocked) {
            // Add locked indicator
            if (!sportsMenuBtn.querySelector('.locked-indicator')) {
                const lockIcon = document.createElement('span');
                lockIcon.className = 'locked-indicator';
                lockIcon.innerHTML = ' 🔒';
                lockIcon.style.cssText = 'font-size: 0.8em; opacity: 0.7;';
                sportsMenuBtn.appendChild(lockIcon);
            }
            sportsMenuBtn.style.opacity = '0.6';
            sportsMenuBtn.style.cursor = 'pointer';
            sportsMenuBtn.title = 'Unlock Northern Sports Complex to access';
        } else {
            // Remove locked indicator
            const lockIcon = sportsMenuBtn.querySelector('.locked-indicator');
            if (lockIcon) lockIcon.remove();
            sportsMenuBtn.style.opacity = '1';
            sportsMenuBtn.style.cursor = 'pointer';
            sportsMenuBtn.title = 'Access Sports System';
        }
    }

    /**
     * Show sports menu modal
     */
    show() {
        if (!accountManager || !accountManager.currentUser) {
            alert('Please log in to access the Sports System');
            return;
        }

        // Check if Northern Sports Complex is unlocked
        const user = accountManager.currentUser;
        const isSportsUnlocked = user.unlockedTowns && user.unlockedTowns.includes('sports_district_north');
        
        if (!isSportsUnlocked) {
            // Show locked message with requirements
            const modal = document.createElement('div');
            modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:10050;';
            modal.innerHTML = `
                <div style="background:#fff;padding:40px 32px;border-radius:16px;max-width:500px;box-shadow:0 8px 32px rgba(0,0,0,0.3);text-align:center;">
                    <div style="font-size:64px;margin-bottom:16px;">🔒</div>
                    <h2 style="color:#dc2626;margin-bottom:16px;font-size:1.8rem;">Sports System Locked</h2>
                    <p style="color:#666;margin-bottom:24px;font-size:1.1rem;line-height:1.6;">
                        To unlock the Sports System, you must first unlock the <strong style="color:#f59e0b;">Northern Sports Complex</strong>.
                    </p>
                    <div style="background:#f3f4f6;padding:20px;border-radius:12px;margin-bottom:24px;text-align:left;">
                        <h3 style="color:#111;margin-bottom:12px;font-size:1.2rem;">🏟️ Northern Sports Complex</h3>
                        <p style="color:#666;margin-bottom:12px;font-size:0.95rem;">Tier 2 - Mountain sports facility with Olympic-grade training grounds</p>
                        <div style="margin-top:12px;">
                            <p style="color:#dc2626;font-weight:600;margin-bottom:8px;">Requirements:</p>
                            <ul style="list-style:none;padding:0;margin:0;">
                                <li style="padding:6px 0;color:#666;"><strong>Wood (T1):</strong> 300</li>
                                <li style="padding:6px 0;color:#666;"><strong>Stone (T1):</strong> 200</li>
                            </ul>
                        </div>
                    </div>
                    <p style="color:#888;font-size:0.9rem;margin-bottom:20px;">
                        Visit the <strong>Map</strong> to find and unlock this location!
                    </p>
                    <button onclick="this.closest('div[style*=fixed]').remove()" 
                            style="padding:12px 32px;background:#2563eb;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:1rem;font-weight:600;transition:background 0.2s;"
                            onmouseover="this.style.background='#1d4ed8'" 
                            onmouseout="this.style.background='#2563eb'">
                        Close
                    </button>
                </div>
            `;
            document.body.appendChild(modal);
            return;
        }

        // Ensure sports data is initialized
        if (sportsManager) {
            sportsManager.currentUser = accountManager.currentUser;
            sportsManager.initializeSportsData();
        }

        this.render();
    }

    /**
     * Render main sports menu
     */
    render() {
        const modal = this.createModal();
        document.body.appendChild(modal);

        // Close button
        const closeBtn = modal.querySelector('.sports-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }

        // Navigation
        this.setupNavigation(modal);

        // Render current view
        this.renderView(modal);
    }

    /**
     * Create modal structure
     */
    createModal() {
        const existingModal = document.getElementById('sportsModal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.id = 'sportsModal';
        modal.className = 'sports-modal';
        modal.innerHTML = `
            <div class="sports-modal-overlay"></div>
            <div class="sports-modal-content">
                <button class="sports-close-btn">
                    <i class="fas fa-times"></i>
                </button>
                <div class="sports-header">
                    <h2><i class="fas fa-trophy"></i> Sports Management</h2>
                    <div class="sports-coins-display">
                        ${this.renderCoinsDisplay()}
                    </div>
                </div>
                <div class="sports-navigation">
                    <button class="sports-nav-btn" data-view="lands">
                        <i class="fas fa-map-marker-alt"></i> Sports Lands
                    </button>
                    <button class="sports-nav-btn" data-view="players">
                        <i class="fas fa-users"></i> Players
                    </button>
                    <button class="sports-nav-btn" data-view="arenas">
                        <i class="fas fa-building"></i> Arenas
                    </button>
                    <button class="sports-nav-btn" data-view="training">
                        <i class="fas fa-dumbbell"></i> Training
                    </button>
                    <button class="sports-nav-btn" data-view="staking">
                        <i class="fas fa-lock"></i> Staking
                    </button>
                    <button class="sports-nav-btn" data-view="teams">
                        <i class="fas fa-shield-alt"></i> Teams
                    </button>
                    <button class="sports-nav-btn" data-view="tvrights">
                        <i class="fas fa-tv"></i> TV Rights
                    </button>
                </div>
                <div class="sports-content-area">
                    <!-- Content rendered here -->
                </div>
            </div>
        `;

        return modal;
    }

    /**
     * Render coins display
     */
    renderCoinsDisplay() {
        const sportsData = sportsManager.getSportsData();
        if (!sportsData) return '';

        return Object.entries(SPORT_COINS).map(([key, coin]) => {
            const balance = sportsData.coins[key] || 0;
            return `
                <div class="sport-coin-display" style="color: ${coin.color}">
                    <span class="coin-icon">${coin.icon}</span>
                    <span class="coin-symbol">${coin.symbol}</span>
                    <span class="coin-balance">${this.formatNumber(balance)}</span>
                </div>
            `;
        }).join('');
    }

    /**
     * Setup navigation between views
     */
    setupNavigation(modal) {
        const navBtns = modal.querySelectorAll('.sports-nav-btn');
        
        // Set the lands button as active by default
        navBtns.forEach(btn => {
            if (btn.dataset.view === 'lands') {
                btn.classList.add('active');
            }
        });
        
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.currentView = view;
                
                // Update active state
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Render view
                this.renderView(modal);
            });
        });
    }

    /**
     * Render current view
     */
    renderView(modal) {
        const contentArea = modal.querySelector('.sports-content-area');
        try {
            switch (this.currentView) {
                case 'lands':
                    contentArea.innerHTML = this.renderSportsLands();
                    this.setupLandsHandlers(contentArea);
                    break;
                case 'players':
                    contentArea.innerHTML = this.renderPlayers();
                    this.setupPlayersHandlers(contentArea);
                    break;
                case 'arenas':
                    contentArea.innerHTML = this.renderArenas();
                    this.setupArenasHandlers(contentArea);
                    break;
                case 'training':
                    contentArea.innerHTML = this.renderTraining();
                    this.setupTrainingHandlers(contentArea);
                    break;
                case 'staking':
                    contentArea.innerHTML = this.renderStaking();
                    this.setupStakingHandlers(contentArea);
                    break;
                case 'teams':
                    contentArea.innerHTML = this.renderTeams();
                    this.setupTeamsHandlers(contentArea);
                    break;
                case 'tvrights':
                    contentArea.innerHTML = this.renderTVRights();
                    this.setupTVRightsHandlers(contentArea);
                    break;
            }
        } catch (error) {
            console.error('Error rendering view:', this.currentView, error);
            contentArea.innerHTML = `
                <div class="error-message">
                    <h3>Error Loading View</h3>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }

    /**
     * Setup handlers for TV Rights tab
     */
    setupTVRightsHandlers(contentArea) {
        // Buy TV Rights
        contentArea.querySelectorAll('.buy-tvrights-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const nftId = btn.dataset.nftId;
                try {
                    // Transfer NFT to current user
                    sportsManager.transferTVRightsNFT(nftId, accountManager.currentUser.id);
                    alert('TV Rights NFT purchased!');
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert('Error: ' + error.message);
                }
            });
        });

        // List TV Rights for sale (stub, could add price/market logic)
        contentArea.querySelectorAll('.list-tvrights-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                alert('Listing for sale is not implemented in this demo.');
            });
        });

        // Mint new TV Rights
        const mintBtn = contentArea.querySelector('#mintTVRightsBtn');
        if (mintBtn) {
            mintBtn.addEventListener('click', () => {
                const type = contentArea.querySelector('#mintTVTypeSelect').value;
                const targetId = contentArea.querySelector('#mintTVTargetInput').value;
                const share = parseFloat(contentArea.querySelector('#mintTVShareInput').value) / 100;
                const expiryInput = contentArea.querySelector('#mintTVExpiryInput').value;
                const expiresAt = expiryInput ? new Date(expiryInput).getTime() : null;
                if (!type || !targetId || isNaN(share) || share <= 0) {
                    alert('Please fill all fields correctly.');
                    return;
                }
                try {
                    sportsManager.mintTVRightsNFT({ type, targetId, revenueShare: share, expiresAt });
                    alert('TV Rights NFT minted!');
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert('Error: ' + error.message);
                }
            });
        }
    }
    /**
     * Render TV Rights tab
     */
    renderTVRights() {
        const sportsData = sportsManager.getSportsData() || {};
        const myTVRights = Array.isArray(sportsData.tvRights) ? sportsData.tvRights : [];
        const allTVRights = typeof TV_RIGHTS_NFTS !== 'undefined' ? TV_RIGHTS_NFTS : [];
        const now = Date.now();

        // Revenue dashboard
        const totalRevenue = sportsData.tvRightsRevenue || 0;

        // Marketplace: show all TV Rights NFTs not owned by user and not expired
        const availableTVRights = allTVRights.filter(nft => nft.ownerId !== accountManager.currentUser.id && (!nft.expiresAt || nft.expiresAt > now));

        // Helper to describe a TV Rights NFT
        function describeTVRights(nft) {
            let label = '';
            if (nft.type === 'match') {
                const match = sportsManager.findScheduledMatch(nft.targetId);
                label = match ? `Match: ${SPORTS_CATEGORIES[match.sport].name} - ${LEAGUES[match.league].name} (${new Date(match.matchTime).toLocaleString()})` : 'Match';
            } else if (nft.type === 'league') {
                label = `League: ${LEAGUES[nft.targetId] ? LEAGUES[nft.targetId].name : nft.targetId}`;
            } else if (nft.type === 'season') {
                label = 'Full Season Rights';
            }
            return label;
        }

        return `
            <div class="tv-rights-view">
                <h3>TV Rights Marketplace</h3>
                <div class="tv-rights-dashboard">
                    <div class="dashboard-card">
                        <div class="dashboard-label">Total TV Rights Revenue</div>
                        <div class="dashboard-value">${this.formatNumber(totalRevenue)} coins</div>
                    </div>
                    <div class="dashboard-card">
                        <div class="dashboard-label">Owned TV Rights</div>
                        <div class="dashboard-value">${myTVRights.length}</div>
                    </div>
                </div>

                <div class="owned-tv-rights-section">
                    <h4>Your TV Rights NFTs (${myTVRights.length})</h4>
                    <div class="tv-rights-grid">
                        ${myTVRights.length > 0 ?
                            myTVRights.map(nft => `
                                <div class="tv-rights-card">
                                    <div class="tv-rights-type">${nft.type.toUpperCase()}</div>
                                    <div class="tv-rights-label">${describeTVRights(nft)}</div>
                                    <div class="tv-rights-share">Revenue Share: ${(nft.revenueShare * 100).toFixed(1)}%</div>
                                    <div class="tv-rights-expiry">${nft.expiresAt ? 'Expires: ' + new Date(nft.expiresAt).toLocaleDateString() : 'No Expiry'}</div>
                                    <button class="action-btn list-tvrights-btn" data-nft-id="${nft.id}"><i class="fas fa-tag"></i> List for Sale</button>
                                </div>
                            `).join('') : '<p class="no-items">No TV Rights owned</p>'}
                    </div>
                </div>

                <div class="marketplace-section">
                    <h4>Marketplace</h4>
                    <div class="tv-rights-grid">
                        ${availableTVRights.length > 0 ?
                            availableTVRights.map(nft => `
                                <div class="tv-rights-card">
                                    <div class="tv-rights-type">${nft.type.toUpperCase()}</div>
                                    <div class="tv-rights-label">${describeTVRights(nft)}</div>
                                    <div class="tv-rights-share">Revenue Share: ${(nft.revenueShare * 100).toFixed(1)}%</div>
                                    <div class="tv-rights-expiry">${nft.expiresAt ? 'Expires: ' + new Date(nft.expiresAt).toLocaleDateString() : 'No Expiry'}</div>
                                    <button class="action-btn buy-tvrights-btn" data-nft-id="${nft.id}"><i class="fas fa-shopping-cart"></i> Buy</button>
                                </div>
                            `).join('') : '<p class="no-items">No TV Rights available for sale</p>'}
                    </div>
                </div>

                <div class="mint-tv-rights-section">
                    <h4>Mint New TV Rights</h4>
                    <div class="mint-tvrights-form">
                        <select id="mintTVTypeSelect" class="form-control">
                            <option value="match">Match</option>
                            <option value="league">League</option>
                            <option value="season">Season</option>
                        </select>
                        <input type="text" id="mintTVTargetInput" class="form-control" placeholder="Target ID (matchId, leagueId, or 'season')">
                        <input type="number" id="mintTVShareInput" class="form-control" placeholder="Revenue Share %" min="1" max="100" value="10">
                        <input type="date" id="mintTVExpiryInput" class="form-control" placeholder="Expiry (optional)">
                        <button id="mintTVRightsBtn" class="action-btn"><i class="fas fa-plus"></i> Mint TV Rights</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Render overview
     */
    renderOverview() {
        const sportsData = sportsManager.getSportsData();
        if (!sportsData) return '<p>Loading...</p>';

        const totalPlayers = Object.values(sportsData.players).reduce((sum, arr) => sum + arr.length, 0);
        const totalArenas = sportsData.arenas.length;
        const totalLands = sportsData.sportsLands.length;
        const totalTeams = sportsData.teams.length;
        const activeStakes = sportsData.stakes.filter(s => !s.claimed).length;

        return `
            <div class="sports-overview">
                <h3>Welcome to Sports Management</h3>
                <div class="overview-stats-grid">
                    <div class="overview-stat-card">
                        <div class="stat-icon"><i class="fas fa-map-marker-alt"></i></div>
                        <div class="stat-info">
                            <div class="stat-value">${totalLands}</div>
                            <div class="stat-label">Sports Lands</div>
                        </div>
                    </div>
                    <div class="overview-stat-card">
                        <div class="stat-icon"><i class="fas fa-users"></i></div>
                        <div class="stat-info">
                            <div class="stat-value">${totalPlayers}</div>
                            <div class="stat-label">Players</div>
                        </div>
                    </div>
                    <div class="overview-stat-card">
                        <div class="stat-icon"><i class="fas fa-building"></i></div>
                        <div class="stat-info">
                            <div class="stat-value">${totalArenas}</div>
                            <div class="stat-label">Arenas</div>
                        </div>
                    </div>
                    <div class="overview-stat-card">
                        <div class="stat-icon"><i class="fas fa-shield-alt"></i></div>
                        <div class="stat-info">
                            <div class="stat-value">${totalTeams}</div>
                            <div class="stat-label">Teams</div>
                        </div>
                    </div>
                    <div class="overview-stat-card">
                        <div class="stat-icon"><i class="fas fa-lock"></i></div>
                        <div class="stat-info">
                            <div class="stat-value">${activeStakes}</div>
                            <div class="stat-label">Active Stakes</div>
                        </div>
                    </div>
                </div>

                <div class="sports-categories-grid">
                    <h3>Choose Your Sport</h3>
                    ${Object.values(SPORTS_CATEGORIES).map(sport => `
                        <div class="sport-category-card" style="border-color: ${sport.color}">
                            <div class="sport-icon" style="background: ${sport.color}">${sport.icon}</div>
                            <h4>${sport.name}</h4>
                            <p>${sport.fullName}</p>
                            <div class="sport-stats">
                                <div>Players: ${sportsData.players[sport.id].length}</div>
                                <div>Coin: ${SPORT_COINS[sport.coin].symbol}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="quick-actions">
                    <h3>Quick Actions</h3>
                    <button class="action-btn" onclick="sportsMenu.currentView = 'lands'; sportsMenu.renderView(document.getElementById('sportsModal'))">
                        <i class="fas fa-plus"></i> Mint Sports Land
                    </button>
                    <button class="action-btn" onclick="sportsMenu.currentView = 'players'; sportsMenu.renderView(document.getElementById('sportsModal'))">
                        <i class="fas fa-user-plus"></i> Mint Player
                    </button>
                    <button class="action-btn" onclick="sportsMenu.currentView = 'training'; sportsMenu.renderView(document.getElementById('sportsModal'))">
                        <i class="fas fa-dumbbell"></i> Train Players
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Render sports lands view
     */
    renderSportsLands() {
        const sportsData = sportsManager.getSportsData();
        
        // Get available sports locations
        const availableLocations = Object.values(MAP_LOCATIONS).filter(loc => loc.type === 'sports_land');
        
        return `
            <div class="sports-lands-view">
                <h3>Sports Lands</h3>
                
                <div class="owned-lands-section">
                    <h4>Your Sports Lands (${sportsData.sportsLands.length})</h4>
                    <div class="lands-grid">
                        ${sportsData.sportsLands.length > 0 ? 
                            sportsData.sportsLands.map(land => {
                                const sportInfo = SPORTS_CATEGORIES[land.sportType];
                                return `
                                    <div class="land-card" style="border-left: 5px solid ${sportInfo.color}; background: linear-gradient(135deg, ${sportInfo.color}15, transparent);">
                                        <div class="land-header">
                                            <h5>${land.locationName}</h5>
                                            <span class="land-sport-badge" style="background: ${sportInfo.color}; color: white; padding: 4px 12px; border-radius: 12px; font-weight: bold;">
                                                ${sportInfo.icon} ${sportInfo.name}
                                            </span>
                                        </div>
                                        <div class="land-info">
                                            <p><strong>Sport Coin:</strong> ${SPORT_COINS[sportInfo.coin].symbol}</p>
                                            <p><strong>Arenas:</strong> ${land.arenas.length}</p>
                                            <p><strong>Revenue:</strong> ${this.formatNumber(land.totalRevenue)} coins</p>
                                        </div>
                                        <button class="collect-coin-btn" data-land-id="${land.id}" style="background: ${sportInfo.color}; color: white; padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer; margin-top: 10px;">
                                            <i class="fas fa-coins"></i> Collect ${sportInfo.name} Coin
                                        </button>
                                    </div>
                                `;
                            }).join('') 
                            : '<p class="no-items">No sports lands owned yet. Mint a sports land NFT to start earning sport-specific coins!</p>'
                        }
                    </div>
                </div>

                <div class="mint-land-section">
                    <h4>Mint New Sports Land</h4>
                    <p>Travel to a sports district on the map and mint a sports land NFT</p>
                    <div class="available-locations-grid">
                        ${availableLocations.map(loc => {
                            const isOwned = sportsData.sportsLands.some(l => l.locationId === loc.id);
                            return `
                                <div class="location-card ${isOwned ? 'owned' : ''}">
                                    <div class="location-icon">${loc.icon}</div>
                                    <h5>${loc.name}</h5>
                                    <p>${loc.description}</p>
                                    <div class="location-cost">
                                        ${Object.entries(loc.requiredResources).map(([res, amt]) => 
                                            `<span>${res}: ${amt}</span>`
                                        ).join(' ')}
                                    </div>
                                    ${isOwned ? 
                                        '<span class="owned-badge" style="background: green; color: white; padding: 4px 12px; border-radius: 6px;">Owned</span>' :
                                        `<button class="mint-land-btn" data-location="${loc.id}">
                                            <i class="fas fa-plus"></i> Mint Here
                                        </button>`
                                    }
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup lands handlers
     */
    setupLandsHandlers(contentArea) {
        const mintBtns = contentArea.querySelectorAll('.mint-land-btn');
        mintBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const locationId = btn.dataset.location;
                this.showSportSelectionDialog(locationId);
            });
        });
        
        // Handle coin collection from lands
        const collectBtns = contentArea.querySelectorAll('.collect-coin-btn');
        collectBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const landId = btn.dataset.landId;
                try {
                    const sportsData = sportsManager.getSportsData();
                    const land = sportsData.sportsLands.find(l => l.id === landId);
                    if (!land) {
                        alert('Land not found!');
                        return;
                    }
                    
                    const sportInfo = SPORTS_CATEGORIES[land.sportType];
                    const coinKey = sportInfo.coin;
                    
                    // Add 100 sport coins
                    const coinAmount = 100;
                    sportsData.coins[coinKey] = (sportsData.coins[coinKey] || 0) + coinAmount;
                    sportsManager.saveData(sportsData);
                    
                    alert(`Collected ${coinAmount} ${SPORT_COINS[coinKey].symbol}!`);
                    
                    // Refresh the modal
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });
    }

    /**
     * Show sport selection dialog for minting land
     */
    showSportSelectionDialog(locationId) {
        const dialog = document.createElement('div');
        dialog.className = 'sport-selection-dialog';
        dialog.innerHTML = `
            <div class="dialog-overlay"></div>
            <div class="dialog-content">
                <h3>Select Sport for this Land</h3>
                <div class="sport-selection-grid">
                    ${Object.values(SPORTS_CATEGORIES).map(sport => `
                        <button class="sport-select-btn" data-sport="${sport.id}" style="border-color: ${sport.color}">
                            <div class="sport-icon" style="background: ${sport.color}">${sport.icon}</div>
                            <span>${sport.name}</span>
                        </button>
                    `).join('')}
                </div>
                <button class="cancel-btn">Cancel</button>
            </div>
        `;

        document.body.appendChild(dialog);

        // Handle selection
        dialog.querySelectorAll('.sport-select-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sportType = btn.dataset.sport;
                try {
                    const land = sportsManager.mintSportsLand(locationId, sportType);
                    alert(`Successfully minted ${land.locationName} for ${SPORTS_CATEGORIES[sportType].name}!`);
                    dialog.remove();
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });

        // Cancel
        dialog.querySelector('.cancel-btn').addEventListener('click', () => {
            dialog.remove();
        });
    }

    /**
     * Render players view
     */
    renderPlayers() {
        const sportsData = sportsManager.getSportsData();
        
        // Define available player templates
        const playerTemplates = [
            { name: 'Elite Star', position: 'Attacker', price: 500, endurance: 85, strength: 90, precision: 95, speed: 92 },
            { name: 'Pro Athlete', position: 'Center', price: 400, endurance: 80, strength: 85, precision: 88, speed: 82 },
            { name: 'Rising Talent', position: 'Defense', price: 300, endurance: 75, strength: 80, precision: 78, speed: 75 },
            { name: 'Solid Player', position: 'Goalie', price: 250, endurance: 70, strength: 72, precision: 75, speed: 68 },
            { name: 'Rookie', position: 'Attacker', price: 150, endurance: 60, strength: 65, precision: 62, speed: 70 }
        ];
        
        return `
            <div class="players-view">
                <h3>Player NFTs</h3>
                
                <div class="mint-player-section">
                    <h4>Available Players to Mint</h4>
                    <p style="margin-bottom: 15px;">Select a sport, then choose a player template to mint:</p>
                    
                    <select id="mintSportSelect" class="form-control" style="margin-bottom: 15px;">
                        <option value="">Select Sport</option>
                        ${Object.values(SPORTS_CATEGORIES).map(sport => 
                            `<option value="${sport.id}">${sport.icon} ${sport.name}</option>`
                        ).join('')}
                    </select>
                    
                    <div class="player-templates-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px;">
                        ${playerTemplates.map((template, idx) => `
                            <div class="player-template-card" style="border: 2px solid #333; border-radius: 8px; padding: 15px; background: #1a1a1a;">
                                <h5 style="margin-bottom: 10px;">${template.name}</h5>
                                <p style="color: #888; font-size: 14px; margin-bottom: 8px;">Position: <strong>${template.position}</strong></p>
                                <div style="margin-bottom: 10px;">
                                    <div style="font-size: 12px; margin: 3px 0;"><i class="fas fa-heart"></i> Endurance: ${template.endurance}</div>
                                    <div style="font-size: 12px; margin: 3px 0;"><i class="fas fa-dumbbell"></i> Strength: ${template.strength}</div>
                                    <div style="font-size: 12px; margin: 3px 0;"><i class="fas fa-crosshairs"></i> Precision: ${template.precision}</div>
                                    <div style="font-size: 12px; margin: 3px 0;"><i class="fas fa-bolt"></i> Speed: ${template.speed}</div>
                                </div>
                                <p style="color: #4CAF50; font-weight: bold; margin-bottom: 10px;">Price: ${template.price} Sport Coins</p>
                                <button class="mint-template-btn" data-template-idx="${idx}" style="width: 100%; padding: 8px; background: #4CAF50; border: none; border-radius: 4px; color: white; cursor: pointer;">
                                    <i class="fas fa-user-plus"></i> Mint Player
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="sport-tabs">
                    ${Object.values(SPORTS_CATEGORIES).map(sport => `
                        <button class="sport-tab-btn" data-sport="${sport.id}" style="border-color: ${sport.color}">
                            ${sport.icon} ${sport.name} (${sportsData.players[sport.id] ? sportsData.players[sport.id].length : 0})
                        </button>
                    `).join('')}
                </div>

                <div class="players-grid" id="playersGrid">
                    <p class="no-items">Select a sport to view players</p>
                </div>
            </div>
        `;
    }

    /**
     * Setup players handlers
     */
    setupPlayersHandlers(contentArea) {
        const sportSelect = contentArea.querySelector('#mintSportSelect');
        
        // Player templates
        const playerTemplates = [
            { name: 'Elite Star', position: 'Attacker', price: 500, endurance: 85, strength: 90, precision: 95, speed: 92 },
            { name: 'Pro Athlete', position: 'Center', price: 400, endurance: 80, strength: 85, precision: 88, speed: 82 },
            { name: 'Rising Talent', position: 'Defense', price: 300, endurance: 75, strength: 80, precision: 78, speed: 75 },
            { name: 'Solid Player', position: 'Goalie', price: 250, endurance: 70, strength: 72, precision: 75, speed: 68 },
            { name: 'Rookie', position: 'Attacker', price: 150, endurance: 60, strength: 65, precision: 62, speed: 70 }
        ];

        // Mint player template buttons
        const templateBtns = contentArea.querySelectorAll('.mint-template-btn');
        templateBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const sportId = sportSelect.value;
                if (!sportId) {
                    alert('Please select a sport first');
                    return;
                }
                
                const templateIdx = parseInt(btn.dataset.templateIdx);
                const template = playerTemplates[templateIdx];
                
                try {
                    const player = sportsManager.mintPlayerWithTemplate(sportId, template);
                    alert(`Successfully minted ${player.name} (${template.position})!`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });

        // Sport tabs
        const tabBtns = contentArea.querySelectorAll('.sport-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const sportId = btn.dataset.sport;
                this.renderPlayersList(sportId, contentArea);
                
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    /**
     * Render players list for a sport
     */
    renderPlayersList(sportId, contentArea) {
        const sportsData = sportsManager.getSportsData();
        const players = sportsData.players[sportId] || [];
        const grid = contentArea.querySelector('#playersGrid');

        if (players.length === 0) {
            grid.innerHTML = '<p class="no-items">No players for this sport yet</p>';
            return;
        }

        grid.innerHTML = players.map(player => {
            const sport = SPORTS_CATEGORIES[sportId];
            
            return `
                <div class="player-card" style="border: 2px solid ${sport.color}; border-radius: 8px; padding: 15px; background: linear-gradient(135deg, ${sport.color}15, transparent);">
                    <div class="player-header" style="margin-bottom: 10px;">
                        <h5 style="margin: 0;">${player.name}</h5>
                        <span class="player-position" style="background: ${sport.color}; color: white; padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold;">
                            ${player.position}
                        </span>
                    </div>
                    <div class="player-stats-mini" style="margin-bottom: 10px;">
                        <div style="margin: 5px 0;"><i class="fas fa-heart"></i> Endurance: ${player.skills.endurance}</div>
                        <div style="margin: 5px 0;"><i class="fas fa-dumbbell"></i> Strength: ${player.skills.strength}</div>
                        <div style="margin: 5px 0;"><i class="fas fa-crosshairs"></i> Precision: ${player.skills.precision}</div>
                        <div style="margin: 5px 0;"><i class="fas fa-bolt"></i> Speed: ${player.skills.speed}</div>
                    </div>
                    <div class="player-record" style="color: #888;">
                        Wins: ${player.matchesWon} | Losses: ${player.matchesLost}
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Show player details modal
     */
    showPlayerDetails(playerId) {
        const player = sportsManager.findPlayer(playerId);
        if (!player) return;

        const sport = SPORTS_CATEGORIES[player.sport];
        const league = LEAGUES[player.stats.league];
        const rarity = PLAYER_RARITIES[player.stats.rarity];
        const effectiveStats = sportsManager.getPlayerEffectiveStats(playerId);

        const dialog = document.createElement('div');
        dialog.className = 'player-details-dialog';
        dialog.innerHTML = `
            <div class="dialog-overlay"></div>
            <div class="dialog-content">
                <button class="dialog-close-btn"><i class="fas fa-times"></i></button>
                <h3>${player.name}</h3>
                <div class="player-detail-grid">
                    <div><strong>Sport:</strong> ${sport.icon} ${sport.name}</div>
                    <div><strong>Position:</strong> ${player.position}</div>
                    <div><strong>Rarity:</strong> <span style="color: ${rarity.color}">${rarity.name}</span></div>
                    <div><strong>League:</strong> <span style="color: ${league.color}">${league.name}</span></div>
                    <div><strong>Level:</strong> ${player.stats.level}</div>
                    <div><strong>Experience:</strong> ${player.stats.experience} / ${EXPERIENCE_PER_LEVEL(player.stats.level)}</div>
                </div>
                
                <h4>Stats</h4>
                <div class="stats-detailed">
                    ${['speed', 'accuracy', 'strength', 'stamina'].map(stat => `
                        <div class="stat-bar">
                            <div class="stat-label">${stat.toUpperCase()}: ${effectiveStats[stat]}/100</div>
                            <div class="stat-bar-bg">
                                <div class="stat-bar-fill" style="width: ${effectiveStats[stat]}%"></div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="player-equipment">
                    <h4>Equipment (${player.equipment.length})</h4>
                    ${player.equipment.length > 0 ? 
                        player.equipment.map(equipId => {
                            const equip = accountManager.currentUser.sports.equipment.find(e => e.id === equipId);
                            return equip ? `<div class="equipment-item">${equip.name}</div>` : '';
                        }).join('') 
                        : '<p>No equipment equipped</p>'
                    }
                </div>

                <div class="player-actions">
                    <button class="action-btn" onclick="sportsMenu.currentView = 'training'; sportsMenu.selectedPlayer = '${player.id}'; sportsMenu.renderView(document.getElementById('sportsModal')); this.closest('.player-details-dialog').remove();">
                        <i class="fas fa-dumbbell"></i> Train
                    </button>
                    ${!player.forSale ? `
                        <button class="action-btn" onclick="sportsMenu.listPlayerForSale('${player.id}')">
                            <i class="fas fa-tag"></i> List for Sale
                        </button>
                    ` : `
                        <span class="for-sale-badge">Listed for ${player.salePrice} coins</span>
                    `}
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        dialog.querySelector('.dialog-close-btn').addEventListener('click', () => {
            dialog.remove();
        });
    }

    /**
     * Render arenas view
     */
    renderArenas() {
        const sportsData = sportsManager.getSportsData();
        
        return `
            <div class="arenas-view">
                <h3>Arenas & Facilities</h3>
                
                <div class="owned-arenas-section">
                    <h4>Your Arenas (${sportsData.arenas.length})</h4>
                    <div class="arenas-grid">
                        ${sportsData.arenas.length > 0 ?
                            sportsData.arenas.map(arena => {
                                const arenaData = ARENA_TYPES[arena.type];
                                const sportsLand = sportsData.sportsLands.find(sl => sl.id === arena.sportsLandId);
                                const sport = sportsLand ? SPORTS_CATEGORIES[sportsLand.sportType] : null;
                                
                                // Calculate accumulated revenue
                                const hoursSinceCollected = arena.lastCollected ? (Date.now() - arena.lastCollected) / (1000 * 60 * 60) : 0;
                                const revenuePerHour = arena.revenuePerHour || 10;
                                const accumulatedRevenue = Math.floor(hoursSinceCollected * revenuePerHour);
                                
                                return `
                                    <div class="arena-card" style="border: 2px solid ${sport ? sport.color : '#333'}; border-radius: 8px; padding: 15px; background: linear-gradient(135deg, ${sport ? sport.color : '#333'}15, transparent);">
                                        <h5>${arena.name}</h5>
                                        <p class="arena-location" style="color: #888;">${sportsLand ? sportsLand.locationName : 'Unknown'}</p>
                                        <div class="arena-info" style="margin: 10px 0;">
                                            <div><strong>Training Bonus:</strong> ${arenaData.trainingBonus}x</div>
                                            <div><strong>Max Players:</strong> ${arenaData.maxPlayers}</div>
                                            <div><strong>Assigned:</strong> ${arena.assignedPlayers.length}</div>
                                        </div>
                                        <div class="arena-revenue" style="margin: 10px 0; padding: 10px; background: #1a1a1a; border-radius: 6px;">
                                            <div><strong>Revenue Rate:</strong> ${revenuePerHour} coins/hour</div>
                                            <div style="color: #4CAF50; font-weight: bold;"><strong>Accumulated:</strong> ${accumulatedRevenue} ${sport ? SPORT_COINS[sport.coin].symbol : 'coins'}</div>
                                            <div><strong>Total Collected:</strong> ${this.formatNumber(arena.totalRevenue)} coins</div>
                                        </div>
                                        <button class="collect-arena-revenue-btn" data-arena-id="${arena.id}" style="width: 100%; padding: 8px; background: ${sport ? sport.color : '#4CAF50'}; border: none; border-radius: 4px; color: white; cursor: pointer; font-weight: bold;">
                                            <i class="fas fa-coins"></i> Collect Revenue (${accumulatedRevenue})
                                        </button>
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No arenas built yet</p>'
                        }
                    </div>
                </div>

                <div class="build-arena-section">
                    <h4>Build New Arena</h4>
                    ${sportsData.sportsLands.length > 0 ? `
                        <div class="build-form">
                            <select id="buildSportsLandSelect" class="form-control">
                                <option value="">Select Sports Land</option>
                                ${sportsData.sportsLands.map(land => 
                                    `<option value="${land.id}">${land.locationName} (${SPORTS_CATEGORIES[land.sportType].name})</option>`
                                ).join('')}
                            </select>
                            <select id="buildArenaTypeSelect" class="form-control">
                                ${Object.entries(ARENA_TYPES).map(([key, arena]) => {
                                    const costs = Object.entries(arena.buildCost).map(([res, amt]) => `${res}: ${amt}`).join(', ');
                                    return `<option value="${key}">${arena.name} - ${costs} + ${arena.coinCost} coins</option>`;
                                }).join('')}
                            </select>
                            <button id="buildArenaBtn" class="action-btn">
                                <i class="fas fa-plus"></i> Build Arena
                            </button>
                        </div>
                    ` : '<p>You need to mint a Sports Land first!</p>'}
                </div>

                <div class="arena-types-info">
                    <h4>Arena Types</h4>
                    <div class="arena-types-grid">
                        ${Object.entries(ARENA_TYPES).map(([key, arena]) => `
                            <div class="arena-type-card">
                                <h5>${arena.name}</h5>
                                <p>${arena.description}</p>
                                <div class="arena-stats">
                                    <div>Tier: ${arena.tier}</div>
                                    <div>Training: ${arena.trainingBonus}x</div>
                                    <div>Capacity: ${arena.maxPlayers}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup arenas handlers
     */
    setupArenasHandlers(contentArea) {
        const buildBtn = contentArea.querySelector('#buildArenaBtn');
        if (buildBtn) {
            buildBtn.addEventListener('click', () => {
                const landId = contentArea.querySelector('#buildSportsLandSelect').value;
                const arenaType = contentArea.querySelector('#buildArenaTypeSelect').value;

                if (!landId || !arenaType) {
                    alert('Please select sports land and arena type');
                    return;
                }

                try {
                    const arena = sportsManager.buildArena(landId, arenaType);
                    alert(`Successfully built ${arena.name}! It's now generating revenue automatically.`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        }
        
        // Handle revenue collection
        const collectBtns = contentArea.querySelectorAll('.collect-arena-revenue-btn');
        collectBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const arenaId = btn.dataset.arenaId;
                try {
                    const result = sportsManager.collectArenaRevenue(arenaId);
                    alert(`Collected ${result.amount} ${result.coinSymbol}!`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });
    }

    /**
     * Render training view
     */
    renderTraining() {
        const sportsData = sportsManager.getSportsData();
        const allPlayers = [];
        // Collect all players
        for (const sport in sportsData.players) {
            if (Array.isArray(sportsData.players[sport])) {
                allPlayers.push(...sportsData.players[sport]);
            }
        }

        return `
            <div class="training-view">
                <h3>Training Center</h3>
                <div class="training-info">
                    <p>Train your players to improve their skills. Each training session costs sport coins.</p>
                </div>
                <div class="training-interface">
                    <div class="player-selection">
                        <h4>Select Player</h4>
                        <select id="trainingPlayerSelect" class="form-control">
                            <option value="">Choose a player...</option>
                            ${allPlayers.map(player => {
                                const sport = SPORTS_CATEGORIES[player.sport];
                                if (!sport) return '';
                                return `<option value="${player.id}">${sport.icon} ${player.name} - ${player.position}</option>`;
                            }).join('')}
                        </select>
                    </div>
                    <div id="trainingPlayerDetails" class="training-player-details">
                        ${allPlayers.length === 0 ? 
                            '<p class="no-items">You don\'t have any players yet. Visit the Players tab to mint one!</p>' : 
                            '<p class="no-items">Select a player to view training options</p>'
                        }
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup training handlers
     */
    setupTrainingHandlers(contentArea) {
        const playerSelect = contentArea.querySelector('#trainingPlayerSelect');
        const detailsArea = contentArea.querySelector('#trainingPlayerDetails');

        if (playerSelect) {
            // Pre-select if player was selected from player details
            if (this.selectedPlayer) {
                playerSelect.value = this.selectedPlayer;
                this.renderTrainingDetails(this.selectedPlayer, detailsArea);
                this.selectedPlayer = null;
            }

            playerSelect.addEventListener('change', () => {
                const playerId = playerSelect.value;
                if (playerId) {
                    this.renderTrainingDetails(playerId, detailsArea);
                } else {
                    detailsArea.innerHTML = '<p class="no-items">Select a player to view training options</p>';
                }
            });
        }
    }

    /**
     * Render training details for selected player
     */
    renderTrainingDetails(playerId, container) {
        const player = sportsManager.findPlayer(playerId);
        if (!player) return;

        const sport = SPORTS_CATEGORIES[player.sport];
        const skills = player.skills || { endurance: 50, strength: 50, precision: 50, speed: 50 };

        container.innerHTML = `
            <div class="training-details">
                <h4>${player.name} - ${sport.name}</h4>
                <p style="color: ${sport.color}; font-weight: bold; margin-bottom: 15px;">Position: ${player.position}</p>
                <div class="training-stats">
                    ${['endurance', 'strength', 'precision', 'speed'].map(stat => {
                        const trainingCost = 50; // Fixed cost per training session
                        return `
                            <div class="training-stat-row" style="margin-bottom: 15px; padding: 10px; border: 1px solid #333; border-radius: 6px;">
                                <div class="stat-info">
                                    <strong>${stat.charAt(0).toUpperCase() + stat.slice(1)}</strong>: ${skills[stat]}/100
                                    <div class="stat-progress-bar" style="width: 100%; height: 20px; background: #222; border-radius: 10px; overflow: hidden; margin-top: 5px;">
                                        <div class="stat-progress-fill" style="width: ${skills[stat]}%; height: 100%; background: ${sport.color}; transition: width 0.3s;"></div>
                                    </div>
                                </div>
                                <button class="train-stat-btn" 
                                        data-player-id="${playerId}" 
                                        data-stat="${stat}"
                                        style="margin-top: 8px; padding: 6px 12px; background: ${sport.color}; border: none; border-radius: 4px; color: white; cursor: pointer;"
                                        ${skills[stat] >= 100 ? 'disabled' : ''}>
                                    <i class="fas fa-arrow-up"></i> Train (${trainingCost} ${SPORT_COINS[sport.coin].symbol})
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="player-progress" style="margin-top: 20px; padding: 15px; background: #1a1a1a; border-radius: 8px;">
                    <h5>Player Stats</h5>
                    <div>Wins: ${player.matchesWon || 0}</div>
                    <div>Losses: ${player.matchesLost || 0}</div>
                    <div>Total Earnings: ${player.totalEarnings || 0} coins</div>
                </div>
            </div>
        `;

        // Setup train buttons
        container.querySelectorAll('.train-stat-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const playerId = btn.dataset.playerId;
                const stat = btn.dataset.stat;
                
                try {
                    const updatedPlayer = sportsManager.trainPlayerSkill(playerId, stat);
                    alert(`Successfully trained ${stat}! ${updatedPlayer.name} is getting stronger!`);
                    this.renderTrainingDetails(playerId, container);
                    
                    // Update coins display
                    const modal = document.getElementById('sportsModal');
                    if (modal) {
                        const coinsDisplay = modal.querySelector('.sports-coins-display');
                        if (coinsDisplay) {
                            coinsDisplay.innerHTML = this.renderCoinsDisplay();
                        }
                    }
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });
    }

    /**
     * Get next league level requirement
     */
    getNextLeagueLevel(currentLeague) {
        const current = LEAGUES[currentLeague];
        const leagues = Object.values(LEAGUES).sort((a, b) => a.tier - b.tier);
        const next = leagues.find(l => l.tier > current.tier);
        return next ? next.levelRequired : 'MAX';
    }

    /**
     * Render staking view
     */
    renderStaking() {
        const sportsData = sportsManager.getSportsData();
        
        return `
            <div class="staking-view">
                <h3>Token Staking</h3>
                
                <div class="staking-info">
                    <p>Stake your sport coins to earn passive rewards. Longer lock periods earn higher APY.</p>
                </div>

                <div class="active-stakes-section">
                    <h4>Active Stakes (${sportsData.stakes.filter(s => !s.claimed).length})</h4>
                    <div class="stakes-grid">
                        ${sportsData.stakes.filter(s => !s.claimed).length > 0 ?
                            sportsData.stakes.filter(s => !s.claimed).map(stake => {
                                const coin = SPORT_COINS[stake.coinType];
                                const period = STAKING_PERIODS[stake.period];
                                const timeLeft = stake.endDate - Date.now();
                                const canClaim = timeLeft <= 0;
                                const reward = stake.amount * (stake.apy / 100) * (period.days / 365);
                                
                                return `
                                    <div class="stake-card">
                                        <div class="stake-coin" style="color: ${coin.color}">
                                            ${coin.icon} ${coin.name}
                                        </div>
                                        <div class="stake-amount">${this.formatNumber(stake.amount)} ${coin.symbol}</div>
                                        <div class="stake-period">${period.name}</div>
                                        <div class="stake-apy">APY: ${stake.apy}%</div>
                                        <div class="stake-reward">Est. Reward: ${this.formatNumber(reward)}</div>
                                        <div class="stake-time">
                                            ${canClaim ? 
                                                '<span class="ready-badge">Ready to Claim!</span>' :
                                                `Time Left: ${this.formatTime(timeLeft)}`
                                            }
                                        </div>
                                        ${canClaim ? 
                                            `<button class="claim-stake-btn" data-stake-id="${stake.id}">
                                                <i class="fas fa-hand-holding-usd"></i> Claim
                                            </button>` :
                                            '<button class="action-btn" disabled>Locked</button>'
                                        }
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No active stakes</p>'
                        }
                    </div>
                </div>

                <div class="new-stake-section">
                    <h4>Create New Stake</h4>
                    <div class="stake-form">
                        <select id="stakeCoinSelect" class="form-control">
                            <option value="">Select Coin</option>
                            ${Object.entries(SPORT_COINS).map(([key, coin]) => 
                                `<option value="${key}">${coin.icon} ${coin.name} (${sportsData.coins[key]} available)</option>`
                            ).join('')}
                        </select>
                        <input type="number" id="stakeAmountInput" class="form-control" placeholder="Amount to stake" min="1">
                        <select id="stakePeriodSelect" class="form-control">
                            ${Object.entries(STAKING_PERIODS).map(([key, period]) => 
                                `<option value="${key}">${period.name}</option>`
                            ).join('')}
                        </select>
                        <button id="createStakeBtn" class="action-btn">
                            <i class="fas fa-lock"></i> Stake Tokens
                        </button>
                    </div>
                </div>

                <div class="staking-history">
                    <h4>Claimed Stakes</h4>
                    <div class="history-list">
                        ${sportsData.stakes.filter(s => s.claimed).length > 0 ?
                            sportsData.stakes.filter(s => s.claimed).map(stake => {
                                const coin = SPORT_COINS[stake.coinType];
                                return `
                                    <div class="history-item">
                                        <div>${coin.icon} ${this.formatNumber(stake.amount)} ${coin.symbol}</div>
                                        <div>Reward: ${this.formatNumber(stake.reward)}</div>
                                        <div>Claimed: ${new Date(stake.claimedAt).toLocaleDateString()}</div>
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No claim history</p>'
                        }
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup staking handlers
     */
    setupStakingHandlers(contentArea) {
        const createStakeBtn = contentArea.querySelector('#createStakeBtn');
        if (createStakeBtn) {
            createStakeBtn.addEventListener('click', () => {
                const coinType = contentArea.querySelector('#stakeCoinSelect').value;
                const amount = parseInt(contentArea.querySelector('#stakeAmountInput').value);
                const period = contentArea.querySelector('#stakePeriodSelect').value;

                if (!coinType || !amount || !period) {
                    alert('Please fill all fields');
                    return;
                }

                try {
                    const stake = sportsManager.stakeTokens(coinType, amount, period);
                    alert(`Successfully staked ${amount} ${SPORT_COINS[coinType].symbol}!`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        }

        // Claim buttons
        const claimBtns = contentArea.querySelectorAll('.claim-stake-btn');
        claimBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const stakeId = btn.dataset.stakeId;
                try {
                    const result = sportsManager.claimStake(stakeId);
                    alert(`Claimed ${this.formatNumber(result.total)} coins! (${this.formatNumber(result.reward)} reward)`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });
    }

    /**
     * Render teams view
     */
    renderTeams() {
        const sportsData = sportsManager.getSportsData();
        
        return `
            <div class="teams-view">
                <h3>Major League Teams</h3>
                
                <div class="teams-info">
                    <p>Create and manage professional teams. Requires Franchise Stadium.</p>
                </div>

                <div class="owned-teams-section">
                    <h4>Your Teams (${sportsData.teams.length})</h4>
                    <div class="teams-grid">
                        ${sportsData.teams.length > 0 ?
                            sportsData.teams.map(team => {
                                const sport = SPORTS_CATEGORIES[team.sport];
                                return `
                                    <div class="team-card" style="border-color: ${sport.color}">
                                        <h5>${team.name}</h5>
                                        <div class="team-sport">${sport.icon} ${sport.name}</div>
                                        <div class="team-record">
                                            Record: ${team.wins}W - ${team.losses}L
                                        </div>
                                        <div class="team-roster">
                                            Roster: ${team.roster.length} players
                                        </div>
                                        ${team.coach ? 
                                            `<div class="team-coach">${team.coach.name}</div>` :
                                            '<div class="no-coach">No coach hired</div>'
                                        }
                                        <div class="team-finances">
                                            <div>Revenue: ${this.formatNumber(team.totalRevenue)}</div>
                                            <div>Expenses: ${this.formatNumber(team.expenses)}</div>
                                        </div>
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No teams created yet</p>'
                        }
                    </div>
                </div>

                <div class="create-team-section">
                    <h4>Create New Team</h4>
                    <p>Requires: Franchise Stadium</p>
                    <div class="create-team-form">
                        <select id="teamSportSelect" class="form-control">
                            <option value="">Select Sport</option>
                            ${Object.values(SPORTS_CATEGORIES).map(sport => 
                                `<option value="${sport.id}">${sport.icon} ${sport.name}</option>`
                            ).join('')}
                        </select>
                        <input type="text" id="teamNameInput" class="form-control" placeholder="Team Name">
                        <button id="createTeamBtn" class="action-btn">
                            <i class="fas fa-plus"></i> Create Team
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup teams handlers
     */
    setupTeamsHandlers(contentArea) {
        const createTeamBtn = contentArea.querySelector('#createTeamBtn');
        if (createTeamBtn) {
            createTeamBtn.addEventListener('click', () => {
                const sportId = contentArea.querySelector('#teamSportSelect').value;
                const teamName = contentArea.querySelector('#teamNameInput').value;

                if (!sportId || !teamName) {
                    alert('Please provide sport and team name');
                    return;
                }

                try {
                    const team = sportsManager.createTeam(sportId, teamName);
                    alert(`Successfully created ${team.name}!`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        }
    }

    /**
     * List player for sale
     */
    listPlayerForSale(playerId) {
        const price = prompt('Enter sale price in coins:');
        if (!price) return;

        try {
            sportsManager.listPlayerForSale(playerId, parseInt(price));
            alert('Player listed for sale!');
            this.renderView(document.getElementById('sportsModal'));
        } catch (error) {
            alert(`Error: ${error.message}`);
        }
    }

    /**
     * Format number with commas
     */
    formatNumber(num) {
        return Math.floor(num).toLocaleString();
    }

    /**
     * Format time remaining
     */
    formatTime(ms) {
        const days = Math.floor(ms / (24 * 60 * 60 * 1000));
        const hours = Math.floor((ms % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        return `${days}d ${hours}h`;
    }

    /**
     * Render calendar/matches view
     */
    renderCalendar() {
        console.log('renderCalendar() called');
        
        // Generate matches
        try {
            console.log('Calling generateScheduledMatches...');
            sportsManager.generateScheduledMatches();
            console.log('generateScheduledMatches completed');
        } catch (error) {
            console.error('Error in generateScheduledMatches:', error);
            return `<div class="error-message"><h3>Error generating matches</h3><p>${error.message}</p></div>`;
        }
        
        const sportsData = sportsManager.getSportsData();
        console.log('Sports data retrieved:', sportsData);

        return `
            <div class="calendar-view">
                <h3>Match Calendar & Schedule</h3>
                
                <div class="calendar-info">
                    <p><strong>Matches run daily at:</strong> ${GAME_SCHEDULE.daily_slots.map(s => s.name + ' (' + s.hour + ':' + String(s.minute).padStart(2, '0') + ')').join(', ')}</p>
                    <p>Registration opens 30 minutes before • Betting closes 5 minutes before</p>
                </div>

                <div class="sport-filter-tabs">
                    ${Object.values(SPORTS_CATEGORIES).map(sport => `
                        <button class="sport-filter-btn" data-sport="${sport.id}" style="border-color: ${sport.color}">
                            ${sport.icon} ${sport.name}
                        </button>
                    `).join('')}
                </div>

                <div id="matchesContainer" class="matches-container">
                    <p class="no-items">Select a sport to view matches</p>
                </div>
            </div>
        `;
    }

    /**
     * Setup calendar handlers
     */
    setupCalendarHandlers(contentArea) {
        const filterBtns = contentArea.querySelectorAll('.sport-filter-btn');
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const sportId = btn.dataset.sport;
                
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                this.renderMatchesForSport(sportId, contentArea);
            });
        });
    }

    /**
     * Render matches for a sport
     */
    renderMatchesForSport(sportId, contentArea) {
        const container = contentArea.querySelector('#matchesContainer');
        const sportsData = sportsManager.getSportsData();
        const allMatches = sportsData.scheduledMatches.filter(m => m.sport === sportId);
        
        if (allMatches.length === 0) {
            container.innerHTML = '<p class="no-items">No matches scheduled</p>';
            return;
        }

        const sport = SPORTS_CATEGORIES[sportId];
        const now = Date.now();

        const upcomingMatches = allMatches.filter(m => m.matchTime > now && m.status === 'open')
            .sort((a, b) => a.matchTime - b.matchTime);

        container.innerHTML = `
            <h4>Upcoming ${sport.name} Matches</h4>
            <div class="matches-grid">
                ${upcomingMatches.map(match => {
                    const league = LEAGUES[match.league];
                    const matchDate = new Date(match.matchTime);
                    const timeUntil = match.matchTime - now;
                    const canRegister = timeUntil <= (GAME_SCHEDULE.registration_window * 60 * 1000) && timeUntil > 0;
                    const bettingOpen = timeUntil > (GAME_SCHEDULE.betting_closes * 60 * 1000);
                    const hasTicket = sportsManager.hasTicketAccess(match.id);

                    return `
                        <div class="match-card" style="border-color: ${league.color}">
                            <div class="match-header">
                                <h5>${match.slotName}</h5>
                                <span class="match-league" style="background: ${league.color}">${league.name}</span>
                            </div>
                            <div class="match-time">
                                <i class="fas fa-clock"></i> ${matchDate.toLocaleString()}
                            </div>
                            <div class="match-time-until">
                                Starts in: ${this.formatTimeUntil(timeUntil)}
                            </div>
                            <div class="match-stats">
                                <div>Registered: ${match.registeredPlayers.length}</div>
                                <div>Prize Pool: ${this.formatNumber(match.prizePool)} ${SPORT_COINS[sport.coin].symbol}</div>
                                <div>Total Bets: ${this.formatNumber(match.totalBets)} ${SPORT_COINS[sport.coin].symbol}</div>
                            </div>
                            <div class="match-players">
                                ${match.registeredPlayers.map(p => {
                                    const player = sportsManager.findPlayer(p.playerId);
                                    return player ? `<div class="match-player-item">${player.name} (Lvl ${player.stats.level})</div>` : '';
                                }).join('')}
                                ${match.registeredPlayers.length === 0 ? '<p class="no-items">No players yet</p>' : ''}
                            </div>
                            <div class="match-actions">
                                ${canRegister ? 
                                    `<button class="action-btn register-match-btn" data-match-id="${match.id}">
                                        <i class="fas fa-user-plus"></i> Register (${MATCH_FEES[match.league]} coins)
                                    </button>` :
                                    '<button class="action-btn" disabled>Registration Closed</button>'
                                }
                                ${hasTicket && bettingOpen && match.registeredPlayers.length >= 2 ?
                                    `<button class="action-btn bet-match-btn" data-match-id="${match.id}">
                                        <i class="fas fa-money-bill-wave"></i> Place Bet
                                    </button>` :
                                    !hasTicket ? '<button class="action-btn" disabled>Need Ticket to Bet</button>' :
                                    !bettingOpen ? '<button class="action-btn" disabled>Betting Closed</button>' :
                                    '<button class="action-btn" disabled>Need 2+ Players</button>'
                                }
                                ${match.registeredPlayers.length >= 2 && match.matchTime < now ? 
                                    `<button class="action-btn simulate-match-btn" data-match-id="${match.id}">
                                        <i class="fas fa-play"></i> Simulate Match
                                    </button>` : ''
                                }
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        // Setup action buttons
        container.querySelectorAll('.register-match-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showRegisterDialog(btn.dataset.matchId);
            });
        });

        container.querySelectorAll('.bet-match-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showBetDialog(btn.dataset.matchId);
            });
        });

        container.querySelectorAll('.simulate-match-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                try {
                    const result = sportsManager.simulateMatch(btn.dataset.matchId);
                    alert(`Match Complete!\nWinner: ${result.winnerName}\nLoser: ${result.loserName}\nPrize: ${this.formatNumber(result.prizePool)} coins`);
                    this.renderMatchesForSport(sportId, contentArea);
                    
                    // Update coins display
                    const modal = document.getElementById('sportsModal');
                    if (modal) {
                        const coinsDisplay = modal.querySelector('.sports-coins-display');
                        if (coinsDisplay) {
                            coinsDisplay.innerHTML = this.renderCoinsDisplay();
                        }
                    }
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        });
    }

    /**
     * Show register dialog
     */
    showRegisterDialog(matchId) {
        const match = sportsManager.findScheduledMatch(matchId);
        const sport = SPORTS_CATEGORIES[match.sport];
        const sportsData = sportsManager.getSportsData();
        const players = sportsData.players[match.sport].filter(p => p.stats.league === match.league);

        const dialog = document.createElement('div');
        dialog.className = 'sport-selection-dialog';
        dialog.innerHTML = `
            <div class="dialog-overlay"></div>
            <div class="dialog-content">
                <h3>Register for Match</h3>
                <p>League: ${LEAGUES[match.league].name}</p>
                <p>Entry Fee: ${MATCH_FEES[match.league]} ${SPORT_COINS[sport.coin].symbol}</p>
                
                <h4>Select Player</h4>
                ${players.length > 0 ? `
                    <select id="registerPlayerSelect" class="form-control">
                        <option value="">Choose player...</option>
                        ${players.map(p => 
                            `<option value="${p.id}">${p.name} (Lvl ${p.stats.level})</option>`
                        ).join('')}
                    </select>
                    <button class="action-btn" id="confirmRegisterBtn">
                        <i class="fas fa-check"></i> Confirm Registration
                    </button>
                ` : '<p class="no-items">No eligible players for this league</p>'}
                <button class="cancel-btn">Cancel</button>
            </div>
        `;

        document.body.appendChild(dialog);

        const confirmBtn = dialog.querySelector('#confirmRegisterBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const playerId = dialog.querySelector('#registerPlayerSelect').value;
                if (!playerId) {
                    alert('Please select a player');
                    return;
                }

                try {
                    sportsManager.registerForMatch(playerId, matchId);
                    alert('Successfully registered for match!');
                    dialog.remove();
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        }

        dialog.querySelector('.cancel-btn').addEventListener('click', () => {
            dialog.remove();
        });
    }

    /**
     * Show bet dialog
     */
    showBetDialog(matchId) {
        const match = sportsManager.findScheduledMatch(matchId);
        const sport = SPORTS_CATEGORIES[match.sport];

        const dialog = document.createElement('div');
        dialog.className = 'sport-selection-dialog';
        dialog.innerHTML = `
            <div class="dialog-overlay"></div>
            <div class="dialog-content">
                <h3>Place Bet</h3>
                <p>Match: ${LEAGUES[match.league].name} - ${new Date(match.matchTime).toLocaleString()}</p>
                
                <h4>Bet On Player</h4>
                <div class="bet-players-list">
                    ${match.registeredPlayers.map(p => {
                        const player = sportsManager.findPlayer(p.playerId);
                        const odds = sportsManager.calculateOdds(p.playerId, match);
                        return `
                            <div class="bet-player-option">
                                <div>
                                    <strong>${player.name}</strong><br>
                                    Level ${player.stats.level} | Odds: ${odds.toFixed(2)}x
                                </div>
                                <button class="action-btn select-player-bet-btn" data-player-id="${p.playerId}" data-odds="${odds}">
                                    Select
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div id="betAmountSection" style="display: none; margin-top: 20px;">
                    <h4>Bet Amount</h4>
                    <input type="number" id="betAmountInput" class="form-control" placeholder="Amount in ${SPORT_COINS[sport.coin].symbol}" min="1">
                    <p id="potentialWinDisplay"></p>
                    <button class="action-btn" id="confirmBetBtn">
                        <i class="fas fa-check"></i> Place Bet
                    </button>
                </div>
                
                <button class="cancel-btn">Cancel</button>
            </div>
        `;

        document.body.appendChild(dialog);

        let selectedPlayerId = null;
        let selectedOdds = 0;

        dialog.querySelectorAll('.select-player-bet-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedPlayerId = btn.dataset.playerId;
                selectedOdds = parseFloat(btn.dataset.odds);
                
                dialog.querySelectorAll('.select-player-bet-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                dialog.querySelector('#betAmountSection').style.display = 'block';
            });
        });

        const betInput = dialog.querySelector('#betAmountInput');
        const potentialWin = dialog.querySelector('#potentialWinDisplay');
        
        if (betInput && potentialWin) {
            betInput.addEventListener('input', () => {
                const amount = parseFloat(betInput.value) || 0;
                const win = amount * selectedOdds;
                potentialWin.textContent = `Potential Win: ${this.formatNumber(win)} ${SPORT_COINS[sport.coin].symbol}`;
            });
        }

        const confirmBtn = dialog.querySelector('#confirmBetBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                const amount = parseFloat(betInput.value);
                if (!amount || amount <= 0) {
                    alert('Please enter a valid bet amount');
                    return;
                }

                if (!selectedPlayerId) {
                    alert('Please select a player');
                    return;
                }

                try {
                    const bet = sportsManager.placeBet(matchId, selectedPlayerId, amount);
                    alert(`Bet placed! Potential win: ${this.formatNumber(bet.potentialWin)} ${SPORT_COINS[sport.coin].symbol}`);
                    dialog.remove();
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        }

        dialog.querySelector('.cancel-btn').addEventListener('click', () => {
            dialog.remove();
        });
    }

    /**
     * Render tickets view
     */
    renderTickets() {
        console.log('renderTickets() called');
        const sportsData = sportsManager.getSportsData() || {};
        const now = Date.now();
        // Default to empty arrays if undefined
        const seasonTickets = Array.isArray(sportsData.seasonTickets) ? sportsData.seasonTickets : [];
        const gameTickets = Array.isArray(sportsData.gameTickets) ? sportsData.gameTickets : [];
        console.log('Tickets data retrieved:', { seasonTickets, gameTickets });

        return `
            <div class="tickets-view">
                <h3>Tickets & Access</h3>
                
                <div class="tickets-info">
                    <p>Purchase tickets to watch and bet on matches</p>
                    <p><strong>Single Game:</strong> ${TICKET_PRICES.single_game} coins per match</p>
                    <p><strong>Season Pass:</strong> ${TICKET_PRICES.season_pass} coins (30 days, unlimited matches)</p>
                </div>

                <div class="season-tickets-section">
                    <h4>Your Season Passes</h4>
                    <div class="tickets-grid">
                        ${seasonTickets.filter(t => t.expiresAt > now).length > 0 ?
                            seasonTickets.filter(t => t.expiresAt > now).map(ticket => {
                                const sport = SPORTS_CATEGORIES[ticket.sport];
                                const daysLeft = Math.ceil((ticket.expiresAt - now) / (24 * 60 * 60 * 1000));
                                return `
                                    <div class="ticket-card" style="border-color: ${sport.color}">
                                        <div class="ticket-sport">${sport.icon} ${sport.name}</div>
                                        <div class="ticket-type">Season Pass</div>
                                        <div class="ticket-expires">Expires in ${daysLeft} days</div>
                                        <div class="ticket-games">Games Attended: ${ticket.gamesAttended}</div>
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No active season passes</p>'
                        }
                    </div>
                </div>

                <div class="buy-season-ticket-section">
                    <h4>Buy Season Pass</h4>
                    <div class="buy-ticket-form">
                        <select id="seasonSportSelect" class="form-control">
                            <option value="">Select Sport</option>
                            ${Object.values(SPORTS_CATEGORIES).map(sport => 
                                `<option value="${sport.id}">${sport.icon} ${sport.name}</option>`
                            ).join('')}
                        </select>
                        <button id="buySeasonBtn" class="action-btn">
                            <i class="fas fa-ticket-alt"></i> Buy Season Pass (${TICKET_PRICES.season_pass} coins)
                        </button>
                    </div>
                </div>

                <div class="game-tickets-section">
                    <h4>Single Game Tickets</h4>
                    <p>Purchase tickets from the Matches calendar when you're ready to watch/bet</p>
                    <div class="tickets-grid">
                        ${gameTickets.length > 0 ?
                            gameTickets.map(ticket => {
                                const match = sportsManager.findScheduledMatch(ticket.matchId);
                                if (!match) return '';
                                const sport = SPORTS_CATEGORIES[ticket.sport];
                                return `
                                    <div class="ticket-card" style="border-color: ${sport.color}">
                                        <div class="ticket-sport">${sport.icon} ${sport.name}</div>
                                        <div class="ticket-type">Single Game</div>
                                        <div class="ticket-match">${LEAGUES[match.league].name}</div>
                                        <div class="ticket-time">${new Date(match.matchTime).toLocaleString()}</div>
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No game tickets purchased</p>'
                        }
                    </div>
                </div>

                <div class="betting-history-section">
                    <h4>Your Bets</h4>
                    <div class="bets-list">
                        ${sportsData.bets.length > 0 ?
                            sportsData.bets.slice(-10).reverse().map(bet => {
                                const match = sportsManager.findScheduledMatch(bet.matchId);
                                const player = sportsManager.findPlayer(bet.playerId);
                                const statusClass = bet.status === 'won' ? 'won' : bet.status === 'lost' ? 'lost' : 'pending';
                                return `
                                    <div class="bet-item ${statusClass}">
                                        <div>
                                            <strong>${player ? player.name : 'Unknown'}</strong><br>
                                            ${match ? LEAGUES[match.league].name : 'Match'} | ${new Date(bet.placedAt).toLocaleDateString()}
                                        </div>
                                        <div>
                                            Bet: ${this.formatNumber(bet.amount)}<br>
                                            Odds: ${bet.odds.toFixed(2)}x
                                        </div>
                                        <div class="bet-status">
                                            ${bet.status === 'won' ? `Won: ${this.formatNumber(bet.winnings)}` :
                                              bet.status === 'lost' ? 'Lost' :
                                              'Pending'}
                                        </div>
                                    </div>
                                `;
                            }).join('')
                            : '<p class="no-items">No bets placed yet</p>'
                        }
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup tickets handlers
     */
    setupTicketsHandlers(contentArea) {
        const buySeasonBtn = contentArea.querySelector('#buySeasonBtn');
        if (buySeasonBtn) {
            buySeasonBtn.addEventListener('click', () => {
                const sportId = contentArea.querySelector('#seasonSportSelect').value;
                if (!sportId) {
                    alert('Please select a sport');
                    return;
                }

                try {
                    const ticket = sportsManager.buySeasonTicket(sportId);
                    alert(`Successfully purchased ${SPORTS_CATEGORIES[sportId].name} Season Pass!`);
                    this.renderView(document.getElementById('sportsModal'));
                } catch (error) {
                    alert(`Error: ${error.message}`);
                }
            });
        }
    }

    /**
     * Format time until match
     */
    formatTimeUntil(ms) {
        if (ms < 0) return 'Started';
        
        const minutes = Math.floor(ms / (60 * 1000));
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d ${hours % 24}h`;
        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        return `${minutes}m`;
    }

    /**
     * Close sports menu
     */
    close() {
        const modal = document.getElementById('sportsModal');
        if (modal) {
            modal.remove();
        }
    }
}

// Create global instance
const sportsMenu = new SportsMenu();

// Export
if (typeof window !== 'undefined') {
    window.sportsMenu = sportsMenu;
}
