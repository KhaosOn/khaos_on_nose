/**
 * LAND CARD COMPONENT
 * Generates NFT land cards for the marketplace grid
 */

class LandCard {
    constructor(landData) {
        this.land = landData;
        this.element = null;
    }

    /**
     * Generate the complete HTML for a land card
     */
    render() {
        const isAuction = this.land.auction;
        const isOwned = this.land.owner && !this.land.forSale;
        
        // Determine badge text and color based on NFT type
        let badgeText = 'NFT';
        let badgeColor = '#2563EB'; // Default blue color
        
        // Customize badge based on type
        if (this.land.type === 'country') {
            badgeText = 'COUNTRY';
            badgeColor = '#DC2626'; // Red
        } else if (this.land.type === 'province' || this.land.type === 'provinces') {
            badgeText = 'PROVINCE';
            badgeColor = '#7C3AED'; // Purple
        } else if (this.land.type === 'town' || this.land.type === 'towns') {
            badgeText = 'TOWN';
            badgeColor = '#2563EB'; // Blue
        } else if (this.land.type === 'land' || this.land.type === 'lands') {
            badgeText = 'LAND';
            badgeColor = '#10b981'; // Green
        } else if (this.land.type === 'speed') {
            badgeText = 'SPEED';
            badgeColor = '#F59E0B'; // Orange
        } else if (this.land.town === 'staking_nfts' || this.land.type.includes('horse') || this.land.type.includes('sport')) {
            badgeText = 'SPECIAL';
            badgeColor = '#8B5CF6'; // Purple
        }
        
        this.element = document.createElement('div');
        this.element.className = 'land-card';
        this.element.dataset.landId = this.land.id;
        this.element.dataset.town = this.land.town;
        this.element.dataset.type = this.land.type;
        this.element.dataset.rarity = this.land.rarity;
        this.element.dataset.price = this.land.price;

        // Check if location is required for this NFT
        let locationBadge = '';
        // Staking NFTs (town = 'staking_nfts') are always accessible from beginners town - no travel badge
        const isStakingNFT = this.land.town === 'staking_nfts';
        
        if (!isStakingNFT && typeof getNFTTier !== 'undefined' && typeof getLocationsForNFT !== 'undefined' && typeof locationManager !== 'undefined') {
            const tier = getNFTTier(this.land.type);
            if (tier > 1) {
                const locations = getLocationsForNFT(this.land.type);
                if (locations.length > 0) {
                    const locationNames = locations.map(loc => loc.name).join(', ');
                    // Only show "Travel Required" if player cannot access this NFT from current location
                    const canAccess = locationManager.canAccessNFT(this.land.type);
                    if (!canAccess) {
                        locationBadge = `
                            <div class="land-location-badge" title="Available at: ${locationNames}">
                                <i class="fas fa-map-marker-alt"></i>
                                Travel Required
                            </div>
                        `;
                    } else {
                        // Show location info but indicate it's available here
                        locationBadge = `
                            <div class="land-location-badge available" title="Available at: ${locationNames}" style="background: #10b981;">
                                <i class="fas fa-map-marker-alt"></i>
                                Available Here
                            </div>
                        `;
                    }
                }
            }
        }

        this.element.innerHTML = `
            <div class="land-card-image">
                <img src="${this.land.image}" alt="${this.land.name}" loading="lazy">
                <!-- Status Badge -->
                <div class="land-status-badge" style="background: ${badgeColor}">
                    ${badgeText}
                </div>
                <!-- Favorite Button -->
                <button class="land-favorite-btn" data-land-id="${this.land.id}">
                    <i class="fas fa-heart"></i>
                </button>
                ${isAuction ? `
                <div class="land-auction-badge">
                    <i class="fas fa-gavel"></i>
                    AUCTION
                </div>
                ` : ''}
                ${locationBadge}
            </div>
            <div class="land-card-content">
                <!-- Header -->
                <div class="land-card-header">
                    <div>
                        <h3 class="land-name">${this.land.name}</h3>
                        <div class="land-yield-type" style="font-size:0.95em;color:#555;margin-top:2px;">
                            ${this.land.yieldType ? `<b>Type:</b> ${this.land.yieldType}` : ''}
                        </div>
                    </div>
                </div>
                <!-- Footer -->
                <div class="land-card-footer">
                    <div class="land-price">
                        <div class="land-price-label">
                            ${isAuction ? 'Current Bid' : 'Price'}
                        </div>
                                <div class="land-price-value">
                                    ${isAuction ? this.land.topBid : this.land.price} ${
                                         isStakingNFT ? 'GT' :
                                         (this.land.type === 'horse_production' || this.land.type === 'horses') ? 'GT' : 'ETH'
                                    }
                                </div>
                    </div>
                    <div class="land-actions">
                        ${this.renderActionButtons()}
                    </div>
                </div>
            </div>
        `;

        this.attachEventListeners();
        return this.element;
    }

