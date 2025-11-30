/**
 * MAP MODAL COMPONENT
 * Interactive map UI for player travel
 */

class MapModal {
    // Show the old crafting page
    showCraftsModal(locationId) {
        // Use the existing CraftOptionsPanel for the location
        new window.CraftOptionsPanel(locationId);
    }

    // Show Inn Keeper NFT minting modal for Joy
    showInnKeeperModal(locationId) {
        // Remove any existing modal
        const existing = document.getElementById('innKeeperModal');
        if (existing) existing.remove();
        // Create modal
        const modal = document.createElement('div');
        modal.id = 'innKeeperModal';
        modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:10020;';
        const content = document.createElement('div');
        content.style.cssText = 'background:#fff;padding:36px 28px;border-radius:16px;max-width:500px;width:90vw;box-shadow:0 8px 32px rgba(0,0,0,0.18);display:flex;flex-direction:column;align-items:center;';
        content.innerHTML = `
            <h2 style='margin-bottom:18px;color:#334155;'><i class='fas fa-bed'></i> Inn Keeper NFTs</h2>
            <p style='margin-bottom:16px;'>Purchase these NFTs to add them to your dashboard. Once owned, you can mint Joy tokens for sale or use Horses for travel bonuses.</p>
            <div class='nft-detail-card nft-for-sale' style='margin-bottom:18px;max-width:320px;'>
                <div class='nft-state-badge'>🔥 FOR SALE</div>
                <div class='nft-preview'>
                    <img src='https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=200&h=150&fit=crop' alt='Inn Keeper NFT' style='width:100%;border-radius:8px;'>
                </div>
                <div class='nft-detail-info' style='padding:12px;'>
                    <h5>Inn Keeper NFT</h5>
                    <div class='nft-type-badge'>inn_keeper</div>
                    <div class='nft-rarity rarity-rare'>Rare</div>
                    <div class='nft-price'>100 GT</div>
                </div>
            </div>
            <button id='buyInnKeeperNftBtn' style='padding:12px 32px;margin-bottom:12px;background:#22c55e;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;'>Buy Inn Keeper NFT</button>
            <div class='nft-detail-card nft-for-sale' style='margin-bottom:18px;max-width:320px;'>
                <div class='nft-state-badge'>🔥 FOR SALE</div>
                <div class='nft-preview'>
                    <img src='https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80' alt='Horse Production NFT' style='width:100%;border-radius:8px;'>
                </div>
                <div class='nft-detail-info' style='padding:12px;'>
                    <h5>Horse Production NFT</h5>
                    <div class='nft-type-badge'>horse_production</div>
                    <div class='nft-rarity rarity-epic'>Epic</div>
                    <div class='nft-price'>150 GT</div>
                </div>
            </div>
            <button id='buyHorseProductionNftBtn' style='padding:12px 32px;margin-bottom:12px;background:#f59e0b;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;'>Buy Horse Production NFT</button>
            <button id='mintJoyBtn' style='padding:12px 32px;margin-bottom:16px;background:#3b82f6;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;' disabled>Mint Joy Token</button>
            <button id='closeInnKeeperModal' style='padding:10px 28px;background:#64748b;color:#fff;border:none;border-radius:8px;cursor:pointer;'>Close</button>
        `;
        modal.appendChild(content);
        document.body.appendChild(modal);
        document.getElementById('closeInnKeeperModal').onclick = () => modal.remove();
        const mintBtn = document.getElementById('mintJoyBtn');
        document.getElementById('buyInnKeeperNftBtn').onclick = () => {
            const user = accountManager.currentUser;
            if (!user || !user.resources || typeof user.resources.game_tokens !== 'number') {
                alert('No user or wallet found!');
                return;
            }
            if (user.resources.game_tokens < 100) {
                alert('Not enough Gold Tokens (GT) to buy this NFT!');
                return;
            }
            // Deduct 100 GT
            user.resources.game_tokens -= 100;
            // Add Inn Keeper NFT to dashboard/portfolio
            if (!user.portfolio) user.portfolio = {};
            if (!user.portfolio.individualLands) user.portfolio.individualLands = [];
            user.portfolio.individualLands.push({
                type: 'inn_keeper',
                name: 'Inn Keeper NFT',
                location: locationId,
                rarity: 'rare',
                image: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=200&h=150&fit=crop',
                mintedJoy: 0
            });
            accountManager.saveUsers();
            window.dispatchEvent(new Event('userDataUpdated'));
            mintBtn.disabled = false;
            mintBtn.textContent = 'Mint Joy Token';
            alert('Inn Keeper NFT purchased and added to your dashboard!');
        };
        document.getElementById('buyHorseProductionNftBtn').onclick = () => {
            const user = accountManager.currentUser;
            if (!user || !user.resources || typeof user.resources.game_tokens !== 'number') {
                alert('No user or wallet found!');
                return;
            }
            if (user.resources.game_tokens < 150) {
                alert('Not enough Gold Tokens (GT) to buy this NFT!');
                return;
            }
            // Deduct 150 GT
            user.resources.game_tokens -= 150;
            // Add Horse Production NFT to dashboard/portfolio
            if (!user.portfolio) user.portfolio = {};
            if (!user.portfolio.individualLands) user.portfolio.individualLands = [];
            user.portfolio.individualLands.push({
                type: 'horse_production',
                name: 'Horse Production NFT',
                location: locationId,
                rarity: 'epic',
                image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
                travelBonus: 10
            });
            accountManager.saveUsers();
            window.dispatchEvent(new Event('userDataUpdated'));
            alert('Horse Production NFT purchased and added to your dashboard!');
        };
        mintBtn.onclick = () => {
            alert('Joy token minted!');
        };
    }
    constructor() {
        this.isVisible = false;
        this.selectedLocation = null;
        this.init();
    }

    init() {
        this.createMapHTML();
        this.setupEventListeners();
        
        // Add Joy to user state if not present
        const user = accountManager.currentUser;
        if (user && typeof user.joy !== 'number') {
            user.joy = 100;
            accountManager.saveUsers();
        }
        // Joy decrease timer
        if (typeof window.joyInterval === 'undefined') {
            window.joyInterval = setInterval(() => {
                const user = accountManager.currentUser;
                if (user && typeof user.joy === 'number' && user.joy > 0) {
                    user.joy -= 1;
                    accountManager.saveUsers();
                    // Optionally update UI
                    const joyDisplay = document.getElementById('mapJoyDisplay');
                    if (joyDisplay) joyDisplay.textContent = `Joy: ${user.joy}`;
                }
            }, 5000);
        }
    }

