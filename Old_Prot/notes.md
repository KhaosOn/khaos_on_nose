Under the hood 
DZ, SE, AF, YZ, MF, DL, FP, MB, DC, AZ, FL, BD, AJ, 


Create an account
Create character

Add construction from districts On the world's map

world map opacity line 495 @worldmap.css 

App usage per month

Image display Strenght 73 Guild logo Dex etc 38 etc. Like a sports team. 

Frosthollow (city name ideas) 
- Frosthollow Keep -  
- Frosthollow Citadel 
- Frosthollow Bastion 
- Frosthollow Fortress 
- Frosthollow Stronghold 
- Frosthollow Outpost 
- Frosthollow Watchtower 
- Frosthollow Garrison 

Image display 
Strength 73 
Guild logo Dex etc 38 etc. 
Like a sports team. 

Just make it work : 
There is currently a 50/50 endurance bar with hp and mana on the right side of the screen for the world map. Endurance depletes when player moves. 

There is also a different endurance system installed at the district that needs to be completely removed and replace with the new system (the 3 sharedbars) that must remain on the district screen as well. 

The difficult part is to sync the district with the world map to make sure that the endurance remain synced at all time when player enters or gets out of the district/worldmap. 

Make the city#2 name's Frosthollow. When player enters, it goes to Frosthollow's district. How do you name the bars at the right of the screen? Those bar should display at the district as well and be synced with the worldmaps bars


Got team under writtings

Leaderboard
lower screen add market options

Bank begin with a 6 months loan.
Fishermans competition
Build Both
Batiment requis avant dacquerir plus de terrains

brokerage : Lands
Onix

Fog of war 
automated stock exchange display





<div class="craft-title">Crafting</div>
                                <div class="craft-dropdown-row" style="display:flex;gap:16px;align-items:flex-end;margin-bottom:16px;">
                                    <div style="flex:1;display:flex;flex-direction:column;">
                                        <label for="craft-category">Category:</label>
                                        <select id="craft-category">
                                            <option value="Cooking">🍳 Cooking</option>
                                            <option value="Leatherwork">👜 Leatherwork</option>
                                            <option value="Jewelry">💍 Jewelry</option>
                                            <option value="Tools">🛠️ Tools</option>
                                            <option value="Paperwork">📄 Paperwork</option>
                                        </select>
                                    </div>
                                    <div style="flex:1;display:flex;flex-direction:column;">
                                        <label for="craft-recipe">Recipe/Item:</label>
                                        <select id="craft-recipe"></select>
// Crafting data
        const craftData = {
            Cooking: [
                { name: 'Pizza', emoji: '🍳', reqs: 'Pepperoni, Cheese, Dough', desc: 'A delicious pizza to restore health.' },
                { name: 'Stew', emoji: '🥘', reqs: 'Meat, Carrot, Potato', desc: 'Hearty stew for stamina.' }
            ],
            Leatherwork: [
                { name: 'Bag', emoji: '👜', reqs: '4 Cloth, 1 Leather', desc: 'Craft a bag for more inventory space.' },
                { name: 'Armor', emoji: '🦺', reqs: '6 Leather, 2 Iron', desc: 'Protective leather armor.' }
            ],
            Jewelry: [
                { name: 'Ring', emoji: '💍', reqs: '2 Gold, 1 Gem', desc: 'A magical ring with special effects.' },
                { name: 'Necklace', emoji: '📿', reqs: '3 Gold, 2 Gem', desc: 'A necklace for stat boosts.' }
            ],
            Tools: [
                { name: 'Crowbar', emoji: '🛠️', reqs: '2 Wood, 1 Iron, 1 Gem', desc: 'A sturdy crowbar for utility.' },
                { name: 'Hammer', emoji: '🔨', reqs: '2 Iron, 1 Wood', desc: 'Hammer for construction.' }
            ],
            Paperwork: [
                { name: 'Horse Contract', emoji: '📝', reqs: '3 Paper, 2 Ink, 1 Gem', desc: 'Legal contract for horse ownership.' },
                { name: 'Map', emoji: '🗺️', reqs: '2 Paper, 1 Ink', desc: 'Map for navigation.' }
            ]
        };