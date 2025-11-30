/**
 * SPORTS DATA - NFT Sports Gaming SYSTEM
 * Sport coins, player NFTs, leagues, teams, and equipment
 */

// Sport Coins - Main currency for each sport
const SPORT_COINS = {
    hockey: {
        id: 'hockey_coin',
        name: 'Hockey Coin',
        symbol: 'NHL', // changed from HKY
        icon: '🏒',
        color: '#0066cc',
        initialPrice: 0.5,
        description: 'Official currency for NHL operations'
    },
    basketball: {
        id: 'basketball_coin',
        name: 'Basketball Coin',
        symbol: 'NBA', // changed from BBL
        icon: '🏀',
        color: '#ff6600',
        initialPrice: 0.5,
        description: 'Official currency for NBA operations'
    },
    football: {
        id: 'football_coin',
        name: 'Football Coin',
        symbol: 'NFL',
        icon: '🏈',
        color: '#013369',
        initialPrice: 0.5,
        description: 'Official currency for NFL operations'
    },
    baseball: {
        id: 'baseball_coin',
        name: 'Baseball Coin',
        symbol: 'MLB',
        icon: '⚾',
        color: '#cc0000',
        initialPrice: 0.5,
        description: 'Official currency for MLB operations'
    },
    mma: {
        id: 'mma_coin',
        name: 'MMA Coin',
        symbol: 'UFC',
        icon: '🥊',
        color: '#d20a0a',
        initialPrice: 0.5,
        description: 'Official currency for UFC operations'
    },
    soccer: {
        id: 'soccer_coin',
        name: 'Soccer Coin',
        symbol: 'MLS',
        icon: '⚽',
        color: '#ed1c24',
        initialPrice: 0.5,
        description: 'Official currency for MLS operations'
    },
    tennis: {
        id: 'tennis_coin',
        name: 'Tennis Coin',
        symbol: 'ATP',
        icon: '🎾',
        color: '#00a651',
        initialPrice: 0.5,
        description: 'Official currency for ATP operations'
    }
};

// Leagues - Progression system
const LEAGUES = {
    c: { id: 'c', name: 'C League', tier: 1, levelRequired: 1, color: '#9ca3af' },
    b: { id: 'b', name: 'B League', tier: 2, levelRequired: 5, color: '#6b7280' },
    a: { id: 'a', name: 'A League', tier: 3, levelRequired: 10, color: '#4b5563' },
    cc: { id: 'cc', name: 'CC League', tier: 4, levelRequired: 15, color: '#cd7f32' },
    bb: { id: 'bb', name: 'BB League', tier: 5, levelRequired: 20, color: '#c0c0c0' },
    aa: { id: 'aa', name: 'AA League', tier: 6, levelRequired: 25, color: '#ffd700' },
    aaa: { id: 'aaa', name: 'AAA League', tier: 7, levelRequired: 30, color: '#00ff00' },
    minor: { id: 'minor', name: 'Minor League', tier: 8, levelRequired: 40, color: '#00bfff' },
    major: { id: 'major', name: 'Major League', tier: 9, levelRequired: 50, color: '#ff0000' }
};

// Player Stats Base - All players start equal
const BASE_PLAYER_STATS = {
    speed: 50,
    accuracy: 50,
    strength: 50,
    stamina: 50,
    level: 1,
    experience: 0,
    league: 'c',
    rarity: 'common'
};

// Rarities for players
const PLAYER_RARITIES = {
    common: { name: 'Common', color: '#9ca3af', multiplier: 1.0, mintCost: 100 },
    uncommon: { name: 'Uncommon', color: '#10b981', multiplier: 1.2, mintCost: 250 },
    rare: { name: 'Rare', color: '#3b82f6', multiplier: 1.5, mintCost: 500 },
    epic: { name: 'Epic', color: '#8b5cf6', multiplier: 2.0, mintCost: 1000 },
    legendary: { name: 'Legendary', color: '#fbbf24', multiplier: 3.0, mintCost: 2500 }
};

