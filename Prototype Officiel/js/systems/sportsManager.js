/**
 * SPORTS MANAGER SYSTEM
 * Handles all sports-related functionality: players, training, arenas, staking, teams
 */

class SportsManager {
    constructor() {
        this.currentUser = null;
        this.selectedSport = null;
        this.selectedPlayer = null;
        
        // Initialize when account manager loads user
        if (typeof accountManager !== 'undefined') {
            window.addEventListener('accountUpdate', () => {
                this.currentUser = accountManager.currentUser;
                this.initializeSportsData();
            });
        }
    }

    /**
     * Mint a TV Rights NFT (match, league, or season)
     * @param {Object} options - { type: 'match'|'league'|'season', targetId, revenueShare, expiresAt }
     */
    mintTVRightsNFT(options) {
        if (!this.currentUser) throw new Error('No user logged in');
        const id = `tvrights_${options.type}_${options.targetId}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        const nft = {
            id,
            type: options.type,
            targetId: options.targetId, // matchId, leagueId, or 'season'
            ownerId: this.currentUser.id,
            revenueShare: options.revenueShare || 0.1, // default 10%
            expiresAt: options.expiresAt || null,
            mintedAt: Date.now()
        };
        // Add to global and user arrays
        if (typeof TV_RIGHTS_NFTS !== 'undefined') TV_RIGHTS_NFTS.push(nft);
        if (!Array.isArray(this.currentUser.sports.tvRights)) this.currentUser.sports.tvRights = [];
        this.currentUser.sports.tvRights.push(nft);
        if (typeof accountManager !== 'undefined') accountManager.saveUsers();
        return nft;
    }

    /**
     * Transfer a TV Rights NFT to another user
     */
    transferTVRightsNFT(nftId, toUserId) {
        if (!this.currentUser) throw new Error('No user logged in');
        // Remove from current user
        const idx = this.currentUser.sports.tvRights.findIndex(nft => nft.id === nftId);
        if (idx === -1) throw new Error('NFT not owned');
        const nft = this.currentUser.sports.tvRights.splice(idx, 1)[0];
        nft.ownerId = toUserId;
        // Add to new user
        const user = accountManager.users.find(u => u.id === toUserId);
        if (!user) throw new Error('Recipient user not found');
        if (!user.sports) user.sports = {};
        if (!Array.isArray(user.sports.tvRights)) user.sports.tvRights = [];
        user.sports.tvRights.push(nft);
        if (typeof accountManager !== 'undefined') accountManager.saveUsers();
        return nft;
    }

    /**
     * Check if a user owns TV Rights for a match, league, or season
     */
    getTVRightsOwner(type, targetId) {
        if (typeof TV_RIGHTS_NFTS === 'undefined') return null;
        // Find NFT with type and targetId, not expired
        const now = Date.now();
        return TV_RIGHTS_NFTS.find(nft => nft.type === type && nft.targetId === targetId && (!nft.expiresAt || nft.expiresAt > now));
    }

    /**
     * Distribute revenue to TV Rights holder
     */
    distributeTVRightsRevenue(type, targetId, amount) {
        const nft = this.getTVRightsOwner(type, targetId);
        if (!nft) return false;
        const user = accountManager.users.find(u => u.id === nft.ownerId);
        if (!user || !user.sports) return false;
        // Add revenue to user (as coins for now)
        if (!user.sports.tvRightsRevenue) user.sports.tvRightsRevenue = 0;
        user.sports.tvRightsRevenue += amount * (nft.revenueShare || 0.1);
        if (typeof accountManager !== 'undefined') accountManager.saveUsers();
        return true;
    }

    /**
     * Initialize sports data for user if not exists
     */
    initializeSportsData() {
        if (!this.currentUser) return;
        
        if (!this.currentUser.sports) {
            this.currentUser.sports = {
                // Sport coins balances
                coins: {
                    hockey: 1000,
                    basketball: 1000,
                    football: 1000,
                    baseball: 1000,
                    mma: 1000,
                    soccer: 1000,
                    tennis: 1000
                },
                // Owned sports lands
                sportsLands: [],
                // Player NFTs by sport
                players: {
                    nfl: [],
                    mlb: [],
                    nhl: [],
                    ufc: [],
                    nba: [],
                    mls: [],
                    atp: []
                },
                // Arenas owned
                arenas: [],
                // Teams owned
                teams: [],
                // Equipment inventory
                equipment: [],
                // Staking positions
                stakes: [],
                // Trading history
                trades: [],
                // Achievements
                achievements: [],
                // Season tickets
                seasonTickets: [],
                // Game tickets
                gameTickets: [],
                // Active bets
                bets: [],
                // Scheduled matches
                scheduledMatches: [],
                // Match history
                matchHistory: [],
                // TV Rights NFTs owned by user
                tvRights: []
            };
            
            if (typeof accountManager !== 'undefined') {
                accountManager.saveUsers();
            }
        }
        
        // Ensure all coins are initialized (for existing users)
        if (!this.currentUser.sports.coins.soccer) {
            this.currentUser.sports.coins.soccer = 1000;
        }
        if (!this.currentUser.sports.coins.tennis) {
            this.currentUser.sports.coins.tennis = 1000;
        }
        if (!this.currentUser.sports.players.mls) {
            this.currentUser.sports.players.mls = [];
        }
        if (!this.currentUser.sports.players.atp) {
            this.currentUser.sports.players.atp = [];
        }
    }

    /**
     * Mint a sports land NFT
     */
    mintSportsLand(locationId, sportType) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const location = MAP_LOCATIONS[locationId];
        if (!location || location.type !== 'sports_land') {
            throw new Error('Invalid sports location');
        }

        // Check if user has resources
        const hasResources = this.checkResources(location.requiredResources);
        if (!hasResources) {
            throw new Error('Insufficient resources to mint sports land');
        }

        // Deduct resources
        this.deductResources(location.requiredResources);

        // Create sports land NFT
        const sportsLand = {
            id: `sportsland_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            locationId: locationId,
            locationName: location.name,
            sportType: sportType, // User chooses which sport
            mintedAt: Date.now(),
            arenas: [],
            totalRevenue: 0
        };

