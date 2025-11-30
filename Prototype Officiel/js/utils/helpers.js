/**
 * HELPER UTILITIES
 * Utility functions for search, filtering, and marketplace operations
 */

class MarketplaceHelpers {
    /**
     * Strict NFT object validation
     */
    static isValidNFT(land) {
        return land && typeof land === 'object' && land.id && land.name && land.image && typeof land.id === 'string' && typeof land.name === 'string' && typeof land.image === 'string';
    }
    /**
     * Filter lands based on multiple criteria
     */
    static filterLands(lands, filters) {
        // Only include valid NFT objects (must have id, name, and image)
        const isNFT = MarketplaceHelpers.isValidNFT;
        // Special handling for location dropdown
        if (filters && filters.location) {
            if (filters.location === 'country') {
                // Only show lands with type 'country' that are for sale and not owned
                return Object.values(lands).filter(land => {
                    if (!isNFT(land)) return false;
                    return land.type === 'country' && land.forSale && !land.owner;
                });
            } else if (filters.location === 'provinces') {
                // Show Province NFTs that have been listed for sale
                return Object.values(lands).filter(land => {
                    if (!isNFT(land)) return false;
                    if (!land.forSale || land.owner) return false;
                    return land.type === 'province' || land.town === 'provinces';
                });
            } else if (filters.location === 'towns') {
                // Show Town NFTs that have been listed for sale
                return Object.values(lands).filter(land => {
                    if (!isNFT(land)) return false;
                    if (!land.forSale || land.owner) return false;
                    return land.type === 'town' || land.town === 'towns';
                });
            } else if (filters.location === 'lands') {
                // Show Land NFTs that have been minted and listed for sale
                return Object.values(lands).filter(land => {
                    if (!isNFT(land)) return false;
                    if (!land.forSale || land.owner) return false;
                    return land.type === 'land' || land.town === 'lands';
                });
            } else if (filters.location === 'staking_nfts') {
                // Show only staking NFTs that are for sale
                return Object.values(lands).filter(land => {
                    if (!isNFT(land)) return false;
                    if (!land.forSale || land.owner) return false;
                    return land.town === 'staking_nfts';
                });
            } else if (filters.location === 'speed') {
                // Show Horse Production and Horse NFTs for sale under Speed
                return Object.values(lands).filter(land => {
                    if (!isNFT(land)) return false;
                    if (!land.forSale || land.owner) return false;
                    return land.type === 'horse_production' || land.type === 'horses';
                });
            }
        }
        // Default filtering logic
        return Object.values(lands).filter(land => {
            if (!isNFT(land)) return false;
            // Only show lands that are for sale and NOT auctions by default
            if (!land.forSale || land.owner || land.auction) {
                return false;
            }
            if (filters && filters.includeAuctions) {
                // If a filter explicitly wants auctions, allow them (not used in UI by default)
                if (land.auction) return true;
            }
            if (filters.country && filters.country !== '') {
                return false;
            }
            if (filters.province && filters.province !== '') {
                return false;
            }
            if (filters.town && filters.town !== '' && land.town !== filters.town) {
                return false;
            }
            if (filters.land && filters.land !== '') {
                // Optionally, add more granular land-level filtering here
            }
            if (filters.type && filters.type !== '' && land.type !== filters.type) {
                return false;
            }
            // Only apply price filter for ETH-priced NFTs (country, province, town, land)
            const ethTypes = ['country', 'province', 'town', 'land'];
            if (filters.priceRange && filters.priceRange !== '' && ethTypes.includes(land.type)) {
                const price = land.auction ? land.topBid : land.price;
                if (!this.isInPriceRange(price, filters.priceRange)) {
                    return false;
                }
            }
            if (filters.status && filters.status !== '') {
                if (!this.matchesStatus(land, filters.status)) {
                    return false;
                }
            }
            if (filters.search && filters.search.trim() !== '') {
                if (!this.matchesSearch(land, filters.search)) {
                    return false;
                }
            }
            // Rarity filter removed - no longer used in the system
            // if (filters.rarity && filters.rarity !== '' && land.rarity !== filters.rarity) {
            //     return false;
            // }
            if (filters.forSale !== undefined && land.forSale !== filters.forSale) {
                return false;
            }
            return true;
        });
    }
    
