/**
 * MAP LOCATIONS DATABASE
 * Defines all locations on the game map with their coordinates and available NFTs
 * Map dimensions: 1408x793 pixels (reference for coordinates)
 */

const MAP_LOCATIONS = {
    // TIER 1 LOCATIONS (Starting areas - T1 NFTs available everywhere)
    starter_zone: {
    id: 'starter_zone',
    abbreviation: 'STZ',
        name: 'Starting Lands',
        type: 'zone',
        tier: 1,
        description: 'Basic lands available to all new players',
    x: 0,
    y: 0,
    radius: 9999, // Available everywhere
        nftTypes: ['country', 'province', 'town', 'land'],
        icon: '🏘️',
        color: '#6B7280'
    },

    // FORESTS & WOODLANDS (Northwest - Wood resources)
    verdant_forest: {
    id: 'verdant_forest',
    abbreviation: 'VDF',
        name: 'Verdant Forest',
        type: 'forest',
        tier: 2,
        description: 'Ancient forest rich in timber and mystical wood',
    x: 290,
    y: 300,
    radius: 50,
        nftTypes: ['lumber_mill', 'tree_farm', 'forest_lodge'],
        requiredResources: { wood_t1: 500 },
        icon: '🌲',
        color: '#10b981'
    },

    woodland_castle: {
    id: 'woodland_castle',
    abbreviation: 'WLC',
        name: 'Woodland Castle',
        type: 'castle',
        tier: 2,
        description: 'Fortified castle in the forest',
    x: 160,
    y: 240,
    radius: 30,
        nftTypes: ['forest_castle', 'guard_tower'],
        requiredResources: { wood_t1: 300, stone_t1: 200 },
        icon: '🏰',
        color: '#059669'
    },

    // MOUNTAINS (North-Central - Stone & Metal resources)
    iron_mountains: {
    id: 'iron_mountains',
    abbreviation: 'IRM',
        name: 'Iron Mountains',
        type: 'mountains',
        tier: 2,
        description: 'Rich in iron ore and precious metals',
    x: 280,
    y:210,
    radius: 60,
        nftTypes: ['iron_mine', 'forge', 'mining_camp'],
            requiredResources: {
                power: 100,
                wood_t1: 100,
                stone_t1: 100
            },
        icon: '⛰️',
        color: '#78716c'
    },

    mountain_fortress: {
    id: 'mountain_fortress',
    abbreviation: 'MTF',
        name: 'Mountain Fortress',
        type: 'fortress',
        tier: 3,
        description: 'Impregnable fortress in the mountains',
    x: 700,
    y: 260,
    radius: 40,
        nftTypes: ['mountain_fortress', 'armory'],
        requiredResources: { stone_t1: 800, metals_t1: 500 },
        icon: '🏔️',
        color: '#57534e'
    },

    // ELECTRIC REALM (Northeast - Electricity & Power)
    mystic_peaks: {
    id: 'mystic_peaks',
    abbreviation: 'MTP',
        name: 'Electric Peaks',
        type: 'electric',
        tier: 3,
        description: 'Technological mountains filled with electricity',
    x: 1050,
    y: 100,
    radius: 50,
        nftTypes: ['electricity_temple', 'power_station', 'crystal_mine'],
        requiredResources: { electricity_t1: 300, metals_t1: 200 },
        icon: '⚡',
        color: '#8b5cf6'
    },

    enchanted_castle: {
    id: 'enchanted_castle',
    abbreviation: 'ENC',
        name: 'Electrified Castle',
        type: 'castle',
        tier: 3,
        description: 'Castle powered by ancient electricity',
    x: 1150,
    y: 180,
    radius: 40,
        nftTypes: ['electrified_castle', 'power_academy'],
        requiredResources: { electricity_t1: 600, metals_t1: 300, stone_t1: 300 },
        icon: '⚡',
        color: '#a855f7'
    },

    gem_mines: {
    id: 'gem_mines',
    abbreviation: 'GEM',
        name: 'Gem Mines',
        type: 'mine',
        tier: 3,
        description: 'Rare gems and precious crystals',
    x: 1100,
    y: 250,
    radius: 30,
        nftTypes: ['gem_mine', 'jewel_workshop'],
        requiredResources: { metals_t1: 400, electricity_t1: 200 },
        icon: '💎',
        color: '#ec4899'
    },

    // DESERT REGION (Central-South - Gold & Rare resources)
    golden_sands: {
    id: 'golden_sands',
    abbreviation: 'GDS',
        name: 'Golden Sands',
        type: 'desert',
        tier: 2,
        description: 'Desert rich in gold deposits',
    x: 340,
    y: 420,
    radius: 60,
        nftTypes: ['gold_mine', 'desert_outpost', 'oasis'],
        requiredResources: { stone_t1: 300, cloth_t1: 200 },
        icon: '🏜️',
        color: '#f59e0b'
    },

    desert_palace: {
    id: 'desert_palace',
    abbreviation: 'DSP',
        name: 'Desert Palace',
        type: 'palace',
        tier: 3,
        description: 'Luxurious palace in the desert',
    x: 620,
    y: 260,
    radius: 40,
        nftTypes: ['desert_palace', 'treasury'],
        requiredResources: { cloth_t1: 500, metals_t1: 300, stone_t1: 400 },
        icon: '🕌',
        color: '#d97706'
    },

    // COASTAL REGIONS (South - Trade & Ports)
    port_city: {
    id: 'port_city',
    abbreviation: 'PTC',
        name: 'Port City',
        type: 'port',
        tier: 2,
        description: 'Bustling trade port',
    x: 780,
    y: 220,
    radius: 40,
        nftTypes: ['trading_port', 'warehouse', 'shipyard'],
        requiredResources: { wood_t1: 400, cloth_t1: 300 },
        icon: '⚓',
        color: '#06b6d4'
    },

    coastal_fortress: {
    id: 'coastal_fortress',
    abbreviation: 'CSF',
        name: 'Coastal Fortress',
        type: 'fortress',
        tier: 2,
        description: 'Sea-facing defensive fortress',
        x: 610,
        y: 180,
        radius: 30,
        nftTypes: ['coastal_fortress', 'naval_yard'],
        requiredResources: { stone_t1: 500, wood_t1: 300 },
        icon: '🏛️', // trade hub's old icon
        color: '#0891b2'
    },

    // SWAMPLANDS (Southwest - Leather & Cloth)
    emerald_marshes: {
    id: 'emerald_marshes',
    abbreviation: 'EMM',
        name: 'Emerald Marshes',
        type: 'swamp',
        tier: 2,
        description: 'Wetlands rich in leather and herbs',
    x: 260,
    y: 390,
    radius: 40,
        nftTypes: ['tannery', 'herbalist_hut', 'marsh_camp'],
        requiredResources: { leather_t1: 300, cloth_t1: 200 },
        icon: '🐊',
        color: '#059669'
    },

    swamp_stronghold: {
    id: 'swamp_stronghold',
    abbreviation: 'SWS',
        name: 'Swamp Stronghold',
        type: 'stronghold',
        tier: 2,
        description: 'Hidden fortress in the swamps',
    x: 540,
    y: 180,
    radius: 30,
        nftTypes: ['swamp_fortress', 'alchemy_lab'],
        requiredResources: { leather_t1: 400, wood_t1: 300, cloth_t1: 200 },
        icon: '🏯',
        color: '#047857'
    },

    // CENTRAL CITIES & TOWNS
    central_castle: {
    id: 'central_castle',
    abbreviation: 'FDX',
        name: 'MainTown City',
        type: 'castle',
        tier: 2,
        description: 'Major castle in the heartlands',
    x: 380,
    y: 150,
    radius: 40,
        nftTypes: ['royal_castle', 'barracks', 'market'],
        requiredResources: { stone_t1: 400, wood_t1: 300, metals_t1: 200 },
        storageCapacity: 5500, // Central Castle can hold 5500 of each resource type
        icon: '👑',
        color: '#dc2626'
    },

    trade_hub: {
    id: 'trade_hub',
    abbreviation: 'TRH',
        name: 'Trade Hub',
        type: 'city',
        tier: 2,
        description: 'Central trading city',
        x: 400,
        y: 280,
        radius: 40,
        nftTypes: ['grand_market', 'merchant_guild', 'bank'],
        requiredResources: { cloth_t1: 300, metals_t1: 200, wood_t1: 200 },
        icon: '🐎', // horses
        color: '#7c3aed'
    },

    agricultural_city: {
    id: 'agricultural_city',
    abbreviation: 'AGC',
        name: 'Green Valley',
        type: 'city',
        tier: 2,
        description: 'Fertile city surrounded by vast agricultural lands and farms.',
        x: 480,
        y: 280,
        radius: 45,
        nftTypes: ['farm', 'orchard', 'grain_silo', 'market'],
        requiredResources: { food_t1: 500, water_t1: 300 },
        icon: '🌾',
        color: '#a3e635',
        markerClass: 'marker-medium'
    },

    // EASTERN SETTLEMENTS
    eastern_outpost: {
    id: 'eastern_outpost',
    abbreviation: 'EAO',
        name: 'Eastern Outpost',
        type: 'settlement',
        tier: 5,
        description: 'Frontier settlement (now T5, requires gold)',
    x: 670,
    y: 230,
    radius: 40,
        nftTypes: ['frontier_fort', 'trading_post'],
        requiredResources: { gold_t1: 1000 },
        icon: '🏕️',
        color: '#ea580c'
    },

    // SPECIAL LOCATIONS
    ancient_ruins: {
    id: 'ancient_ruins',
    abbreviation: 'ANR',
        name: 'Ancient Ruins',
        type: 'ruins',
        tier: 3,
        description: 'Mysterious ancient structures',
    x: 520,
    y: 325,
    radius: 30,
    markerClass: 'marker-small',
        nftTypes: ['ancient_temple', 'artifact_site'],
        requiredResources: { electricity_t1: 400, stone_t1: 300 },
        icon: '🗿',
        color: '#6b7280'
    },

    dragon_lair: {
    id: 'dragon_lair',
    abbreviation: 'DRL',
        name: 'Dragon Lair',
        type: 'legendary',
        tier: 4,
        description: 'Legendary dragon dwelling',
    x: 900,
    y: 100,
    radius: 30,
        nftTypes: ['dragon_hoard', 'volcanic_forge'],
        requiredResources: { metals_t1: 1000, electricity_t1: 800, stone_t1: 600 },
        icon: '🐉',
        color: '#dc2626'
    },

    // SPORTS LANDS (Available in major cities - Tier 2)
   

    sports_district_north: {
    id: 'sports_district_north',
    abbreviation: 'SDN',
        name: 'Northern Sports Complex',
        type: 'sports_land',
        tier: 2,
        description: 'Mountain sports facility with Olympic-grade training grounds',
    x: 180,
    y: 170,
        radius: 50,
        nftTypes: ['sports_land'],
        requiredResources: { wood_t1: 300, stone_t1: 200 },
        icon: '🏟️',
        color: '#f59e0b'
    },

    sports_district_east: {
    id: 'sports_district_east',
    abbreviation: 'SDE',
        name: 'Eastern Arena',
        type: 'sports_land',
        tier: 2,
        description: 'Coastal sports venue with state-of-the-art facilities',
        x: 1200,
        y: 450,
        radius: 50,
        nftTypes: ['sports_land'],
        requiredResources: { wood_t1: 300, stone_t1: 200 },
        icon: '🏟️',
        color: '#f59e0b'
    },

    sports_district_west: {
    id: 'sports_district_west',
    abbreviation: 'SDW',
        name: 'Western Stadium',
        type: 'sports_land',
        tier: 2,
        description: 'Desert sports arena with climate-controlled training',
        x: 130,
        y: 320,
        radius: 50,
        nftTypes: ['sports_land'],
        requiredResources: { wood_t1: 300, stone_t1: 200 },
        icon: '🏟️',
        color: '#f59e0b'
    },

    sports_district_south: {
    id: 'sports_district_south',
    abbreviation: 'SDS',
        name: 'Southern Sports Hub',
        type: 'sports_land',
        tier: 2,
        description: 'Tropical sports complex with multiple championship arenas',
    x: 610,
    y: 530,
    radius: 50,
    markerClass: 'marker-small',
        nftTypes: ['sports_land'],
        requiredResources: { wood_t1: 300, stone_t1: 200 },
        icon: '🏟️',
        color: '#f59e0b'
    }
};

