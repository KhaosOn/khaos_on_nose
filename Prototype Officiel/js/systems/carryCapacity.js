// Carry Capacity System
// Calculates how much a player can carry based on strength and resource weights

const RESOURCE_WEIGHTS = {
  // T1 Resources
  wood_t1: 1,
  stone_t1: 1,
  food_t1: 1,
  leather_t1: 1,
  iron_t1: 1, 
  gold_t1: 1,
  gems_t1: 2,
  special_t1: 3,
  // T2 Resources
  wood_t2: 2,
  stone_t2: 2,
  food_t2: 2,
  leather_t2: 2,
  iron_t2: 2,
  gold_t2: 2,
  gems_t2: 3,
  special_t2: 5,
  // T3 Resources
  wood_t3: 3,
  stone_t3: 3,
  food_t3: 3,
  leather_t3: 3,
  iron_t3: 3,
  gold_t3: 3,
  gems_t3: 5,   
  // T4 Resources
  wood_t4: 4,
  stone_t4: 4,
  food_t4: 4,
  leather_t4: 4,
  iron_t4: 4,
  gold_t4: 4,
  gems_t4: 7,
  special_t4: 10,
  // T5 Resources
  wood_t5: 5,
  stone_t5: 5,
  food_t5: 5,
  leather_t5: 5,
  iron_t5: 5,
  gold_t5: 5,
  gems_t5: 10,
  special_t5: 15
};

function getCarryCapacity(strength) {
  // Example scaling: 30 units per strength point
  return strength * 30;
}

function calculateTotalWeight(resources) {
  // resources: { wood: 10, stone: 5, ... }
  let total = 0;
  for (const [type, amount] of Object.entries(resources)) {
    const weight = RESOURCE_WEIGHTS[type] || 1;
    total += amount * weight;
  }
  return total;
}

function canCarry(strength, resources) {
  return calculateTotalWeight(resources) <= getCarryCapacity(strength);
}

/**
 * Calculate maximum amount of a specific resource type that can be carried
 * @param {number} strength - Player's strength stat
 * @param {string} resourceType - Resource type (e.g., 'wood_t1', 'stone_t2')
 * @returns {number} Maximum units that can be carried
 */
function getMaxCarryAmount(strength, resourceType) {
  const carryCapacity = getCarryCapacity(strength);
  const resourceWeight = RESOURCE_WEIGHTS[resourceType] || 1;
  return Math.floor(carryCapacity / resourceWeight);
}

/**
 * Calculate how much of a resource can be collected given available amount and carry capacity
 * @param {number} strength - Player's strength stat
 * @param {string} resourceType - Resource type (e.g., 'wood_t1', 'stone_t2')
 * @param {number} availableAmount - Amount available to collect
 * @returns {object} { canCollect, amountToCollect, amountRemaining }
 */
function calculateCollectionAmount(strength, resourceType, availableAmount) {
  const maxCanCarry = getMaxCarryAmount(strength, resourceType);
  const amountToCollect = Math.min(availableAmount, maxCanCarry);
  
  return {
    canCollect: amountToCollect > 0,
    amountToCollect: amountToCollect,
    amountRemaining: availableAmount - amountToCollect,
    maxCapacity: maxCanCarry
  };
}

// Example usage:
// const playerStrength = 10;
// const resourcesToCollect = { wood: 20, stone: 5 };
// if (canCarry(playerStrength, resourcesToCollect)) {
//   // Allow collection
// } else {
//   // Block or limit collection
// }

export { RESOURCE_WEIGHTS, getCarryCapacity, calculateTotalWeight, canCarry, getMaxCarryAmount, calculateCollectionAmount };