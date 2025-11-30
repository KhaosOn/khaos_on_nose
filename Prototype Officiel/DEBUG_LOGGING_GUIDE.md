# Multi-Player Data Persistence Debug Guide

## Issue
When switching between players, other players disappear from the map and their locations appear to reset.

## Debug Logging Added

I've added comprehensive console logging throughout the codebase to track data flow:

### 1. **AccountManager - loadUsers()** (`js/systems/accountManager.js`)
- Logs when users are loaded from localStorage on page load
- Shows which users were loaded and their locations/unlocked towns

### 2. **AccountManager - saveUsers()** (`js/systems/accountManager.js`)
- Logs every time user data is saved to localStorage
- Shows all users' locations and unlocked towns being saved

### 3. **AccountManager - switchPlayer()** (`js/systems/accountManager.js`)
- **BEFORE switch**: Logs localStorage contents and all users in memory
- **DURING switch**: Logs which player is being switched to
- **AFTER switch**: Logs all users in memory and localStorage contents after switch

### 4. **LocationManager - setLocation()** (`js/systems/locationManager.js`)
- Logs whenever a player moves to a new location
- Shows username and location being saved

### 5. **LocationManager - savePlayerLocation()** (`js/systems/locationManager.js`)
- **BEFORE save**: Logs the location about to be saved
- **AFTER save**: Logs the location as stored in localStorage

### 6. **MapModal - getPlayersAtLocations()** (`js/components/mapModal.js`)
- Logs all users and their current locations
- Shows which players are found at each location

### 7. **MapModal - unlockTown()** (`js/components/mapModal.js`)
- Logs when a town is unlocked
- Shows which user unlocked which town

## How to Test

### Step 1: Clear Browser Cache
1. Open DevTools (F12)
2. Go to Console tab
3. Clear console
4. Go to Application tab → Storage → Local Storage
5. Clear all localStorage (optional: start fresh)

### Step 2: Create Test Scenario
```
Test Case: Two Players, Two Towns
1. Create Player 1 (e.g., "Alice")
   - Watch console for account creation logs
2. Player 1 unlocks "Town A" (e.g., Koldovstoretz)
   - Watch for unlockTown logs
3. Player 1 travels to Town A
   - Watch for setLocation and savePlayerLocation logs
4. Switch to create Player 2 (e.g., "Bob")
   - Watch for switchPlayer logs showing BEFORE/AFTER data
5. Player 2 unlocks "Town B" (e.g., Castelobruxo)
   - Watch for unlockTown logs
6. Player 2 travels to Town B
   - Watch for setLocation and savePlayerLocation logs
7. Open Map
   - Watch for getPlayersAtLocations logs
   - Check if both players are visible on map
8. Switch back to Player 1
   - Watch for switchPlayer logs
   - Check localStorage data BEFORE and AFTER switch
9. Open Map again
   - Watch for getPlayersAtLocations logs
   - Verify both players still visible
```

### Step 3: Analyze Console Output

Look for these key indicators:

#### ✅ **Data is persisting correctly if you see:**
- `[AccountManager] Saving users to localStorage` shows BOTH players with correct locations
- `[LocationManager] AFTER saveUsers - localStorage` shows correct location saved
- `[AccountManager] AFTER switch complete - localStorage` shows BOTH players with their locations
- `[MapModal] Players at locations` shows both players at their respective towns

#### ❌ **Data is NOT persisting if you see:**
- `[AccountManager] Saving users to localStorage` shows only ONE player
- `[LocationManager] AFTER saveUsers - localStorage` shows `undefined` or wrong location
- `[AccountManager] AFTER switch complete - localStorage` shows missing player data
- `[MapModal] Players at locations` shows only current player

### Step 4: Check localStorage Directly
1. Open DevTools → Application → Local Storage
2. Find `gameUsers` key
3. Click to view contents
4. Verify structure:
```json
{
  "Alice": {
    "username": "Alice",
    "location": {
      "currentLocation": "koldovstoretz",
      "x": 123,
      "y": 456
    },
    "unlockedTowns": ["central_castle", "koldovstoretz"]
  },
  "Bob": {
    "username": "Bob",
    "location": {
      "currentLocation": "castelobruxo",
      "x": 789,
      "y": 012
    },
    "unlockedTowns": ["central_castle", "castelobruxo"]
  }
}
```

## Expected Data Flow

### When Player Moves:
```
User clicks travel button
  ↓
locationManager.setLocation(locationId)
  ↓
locationManager.savePlayerLocation()
  ↓
accountManager.currentUser.location = { x, y, currentLocation }
  ↓
accountManager.saveUsers()
  ↓
localStorage.setItem('gameUsers', JSON.stringify(this.users))
```

### When Switching Players:
```
User selects different player from dropdown
  ↓
accountManager.switchPlayer(username)
  ↓
Load localStorage (should show BOTH players)
  ↓
this.currentUser = this.accounts.get(username)
  ↓
Update locationManager with new player's position
  ↓
Dispatch locationChanged event
  ↓
Map refreshes and calls getPlayersAtLocations()
  ↓
Iterates through ALL users in accountManager.users
  ↓
Shows colored rings for all players at their locations
```

## Potential Issues to Look For

### Issue 1: Data Overwrite
**Symptom**: Only one player's data in localStorage
**Cause**: saveUsers() might be overwriting instead of merging
**Look for**: `this.users` object only containing current player

### Issue 2: Reference vs Copy
**Symptom**: Player data changes when switching accounts
**Cause**: Shallow copy of user object (reference shared)
**Look for**: Changes to one player affecting another

### Issue 3: Sync Timing
**Symptom**: Data saves but then gets overwritten
**Cause**: Multiple saves happening in wrong order
**Look for**: Multiple saveUsers() calls in quick succession

### Issue 4: Map/Object Desync
**Symptom**: `this.accounts` Map doesn't match `this.users` object
**Cause**: syncAccountsMap() not called after data changes
**Look for**: Different data in Map vs Object

## Next Steps After Testing

Once you run the test and review console logs:
1. **Take a screenshot** of the console output
2. **Copy the localStorage `gameUsers` value**
3. **Report which stage** shows incorrect data (during save, during switch, or during map display)
4. With this info, I can pinpoint the exact issue and fix it

## Cleanup

After the issue is resolved, we should remove these debug logs by:
- Removing all `console.log('[AccountManager]...` statements
- Removing all `console.log('[LocationManager]...` statements
- Removing all `console.log('[MapModal]...` statements