// Starting location for new players
const STARTING_LOCATION = 'central_castle';

// Helper function to check if player is at a location
function isPlayerAtLocation(playerX, playerY, locationId) {
    const location = MAP_LOCATIONS[locationId];
    if (!location) return false;
    
    // Special case for starter zone (always accessible)
    if (locationId === 'starter_zone') return true;
    
    const distance = Math.sqrt(
        Math.pow(playerX - location.x, 2) + 
        Math.pow(playerY - location.y, 2)
    );
    
    return distance <= location.radius;
}

// Get available locations for player's current position
function getAvailableLocationsAt(playerX, playerY) {
    return Object.values(MAP_LOCATIONS).filter(location => 
        isPlayerAtLocation(playerX, playerY, location.id)
    );
}

// Check if player has required resources for a location
function hasRequiredResources(userResources, locationId) {
    const location = MAP_LOCATIONS[locationId];
    if (!location || !location.requiredResources) return true;
    for (const [resource, required] of Object.entries(location.requiredResources)) {
        if ((userResources[resource] || 0) < required) {
            return false;
        }
    }
    return true;
}

// Deduct resources (including power) when unlocking a town
function deductRequiredResources(userResources, locationId) {
    const location = MAP_LOCATIONS[locationId];
    if (!location || !location.requiredResources) return;
    for (const [resource, required] of Object.entries(location.requiredResources)) {
        // Do not deduct power, only deduct other resources
        if (resource.toLowerCase() === 'power') continue;
        userResources[resource] = (userResources[resource] || 0) - required;
        if (userResources[resource] < 0) userResources[resource] = 0;
    }
}