    createMapHTML() {
        const mapHTML = `
            <div id="mapModal" class="map-modal">
                <div class="map-container">
                    <div class="map-header">
                        <h2><i class="fas fa-map"></i> World Map</h2>
                        <div id="mapSpeedDisplay" style="margin-left:24px; font-size:1.1rem; color:#22c55e; font-weight:bold; display:inline-block;"></div>
                        <div id="mapPowerDisplay" style="margin-left:12px; font-size:1.1rem; color:#f59e0b; font-weight:bold; display:inline-block;"></div>
                        <div id="mapJoyDisplay" style="margin-left:12px; font-size:1.1rem; color:#3b82f6; font-weight:bold; display:inline-block;"></div>
                        <button class="map-close" id="mapClose">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="map-content">
                        <div class="map-sidebar">
                            <div class="location-details" id="locationDetails" style="display:none;">
                                <h3><i class="fas fa-info-circle"></i> Location Details</h3>
                                <div id="locationDetailsContent"></div>
                            </div>
                            <div class="all-towns-list">
                                <h3><i class="fas fa-city"></i> All Towns & Locations</h3>
                                <div id="allTownsList"></div>
                            </div>
                        </div>
                        <div class="map-canvas-wrapper">
                            <div class="map-canvas" id="mapCanvas">
                                <img src="assets/map.jpg" alt="World Map" class="map-image" id="mapImage">
                                <div class="map-markers" id="mapMarkers"></div>
                                <div class="player-marker" id="playerMarker">
                                    <i class="fas fa-user-circle"></i>
                                </div>
                            </div>
                        </div>
                        <div class="map-right-panel">
                            <div class="current-location-info">
                                <h3><i class="fas fa-map-marker-alt"></i> Current Location</h3>
                                <div id="currentLocationDisplay"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', mapHTML);
    }

    setupEventListeners() {
        // Close button
        const closeBtn = document.getElementById('mapClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }

        // Close on backdrop click
        const modal = document.getElementById('mapModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.hide();
            });
        }

        // Map click for location selection
        const mapCanvas = document.getElementById('mapCanvas');
        if (mapCanvas) {
            mapCanvas.addEventListener('click', (e) => {
                if (e.target.closest('.location-marker')) {
                    const locationId = e.target.closest('.location-marker').dataset.locationId;
                    this.selectLocation(locationId);
                }
            });
        }

        // Listen for location changes
        window.addEventListener('locationChanged', () => {
            if (this.isVisible) {
                this.updateMapDisplay();
            }
        });

        // Handle window resize to reposition markers
        window.addEventListener('resize', () => {
            if (this.isVisible) {
                this.renderLocationMarkers();
                this.updatePlayerPosition();
            }
        });

        // Wait for map image to load before positioning markers
        const mapImage = document.getElementById('mapImage');
        if (mapImage) {
            mapImage.addEventListener('load', () => {
                this.renderLocationMarkers();
                this.updatePlayerPosition();
            });
        }

        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isVisible) {
                this.hide();
            }
        });
        
        // Listen for user data updates from accountManager
        window.addEventListener('userDataUpdated', () => {
            if (this.isVisible) {
                this.updateMapDisplay();
            }
        });
    }

    show() {
        const modal = document.getElementById('mapModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            this.isVisible = true;
            this.updateMapDisplay();
            this.updateResourceDisplay();
        }
    }

    hide() {
        const modal = document.getElementById('mapModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            this.isVisible = false;
            this.selectedLocation = null;
        }
    }

    updateResourceDisplay() {
        const display = document.getElementById('mapResourceDisplay');
        const powerDisplay = document.getElementById('mapPowerDisplay');
        const joyDisplay = document.getElementById('mapJoyDisplay');
        const speedDisplay = document.getElementById('mapSpeedDisplay');
        const user = accountManager.currentUser;
        // Always load power from dashboard source
        let power = 0;
        if (user && user.resources && typeof user.resources.power === 'number') {
            power = user.resources.power;
        }
        // Calculate player speed
        let speed = 5;
        if (user && user.portfolio && Array.isArray(user.portfolio.individualLands)) {
            user.portfolio.individualLands.forEach(nft => {
                if (nft.type === 'horses' && nft.speedBonus) {
                    speed += nft.speedBonus;
                }
            });
        }
        if (speedDisplay) {
            speedDisplay.textContent = `Speed: ${speed}`;
        }
        if (powerDisplay) {
            powerDisplay.textContent = `Power: ${power}`;
        }
        if (joyDisplay) {
            joyDisplay.textContent = `Joy: ${user.joy || 0}`;
        }
        if (!display) return;
        if (!user || !user.resources) {
            display.innerHTML = '<span style="color: #aaa;">No resources</span>';
            return;
        }
        const res = user.resources;
        const resourceIcons = {
            wood: '🌲',
            stone: '🪨',
            metals: '⚒️',
            cloth: '🧵',
            leather: '🦌',
            electricity: '⚡',
            game_tokens: '🪙'
        };
        
        // Group resources by base type and tier
        const resourceGroups = {};
        Object.entries(res).forEach(([key, amount]) => {
            if (key === 'game_tokens') {
                // Show game_tokens separately
                resourceGroups['game_tokens'] = { 'gt': amount };
                return;
            }
            const match = key.match(/^(.+)_t(\d+)$/);
            if (match) {
                const [, baseType, tier] = match;
                if (!resourceGroups[baseType]) {
                    resourceGroups[baseType] = {};
                }
                resourceGroups[baseType][`t${tier}`] = amount;
            }
        });
        
        display.innerHTML = Object.entries(resourceGroups)
            .map(([baseType, tiers]) => {
                const icon = resourceIcons[baseType] || '📦';
                if (baseType === 'game_tokens') {
                    return `<span class="resource-item" title="Game Tokens">${icon} ${tiers.gt.toLocaleString()}</span>`;
                }
                const tierKeys = Object.keys(tiers).sort();
                const tiersHTML = tierKeys.map(tier => `${tier.toUpperCase()}: ${tiers[tier].toLocaleString()}`).join(', ');
                return `<span class="resource-item" title="${baseType} (${tiersHTML})">${icon} ${baseType}</span>`;
            })
            .join('');
        
        // Update dashboard if it exists
        if (window.investmentDashboard && typeof window.investmentDashboard.updateDisplay === 'function') {
            window.investmentDashboard.updateDisplay();
        }
        
        // Update bank menu if it exists
        if (window.bankMenu && typeof window.bankMenu.renderBankLists === 'function') {
            window.bankMenu.renderBankLists();
        }
    }

    updateMapDisplay() {
        this.renderLocationMarkers();
        this.updatePlayerPosition();
        this.updateCurrentLocationInfo();
        this.updateAllTownsList();
        this.updateResourceDisplay();
    }

    renderLocationMarkers() {
        const markersContainer = document.getElementById('mapMarkers');
        const mapImage = document.getElementById('mapImage');
        if (!markersContainer || !mapImage) return;

        markersContainer.innerHTML = '';

        // Get the actual rendered size of the map image
        const mapWidth = mapImage.clientWidth || 1408;
        const mapHeight = mapImage.clientHeight || 793;
        const scaleX = mapWidth / 1408;
        const scaleY = mapHeight / 793;

        const user = accountManager.currentUser;
        const unlockedTowns = user?.unlockedTowns || [];
        
        // Get all players and their locations
        const playersAtLocations = this.getPlayersAtLocations();
        const playerColors = this.getPlayerColors();
        
        Object.values(MAP_LOCATIONS).forEach(location => {
            if (location.id === 'starter_zone') return; // Skip starter zone

            const marker = document.createElement('div');
            let markerClass = 'location-marker';
            if (location.markerClass) markerClass += ' ' + location.markerClass;
            marker.className = markerClass;
            marker.dataset.locationId = location.id;
            marker.style.left = (location.x * scaleX) + 'px';
            marker.style.top = (location.y * scaleY) + 'px';
            marker.title = location.name;

            // Check if town is unlocked
            const isUnlocked = unlockedTowns.includes(location.id);
            const isAccessible = locationManager.isAtLocation(location.id);

            if (isAccessible) {
                marker.classList.add('current');
            } else if (!isUnlocked) {
                marker.classList.add('locked');
            }
            
            // Add player color if any player is at this location
            const playersHere = playersAtLocations[location.id];
            if (playersHere && playersHere.length > 0) {
                marker.classList.add('has-players');
                
                // Create colored rings for each player at this location
                playersHere.forEach((player, index) => {
                    const playerRing = document.createElement('div');
                    playerRing.className = 'player-ring';
                    playerRing.style.setProperty('--player-color', playerColors[player.username]);
                    playerRing.style.setProperty('--ring-index', index);
                    marker.appendChild(playerRing);
                });
                
                // Update title to show who's here
                const playerNames = playersHere.map(p => p.username).join(', ');
                marker.title = `${location.name}\nPlayers: ${playerNames}`;
            }

            // Create 3-character abbreviation from name
            const abbreviation = location.abbreviation || this.getAbbreviation(location.name, location.tier);

            // Build marker content
            let markerContent = abbreviation;
            if (!isUnlocked) {
                markerContent += '<div class="marker-lock">🔒</div>';
            }

            marker.innerHTML = markerContent;
            
            // Re-append player rings after innerHTML (since innerHTML clears children)
            if (playersHere && playersHere.length > 0) {
                playersHere.forEach((player, index) => {
                    const playerRing = document.createElement('div');
                    playerRing.className = 'player-ring';
                    playerRing.style.setProperty('--player-color', playerColors[player.username]);
                    playerRing.style.setProperty('--ring-index', index);
                    marker.appendChild(playerRing);
                });
            }

            markersContainer.appendChild(marker);
        });
    }
    
    // Get all players and group them by location
    getPlayersAtLocations() {
        const playersAtLocations = {};
        if (!accountManager.users) return playersAtLocations;
        
        console.log('[MapModal] Getting players at locations, all users:', 
            Object.keys(accountManager.users).map(username => ({
                username,
                location: accountManager.users[username]?.location?.currentLocation
            }))
        );
        
        Object.values(accountManager.users).forEach(user => {
            if (user.location && user.location.currentLocation) {
                const locationId = user.location.currentLocation;
                if (!playersAtLocations[locationId]) {
                    playersAtLocations[locationId] = [];
                }
                playersAtLocations[locationId].push(user);
            }
        });
        
        console.log('[MapModal] Players at locations:', playersAtLocations);
        
        return playersAtLocations;
    }
    
    // Assign unique colors to each player
    getPlayerColors() {
        const colors = [
            'rgba(0, 191, 255, 0.8)',    // Cyan
            'rgba(255, 0, 255, 0.8)',    // Magenta
            'rgba(255, 255, 0, 0.8)',    // Yellow
            'rgba(0, 255, 128, 0.8)',    // Spring Green
            'rgba(255, 128, 0, 0.8)',    // Orange
            'rgba(128, 0, 255, 0.8)',    // Purple
            'rgba(0, 255, 255, 0.8)',    // Aqua
            'rgba(255, 64, 64, 0.8)',    // Red
            'rgba(128, 255, 128, 0.8)',  // Light Green
            'rgba(64, 224, 208, 0.8)',   // Turquoise
        ];
        
        const playerColors = {};
        if (!accountManager.users) return playerColors;
        
        const usernames = Object.keys(accountManager.users).sort(); // Sort for consistency
        usernames.forEach((username, index) => {
            playerColors[username] = colors[index % colors.length];
        });
        
        return playerColors;
    }

    // Helper function to create 3-character abbreviation
    getAbbreviation(name, tier) {
        // Option 1: Use first 3 letters of name
        // return name.substring(0, 3).toUpperCase();
        
        // Option 2: Use tier number (T1, T2, T3, T4)
        // return `T${tier}`;
        
        // Option 3: Use initials from multi-word names, or first 3 chars for single word
        const words = name.split(' ');
        if (words.length >= 3) {
            return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
        } else if (words.length === 2) {
            return (words[0][0] + words[1][0] + words[1][1]).toUpperCase();
        } else {
            return name.substring(0, 3).toUpperCase();
        }
    }

    updatePlayerPosition() {
        const playerMarker = document.getElementById('playerMarker');
        const mapImage = document.getElementById('mapImage');
        if (!playerMarker || !mapImage) return;

        // Get the actual rendered size of the map
        const mapWidth = mapImage.clientWidth || 1408;
        const mapHeight = mapImage.clientHeight || 793;
        const scaleX = mapWidth / 1408;
        const scaleY = mapHeight / 793;

        const pos = locationManager.playerPosition;
        playerMarker.style.left = (pos.x * scaleX) + 'px';
        playerMarker.style.top = (pos.y * scaleY) + 'px';
    }

    updateCurrentLocationInfo() {
        const display = document.getElementById('currentLocationDisplay');
        if (!display) return;

        const location = locationManager.getCurrentLocation();
        // Always read from accountManager (single source of truth)
        const user = accountManager.currentUser;

        // Check if user owns Royal Castle NFT from accountManager data
        const ownsRoyalCastle = user?.portfolio?.individualLands?.some(land => 
            land.type === 'royal_castle' && land.location === location.id
        );

        // Render NFTs as full cards with click handlers and ownership status
        let nftDetailsHTML = '';
        if (location.nftTypes && location.nftTypes.length > 0) {
            const nftCards = location.nftTypes.map(nftType => {
                // Try to find the NFT in LAND_DATABASE
                const nftData = Object.values(LAND_DATABASE).find(land => 
                    land.type === nftType && land.location === location.id
                );
                if (nftData) {
                    // Check if user owns this NFT
                    const isOwned = user?.portfolio?.individualLands?.some(land => 
                        land.type === nftType && land.location === location.id
                    );
                    
                    // Determine state class and label
                    let stateClass = isOwned ? 'nft-owned' : 'nft-for-sale';
                    let stateLabel = isOwned ? '✓ OWNED' : '🔥 FOR SALE';
                    
                    // Show wallet info for Royal Castle
                    let walletInfo = '';
                    if (nftType === 'royal_castle' && nftData.price && nftData.priceCurrency === 'game_tokens') {
                        const userGC = user?.resources?.game_tokens || 0;
                        const canAfford = userGC >= nftData.price;
                        walletInfo = `
                            <div class="nft-wallet-info ${canAfford ? 'can-afford' : 'cannot-afford'}">
                                ${userGC.toLocaleString()} / ${nftData.price.toLocaleString()} GT
                            </div>
                        `;
                    }
                    
                    return `
                        <div class="nft-detail-card ${stateClass}" data-nft-type="${nftType}">
                            <div class="nft-state-badge">${stateLabel}</div>
                            <div class="nft-preview">
                                <img src="${nftData.image}" alt="${nftData.name}" onerror="this.src='https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200&h=150&fit=crop'">
                            </div>
                            <div class="nft-detail-info">
                                <h5>${nftData.name}</h5>
                                <div class="nft-type-badge">${nftType.replace(/_/g, ' ')}</div>
                                <div class="nft-rarity rarity-${nftData.rarity}">${nftData.rarity}</div>
                                ${nftData.price ? `<div class="nft-price">${nftData.price} ${nftData.priceCurrency === 'game_tokens' ? 'GT' : 'ETH'}</div>` : ''}
                                ${walletInfo}
                            </div>
                        </div>
                    `;
                } else {
                    return `
                        <div class="nft-detail-card placeholder">
                            <div class="nft-type-badge">${nftType.replace(/_/g, ' ')}</div>
                        </div>
                    `;
                }
            }).join('');
            nftDetailsHTML = `
                <div class="nft-types-section">
                    <h4><i class="fas fa-image"></i> Available NFTs (${location.nftTypes.length})</h4>
                    <div class="nft-details-grid" id="currentLocationNftGrid">
                        ${nftCards}
                    </div>
                </div>
            `;
        }
        // Residential area options (Cabin, Warehouse, 4 closed)
        let residentialOptionsHTML = `
            <div class="residential-area-section" style="margin: 24px 0;">
                <h4 style="margin-bottom: 12px;">Residential Area Options</h4>
                <div style="display: flex; gap: 18px; flex-wrap: wrap;">
                    <div class="residential-option open" style="background: #fff; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center;">
                        <span style="font-size:2rem;">🏠</span><br>
                        <span style="font-weight:600;">Cabin</span>
                    </div>
                    <div class="residential-option open" style="background: #fff; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center;">
                        <span style="font-size:2rem;">🏚️</span><br>
                        <span style="font-weight:600;">Warehouse</span>
                    </div>
                    <div class="residential-option closed" style="background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6;">
                        <span style="font-size:2rem;">🔒</span><br>
                        <span style="font-weight:600;">Option 3 (Closed)</span>
                    </div>
                    <div class="residential-option closed" style="background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6;">
                        <span style="font-size:2rem;">🔒</span><br>
                        <span style="font-weight:600;">Option 4 (Closed)</span>
                    </div>
                    <div class="residential-option closed" style="background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6;">
                        <span style="font-size:2rem;">🔒</span><br>
                        <span style="font-weight:600;">Option 5 (Closed)</span>
                    </div>
                    <div class="residential-option closed" style="background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6;">
                        <span style="font-size:2rem;">🔒</span><br>
                        <span style="font-weight:600;">Option 6 (Closed)</span>
                    </div>
                </div>
            </div>
        `;
        display.innerHTML = `
            <div class="location-card current">
                <div class="location-icon" style="color: ${location.color}">${location.icon}</div>
                <div class="location-info">
                    <h4>${location.name}</h4>
                    <p class="location-type">Type: ${location.type}</p>
                    <p class="location-tier">Tier ${location.tier}</p>
                    <p class="location-desc">${location.description}</p>
                    ${residentialOptionsHTML}
                    ${nftDetailsHTML}
                </div>
            </div>
        `;

        // Attach NFT card click handlers for Current Location section
        setTimeout(() => {
            const nftCards = document.querySelectorAll('#currentLocationNftGrid .nft-detail-card[data-nft-type]');
            nftCards.forEach(card => {
                const badge = card.querySelector('.nft-type-badge');
                const nftType = card.getAttribute('data-nft-type');
                
                // Check if already owned
                const isOwned = user?.portfolio?.individualLands?.some(land => 
                    land.type === nftType && land.location === location.id
                );
                
                if (badge && badge.textContent.toLowerCase().includes('royal castle') && !isOwned) {
                    card.style.cursor = 'pointer';
                    card.onclick = () => {
                        this.showPurchasePopup(nftType, location.id);
                    };
                } else if (isOwned && badge && badge.textContent.toLowerCase().includes('royal castle')) {
                    // If owned, clicking opens staking popup
                    card.style.cursor = 'pointer';
                    card.onclick = () => {
                        this.showStakingPopup();
                    };
                }
            });
        }, 0);
    }

    updateAllTownsList() {
        const list = document.getElementById('allTownsList');
        if (!list) return;

        const user = accountManager.currentUser;
        const unlockedTowns = user?.unlockedTowns || [];
        const currentLoc = locationManager.currentLocation;

        // Get all locations except starter_zone, grouped by tier
        const locations = Object.values(MAP_LOCATIONS)
            .filter(loc => loc.id !== 'starter_zone')
            .sort((a, b) => {
                // Sort by tier first, then by name
                if (a.tier !== b.tier) return a.tier - b.tier;
                return a.name.localeCompare(b.name);
            });

        let currentTier = null;
        let html = '';

        locations.forEach(loc => {
            // Add tier header if it's a new tier
            if (loc.tier !== currentTier) {
                currentTier = loc.tier;
                html += `<div class="tier-header">Tier ${currentTier} Locations</div>`;
            }

            const isUnlocked = unlockedTowns.includes(loc.id);
            const isCurrent = currentLoc === loc.id;
            const distance = locationManager.calculateDistance(
                locationManager.playerPosition.x,
                locationManager.playerPosition.y,
                loc.x,
                loc.y
            );

            html += `
                <div class="town-list-item ${isCurrent ? 'current-town' : ''} ${!isUnlocked ? 'locked-town' : ''}" 
                     onclick="mapModal.showTownDetails('${loc.id}')">
                    <div class="town-icon" style="color: ${loc.color}">${loc.icon}</div>
                    <div class="town-info">
                        <div class="town-name">
                            ${loc.name}
                            ${isCurrent ? '<span class="current-badge-mini">📍</span>' : ''}
                            ${!isUnlocked ? '<span class="locked-badge-mini">🔒</span>' : ''}
                        </div>
                        <div class="town-type">${loc.type} • T${loc.tier}</div>
                        <div class="town-distance">${Math.round(distance)}px away</div>
                    </div>
                    <div class="town-arrow">
                        <i class="fas fa-chevron-right"></i>
                    </div>
                    <!-- lock icon already shown above, no unlock button -->
                </div>
            `;
        });

        list.innerHTML = html;
    }
    // Unlock town method
    unlockTown(townId) {
        const user = accountManager.currentUser;
        if (!user) return;
        
        const username = user.username;
        if (!user.unlockedTowns) user.unlockedTowns = [];
        if (user.unlockedTowns.includes(townId)) return;

        const location = MAP_LOCATIONS[townId];
        if (!location || !location.requiredResources) return;
        const reqs = location.requiredResources;
        
        console.log('[Unlock Town] Unlocking:', townId);
        console.log('[Unlock Town] Requirements:', reqs);
        
        // Check if using deposited resources (from unlock popup) or direct inventory
        const useDepositedResources = user.townData && user.townData[townId] && user.townData[townId].deposited;
        
        // Always check requirements: power is global, other resources must be deposited
        let canUnlock = true;
        for (const [res, amt] of Object.entries(reqs)) {
            let available = 0;
            if (res.toLowerCase() === 'power') {
                // GLOBAL POWER: Sum from ALL buildings across ALL towns
                if (user.townData) {
                    Object.values(user.townData).forEach(townData => {
                        const buildings = townData.buildings || [];
                        buildings.forEach(b => {
                            available += (b.power || 0);
                        });
                    });
                }
                console.log(`[Unlock Town] Global power: ${available}`);
            } else {
                available = (user.townData[townId]?.deposited?.[res] || 0);
            }
            if (available < amt) {
                canUnlock = false;
                console.log('[Unlock Town] Not enough', res, ':', available, '/', amt);
                alert(`Not enough ${res} deposited! Need ${amt}, have ${available}.`);
                break;
            }
        }
        if (canUnlock) {
            user.unlockedTowns.push(townId);
            console.log('[Unlock Town] Town unlocked using deposited resources and global power');
        } else {
            console.log('[Unlock Town] Cannot unlock - requirements not met');
            return;
        }
        // ...existing code...
        // Update the UI to reflect resource changes
        if (window.bankMenu && typeof window.bankMenu.renderBankLists === 'function') {
            window.bankMenu.renderBankLists();
        }
        // Update map resource display and left panel requirements
        this.updateResourceDisplay();
        this.showTownDetails(townId);
        
        // Update sports button status if Northern Sports Complex was unlocked
        if (townId === 'sports_district_north' && typeof sportsMenu !== 'undefined') {
            sportsMenu.updateSportsButtonStatus();
        }
        
        alert(`Town unlocked! Resources have been consumed.\n${Object.entries(reqs).map(([r, a]) => `${r}: ${a}`).join(', ')}`);
        this.updateMapDisplay();
    }

    showTownDetails(locationId) {
        const location = MAP_LOCATIONS[locationId];
        if (!location) return;

        this.selectedLocation = locationId;
        const user = accountManager.currentUser;
        // Check playerInventory (what player is carrying) for unlock requirements
        const hasResources = hasRequiredResources(user?.playerInventory || {}, locationId);
        const isCurrent = locationManager.currentLocation === locationId;

        const detailsContainer = document.getElementById('locationDetails');
        const detailsContent = document.getElementById('locationDetailsContent');
        
        // Always show Location Details, even if at current location (for district options)
        
        if (detailsContainer) detailsContainer.style.display = 'block';
        if (!detailsContent) return;

        // Scroll details into view
        if (detailsContainer) {
            detailsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        let resourceReqHTML = '';
        if (location.requiredResources) {
            let allRequirementsMet = true;
            console.log('[Map Modal] Checking requirements for:', location.name);
            console.log('[Map Modal] Player inventory:', user?.playerInventory);
            console.log('[Map Modal] Town deposited:', user?.townData?.[locationId]?.deposited);
            console.log('[Map Modal] Required resources:', location.requiredResources);
            const reqs = Object.entries(location.requiredResources).map(([res, amt]) => {
                let has, carrying, deposited;
                if (res.toLowerCase() === 'power') {
                    // GLOBAL POWER: Sum from ALL buildings across ALL towns
                    let totalPower = 0;
                    if (user?.townData) {
                        Object.values(user.townData).forEach(townData => {
                            const buildings = townData.buildings || [];
                            buildings.forEach(b => {
                                totalPower += (b.power || 0);
                            });
                        });
                    }
                    has = totalPower;
                    carrying = 0;
                    deposited = totalPower;
                    console.log(`[Map Modal] Resource ${res}: GLOBAL power from all buildings=${has}`);
                } else {
                    // Show both carrying and deposited
                    carrying = (user?.playerInventory?.[res] || 0);
                    deposited = (user?.townData?.[locationId]?.deposited?.[res] || 0);
                    has = deposited; // Only deposited counts for unlocking
                    console.log(`[Map Modal] Resource ${res}: carrying=${carrying}, deposited=${deposited}`);
                }
                console.log(`[Map Modal] Resource ${res}: has ${has}, needs ${amt}`);
                const hasEnough = has >= amt;
                if (!hasEnough) allRequirementsMet = false;
                
                // Display format: "deposited / required | on hand"
                let displayHTML;
                if (res.toLowerCase() === 'power') {
                    // Power: just show amount / required
                    displayHTML = `
                        <div class="resource-name">${res}</div>
                        <div class="resource-amount">
                            <span class="${hasEnough ? 'has-enough' : 'needs-more'}">${has}</span>
                            <span class="separator">/</span>
                            <span class="required">${amt}</span>
                        </div>
                        ${hasEnough ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-times-circle"></i>'}
                    `;
                } else {
                    // Regular resources: "deposited / required | on hand amount"
                    displayHTML = `
                        <div class="resource-name">${res}</div>
                        <div class="resource-amount">
                            <span class="${hasEnough ? 'has-enough' : 'needs-more'}">${deposited}</span>
                            <span class="separator">/</span>
                            <span class="required">${amt}</span>
                            ${carrying > 0 ? `<span class="separator">|</span><span style="color:#10b981;font-weight:600;margin-left:4px;">${carrying}</span>` : ''}
                        </div>
                        ${hasEnough ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-times-circle"></i>'}
                    `;
                }
                
                return `
                    <div class="resource-req ${hasEnough ? 'met' : 'unmet'}">
                        ${displayHTML}
                    </div>
                `;
            }).join('');

            // Only show warning if town is locked and player does NOT have enough resources for ALL requirements
            const isFDX = locationId === 'fdx' || location.name === 'FDX';
            const isUnlocked = isFDX ? true : user?.unlockedTowns?.includes(locationId);
            let showWarning = false;
            if (!isUnlocked && !allRequirementsMet) {
                showWarning = true;
            }
            resourceReqHTML = `
                <div class="requirements-section">
                    <h4><i class="fas fa-tasks"></i> Requirements</h4>
                    <div class="requirements-list">
                        ${reqs}
                    </div>
                    ${showWarning ? '<p class="warning-text"><i class="fas fa-exclamation-triangle"></i> You need more resources to unlock this town</p>' : ''}
                </div>
            `;
        }
        // Add unlock button for locked towns (but NOT for central_castle starter town)
        // FDX is always unlocked
        const isFDX = locationId === 'fdx' || location.name === 'FDX';
        const isUnlocked = isFDX ? true : user?.unlockedTowns?.includes(locationId);
        let unlockBtnHTML = '';
        if (!isUnlocked && location.requiredResources && locationId !== 'central_castle' && !isFDX) {
            unlockBtnHTML = `<button class="unlock-town-btn styled-unlock" id="unlockTownBtn">
                <i class="fas fa-unlock"></i> Unlock Town
            </button>`;
        }

        // Get NFT details for this location
        let nftDetailsHTML = '';
        // Only show NFTs for MainTown City, Type: castle, Tier 2, Major castle in the heartlands, and only if not currently at the location
        if (
            location.name === 'MainTown City' &&
            location.type === 'castle' &&
            location.tier === 2 &&
            location.description === 'Major castle in the heartlands' &&
            !isCurrent &&
            location.nftTypes && location.nftTypes.length > 0
        ) {
            const nftCards = location.nftTypes.map(nftType => {
                const nftData = Object.values(LAND_DATABASE).find(land => 
                    land.type === nftType && land.location === locationId
                );
                if (nftData) {
                    return `
                        <div class="nft-detail-card nft-for-sale" data-nft-type="${nftType}">
                            <div class="nft-state-badge">🔥 FOR SALE</div>
                            <div class="nft-preview">
                                <img src="${nftData.image}" alt="${nftData.name}" onerror="this.src='https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200&h=150&fit=crop'">
                            </div>
                            <div class="nft-detail-info">
                                <h5>${nftData.name}</h5>
                                <div class="nft-type-badge">${nftType.replace(/_/g, ' ')}</div>
                                <div class="nft-rarity rarity-${nftData.rarity}">${nftData.rarity}</div>
                                ${nftData.price ? `<div class="nft-price">${nftData.price} ${nftData.priceCurrency === 'game_tokens' ? 'GT' : 'ETH'}</div>` : ''}
                            </div>
                        </div>
                    `;
                } else {
                    return `
                        <div class="nft-detail-card placeholder">
                            <div class="nft-type-badge">${nftType.replace(/_/g, ' ')}</div>
                        </div>
                    `;
                }
            }).join('');
            nftDetailsHTML = `
                <div class="nft-types-section">
                    <h4><i class="fas fa-image"></i> Available NFTs (${location.nftTypes.length})</h4>
                    <div class="nft-details-grid">
                        ${nftCards}
                    </div>
                </div>
            `;
        }

        detailsContent.innerHTML = `
            <div class="location-full-details">
                <div class="location-header-detailed">
                    <div class="location-icon-large" style="color: ${location.color}">${location.icon}</div>
                    <div class="location-title-group">
                        <h4>${location.name}</h4>
                        <div class="location-meta">
                            <span class="tier-badge">Tier ${location.tier}</span>
                            <span class="type-badge">${location.type}</span>
                        </div>
                    </div>
                </div>
                <p class="location-description">${location.description}</p>
                ${resourceReqHTML}
                ${nftDetailsHTML}
                <div class="location-actions custom-action-group">
                    <button class="travel-action-btn" id="mainTravelBtn" style="background:${!isCurrent ? '#22c55e' : '#e5e7eb'};color:${!isCurrent ? '#fff' : '#222'};border:none;border-radius:6px;padding:10px 20px;cursor:${!isCurrent ? 'pointer' : 'not-allowed'};font-weight:600;" ${!isCurrent ? '' : 'disabled'}>
                        <i class="fas fa-location-arrow"></i> Travel
                    </button>
                    <button class="unlock-action-btn" id="unlockTownBtn" style="background:${isCurrent && !isUnlocked ? '#22c55e' : '#e5e7eb'};color:${isCurrent && !isUnlocked ? '#fff' : '#222'};border:none;border-radius:6px;padding:10px 20px;margin-right:8px;cursor:${isCurrent && !isUnlocked ? 'pointer' : 'not-allowed'};font-weight:600;" ${(isCurrent && !isUnlocked) ? '' : 'disabled'}>
                        <i class="fas fa-unlock"></i> Unlock
                    </button>
                    <button class="visit-town-btn" id="visitTownBtn" style="background:${isCurrent && isUnlocked ? '#22c55e' : '#e5e7eb'};color:${isCurrent && isUnlocked ? '#fff' : '#222'};border:none;border-radius:6px;padding:10px 20px;cursor:${isCurrent && isUnlocked ? 'pointer' : 'not-allowed'};font-weight:600;" ${(isCurrent && isUnlocked) ? '' : 'disabled'}>
                        <i class="fas fa-door-open"></i> Visit
                    </button>
                </div>
            </div>
        `;

        // Attach Visit Town button event
        setTimeout(() => {
            const visitBtn = document.getElementById('visitTownBtn');
            if (visitBtn) {
                visitBtn.onclick = () => {
                    // Only allow if unlocked AND player is at this location
                    if (!isUnlocked) {
                        alert('You must unlock this town before visiting.');
                        return;
                    }
                    if (!isCurrent) {
                        // Custom modal for Accept/Cancel
                        const existingConfirm = document.getElementById('travelConfirmPopup');
                        if (existingConfirm) existingConfirm.remove();
                        const confirmPopup = document.createElement('div');
                        confirmPopup.id = 'travelConfirmPopup';
                        confirmPopup.style.cssText = `
                            position: fixed;
                            top: 0;
                            left: 0;
                            width: 100vw;
                            height: 100vh;
                            background: rgba(0,0,0,0.5);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 10001;
                        `;
                        const confirmContent = document.createElement('div');
                        confirmContent.style.cssText = `
                            background: #fff;
                            padding: 32px 28px;
                            border-radius: 14px;
                            box-shadow: 0 6px 24px rgba(0,0,0,0.18);
                            min-width: 340px;
                            max-width: 90vw;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                        `;
                        confirmContent.innerHTML = `
                            <div style="font-size:1.15rem; margin-bottom:18px; text-align:center;">
                                <b>You must be at '${location.name}' to visit it.</b><br>
                                Travel to '${location.name}' first?
                            </div>
                            <div style="display:flex; justify-content:flex-end; gap:18px; width:100%; margin-top:10px;">
                                <button id="cancelTravelConfirm" style="padding:10px 28px; font-size:1rem; background:#e5e7eb; color:#222; border:none; border-radius:8px; cursor:pointer;">Cancel</button>
                                <button id="acceptTravelConfirm" style="padding:10px 32px; font-size:1rem; background:#22c55e; color:#fff; border:none; border-radius:8px; cursor:pointer; font-weight:bold;">Accept</button>
                            </div>
                        `;
                        confirmPopup.appendChild(confirmContent);
                        document.body.appendChild(confirmPopup);
                        document.getElementById('cancelTravelConfirm').onclick = () => {
                            confirmPopup.remove();
                        };
                        document.getElementById('acceptTravelConfirm').onclick = () => {
                            confirmPopup.remove();
                            this.travelToLocation(locationId);
                            setTimeout(() => {
                                this.showTownPopup(location);
                            }, 200);
                        };
                        confirmPopup.onclick = (e) => {
                            if (e.target === confirmPopup) confirmPopup.remove();
                        };
                        return;
                    }
                    this.showTownPopup(location);
                };
            }
            // Attach Unlock Town button event (sidebar)
            const unlockBtn = document.getElementById('unlockTownBtn');
            if (unlockBtn) {
                unlockBtn.onclick = () => {
                    this.showUnlockTownPopup(locationId, location);
                };
            }
                // Attach Travel button event
                const travelBtn = document.getElementById('mainTravelBtn');
                if (travelBtn) {
                    travelBtn.onclick = () => {
                        this.travelToLocation(locationId);
                    };
                }
        }, 0);

    }

    // Show large central popup with town options
    showTownPopup(location) {
        // Remove existing popup if any
        const existingPopup = document.getElementById('townPopup');
        if (existingPopup) existingPopup.remove();

        // Create popup
        const popup = document.createElement('div');
        popup.id = 'townPopup';
        popup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        const popupContent = document.createElement('div');
        popupContent.style.cssText = `
            background: #fff;
            padding: 40px 32px;
            border-radius: 18px;
            max-width: 700px;
            width: 95vw;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            display: flex;
            flex-direction: column;
            align-items: center;
        `;

        popupContent.innerHTML = `
            <h2 style="margin-bottom: 24px; color: #1e293b;"><i class="fas fa-city"></i> ${location.name} Districts</h2>
            <div style="display: flex; gap: 32px; flex-wrap: wrap; justify-content: center;">
                <button id="commercialAreaBtn" class="district-popup-btn" style="width:180px; height:180px; font-size:1.2rem; background:#f3f4f6; border-radius:16px; border:none; box-shadow:0 2px 8px rgba(0,0,0,0.08); cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                    <img src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=80&h=80&fit=crop" alt="Commercial Area" style="width:80px; height:80px; margin-bottom:12px;" />
                    Commercial Area
                </button>
                <button id="guildsBtn" class="district-popup-btn" style="width:180px; height:180px; font-size:1.2rem; background:#f3f4f6; border-radius:16px; border:none; box-shadow:0 2px 8px rgba(0,0,0,0.08); cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                    <img src="https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=80&h=80&fit=crop" alt="Guilds" style="width:80px; height:80px; margin-bottom:12px;" />
                    Guilds
                </button>
                <button id="residentialAreaBtn" class="district-popup-btn" style="width:180px; height:180px; font-size:1.2rem; background:#f3f4f6; border-radius:16px; border:none; box-shadow:0 2px 8px rgba(0,0,0,0.08); cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                    <img src="https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=80&h=80&fit=crop" alt="Residential Area" style="width:80px; height:80px; margin-bottom:12px;" />
                    Residential Area
                </button>
            </div>
            <button id="closeTownPopup" style="margin-top:40px; padding:12px 32px; font-size:1rem; background:#64748b; color:#fff; border:none; border-radius:8px; cursor:pointer;">Close</button>
        `;

        popup.appendChild(popupContent);
        document.body.appendChild(popup);

        // Attach Commercial Area button event to open CraftOptionsPanel
        const commercialBtn = document.getElementById('commercialAreaBtn');
        if (commercialBtn) {
            commercialBtn.onclick = () => {
                popup.remove();
                this.showCommercialAreaModal(location.id);
            };
        }

        // Attach Residential Area button event to open Cabin build panel
        const residentialBtn = document.getElementById('residentialAreaBtn');
        if (residentialBtn) {
            residentialBtn.onclick = () => {
                // Remove any existing modal
                const oldModal = document.getElementById('residentialAreaModal');
                if (oldModal) oldModal.remove();
                const popupEl = document.getElementById('townPopup');
                if (popupEl) popupEl.remove();
                // Create residential area modal
                const modal = document.createElement('div');
                modal.id = 'residentialAreaModal';
                modal.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(0,0,0,0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10001;
                `;
                const modalContent = document.createElement('div');
                modalContent.style.cssText = `
                    background: #fff;
                    padding: 36px 28px;
                    border-radius: 16px;
                    max-width: 700px;
                    width: 95vw;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.18);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                `;
                modalContent.innerHTML = `
                    <h2 style='margin-bottom:18px; color:#334155;'><i class='fas fa-home'></i> Residential Area Options</h2>
                    <div style='display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); gap: 18px; margin-bottom: 24px;'>
                        <button id='buildCabinOption' class='residential-option open' style='background: #fff; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; cursor:pointer;'>
                            <span style='font-size:2rem;'>🏠</span><br>
                            <span style='font-weight:600;'>Cabin</span>
                        </button>
                        <button id='buildWarehouseOption' class='residential-option open' style='background: #fff; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; cursor:pointer;'>
                            <span style='font-size:2rem;'>🏚️</span><br>
                            <span style='font-weight:600;'>Warehouse</span>
                        </button>
                        <button class='residential-option closed' style='background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6; cursor:not-allowed;'>
                            <span style='font-size:2rem;'>🔒</span><br>
                            <span style='font-weight:600;'>Option 3 (Closed)</span>
                        </button>
                        <button class='residential-option closed' style='background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6; cursor:not-allowed;'>
                            <span style='font-size:2rem;'>🔒</span><br>
                            <span style='font-weight:600;'>Option 4 (Closed)</span>
                        </button>
                        <button class='residential-option closed' style='background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6; cursor:not-allowed;'>
                            <span style='font-size:2rem;'>🔒</span><br>
                            <span style='font-weight:600;'>Option 5 (Closed)</span>
                        </button>
                        <button class='residential-option closed' style='background: #eee; border-radius: 10px; box-shadow: 0 2px 8px #0001; padding: 18px 14px; min-width: 120px; text-align: center; opacity:0.6; cursor:not-allowed;'>
                            <span style='font-size:2rem;'>🔒</span><br>
                            <span style='font-weight:600;'>Option 6 (Closed)</span>
                        </button>
                    </div>
                    <button id='closeResidentialModal' style='padding:10px 28px; font-size:1rem; background:#64748b; color:#fff; border:none; border-radius:8px; cursor:pointer;'>Cancel</button>
                `;
                modal.appendChild(modalContent);
                document.body.appendChild(modal);

                // Cabin build logic
                document.getElementById('buildCabinOption').onclick = () => {
                    // Remove modal
                    modal.remove();
                    // Show cabin build modal
                    const cabinModal = document.createElement('div');
                    cabinModal.id = 'cabinBuildModal';
                    cabinModal.style.cssText = `
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100vw;
                        height: 100vh;
                        background: rgba(0,0,0,0.7);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 10002;
                    `;
                    const modalContent = document.createElement('div');
                    modalContent.style.cssText = `
                        background: #fff;
                        padding: 36px 28px;
                        border-radius: 16px;
                        max-width: 400px;
                        width: 90vw;
                        box-shadow: 0 8px 32px rgba(0,0,0,0.18);
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                    `;
                    modalContent.innerHTML = `
                        <h2 style='margin-bottom:18px; color:#334155;'><i class='fas fa-home'></i> Build a Cabin</h2>
                        <div style='margin-bottom:16px;'>Requires: <b>500 Wood</b></div>
                        <div style='margin-bottom:16px;'>Reward: <b>100 Power</b></div>
                        <button id='buildCabinBtn' style='padding:12px 32px; font-size:1rem; background:#22c55e; color:#fff; border:none; border-radius:8px; cursor:pointer; margin-bottom:16px;'>Build Cabin</button>
                        <button id='closeCabinModal' style='padding:10px 28px; font-size:1rem; background:#64748b; color:#fff; border:none; border-radius:8px; cursor:pointer;'>Cancel</button>
                    `;
                    cabinModal.appendChild(modalContent);
                    document.body.appendChild(cabinModal);
                    // Build Cabin logic
                    document.getElementById('buildCabinBtn').onclick = () => {
                        const user = accountManager.currentUser;
                        if (!user) {
                            alert('No user found!');
                            return;
                        }
                        // Cabin only requires wood_t1 from Resource Management (no unlock required)
                        if ((user.resources.wood_t1 || 0) < 500) {
                            alert(`Not enough wood (T1) in Resource Management to build a Cabin! Need 500, have ${user.resources.wood_t1 || 0}.`);
                            return;
                        }
                        user.resources.wood_t1 -= 500;
                        
                        // Initialize town data if needed for the CURRENT location (where cabin is being built)
                        if (!user.townData) user.townData = {};
                        if (!user.townData[location.id]) {
                            user.townData[location.id] = { deposited: {}, buildings: [] };
                        }
                        
                        // Add building entry to the location where it's being built
                        if (!user.townData[location.id].buildings) user.townData[location.id].buildings = [];
                        user.townData[location.id].buildings.push({
                            type: 'Cabin',
                            power: 100,
                            location: location.name,
                            bonus: '+100 Power',
                            built: new Date().toLocaleString()
                        });
                        
                        console.log(`[Build Cabin] Built cabin in ${location.id} (${location.name})`);
                        console.log(`[Build Cabin] Total buildings in ${location.id}:`, user.townData[location.id].buildings);
                        console.log(`[Build Cabin] Total power in ${location.id}:`, user.townData[location.id].buildings.reduce((sum, b) => sum + (b.power || 0), 0));
                        
                        // Update accountManager.users directly
                        const username = user.username;
                        if (accountManager.users[username]) {
                            accountManager.users[username].townData = user.townData;
                            accountManager.users[username].resources = user.resources;
                        }
                        
                        accountManager.saveUsers();
                        alert(`Cabin built successfully in ${location.name}!`);
                        cabinModal.remove();
                        
                        // Refresh UI to show new building
                        if (typeof mapModal !== 'undefined' && typeof mapModal.showTownDetails === 'function') {
                            mapModal.showTownDetails(location.id);
                        }
                        
                        // Refresh unlock popup if it's open
                        const unlockPopup = document.getElementById('townPopup');
                        if (unlockPopup) {
                            unlockPopup.remove();
                            mapModal.showUnlockTownPopup(location.id, location);
                        }
                        user.resources.power = (user.resources.power || 0) + 100;
                        
                        // Track Cabin in user portfolio
                        if (!user.portfolio) user.portfolio = {};
                        if (!user.portfolio.buildings) user.portfolio.buildings = [];
                        user.portfolio.buildings.push({
                            type: 'Cabin',
                            location: location.name,
                            bonus: '+100 Power',
                            builtAt: new Date().toISOString()
                        });
                        // Update dashboard and map power display immediately
                        if (typeof investmentDashboard !== 'undefined') {
                            investmentDashboard.updateDashboard({ user });
                        }
                        const powerDisplay = document.getElementById('mapPowerDisplay');
                        if (powerDisplay) {
                            powerDisplay.textContent = `Power: ${user.resources.power}`;
                        }
                        accountManager.saveUsers();
                        window.dispatchEvent(new Event('userDataUpdated'));
                        alert('Cabin built! You gained 100 Power.');
                        cabinModal.remove();
                    };
                    // Close modal
                    document.getElementById('closeCabinModal').onclick = () => {
                        cabinModal.remove();
                    };
                    cabinModal.onclick = (e) => {
                        if (e.target === cabinModal) cabinModal.remove();
                    };
                };

                // Warehouse build logic
                document.getElementById('buildWarehouseOption').onclick = () => {
                    modal.remove();
                    
                    // Show warehouse build modal
                    const warehouseModal = document.createElement('div');
                    warehouseModal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:10002;';
                    warehouseModal.innerHTML = `
                        <div style='background:#fff; padding:32px; border-radius:16px; max-width:500px; box-shadow:0 8px 32px rgba(0,0,0,0.15);'>
                            <h2 style='margin-bottom:20px; color:#222;'><i class="fas fa-warehouse"></i> Build Warehouse</h2>
                            <p style='margin-bottom:16px; color:#666; line-height:1.6;'>Build a warehouse to increase storage capacity at this town by <strong>+500</strong> for each resource type.</p>
                            <div style='background:#f8f9fa; padding:16px; border-radius:8px; margin-bottom:20px;'>
                                <h4 style='margin-bottom:12px; color:#333;'>Requirements:</h4>
                                <ul style='list-style:none; padding:0; margin:0;'>
                                    <li style='padding:8px 0; border-bottom:1px solid #e5e7eb;'><i class="fas fa-tree" style="color:#8B4513;"></i> Wood T1: <strong>1000</strong></li>
                                    <li style='padding:8px 0; border-bottom:1px solid #e5e7eb;'><i class="fas fa-mountain" style="color:#78716c;"></i> Stone T1: <strong>800</strong></li>
                                    <li style='padding:8px 0;'><i class="fas fa-hammer" style="color:#64748b;"></i> Metals T1: <strong>500</strong></li>
                                </ul>
                            </div>
                            <div style='display:flex; gap:12px; justify-content:flex-end;'>
                                <button id='closeWarehouseModal' style='padding:12px 24px; background:#e5e7eb; border:none; border-radius:8px; cursor:pointer; font-weight:600;'>Cancel</button>
                                <button id='buildWarehouseBtn' style='padding:12px 32px; background:#22c55e; color:#fff; border:none; border-radius:8px; cursor:pointer; font-weight:600;'>Build Warehouse</button>
                            </div>
                        </div>
                    `;
                    document.body.appendChild(warehouseModal);
                    
                    // Build Warehouse logic
                    document.getElementById('buildWarehouseBtn').onclick = () => {
                        const user = accountManager.currentUser;
                        if (!user) {
                            alert('No user found!');
                            return;
                        }
                        
                        // Initialize town data if needed
                        if (!user.townData) user.townData = {};
                        if (!user.townData[location.id]) {
                            user.townData[location.id] = { resources: {}, buildings: [] };
                        }
                        
                        // Check resources from Resource Management (user.resources)
                        const required = {
                            wood_t1: 1000,
                            stone_t1: 800,
                            metals_t1: 500
                        };
                        
                        for (const [resource, amount] of Object.entries(required)) {
                            if ((user.resources[resource] || 0) < amount) {
                                alert(`Not enough ${resource.replace(/_t\d+/, '')} (T1) in Resource Management to build a Warehouse! Need ${amount}, have ${user.resources[resource] || 0}.`);
                                return;
                            }
                        }
                        
                        // Deduct resources from user.resources (Resource Management)
                        user.resources.wood_t1 = (user.resources.wood_t1 || 0) - 1000;
                        user.resources.stone_t1 = (user.resources.stone_t1 || 0) - 800;
                        user.resources.metals_t1 = (user.resources.metals_t1 || 0) - 500;
                        
                        // Initialize town data if needed
                        if (!user.townData) user.townData = {};
                        if (!user.townData[location.id]) {
                            user.townData[location.id] = { resources: {}, buildings: [] };
                        }
                        
                        // Add warehouse to town buildings (linked to this specific town)
                        user.townData[location.id].buildings.push({
                            type: 'Warehouse',
                            location: location.name,
                            locationId: location.id,
                            bonus: '+500 Storage Capacity',
                            builtAt: new Date().toISOString()
                        });
                        
                        // Also add to portfolio buildings for display in dashboard
                        if (!user.portfolio) user.portfolio = {};
                        if (!user.portfolio.buildings) user.portfolio.buildings = [];
                        user.portfolio.buildings.push({
                            type: 'Warehouse',
                            location: location.name,
                            bonus: '+500 Storage',
                            builtAt: new Date().toISOString()
                        });
                        
                        accountManager.saveUsers();
                        window.dispatchEvent(new Event('userDataUpdated'));
                        alert(`Warehouse built at ${location.name}! Storage capacity increased by +500 for all resources at this town.`);
                        warehouseModal.remove();
                    };
                    
                    // Close modal
                    document.getElementById('closeWarehouseModal').onclick = () => {
                        warehouseModal.remove();
                    };
                    warehouseModal.onclick = (e) => {
                        if (e.target === warehouseModal) warehouseModal.remove();
                    };
                };
            };
        }

        // Close popup event
        document.getElementById('closeTownPopup').onclick = () => {
            popup.remove();
        };
        // Close on backdrop click
        popup.onclick = (e) => {
            if (e.target === popup) popup.remove();
        };

        // When showing the Visit Town panel/modal, adjust its style
        // Example: in showTownPopup or similar function
        const townPanel = document.getElementById('townPopupPanel');
        if (townPanel) {
            townPanel.style.maxHeight = '70vh'; // Reduce height
            townPanel.style.marginTop = '40px'; // Add top margin for visibility
        }
    }

