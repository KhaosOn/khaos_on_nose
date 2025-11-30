/**
 * LOCATION MANAGER
 * Manages player location, travel, and location-based access
 */

class LocationManager {
    constructor() {
        this.currentLocation = STARTING_LOCATION;
        this.playerPosition = { x: 704, y: 396 }; // Start at center of map
        this.travelHistory = [];
        this.init();
    }

    init() {
        // Initialize player location from account or set to starting location
        if (typeof accountManager !== 'undefined' && accountManager.currentUser) {
            this.loadPlayerLocation();
        } else {
            this.currentLocation = STARTING_LOCATION;
            this.playerPosition = { x: 704, y: 396 };
        }
    }

    /**
     * Load player location from saved data
     */
    loadPlayerLocation() {
        const user = accountManager.currentUser;
        if (user && user.location) {
            this.playerPosition = { x: user.location.x, y: user.location.y };
            this.currentLocation = user.location.currentLocation || STARTING_LOCATION;
        } else {
            this.setLocation(STARTING_LOCATION);
        }
    }

    /**
     * Save player location to account
     */
    savePlayerLocation() {
        if (typeof accountManager === 'undefined' || !accountManager.currentUser) return;
        
        const user = accountManager.currentUser;
        const username = user.username;
        
        if (!user.location) {
            user.location = {
                currentLocation: STARTING_LOCATION,
                x: 704,
                y: 396
            };
        }
        
        user.location.x = this.playerPosition.x;
        user.location.y = this.playerPosition.y;
        user.location.currentLocation = this.currentLocation;
        
        // CRITICAL FIX: Ensure we're updating the actual user object in accountManager.users
        // Not just the currentUser reference which might be stale
        if (accountManager.users[username]) {
            accountManager.users[username].location = user.location;
        }
        
        console.log(`[LocationManager] BEFORE saveUsers - user.location:`, user.location);
        console.log(`[LocationManager] Verifying accountManager.users[${username}].location:`, accountManager.users[username]?.location);
        accountManager.saveUsers();
        console.log(`[LocationManager] AFTER saveUsers - localStorage:`, 
            JSON.parse(localStorage.getItem('gameUsers') || '{}')[username]?.location
        );
    }

    /**
     * Set player location
     */
    setLocation(locationId) {
        const location = MAP_LOCATIONS[locationId];
        if (!location) {
            console.error('Invalid location:', locationId);
            return false;
        }

        this.currentLocation = locationId;
        this.playerPosition = { x: location.x, y: location.y };
        
        // Add to travel history
        this.travelHistory.push({
            locationId: locationId,
            timestamp: Date.now()
        });
        
        // Keep only last 10 travels
        if (this.travelHistory.length > 10) {
            this.travelHistory = this.travelHistory.slice(-10);
        }

        this.savePlayerLocation();
        
        console.log(`[LocationManager] Player moved to ${locationId}, saved location:`, {
            username: accountManager.currentUser?.username,
            location: accountManager.currentUser?.location
        });
        
        // Dispatch event for UI updates
        window.dispatchEvent(new CustomEvent('locationChanged', {
            detail: { locationId, location }
        }));
        
        // Force map refresh if map is visible
        if (typeof mapModal !== 'undefined' && mapModal.isVisible) {
            setTimeout(() => mapModal.updateMapDisplay(), 100);
        }

        return true;
    }

    /**
     * Travel to a location
     */
    travelTo(locationId) {
        const location = MAP_LOCATIONS[locationId];
        if (!location) {
            return { success: false, message: 'Location not found' };
        }

        // Check if location is starter zone (always accessible)
        if (locationId === 'starter_zone') {
            return { success: false, message: 'This is not a specific travel destination' };
        }

        // Check resource requirements FROM PLAYER INVENTORY
        const user = accountManager.currentUser;
        if (!user) {
            return { success: false, message: 'You must be logged in to travel' };
        }

        // Check playerInventory (what player is carrying) for unlock requirements
        if (!hasRequiredResources(user.playerInventory || {}, locationId)) {
            const required = location.requiredResources || {};
            const missing = [];
            for (const [resource, amount] of Object.entries(required)) {
                const has = (user.playerInventory || {})[resource] || 0;
                if (has < amount) {
                    missing.push(`${resource}: ${has}/${amount}`);
                }
            }
            return { 
                success: false, 
                message: `Not enough resources in your inventory! Required:\n${missing.join('\n')}` 
            };
        }

        // Perform travel
        this.setLocation(locationId);

        return { 
            success: true, 
            message: `Traveled to ${location.name}!`,
            location: location
        };
    }

    /**
     * Get current location data
     */
    getCurrentLocation() {
        return MAP_LOCATIONS[this.currentLocation] || MAP_LOCATIONS[STARTING_LOCATION];
    }

    /**
     * Get all locations player can access from current position
     */
    getAccessibleLocations() {
        return getAvailableLocationsAt(this.playerPosition.x, this.playerPosition.y);
    }

    /**
     * Check if player can access a specific NFT type
     */
    canAccessNFT(nftType) {
        // T1 NFTs are always accessible
        const t1Types = ['country', 'province', 'town', 'land'];
        if (t1Types.includes(nftType)) return true;

        // Check if any accessible location offers this NFT
        const accessibleLocations = this.getAccessibleLocations();
        return accessibleLocations.some(loc => 
            loc.nftTypes && loc.nftTypes.includes(nftType)
        );
    }

    /**
     * Get NFTs available at current location
     */
    getAvailableNFTs() {
        const location = this.getCurrentLocation();
        const nftTypes = new Set(['country', 'province', 'town', 'land']); // T1 always available
        
        // Add location-specific NFTs
        if (location.nftTypes) {
            location.nftTypes.forEach(type => nftTypes.add(type));
        }

        return Array.from(nftTypes);
    }

    /**
     * Check if player is at a specific location
     */
    isAtLocation(locationId) {
        if (locationId === 'starter_zone') return true;
        return isPlayerAtLocation(this.playerPosition.x, this.playerPosition.y, locationId);
    }

    /**
     * Get distance to a location
     */
    getDistanceTo(locationId) {
        const location = MAP_LOCATIONS[locationId];
        if (!location) return Infinity;

        return Math.sqrt(
            Math.pow(this.playerPosition.x - location.x, 2) + 
            Math.pow(this.playerPosition.y - location.y, 2)
        );
    }

    /**
     * Calculate distance between two points
     */
    calculateDistance(x1, y1, x2, y2) {
        return Math.sqrt(
            Math.pow(x2 - x1, 2) + 
            Math.pow(y2 - y1, 2)
        );
    }

    /**
     * Get nearby locations
     */
    getNearbyLocations(maxDistance = 150) {
        return Object.values(MAP_LOCATIONS)
            .filter(loc => loc.id !== 'starter_zone')
            .map(loc => ({
                ...loc,
                distance: this.getDistanceTo(loc.id)
            }))
            .filter(loc => loc.distance <= maxDistance)
            .sort((a, b) => a.distance - b.distance);
    }
}

// Create global instance
const locationManager = new LocationManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LocationManager;
}