        this.currentUser.sports.sportsLands.push(sportsLand);
        
        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return sportsLand;
    }

    /**
     * Mint a player NFT
     */
    mintPlayer(sportCategory, position, rarity = 'common') {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const sport = SPORTS_CATEGORIES[sportCategory];
        if (!sport) {
            throw new Error('Invalid sport category');
        }

        const rarityData = PLAYER_RARITIES[rarity];
        if (!rarityData) {
            throw new Error('Invalid rarity');
        }

        // Check coin balance
        const coinType = sport.coin;
        if (this.currentUser.sports.coins[coinType] < rarityData.mintCost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${rarityData.mintCost}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= rarityData.mintCost;

        // Generate random name
        const firstName = this.generateRandomName();
        const lastName = this.generateRandomLastName();

        // Create player NFT
        const player = {
            id: `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: `${firstName} ${lastName}`,
            sport: sportCategory,
            position: position,
            rarity: rarity,
            stats: { ...BASE_PLAYER_STATS, rarity: rarity },
            equipment: [],
            mintedAt: Date.now(),
            totalEarnings: 0,
            matchesWon: 0,
            matchesLost: 0,
            milestonesCompleted: [],
            currentArena: null,
            isStaked: false
        };

        this.currentUser.sports.players[sportCategory].push(player);
        
        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return player;
    }

    /**
     * Mint a player from a template
     */
    mintPlayerWithTemplate(sportCategory, template) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const sport = SPORTS_CATEGORIES[sportCategory];
        if (!sport) {
            throw new Error('Invalid sport category');
        }

        // Check coin balance
        const coinType = sport.coin;
        if (this.currentUser.sports.coins[coinType] < template.price) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${template.price}, have ${this.currentUser.sports.coins[coinType]}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= template.price;

        // Generate random name
        const firstName = this.generateRandomName();
        const lastName = this.generateRandomLastName();

        // Create player NFT with template skills
        const player = {
            id: `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: `${firstName} ${lastName}`,
            sport: sportCategory,
            position: template.position,
            skills: {
                endurance: template.endurance,
                strength: template.strength,
                precision: template.precision,
                speed: template.speed
            },
            equipment: [],
            mintedAt: Date.now(),
            totalEarnings: 0,
            matchesWon: 0,
            matchesLost: 0,
            milestonesCompleted: [],
            currentArena: null,
            isStaked: false
        };

        this.currentUser.sports.players[sportCategory].push(player);
        
        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return player;
    }

    /**
     * Train a player skill (new system)
     */
    trainPlayerSkill(playerId, skillType) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const player = this.findPlayer(playerId);
        if (!player) {
            throw new Error('Player not found');
        }

        if (!player.skills) {
            player.skills = { endurance: 50, strength: 50, precision: 50, speed: 50 };
        }

        if (player.isStaked) {
            throw new Error('Cannot train staked player');
        }

        // Check if skill can be improved
        if (player.skills[skillType] >= 100) {
            throw new Error('Skill already at maximum');
        }

        // Get training cost
        const trainingCost = 50;
        const sport = SPORTS_CATEGORIES[player.sport];
        const coinType = sport.coin;

        if (this.currentUser.sports.coins[coinType] < trainingCost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${trainingCost}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= trainingCost;

        // Improve skill (increase by 5 points)
        player.skills[skillType] = Math.min(100, player.skills[skillType] + 5);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return player;
    }

    /**
     * Train a player (improve stats)
     */
    trainPlayer(playerId, statType) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const player = this.findPlayer(playerId);
        if (!player) {
            throw new Error('Player not found');
        }

        if (player.isStaked) {
            throw new Error('Cannot train staked player');
        }

        // Check if stat can be improved
        if (player.stats[statType] >= 100) {
            throw new Error('Stat already at maximum');
        }

        // Get training cost
        const cost = TRAINING_COSTS[statType];
        const sport = SPORTS_CATEGORIES[player.sport];
        const coinType = sport.coin;

        if (this.currentUser.sports.coins[coinType] < cost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${cost}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= cost;

        // Improve stat
        player.stats[statType] += 1;

        // Add experience
        player.stats.experience += 10;

        // Check for level up
        this.checkLevelUp(player);

        // Check for milestones
        this.checkMilestones(player);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return player;
    }

    /**
     * Check if player should level up
     */
    checkLevelUp(player) {
        const expNeeded = EXPERIENCE_PER_LEVEL(player.stats.level);
        
        if (player.stats.experience >= expNeeded) {
            player.stats.level += 1;
            player.stats.experience = 0;

            // Check for league promotion
            this.checkLeaguePromotion(player);

            return true;
        }
        
        return false;
    }

    /**
     * Check if player qualifies for higher league
     */
    checkLeaguePromotion(player) {
        const currentLeague = LEAGUES[player.stats.league];
        
        // Find next league
        for (const [leagueId, league] of Object.entries(LEAGUES)) {
            if (league.tier === currentLeague.tier + 1 && player.stats.level >= league.levelRequired) {
                player.stats.league = leagueId;
                
                // Award promotion bonus
                const bonus = PRIZE_POOLS[leagueId];
                const sport = SPORTS_CATEGORIES[player.sport];
                const coinType = sport.coin;
                this.currentUser.sports.coins[coinType] += bonus;
                
                return true;
            }
        }
        
        return false;
    }

    /**
     * Check and award milestones
     */
    checkMilestones(player) {
        const awarded = [];

        // Check level milestones
        if (player.stats.level === 10 && !player.milestonesCompleted.includes('level_10')) {
            this.awardMilestone(player, 'level_10');
            awarded.push('level_10');
        }
        if (player.stats.level === 25 && !player.milestonesCompleted.includes('level_25')) {
            this.awardMilestone(player, 'level_25');
            awarded.push('level_25');
        }
        if (player.stats.level === 50 && !player.milestonesCompleted.includes('level_50')) {
            this.awardMilestone(player, 'level_50');
            awarded.push('level_50');
        }

        // Check league milestones
        if (player.stats.league === 'minor' && !player.milestonesCompleted.includes('minor_league')) {
            this.awardMilestone(player, 'minor_league');
            awarded.push('minor_league');
        }
        if (player.stats.league === 'major' && !player.milestonesCompleted.includes('major_league')) {
            this.awardMilestone(player, 'major_league');
            awarded.push('major_league');
        }

        // Check perfect stats
        if (player.stats.speed === 100 && player.stats.accuracy === 100 && 
            player.stats.strength === 100 && player.stats.stamina === 100 &&
            !player.milestonesCompleted.includes('perfect_stats')) {
            this.awardMilestone(player, 'perfect_stats');
            awarded.push('perfect_stats');
        }

        return awarded;
    }

    /**
     * Award milestone bonus
     */
    awardMilestone(player, milestoneId) {
        const milestone = MILESTONE_BONUSES[milestoneId];
        if (!milestone) return;

        player.milestonesCompleted.push(milestoneId);
        
        const sport = SPORTS_CATEGORIES[player.sport];
        const coinType = sport.coin;
        this.currentUser.sports.coins[coinType] += milestone.bonus;
        player.totalEarnings += milestone.bonus;

        // Add to achievements
        this.currentUser.sports.achievements.push({
            playerId: player.id,
            milestone: milestoneId,
            bonus: milestone.bonus,
            timestamp: Date.now()
        });
    }

    /**
     * Build an arena on a sports land
     */
    buildArena(sportsLandId, arenaType) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const sportsLand = this.currentUser.sports.sportsLands.find(sl => sl.id === sportsLandId);
        if (!sportsLand) {
            throw new Error('Sports land not found');
        }

        const arenaData = ARENA_TYPES[arenaType];
        if (!arenaData) {
            throw new Error('Invalid arena type');
        }

        // Check resources
        const hasResources = this.checkResources(arenaData.buildCost);
        if (!hasResources) {
            throw new Error('Insufficient resources to build arena');
        }

        // Check coins
        const sport = SPORTS_CATEGORIES[sportsLand.sportType];
        const coinType = sport.coin;
        if (this.currentUser.sports.coins[coinType] < arenaData.coinCost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${arenaData.coinCost}`);
        }

        // Deduct resources and coins
        this.deductResources(arenaData.buildCost);
        this.currentUser.sports.coins[coinType] -= arenaData.coinCost;

        // Create arena with revenue generation
        const revenuePerHour = arenaData.tier * 10; // Tier 1 = 10/hr, Tier 2 = 20/hr, etc.
        const arena = {
            id: `arena_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: arenaType,
            name: arenaData.name,
            sportsLandId: sportsLandId,
            sport: sportsLand.sportType,
            builtAt: Date.now(),
            assignedPlayers: [],
            totalRevenue: 0,
            isStaked: true, // Automatically stake to generate revenue
            stakedAt: Date.now(),
            revenuePerHour: revenuePerHour,
            lastCollected: Date.now()
        };

        this.currentUser.sports.arenas.push(arena);
        sportsLand.arenas.push(arena.id);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return arena;
    }

    /**
     * Collect arena revenue
     */
    collectArenaRevenue(arenaId) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const arena = this.currentUser.sports.arenas.find(a => a.id === arenaId);
        if (!arena) {
            throw new Error('Arena not found');
        }

        // Calculate accumulated revenue
        const hoursSinceCollected = arena.lastCollected ? (Date.now() - arena.lastCollected) / (1000 * 60 * 60) : 0;
        const revenuePerHour = arena.revenuePerHour || 10;
        const accumulatedRevenue = Math.floor(hoursSinceCollected * revenuePerHour);

        if (accumulatedRevenue === 0) {
            throw new Error('No revenue to collect yet');
        }

        // Find the sports land to determine coin type
        const sportsLand = this.currentUser.sports.sportsLands.find(sl => sl.id === arena.sportsLandId);
        if (!sportsLand) {
            throw new Error('Sports land not found');
        }

        const sport = SPORTS_CATEGORIES[sportsLand.sportType];
        const coinType = sport.coin;

        // Add revenue to coins
        this.currentUser.sports.coins[coinType] = (this.currentUser.sports.coins[coinType] || 0) + accumulatedRevenue;
        
        // Update arena
        arena.totalRevenue += accumulatedRevenue;
        arena.lastCollected = Date.now();

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return {
            amount: accumulatedRevenue,
            coinSymbol: SPORT_COINS[coinType].symbol
        };
    }

    /**
     * Stake tokens (lock for period to earn dividends)
     */
    stakeTokens(coinType, amount, period) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const periodData = STAKING_PERIODS[period];
        if (!periodData) {
            throw new Error('Invalid staking period');
        }

        if (this.currentUser.sports.coins[coinType] < amount) {
            throw new Error('Insufficient coins to stake');
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= amount;

        // Create stake
        const stake = {
            id: `stake_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            coinType: coinType,
            amount: amount,
            period: period,
            apy: periodData.apy,
            startDate: Date.now(),
            endDate: Date.now() + (periodData.days * 24 * 60 * 60 * 1000),
            claimed: false
        };

        this.currentUser.sports.stakes.push(stake);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return stake;
    }

    /**
     * Claim staking rewards
     */
    claimStake(stakeId) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const stake = this.currentUser.sports.stakes.find(s => s.id === stakeId);
        if (!stake) {
            throw new Error('Stake not found');
        }

        if (stake.claimed) {
            throw new Error('Stake already claimed');
        }

        if (Date.now() < stake.endDate) {
            throw new Error('Staking period not yet complete');
        }

        // Calculate rewards
        const periodData = STAKING_PERIODS[stake.period];
        const daysStaked = periodData.days;
        const reward = stake.amount * (stake.apy / 100) * (daysStaked / 365);

        // Return principal + rewards
        const totalReturn = stake.amount + reward;
        this.currentUser.sports.coins[stake.coinType] += totalReturn;

        stake.claimed = true;
        stake.claimedAt = Date.now();
        stake.reward = reward;

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return { principal: stake.amount, reward: reward, total: totalReturn };
    }

    /**
     * Craft equipment
     */
    craftEquipment(equipmentId) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const equipmentData = EQUIPMENT_TYPES[equipmentId];
        if (!equipmentData) {
            throw new Error('Invalid equipment type');
        }

        // Check resources
        const hasResources = this.checkResources(equipmentData.craftCost);
        if (!hasResources) {
            throw new Error('Insufficient resources to craft equipment');
        }

        // Deduct resources
        this.deductResources(equipmentData.craftCost);

        // Create equipment
        const equipment = {
            id: `equip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: equipmentId,
            name: equipmentData.name,
            sport: equipmentData.sport,
            durability: equipmentData.durability,
            maxDurability: equipmentData.durability,
            craftedAt: Date.now(),
            equippedTo: null
        };

        this.currentUser.sports.equipment.push(equipment);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return equipment;
    }

    /**
     * Equip item to player
     */
    equipToPlayer(equipmentId, playerId) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const equipment = this.currentUser.sports.equipment.find(e => e.id === equipmentId);
        if (!equipment) {
            throw new Error('Equipment not found');
        }

        const player = this.findPlayer(playerId);
        if (!player) {
            throw new Error('Player not found');
        }

        if (equipment.sport !== player.sport) {
            throw new Error('Equipment not compatible with player sport');
        }

        if (equipment.equippedTo) {
            throw new Error('Equipment already equipped');
        }

        // Equip
        equipment.equippedTo = playerId;
        player.equipment.push(equipmentId);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return true;
    }

    /**
     * Trade player (list for sale)
     */
    listPlayerForSale(playerId, price) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const player = this.findPlayer(playerId);
        if (!player) {
            throw new Error('Player not found');
        }

        if (player.isStaked) {
            throw new Error('Cannot trade staked player');
        }

        player.forSale = true;
        player.salePrice = price;
        player.listedAt = Date.now();

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return player;
    }

    /**
     * Create a major league team
     */
    createTeam(sportCategory, teamName, franchiseType) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const sport = SPORTS_CATEGORIES[sportCategory];
        if (!sport) {
            throw new Error('Invalid sport category');
        }

        // Check if user has franchise stadium
        const hasFranchiseStadium = this.currentUser.sports.arenas.some(
            arena => arena.type === 'franchise_stadium' && arena.sport === sportCategory
        );

        if (!hasFranchiseStadium) {
            throw new Error('Requires Franchise Stadium to create team');
        }

        // Create team
        const team = {
            id: `team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: teamName,
            sport: sportCategory,
            createdAt: Date.now(),
            roster: [],
            coach: null,
            wins: 0,
            losses: 0,
            championships: 0,
            totalRevenue: 0,
            expenses: 0
        };

        this.currentUser.sports.teams.push(team);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return team;
    }

    /**
     * Hire coach for team
     */
    hireCoach(teamId, coachType) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const team = this.currentUser.sports.teams.find(t => t.id === teamId);
        if (!team) {
            throw new Error('Team not found');
        }

        const coachData = COACH_TYPES[coachType];
        if (!coachData) {
            throw new Error('Invalid coach type');
        }

        const sport = SPORTS_CATEGORIES[team.sport];
        const coinType = sport.coin;

        if (this.currentUser.sports.coins[coinType] < coachData.hireCost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${coachData.hireCost}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= coachData.hireCost;

        // Hire coach
        team.coach = {
            type: coachType,
            name: this.generateCoachName(),
            hiredAt: Date.now(),
            bonus: coachData.bonus
        };

        team.expenses += coachData.hireCost;

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return team;
    }

    /**
     * Helper: Find player by ID across all sports
     */
    findPlayer(playerId) {
        for (const sport in this.currentUser.sports.players) {
            const player = this.currentUser.sports.players[sport].find(p => p.id === playerId);
            if (player) return player;
        }
        return null;
    }

    /**
     * Helper: Check if user has required resources
     */
    checkResources(required) {
        if (!this.currentUser || !this.currentUser.resources) return false;
        
        for (const [resource, amount] of Object.entries(required)) {
            if (!this.currentUser.resources[resource] || this.currentUser.resources[resource] < amount) {
                return false;
            }
        }
        
        return true;
    }

    /**
     * Helper: Deduct resources
     */
    deductResources(required) {
        for (const [resource, amount] of Object.entries(required)) {
            this.currentUser.resources[resource] -= amount;
        }
    }

    /**
     * Helper: Generate random first name
     */
    generateRandomName() {
        const names = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn', 
                      'Cameron', 'Dakota', 'Skylar', 'Phoenix', 'River', 'Blake', 'Sage', 'Drew'];
        return names[Math.floor(Math.random() * names.length)];
    }

    /**
     * Helper: Generate random last name
     */
    generateRandomLastName() {
        const names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
                      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas'];
        return names[Math.floor(Math.random() * names.length)];
    }

    /**
     * Helper: Generate coach name
     */
    generateCoachName() {
        const firstName = this.generateRandomName();
        const lastName = this.generateRandomLastName();
        return `Coach ${firstName} ${lastName}`;
    }

    /**
     * Get player stats with equipment bonuses
     */
    getPlayerEffectiveStats(playerId) {
        const player = this.findPlayer(playerId);
        if (!player) return null;

        const stats = { ...player.stats };

        // Apply equipment bonuses
        player.equipment.forEach(equipId => {
            const equip = this.currentUser.sports.equipment.find(e => e.id === equipId);
            if (equip && equip.durability > 0) {
                const equipData = EQUIPMENT_TYPES[equip.type];
                if (equipData && equipData.statBonus) {
                    for (const [stat, bonus] of Object.entries(equipData.statBonus)) {
                        stats[stat] = Math.min(100, (stats[stat] || 0) + bonus);
                    }
                }
            }
        });

        return stats;
    }

    /**
     * Get all sports data for current user
     */
    getSportsData() {
        if (!this.currentUser || !this.currentUser.sports) {
            return {
                seasonTickets: [],
                gameTickets: []
            };
        }
        // Always return arrays for tickets
        const data = this.currentUser.sports;
        return {
            ...data,
            seasonTickets: Array.isArray(data.seasonTickets) ? data.seasonTickets : [],
            gameTickets: Array.isArray(data.gameTickets) ? data.gameTickets : []
        };
    }

    /**
     * Buy season ticket
     */
    buySeasonTicket(sportCategory) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const sport = SPORTS_CATEGORIES[sportCategory];
        if (!sport) {
            throw new Error('Invalid sport category');
        }

        const coinType = sport.coin;
        const cost = TICKET_PRICES.season_pass;

        if (this.currentUser.sports.coins[coinType] < cost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${cost}`);
        }

        // Check if already has active season ticket
        const activeTicket = this.currentUser.sports.seasonTickets.find(
            t => t.sport === sportCategory && t.expiresAt > Date.now()
        );

        if (activeTicket) {
            throw new Error('You already have an active season ticket');
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= cost;

        // Create season ticket (30 days)
        const ticket = {
            id: `season_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            sport: sportCategory,
            purchasedAt: Date.now(),
            expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000),
            gamesAttended: 0
        };

        this.currentUser.sports.seasonTickets.push(ticket);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return ticket;
    }

    /**
     * Buy single game ticket
     */
    buyGameTicket(matchId) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const match = this.findScheduledMatch(matchId);
        if (!match) {
            throw new Error('Match not found');
        }

        const sport = SPORTS_CATEGORIES[match.sport];
        const coinType = sport.coin;
        const cost = TICKET_PRICES.single_game;

        if (this.currentUser.sports.coins[coinType] < cost) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${cost}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= cost;

        // Create game ticket
        const ticket = {
            id: `ticket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            matchId: matchId,
            sport: match.sport,
            purchasedAt: Date.now()
        };

        this.currentUser.sports.gameTickets.push(ticket);

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return ticket;
    }

    /**
     * Check if user has ticket access to match
     */
    hasTicketAccess(matchId) {
        if (!this.currentUser) return false;

        const match = this.findScheduledMatch(matchId);
        if (!match) return false;

        // Check season ticket
        const seasonTicket = this.currentUser.sports.seasonTickets.find(
            t => t.sport === match.sport && t.expiresAt > Date.now()
        );
        if (seasonTicket) return true;

        // Check game ticket
        const gameTicket = this.currentUser.sports.gameTickets.find(
            t => t.matchId === matchId
        );

        return !!gameTicket;
    }

    /**
     * Register player for scheduled match
     */
    registerForMatch(playerId, matchId) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        const player = this.findPlayer(playerId);
        if (!player) {
            throw new Error('Player not found');
        }

        const match = this.findScheduledMatch(matchId);
        if (!match) {
            throw new Error('Match not found');
        }

        if (match.sport !== player.sport) {
            throw new Error('Player sport does not match');
        }

        if (match.league !== player.stats.league) {
            throw new Error('Player not in correct league for this match');
        }

        if (match.status !== 'open') {
            throw new Error('Match registration is closed');
        }

        // Check if already registered
        if (match.registeredPlayers.some(p => p.playerId === playerId)) {
            throw new Error('Player already registered');
        }

        // Check fee
        const fee = MATCH_FEES[match.league];
        const sport = SPORTS_CATEGORIES[match.sport];
        const coinType = sport.coin;

        if (this.currentUser.sports.coins[coinType] < fee) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}. Need ${fee} entry fee`);
        }

        // Deduct fee
        this.currentUser.sports.coins[coinType] -= fee;

        // Add to prize pool
        match.prizePool += fee;

        // Register player
        match.registeredPlayers.push({
            playerId: playerId,
            userId: this.currentUser.username,
            registeredAt: Date.now()
        });

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return match;
    }

    /**
     * Place bet on match
     */
    placeBet(matchId, playerId, amount) {
        if (!this.currentUser) {
            throw new Error('No user logged in');
        }

        // Must have ticket to bet
        if (!this.hasTicketAccess(matchId)) {
            throw new Error('You need a ticket to bet on this match');
        }

        const match = this.findScheduledMatch(matchId);
        if (!match) {
            throw new Error('Match not found');
        }

        if (match.status !== 'open') {
            throw new Error('Betting is closed for this match');
        }

        if (match.matchTime - Date.now() < GAME_SCHEDULE.betting_closes * 60 * 1000) {
            throw new Error('Betting closes 5 minutes before match');
        }

        if (match.registeredPlayers.length < 2) {
            throw new Error('Not enough players registered yet');
        }

        // Check if betting on registered player
        const playerInMatch = match.registeredPlayers.find(p => p.playerId === playerId);
        if (!playerInMatch) {
            throw new Error('Player not registered for this match');
        }

        const sport = SPORTS_CATEGORIES[match.sport];
        const coinType = sport.coin;

        if (this.currentUser.sports.coins[coinType] < amount) {
            throw new Error(`Insufficient ${SPORT_COINS[coinType].name}`);
        }

        // Deduct coins
        this.currentUser.sports.coins[coinType] -= amount;

        // Calculate odds
        const odds = this.calculateOdds(playerId, match);

        // Create bet
        const bet = {
            id: `bet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            matchId: matchId,
            playerId: playerId,
            amount: amount,
            odds: odds,
            potentialWin: amount * odds,
            placedAt: Date.now(),
            status: 'pending'
        };

        this.currentUser.sports.bets.push(bet);

        // Add to match bet pool
        match.totalBets += amount;

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return bet;
    }

    /**
     * Calculate betting odds
     */
    calculateOdds(playerId, match) {
        const player = this.findPlayer(playerId);
        const playerStats = this.getPlayerEffectiveStats(playerId);
        const playerTotal = playerStats.speed + playerStats.accuracy + playerStats.strength + playerStats.stamina;

        // Get opponent stats
        const opponents = match.registeredPlayers.filter(p => p.playerId !== playerId);
        if (opponents.length === 0) return BETTING_ODDS.even_match;

        const opponentId = opponents[0].playerId;
        const opponent = this.findPlayer(opponentId);
        const opponentStats = this.getPlayerEffectiveStats(opponentId);
        const opponentTotal = opponentStats.speed + opponentStats.accuracy + opponentStats.strength + opponentStats.stamina;

        const difference = playerTotal - opponentTotal;

        if (difference > 50) return BETTING_ODDS.heavy_favorite;
        if (difference > 20) return BETTING_ODDS.favorite;
        if (difference > -20) return BETTING_ODDS.even_match;
        if (difference > -50) return BETTING_ODDS.underdog;
        return BETTING_ODDS.heavy_underdog;
    }

    /**
     * Simulate match
     */
    simulateMatch(matchId) {
        const match = this.findScheduledMatch(matchId);
        if (!match) {
            throw new Error('Match not found');
        }

        if (match.status !== 'open') {
            throw new Error('Match already completed or cancelled');
        }

        // Team vs team support: if match.teams exists, use teams, else fallback to registeredPlayers
        let team1 = [], team2 = [];
        if (Array.isArray(match.teams) && match.teams.length === 2) {
            team1 = match.teams[0].playerIds;
            team2 = match.teams[1].playerIds;
        } else {
            // Fallback: 1v1 from registeredPlayers
            if (match.registeredPlayers.length < 2) {
                throw new Error('Not enough players for match');
            }
            team1 = [match.registeredPlayers[0].playerId];
            team2 = [match.registeredPlayers[1].playerId];
        }

        // Calculate team power
        const teamPower = team => team.reduce((sum, pid) => {
            const stats = this.getPlayerEffectiveStats(pid);
            return sum + stats.speed + stats.accuracy + stats.strength + stats.stamina + (Math.random() * 25);
        }, 0);
        const power1 = teamPower(team1);
        const power2 = teamPower(team2);

        // Determine winner team
        let winnerTeam, loserTeam;
        if (power1 > power2) {
            winnerTeam = team1;
            loserTeam = team2;
        } else {
            winnerTeam = team2;
            loserTeam = team1;
        }

        // Update player records and award experience
        winnerTeam.forEach(pid => {
            const p = this.findPlayer(pid);
            if (p) {
                p.matchesWon = (p.matchesWon || 0) + 1;
                p.stats.experience += MATCH_EXPERIENCE.win;
                this.checkLevelUp(p);
            }
        });
        loserTeam.forEach(pid => {
            const p = this.findPlayer(pid);
            if (p) {
                p.matchesLost = (p.matchesLost || 0) + 1;
                p.stats.experience += MATCH_EXPERIENCE.loss;
                this.checkLevelUp(p);
            }
        });

        // Award prize pool to winning team (split)
        const prizeAmount = match.prizePool;
        const sport = SPORTS_CATEGORIES[match.sport];
        const coinType = sport.coin;
        const prizePerPlayer = Math.floor(prizeAmount / winnerTeam.length);
        winnerTeam.forEach(pid => {
            for (const sportKey in accountManager.currentUser.sports.players) {
                const playerOwner = accountManager.currentUser.sports.players[sportKey].find(p => p.id === pid);
                if (playerOwner) {
                    accountManager.currentUser.sports.coins[coinType] += prizePerPlayer;
                    playerOwner.totalEarnings = (playerOwner.totalEarnings || 0) + prizePerPlayer;
                    break;
                }
            }
        });

        // TV Rights revenue distribution
        // Distribute a portion of the prize pool to the TV Rights holder for this match
        this.distributeTVRightsRevenue('match', match.id, prizeAmount);
        this.distributeTVRightsRevenue('league', match.league, prizeAmount);
        this.distributeTVRightsRevenue('season', 'season', prizeAmount);

        // Process bets (winner is first player of winning team)
        this.processBets(matchId, winnerTeam[0]);

        // Update match status
        match.status = 'completed';
        match.winnerId = winnerTeam[0];
        match.loserId = loserTeam[0];
        match.completedAt = Date.now();

        // Add to history
        this.currentUser.sports.matchHistory.push({
            matchId: matchId,
            sport: match.sport,
            league: match.league,
            winnerId: winnerTeam[0],
            loserId: loserTeam[0],
            prizePool: prizeAmount,
            completedAt: Date.now()
        });

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }

        return {
            winnerId: winnerTeam[0],
            loserId: loserTeam[0],
            winnerName: this.findPlayer(winnerTeam[0]).name,
            loserName: this.findPlayer(loserTeam[0]).name,
            prizePool: prizeAmount
        };
    }

    /**
     * Process bets after match
     */
    processBets(matchId, winnerId) {
        // Process all users' bets (simplified for single user)
        const betsOnMatch = this.currentUser.sports.bets.filter(b => b.matchId === matchId && b.status === 'pending');

        betsOnMatch.forEach(bet => {
            if (bet.playerId === winnerId) {
                // Won bet
                const winnings = bet.potentialWin;
                const match = this.findScheduledMatch(matchId);
                const sport = SPORTS_CATEGORIES[match.sport];
                const coinType = sport.coin;
                
                this.currentUser.sports.coins[coinType] += winnings;
                bet.status = 'won';
                bet.winnings = winnings;
            } else {
                // Lost bet
                bet.status = 'lost';
                bet.winnings = 0;
            }
        });
    }

    /**
     * Generate upcoming matches
     */
    generateScheduledMatches() {
        if (!this.currentUser) return;
        
        if (typeof SPORTS_CATEGORIES === 'undefined' || typeof LEAGUES === 'undefined' || typeof GAME_SCHEDULE === 'undefined') {
            console.error('Sports data not loaded yet');
            return;
        }

        const now = Date.now();
        
        // Ensure sports and scheduledMatches are always initialized
        if (!this.currentUser.sports || typeof this.currentUser.sports !== 'object') {
            this.currentUser.sports = { scheduledMatches: [] };
        }
        if (!Array.isArray(this.currentUser.sports.scheduledMatches)) {
            this.currentUser.sports.scheduledMatches = [];
        }
        // Clear old matches
        this.currentUser.sports.scheduledMatches = this.currentUser.sports.scheduledMatches.filter(
            m => m.matchTime > now || m.status === 'open'
        );

        // Generate next 24 hours of matches
        for (let i = 0; i < 1; i++) { // Next day
            GAME_SCHEDULE.daily_slots.forEach(slot => {
                Object.values(SPORTS_CATEGORIES).forEach(sport => {
                    Object.values(LEAGUES).forEach(league => {
                        const matchTime = new Date();
                        matchTime.setDate(matchTime.getDate() + i);
                        matchTime.setHours(slot.hour, slot.minute, 0, 0);

                        // Only create future matches
                        if (matchTime.getTime() > now) {
                            const match = {
                                id: `match_${sport.id}_${league.id}_${matchTime.getTime()}`,
                                sport: sport.id,
                                league: league.id,
                                matchTime: matchTime.getTime(),
                                slotName: slot.name,
                                status: 'open',
                                registeredPlayers: [],
                                prizePool: 0,
                                totalBets: 0,
                                createdAt: Date.now()
                            };

                            // Check if already exists
                            if (!this.currentUser.sports.scheduledMatches.find(m => m.id === match.id)) {
                                this.currentUser.sports.scheduledMatches.push(match);
                            }
                        }
                    });
                });
            });
        }

        if (typeof accountManager !== 'undefined') {
            accountManager.saveUsers();
        }
    }

    /**
     * Find scheduled match
     */
    findScheduledMatch(matchId) {
        if (!this.currentUser || !this.currentUser.sports.scheduledMatches) return null;
        return this.currentUser.sports.scheduledMatches.find(m => m.id === matchId);
    }

    /**
     * Get upcoming matches for a sport/league
     */
    getUpcomingMatches(sportCategory, league = null) {
        if (!this.currentUser) return [];

        const now = Date.now();
        let matches = this.currentUser.sports.scheduledMatches.filter(
            m => m.sport === sportCategory && m.matchTime > now && m.status === 'open'
        );

        if (league) {
            matches = matches.filter(m => m.league === league);
        }

        return matches.sort((a, b) => a.matchTime - b.matchTime);
    }
}

// Create global instance
const sportsManager = new SportsManager();

// Export
if (typeof window !== 'undefined') {
    window.sportsManager = sportsManager;
}