    // Show unlock town popup if town is locked
    showUnlockTownPopup(locationId, location) {
        console.log('[Unlock Popup] Opening for location:', locationId);
        const user = accountManager.currentUser;
        console.log('[Unlock Popup] Current user townData:', JSON.parse(JSON.stringify(user?.townData || {})));
        console.log('[Unlock Popup] AccountManager.users townData:', JSON.parse(JSON.stringify(accountManager.users[user?.username]?.townData || {})));
        console.log('[Unlock Popup] localStorage gameUsers:', JSON.parse(localStorage.getItem('gameUsers') || '{}')[user?.username]?.townData);
        
        // Remove existing popup if any
        const existingPopup = document.getElementById('townPopup');
        if (existingPopup) existingPopup.remove();

        // Create popup
        const popup = document.createElement('div');
        popup.id = 'townPopup';
        popup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        const popupContent = document.createElement('div');
        popupContent.style.cssText = `
            background: #fff;
            padding: 40px 32px;
            border-radius: 18px;
            max-width: 400px;
            width: 90vw;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            display: flex;
            flex-direction: column;
            align-items: center;
        `;

        // Show requirements
        let reqHTML = '';
        if (location.requiredResources) {
            if (!user.townData) user.townData = {};
            if (!user.townData[locationId]) user.townData[locationId] = { deposited: {}, buildings: [] };
            console.log('[Unlock Popup] Initialized townData for', locationId, ':', user.townData[locationId]);
            reqHTML = Object.entries(location.requiredResources).map(([res, amt]) => {
                let currentAmount = 0;
                let available = 0;
                
                if (res.toLowerCase() === 'power') {
                    // GLOBAL POWER: Sum from ALL buildings across ALL towns
                    let totalPower = 0;
                    if (user.townData) {
                        Object.values(user.townData).forEach(townData => {
                            const buildings = townData.buildings || [];
                            buildings.forEach(b => {
                                totalPower += (b.power || 0);
                            });
                        });
                    }
                    currentAmount = totalPower;
                    console.log('[Unlock Popup] Global power calculated:', totalPower);
                    available = 0; // Can't deposit power, must build cabins
                    return `<div style='margin-bottom:12px;'>
                        <span style='font-weight:600;'>${res}:</span> <b>${currentAmount}</b> / <b>${amt}</b>
                        <br><span style='color:#888;font-size:0.9em;'>Build cabins to generate power (Global)</span>
                    </div>`;
                } else {
                    // For other resources, show deposited amount and available in inventory
                    currentAmount = user.townData[locationId].deposited[res] || 0;
                    available = (user.playerInventory || {})[res] || 0;
                    
                    // Format the display nicely
                    let depositDisplay = '';
                    if (available > 0) {
                        depositDisplay = `<br><input type='number' min='1' max='${available}' value='${Math.min(available, amt - currentAmount)}' id='deposit_${res}' style='width:60px;margin-right:8px;'>
                        <button id='depositBtn_${res}' style='padding:4px 12px;background:#22c55e;color:#fff;border:none;border-radius:4px;cursor:pointer;'>Deposit</button>`;
                    }
                    
                    return `<div style='margin-bottom:12px;'>
                        <span style='font-weight:600;'>${res}:</span> <b>${currentAmount}</b> / <b>${amt}</b>
                        ${depositDisplay}
                        <br><span style='color:${available > 0 ? '#10b981' : '#ef4444'};font-size:0.9em;font-weight:600;'>Available: ${available}</span>
                    </div>`;
                }
            }).join('');
        }

        popupContent.innerHTML = `
            <h2 style="margin-bottom: 24px; color: #dc2626;"><i class="fas fa-lock"></i> Unlock Town?</h2>
            <div style="margin-bottom:16px;">You must unlock <b>${location.name}</b> before you can visit its districts.</div>
            <div style="margin-bottom:16px;">Requirements:</div>
            <div style="margin-bottom:24px;">${reqHTML}</div>
            <button id="unlockTownPopupBtn" style="padding:12px 32px; font-size:1rem; background:#22c55e; color:#fff; border:none; border-radius:8px; cursor:pointer; margin-bottom:16px;">Unlock Town</button>
            <button id="closeTownPopup" style="padding:10px 28px; font-size:1rem; background:#64748b; color:#fff; border:none; border-radius:8px; cursor:pointer;">Cancel</button>
        `;

        popup.appendChild(popupContent);
        document.body.appendChild(popup);

        // Deposit logic for each resource
        Object.entries(location.requiredResources).forEach(([res, amt]) => {
            const depositBtn = document.getElementById(`depositBtn_${res}`);
            const depositInput = document.getElementById(`deposit_${res}`);
            if (depositBtn && depositInput) {
                depositBtn.onclick = () => {
                    const val = parseInt(depositInput.value, 10) || 0;
                    console.log('[Map Deposit] Attempting to deposit:', res, val);
                    console.log('[Map Deposit] Player inventory before:', JSON.parse(JSON.stringify(user.playerInventory)));
                    if (val > 0 && (user.playerInventory[res] || 0) >= val) {
                        if (!user.townData[locationId].deposited) user.townData[locationId].deposited = {};
                        user.townData[locationId].deposited[res] = (user.townData[locationId].deposited[res] || 0) + val;
                        console.log('[Map Deposit] Total deposited at', locationId, ':', user.townData[locationId].deposited[res]);
                        user.playerInventory[res] -= val;
                        if (user.playerInventory[res] <= 0) delete user.playerInventory[res];
                        console.log('[Map Deposit] Player inventory after:', JSON.parse(JSON.stringify(user.playerInventory)));
                        
                        // CRITICAL: Update accountManager.users directly to ensure save persists
                        const username = user.username;
                        if (accountManager.users[username]) {
                            accountManager.users[username].townData = user.townData;
                            accountManager.users[username].playerInventory = user.playerInventory;
                        }
                        
                        // Update accountManager.currentUser reference
                        accountManager.currentUser = accountManager.users[username];
                        
                        accountManager.saveUsers();
                        console.log('[Map Deposit] Save completed');
                        console.log('[Map Deposit] Verify in accountManager.users:', accountManager.users[username]?.townData?.[locationId]?.deposited);
                        console.log('[Map Deposit] Verify in localStorage:', JSON.parse(localStorage.getItem('gameUsers') || '{}')[username]?.townData?.[locationId]?.deposited);
                        // Show confirmation popup
                        const confirmPopup = document.createElement('div');
                        confirmPopup.style.cssText = `position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10002;`;
                        confirmPopup.innerHTML = `<div style='background:#fff;padding:32px 24px;border-radius:12px;box-shadow:0 2px 16px #0002;display:flex;flex-direction:column;align-items:center;'>
                            <h3 style='margin-bottom:16px;'>Deposit Saved!</h3>
                            <p style='margin-bottom:24px;'>Your deposit has been saved. You can come back and deposit more later.</p>
                            <button id='acceptDepositBtn' style='padding:10px 28px;background:#22c55e;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;'>Accept</button>
                        </div>`;
                        document.body.appendChild(confirmPopup);
                        document.getElementById('acceptDepositBtn').onclick = () => {
                            confirmPopup.remove();
                            // Refresh unlock popup
                            this.showUnlockTownPopup(locationId, location);
                            // Also refresh the sidebar location details
                            this.showTownDetails(locationId);
                        };
                    }
                };
            }
        });

        // Unlock button event
        const unlockBtn = document.getElementById('unlockTownPopupBtn');
        if (unlockBtn) {
            unlockBtn.onclick = () => {
                const allMet = Object.entries(location.requiredResources).every(([res, amt]) => {
                    if (res.toLowerCase() === 'power') {
                        // Check global power from all buildings
                        let totalPower = 0;
                        if (user.townData) {
                            Object.values(user.townData).forEach(townData => {
                                const buildings = townData.buildings || [];
                                buildings.forEach(b => {
                                    totalPower += (b.power || 0);
                                });
                            });
                        }
                        console.log('[Unlock Button] Global power check:', totalPower, '>=', amt);
                        return totalPower >= amt;
                    } else {
                        const deposited = (user.townData[locationId].deposited[res] || 0);
                        console.log('[Unlock Button] Deposited check for', res, ':', deposited, '>=', amt);
                        return deposited >= amt;
                    }
                });
                console.log('[Unlock Button] All requirements met:', allMet);
                if (allMet) {
                    this.unlockTown(locationId);
                    popup.remove();
                    // Refresh the sidebar to show updated status
                    this.showTownDetails(locationId);
                } else {
                    alert('You must deposit enough resources to unlock this town.');
                }
            };
        }

        // Close popup event
        document.getElementById('closeTownPopup').onclick = () => {
            popup.remove();
        };
        // Close on backdrop click
        popup.onclick = (e) => {
            if (e.target === popup) popup.remove();
        };
    }

