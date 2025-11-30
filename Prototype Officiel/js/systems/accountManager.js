// Helper to check if window is defined (cross-environment)
function isWindowDefined() {
    return typeof window !== 'undefined';
}
/**
 * ACCOUNT MANAGEMENT SYSTEM
 * User accounts, ownership tracking, and investment management
 */

class AccountManager {
    /**
     * Claim all accumulated yield for all owned lands (sets accumulatedYield to 0)
     * Returns the total claimed yield
     */
    claimAllYield() {
        if (!this.currentUser || !this.currentUser.portfolio || !Array.isArray(this.currentUser.portfolio.individualLands)) return 0;
        let total = 0;
        this.currentUser.portfolio.individualLands.forEach(land => {
            total += land.accumulatedYield || 0;
            land.accumulatedYield = 0;
        });
        this.saveUsers();
        return total;
    }
    /**
     * Get total accumulated yield for all owned lands (without collecting)
     */
    getTotalAccumulatedYield() {
        if (!this.currentUser || !this.currentUser.portfolio || !Array.isArray(this.currentUser.portfolio.individualLands)) return 0;
        let total = 0;
        this.currentUser.portfolio.individualLands.forEach(land => {
            total += land.accumulatedYield || 0;
        });
        return total;
    }
    /**
     * Calculate and collect yield for all owned lands
     * Returns total yield collected (since last collection)
     */
    collectLandYield() {
        if (!this.currentUser || !this.currentUser.portfolio || !Array.isArray(this.currentUser.portfolio.individualLands)) return 0;
        let totalYield = 0;
        const now = Date.now();
        this.currentUser.portfolio.individualLands.forEach(land => {
            // 10 units per second yield
            const last = land.lastYieldTimestamp || now;
            const elapsed = Math.floor((now - last) / 1000); // seconds
            const yieldPerSecond = 10;
            const yieldAmount = elapsed * yieldPerSecond;
            if (yieldAmount > 0) {
                land.accumulatedYield = (land.accumulatedYield || 0) + yieldAmount;
                land.lastYieldTimestamp = now;
                totalYield += yieldAmount;
            }
        });
        this.saveUsers();
        return totalYield;
    }
    constructor() {
        // Initialize data structures BEFORE loading
        this.users = {}; // Main storage - single source of truth
        this.accounts = new Map(); // Map for quick lookups - synced from this.users
        this.currentUser = null;
        this.currentPlayer = null;
        this.gameState = {
            totalInvestment: 0,
            totalUsers: 0,
            townsSold: 0,
            packsSold: 0,
            landsSold: 0
        };
        
        // Load existing users from localStorage
        this.loadUsers();
        this.loadGameState();
        
        console.log('[AccountManager] Initialized. Users:', Object.keys(this.users).length);
    }
    
    /**
     * Login user
     */
    login(username) {
        if (!this.users[username]) {
            throw new Error('User not found');
        }
        this.currentUser = this.users[username];
        localStorage.setItem('currentUser', username);
        
        // Load resources from localStorage first
        const resourcesKey = `resources_${username}`;
        const savedResources = localStorage.getItem(resourcesKey);
        if (savedResources) {
            try {
                this.currentUser.resources = JSON.parse(savedResources);
            } catch {}
        }
        
        // Initialize resources for existing users who don't have them
        if (!this.currentUser.resources) {
            this.currentUser.resources = {
                wood_t1: 5000,
                wood_t2: 4000,
                wood_t3: 3000,
                stone_t1: 5000,
                stone_t2: 4000,
                stone_t3: 3000,
                metals_t1: 5000,
                metals_t2: 4000,
                metals_t3: 3000,
                cloth_t1: 5000,
                cloth_t2: 4000,
                cloth_t3: 3000,
                leather_t1: 5000,
                leather_t2: 4000,
                leather_t3: 3000,
                electricity_t1: 5000,
                electricity_t2: 4000,
                electricity_t3: 3000,
                game_tokens: 100000
            };
        } else if (typeof this.currentUser.resources.game_tokens === 'undefined') {
            // Only add game_tokens if it doesn't exist
            this.currentUser.resources.game_tokens = 100000;
        }
        
        // Initialize location for existing users who don't have it
        if (!this.currentUser.location) {
            this.currentUser.location = {
                currentLocation: 'central_castle',
                x: 420, // Central Castle coordinates
                y: 340
            };
        }
        
        // Initialize stats for existing users who don't have strength
        if (!this.currentUser.stats) {
            this.currentUser.stats = {
                townsPurchased: 0,
                packsPurchased: 0,
                landsPurchased: 0,
                townsSold: 0,
                packsSold: 0,
                landsSold: 0,
                strength: 10,
                carryCapacity: 300
            };
        } else if (typeof this.currentUser.stats.strength === 'undefined') {
            // Add strength to existing stats
            this.currentUser.stats.strength = 10;
            this.currentUser.stats.carryCapacity = 300;
        }
        
        // Initialize playerInventory for existing users (starts empty)
        if (!this.currentUser.playerInventory) {
            this.currentUser.playerInventory = {};
        }
        
        // Initialize townData for existing users who don't have it
        if (!this.currentUser.townData) {
            this.currentUser.townData = {};
        }
        
        // Initialize unlockedTowns for existing users who don't have it
        if (!this.currentUser.unlockedTowns) {
            this.currentUser.unlockedTowns = ['central_castle'];
        } else if (!this.currentUser.unlockedTowns.includes('central_castle')) {
            // Ensure central_castle is always unlocked
            this.currentUser.unlockedTowns.push('central_castle');
        }
        
        // Initialize yield tracking for all owned lands if missing
        if (this.currentUser && this.currentUser.portfolio && Array.isArray(this.currentUser.portfolio.individualLands)) {
            this.currentUser.portfolio.individualLands.forEach(land => {
                if (!land.lastYieldTimestamp) land.lastYieldTimestamp = Date.now();
                if (typeof land.accumulatedYield !== 'number') land.accumulatedYield = 0;
            });
        }
        
        // Initialize locationManager with user's position
        if (typeof locationManager !== 'undefined') {
            locationManager.playerPosition = { x: this.currentUser.location.x, y: this.currentUser.location.y };
            locationManager.currentLocation = this.currentUser.location.currentLocation;
        }
        
        // Initialize staking interval if user has active staking
        if (this.currentUser.staking && this.currentUser.staking.royalCastle && typeof mapModal !== 'undefined') {
            mapModal.initializeStakingInterval();
        }
        
        this.saveUsers(); // Save any updates
        this.updateUI();
        return this.currentUser;
    }
    
