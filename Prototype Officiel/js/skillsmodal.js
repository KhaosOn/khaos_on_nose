// skillsmodal.js
// Handles Skills, Stats, Experience, and Inventory modal logic for Player Skills & Stats dashboard

// --- Skills Data ---
const Skills = {
  Metal: [
    { name: 'Mining', section: 'Gathering', description: 'Extract ores and minerals.' },
    { name: 'Blacksmithing', section: 'Production', description: 'Smelt ores, craft metal tools.' },
    
  ],
  Wood: [
    { name: 'Lumberjack', section: 'Gathering', description: 'Harvest wood and timber.' },
    { name: 'Sawmill', section: 'Production', description: 'Process wood into planks.' },
    { name: 'Carpentry', section: 'Production', description: 'Craft furniture, buildings, paper.' },
    { name: 'Paper Mill', section: 'Production', description: 'Produce paper and books.' }
  ],
  Leather: [
    { name: 'Hunting', section: 'Gathering', description: 'Hunt animals for leather.' },
    { name: 'Tanning', section: 'Production', description: 'Process hides into leather.' },
    { name: 'Tailoring', section: 'Production', description: 'Craft clothing and accessories.' }
  ],
  Stone: [
    { name: 'Quarrying', section: 'Gathering', description: 'Extract stone and minerals.' },
    { name: 'Masonry', section: 'Production', description: 'Build structures from stone.' }
  ],
  Food: [
    { name: 'Farming', section: 'Gathering', description: 'Grow crops and gather food.' },
    { name: 'Cooking', section: 'Production', description: 'Prepare meals and food products.' }
  ],
  Electricity: [
    { name: 'Electricitycrafts', section: 'Production', description: 'Build and maintain electrical equipment.' }
  ],
  Transport: [
    { name: 'Logistics', section: 'Production', description: 'Manage movement of resources and goods.' }
  ],
  Knowledge: [
    { name: 'Bookmaking', section: 'Production', description: 'Produce books and scrolls.' }
  ],
  
  
  Sports: [
    { name: 'Baseball', section: 'Special', description: 'Compete for power and defense bonuses.' },
    { name: 'Hockey', section: 'Special', description: 'Compete for collectibles and bonuses.' },
    { name: 'UFC', section: 'Special', description: 'Compete for power and defense.' },
    { name: 'NBA', section: 'Special', description: 'Compete for team bonuses.' },
    { name: 'NFL', section: 'Special', description: 'Compete for team bonuses.' },
    { name: 'MLS', section: 'Special', description: 'Compete in professional soccer matches.' }
  ]
};