    selectLocation(locationId) {
        // Use the same detailed rendering as showTownDetails for map clicks
        this.showTownDetails(locationId);
    }

    // Travel to unlocked town
    travelToLocation(locationId) {
        const user = accountManager.currentUser;
        // Remove unlock restriction
        if (!user) return;
        locationManager.setLocation(locationId);
        this.updateMapDisplay();
        this.showTownDetails(locationId);
        alert(`You have traveled to ${MAP_LOCATIONS[locationId]?.name}!`);
    }

    // Show purchase popup for Royal Castle NFT
    showPurchasePopup(nftType, locationId) {
        const user = accountManager.currentUser;
        if (!user) {
            alert('Please login first!');
            return;
        }

        // Find NFT data
        const nftData = Object.values(LAND_DATABASE).find(land => 
            land.type === nftType && land.location === locationId
        );
        
        if (!nftData) {
            alert('NFT data not found!');
            return;
        }

        // Check if user can afford it
        const userGC = user.resources.game_tokens || 0;
        const canAfford = userGC >= nftData.price;

        // Remove existing popup if any
        const existingPopup = document.getElementById('purchasePopup');
        if (existingPopup) existingPopup.remove();

        // Create popup
        const popup = document.createElement('div');
        popup.id = 'purchasePopup';
        popup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        const popupContent = document.createElement('div');
        popupContent.style.cssText = `
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            padding: 40px;
            border-radius: 15px;
            max-width: 600px;
            width: 90%;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
            border: 2px solid #ffd700;
        `;

        popupContent.innerHTML = `
            <div style="text-align: center;">
                <h2 style="color: #ffd700; margin-bottom: 20px;">💰 Purchase ${nftData.name}</h2>
                <img src="${nftData.image}" style="max-width: 300px; width: 100%; border-radius: 10px; margin-bottom: 20px;" alt="${nftData.name}">
                
                <div style="background: rgba(0,0,0,0.3); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                    <div style="color: #fff; margin-bottom: 10px;">
                        <strong>Price:</strong> ${nftData.price.toLocaleString()} GT
                    </div>
                    <div style="color: ${canAfford ? '#4ade80' : '#f87171'}; font-size: 18px; font-weight: bold;">
                        Your Balance: ${userGC.toLocaleString()} GT
                    </div>
                    ${!canAfford ? `<div style="color: #f87171; margin-top: 10px;">⚠️ Insufficient funds!</div>` : ''}
                </div>
                
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button id="confirmPurchaseBtn" style="
                        padding: 15px 40px;
                        background: ${canAfford ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : '#555'};
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-size: 18px;
                        font-weight: bold;
                        cursor: ${canAfford ? 'pointer' : 'not-allowed'};
                        transition: transform 0.2s;
                    " ${!canAfford ? 'disabled' : ''}>
                        ✓ Purchase
                    </button>
                    
                    <button id="closePurchasePopup" style="
                        padding: 15px 40px;
                        background: #555;
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-size: 18px;
                        font-weight: bold;
                        cursor: pointer;
                        transition: transform 0.2s;
                    ">
                        Cancel
                    </button>
                </div>
            </div>
        `;

        popup.appendChild(popupContent);
        document.body.appendChild(popup);

        // Add hover effects
        if (canAfford) {
            const purchaseBtn = document.getElementById('confirmPurchaseBtn');
            purchaseBtn.addEventListener('mouseenter', () => {
                purchaseBtn.style.transform = 'scale(1.05)';
            });
            purchaseBtn.addEventListener('mouseleave', () => {
                purchaseBtn.style.transform = 'scale(1)';
            });
        }

        // Handle purchase
        document.getElementById('confirmPurchaseBtn').onclick = () => {
            if (canAfford) {
                this.purchaseNFT(nftData, locationId);
                popup.remove();
            }
        };

        // Handle close
        document.getElementById('closePurchasePopup').onclick = () => {
            popup.remove();
        };

        // Close on backdrop click
        popup.onclick = (e) => {
            if (e.target === popup) {
                popup.remove();
            }
        };
    }