    /**
     * Check if price is within specified range
     */
    static isInPriceRange(price, range) {
        switch (range) {
            case '0-5':
                return price >= 0 && price <= 5;
            case '5-15':
                return price > 5 && price <= 15;
            case '15-50':
                return price > 15 && price <= 50;
            case '50+':
                return price > 50;
            default:
                return true;
        }
    }
    
    /**
     * Check if land matches status filter
     */
    static matchesStatus(land, status) {
        switch (status) {
            case 'for-sale':
                return land.forSale && !land.auction;
            case 'auction':
                return land.auction;
            case 'new':
                const daysSinceListed = this.getDaysSince(land.dateAdded);
                return daysSinceListed <= 7;
            case 'sold':
                return land.lastSold !== null;
            default:
                return true;
        }
    }
    
    /**
     * Check if land matches search query
     */
    static matchesSearch(land, query) {
        const searchTerm = query.toLowerCase().trim();
        const searchableText = [
            land.name,
            land.townName,
            land.type,
            land.description,
            // land.rarity removed from search
            ...land.features,
            ...land.resources.map(r => RESOURCES_DATA[r]?.name || r)
        ].join(' ').toLowerCase();
        
        // Support multiple search terms
        const searchTerms = searchTerm.split(' ').filter(term => term.length > 0);
        return searchTerms.every(term => searchableText.includes(term));
    }
    
    /**
     * Sort lands based on criteria
     */
    static sortLands(lands, sortBy) {
        const sortedLands = [...lands];
        
        switch (sortBy) {
            case 'price-low':
                return sortedLands.sort((a, b) => {
                    const priceA = a.auction ? a.topBid : a.price;
                    const priceB = b.auction ? b.topBid : b.price;
                    return priceA - priceB;
                });
                
            case 'price-high':
                return sortedLands.sort((a, b) => {
                    const priceA = a.auction ? a.topBid : a.price;
                    const priceB = b.auction ? b.topBid : b.price;
                    return priceB - priceA;
                });
                
            case 'most-favorited':
                return sortedLands.sort((a, b) => b.favorites - a.favorites);
                
            case 'most-viewed':
                return sortedLands.sort((a, b) => b.views - a.views);
                
            case 'oldest':
                return sortedLands.sort((a, b) => new Date(a.dateAdded) - new Date(b.dateAdded));
                
            // Rarity sort removed - no longer used
            // case 'rarity':
            //     const rarityOrder = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
            //     return sortedLands.sort((a, b) => {
            //         return rarityOrder[b.rarity] - rarityOrder[a.rarity];
            //     });
                
            case 'recently-listed':
            default:
                return sortedLands.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
        }
    }
    
    /**
     * Get statistics for filtered results
     */
    static getResultStats(lands) {
        const stats = {
            total: lands.length,
            forSale: 0,
            auctions: 0,
            averagePrice: 0,
            priceRange: { min: Infinity, max: 0 },
            townBreakdown: {},
            // rarityBreakdown: {}, // Removed - no longer tracking rarity
            typeBreakdown: {}
        };
        
        let totalPrice = 0;
        let priceCount = 0;
        
        lands.forEach(land => {
            // Sale status
            if (land.forSale) {
                if (land.auction) {
                    stats.auctions++;
                } else {
                    stats.forSale++;
                }
            }
            
            // Price calculations
            if (land.forSale) {
                const price = land.auction ? land.topBid : land.price;
                totalPrice += price;
                priceCount++;
                stats.priceRange.min = Math.min(stats.priceRange.min, price);
                stats.priceRange.max = Math.max(stats.priceRange.max, price);
            }
            
            // Breakdowns
            stats.townBreakdown[land.townName] = (stats.townBreakdown[land.townName] || 0) + 1;
            // stats.rarityBreakdown[land.rarity] = (stats.rarityBreakdown[land.rarity] || 0) + 1; // Removed
            stats.typeBreakdown[land.type] = (stats.typeBreakdown[land.type] || 0) + 1;
        });
        
        stats.averagePrice = priceCount > 0 ? totalPrice / priceCount : 0;
        if (stats.priceRange.min === Infinity) {
            stats.priceRange.min = 0;
        }
        
        return stats;
    }
    