// Get NFT tier based on location
function getNFTTier(nftType) {
    // T1 NFTs (available everywhere)
    const t1Types = ['country', 'province', 'town', 'land'];
    if (t1Types.includes(nftType)) return 1;
    
    // Check in locations for T2+
    for (const location of Object.values(MAP_LOCATIONS)) {
        if (location.nftTypes && location.nftTypes.includes(nftType)) {
            return location.tier;
        }
    }
    
    return 1; // Default to T1
}

// Get locations where an NFT type is available
function getLocationsForNFT(nftType) {
    const locations = [];
    for (const [id, location] of Object.entries(MAP_LOCATIONS)) {
        if (location.nftTypes && location.nftTypes.includes(nftType)) {
            locations.push(location);
        }
    }
    return locations;
}

// Get storage capacity for a location
// Central Castle: 5500, newly unlocked towns: 100 default
// Warehouses add to the base capacity
function getLocationStorageCapacity(locationId, user = null) {
    const location = MAP_LOCATIONS[locationId];
    let baseCapacity = 100; // Default for newly unlocked towns
    
    if (location && location.storageCapacity) {
        baseCapacity = location.storageCapacity;
    }
    
    // Check for warehouse bonuses if user is provided
    if (user && user.townData && user.townData[locationId] && user.townData[locationId].buildings) {
        const warehouses = user.townData[locationId].buildings.filter(b => b.type === 'Warehouse');
        // Each warehouse adds 500 capacity
        baseCapacity += warehouses.length * 500;
    }
    
    return baseCapacity;
}

// Get warehouse info for a location
function getWarehouseInfo(locationId, user) {
    if (!user || !user.townData || !user.townData[locationId]) {
        return { count: 0, bonusCapacity: 0 };
    }
    
    const buildings = user.townData[locationId].buildings || [];
    const warehouses = buildings.filter(b => b.type === 'Warehouse');
    
    return {
        count: warehouses.length,
        bonusCapacity: warehouses.length * 500
    };
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MAP_LOCATIONS,
        STARTING_LOCATION,
        isPlayerAtLocation,
        getAvailableLocationsAt,
        hasRequiredResources,
        getNFTTier,
        getLocationsForNFT,
        getLocationStorageCapacity,
        getWarehouseInfo
    };
}
