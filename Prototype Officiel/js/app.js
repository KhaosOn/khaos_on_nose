/**
 * MAIN APPLICATION - LandSea NFT Marketplace
 * Core application logic, event handlers, and marketplace functionality
 */


// --- Move LandSeaApp class definition to the top so it is available before any code references it ---
class LandSeaApp {
    constructor() {
        this.currentFilters = {};
        this.currentSort = 'recently-listed';
        this.currentView = 'grid';
        this.displayedLands = [];
        // Always reference window.LAND_DATABASE to stay in sync
        this.allLands = window.LAND_DATABASE || LAND_DATABASE;
        this.isLoading = false;
    // Show 50 NFTs per page
    this.itemsPerPage = 50;
        this.currentPage = 1;

        // Initialize Bank menu if available
        if (window.bankMenu && typeof window.bankMenu.renderBankLists === 'function') {
            window.addEventListener('accountUpdate', () => {
                window.bankMenu.renderBankLists();
            });
        }

        // Restore logged-in user from localStorage before initializing app
        if (typeof accountManager !== 'undefined' && typeof accountManager.checkAutoLogin === 'function') {
            accountManager.checkAutoLogin();
        }
        // Initialize app
        this.init();

        // Setup real-time updates
        this.setupRealtimeUpdates();

        // Robustly ensure user dropdown is initialized after DOM is ready
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(() => this.robustUserDropdownInit(), 0);
        } else {
            document.addEventListener('DOMContentLoaded', () => this.robustUserDropdownInit());
        }
    }

    robustUserDropdownInit() {
        // Try to set up the dropdown, and retry if elements are missing
        this.setupUserDropdown();
        const userAccountBtn = document.getElementById('userAccountBtn');
        const userDropdownMenu = document.getElementById('userDropdownMenu');
        if (!userAccountBtn || !userDropdownMenu) {
            console.warn('User dropdown elements not found, retrying...');
            setTimeout(() => this.setupUserDropdown(), 500);
        }
    }
    
    /**
     * Initialize the application
     */
    init() {
        console.log('Initializing LandSea Marketplace...');
        
        // Load initial state
        this.loadInitialState();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Apply initial filters and render
        this.applyFiltersAndRender();
        
        // Setup performance optimizations
        this.setupPerformanceOptimizations();
        
        console.log('LandSea Marketplace initialized successfully!');
    }
    
    /**
     * Load initial state from URL and localStorage
     */
    loadInitialState() {
        // Load filters from URL
        this.currentFilters = MarketplaceHelpers.loadFiltersFromURL();
        
        // Apply URL filters to form elements
        this.applyFiltersToForm();
        
        // Load user preferences
        this.loadUserPreferences();
    }
    
    /**
     * Apply filters to form elements
     */
    applyFiltersToForm() {
        Object.entries(this.currentFilters).forEach(([key, value]) => {
            const element = document.getElementById(key + 'Filter') || 
                           document.querySelector(`[name="${key}"]`) ||
                           document.querySelector('.search-input');
            
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = value === 'true';
                } else {
                    element.value = value;
                }
            }
        });
        
        // Update search input
        if (this.currentFilters.search) {
            const searchInput = document.querySelector('.search-input');
            if (searchInput) {
                searchInput.value = this.currentFilters.search;
            }
        }
    }
    
    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Search input
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            const debouncedSearch = MarketplaceHelpers.debounce((e) => {
                this.currentFilters.search = e.target.value;
                this.applyFiltersAndRender();
            }, 300);
            
            searchInput.addEventListener('input', debouncedSearch);
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.applyFiltersAndRender();
                }
            });
        }
        
        // Filter dropdowns
        this.setupFilterListeners();
        
        // View toggle buttons
        this.setupViewToggle();
        
        // Load more button
        this.setupLoadMore();
        
        // Modal handlers
        this.setupModalHandlers();
        
        // Wallet connection
        this.setupWalletHandlers();
        
        // Navigation handlers
        this.setupNavigationHandlers();
        
        // Keyboard shortcuts
        this.setupKeyboardShortcuts();

        // Skills modal and tabs
        this.setupSkillsModal();
        
        // Window events
        this.setupWindowEvents();
        
        // Location Only Toggle
        const locationOnlyToggle = document.getElementById('locationOnlyToggle');
        if (locationOnlyToggle) {
            locationOnlyToggle.addEventListener('change', (e) => {
                this.currentFilters.locationOnly = e.target.checked ? 'true' : '';
                this.applyFiltersAndRender();
            });
        }

        // Listen for location changes from map travel
        window.addEventListener('locationChanged', () => {
            console.log('Location changed, refreshing NFT grid...');
            // If locationOnly filter is enabled, refresh will show new location's NFTs
            if (this.currentFilters.locationOnly) {
                this.applyFiltersAndRender();
            }
        });
    }
    
    /**
     * Setup filter dropdown listeners
     */
    setupFilterListeners() {
    const filterIds = ['location', 'type', 'price', 'status', 'sort'];
        
        filterIds.forEach(filterId => {
            const element = document.getElementById(filterId + 'Filter');
            if (element) {
                element.addEventListener('change', (e) => {
                    if (filterId === 'sort') {
                        this.currentSort = e.target.value;
                    } else if (filterId === 'location') {
                        // Always set currentFilters.location to the dropdown value
                        this.currentFilters.location = e.target.value;
                        // Optionally clear other hierarchical filters if needed
                        this.currentFilters.country = '';
                        this.currentFilters.province = '';
                        this.currentFilters.town = '';
                        this.currentFilters.land = '';
                    } else {
                        this.currentFilters[filterId] = e.target.value;
                    }
                    this.currentPage = 1; // Reset to first page
                    this.applyFiltersAndRender();
                });
            }
        });
        
        // Clear filters button
        const clearBtn = document.querySelector('.filter-reset-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearAllFilters();
            });
        }
    }
    
    /**
     * Setup view toggle (grid/list)
     */
    setupViewToggle() {
        const viewBtns = document.querySelectorAll('.view-btn');
        viewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = btn.dataset.view;
                this.currentView = view;
                
                // Update active state
                viewBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update grid class
                const grid = document.getElementById('nftGrid');
                if (grid) {
                    grid.className = `nft-grid view-${view}`;
                }
                
                // Re-render with new view
                this.renderLands(this.displayedLands);
            });
        });
    }
    
    /**
     * Setup load more functionality
     */
    setupLoadMore() {
        const loadMoreBtn = document.querySelector('.load-more-btn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.loadMoreLands();
            });
        }
        
    }

    /**
     * Setup event listeners for Skills modal and tabs
     */
    setupSkillsModal() {
        const skillsMenuBtn = document.getElementById('skillsMenuBtn');
        const skillsModal = document.getElementById('skillsModal');
        const closeSkillsModal = document.getElementById('closeSkillsModal');
        const tabButtons = document.querySelectorAll('.skills-tab-btn');
        const tabContents = document.querySelectorAll('.skills-tab-content');

        if (skillsMenuBtn && skillsModal) {
            skillsMenuBtn.addEventListener('click', (e) => {
                e.preventDefault();
                skillsModal.classList.remove('hidden');
            });
        }
        if (closeSkillsModal && skillsModal) {
            closeSkillsModal.addEventListener('click', () => {
                skillsModal.classList.add('hidden');
            });
        }
        if (tabButtons.length && tabContents.length) {
            tabButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    tabButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const tabId = btn.getAttribute('data-tab');
                    tabContents.forEach(content => {
                        if (content.id === tabId) {
                            content.classList.remove('hidden');
                        } else {
                            content.classList.add('hidden');
                        }
                    });
                });
            });
        }
        
        // Infinite scroll option
        this.setupInfiniteScroll();
    }
    
    /**
     * Setup infinite scroll
     */
    setupInfiniteScroll() {
        let isNearBottom = false;
        
        window.addEventListener('scroll', MarketplaceHelpers.debounce(() => {
            const scrollPosition = window.innerHeight + window.scrollY;
            const documentHeight = document.documentElement.offsetHeight;
            
            isNearBottom = scrollPosition >= documentHeight - 1000;
            
            if (isNearBottom && !this.isLoading && this.hasMoreLands()) {
                this.loadMoreLands();
            }
        }, 100));
    }
    
    /**
     * Setup modal event handlers
     */
    setupModalHandlers() {
        const modalOverlay = document.getElementById('modalOverlay');
        const modalClose = document.getElementById('modalClose');
        
        // Close modal handlers
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                this.closeModal();
            });
        }
        
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.closeModal();
                }
            });
        }
        
        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay?.classList.contains('active')) {
                this.closeModal();
            }
        });
    }
    
    /**
     * Setup wallet connection handlers
     */
    setupWalletHandlers() {
        const walletBtn = document.querySelector('.wallet-btn');
        if (walletBtn) {
            walletBtn.addEventListener('click', () => {
                this.connectWallet();
            });
        }
    }
    
    /**
     * Setup navigation handlers
     */
    setupNavigationHandlers() {
        // Handle browser back/forward
        window.addEventListener('popstate', () => {
            this.currentFilters = MarketplaceHelpers.loadFiltersFromURL();
            this.applyFiltersToForm();
            this.applyFiltersAndRender();
        });
        
        // Handle navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remove active from all nav links
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                
                // Add active to clicked link
                link.classList.add('active');
                
                // Handle different navigation actions
                const linkText = link.textContent.trim();
                const href = link.getAttribute('href');
                
                if (linkText === 'Map') {
                    // Open map modal
                    if (typeof mapModal !== 'undefined') {
                        mapModal.show();
                    } else {
                        console.error('Map modal not loaded');
                    }
                }
                
                console.log('Navigation clicked:', href, linkText);
            });
        });
        
        // Investment Dashboard Button
        const dashboardBtn = document.getElementById('dashboardBtn');
        if (dashboardBtn) {
            dashboardBtn.addEventListener('click', () => {
                if (typeof investmentDashboard !== 'undefined') {
                    investmentDashboard.show();
                } else {
                    console.error('Investment Dashboard not loaded');
                }
            });
        }
        
        // User Account Dropdown
        this.setupUserDropdown();
        
        // Ensure create account button listener is attached after dropdown setup
        setTimeout(() => {
            this.ensureCreateAccountButtonListener();
        }, 100);
    }
    
    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('.search-input');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
            
            // Ctrl/Cmd + Enter to clear filters
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.clearAllFilters();
            }
        });
    }
    
    /**
     * Setup window event handlers
     */
    setupWindowEvents() {
        // Handle window resize
        window.addEventListener('resize', MarketplaceHelpers.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Handle visibility change
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                // Refresh data when tab becomes visible
                this.refreshData();
            }
        });
    }
    
    /**
     * Apply filters and render results
     */
    applyFiltersAndRender() {
        this.showLoading();
        
        // Filter lands
        let filteredLands = MarketplaceHelpers.filterLands(this.allLands, this.currentFilters);

        // If locationOnly filter is set, restrict to NFTs at current location
        if (this.currentFilters.locationOnly && typeof locationManager !== 'undefined') {
            const locId = locationManager.currentLocation;
            const location = MAP_LOCATIONS[locId];
            
            // T1 NFTs (country, province, town, land) are always available everywhere
            const t1Types = ['country', 'province', 'town', 'land'];
            
            filteredLands = filteredLands.filter(land => {
                // Allow T1 NFTs everywhere
                if (t1Types.includes(land.type)) {
                    return true;
                }
                
                // For T2+ NFTs, check if they're available at current location
                if (location && Array.isArray(location.nftTypes)) {
                    return land.location === locId && location.nftTypes.includes(land.type);
                }
                
                // If no location data, only show T1 NFTs
                return false;
            });
        }

        // Sort lands
        const sortedLands = MarketplaceHelpers.sortLands(filteredLands, this.currentSort);

        // Update displayed lands
    this.displayedLands = sortedLands;
    // Only reset currentPage when filters change, not here

        // Update results count
        this.updateResultsCount(sortedLands.length);

        // Render lands
        this.renderLands(this.getPaginatedLands());

        // Update URL
        MarketplaceHelpers.updateURL(this.currentFilters);

        // Update statistics
        this.updateStatistics(sortedLands);

        this.hideLoading();
    }
    
    /**
     * Render lands to the grid
     */
    renderLands(lands) {
        const grid = document.getElementById('nftGrid');
        if (!grid) return;
        // Clear existing content and always hide spinner
        grid.innerHTML = '';
        grid.classList.remove('loading');
        // Defensive: only render valid NFTs and not owned lands
        const isNFT = MarketplaceHelpers.isValidNFT;
        const validLands = Array.isArray(lands) ? lands.filter(land => isNFT(land) && (!land.owner || land.forSale)) : [];
        if (validLands.length === 0) {
            this.renderEmptyState(grid);
            return;
        }
        const fragment = document.createDocumentFragment();
        validLands.forEach((land, index) => {
            const landCard = new LandCard(land);
            const cardElement = landCard.render();
            if (MarketplaceHelpers.isFavorited(land.id)) {
                const favoriteBtn = cardElement.querySelector('.land-favorite-btn');
                if (favoriteBtn) {
                    favoriteBtn.classList.add('favorited');
                }
            }
            fragment.appendChild(cardElement);
        });
        grid.appendChild(fragment);
        // Animate cards in
        const cards = grid.querySelectorAll('.land-card');
        AnimationHelpers.staggerAnimation(cards, AnimationHelpers.slideInUp, 50);
        // Update load more button
        this.updateLoadMoreButton();
        // Always re-attach load more button event listener after render
        const loadMoreBtn = document.querySelector('.load-more-btn');
        if (loadMoreBtn) {
            loadMoreBtn.onclick = () => this.loadMoreLands();
        }
    }
    
    /**
     * Render empty state
     */
    renderEmptyState(container) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>No lands found</h3>
                <p>Try adjusting your filters or search terms to find more results.</p>
                <button class="clear-filters-btn" onclick="landSeaApp.clearAllFilters()">
                    <i class="fas fa-filter"></i>
                    Clear All Filters
                </button>
            </div>
        `;
    }
    
    /**
     * Get paginated lands for current page
     */
    getPaginatedLands() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.displayedLands.slice(startIndex, endIndex);
    }
    
    /**
     * Load more lands (pagination)
     */
    loadMoreLands() {
        if (this.isLoading || !this.hasMoreLands()) return;
        
        this.isLoading = true;
        this.currentPage++;
        
        // Simulate loading delay
        setTimeout(() => {
            const currentLands = document.getElementById('nftGrid').children;
            const newLands = this.getPaginatedLands().slice(currentLands.length);
            
            // Append new lands
            const fragment = document.createDocumentFragment();
            newLands.forEach(land => {
                const landCard = new LandCard(land);
                const cardElement = landCard.render();
                
                if (MarketplaceHelpers.isFavorited(land.id)) {
                    const favoriteBtn = cardElement.querySelector('.land-favorite-btn');
                    if (favoriteBtn) {
                        favoriteBtn.classList.add('favorited');
                    }
                }
                
                fragment.appendChild(cardElement);
            });
            
            document.getElementById('nftGrid').appendChild(fragment);
            
            // Animate new cards
            const newCards = Array.from(document.getElementById('nftGrid').children)
                .slice(currentLands.length);
            AnimationHelpers.staggerAnimation(newCards, AnimationHelpers.slideInUp, 50);
            
            this.updateLoadMoreButton();
            this.isLoading = false;
        }, 500);
    }
    
    /**
     * Check if there are more lands to load
     */
    hasMoreLands() {
        const currentlyShown = this.currentPage * this.itemsPerPage;
        return currentlyShown < this.displayedLands.length;
    }
    
    /**
     * Update load more button state
     */
    updateLoadMoreButton() {
        console.log('[DEBUG] updateLoadMoreButton:', {
            currentPage: this.currentPage,
            itemsPerPage: this.itemsPerPage,
            displayedLands: this.displayedLands.length,
            landsLeft: this.displayedLands.length - (this.currentPage * this.itemsPerPage)
        });
        const loadMoreBtn = document.querySelector('.load-more-btn');
        if (!loadMoreBtn) return;

        // Defensive: Only show if there are more lands to load
        const currentlyShown = Math.min(this.currentPage * this.itemsPerPage, this.displayedLands.length);
        const landsLeft = this.displayedLands.length - currentlyShown;
        if (landsLeft > 0) {
            loadMoreBtn.style.display = 'inline-flex';
            loadMoreBtn.disabled = false;
            loadMoreBtn.innerHTML = `
                <i class="fas fa-plus"></i>
                Load More Lands (${landsLeft} remaining)
            `;
        } else {
            loadMoreBtn.style.display = 'none';
        }
    }
    
    /**
     * Update results count display
     */
    updateResultsCount(count) {
        const resultsCount = document.querySelector('.results-count');
        if (resultsCount) {
            resultsCount.innerHTML = `Showing <strong>${MarketplaceHelpers.formatNumber(count)}</strong> results`;
        }
    }
    
    /**
     * Update statistics display
     */
    updateStatistics(lands) {
        const stats = MarketplaceHelpers.getResultStats(lands);

        // Calculate correct values for hero stats
        // Lands Traded: total number of lands that have ever been owned (not just for sale)
        const landsTraded = Math.abs(lands.length);
        // Active Towns: number of unique, non-empty towns with at least one land
        const validTownNames = Object.keys(stats.townBreakdown).filter(name => {
            if (!name || typeof name !== 'string') return false;
            const trimmed = name.trim();
            if (!trimmed || trimmed === 'undefined' || trimmed === 'null') return false;
            // Exclude numeric or negative values
            if (!isNaN(Number(trimmed)) && Number(trimmed) <= 0) return false;
            return true;
        });
        const activeTowns = Math.abs(validTownNames.length);
        // Landowners: number of unique owners (including accounts that exist)
        const uniqueOwners = new Set(lands.map(l => l.owner).filter(Boolean));
        // If no lands are owned yet, show the number of accounts that exist
        let landowners = uniqueOwners.size;
        if (landowners === 0 && typeof accountManager !== 'undefined') {
            landowners = accountManager.accounts.size;
        }
        landowners = Math.abs(landowners);

        // Update hero stats if visible
        const heroStats = document.querySelectorAll('.hero-stats .stat-number');
        if (heroStats.length >= 3) {
            // Don't animate, just keep the static display values from HTML
            // This prevents the counting animation that goes from the default values down to actual values
            // Comment out the animation calls to keep original display
            // AnimationHelpers.animateNumber(heroStats[0], 0, landsTraded);
            // AnimationHelpers.animateNumber(heroStats[1], 0, activeTowns);
            // AnimationHelpers.animateNumber(heroStats[2], 0, landowners);
        }

        console.log('Statistics updated:', {landsTraded, activeTowns, landowners, ...stats});
    }
    
    /**
     * Clear all active filters
     */
    clearAllFilters() {
        this.currentFilters = {};
        this.currentSort = 'recently-listed';
        
        // Clear form elements
        document.querySelectorAll('select[id$="Filter"]').forEach(select => {
            select.value = '';
        });
        
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.value = '';
        }
        
        // Re-apply filters and render
        this.applyFiltersAndRender();
    }
    
    /**
     * Connect wallet functionality
     */
    async connectWallet() {
        try {
            console.log('Connecting wallet...');
            
            // Simulate wallet connection
            const walletBtn = document.querySelector('.wallet-btn');
            if (walletBtn) {
                walletBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connecting...';
                
                // Simulate connection delay
                await new Promise(resolve => setTimeout(resolve, 2000));
                
                walletBtn.innerHTML = '<i class="fas fa-wallet"></i> 0x742d...8dF2';
                walletBtn.classList.add('connected');
            }
            
            console.log('Wallet connected successfully!');
        } catch (error) {
            console.error('Wallet connection failed:', error);
            
            const walletBtn = document.querySelector('.wallet-btn');
            if (walletBtn) {
                walletBtn.innerHTML = '<i class="fas fa-wallet"></i> Connect Wallet';
            }
        }
    }
    
    /**
     * Close modal
     */
    closeModal() {
        const modal = document.getElementById('modalOverlay');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }
    
    /**
     * Show loading state
     */
    showLoading() {
        this.isLoading = true;
        const grid = document.getElementById('nftGrid');
        if (grid) {
            grid.classList.add('loading');
        }
    }
    
    /**
     * Hide loading state
     */
    hideLoading() {
        this.isLoading = false;
        const grid = document.getElementById('nftGrid');
        if (grid) {
            grid.classList.remove('loading');
        }
    }
    
    /**
     * Handle window resize
     */
    handleResize() {
        // Recalculate grid layout if needed
        console.log('Window resized');
    }
    
    /**
     * Refresh data (simulate API call)
     */
    async refreshData() {
        console.log('Refreshing marketplace data...');
        
        // Simulate data refresh
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Re-render with updated data
        this.applyFiltersAndRender();
    }
    
    /**
     * Load user preferences
     */
    loadUserPreferences() {
        // Load saved view preference
        const savedView = localStorage.getItem('landSeaView');
        if (savedView) {
            this.currentView = savedView;
            const viewBtn = document.querySelector(`[data-view="${savedView}"]`);
            if (viewBtn) {
                document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                viewBtn.classList.add('active');
            }
        }
    }
    
    /**
     * Setup user account dropdown functionality (remade from scratch)
     */
    setupUserDropdown() {
        // Add working reset all data button listeners
        const resetGameBtn = document.getElementById('resetGameBtn');
        const resetGameGuestBtn = document.getElementById('resetGameGuestBtn');
        const handleReset = () => {
            if (confirm('Are you sure you want to reset all game data? This action cannot be undone.')) {
                if (window.accountManager && typeof window.accountManager.resetGame === 'function') {
                    window.accountManager.resetGame();
                } else if (typeof accountManager !== 'undefined' && typeof accountManager.resetGame === 'function') {
                    accountManager.resetGame();
                }
                // The resetGame method already reloads the page, so we don't need to do it here
            }
        };
        if (resetGameBtn) {
            resetGameBtn.onclick = handleReset;
        }
        if (resetGameGuestBtn) {
            resetGameGuestBtn.onclick = handleReset;
        }
        const userAccountBtn = document.getElementById('userAccountBtn');
        const userDropdownMenu = document.getElementById('userDropdownMenu');
        const quickLoginForm = document.getElementById('quickLoginForm');
        const quickRegisterForm = document.getElementById('quickRegisterForm');
        if (!userAccountBtn || !userDropdownMenu) return;

        // Remove previous listeners
        userAccountBtn.replaceWith(userAccountBtn.cloneNode(true));
        const btn = document.getElementById('userAccountBtn');
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            userDropdownMenu.classList.toggle('active');
            if (userDropdownMenu.classList.contains('active')) {
                setTimeout(() => this.ensureCreateAccountButtonListener(), 50);
            }
        });

        document.addEventListener('mousedown', (e) => {
            if (
                userDropdownMenu &&
                !userDropdownMenu.contains(e.target) &&
                (!btn || !btn.contains(e.target))
            ) {
                userDropdownMenu.classList.remove('active');
            }
        });

        this.updateUserDisplay();

        if (quickLoginForm) {
            quickLoginForm.onsubmit = (e) => {
                e.preventDefault();
                const username = quickLoginForm.querySelector('#quickUsername').value.trim();
                if (!username) return alert('Please enter a username');
                if (accountManager.accounts.has(username)) {
                    accountManager.switchPlayer(username);
                    this.updateUserDisplay();
                    userDropdownMenu.classList.remove('active');
                    quickLoginForm.reset();
                } else {
                    alert('Account not found. Please register first.');
                }
            };
        }

        if (quickRegisterForm) {
            quickRegisterForm.onsubmit = (e) => {
                e.preventDefault();
                const username = quickRegisterForm.querySelector('#quickNewUsername').value.trim();
                if (!username) return alert('Please enter a username');
                if (accountManager.accounts.has(username)) {
                    alert('Username already exists. Please choose a different name.');
                    return;
                }
                accountManager.createAccount(username);
                accountManager.saveUsers();
                accountManager.syncAccountsMap();
                accountManager.switchPlayer(username);
                this.updateUserDisplay();
                setTimeout(() => {
                    this.populateAccountList();
                    this.updateUserDisplay();
                }, 100);
                userDropdownMenu.classList.remove('active');
                quickRegisterForm.reset();
                alert(`Account '${username}' created and switched.`);
            };
        }
    }

    /**
     * Update user display in dropdown
     */
    updateUserDisplay() {
        const userInfo = document.getElementById('userInfo');
        const guestSection = document.getElementById('guestSection');
        const currentPlayer = accountManager.currentPlayer;

        if (currentPlayer && userInfo && guestSection) {
            const account = accountManager.accounts.get(currentPlayer);
            if (account) {
                userInfo.classList.remove('hidden');
                guestSection.classList.add('hidden');
                const usernameElement = document.getElementById('currentUsername');
                const townsElement = document.getElementById('userTowns');
                const spentElement = document.getElementById('userSpent');
                if (usernameElement) usernameElement.textContent = currentPlayer;
                if (townsElement) townsElement.textContent = account.purchasedTowns ? account.purchasedTowns.length : 0;
                if (spentElement) spentElement.textContent = `$${(account.totalSpent || 0).toLocaleString()}`;
                this.populateAccountList();
                
                // IMPORTANT: Attach the button listener AFTER the section becomes visible
                setTimeout(() => {
                    this.ensureCreateAccountButtonListener();
                }, 50);
            } else {
                userInfo.classList.add('hidden');
                guestSection.classList.remove('hidden');
            }
        } else {
            if (userInfo) userInfo.classList.add('hidden');
            if (guestSection) guestSection.classList.remove('hidden');
        }
    }
    
    /**
     * Ensure the Create Account button has its listener attached
     */
    ensureCreateAccountButtonListener() {
        const createNewAccountBtn = document.getElementById('createNewAccountBtn');
        
        if (!createNewAccountBtn) {
            console.log('[DEBUG] createNewAccountBtn not found in DOM (may be hidden)');
            return;
        }
        
        if (createNewAccountBtn.dataset.listenerAttached === 'true') {
            console.log('[DEBUG] Listener already attached to createNewAccountBtn');
            return;
        }
        
        console.log('[DEBUG] Attaching event listener to createNewAccountBtn');
        const self = this;
        createNewAccountBtn.addEventListener('click', function(e) {
            console.log('[DEBUG] Add Another Account clicked!');
            e.preventDefault();
            e.stopPropagation();
            self.showCreateAccountModal();
        });
        
        // Mark as attached
        createNewAccountBtn.dataset.listenerAttached = 'true';
        console.log('[DEBUG] Event handler attached successfully to createNewAccountBtn');
         }
         /**
          * Populate the account list in the dropdown
          */
         populateAccountList() {
        const accountList = document.getElementById('accountList');
        if (!accountList) return;
        accountList.innerHTML = '';
        // CRITICAL: Don't reload from localStorage here - data is already in memory
        // If we loadUsers() right after a purchase, we reload OLD data before save completes
        // Just sync the Map from the already-updated this.users object
        accountManager.syncAccountsMap();
        const accounts = Array.from(accountManager.accounts.entries());
        accounts.forEach(([username, account]) => {
            const accountItem = document.createElement('div');
            accountItem.className = `account-item ${username === accountManager.currentPlayer ? 'current' : ''}`;
            accountItem.innerHTML = `
                <div class="account-item-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div class="account-item-info">
                    <div class="account-item-name">${username}</div>
                    <div class="account-item-stats">
                        ${account.purchasedTowns ? account.purchasedTowns.length : 0} towns • $${(account.totalSpent || 0).toLocaleString()} spent
                    </div>
                </div>
            `;
            accountItem.onclick = null;
            accountItem.addEventListener('click', () => {
                if (username !== accountManager.currentPlayer) {
                    accountManager.switchPlayer(username);
                    accountManager.saveUsers();
                    this.updateUserDisplay();
                    // Close dropdown after switch
                    const userDropdownMenu = document.getElementById('userDropdownMenu');
                    if (userDropdownMenu) {
                        userDropdownMenu.classList.remove('active');
                    }
                }
                // Always reattach listeners after switch
                setTimeout(() => {
                    this.populateAccountList();
                    this.ensureCreateAccountButtonListener();
                }, 100);
            });
            accountList.appendChild(accountItem);
        });
        // Always reattach create account button listener after repopulating
        setTimeout(() => {
            this.ensureCreateAccountButtonListener();
        }, 50);
    }

    /**
     * Show create account modal
     */
    showCreateAccountModal() {
        // Remove any leftover modal overlays before showing prompt
        document.querySelectorAll('div[id$="Modal"], div[id*="modal"]').forEach(modal => {
            if (modal && modal.style && modal.style.position === 'fixed') {
                modal.remove();
            }
        });
        // Create custom modal for new account
        const modal = document.createElement('div');
        modal.id = 'createAccountModal';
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
                <h3>Create New Account</h3>
                <label for="newAccountUsername" style="display:block;margin-bottom:6px;font-weight:600;">Username:</label>
                <input id="newAccountUsername" type="text" style="width:100%;padding:8px;margin-bottom:16px;" />
                <div style="display:flex;gap:12px;justify-content:flex-end;">
                    <button id="createAccountCancelBtn" style="padding:8px 16px;">Cancel</button>
                    <button id="createAccountConfirmBtn" style="padding:8px 16px;background:#2d8f2d;color:#fff;border:none;border-radius:4px;">Create</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        // Close modal on background click
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        document.getElementById('createAccountCancelBtn').onclick = () => modal.remove();
        document.getElementById('createAccountConfirmBtn').onclick = () => {
            const username = document.getElementById('newAccountUsername').value.trim();
            if (!username) {
                alert('Please enter a username.');
                return;
            }
            if (accountManager.accounts.has(username)) {
                alert('Username already exists. Please choose a different name.');
                return;
            }
            // Create new account
            accountManager.createAccount(username);
            accountManager.saveUsers();
            accountManager.syncAccountsMap();
            accountManager.switchPlayer(username);
            this.updateUserDisplay();
            if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                investmentDashboard.updateDashboard({ user: accountManager.currentUser });
            }
            // Force UI and dropdown refresh
            setTimeout(() => {
                this.populateAccountList();
                this.updateUserDisplay();
            }, 100);
            modal.remove();
            alert(`Account '${username}' created and switched.`);
        };
    }

    /**
     * Show player switch modal
     */
    showPlayerSwitchModal() {
        const accounts = Array.from(accountManager.accounts.entries());
        if (accounts.length === 0) {
            alert('No accounts available. Please create an account first.');
            return;
        }

        if (accounts.length === 1) {
            alert('Only one account exists. Create more accounts to switch between them.');
            return;
        }

        let options = accounts.map(([username, account], index) => 
            `${index + 1}. ${username} (Towns: ${account.purchasedTowns.length}, Spent: $${account.totalSpent.toLocaleString()})`
        ).join('\n');

        const selection = prompt(`Select an account to switch to:\n\n${options}\n\nEnter the username:`);
        
        if (selection && accountManager.accounts.has(selection.trim())) {
            accountManager.switchPlayer(selection.trim());
            this.updateUserDisplay();
            alert(`Switched to ${selection.trim()}`);
        } else if (selection) {
            alert('Invalid username. Please try again.');
        }
    }

    /**
     * --- Real-time updates via polling (no WebSocket required) ---
     */
    setupRealtimeUpdates() {
        // Poll for LAND_DATABASE changes every 2 seconds
        this._lastLandDbSnapshot = JSON.stringify(window.LAND_DATABASE);
        setInterval(() => {
            const currentSnapshot = JSON.stringify(window.LAND_DATABASE);
            if (currentSnapshot !== this._lastLandDbSnapshot) {
                this._lastLandDbSnapshot = currentSnapshot;
                // Re-render UI if LAND_DATABASE changed
                if (typeof this.applyFiltersAndRender === 'function') {
                    this.applyFiltersAndRender();
                }
            }
        }, 2000);
    }

    /**
     * Setup performance optimizations
     */
    setupPerformanceOptimizations() {
        // Setup lazy loading for images
        PerformanceHelpers.setupLazyLoading();
        
        // Add intersection observer for animations
        this.setupScrollAnimations();
    }
    
    /**
     * Setup scroll-based animations
     */
    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, {
            threshold: 0.1
        });
        
        // Observe elements that should animate on scroll
        document.querySelectorAll('.land-card, .hero-stats, .filters-container').forEach(el => {
            observer.observe(el);
        });
    }
}


// Ensure accountManager is available globally before app init
if (typeof window.accountManager === 'undefined' && typeof accountManager !== 'undefined') {
    window.accountManager = accountManager;
}

// Robust DOMContentLoaded and data check
function robustAppInit() {
    if (!window.LAND_DATABASE || Object.keys(window.LAND_DATABASE).length === 0) {
        console.error('LAND_DATABASE is missing or empty!');
        alert('Critical error: NFT data not loaded. Please refresh or contact support.');
        return;
    }
    // Ensure accountManager is available globally
    if (typeof window.accountManager === 'undefined' && typeof accountManager !== 'undefined') {
        window.accountManager = accountManager;
    }
    // Initialize locationManager globally

    // Add Account Fix Button logic
    const addAccountFixBtn = document.getElementById('addAccountFixBtn');
    if (addAccountFixBtn) {
        addAccountFixBtn.onclick = function() {
            // Remove any existing modal
            document.querySelectorAll('.add-account-fix-modal').forEach(m => m.remove());
            // Create modal
            const modal = document.createElement('div');
            modal.className = 'add-account-fix-modal';
            modal.innerHTML = `
                <div class="add-account-fix-modal-content">
                    <h3>Create New Account</h3>
                    <label for="addAccountFixUsername">Username:</label>
                    <input id="addAccountFixUsername" type="text" />
                    <div class="modal-actions">
                        <button class="cancel-btn" id="addAccountFixCancelBtn">Cancel</button>
                        <button class="create-btn" id="addAccountFixCreateBtn">Create</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            // Cancel
            modal.querySelector('#addAccountFixCancelBtn').onclick = () => modal.remove();
            // Background click closes
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
            // Create
            modal.querySelector('#addAccountFixCreateBtn').onclick = () => {
                const username = modal.querySelector('#addAccountFixUsername').value.trim();
                if (!username) {
                    alert('Please enter a username.');
                    return;
                }
                if (accountManager.accounts.has(username)) {
                    alert('Username already exists. Please choose a different name.');
                    return;
                }
                accountManager.createAccount(username);
                accountManager.saveUsers();
                accountManager.syncAccountsMap();
                accountManager.switchPlayer(username);
                if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                    investmentDashboard.updateDashboard({ user: accountManager.currentUser });
                }
                setTimeout(() => {
                    if (window.landSeaApp && typeof window.landSeaApp.populateAccountList === 'function') {
                        window.landSeaApp.populateAccountList();
                        window.landSeaApp.updateUserDisplay();
                    }
                }, 100);
                modal.remove();
                alert(`Account '${username}' created and switched.`);
            };
        };
    }

    // Switch Account Fix Button logic
    const switchAccountFixBtn = document.getElementById('switchAccountFixBtn');
    if (switchAccountFixBtn) {
        switchAccountFixBtn.onclick = function() {
            // Remove any existing modal
            document.querySelectorAll('.switch-account-fix-modal').forEach(m => m.remove());
            
            // Get all accounts
            const accounts = Array.from(accountManager.accounts.keys());
            
            if (accounts.length === 0) {
                alert('No accounts available. Please create an account first.');
                return;
            }
            
            // Create modal
            const modal = document.createElement('div');
            modal.className = 'switch-account-fix-modal';
            
            // Get player colors from mapModal
            const playerColors = mapModal.getPlayerColors();
            
            let accountListHTML = '';
            accounts.forEach(username => {
                const account = accountManager.accounts.get(username);
                const isCurrent = accountManager.currentPlayer === username;
                const nftCount = (account.portfolio?.individualLands?.length || 0) + 
                                (account.portfolio?.townNFTs?.length || 0) + 
                                (account.portfolio?.provinceNFTs?.length || 0);
                const ethBalance = account.balance?.eth || 0;
                const playerColor = playerColors[username] || 'rgba(128, 128, 128, 0.8)';
                
                accountListHTML += `
                    <div class="switch-account-item ${isCurrent ? 'current' : ''}" data-username="${username}">
                        <div class="player-color-indicator" style="background: ${playerColor};"></div>
                        <div class="switch-account-item-info">
                            <div class="switch-account-item-name">${username}</div>
                            <div class="switch-account-item-details">NFTs: ${nftCount} | ETH: ${ethBalance.toFixed(2)}</div>
                        </div>
                        ${isCurrent ? '<span class="switch-account-item-badge current-badge">Current</span>' : ''}
                    </div>
                `;
            });
            
            modal.innerHTML = `
                <div class="switch-account-fix-modal-content">
                    <h3><i class="fas fa-repeat"></i> Switch Account</h3>
                    <div class="switch-account-list">
                        ${accountListHTML}
                    </div>
                    <div class="modal-actions">
                        <button class="close-btn" id="switchAccountCloseBtn">Close</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Close button
            modal.querySelector('#switchAccountCloseBtn').onclick = () => modal.remove();
            
            // Background click closes
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
            
            // Account item click handlers
            modal.querySelectorAll('.switch-account-item').forEach(item => {
                item.onclick = function() {
                    const username = this.getAttribute('data-username');
                    
                    if (accountManager.currentPlayer === username) {
                        alert('Already on this account.');
                        return;
                    }
                    
                    // Switch to the selected account
                    accountManager.switchPlayer(username);
                    
                    // Update dashboard
                    if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                        investmentDashboard.updateDashboard({ user: accountManager.currentUser });
                    }
                    
                    // Update account list in dropdown
                    setTimeout(() => {
                        if (window.landSeaApp && typeof window.landSeaApp.populateAccountList === 'function') {
                            window.landSeaApp.populateAccountList();
                            window.landSeaApp.updateUserDisplay();
                        }
                    }, 100);
                    
                    modal.remove();
                    alert(`Switched to account '${username}'`);
                };
            });
        };
    }
    
    if (typeof LocationManager !== 'undefined' && typeof window.locationManager === 'undefined') {
        window.locationManager = new LocationManager();
    }
    window.landSeaApp = new LandSeaApp();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', robustAppInit);
} else {
    robustAppInit();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LandSeaApp;
}