    /**
     * Generate search suggestions based on current query
     */
    static getSearchSuggestions(query, allLands) {
        if (!query || query.length < 2) return [];
        
        const suggestions = new Set();
        const queryLower = query.toLowerCase();
        
        Object.values(allLands).forEach(land => {
            // Land names
            if (land.name.toLowerCase().includes(queryLower)) {
                suggestions.add(land.name);
            }
            
            // Town names
            if (land.townName.toLowerCase().includes(queryLower)) {
                suggestions.add(land.townName);
            }
            
            // Land types
            if (land.type.toLowerCase().includes(queryLower)) {
                suggestions.add(this.capitalizeFirst(land.type));
            }
            
            // Resources
            land.resources.forEach(resourceId => {
                const resource = RESOURCES_DATA[resourceId];
                if (resource && resource.name.toLowerCase().includes(queryLower)) {
                    suggestions.add(resource.name);
                }
            });
            
            // Features
            land.features.forEach(feature => {
                if (feature.toLowerCase().includes(queryLower)) {
                    suggestions.add(feature);
                }
            });
        });
        
        return Array.from(suggestions).slice(0, 8);
    }
    
    /**
     * Format price for display
     */
    static formatPrice(price, showUSD = true) {
        const ethPrice = parseFloat(price).toFixed(2);
        if (!showUSD) return `${ethPrice} ETH`;
        
        const usdPrice = Math.round(price * 1700); // Approximate ETH to USD
        return `${ethPrice} ETH ($${this.formatNumber(usdPrice)})`;
    }
    
    /**
     * Format large numbers with commas
     */
    static formatNumber(num) {
        return num.toLocaleString();
    }
    
    /**
     * Capitalize first letter
     */
    static capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
    