    /**
     * Logout current user
     */
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateUI();
    }

    // Add missing property initializations
    // These are required for the rest of the class to work
    users = {};
    accounts = new Map();
    gameState = {
        totalInvestment: 0,
        totalUsers: 0,
        townsSold: 0,
        packsSold: 0,
        landsSold: 0
    };
    
    /**
     * Get user's investment dashboard data
     */
    getInvestmentDashboard() {
        if (!this.currentUser) return null;
        
        const dashboard = {
            totalInvested: this.currentUser.portfolio.totalInvested,
            totalValue: this.calculatePortfolioValue(),
            totalProfit: this.currentUser.portfolio.totalProfit,
            roi: 0,
            ownedTowns: this.currentUser.portfolio.townNFTs.length,
            ownedPacks: this.currentUser.portfolio.landPacks.length,
            ownedLands: this.currentUser.portfolio.individualLands.length,
            availableForSale: this.getAvailableForSale(),
            recentTransactions: this.currentUser.transactions.slice(-10)
        };
        
        dashboard.roi = dashboard.totalInvested > 0 ? 
            ((dashboard.totalValue - dashboard.totalInvested) / dashboard.totalInvested) * 100 : 0;
        
        return dashboard;
    }
    
    /**
     * Calculate current portfolio value
     */
    calculatePortfolioValue() {
        let totalValue = 0;
        
        // Town NFTs value
        this.currentUser.portfolio.townNFTs.forEach(town => {
            const townNFT = TOWN_NFTS[town.townId];
            if (townNFT) {
                const remainingPacks = town.packsAvailable - town.packsSold;
                totalValue += remainingPacks * townNFT.packPrice;
            } else {
                // For minted town NFTs (not in TOWN_NFTS), use a default value or purchase price
                totalValue += town.purchasePrice || 0;
            }
        });
        
        // Land Packs value
        this.currentUser.portfolio.landPacks.forEach(pack => {
            const packData = LAND_PACKS[pack.packId];
            if (packData) {
                const townNFT = TOWN_NFTS[packData.townId];
                if (townNFT) {
                    const remainingLands = pack.landsAvailable - pack.landsSold;
                    totalValue += remainingLands * townNFT.individualLandPrice;
                }
            }
        });
        
        // Individual lands value (market rate)
        this.currentUser.portfolio.individualLands.forEach(land => {
            const landData = LAND_DATABASE[land.landId];
            if (landData && landData.price) {
                totalValue += landData.price;
            } else {
                // For newly minted lands not yet in LAND_DATABASE, use a default estimated value
                totalValue += land.estimatedValue || 1.5; // Default 1.5 ETH for basic lands
            }
        });
        
        return totalValue;
    }
    
    /**
     * Get items available for sale by current user
     */
    getAvailableForSale() {
        const available = {
            packs: [],
            lands: []
        };
        
        // Available packs from owned towns
        this.currentUser.portfolio.townNFTs.forEach(town => {
            const townNFT = TOWN_NFTS[town.townId];
            const remainingPacks = town.packsAvailable - town.packsSold;
            
            if (remainingPacks > 0) {
                available.packs.push({
                    townId: town.townId,
                    townName: townNFT.name,
                    packsAvailable: remainingPacks,
                    pricePerPack: townNFT.packPrice
                });
            }
        });
        
        // Available lands from owned packs
        this.currentUser.portfolio.landPacks.forEach(pack => {
            const packData = LAND_PACKS[pack.packId];
            const townNFT = TOWN_NFTS[packData.townId];
            const remainingLands = pack.landsAvailable - pack.landsSold;
            
            if (remainingLands > 0) {
                available.lands.push({
                    packId: pack.packId,
                    packName: packData.name,
                    landsAvailable: remainingLands,
                    pricePerLand: townNFT.individualLandPrice
                });
            }
        });
        
        return available;
    }
    
    /**
     * Reset entire game state
     */
    resetGame() {
        // Reset all town NFT ownership and configurations
        if (typeof TOWN_NFTS !== 'undefined') {
            Object.values(TOWN_NFTS).forEach(town => {
                town.owner = null;
                town.forSale = true;
                delete town.availablePacks;
                delete town.packDescription;
                delete town.packsForSale;
            });
        }
        // Reset all pack ownership
        if (typeof LAND_PACKS !== 'undefined') {
            Object.values(LAND_PACKS).forEach(pack => {
                pack.owner = null;
                pack.forSale = false;
            });
        }
        // Reset all land ownership (including Starter Grove and all others) in both LAND_DATABASE and window.LAND_DATABASE
        if (typeof LAND_DATABASE !== 'undefined') {
            Object.values(LAND_DATABASE).forEach(land => {
                land.owner = null;
                land.forSale = true;
                // Remove any purchase-related metadata
                if (land.landData) {
                    delete land.landData.purchasePrice;
                    delete land.landData.purchaseDate;
                }
            });
            localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
        }
        // Also reset window.LAND_DATABASE
        if (typeof window !== 'undefined' && window.LAND_DATABASE) {
            Object.values(window.LAND_DATABASE).forEach(land => {
                land.owner = null;
                land.forSale = true;
                // Remove any purchase-related metadata
                if (land.landData) {
                    delete land.landData.purchasePrice;
                    delete land.landData.purchaseDate;
                }
            });
            localStorage.setItem('landsData', JSON.stringify(window.LAND_DATABASE));
        }

        // Clear all users and all user-related data (resources, location, travels, inventory)
        this.users = {};
        this.accounts = new Map();
        this.currentUser = null;
        this.currentPlayer = null;

        // Reset game state
        this.gameState = {
            totalInvestment: 0,
            totalUsers: 0,
            townsSold: 0,
            packsSold: 0,
            landsSold: 0
        };

        // Clear all localStorage except landsData
        const landsData = localStorage.getItem('landsData');
        localStorage.clear();
        if (landsData) localStorage.setItem('landsData', landsData);

        // Also clear any map, travel, or resource data in localStorage
        [
            'currentUser',
            'gameUsers',
            'gameState',
            'townsData',
            'packsData',
            'portfolio_',
            'landsData',
            'location',
            'resources'
        ].forEach(key => {
            Object.keys(localStorage).forEach(k => {
                if (k.startsWith(key)) localStorage.removeItem(k);
            });
        });

        // Reset in-memory LAND_DATABASE
        if (typeof window !== 'undefined') {
            window.LAND_DATABASE = JSON.parse(localStorage.getItem('landsData')) || {};
        }

        // Update UI and force reload to ensure dashboard/resources/map are reset visually
        this.syncAccountsMap();
        this.updateUI();
        setTimeout(() => {
            window.location.reload();
        }, 300);
        console.log('Game state reset successfully! All resources, travels, and map data reset.');
    }
        

    
    /**
     * Helper methods
     */
    enableTownPacks(townId, packCount = null, packPrice = null) {
        const townNFT = TOWN_NFTS[townId];
        if (townNFT) {
            townNFT.forSale = true;
            townNFT.packsForSale = true;
            
            if (packCount !== null) {
                townNFT.availablePacks = packCount;
            }
            if (packPrice !== null) {
                townNFT.packPrice = packPrice;
            }
            
            // Enable existing packs for sale
            Object.values(LAND_PACKS).forEach(pack => {
                if (pack.townId === townId) {
                    pack.forSale = true;
                    pack.owner = townNFT.owner;
                }
            });
            
            this.saveTownsData();
        }
    }

    enablePackLands(packId, ownerId) {
        const pack = LAND_PACKS[packId];
        pack.lands.forEach(landId => {
            const land = LAND_DATABASE[landId];
            // You may want to add logic here if needed
        });
    }
    
    generateId() {
        return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }
    
    checkAutoLogin() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser && this.users[savedUser]) {
            this.currentUser = this.users[savedUser];
            
            // Initialize unlockedTowns if missing
            if (!this.currentUser.unlockedTowns) {
                this.currentUser.unlockedTowns = ['central_castle'];
                this.saveUsers();
            } else if (!this.currentUser.unlockedTowns.includes('central_castle')) {
                this.currentUser.unlockedTowns.push('central_castle');
                this.saveUsers();
            }
            
            this.updateUI();
        }
    }
    
    saveAll() {
        this.saveUsers();
        this.saveGameState();
        this.saveTownsData();
        this.syncAccountsMap(); // Ensure Map is always in sync after any change
    }
    
    saveUsers() {
        // CRITICAL: this.users is the SINGLE SOURCE OF TRUTH
        // Save all users to gameUsers - this is the master data
        console.log('[AccountManager] Saving users to localStorage:', Object.keys(this.users).map(u => ({
            username: u,
            portfolioItems: this.users[u].portfolio?.individualLands?.length || 0,
            location: this.users[u].location?.currentLocation,
            unlockedTowns: this.users[u].unlockedTowns,
            townData: this.users[u].townData
        })));
        
        // Save master user data
        localStorage.setItem('gameUsers', JSON.stringify(this.users));
        
        // Sync the Map with users object
        this.syncAccountsMap();
        
        // Dispatch events for UI updates
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('userDataUpdated', {
                detail: { username: this.currentUser?.username }
            }));
            window.dispatchEvent(new CustomEvent('userResourcesUpdated', {
                detail: { user: this.currentUser }
            }));
        }
    }
    
    loadUsers() {
        const saved = localStorage.getItem('gameUsers');
        console.log('[AccountManager] Loading users from localStorage:', saved ? 'Found data' : 'No data');
        if (saved) {
            this.users = JSON.parse(saved);
            console.log('[AccountManager] Loaded users:', Object.keys(this.users).map(u => ({
                username: u,
                location: this.users[u]?.location?.currentLocation,
                unlockedTowns: this.users[u]?.unlockedTowns,
                townData: this.users[u]?.townData
            })));
        }
        this.syncAccountsMap();
    }
    
    saveGameState() {
        localStorage.setItem('gameState', JSON.stringify(this.gameState));
    }
    
    loadGameState() {
        const saved = localStorage.getItem('gameState');
        if (saved) {
            this.gameState = JSON.parse(saved);
        }
    }
    
    saveTownsData() {
        localStorage.setItem('townsData', JSON.stringify(TOWN_NFTS));
        localStorage.setItem('packsData', JSON.stringify(LAND_PACKS));
        // Optionally, update a market listing for all users
        // This can be expanded to include a global market state if needed
    }
    
    /**
     * Compatibility methods for new account dropdown system
     */
    switchPlayer(username) {
        console.log(`[AccountManager] BEFORE switch - checking localStorage:`, 
            JSON.parse(localStorage.getItem('gameUsers') || '{}')
        );
        console.log(`[AccountManager] BEFORE switch - this.users:`, Object.keys(this.users).map(u => ({
            username: u,
            location: this.users[u]?.location?.currentLocation,
            unlockedTowns: this.users[u]?.unlockedTowns
        })));
        
        if (!username) {
            this.currentPlayer = null;
            this.currentUser = null;
            // Trigger UI update
            this.updateUI();
            return;
        }
        if (this.users[username]) {
            this.currentPlayer = username;
            // CRITICAL: this.users[username] is the SINGLE SOURCE OF TRUTH from gameUsers localStorage
            // We use it directly without any merging or loading from separate storage keys
            this.currentUser = this.users[username];
            
            console.log(`[AccountManager] Switching to player: ${username}`, {
                location: this.currentUser.location,
                unlockedTowns: this.currentUser.unlockedTowns,
                portfolioItems: this.currentUser.portfolio?.individualLands?.length || 0,
                portfolio: this.currentUser.portfolio?.individualLands?.map(l => ({ landId: l.landId, type: l.type, name: l.name }))
            });
            // Reload LAND_DATABASE from localStorage
            const storedLands = localStorage.getItem('landsData');
            if (storedLands) {
                try {
                    window.LAND_DATABASE = JSON.parse(storedLands);
                    if (typeof app !== 'undefined') {
                        app.allLands = window.LAND_DATABASE;
                        app.applyFiltersAndRender();
                    }
                } catch (e) {
                    console.error('Failed to reload land database', e);
                }
            }
            // Trigger UI update
            this.updateUI();
            
            // Update locationManager with switched player's location
            if (typeof locationManager !== 'undefined' && this.currentUser.location) {
                locationManager.playerPosition = { 
                    x: this.currentUser.location.x || 420, 
                    y: this.currentUser.location.y || 340 
                };
                locationManager.currentLocation = this.currentUser.location.currentLocation || 'central_castle';
                
                // Dispatch location change event to update map
                window.dispatchEvent(new CustomEvent('locationChanged', {
                    detail: { 
                        locationId: locationManager.currentLocation,
                        location: MAP_LOCATIONS[locationManager.currentLocation]
                    }
                }));
            }
            
            // Update map display if map modal is open
            if (typeof mapModal !== 'undefined' && mapModal.isVisible) {
                mapModal.updateMapDisplay();
            }
            
            // Initialize staking interval if user has active staking
            if (this.currentUser.staking && this.currentUser.staking.royalCastle && typeof mapModal !== 'undefined') {
                mapModal.initializeStakingInterval();
            }
            
            console.log(`[AccountManager] AFTER switch complete - all users in memory:`, Object.keys(this.users).map(u => ({
                username: u,
                location: this.users[u]?.location?.currentLocation,
                unlockedTowns: this.users[u]?.unlockedTowns
            })));
            console.log(`[AccountManager] AFTER switch - localStorage:`, 
                JSON.parse(localStorage.getItem('gameUsers') || '{}')
            );
        }
    }
    
    syncAccountsMap() {
        // Sync the Map with the users object
        this.accounts.clear();
        Object.keys(this.users).forEach(username => {
            this.accounts.set(username, this.users[username]);
        });
    }
    
    /**
     * Purchase NFT - Single source of truth for NFT purchases
     */
    purchaseNFT(nftData, locationId) {
        const user = this.currentUser;
        if (!user) return false;
        
        // Check if user can afford it
        if ((user.resources.game_tokens || 0) < nftData.price) {
            return false;
        }
        
        // Deduct Game Tokens
        user.resources.game_tokens -= nftData.price;
        this.saveUsers();
        window.dispatchEvent(new CustomEvent('userDataUpdated', {
            detail: { username: user.username }
        }));
        
        // Initialize portfolio if needed
        if (!user.portfolio) {
            user.portfolio = { 
                townNFTs: [],
                landPacks: [],
                individualLands: [],
                totalValue: 0,
                totalInvested: 0,
                totalProfit: 0
            };
        }
        
        // Add to portfolio
        const portfolioLand = {
            id: `${nftData.type}_${Date.now()}`,
            landId: nftData.id,
            type: nftData.type,
            name: nftData.name,
            stakedResource: null,
            stakingRate: 0,
            stakedAmount: 0,
            lastStakeTimestamp: Date.now(),
            location: locationId,
            owned: true,
            purchasePrice: nftData.price,
            purchaseDate: Date.now()
        };
        
        // Automatically activate staking for staking NFTs purchased from map
        if (nftData.priceCurrency === 'game_tokens') {
            portfolioLand.isStaking = true;
            portfolioLand.stakingActivatedAt = new Date().toISOString();
            portfolioLand.yieldType = nftData.yieldType || 'Wood';
            portfolioLand.yieldPerSecond = 100;
            portfolioLand.uncollectedYield = 0;
            portfolioLand.lastCollected = Date.now();
            portfolioLand.image = nftData.image;
        }
        
        user.portfolio.individualLands.push(portfolioLand);
        
        // Update portfolio totals
        user.portfolio.totalInvested += nftData.price;
        
        // Update LAND_DATABASE to mark NFT as owned (remove from marketplace)
        if (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[nftData.id]) {
            LAND_DATABASE[nftData.id].forSale = false;
            LAND_DATABASE[nftData.id].owner = user.username || 'Player';
            localStorage.setItem('landsData', JSON.stringify(LAND_DATABASE));
        } else if (typeof window !== 'undefined' && typeof window.LAND_DATABASE !== 'undefined' && window.LAND_DATABASE[nftData.id]) {
            window.LAND_DATABASE[nftData.id].forSale = false;
            window.LAND_DATABASE[nftData.id].owner = user.username || 'Player';
            localStorage.setItem('landsData', JSON.stringify(window.LAND_DATABASE));
        }
        
        // Save to localStorage (single source of truth)
        this.saveUsers();
        
        console.log('[AccountManager] NFT purchased:', nftData.name, 'for', nftData.price, 'GT');
        
        return true;
    }
    
    /**
     * Start staking - Single source of truth for staking
     */
    startStaking(nftId, resource, rate) {
        const user = this.currentUser;
        if (!user) return false;
        
        // Initialize staking object if needed
        if (!user.staking) {
            user.staking = {};
        }
        
        // Set up staking
        user.staking[nftId] = {
            resource: resource,
            rate: rate,
            lastUpdate: Date.now()
        };
        
        // Save to localStorage
        this.saveUsers();
        
        console.log('[AccountManager] Staking started:', nftId, resource, rate + '/sec');
        
        return true;
    }
    
    /**
     * Process staking rewards - Accumulates uncollected amounts on NFTs, NOT in user resources
     */
    processStakingRewards() {
        const user = this.currentUser;
        if (!user || !user.staking) return 0;
        
        let totalGained = 0;
        const now = Date.now();
        
        // Process all active stakes - update uncollected amounts on NFTs
        Object.keys(user.staking).forEach(nftId => {
            const stake = user.staking[nftId];
            const elapsed = Math.floor((now - stake.lastUpdate) / 1000); // seconds
            
            if (elapsed > 0) {
                const resourceGain = stake.rate * elapsed;
                
                // Find the NFT in portfolio and update uncollected amount
                // Try multiple matching strategies to find the NFT
                const nft = user.portfolio.individualLands.find(land => {
                    // Direct match
                    if (land.landId === nftId || land.id === nftId) return true;
                    
                    // Type match (for royal_castle)
                    if (land.type === nftId.replace('Castle', '_castle').toLowerCase()) return true;
                    
                    // Reverse match (if landId is royal_castle and nftId is royalCastle)
                    const landIdCamel = land.landId?.replace(/_([a-z])/g, (m, p1) => p1.toUpperCase());
                    if (landIdCamel === nftId) return true;
                    
                    return false;
                });
                
                if (nft) {
                    // Accumulate in uncollected, DON'T add to user.resources yet
                    nft.uncollectedYield = (nft.uncollectedYield || 0) + resourceGain;
                    nft.lastCollected = now;
                } else {
                    console.warn('[AccountManager] Could not find NFT for staking:', nftId, 'Available NFTs:', user.portfolio.individualLands.map(l => ({ landId: l.landId, type: l.type, id: l.id })));
                }
                
                stake.lastUpdate = now;
                totalGained += resourceGain;
            }
        });
        
        // Save if there were any gains
        if (totalGained > 0) {
            this.saveUsers();
        }
        
        return totalGained;
    }
    
    createAccount(username, email = '', additionalData = {}) {
        if (this.users[username]) {
            throw new Error('Username already exists');
        }
        if (this.accounts.has(username)) {
            throw new Error('Username already exists');
        }
        const user = {
            id: this.generateId(),
            username,
            email,
            walletAddress: null,
            createdAt: Date.now(),
            balance: {
                eth: 250,
                usd: 0
            },
            portfolio: {
                townNFTs: [],
                landPacks: [],
                individualLands: [],
                totalValue: 0,
                totalInvested: 0,
                totalProfit: 0
            },
            // Resource inventory for map system (with tier support)
            resources: {
                wood_t1: 5000,
                wood_t2: 4000,
                wood_t3: 3000,
                wood_t4: 2000,
                wood_t5: 1000,
                wood_t6: 500,
                stone_t1: 5000,
                stone_t2: 4000,
                stone_t3: 3000,
                stone_t4: 2000,
                stone_t5: 1000,
                stone_t6: 500,
                metals_t1: 5000,
                metals_t2: 4000,
                metals_t3: 3000,
                metals_t4: 2000,
                metals_t5: 1000,
                metals_t6: 500,
                cloth_t1: 5000,
                cloth_t2: 4000,
                cloth_t3: 3000,
                cloth_t4: 2000,
                cloth_t5: 1000,
                cloth_t6: 500,
                leather_t1: 5000,
                leather_t2: 4000,
                leather_t3: 3000,
                leather_t4: 2000,
                leather_t5: 1000,
                leather_t6: 500,
                electricity_t1: 5000,
                electricity_t2: 4000,
                electricity_t3: 3000,
                electricity_t4: 2000,
                electricity_t5: 1000,
                electricity_t6: 500,
                game_tokens: 100000
            },
            // Player location for map system
            location: {
                currentLocation: 'central_castle',
                x: 420, // Central Castle coordinates
                y: 340
            },
            // Unlocked towns (starting location unlocked by default)
            unlockedTowns: ['central_castle'],
            purchasedTowns: additionalData.purchasedTowns || [],
            totalSpent: additionalData.totalSpent || 0,
            joinDate: additionalData.joinDate || new Date().toISOString(),
            transactions: [],
            achievements: [],
            stats: {
                townsPurchased: 0,
                packsPurchased: 0,
                landsPurchased: 0,
                townsSold: 0,
                packsSold: 0,
                landsSold: 0,
                strength: 10, // Default strength for carry capacity
                carryCapacity: 300 // Derived: strength * 30
            },
            // Player inventory (separate from dashboard resources) - starts empty
            playerInventory: {},
            // Town unlock data - stores deposited resources for town unlocking
            townData: {},
            // Account-specific game data
            gameData: {
                ownedLands: [], // Land IDs owned by this account
                ownedTowns: [], // Town IDs owned by this account
                landPacks: [], // Custom land packs created by this account
                availableForPurchase: [], // Towns/packs this account can buy from other accounts
                listedForSale: [] // Items this account has listed for sale to others
            }
        };
        this.users[username] = user;
        this.accounts.set(username, user);  // Directly add to Map as well
        this.saveUsers();
        // Save empty portfolio for new user
        localStorage.setItem(`portfolio_${username}`, JSON.stringify(user.portfolio));
        return user;
    }
    
    /**
     * Account-specific land ownership methods
     */
    purchaseLandForAccount(accountUsername, landId, price) {
        if (!this.accounts.has(accountUsername)) {
            throw new Error('Account not found');
        }

        const account = this.accounts.get(accountUsername);

        // Get land data to check priceCurrency
        const landData = (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[landId]) || 
                       (typeof window !== 'undefined' && window.LAND_DATABASE && window.LAND_DATABASE[landId]);

        // Check if this is a GT purchase (staking NFT) or ETH purchase
        const isGTPurchase = landData && landData.priceCurrency === 'game_tokens';

        if (isGTPurchase) {
            // Check GT balance
            if (!account.resources) account.resources = {};
            if ((account.resources.game_tokens || 0) < price) {
                throw new Error(`Insufficient GT balance. You have ${account.resources.game_tokens || 0} GT but need ${price} GT.`);
            }
            // Deduct GT balance
            account.resources.game_tokens -= price;
            console.log(`[AccountManager] Player ${accountUsername} spent ${price} GT on ${landId}`);
        } else {
            // Check ETH balance
            if (!account.balance) account.balance = { eth: 250 };
            if (typeof account.balance.eth !== 'number') account.balance.eth = 250;
            
            if (account.balance.eth < price) {
                throw new Error(`Insufficient ETH balance. You have ${account.balance.eth.toFixed(2)} ETH but need ${price.toFixed(2)} ETH.`);
            }
            // Deduct ETH balance
            account.balance.eth -= price;
        }

        // Add to owned lands (raw IDs)
        if (!account.gameData.ownedLands.includes(landId)) {
            account.gameData.ownedLands.push(landId);
        }

        // Add to portfolio.individualLands (objects for dashboard)
        if (!account.portfolio.individualLands.some(l => l.landId === landId)) {
            // Get land data from LAND_DATABASE to preserve metadata
            const landData = (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[landId]) || 
                           (typeof window !== 'undefined' && window.LAND_DATABASE && window.LAND_DATABASE[landId]);

            const portfolioLand = {
                landId: landId,
                purchasePrice: price,
                purchaseDate: new Date().toISOString()
            };

            // Preserve important metadata if available
            if (landData && landData.landData) {
                if (landData.landData.fromTown) portfolioLand.fromTown = landData.landData.fromTown;
                if (landData.landData.mintedAt) portfolioLand.mintedAt = landData.landData.mintedAt;
            }
            if (landData) {
                // CRITICAL: Copy type, name, image, and other essential properties
                if (landData.type) portfolioLand.type = landData.type;
                if (landData.name) portfolioLand.name = landData.name;
                if (landData.image) portfolioLand.image = landData.image;
                if (landData.yieldType) portfolioLand.yieldType = landData.yieldType;
                if (landData.rarity) portfolioLand.rarity = landData.rarity;
            }

            // Automatically activate staking for staking NFTs (check both town property and priceCurrency)
            if (landData && (landData.town === 'staking_nfts' || landData.priceCurrency === 'game_tokens')) {
                portfolioLand.isStaking = true;
                portfolioLand.stakingActivatedAt = new Date().toISOString();
                if (!portfolioLand.yieldType) portfolioLand.yieldType = landData.yieldType || 'Wood';
                portfolioLand.yieldPerSecond = 100;
                portfolioLand.uncollectedYield = 0;
                portfolioLand.lastCollected = Date.now();
            }

            account.portfolio.individualLands.push(portfolioLand);
            console.log('[AccountManager] ✅ Added to portfolio:', {
                landId: portfolioLand.landId,
                type: portfolioLand.type,
                name: portfolioLand.name,
                totalItems: account.portfolio.individualLands.length,
                allItems: account.portfolio.individualLands.map(l => ({ landId: l.landId, type: l.type, name: l.name }))
            });
        }

        // Update spending
        account.totalSpent += price;
        account.portfolio.totalInvested += price;

        // Add transaction
        account.transactions.push({
            type: 'land_purchase',
            landId: landId,
            price: price,
            timestamp: new Date().toISOString()
        });

        // Mark land as owned and not for sale - Update BOTH global references
        let previousOwner = null;
        if (typeof LAND_DATABASE !== 'undefined' && LAND_DATABASE[landId]) {
            previousOwner = LAND_DATABASE[landId].owner || (LAND_DATABASE[landId].townData && LAND_DATABASE[landId].townData.seller);
            LAND_DATABASE[landId].forSale = false;
            LAND_DATABASE[landId].owner = accountUsername;
        }
        
        // Also update window.LAND_DATABASE if it exists
        if (typeof window !== 'undefined' && window.LAND_DATABASE && window.LAND_DATABASE[landId]) {
            if (!previousOwner) {
                previousOwner = window.LAND_DATABASE[landId].owner || (window.LAND_DATABASE[landId].townData && window.LAND_DATABASE[landId].townData.seller);
            }
            window.LAND_DATABASE[landId].forSale = false;
            window.LAND_DATABASE[landId].owner = accountUsername;
        }
        
        // If there was a previous owner/seller, credit them the ETH or GT
        if (previousOwner && previousOwner !== accountUsername) {
            // CRITICAL: Update this.users[previousOwner] directly (source of truth)
            const sellerAccount = this.users[previousOwner];
            if (sellerAccount) {
                if (!sellerAccount.balance) sellerAccount.balance = { eth: 0 };
                
                // Check if this is a GT purchase or ETH purchase
                const isGTPurchase = landData && landData.priceCurrency === 'game_tokens';
                
                if (isGTPurchase) {
                    // Credit GT tokens to seller
                    if (!sellerAccount.resources) sellerAccount.resources = {};
                    sellerAccount.resources.game_tokens = (sellerAccount.resources.game_tokens || 0) + price;
                    console.log(`[AccountManager] Seller ${previousOwner} received ${price} GT from sale of ${landId}`);
                } else {
                    // Credit ETH to seller
                    sellerAccount.balance.eth = (sellerAccount.balance.eth || 0) + price;
                    console.log(`[AccountManager] Seller ${previousOwner} received ${price} ETH from sale of ${landId}`);
                }
                
                // Update this.users and sync to Map
                this.users[previousOwner] = sellerAccount;
                this.syncAccountsMap();
                this.saveUsers();
                
                // Save seller's resources and portfolio to localStorage for dashboard sync
                if (sellerAccount && sellerAccount.username) {
                    localStorage.setItem(`portfolio_${sellerAccount.username}`, JSON.stringify(sellerAccount.portfolio));
                    localStorage.setItem(`resources_${sellerAccount.username}`, JSON.stringify(sellerAccount.resources));
                    localStorage.setItem(`staking_${sellerAccount.username}`, JSON.stringify(sellerAccount.staking || {}));
                    window.dispatchEvent(new CustomEvent('userDataUpdated', {
                        detail: { username: sellerAccount.username }
                    }));
                }
                // Add transaction for seller
                sellerAccount.transactions.push({
                    type: 'land_sale',
                    landId: landId,
                    price: price,
                    buyer: accountUsername,
                    timestamp: new Date().toISOString()
                });
            }
        }
        
        // Save to localStorage
        const dataToSave = (typeof window !== 'undefined' && window.LAND_DATABASE) ? window.LAND_DATABASE : LAND_DATABASE;
        localStorage.setItem('landsData', JSON.stringify(dataToSave));

        // Real-time update: notify WebSocket server (if running in Node)
        if (typeof window === 'undefined') {
            try {
                const { broadcast } = require('../../ws-server');
                broadcast({ type: 'land_purchased', landId, owner: accountUsername });
            } catch (e) {
                // Ignore if ws-server not available
            }
        }

        // CRITICAL: Update this.users (single source of truth) and save to localStorage
        console.log('[AccountManager] Before save - Portfolio has:', account.portfolio.individualLands.length, 'items');
        this.users[accountUsername] = account;
        this.syncAccountsMap(); // Sync Map with users object
        
        // Update currentUser if this is the current user
        if (this.currentUser && this.currentUser.username === accountUsername) {
            this.currentUser = this.users[accountUsername]; // Point to the same object
            console.log('[AccountManager] Updated currentUser - Portfolio has:', this.currentUser.portfolio.individualLands.length, 'items');
        }
        
        // Save everything to gameUsers (single source of truth)
        this.saveUsers();
        console.log('[AccountManager] After save - Verifying in this.users:', this.users[accountUsername].portfolio.individualLands.length, 'items');

        const currencyType = isGTPurchase ? 'GT' : 'ETH';
        console.log(`[AccountManager] ✅ Purchase complete: ${landId} for ${price} ${currencyType}. Portfolio now has ${account.portfolio.individualLands.length} items`);
    }
    
    purchaseTownForAccount(accountUsername, townId, price) {
        if (!this.accounts.has(accountUsername)) {
            throw new Error('Account not found');
        }
        
        const account = this.accounts.get(accountUsername);
        
        // Add to owned towns
        if (!account.gameData.ownedTowns.includes(townId)) {
            account.gameData.ownedTowns.push(townId);
            account.purchasedTowns.push(townId);
        }
        
        // Update spending
        account.totalSpent += price;
        account.portfolio.totalInvested += price;
        account.stats.townsPurchased++;
        
        // Add transaction
        account.transactions.push({
            type: 'town_purchase',
            townId: townId,
            price: price,
            timestamp: new Date().toISOString()
        });
        
        this.users[accountUsername] = account;
        this.saveUsers();
        
        console.log(`Account ${accountUsername} purchased town ${townId} for $${price}`);
    }
    
    createLandPackForAccount(accountUsername, packData) {
        if (!this.accounts.has(accountUsername)) {
            throw new Error('Account not found');
        }
        
        const account = this.accounts.get(accountUsername);
        
        // Create pack with unique ID
        const pack = {
            id: `pack_${accountUsername}_${Date.now()}`,
            owner: accountUsername,
            ...packData,
            createdAt: new Date().toISOString()
        };
        
        account.gameData.landPacks.push(pack);
        account.stats.packsPurchased++;
        
        this.users[accountUsername] = account;
        this.saveUsers();
        
        console.log(`Account ${accountUsername} created land pack ${pack.id}`);
        return pack;
    }
    
    getAccountLands(accountUsername) {
        if (!this.accounts.has(accountUsername)) {
            return [];
        }
        
        const account = this.accounts.get(accountUsername);
        return account.gameData.ownedLands || [];
    }
    
    getAccountTowns(accountUsername) {
        if (!this.accounts.has(accountUsername)) {
            return [];
        }
        
        const account = this.accounts.get(accountUsername);
        return account.gameData.ownedTowns || [];
    }
    
    getAccountPacks(accountUsername) {
        if (!this.accounts.has(accountUsername)) {
            return [];
        }
        
        const account = this.accounts.get(accountUsername);
        return account.gameData.landPacks || [];
    }
    
    listPackForSale(fromAccount, packId, price) {
        if (!this.accounts.has(fromAccount)) {
            throw new Error('Account not found');
        }
        
        const account = this.accounts.get(fromAccount);
        const pack = account.gameData.landPacks.find(p => p.id === packId);
        
        if (!pack) {
            throw new Error('Pack not found');
        }
        
        // List for sale
        pack.forSale = true;
        pack.salePrice = price;
        
        // Add to account's listed items
        if (!account.gameData.listedForSale.includes(packId)) {
            account.gameData.listedForSale.push(packId);
        }
        
        this.users[fromAccount] = account;
        this.saveUsers();
        
        console.log(`Account ${fromAccount} listed pack ${packId} for sale at $${price}`);
    }
    
    transferPackBetweenAccounts(fromAccount, toAccount, packId, price) {
        if (!this.accounts.has(fromAccount) || !this.accounts.has(toAccount)) {
            throw new Error('One or both accounts not found');
        }
        
        const fromAccountData = this.accounts.get(fromAccount);
        const toAccountData = this.accounts.get(toAccount);
        
        // Find and remove pack from sender
        const packIndex = fromAccountData.gameData.landPacks.findIndex(p => p.id === packId);
        if (packIndex === -1) {
            throw new Error('Pack not found in sender account');
        }
        
        const pack = fromAccountData.gameData.landPacks.splice(packIndex, 1)[0];
        
        // Update pack ownership
        pack.owner = toAccount;
        pack.forSale = false;
        delete pack.salePrice;
        
        // Add to receiver account
        toAccountData.gameData.landPacks.push(pack);
        toAccountData.totalSpent += price;
        
        // Remove from seller's listed items
        const listedIndex = fromAccountData.gameData.listedForSale.indexOf(packId);
        if (listedIndex > -1) {
            fromAccountData.gameData.listedForSale.splice(listedIndex, 1);
        }
        
        // Add transactions
        fromAccountData.transactions.push({
            type: 'pack_sale',
            packId: packId,
            buyer: toAccount,
            price: price,
            timestamp: new Date().toISOString()
        });
        
        toAccountData.transactions.push({
            type: 'pack_purchase',
            packId: packId,
            seller: fromAccount,
            price: price,
            timestamp: new Date().toISOString()
        });
        
        // Update accounts
        this.users[fromAccount] = fromAccountData;
        this.users[toAccount] = toAccountData;
        this.saveUsers();
        
        console.log(`Pack ${packId} transferred from ${fromAccount} to ${toAccount} for $${price}`);
    }


    updateUI() {
        // Emit event for UI to update
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('accountUpdate', { 
                detail: { 
                    user: this.currentUser,
                    gameState: this.gameState
                }
            }));
            // Also emit a market update event for all users
            window.dispatchEvent(new CustomEvent('marketUpdate', {
                detail: {
                    users: this.users,
                    towns: TOWN_NFTS,
                    packs: LAND_PACKS
                }
            }));
        }
    }

    // Migrate old flat resources to tiered format
    migrateResourcesToTiers() {
        Object.values(this.users).forEach(user => {
            if (!user.resources) return;
            const oldFormat = ['wood', 'stone', 'metals', 'cloth', 'leather', 'electricity'];
            let needsMigration = false;
            oldFormat.forEach(res => {
                if (user.resources.hasOwnProperty(res) && typeof user.resources[res] === 'number') {
                    needsMigration = true;
                }
            });
            if (needsMigration) {
                console.log('[AccountManager] Migrating resources for user:', user.username);
                const newResources = { game_tokens: user.resources.game_tokens || 0 };
                oldFormat.forEach(res => {
                    if (user.resources[res]) {
                        // Distribute to tiers: 70% T1, 20% T2, 8% T3, 2% T4
                        const total = user.resources[res];
                        newResources[`${res}_t1`] = Math.floor(total * 0.7);
                        newResources[`${res}_t2`] = Math.floor(total * 0.2);
                        newResources[`${res}_t3`] = Math.floor(total * 0.08);
                        newResources[`${res}_t4`] = Math.floor(total * 0.02);
                    }
                });
                user.resources = newResources;
            }
        });
        this.saveUsers();
    }
}

// Initialize account manager
var accountManager = new AccountManager();
// Migrate resources on load
accountManager.migrateResourcesToTiers();