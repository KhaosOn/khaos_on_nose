/**
 * LAND DATA - NFT Land Trading Game
 * Sample data structure for lands across different towns
 */

// Land data structure
const ORIGINAL_LAND_DATABASE = {
    // Starting Village Lands
    'sv001': {
        id: 'sv001',
        name: 'Peaceful Meadow',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 2.5,
        priceUSD: 4250,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'A serene meadow perfect for beginners. Yields basic wood resources and offers a peaceful environment to start your land empire.',
        owner: null,
        forSale: true,
        auction: false,
        stats: {
            yield: 'Wood: 100/day',
            size: '5 acres',
            powerRequired: 0,
            buildable: true
        },
        resources: ['wood'],
        coordinates: { x: 100, y: 200 },
        features: ['Peaceful Environment', 'Beginner Friendly', 'Basic Resources'],
        lastSold: null,
        views: 245,
        favorites: 12,
        dateAdded: '2025-10-15'
    },

    'sv002': {
        id: 'sv002',
        name: 'Starter Grove',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 3.1,
        priceUSD: 5270,
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'A small grove of oak trees ideal for new adventurers. Provides steady wood production with room for expansion.',
        owner: null,
        forSale: true,
        auction: false,
        stats: {
            yield: 'Wood: 120/day',
            size: '4 acres',
            powerRequired: 0,
            buildable: true
        },
        resources: ['wood'],
        coordinates: { x: 150, y: 180 },
        features: ['Oak Trees', 'Expandable', 'Steady Yield'],
        lastSold: '2025-10-20',
        views: 189,
        favorites: 8,
        dateAdded: '2025-10-12'
    },

    // Add missing starting lands sv003-sv009
    // 'sv003' (broken image) removed
    'sv004': {
        id: 'sv004',
        name: 'Willow Patch',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 2.9,
        priceUSD: 4950,
    image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop',
        description: 'A patch of willows by a gentle stream.',
        owner: null,
        forSale: true,
        auction: false,
        stats: { yield: 'Wood: 115/day', size: '5 acres', powerRequired: 0, buildable: true },
        resources: ['wood'],
        coordinates: { x: 130, y: 220 },
        features: ['Willows', 'Water Source'],
        lastSold: null,
        views: 110,
        favorites: 6,
        dateAdded: '2025-10-17'
    },
    'sv005': {
        id: 'sv005',
        name: 'Birch Corner',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 3.0,
        priceUSD: 5100,
    image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'A quiet corner filled with birch trees.',
        owner: null,
        forSale: true,
        auction: false,
        stats: { yield: 'Wood: 118/day', size: '5 acres', powerRequired: 0, buildable: true },
        resources: ['wood'],
        coordinates: { x: 140, y: 230 },
        features: ['Birch Trees', 'Quiet'],
        lastSold: null,
        views: 120,
        favorites: 7,
        dateAdded: '2025-10-18'
    },
    'sv006': {
        id: 'sv006',
        name: 'Maple Glade',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 3.2,
        priceUSD: 5300,
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        description: 'A glade of maples with rich soil.',
        owner: null,
        forSale: true,
        auction: false,
        stats: { yield: 'Wood: 122/day', size: '5 acres', powerRequired: 0, buildable: true },
        resources: ['wood'],
        coordinates: { x: 160, y: 240 },
        features: ['Maple Trees', 'Rich Soil'],
        lastSold: null,
        views: 130,
        favorites: 8,
        dateAdded: '2025-10-19'
    },
    'sv007': {
        id: 'sv007',
        name: 'Elm Hollow',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 2.7,
        priceUSD: 4700,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'A hollow with ancient elms.',
        owner: null,
        forSale: true,
        auction: false,
        stats: { yield: 'Wood: 108/day', size: '5 acres', powerRequired: 0, buildable: true },
        resources: ['wood'],
        coordinates: { x: 170, y: 250 },
        features: ['Elm Trees', 'Ancient'],
        lastSold: null,
        views: 90,
        favorites: 4,
        dateAdded: '2025-10-20'
    },
    'sv008': {
        id: 'sv008',
        name: 'Pine Ridge',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 2.6,
        priceUSD: 4600,
    image: 'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop',
        description: 'A ridge covered in pine trees.',
        owner: null,
        forSale: true,
        auction: false,
        stats: { yield: 'Wood: 105/day', size: '5 acres', powerRequired: 0, buildable: true },
        resources: ['wood'],
        coordinates: { x: 180, y: 260 },
        features: ['Pine Trees', 'Elevated'],
        lastSold: null,
        views: 80,
        favorites: 3,
        dateAdded: '2025-10-21'
    },
    'sv009': {
        id: 'sv009',
        name: 'Cedar Clearing',
        town: 'starting-village',
        townName: 'Starting Village',
        type: 'forest',
        rarity: 'common',
        price: 3.3,
        priceUSD: 5400,
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=300&fit=crop',
        description: 'A clearing surrounded by cedar trees.',
        owner: null,
        forSale: true,
        auction: false,
        stats: { yield: 'Wood: 125/day', size: '5 acres', powerRequired: 0, buildable: true },
        resources: ['wood'],
        coordinates: { x: 190, y: 270 },
        features: ['Cedar Trees', 'Open'],
        lastSold: null,
        views: 70,
        favorites: 2,
        dateAdded: '2025-10-22'
    },

        // --- MEDIEVAL COUNTRY NFT ENTRIES ---
        'country_lionheart': {
            id: 'country_lionheart',
            name: 'Kingdom of Lionheart',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Kingdom of Lionheart. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Large Realm', powerRequired: 0, buildable: true },
            resources: ['valor', 'gold'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_ravencrest': {
            id: 'country_ravencrest',
            name: 'Realm of Ravencrest',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Realm of Ravencrest. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Vast Domain', powerRequired: 0, buildable: true },
            resources: ['wisdom', 'silver'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_dragonspire': {
            id: 'country_dragonspire',
            name: 'Empire of Dragonspire',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Empire of Dragonspire. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Mighty Empire', powerRequired: 0, buildable: true },
            resources: ['power', 'gems'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_griffinhold': {
            id: 'country_griffinhold',
            name: 'Dominion of Griffinhold',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Dominion of Griffinhold. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Griffin Realm', powerRequired: 0, buildable: true },
            resources: ['strength', 'iron'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_wolfden': {
            id: 'country_wolfden',
            name: 'Barony of Wolfden',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Barony of Wolfden. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Wolf Domain', powerRequired: 0, buildable: true },
            resources: ['cunning', 'fur'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_stagmoor': {
            id: 'country_stagmoor',
            name: 'Principality of Stagmoor',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Principality of Stagmoor. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Stag Lands', powerRequired: 0, buildable: true },
            resources: ['grace', 'antlers'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_bearcliff': {
            id: 'country_bearcliff',
            name: 'County of Bearcliff',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the County of Bearcliff. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Bear Territory', powerRequired: 0, buildable: true },
            resources: ['might', 'honey'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_foxhollow': {
            id: 'country_foxhollow',
            name: 'March of Foxhollow',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the March of Foxhollow. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Fox March', powerRequired: 0, buildable: true },
            resources: ['wit', 'herbs'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_eaglewatch': {
            id: 'country_eaglewatch',
            name: 'Protectorate of Eaglewatch',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Protectorate of Eaglewatch. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Eagle Heights', powerRequired: 0, buildable: true },
            resources: ['vision', 'feathers'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_boarwood': {
            id: 'country_boarwood',
            name: 'Duchy of Boarwood',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Duchy of Boarwood. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Boar Forest', powerRequired: 0, buildable: true },
            resources: ['endurance', 'truffles'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_owlspire': {
            id: 'country_owlspire',
            name: 'Earldom of Owlspire',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Earldom of Owlspire. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Owl Spires', powerRequired: 0, buildable: true },
            resources: ['wisdom', 'moonstone'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_hawkridge': {
            id: 'country_hawkridge',
            name: 'Marquisate of Hawkridge',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Marquisate of Hawkridge. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Hawk Highlands', powerRequired: 0, buildable: true },
            resources: ['vigilance', 'steel'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_serpentstone': {
            id: 'country_serpentstone',
            name: 'Lordship of Serpentstone',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Lordship of Serpentstone. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Serpent Lands', powerRequired: 0, buildable: true },
            resources: ['cunning', 'jade'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_ironclaw': {
            id: 'country_ironclaw',
            name: 'Viscounty of Ironclaw',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Viscounty of Ironclaw. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Iron Peaks', powerRequired: 0, buildable: true },
            resources: ['strength', 'ore'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_phoenixvale': {
            id: 'country_phoenixvale',
            name: 'Grand Duchy of Phoenixvale',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Grand Duchy of Phoenixvale. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Phoenix Realm', powerRequired: 0, buildable: true },
            resources: ['rebirth', 'flame'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_thornmarch': {
            id: 'country_thornmarch',
            name: 'Archduchy of Thornmarch',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Archduchy of Thornmarch. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Thorn Marches', powerRequired: 0, buildable: true },
            resources: ['defense', 'thorns'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_silverfang': {
            id: 'country_silverfang',
            name: 'Electorate of Silverfang',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Electorate of Silverfang. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Silver Territories', powerRequired: 0, buildable: true },
            resources: ['speed', 'silver'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_shadowpeak': {
            id: 'country_shadowpeak',
            name: 'Confederation of Shadowpeak',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Confederation of Shadowpeak. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Shadow Mountains', powerRequired: 0, buildable: true },
            resources: ['stealth', 'obsidian'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },
        'country_crystalshield': {
            id: 'country_crystalshield',
            name: 'Commonwealth of Crystalshield',
            town: 'country',
            townName: 'Country',
            type: 'country',
            rarity: 'epic',
            price: 60.6,
            priceUSD: 200000,
            image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
            description: 'Epic Country NFT representing the Commonwealth of Crystalshield. Can mint Province NFTs.',
            owner: null,
            forSale: true,
            auction: false,
            stats: { yield: 'Country: 1000/day', size: 'Crystal Domains', powerRequired: 0, buildable: true },
            resources: ['protection', 'crystals'],
            coordinates: { x: 0, y: 0 },
            features: ['Country NFT', 'Can Mint Provinces', 'High Yield'],
            lastSold: null,
            views: 0,
            favorites: 0,
            dateAdded: '2025-11-10'
        },

    // Woodland Town Lands
    // 'wt001' (auction land) removed

    'wt002': {
        id: 'wt002',
        name: 'Silverleaf Sanctuary',
        town: 'woodland-town',
        townName: 'Woodland Town',
        type: 'forest',
        rarity: 'epic',
        price: 25.5,
        priceUSD: 43350,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'A rare sanctuary where silverleaf trees grow. Produces both premium wood and rare alchemical ingredients.',
        owner: null,
        forSale: true,
        auction: false,
        stats: {
            yield: 'Silverleaf Wood: 200/day, Herbs: 50/day',
            size: '20 acres',
            powerRequired: 75,
            buildable: true
        },
        resources: ['silverleaf_wood', 'herbs'],
        coordinates: { x: 280, y: 100 },
        features: ['Rare Trees', 'Alchemical Resources', 'Sanctuary Status'],
        lastSold: '2025-10-18',
        views: 2341,
        favorites: 156,
        dateAdded: '2025-10-25'
    },

    // Mountain City Lands
    'mc001': {
        id: 'mc001',
        name: 'Iron Summit Mine',
        town: 'mountain-city',
        townName: 'Mountain City',
        type: 'mine',
        rarity: 'uncommon',
        price: 18.2,
        priceUSD: 30940,
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'A productive iron mine located high in the mountains. Consistent ore production with expansion potential.',
        owner: null,
        forSale: true,
        auction: false,
        stats: {
            yield: 'Iron Ore: 280/day',
            size: '8 acres',
            powerRequired: 150,
            buildable: false
        },
        coordinates: { x: 450, y: 50 },
        features: ['High Yield', 'Mountain Location', 'Pure Ore'],
        lastSold: null,
        views: 892,
        favorites: 34,
        dateAdded: '2025-10-28'
    },

    // 'mc002' (not for sale) removed

    // Coastal Port Lands
    // 'cp001' (auction land) removed

    // Desert Oasis Lands
    'do001': {
        id: 'do001',
        name: 'Golden Dune Deposit',
        town: 'desert-oasis',
        townName: 'Desert Oasis',
        type: 'mine',
        rarity: 'epic',
        price: 67.5,
        priceUSD: 114750,
        image: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400&h=300&fit=crop',
        description: 'A legendary gold deposit hidden beneath the desert sands. Incredible wealth generation for those brave enough to claim it.',
        owner: null,
        forSale: true,
        auction: false,
        stats: {
            yield: 'Gold: 120/day, Rare Gems: 25/day',
            size: '10 acres',
            powerRequired: 500,
            buildable: true
        },
        resources: ['gold', 'gems', 'sand_crystal'],
        coordinates: { x: 600, y: 300 },
        features: ['Legendary Deposit', 'Multiple Precious Resources', 'Desert Mystery'],
        lastSold: '2025-09-15',
        views: 5678,
        favorites: 445,
        dateAdded: '2025-10-30'
    },

    // Crystal Peaks Lands
    // 'crp001' (auction land) removed
};

// Town NFT Investment Structure - Hierarchical Economy
const TOWN_NFTS = {
    'starting-village': {
        id: 'town_sv',
        name: 'Starting Village Township',
        description: 'Own an entire beginner-friendly village with steady returns',
        townPrice: 50, // ETH - Price to buy entire town
        totalLandPacks: 10,
        landsPerPack: 5,
        totalLands: 50,
        packPrice: 8, // ETH - Price per land pack
        individualLandPrice: 2.5, // ETH - Price per individual land
        owner: null,
        forSale: true,
        profitMargin: {
            townToPacks: '60%', // Town owner can sell packs at 60% markup
            packsToLands: '87.5%' // Pack owner can sell lands at 87.5% markup
        },
        rarity: 'common',
        expectedROI: '24 months'
    },
    'woodland-town': {
        id: 'town_wt',
        name: 'Woodland Town District',
        description: 'Premium forest realm with mystical timber resources',
        townPrice: 200,
        totalLandPacks: 8,
        landsPerPack: 4,
        totalLands: 32,
        packPrice: 35,
        individualLandPrice: 12,
        owner: null,
        forSale: true,
        profitMargin: {
            townToPacks: '40%',
            packsToLands: '71.4%'
        },
        rarity: 'rare',
        expectedROI: '18 months'
    },
    'mountain-city': {
        id: 'town_mc', 
        name: 'Mountain City Territory',
        description: 'Industrial mining empire with stone and metal deposits',
        townPrice: 320,
        totalLandPacks: 6,
        landsPerPack: 3,
        totalLands: 18,
        packPrice: 65,
        individualLandPrice: 25,
        owner: null,
        forSale: true,
        profitMargin: {
            townToPacks: '21.9%',
            packsToLands: '15.4%'
        },
        rarity: 'epic',
        expectedROI: '15 months'
    },
    'coastal-port': {
        id: 'town_cp',
        name: 'Coastal Port Authority',
        description: 'Exclusive maritime trading hub with pearl diving rights',
        townPrice: 500,
        totalLandPacks: 5,
        landsPerPack: 2,
        totalLands: 10,
        packPrice: 120,
        individualLandPrice: 70,
        owner: null,
        forSale: true,
        profitMargin: {
            townToPacks: '20%',
            packsToLands: '16.7%'
        },
        rarity: 'legendary',
        expectedROI: '12 months'
    },
    'desert-oasis': {
        id: 'town_do',
        name: 'Desert Oasis Consortium',
        description: 'Rare desert empire controlling precious metal deposits',
        townPrice: 800,
        totalLandPacks: 4,
        landsPerPack: 2,
        totalLands: 8,
        packPrice: 220,
        individualLandPrice: 130,
        owner: null,
        forSale: true,
        profitMargin: {
            townToPacks: '10%',
            packsToLands: '18.2%'
        },
        rarity: 'legendary',
        expectedROI: '10 months'
    },
    'crystal-peaks': {
        id: 'town_crp',
        name: 'Crystal Peaks Empire',
        description: 'Ultimate mystical domain - the most exclusive NFT investment',
        townPrice: 1500,
        totalLandPacks: 3,
        landsPerPack: 2,
        totalLands: 6,
        packPrice: 600,
        individualLandPrice: 350,
        owner: null,
        forSale: true,
        profitMargin: {
            townToPacks: '20%',
            packsToLands: '16.7%'
        },
        rarity: 'mythic',
        expectedROI: '8 months'
    }
};

// Land Pack Structure
const LAND_PACKS = {
    // Starting Village Packs
    'sv_pack_1': {
        id: 'sv_pack_1',
        name: 'Meadow Starter Pack',
        townId: 'starting-village',
        packNumber: 1,
        totalLands: 5,
        price: 8,
    lands: ['sv001', 'sv002', 'sv004', 'sv005'],
        owner: null,
        forSale: false, // Only available if town is owned
        parentTown: 'town_sv'
    },
    // Woodland Town Packs  
    'wt_pack_1': {
        id: 'wt_pack_1',
        name: 'Ancient Forest Pack',
        townId: 'woodland-town',
        packNumber: 1,
        totalLands: 4,
        price: 35,
        lands: ['wt001', 'wt002', 'wt003', 'wt004'],
        owner: null,
        forSale: false,
        parentTown: 'town_wt'
    },
    // Add more packs as needed...
};

// Updated Town display data
const TOWNS_DATA = {
    'starting-village': {
        name: 'Starting Village',
        description: 'Peaceful starter location with basic resources',
        powerRequired: 0,
        landCount: 50,
        averagePrice: 2.8,
        townNFT: TOWN_NFTS['starting-village'],
        investmentTier: 'Entry Level'
    },
    'woodland-town': {
        name: 'Woodland Town',
        description: 'Forest realm rich in timber and mystical resources',
        powerRequired: 50,
        landCount: 32,
        averagePrice: 19.15,
        townNFT: TOWN_NFTS['woodland-town'],
        investmentTier: 'Growth'
    },
    'mountain-city': {
        name: 'Mountain City',
        description: 'Mountainous region abundant in stone and metals',
        powerRequired: 150,
        landCount: 18,
        averagePrice: 20.45,
        townNFT: TOWN_NFTS['mountain-city'],
        investmentTier: 'Premium'
    },
    'coastal-port': {
        name: 'Coastal Port',
        description: 'Maritime trading hub with aquatic resources',
        powerRequired: 300,
        landCount: 10,
        averagePrice: 35.8,
        townNFT: TOWN_NFTS['coastal-port'],
        investmentTier: 'Luxury'
    },
    'desert-oasis': {
        name: 'Desert Oasis',
        description: 'Hidden oasis with precious metals and gems',
        powerRequired: 500,
        landCount: 8,
        averagePrice: 67.5,
        townNFT: TOWN_NFTS['desert-oasis'],
        investmentTier: 'Elite'
    },
    'crystal-peaks': {
        name: 'Crystal Peaks',
        description: 'Mystical peaks with legendary ethereal resources',
        powerRequired: 1000,
        landCount: 6,
        averagePrice: 150.0,
        townNFT: TOWN_NFTS['crystal-peaks'],
        investmentTier: 'Mythic'
    }
};

// Resource types and their descriptions
const RESOURCES_DATA = {
    wood: {
        name: 'Wood',
        description: 'Basic building material',
        rarity: 'common',
        color: '#8B4513'
    },
    stone: {
        name: 'Stone',
        description: 'Essential construction material',
        rarity: 'common',
        color: '#708090'
    },
    metals: {
        name: 'Metals',
        description: 'Iron, copper, and other metal resources',
        rarity: 'uncommon',
        color: '#696969'
    },
    cloth: {
        name: 'Cloth',
        description: 'Fabric for clothing and goods',
        rarity: 'common',
        color: '#DEB887'
    },
    leather: {
        name: 'Leather',
        description: 'Processed hide for armor and goods',
        rarity: 'uncommon',
        color: '#8B7355'
    },
    electricity: {
        name: 'Electricity',
        description: 'Pure electrical power and energy',
        rarity: 'rare',
        color: '#FACC15'
    },
    mystical_wood: {
        name: 'Mystical Wood',
        description: 'Enchanted timber with electrical properties',
        rarity: 'rare',
        color: '#9370DB'
    },
    silverleaf_wood: {
        name: 'Silverleaf Wood',
        description: 'Rare wood with silver-like shine',
        rarity: 'epic',
        color: '#C0C0C0'
    },
    iron_ore: {
        name: 'Iron Ore',
        description: 'Essential metal for tools and weapons',
        rarity: 'common',
        color: '#696969'
    },
    granite: {
        name: 'Granite',
        description: 'High-quality stone for construction',
        rarity: 'uncommon',
        color: '#778899'
    },
    marble: {
        name: 'Marble',
        description: 'Luxury stone for premium buildings',
        rarity: 'rare',
        color: '#F5F5DC'
    },
    pearls: {
        name: 'Pearls',
        description: 'Precious gems from the sea',
        rarity: 'rare',
        color: '#FFF8DC'
    },
    gold: {
        name: 'Gold',
        description: 'Ultimate store of value',
        rarity: 'epic',
        color: '#FFD700'
    },
    gems: {
        name: 'Gems',
        description: 'Rare precious stones',
        rarity: 'epic',
        color: '#FF69B4'
    },
    ethereal_crystal: {
        name: 'Ethereal Crystal',
        description: 'Legendary mystical crystals',
        rarity: 'legendary',
        color: '#00CED1'
    },
    mana: {
        name: 'Mana',
        description: 'Pure electrical energy',
        rarity: 'legendary',
        color: '#4169E1'
    }
};

// Rarity colors and labels - DEPRECATED: Rarities removed from system
// Badge colors are now based on NFT type (country, province, town, land, etc.)
// Keeping this for backward compatibility but it's no longer used
const RARITY_CONFIG = {
    common: {
        label: 'NFT',
        color: '#2563EB',
        bgColor: '#DBEAFE'
    },
    uncommon: {
        label: 'NFT',
        color: '#2563EB',
        bgColor: '#DBEAFE'
    },
    rare: {
        label: 'NFT',
        color: '#2563EB',
        bgColor: '#DBEAFE'
    },
    epic: {
        label: 'NFT',
        color: '#2563EB',
        bgColor: '#DBEAFE'
    },
    legendary: {
        label: 'NFT',
        color: '#2563EB',
        bgColor: '#DBEAFE'
    }
};



// Always use the in-code version, ignore localStorage
const LAND_DATABASE = { ...ORIGINAL_LAND_DATABASE };
// --- ADDITIONAL COUNTRY NFTS FOR DEMO ---
for (let i = 1; i <= 31; i++) {
    LAND_DATABASE[`country_demo_${i}`] = {
        id: `country_demo_${i}`,
        name: `Medieval Country #${i+19}`,
        type: 'country',
        rarity: 'rare',
        price: 60.6,
        priceUSD: 200000,
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Demo medieval country NFT for display.',
        owner: null,
        forSale: true,
        auction: false,
        stats: {
            yield: 'Gold: 100/day',
            size: '1000 acres',
            powerRequired: 0,
            buildable: true
        },
        resources: ['gold'],
        coordinates: { x: 100 + i, y: 200 + i },
        features: ['Demo Country', 'Medieval Theme'],
        lastSold: null,
        views: 100 + i,
        favorites: 5 + i,
        dateAdded: '2025-11-10'
    };
}

// --- AUTO-GENERATED LOCATION-SPECIFIC NFTS ---
const LOCATION_NFTS = {
    // FORESTS
    lumber_mill: {
        id: 'lumber_mill',
        name: 'Lumber Mill',
        type: 'lumber_mill',
        rarity: 'uncommon',
        price: 12,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Processes timber from the Verdant Forest.',
        forSale: true,
        owner: null,
        location: 'verdant_forest',
        features: ['Timber Production', 'Resource Processing'],
        dateAdded: '2025-11-06'
    },
    tree_farm: {
        id: 'tree_farm',
        name: 'Tree Farm',
        type: 'tree_farm',
        rarity: 'uncommon',
        price: 10,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Cultivates fast-growing trees for wood.',
        forSale: true,
        owner: null,
        location: 'verdant_forest',
        features: ['Renewable Wood', 'Eco-Friendly'],
        dateAdded: '2025-11-06'
    },
    forest_lodge: {
        id: 'forest_lodge',
        name: 'Forest Lodge',
        type: 'forest_lodge',
        rarity: 'rare',
        price: 18,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop',
        description: 'A secluded lodge for forest dwellers.',
        forSale: true,
        owner: null,
        location: 'verdant_forest',
        features: ['Secluded', 'Resourceful'],
        dateAdded: '2025-11-06'
    },
    forest_castle: {
        id: 'forest_castle',
        name: 'Forest Castle',
        type: 'forest_castle',
        rarity: 'epic',
        price: 30,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'A mighty castle hidden in the woods.',
        forSale: true,
        owner: null,
        location: 'woodland_castle',
        features: ['Defensive', 'Forest Stronghold'],
        dateAdded: '2025-11-06'
    },
    guard_tower: {
        id: 'guard_tower',
        name: 'Guard Tower',
        type: 'guard_tower',
        rarity: 'uncommon',
        price: 8,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop',
        description: 'Watches over the woodland realm.',
        forSale: true,
        owner: null,
        location: 'woodland_castle',
        features: ['Surveillance', 'Defense'],
        dateAdded: '2025-11-06'
    },
    // MOUNTAINS
    iron_mine: {
        id: 'iron_mine',
        name: 'Iron Mine',
        type: 'iron_mine',
        rarity: 'rare',
        price: 20,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Extracts iron ore from the Iron Mountains.',
        forSale: true,
        owner: null,
        location: 'iron_mountains',
        features: ['Ore Extraction', 'Resource Rich'],
        dateAdded: '2025-11-06'
    },
    forge: {
        id: 'forge',
        name: 'Forge',
        type: 'forge',
        rarity: 'rare',
        price: 22,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        description: 'Forges weapons and tools from mountain metals.',
        forSale: true,
        owner: null,
        location: 'iron_mountains',
        features: ['Weapon Crafting', 'Tool Making'],
        dateAdded: '2025-11-06'
    },
    mining_camp: {
        id: 'mining_camp',
        name: 'Mining Camp',
        type: 'mining_camp',
        rarity: 'uncommon',
        price: 14,
            priceCurrency: 'game_tokens',
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'A camp for mountain miners.',
        forSale: true,
        owner: null,
        location: 'iron_mountains',
        features: ['Mining', 'Resource Gathering'],
        dateAdded: '2025-11-06'
    },
    mountain_fortress: {
        id: 'mountain_fortress',
        name: 'Mountain Fortress',
        type: 'mountain_fortress',
        rarity: 'epic',
        price: 35,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Impregnable fortress in the mountains.',
        forSale: true,
        owner: null,
        location: 'mountain_fortress',
        features: ['Defense', 'Epic Stronghold'],
        dateAdded: '2025-11-06'
    },
    armory: {
        id: 'armory',
        name: 'Armory',
        type: 'armory',
        rarity: 'rare',
        price: 16,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Stores weapons and armor for the fortress.',
        forSale: true,
        owner: null,
        location: 'mountain_fortress',
        features: ['Weapon Storage', 'Defense'],
        dateAdded: '2025-11-06'
    },
    // ELECTRIC
    electricity_temple: {
        id: 'electricity_temple',
        name: 'Electricity Temple',
        type: 'electricity_temple',
        rarity: 'epic',
        price: 40,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'Temple dedicated to ancient electricity.',
        forSale: true,
        owner: null,
        location: 'mystic_peaks',
        features: ['Power', 'Electricity'],
        dateAdded: '2025-11-06'
    },
    wizard_tower: {
        id: 'power_station',
        name: 'Power Station',
        type: 'power_station',
        rarity: 'epic',
        price: 38,
            // priceUSD removed, GT token price used
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Station for generating powerful electricity.',
        forSale: true,
        owner: null,
        location: 'mystic_peaks',
        features: ['Power', 'Research'],
        dateAdded: '2025-11-06'
    },
    crystal_mine: {
        id: 'crystal_mine',
        name: 'Crystal Mine',
        type: 'crystal_mine',
        rarity: 'rare',
        price: 24,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Mine for energy crystals.',
        forSale: true,
        owner: null,
        location: 'mystic_peaks',
        features: ['Crystals', 'Power'],
        dateAdded: '2025-11-06'
    },
    enchanted_castle: {
        id: 'electrified_castle',
        name: 'Electrified Castle',
        type: 'electrified_castle',
        rarity: 'epic',
        price: 45,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'A castle powered by ancient electricity.',
        forSale: true,
        owner: null,
        location: 'enchanted_castle',
        features: ['Power', 'Epic'],
        dateAdded: '2025-11-06'
    },
    mage_academy: {
        id: 'power_academy',
        name: 'Power Academy',
        type: 'power_academy',
        rarity: 'epic',
        price: 42,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=300&fit=crop',
        description: 'Academy for training power engineers.',
        forSale: true,
        owner: null,
        location: 'enchanted_castle',
        features: ['Power', 'Training'],
        dateAdded: '2025-11-06'
    },
    gem_mine: {
        id: 'gem_mine',
        name: 'Gem Mine',
        type: 'gem_mine',
        rarity: 'rare',
        price: 28,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Mine for rare gems and crystals.',
        forSale: true,
        owner: null,
        location: 'gem_mines',
        features: ['Gems', 'Mining'],
        dateAdded: '2025-11-06'
    },
    jewel_workshop: {
        id: 'jewel_workshop',
        name: 'Jewel Workshop',
        type: 'jewel_workshop',
        rarity: 'rare',
        price: 26,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        description: 'Workshop for crafting fine jewelry.',
        forSale: true,
        owner: null,
        location: 'gem_mines',
        features: ['Jewelry', 'Crafting'],
        dateAdded: '2025-11-06'
    },
    // DESERT
    gold_mine: {
        id: 'gold_mine',
        name: 'Gold Mine',
        type: 'gold_mine',
        rarity: 'epic',
        price: 50,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Mine for extracting gold from the sands.',
        forSale: true,
        owner: null,
        location: 'golden_sands',
        features: ['Gold', 'Mining'],
        dateAdded: '2025-11-06'
    },
    desert_outpost: {
        id: 'desert_outpost',
        name: 'Desert Outpost',
        type: 'desert_outpost',
        rarity: 'rare',
        price: 18,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Outpost for desert explorers.',
        forSale: true,
        owner: null,
        location: 'golden_sands',
        features: ['Exploration', 'Survival'],
        dateAdded: '2025-11-06'
    },
    oasis: {
        id: 'oasis',
        name: 'Oasis',
        type: 'oasis',
        rarity: 'rare',
        price: 22,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'A lush oasis in the desert.',
        forSale: true,
        owner: null,
        location: 'golden_sands',
        features: ['Water Source', 'Rest'],
        dateAdded: '2025-11-06'
    },
    // DESERT PALACE
    desert_palace: {
        id: 'desert_palace',
        name: 'Desert Palace',
        type: 'desert_palace',
        rarity: 'legendary',
        price: 55,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Luxurious palace in the golden sands.',
        forSale: true,
        owner: null,
        location: 'desert_palace',
        features: ['Luxury', 'Royal'],
        dateAdded: '2025-11-06'
    },
    treasury: {
        id: 'treasury',
        name: 'Treasury',
        type: 'treasury',
        rarity: 'epic',
        price: 32,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Vault for storing precious treasures.',
        forSale: true,
        owner: null,
        location: 'desert_palace',
        features: ['Storage', 'Security'],
        dateAdded: '2025-11-06'
    },
    // COASTAL
    trading_port: {
        id: 'trading_port',
        name: 'Trading Port',
        type: 'trading_port',
        rarity: 'rare',
        price: 25,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Bustling port for maritime trade.',
        forSale: true,
        owner: null,
        location: 'port_city',
        features: ['Trade', 'Commerce'],
        dateAdded: '2025-11-06'
    },
    warehouse: {
        id: 'warehouse',
        name: 'Warehouse',
        type: 'warehouse',
        rarity: 'uncommon',
        price: 15,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Large storage facility for goods.',
        forSale: true,
        owner: null,
        location: 'port_city',
        features: ['Storage', 'Logistics'],
        dateAdded: '2025-11-06'
    },
    shipyard: {
        id: 'shipyard',
        name: 'Shipyard',
        type: 'shipyard',
        rarity: 'rare',
        price: 28,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'Construction yard for building ships.',
        forSale: true,
        owner: null,
        location: 'port_city',
        features: ['Shipbuilding', 'Maritime'],
        dateAdded: '2025-11-06'
    },
    coastal_fortress: {
        id: 'coastal_fortress',
        name: 'Coastal Fortress',
        type: 'coastal_fortress',
        rarity: 'epic',
        price: 33,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Sea-facing defensive fortress.',
        forSale: true,
        owner: null,
        location: 'coastal_fortress',
        features: ['Defense', 'Coastal'],
        dateAdded: '2025-11-06'
    },
    naval_yard: {
        id: 'naval_yard',
        name: 'Naval Yard',
        type: 'naval_yard',
        rarity: 'rare',
        price: 27,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Military shipyard for naval forces.',
        forSale: true,
        owner: null,
        location: 'coastal_fortress',
        features: ['Naval', 'Military'],
        dateAdded: '2025-11-06'
    },
    // SWAMPLANDS
    tannery: {
        id: 'tannery',
        name: 'Tannery',
        type: 'tannery',
        rarity: 'uncommon',
        price: 13,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        description: 'Processing leather from marsh creatures.',
        forSale: true,
        owner: null,
        location: 'emerald_marshes',
        features: ['Leather', 'Crafting'],
        dateAdded: '2025-11-06'
    },
    herbalist_hut: {
        id: 'herbalist_hut',
        name: 'Herbalist Hut',
        type: 'herbalist_hut',
        rarity: 'uncommon',
        price: 11,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&h=300&fit=crop',
        description: 'Gathering rare swamp herbs.',
        forSale: true,
        owner: null,
        location: 'emerald_marshes',
        features: ['Herbs', 'Alchemy'],
        dateAdded: '2025-11-06'
    },
    marsh_camp: {
        id: 'marsh_camp',
        name: 'Marsh Camp',
        type: 'marsh_camp',
        rarity: 'common',
        price: 9,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&h=300&fit=crop',
        description: 'Basic camp in the marshlands.',
        forSale: true,
        owner: null,
        location: 'emerald_marshes',
        features: ['Camp', 'Survival'],
        dateAdded: '2025-11-06'
    },
    swamp_fortress: {
        id: 'swamp_fortress',
        name: 'Swamp Fortress',
        type: 'swamp_fortress',
        rarity: 'epic',
        price: 31,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Hidden fortress in the swamps.',
        forSale: true,
        owner: null,
        location: 'swamp_stronghold',
        features: ['Defense', 'Hidden'],
        dateAdded: '2025-11-06'
    },
    alchemy_lab: {
        id: 'alchemy_lab',
        name: 'Alchemy Lab',
        type: 'alchemy_lab',
        rarity: 'rare',
        price: 23,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        description: 'Laboratory for alchemical experiments.',
        forSale: true,
        owner: null,
        location: 'swamp_stronghold',
        features: ['Alchemy', 'Research'],
        dateAdded: '2025-11-06'
    },
    // CENTRAL CASTLE
    royal_castle: {
        id: 'royal_castle',
        name: 'Royal Castle',
        type: 'royal_castle',
        rarity: 'legendary',
    price: 40000,
    priceCurrency: 'game_tokens',
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Majestic castle of the central kingdom.',
        forSale: true,
        owner: null,
        location: 'central_castle',
        features: ['Royal', 'Prestige'],
        dateAdded: '2025-11-06'
    },
    barracks: {
        id: 'barracks',
        name: 'Barracks',
        type: 'barracks',
        rarity: 'uncommon',
        price: 14,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop',
        description: 'Military barracks for training soldiers.',
        forSale: true,
        owner: null,
        location: 'central_castle',
        features: ['Military', 'Training'],
        dateAdded: '2025-11-06'
    },
    market: {
        id: 'market',
        name: 'Market',
        type: 'market',
        rarity: 'common',
        price: 10,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'Bustling marketplace for trade.',
        forSale: true,
        owner: null,
        location: 'central_castle',
        features: ['Trade', 'Commerce'],
        dateAdded: '2025-11-06'
    },
    // TRADE HUB
    grand_market: {
        id: 'grand_market',
        name: 'Grand Market',
        type: 'grand_market',
        rarity: 'rare',
        price: 29,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'Largest marketplace in the realm.',
        forSale: true,
        owner: null,
        location: 'trade_hub',
        features: ['Trade', 'Commerce'],
        dateAdded: '2025-11-06'
    },
    merchant_guild: {
        id: 'merchant_guild',
        name: 'Merchant Guild',
        type: 'merchant_guild',
        rarity: 'rare',
        price: 26,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        description: 'Guild for wealthy merchants.',
        forSale: true,
        owner: null,
        location: 'trade_hub',
        features: ['Commerce', 'Guild'],
        dateAdded: '2025-11-06'
    },
    bank: {
        id: 'bank',
        name: 'Bank',
        type: 'bank',
        rarity: 'epic',
        price: 36,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Central bank for storing wealth.',
        forSale: true,
        owner: null,
        location: 'trade_hub',
        features: ['Finance', 'Security'],
        dateAdded: '2025-11-06'
    },
    // EASTERN OUTPOST
    frontier_fort: {
        id: 'frontier_fort',
        name: 'Frontier Fort',
        type: 'frontier_fort',
        rarity: 'rare',
        price: 21,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd?w=400&h=300&fit=crop',
        description: 'Fort on the eastern frontier.',
        forSale: true,
        owner: null,
        location: 'eastern_outpost',
        features: ['Defense', 'Frontier'],
        dateAdded: '2025-11-06'
    },
    trading_post: {
        id: 'trading_post',
        name: 'Trading Post',
        type: 'trading_post',
        rarity: 'uncommon',
        price: 12,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'Outpost for frontier trade.',
        forSale: true,
        owner: null,
        location: 'eastern_outpost',
        features: ['Trade', 'Frontier'],
        dateAdded: '2025-11-06'
    },
    // ANCIENT RUINS
    ancient_temple: {
        id: 'ancient_temple',
        name: 'Ancient Temple',
        type: 'ancient_temple',
        rarity: 'epic',
        price: 44,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?w=400&h=300&fit=crop',
        description: 'Mysterious temple from ancient times.',
        forSale: true,
        owner: null,
        location: 'ancient_ruins',
        features: ['Ancient', 'Mystery'],
        dateAdded: '2025-11-06'
    },
    artifact_site: {
        id: 'artifact_site',
        name: 'Artifact Site',
        type: 'artifact_site',
        rarity: 'rare',
        price: 30,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Site rich in ancient artifacts.',
        forSale: true,
        owner: null,
        location: 'ancient_ruins',
        features: ['Artifacts', 'Archaeology'],
        dateAdded: '2025-11-06'
    },
    // DRAGON LAIR
    dragon_hoard: {
        id: 'dragon_hoard',
        name: 'Dragon Hoard',
        type: 'dragon_hoard',
        rarity: 'legendary',
        price: 80,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
        description: 'Legendary treasure hoard of the dragon.',
        forSale: true,
        owner: null,
        location: 'dragon_lair',
        features: ['Legendary', 'Treasure'],
        dateAdded: '2025-11-06'
    },
    volcanic_forge: {
        id: 'volcanic_forge',
        name: 'Volcanic Forge',
        type: 'volcanic_forge',
        rarity: 'epic',
        price: 48,
            // priceUSD removed, GT token price used
        image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        description: 'Forge powered by volcanic heat.',
        forSale: true,
        owner: null,
        location: 'dragon_lair',
        features: ['Forge', 'Volcanic'],
        dateAdded: '2025-11-06'
    }
};

// Merge location NFTs into LAND_DATABASE
Object.assign(LAND_DATABASE, LOCATION_NFTS);
if (typeof window !== 'undefined') {
    window.LAND_DATABASE = LAND_DATABASE;
}

// Export data for use in other modules
if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
                LAND_DATABASE,
                TOWNS_DATA,
                RESOURCES_DATA,
                RARITY_CONFIG
        };
}