// --- Modal Logic ---
document.addEventListener('DOMContentLoaded', function() {
  // Skills Tab Population
  const skillsList = document.getElementById('skillsList');
  if (skillsList) {
    skillsList.innerHTML = '';
    
    // High-quality skill images (colorful gaming icons)
    const skillImages = {
      Mining: 'https://cdn-icons-png.flaticon.com/512/2913/2913133.png',
      Blacksmithing: 'https://cdn-icons-png.flaticon.com/512/2311/2311524.png',
      Lumberjack: 'https://cdn-icons-png.flaticon.com/512/3050/3050426.png',
      Sawmill: 'https://cdn-icons-png.flaticon.com/512/2917/2917242.png',
      Carpentry: 'https://cdn-icons-png.flaticon.com/512/2917/2917995.png',
      'Paper Mill': 'https://cdn-icons-png.flaticon.com/512/2702/2702154.png',
      Hunting: 'https://cdn-icons-png.flaticon.com/512/2755/2755014.png',
      Tanning: 'https://cdn-icons-png.flaticon.com/512/3050/3050321.png',
      Tailoring: 'https://cdn-icons-png.flaticon.com/512/2917/2917302.png',
      Quarrying: 'https://cdn-icons-png.flaticon.com/512/2917/2917378.png',
      Masonry: 'https://cdn-icons-png.flaticon.com/512/2917/2917407.png',
      Farming: 'https://cdn-icons-png.flaticon.com/512/2917/2917126.png',
      Cooking: 'https://cdn-icons-png.flaticon.com/512/3703/3703377.png',
      Electricitycrafts: 'https://cdn-icons-png.flaticon.com/512/2917/2917636.png',
      Logistics: 'https://cdn-icons-png.flaticon.com/512/3097/3097382.png',
      Bookmaking: 'https://cdn-icons-png.flaticon.com/512/2702/2702134.png',
      Fencing: 'https://cdn-icons-png.flaticon.com/512/3050/3050457.png',
      'Wall Building': 'https://cdn-icons-png.flaticon.com/512/2917/2917431.png',
      Baseball: 'https://cdn-icons-png.flaticon.com/512/3242/3242283.png',
      Hockey: 'https://cdn-icons-png.flaticon.com/512/3242/3242333.png',
      UFC: 'https://cdn-icons-png.flaticon.com/512/3242/3242257.png',
      NBA: 'https://cdn-icons-png.flaticon.com/512/3242/3242359.png',
      NFL: 'https://cdn-icons-png.flaticon.com/512/3242/3242173.png'
    };
    
    // Calculate total level
    let totalLevel = 0;
    
    Object.entries(Skills).forEach(([category, skills]) => {
      skills.forEach(skill => {
        // Mock XP and Level for demo
        const xp = Math.floor(Math.random() * 10000);
        const level = Math.floor(xp / 100) + 1;
        totalLevel += level;
        
        const imgSrc = skillImages[skill.name] || 'https://cdn-icons-png.flaticon.com/512/2917/2917242.png';
        const maxXP = level * 100;
        const xpProgress = ((xp % 100) / 100) * 100;
        
        const li = document.createElement('li');
        li.innerHTML = `
          <div class="skill-icon-wrapper">
            <img src="${imgSrc}" alt="${skill.name}" class="skill-icon-img">
            <span class="skill-level-badge">${level}</span>
          </div>
          <div class="skill-info">
            <span class="skill-name">${skill.name}</span>
            <div class="skill-xp-bar">
              <div class="skill-xp-fill" style="width: ${xpProgress}%"></div>
              <span class="skill-xp-text">${xp.toLocaleString()} XP</span>
            </div>
          </div>
        `;
        skillsList.appendChild(li);
      });
    });
    
    // Add total level display
    const totalLevelEl = document.getElementById('totalLevel');
    if (totalLevelEl) {
      totalLevelEl.textContent = totalLevel;
    }
  }

  // Stats Tab Population
  const statStrength = document.getElementById('statStrength');
  const statDexterity = document.getElementById('statDexterity');
  const statEndurance = document.getElementById('statEndurance');
  const statIntelligence = document.getElementById('statIntelligence');
  const statWisdom = document.getElementById('statWisdom');
  const statCarryCapacity = document.getElementById('statCarryCapacity');
  if (statStrength) statStrength.textContent = '10';
  if (statDexterity) statDexterity.textContent = '10';
  if (statEndurance) statEndurance.textContent = '10';
  if (statIntelligence) statIntelligence.textContent = '10';
  if (statWisdom) statWisdom.textContent = '10';
  if (statCarryCapacity) statCarryCapacity.textContent = '300';

  // Experience Tab Population
  const playerXP = document.getElementById('playerXP');
  const playerLevel = document.getElementById('playerLevel');
  const xpToNextLevel = document.getElementById('xpToNextLevel');
  if (playerXP) playerXP.textContent = '0';
  if (playerLevel) playerLevel.textContent = '1';
  if (xpToNextLevel) xpToNextLevel.textContent = '100';

  // Inventory Tab Population - Display player's collected resources
  const inventoryList = document.getElementById('inventoryList');
  if (inventoryList) {
    // Check if user is logged in and has playerInventory
    if (typeof accountManager !== 'undefined' && accountManager.currentUser && accountManager.currentUser.playerInventory) {
      const inventory = accountManager.currentUser.playerInventory;
      let html = '';
      
      // Display each resource in inventory
      for (const [resource, amount] of Object.entries(inventory)) {
        if (amount > 0) {
          // Format resource name (e.g., "wood_t1" -> "Wood T1")
          const displayName = resource.replace(/_t(\d+)/, ' T$1').replace(/^\w/, c => c.toUpperCase());
          html += `<li>${displayName} x${amount}</li>`;
        }
      }
      
      // Show empty message if no items
      if (html === '') {
        inventoryList.innerHTML = '<li style="color: #888; font-style: italic;">Inventory is empty - Collect resources from your NFT lands!</li>';
      } else {
        inventoryList.innerHTML = html;
      }
    } else {
      inventoryList.innerHTML = '<li style="color: #888; font-style: italic;">Inventory is empty - Collect resources from your NFT lands!</li>';
    }
  }
  
  // Utility to refresh inventory tab
  function refreshInventoryTab() {
    const inventoryList = document.getElementById('inventoryList');
    
    // Get the current user from localStorage if accountManager.currentUser is not set
    let currentUser = null;
    if (typeof accountManager !== 'undefined' && accountManager.currentUser) {
      currentUser = accountManager.currentUser;
    } else if (typeof accountManager !== 'undefined') {
      // Try to get currentUser from localStorage
      const savedUsername = localStorage.getItem('currentUser');
      if (savedUsername && accountManager.users && accountManager.users[savedUsername]) {
        currentUser = accountManager.users[savedUsername];
        console.log('[Skills Modal] Retrieved user from users array:', savedUsername);
      }
    }
    
    console.log('[Skills Modal] Refreshing inventory tab...', {
      hasInventoryList: !!inventoryList,
      hasAccountManager: typeof accountManager !== 'undefined',
      hasCurrentUser: !!currentUser,
      currentUsername: currentUser ? currentUser.username : null,
      hasPlayerInventory: currentUser && !!currentUser.playerInventory,
      playerInventory: currentUser ? currentUser.playerInventory : null
    });
    
    if (inventoryList && currentUser && currentUser.playerInventory) {
      const inventory = currentUser.playerInventory;
      let html = '';
      for (const [resource, amount] of Object.entries(inventory)) {
        if (amount > 0) {
          const displayName = resource.replace(/_t(\d+)/, ' T$1').replace(/^\w/, c => c.toUpperCase());
          html += `<li>${displayName} x${amount}</li>`;
        }
      }
      if (html === '') {
        inventoryList.innerHTML = '<li style="color: #888; font-style: italic;">Inventory is empty - Collect resources from your NFT lands!</li>';
      } else {
        console.log('[Skills Modal] Setting inventory HTML:', html);
        inventoryList.innerHTML = html;
      }
    } else {
      console.log('[Skills Modal] Cannot display inventory - missing requirements');
      if (inventoryList) {
        inventoryList.innerHTML = '<li style="color: #888; font-style: italic;">Inventory is empty - Collect resources from your NFT lands!</li>';
      }
    }
  }

  // Refresh inventory when modal opens - use the correct button ID
  const skillsModalTrigger = document.getElementById('skillsMenuBtn');
  if (skillsModalTrigger) {
    skillsModalTrigger.addEventListener('click', function() {
      console.log('[Skills Modal] Skills button clicked, refreshing inventory...');
      setTimeout(refreshInventoryTab, 100);
    });
  }
  
  // Also refresh when Inventory tab is clicked
  const inventoryTabBtn = document.querySelector('[data-tab="inventory"]');
  if (inventoryTabBtn) {
    inventoryTabBtn.addEventListener('click', function() {
      console.log('[Skills Modal] Inventory tab clicked, refreshing...');
      setTimeout(refreshInventoryTab, 50);
    });
  }
  
  // Make refreshInventoryTab globally accessible for debugging
  window.refreshInventoryTab = refreshInventoryTab;
});