// Training costs per stat upgrade (in sport coins)
const TRAINING_COSTS = {
    speed: 10,
    accuracy: 10,
    strength: 10,
    stamina: 10
};

// Experience required per level
const EXPERIENCE_PER_LEVEL = (level) => level * 100;

// Sports Categories
const SPORTS_CATEGORIES = {
    nfl: {
        id: 'nfl',
        name: 'NFL',
        fullName: 'National Football League',
        icon: '🏈',
        color: '#013369',
        coin: 'football',
        positions: ['Quarterback', 'Running Back', 'Wide Receiver', 'Linebacker', 'Defensive End'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    },
    mlb: {
        id: 'mlb',
        name: 'MLB',
        fullName: 'Major League Baseball',
        icon: '⚾',
        color: '#cc0000',
        coin: 'baseball',
        positions: ['Pitcher', 'Catcher', 'First Base', 'Outfield', 'Shortstop'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    },
    nhl: {
        id: 'nhl',
        name: 'NHL',
        fullName: 'National Hockey League',
        icon: '🏒',
        color: '#0066cc',
        coin: 'hockey',
        positions: ['Center', 'Winger', 'Defenseman', 'Goalie'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    },
    ufc: {
        id: 'ufc',
        name: 'UFC',
        fullName: 'Ultimate Fighting Championship',
        icon: '🥊',
        color: '#d20a0a',
        coin: 'mma',
        positions: ['Lightweight', 'Welterweight', 'Middleweight', 'Heavyweight'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    },
    nba: {
        id: 'nba',
        name: 'NBA',
        fullName: 'National Basketball Association',
        icon: '🏀',
        color: '#ff6600',
        coin: 'basketball',
        positions: ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    },
    mls: {
        id: 'mls',
        name: 'MLS',
        fullName: 'Major League Soccer',
        icon: '⚽',
        color: '#ed1c24',
        coin: 'soccer',
        positions: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Striker'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    },
    atp: {
        id: 'atp',
        name: 'ATP',
        fullName: 'Association of Tennis Professionals',
        icon: '🎾',
        color: '#00a651',
        coin: 'tennis',
        positions: ['Singles', 'Doubles'],
        stats: ['speed', 'accuracy', 'strength', 'stamina']
    }
};

// Arena Types
const ARENA_TYPES = {
    practice_field: {
        id: 'practice_field',
        name: 'Practice Field',
        tier: 1,
        buildCost: { wood_t1: 50, stone_t1: 30 },
        coinCost: 100,
        trainingBonus: 1.0,
        maxPlayers: 5,
        description: 'Basic training facility'
    },
    training_complex: {
        id: 'training_complex',
        name: 'Training Complex',
        tier: 2,
        buildCost: { wood_t1: 100, stone_t1: 80, metals_t1: 40 },
        coinCost: 200,
        trainingBonus: 1.2,
        maxPlayers: 10,
        description: 'Advanced training facility with equipment'
    },
    sports_arena: {
        id: 'sports_arena',
        name: 'Sports Arena',
        tier: 3,
        buildCost: { wood_t1: 200, stone_t1: 150, metals_t1: 80, cloth_t1: 50 },
        coinCost: 300,
        trainingBonus: 1.5,
        maxPlayers: 20,
        description: 'Professional arena for training and matches'
    },
    amphitheater: {
        id: 'amphitheater',
        name: 'Amphitheater',
        tier: 4,
        buildCost: { wood_t1: 300, stone_t1: 250, metals_t1: 150, cloth_t1: 100, electricity_t1: 50 },
        coinCost: 500,
        trainingBonus: 2.0,
        maxPlayers: 50,
        description: 'Massive stadium for major league games'
    },
    franchise_stadium: {
        id: 'franchise_stadium',
        name: 'Franchise Stadium',
        tier: 5,
        buildCost: { wood_t1: 500, stone_t1: 400, metals_t1: 300, cloth_t1: 200, electricity_t1: 150, leather_t1: 100 },
        coinCost: 800,
        trainingBonus: 3.0,
        maxPlayers: 100,
        requiresMajorLeague: false,
        description: 'Ultimate facility for major league franchise'
    }
};

// Equipment that can be crafted and sold
const EQUIPMENT_TYPES = {
    // NFL Equipment
    nfl_helmet: {
        id: 'nfl_helmet',
        name: 'Football Helmet',
        sport: 'nfl',
        tier: 1,
        craftCost: { leather: 50, metals: 30 },
        statBonus: { strength: 2, stamina: 1 },
        durability: 100,
        sellPrice: 50,
        description: 'Protective helmet for football players'
    },
    nfl_pads: {
        id: 'nfl_pads',
        name: 'Shoulder Pads',
        sport: 'nfl',
        tier: 2,
        craftCost: { leather: 80, cloth: 50, metals: 20 },
        statBonus: { strength: 3, stamina: 2 },
        durability: 100,
        sellPrice: 80,
        description: 'High-quality shoulder protection'
    },
    
    // MLB Equipment
    mlb_bat: {
        id: 'mlb_bat',
        name: 'Baseball Bat',
        sport: 'mlb',
        tier: 1,
        craftCost: { wood: 100 },
        statBonus: { strength: 3, accuracy: 1 },
        durability: 100,
        sellPrice: 50,
        description: 'Professional grade baseball bat'
    },
    mlb_glove: {
        id: 'mlb_glove',
        name: 'Baseball Glove',
        sport: 'mlb',
        tier: 2,
        craftCost: { leather: 100, cloth: 30 },
        statBonus: { accuracy: 3, speed: 1 },
        durability: 100,
        sellPrice: 70,
        description: 'Premium leather baseball glove'
    },
    
    // NHL Equipment
    nhl_stick: {
        id: 'nhl_stick',
        name: 'Hockey Stick',
        sport: 'nhl',
        tier: 1,
        craftCost: { wood: 80, metals: 20 },
        statBonus: { accuracy: 2, speed: 1 },
        durability: 100,
        sellPrice: 60,
        description: 'Carbon fiber hockey stick'
    },
    nhl_skates: {
        id: 'nhl_skates',
        name: 'Ice Skates',
        sport: 'nhl',
        tier: 2,
        craftCost: { leather: 70, metals: 50 },
        statBonus: { speed: 4 },
        durability: 100,
        sellPrice: 90,
        description: 'Professional ice hockey skates'
    },
    
    // UFC Equipment
    ufc_gloves: {
        id: 'ufc_gloves',
        name: 'MMA Gloves',
        sport: 'ufc',
        tier: 1,
        craftCost: { leather: 60, cloth: 20 },
        statBonus: { strength: 2, speed: 1 },
        durability: 100,
        sellPrice: 50,
        description: 'Professional MMA fighting gloves'
    },
    ufc_wraps: {
        id: 'ufc_wraps',
        name: 'Hand Wraps',
        sport: 'ufc',
        tier: 1,
        craftCost: { cloth: 50 },
        statBonus: { strength: 1, stamina: 1 },
        durability: 100,
        sellPrice: 30,
        description: 'Protective hand wraps'
    },
    
    // NBA Equipment
    nba_shoes: {
        id: 'nba_shoes',
        name: 'Basketball Shoes',
        sport: 'nba',
        tier: 2,
        craftCost: { leather: 80, cloth: 40 },
        statBonus: { speed: 3, stamina: 1 },
        durability: 100,
        sellPrice: 85,
        description: 'High-performance basketball shoes'
    },
    nba_jersey: {
        id: 'nba_jersey',
        name: 'Basketball Jersey',
        sport: 'nba',
        tier: 1,
        craftCost: { cloth: 60 },
        statBonus: { stamina: 2 },
        durability: 100,
        sellPrice: 40,
        description: 'Professional basketball jersey'
    },
    
    // MLS Equipment
    mls_cleats: {
        id: 'mls_cleats',
        name: 'Soccer Cleats',
        sport: 'mls',
        tier: 2,
        craftCost: { leather: 75, cloth: 35 },
        statBonus: { speed: 3, accuracy: 1 },
        durability: 100,
        sellPrice: 80,
        description: 'Professional soccer cleats for optimal performance'
    },
    mls_ball: {
        id: 'mls_ball',
        name: 'Soccer Ball',
        sport: 'mls',
        tier: 1,
        craftCost: { leather: 50, cloth: 30 },
        statBonus: { accuracy: 2, speed: 1 },
        durability: 100,
        sellPrice: 55,
        description: 'Official match-grade soccer ball'
    },
    mls_jersey: {
        id: 'mls_jersey',
        name: 'Soccer Jersey',
        sport: 'mls',
        tier: 1,
        craftCost: { cloth: 65 },
        statBonus: { stamina: 2 },
        durability: 100,
        sellPrice: 45,
        description: 'Professional soccer jersey'
    }
};

// Fake Team Names (for major league franchises)
const TEAM_NAMES = {
    nfl: [
        'Thunder Bolts', 'Steel Warriors', 'Desert Hawks', 'Mountain Lions',
        'Ocean Titans', 'Storm Riders', 'Fire Dragons', 'Ice Wolves'
    ],
    mlb: [
        'Galaxy Stars', 'Thunder Bats', 'Lightning Strikers', 'Diamond Kings',
        'Royal Slammers', 'Phoenix Flames', 'Cyber Sluggers', 'Neon Knights'
    ],
    nhl: [
        'Arctic Hunters', 'Frost Giants', 'Ice Breakers', 'Polar Bears',
        'Northern Lights', 'Winter Warriors', 'Blizzard Beasts', 'Frozen Falcons'
    ],
    ufc: [
        'Titan Fighters', 'Iron Fists', 'Shadow Strikers', 'Thunder Punch',
        'Lightning Kicks', 'Steel Warriors', 'Dragon Force', 'Viper Squad'
    ],
    nba: [
        'Sky Dunkers', 'Hoop Masters', 'Court Kings', 'Rim Rattlers',
        'Net Ninjas', 'Slam Dynasty', 'Bounce Brigade', 'Air Commanders'
    ],
    mls: [
        'United FC', 'Galaxy Strikers', 'Thunder United', 'Sporting Hawks',
        'FC Dynamo', 'Real Titans', 'Athletic Warriors', 'City Rovers'
    ]
};

// Coach Types (for major league teams)
const COACH_TYPES = {
    rookie: {
        id: 'rookie',
        name: 'Rookie Coach',
        hireCost: 5000,
        bonus: 1.1,
        description: 'Entry level coach with basic training'
    },
    veteran: {
        id: 'veteran',
        name: 'Veteran Coach',
        hireCost: 15000,
        bonus: 1.3,
        description: 'Experienced coach with proven track record'
    },
    legendary: {
        id: 'legendary',
        name: 'Legendary Coach',
        hireCost: 50000,
        bonus: 1.5,
        description: 'Hall of fame coach with championship experience'
    }
};

// Staking Periods
const STAKING_PERIODS = {
    short: { id: 'short', days: 7, apy: 5, name: '7 Days (5% APY)' },
    medium: { id: 'medium', days: 30, apy: 12, name: '30 Days (12% APY)' },
    long: { id: 'long', days: 90, apy: 25, name: '90 Days (25% APY)' },
    extended: { id: 'extended', days: 180, apy: 40, name: '180 Days (40% APY)' }
};

// Match Prize Pools (by league)
const PRIZE_POOLS = {
    c: 50,
    b: 100,
    a: 200,
    cc: 400,
    bb: 800,
    aa: 1500,
    aaa: 3000,
    minor: 7500,
    major: 20000
};

// Milestone Bonuses
const MILESTONE_BONUSES = {
    first_win: { bonus: 100, description: 'First match victory' },
    level_10: { bonus: 500, description: 'Reach level 10' },
    level_25: { bonus: 1500, description: 'Reach level 25' },
    level_50: { bonus: 5000, description: 'Reach level 50' },
    minor_league: { bonus: 10000, description: 'Join Minor League' },
    major_league: { bonus: 50000, description: 'Join Major League' },
    perfect_stats: { bonus: 25000, description: 'All stats maxed to 100' }
};

// Match Registration Fees (by league)
const MATCH_FEES = {
    c: 50,
    b: 100,
    a: 200,
    cc: 400,
    bb: 800,
    aa: 1500,
    aaa: 3000,
    minor: 7500,
    major: 20000
};

// Experience rewards from matches (much higher than training)
const MATCH_EXPERIENCE = {
    win: 100,
    loss: 50,
    draw: 75
};

// Ticket Prices
const TICKET_PRICES = {
    single_game: 10, // Per game ticket
    season_pass: 500 // Access to all games for 30 days
};

// Schedule - Games run at specific times
const GAME_SCHEDULE = {
    // Daily time slots (24-hour format)
    daily_slots: [
        { hour: 6, minute: 0, name: 'Morning Match' },
        { hour: 12, minute: 0, name: 'Midday Match' },
        { hour: 18, minute: 0, name: 'Evening Match' },
        { hour: 21, minute: 0, name: 'Prime Time Match' }
    ],
    // Registration opens X minutes before match
    registration_window: 30, // 30 minutes before
    // Betting closes X minutes before match
    betting_closes: 5 // 5 minutes before
};


// TV Rights NFTs - Broadcasting rights for matches, leagues, or seasons
// Example: { id, type: 'match'|'league'|'season', ownerId, targetId, revenueShare, expiresAt }
const TV_RIGHTS_NFTS = [];

// Betting Odds Multipliers
const BETTING_ODDS = {
    heavy_favorite: 1.2,  // Much stronger player
    favorite: 1.5,        // Stronger player
    even_match: 2.0,      // Equal players
    underdog: 3.0,        // Weaker player
    heavy_underdog: 5.0   // Much weaker player
};

// Export all data
if (typeof window !== 'undefined') {
    window.SPORT_COINS = SPORT_COINS;
    window.LEAGUES = LEAGUES;
    window.BASE_PLAYER_STATS = BASE_PLAYER_STATS;
    window.PLAYER_RARITIES = PLAYER_RARITIES;
    window.TRAINING_COSTS = TRAINING_COSTS;
    window.EXPERIENCE_PER_LEVEL = EXPERIENCE_PER_LEVEL;
    window.SPORTS_CATEGORIES = SPORTS_CATEGORIES;
    window.ARENA_TYPES = ARENA_TYPES;
    window.EQUIPMENT_TYPES = EQUIPMENT_TYPES;
    window.TEAM_NAMES = TEAM_NAMES;
    window.COACH_TYPES = COACH_TYPES;
    window.STAKING_PERIODS = STAKING_PERIODS;
    window.PRIZE_POOLS = PRIZE_POOLS;
    window.MILESTONE_BONUSES = MILESTONE_BONUSES;
    window.MATCH_FEES = MATCH_FEES;
    window.MATCH_EXPERIENCE = MATCH_EXPERIENCE;
    window.TICKET_PRICES = TICKET_PRICES;
    window.GAME_SCHEDULE = GAME_SCHEDULE;
    window.BETTING_ODDS = BETTING_ODDS;
    window.TV_RIGHTS_NFTS = TV_RIGHTS_NFTS;
}