    /**
     * Render resource badges
     */
    renderResources() {
        if (!Array.isArray(this.land.resources) || !this.land.resources.length) {
            return '<span class="resource-badge" style="background: #eee; color: #888">None</span>';
        }
        return this.land.resources.map(resourceId => {
            const resource = typeof RESOURCES_DATA !== 'undefined' ? RESOURCES_DATA[resourceId] : null;
            if (!resource) return '';
            return `
                <span class="resource-badge" style="background: ${resource.color}20; color: ${resource.color}">
                    <i class="fas fa-circle" style="color: ${resource.color}"></i>
                    ${resource.name}
                </span>
            `;
        }).join('');
    }

    /**
     * Render action buttons based on land status
     */
    renderActionButtons() {
        if (!this.land.forSale && this.land.owner) {
            // Remove the card from the DOM if it is owned
            if (this.element && this.element.parentNode) {
                setTimeout(() => {
                    if (this.element && this.element.parentNode) {
                        this.element.parentNode.removeChild(this.element);
                    }
                }, 0);
            }
            return '';
        }

        // Check if player can access this NFT
        let canAccess = true;
        let buttonText = 'Buy Now';
        let buttonIcon = 'fas fa-shopping-cart';
        
        // Staking NFTs (town = 'staking_nfts') are always accessible from beginners town
        const isStakingNFT = this.land.town === 'staking_nfts';
        
        if (!isStakingNFT && typeof getNFTTier !== 'undefined' && typeof locationManager !== 'undefined') {
            const tier = getNFTTier(this.land.type);
            if (tier > 1) {
                canAccess = locationManager.canAccessNFT(this.land.type);
                if (!canAccess) {
                    buttonText = 'Travel to Buy';
                    buttonIcon = 'fas fa-map-marker-alt';
                }
            }
        }

        if (this.land.auction) {
            return `
                <button class="land-buy-btn land-bid-btn" data-land-id="${this.land.id}" ${!canAccess ? 'disabled' : ''}>
                    <i class="${canAccess ? 'fas fa-gavel' : 'fas fa-map-marker-alt'}"></i>
                    ${canAccess ? 'Place Bid' : 'Travel to Bid'}
                </button>
            `;
        }

        return `
            <button class="land-buy-btn" data-land-id="${this.land.id}" ${!canAccess ? 'disabled' : ''}>
                <i class="${buttonIcon}"></i>
                ${buttonText}
            </button>
        `;
    }