    // Purchase NFT and update all displays through accountManager
    purchaseNFT(nftData, locationId) {
        const user = accountManager.currentUser;
        if (!user) return;

        // Use accountManager to handle the purchase (single source of truth)
        const success = accountManager.purchaseNFT(nftData, locationId);
        
        if (success) {
            // Show success message and open staking popup
            alert(`🎉 Successfully purchased ${nftData.name}! You can now stake it for resources!`);
            
            // Refresh map to reflect purchase
            this.updateMapDisplay();
            
            // Open staking popup immediately after purchase
            setTimeout(() => {
                this.showStakingPopup();
            }, 100);
        } else {
            alert('Failed to purchase NFT. Please try again.');
        }
    }

    // Show staking popup for Royal Castle NFT
    showStakingPopup() {
        const user = accountManager.currentUser;
        if (!user) {
            alert('Please login first!');
            return;
        }

        // Remove existing popup if any
        const existingPopup = document.getElementById('stakingPopup');
        if (existingPopup) existingPopup.remove();

        // Create popup
        const popup = document.createElement('div');
        popup.id = 'stakingPopup';
        popup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        const popupContent = document.createElement('div');
        popupContent.style.cssText = `
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            padding: 30px;
            border-radius: 15px;
            max-width: 500px;
            width: 90%;
                       box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
            border: 2px solid #ffd700;
        `;

        popupContent.innerHTML = `
            <div style="text-align: center;">
                <h2 style="color: #ffd700; margin-bottom: 10px;">⚡ Royal Castle Staking ⚡</h2>
                <p style="color: #fff; margin-bottom: 25px;">Choose a resource to stake and earn 100 per second!</p>
                
                <div style="display: flex; gap: 15px; justify-content: center; margin-bottom: 20px;">
                    <button id="stakeWoodBtn" style="
                        flex: 1;
                        padding: 20px;
                        background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-size: 18px;
                        font-weight: bold;
                        cursor: pointer;
                        transition: transform 0.2s;
                    ">
                        🌲 Stake Wood<br>
                        <span style="font-size: 14px;">+100/sec</span>
                    </button>
                    
                    <button id="stakeStoneBtn" style="
                        flex: 1;
                        padding: 20px;
                        background: linear-gradient(135deg, #696969 0%, #A9A9A9 100%);
                        color: white;
                        border: none;
                        border-radius: 10px;
                        font-size: 18px;
                        font-weight: bold;
                        cursor: pointer;
                        transition: transform 0.2s;
                    ">
                        🪨 Stake Stone<br>
                        <span style="font-size: 14px;">+100/sec</span>
                    </button>
                </div>
                
                <button id="closeStakingPopup" style="
                    padding: 10px 30px;
                    background: #555;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size:  14px;
                ">Cancel</button>
            </div>
        `;

        popup.appendChild(popupContent);
        document.body.appendChild(popup);

        // Add hover effects
        const buttons = popupContent.querySelectorAll('button');
        buttons.forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                if (btn.id !== 'closeStakingPopup') {
                    btn.style.transform = 'scale(1.05)';
                }
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'scale(1)';
            });
               });

        // Handle wood staking
        document.getElementById('stakeWoodBtn').onclick = () => {
            this.startStaking('wood');
            popup.remove();
        };

        // Handle stone staking
        document.getElementById('stakeStoneBtn').onclick = () => {
            this.startStaking('stone');
            popup.remove();
        };

        // Handle close
        document.getElementById('closeStakingPopup').onclick = () => {
            popup.remove();
        };

        // Close on backdrop click
        popup.onclick = (e) => {
            if (e.target === popup) {
                popup.remove();
            }
        };
    }

    // Start staking for a resource
    startStaking(resource) {
        const user = accountManager.currentUser;
        if (!user) return;

        // Find the Royal Castle NFT in portfolio and mark it as staking
        const royalCastleNFT = user.portfolio.individualLands.find(land => 
            land.type === 'royal_castle' || land.landId === 'royal_castle'
        );
        
        if (royalCastleNFT) {
            royalCastleNFT.isStaking = true;
            royalCastleNFT.yieldType = resource.charAt(0).toUpperCase() + resource.slice(1);
            royalCastleNFT.stakingRate = 100;
            royalCastleNFT.lastCollected = Date.now();
            royalCastleNFT.uncollectedYield = 0;
        }

        // Use accountManager to start staking (single source of truth)
        accountManager.startStaking('royalCastle', resource, 100);

        alert(`🎉 Staking started! You're now earning +100 ${resource}/sec from Royal Castle!`);

        // Start the staking interval
        this.initializeStakingInterval();
        
        // Refresh map to reflect changes
        this.updateMapDisplay();
    }

    // Initialize or restart the staking interval
    initializeStakingInterval() {
        // Clear existing interval if any
        if (window.royalCastleStakingInterval) {
            clearInterval(window.royalCastleStakingInterval);
        }

        // Set up new interval that uses accountManager to process staking
        window.royalCastleStakingInterval = setInterval(() => {
            const user = accountManager.currentUser;
            if (!user || !user.staking || !user.staking.royalCastle) {
                clearInterval(window.royalCastleStakingInterval);
                return;
            }

            // Let accountManager process the staking rewards (single source of truth)
            const gained = accountManager.processStakingRewards();
            
            if (gained > 0) {
                // Only update displays if there were actual gains
                this.updateResourceDisplay();
                
                // Update current location display if visible
                if (this.isVisible) {
                    this.updateCurrentLocationInfo();
                }
            }
        }, 1000); // Update every second
    }

    showCommercialAreaModal(locationId) {
        const user = accountManager.currentUser;
        const modal = document.createElement('div');
        modal.id = 'commercialAreaModal';
        modal.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:10010;';
        const content = document.createElement('div');
        content.style.cssText = 'background:#fff;padding:36px 28px;border-radius:16px;max-width:500px;width:90vw;box-shadow:0 8px 32px rgba(0,0,0,0.18);display:flex;flex-direction:column;align-items:center;';
        content.innerHTML = `
            <h2 style='margin-bottom:18px;color:#334155;'><i class='fas fa-store'></i> Commercial Area</h2>
            <button id='craftsBtn' style='padding:12px 32px;margin-bottom:16px;background:#f59e0b;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;'>Crafts</button>
            <button id='innKeeperBtn' style='padding:12px 32px;margin-bottom:16px;background:#22c55e;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;'>Inn Keeper</button>
            <button id='closeCommercialModal' style='padding:10px 28px;background:#64748b;color:#fff;border:none;border-radius:8px;cursor:pointer;'>Cancel</button>
        `;
        modal.appendChild(content);
        document.body.appendChild(modal);
        document.getElementById('closeCommercialModal').onclick = () => modal.remove();
        document.getElementById('craftsBtn').onclick = () => {
            modal.remove();
            this.showCraftsModal(locationId);
        };
        document.getElementById('innKeeperBtn').onclick = () => {
            modal.remove();
            this.showInnKeeperModal(locationId);
        };
    }
}

// Create global instance
const mapModal = new MapModal();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MapModal;
}