    /**
     * Get days since a date
     */
    static getDaysSince(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    
    /**
     * Debounce function calls
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * Generate URL-friendly slug from text
     */
    static slugify(text) {
        return text
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    
    /**
     * Save search/filter state to URL
     */
    static updateURL(filters) {
        const params = new URLSearchParams();
        
        Object.entries(filters).forEach(([key, value]) => {
            if (value && value !== '') {
                params.set(key, value);
            }
        });
        
        const newURL = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
        window.history.replaceState(null, '', newURL);
    }
    
    /**
     * Load filters from URL parameters
     */
    static loadFiltersFromURL() {
        const params = new URLSearchParams(window.location.search);
        const filters = {};
        
        for (const [key, value] of params) {
            filters[key] = value;
        }
        
        return filters;
    }
    
    /**
     * Check if user has favorited a land
     */
    static isFavorited(landId) {
        const favorites = JSON.parse(localStorage.getItem('landFavorites') || '{}');
        return favorites[landId] === true;
    }
    
    /**
     * Get user's favorite lands
     */
    static getFavorites() {
        return JSON.parse(localStorage.getItem('landFavorites') || '{}');
    }
    
    /**
     * Export filtered results to CSV
     */
    static exportToCSV(lands, filename = 'land-search-results.csv') {
        const headers = ['Name', 'Town', 'Type', 'Price (ETH)', 'Price (USD)', 'Yield', 'Size', 'Status'];
        const rows = lands.map(land => [
            land.name,
            land.townName,
            land.type,
            // land.rarity removed from export
            land.auction ? land.topBid : land.price,
            land.priceUSD,
            land.stats.yield,
            land.stats.size,
            land.auction ? 'Auction' : (land.forSale ? 'For Sale' : 'Not Available')
        ]);
        
        const csvContent = [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    /**
     * Calculate estimated ROI for a land
     */
    static calculateROI(land) {
        if (!land.forSale) return null;
        
        const price = land.auction ? land.topBid : land.price;
        const yieldMatch = land.stats.yield.match(/(\d+)/);
        
        if (!yieldMatch) return null;
        
        const dailyYield = parseInt(yieldMatch[1]);
        const estimatedDailyValue = dailyYield * 0.001; // Approximate resource value in ETH
        
        return {
            dailyROI: (estimatedDailyValue / price) * 100,
            paybackPeriod: Math.ceil(price / estimatedDailyValue),
            annualROI: ((estimatedDailyValue * 365) / price) * 100
        };
    }
    
    /**
     * Generate color for data visualization
     */
    static getColorForValue(value, min, max, colorScale = ['#fee2e2', '#dc2626']) {
        const ratio = (value - min) / (max - min);
        return this.interpolateColor(colorScale[0], colorScale[1], ratio);
    }
    
    /**
     * Interpolate between two hex colors
     */
    static interpolateColor(color1, color2, factor) {
        const hex = (color) => {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : null;
        };
        
        const c1 = hex(color1);
        const c2 = hex(color2);
        
        if (!c1 || !c2) return color1;
        
        const r = Math.round(c1.r + factor * (c2.r - c1.r));
        const g = Math.round(c1.g + factor * (c2.g - c1.g));
        const b = Math.round(c1.b + factor * (c2.b - c1.b));
        
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
}

// Animation utilities
class AnimationHelpers {
    /**
     * Animate number counting
     */
    static animateNumber(element, start, end, duration = 1000) {
        // Always ensure end value is non-negative
        const safeEnd = Math.max(0, Math.abs(end));
        const safeStart = Math.max(0, Math.abs(start));
        const range = safeEnd - safeStart;
        
        // Prevent division by zero or negative ranges
        if (range <= 0) {
            element.textContent = MarketplaceHelpers.formatNumber(safeEnd);
            return;
        }
        
        const increment = safeEnd > safeStart ? 1 : -1;
        const stepTime = Math.abs(Math.floor(duration / range));
        let current = safeStart;
        
        const timer = setInterval(() => {
            current += increment;
            // Never display negative numbers
            const displayValue = Math.max(0, current);
            element.textContent = MarketplaceHelpers.formatNumber(displayValue);
            
            if (current === safeEnd) {
                clearInterval(timer);
                // Final safety check
                element.textContent = MarketplaceHelpers.formatNumber(safeEnd);
            }
        }, stepTime);
    }
    
    /**
     * Fade in element
     */
    static fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';
        
        const start = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = progress.toString();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    /**
     * Slide in from bottom
     */
    static slideInUp(element, duration = 400) {
        element.style.transform = 'translateY(20px)';
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ease-out`;
        
        requestAnimationFrame(() => {
            element.style.transform = 'translateY(0)';
            element.style.opacity = '1';
        });
    }
    
    /**
     * Stagger animation for multiple elements
     */
    static staggerAnimation(elements, animationFn, delay = 100) {
        elements.forEach((element, index) => {
            setTimeout(() => {
                animationFn(element);
            }, index * delay);
        });
    }
}

// Performance utilities
class PerformanceHelpers {
    /**
     * Lazy load images
     */
    static setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }
    
    /**
     * Virtual scrolling for large lists
     */
    static createVirtualScroller(container, items, renderItem, itemHeight = 100) {
        let startIndex = 0;
        let endIndex = 0;
        const visibleCount = Math.ceil(container.clientHeight / itemHeight);
        
        const updateVisible = () => {
            const scrollTop = container.scrollTop;
            startIndex = Math.floor(scrollTop / itemHeight);
            endIndex = Math.min(startIndex + visibleCount + 1, items.length);
            
            container.innerHTML = '';
            
            for (let i = startIndex; i < endIndex; i++) {
                const element = renderItem(items[i], i);
                element.style.position = 'absolute';
                element.style.top = `${i * itemHeight}px`;
                element.style.height = `${itemHeight}px`;
                container.appendChild(element);
            }
            
            container.style.height = `${items.length * itemHeight}px`;
        };
        
        container.addEventListener('scroll', MarketplaceHelpers.debounce(updateVisible, 16));
        updateVisible();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MarketplaceHelpers,
        AnimationHelpers,
        PerformanceHelpers
    };
}