    /**
     * Attach event listeners to the card
     */
    attachEventListeners() {
        // Card click for details
        this.element.addEventListener('click', (e) => {
            if (!e.target.closest('button') && !e.target.closest('a')) {
                this.showLandDetails();
            }
        });

        // Favorite button
        const favoriteBtn = this.element.querySelector('.land-favorite-btn');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleFavorite();
            });
        }

        // Buy/Bid button (enabled)
        const actionBtn = this.element.querySelector('.land-buy-btn:not([disabled])');
        if (actionBtn) {
            actionBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.land.auction) {
                    this.showBidModal();
                } else {
                    this.showPurchaseModal();
                }
            });
        }

        // Buy/Bid button (disabled - travel required)
        const disabledActionBtn = this.element.querySelector('.land-buy-btn[disabled]');
        if (disabledActionBtn) {
            disabledActionBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (typeof getLocationsForNFT !== 'undefined') {
                    const locations = getLocationsForNFT(this.land.type);
                    const locationNames = locations.map(loc => loc.name).join(', ');
                    alert(`You must travel to one of these locations to purchase this ${this.land.type}:\n\n${locationNames}\n\nOpen the Map to travel to these locations.`);
                }
            });
        }

        // Town link
        const townLink = this.element.querySelector('.land-town');
        if (townLink) {
            townLink.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.filterByTown(this.land.town);
            });
        }

        // Start auction timer if applicable
        if (this.land.auction) {
            this.startAuctionTimer();
        }
    }

    /**
     * Show detailed land information in modal
     */
    showLandDetails() {
        const modal = document.getElementById('modalOverlay');
        const modalContent = document.getElementById('modalContent');
        const modalTitle = document.querySelector('.modal-title');

        modalTitle.textContent = this.land.name;
        modalContent.innerHTML = this.renderDetailedView();

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Update view count (simulate)
        this.land.views++;
        this.updateViewCount();
    }

    /**
     * Render detailed land view for modal
     */
    renderDetailedView() {
        // Determine badge text and color based on NFT type
        let badgeText = 'NFT';
        let badgeColor = '#2563EB';
        
        if (this.land.type === 'country') {
            badgeText = 'COUNTRY';
            badgeColor = '#DC2626';
        } else if (this.land.type === 'province' || this.land.type === 'provinces') {
            badgeText = 'PROVINCE';
            badgeColor = '#7C3AED';
        } else if (this.land.type === 'town' || this.land.type === 'towns') {
            badgeText = 'TOWN';
            badgeColor = '#2563EB';
        } else if (this.land.type === 'land' || this.land.type === 'lands') {
            badgeText = 'LAND';
            badgeColor = '#10b981';
        } else if (this.land.type === 'speed') {
            badgeText = 'SPEED';
            badgeColor = '#F59E0B';
        } else if (this.land.town === 'staking_nfts' || this.land.type.includes('horse') || this.land.type.includes('sport')) {
            badgeText = 'SPECIAL';
            badgeColor = '#8B5CF6';
        }
        
        return `
            <div class="land-detail-view">
                <div class="land-detail-image">
                    <img src="${this.land.image}" alt="${this.land.name}">
                    <div class="image-overlay">
                        <span class="rarity-badge" style="background: ${badgeColor}">
                            ${badgeText}
                        </span>
                    </div>
                </div>
                <div class="land-detail-info">
                    <div class="detail-section">
                        <h4>Description</h4>
                        <p>${this.land.description}</p>
                    </div>
                    <div class="detail-section">
                        <h4>Location & Stats</h4>
                        <div class="detail-stats-grid">
                            <div class="detail-stat">
                                <span class="stat-label">Town</span>
                                <span class="stat-value">${this.land.townName}</span>
                            </div>
                            <div class="detail-stat">
                                <span class="stat-label">Type</span>
                                <span class="stat-value">${this.capitalizeFirst(this.land.type)}</span>
                            </div>
                            <div class="detail-stat">
                                <span class="stat-label">Yield Type</span>
                                <span class="stat-value">${this.land.yieldType || 'N/A'}</span>
                            </div>
                            <div class="detail-stat">
                                <span class="stat-label">Size</span>
                                <span class="stat-value">${this.land.stats.size}</span>
                            </div>
                            <div class="detail-stat">
                                <span class="stat-label">Power Required</span>
                                <span class="stat-value">${this.land.stats.powerRequired}</span>
                            </div>
                            <div class="detail-stat">
                                <span class="stat-label">Daily Yield</span>
                                <span class="stat-value">${this.land.stats.yield}</span>
                            </div>
                            <div class="detail-stat">
                                <span class="stat-label">Buildable</span>
                                <span class="stat-value">${this.land.stats.buildable ? 'Yes' : 'No'}</span>
                            </div>
                        </div>
                    </div>
                    <div class="detail-section">
                        <h4>Resources Produced</h4>
                        <div class="resources-detail">
                            ${this.land.resources.map(resourceId => {
                                const resource = typeof RESOURCES_DATA !== 'undefined' ? RESOURCES_DATA[resourceId] : null;
                                if (!resource) {
                                    return `<div class="resource-detail-item">
                                        <div class="resource-icon" style="background: #eee; color: #888">
                                            <i class="fas fa-question"></i>
                                        </div>
                                        <div class="resource-info">
                                            <h5>${resourceId}</h5>
                                            <p>Unknown resource</p>
                                            <span class="resource-rarity">N/A</span>
                                        </div>
                                    </div>`;
                                }
                                return `
                                    <div class="resource-detail-item">
                                        <div class="resource-icon" style="background: ${resource.color}">
                                            <i class="fas fa-gem"></i>
                                        </div>
                                        <div class="resource-info">
                                            <h5>${resource.name}</h5>
                                            <p>${resource.description || ''}</p>
                                            <span class="resource-rarity">${resource.rarity || ''}</span>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Toggle favorite status
     */
    toggleFavorite() {
        const favoriteBtn = this.element.querySelector('.land-favorite-btn');
        const isFavorited = favoriteBtn.classList.contains('favorited');
        
        if (isFavorited) {
            favoriteBtn.classList.remove('favorited');
            this.land.favorites = Math.max(0, this.land.favorites - 1);
        } else {
            favoriteBtn.classList.add('favorited');
            this.land.favorites++;
        }

        // Update favorites count in metadata
        const favoritesSpan = this.element.querySelector('.metadata-item .fas.fa-heart + span');
        if (favoritesSpan) {
            favoritesSpan.textContent = `${this.land.favorites} favorites`;
        }

        // Save to localStorage (simulate user preferences)
        this.saveFavoriteStatus(this.land.id, !isFavorited);
    }

    /**
     * Start auction countdown timer
     */
    startAuctionTimer() {
        const timerElement = this.element.querySelector('.auction-timer .timer-text');
        if (!timerElement || !this.land.auctionEnd) return;

        const updateTimer = () => {
            const now = new Date().getTime();
            const end = new Date(this.land.auctionEnd).getTime();
            const distance = end - now;

            if (distance < 0) {
                timerElement.textContent = 'Ended';
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            if (days > 0) {
                timerElement.textContent = `${days}d ${hours}h`;
            } else if (hours > 0) {
                timerElement.textContent = `${hours}h ${minutes}m`;
            } else {
                timerElement.textContent = `${minutes}m ${seconds}s`;
            }
        };

        updateTimer();
        setInterval(updateTimer, 1000);
    }

    /**
     * Utility functions
     */
    truncateText(text, maxLength) {
        return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
    }

    formatNumber(num) {
        return num.toLocaleString();
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    updateViewCount() {
        const viewsSpan = this.element.querySelector('.metadata-item .fas.fa-eye + span');
        if (viewsSpan) {
            viewsSpan.textContent = `${this.formatNumber(this.land.views)} views`;
        }
    }

    saveFavoriteStatus(landId, isFavorited) {
        const favorites = JSON.parse(localStorage.getItem('landFavorites') || '{}');
        if (isFavorited) {
            favorites[landId] = true;
        } else {
            delete favorites[landId];
        }
        localStorage.setItem('landFavorites', JSON.stringify(favorites));
    }

    filterByTown(townId) {
        // Trigger town filter
        const townFilter = document.getElementById('townFilter');
        if (townFilter) {
            townFilter.value = townId;
            townFilter.dispatchEvent(new Event('change'));
        }
    }

    showPurchaseModal() {
        // Attempt to purchase the land using accountManager
        if (typeof accountManager !== 'undefined' && accountManager.currentUser) {
            try {
                // ...existing code...
                if (!this.land.forSale || this.land.owner) {
                    alert('This land is not available for purchase.');
                    return;
                }
                // ...existing code...
                // Staking NFTs (town = 'staking_nfts') are always accessible from beginners town - skip travel check
                const isStakingNFT = this.land.town === 'staking_nfts';
                
                if (!isStakingNFT && typeof locationManager !== 'undefined' && typeof getNFTTier !== 'undefined') {
                    const tier = getNFTTier(this.land.type);
                    if (tier > 1) {
                        const canAccess = locationManager.canAccessNFT(this.land.type);
                        if (!canAccess) {
                            const locations = getLocationsForNFT(this.land.type);
                            const locationNames = locations.map(loc => loc.name).join(', ');
                            alert(`You must travel to one of these locations to purchase this ${this.land.type}:\n${locationNames}\n\nOpen the Map to travel.`);
                            return;
                        }
                    }
                }
                // ...existing code...
                if (this.element && this.element.parentNode) {
                    this.element.style.transition = 'opacity 0.2s';
                    this.element.style.opacity = '0';
                    setTimeout(() => {
                        if (this.element && this.element.parentNode) {
                            this.element.parentNode.removeChild(this.element);
                        }
                    }, 200);
                }
                // ...existing code...
                const username = accountManager.currentUser.username;
                accountManager.purchaseLandForAccount(username, this.land.id, this.land.price);
                // CRITICAL: purchaseLandForAccount already updates accountManager.currentUser
                // Do NOT reload from accounts Map - it might have stale data
                // accountManager.currentUser is already up-to-date from purchaseLandForAccount
                // ...existing code...
                if (typeof app !== 'undefined' && window.LAND_DATABASE) {
                    app.allLands = window.LAND_DATABASE;
                    if (typeof app.applyFiltersAndRender === 'function') {
                        app.applyFiltersAndRender();
                    }
                    // Always refresh dropdown and account list after purchase
                    if (typeof app.populateAccountList === 'function') {
                        app.populateAccountList();
                    }
                    if (typeof app.updateUserDisplay === 'function') {
                        app.updateUserDisplay();
                    }
                }
                // ...existing code...
                if (typeof investmentDashboard !== 'undefined' && typeof investmentDashboard.updateDashboard === 'function') {
                    investmentDashboard.updateDashboard({
                        user: accountManager.currentUser,
                        gameState: accountManager.gameState
                    });
                }
                // ...existing code...
                setTimeout(() => {
                    alert('Purchase successful! Land added to your portfolio.');
                }, 300);
            } catch (e) {
                alert('Purchase failed: ' + (e.message || e));
            }
        } else {
            alert('Please log in to purchase land.');
        }
    }

    showBidModal() {
        console.log('Show bid modal for land:', this.land.id);
        // Implementation for bid modal
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LandCard;
}