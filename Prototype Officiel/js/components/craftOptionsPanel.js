// Craft Options Panel for Town Districts
// Hybrid NFT model: Player NFT + Craft Station NFT + Land NFT
// This panel displays all available craft stations (e.g., forges) in the current town
// and allows players to interact, pay usage fees, and gain skill XP.

class CraftOptionsPanel {
    constructor(location) {
        this.location = location;
        this.panelId = 'craftOptionsPanel';
        this.render();
    }

    render(successMsg = '') {
        // Remove existing panel if any
        const existing = document.getElementById(this.panelId);
        if (existing) existing.remove();

        // Debug: confirm panel is rendering
        console.log('[CraftOptionsPanel] Rendering for location:', this.location);

        // Create panel
        const panel = document.createElement('div');
        panel.id = this.panelId;
        panel.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10002;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: #fff;
            padding: 40px 32px;
            border-radius: 18px;
            max-width: 900px;
            width: 98vw;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            display: flex;
            flex-direction: column;
            align-items: center;
        `;

        // Define craft sections and their NFT types
        const craftSections = [
            {
                name: 'Blacksmith',
                types: ['forge'],
                icon: '⚒️',
                color: '#a3a3a3'
            },
            {
                name: 'Tailoring',
                types: ['tailor'],
                icon: '🧵',
                color: '#eab308'
            },
            {
                name: 'Masonry',
                types: ['mason'],
                icon: '🪨',
                color: '#64748b'
            },
            {
                name: 'Carpentry',
                types: ['carpenter'],
                icon: '🪚',
                color: '#22c55e'
            },
            {
                name: 'Jewelry',
                types: ['jeweler'],
                icon: '💍',
                color: '#f59e42'
            }
        ];

        // Group NFTs by section
        let sectionHTML = craftSections.map(section => {
            const nfts = Object.values(LAND_DATABASE).filter(nft => section.types.includes(nft.type));
            let nftsHTML = '';
            if (nfts.length > 0) {
                nftsHTML = nfts.map(nft => {
                    // Set default fee to 7% if not set
                    if (!nft.usageFee) nft.usageFee = 7;
                    // Initialize fee balance if not set
                    if (!nft.feeBalance) nft.feeBalance = {};
                    const owner = nft.owner ? (accountManager.users[nft.owner]?.username || nft.owner) : 'Available';
                    const fee = nft.usageFee;
                    const canUse = this.canUseCraftNFT(nft);
                    const isOwner = accountManager.currentUser?.username === nft.owner;
                    // Fee adjustment UI for owners
                    let feeUI = '';
                    if (isOwner) {
                        feeUI = `<div style='margin-top:8px;'>
                            <label>Set Usage Fee (%): <input type='number' min='1' max='100' value='${fee}' id='feeInput_${nft.id}' style='width:60px;'></label>
                            <button id='setFeeBtn_${nft.id}' style='margin-left:8px; padding:4px 12px;'>Save</button>
                        </div>`;
                        // Collect Fees button
                        const feeTypes = Object.keys(nft.feeBalance);
                        let feeSummary = feeTypes.length > 0 ? feeTypes.map(type => `${nft.feeBalance[type]} ${type.replace('_', ' ').toUpperCase()}`).join(', ') : 'No fees';
                        feeUI += `<div style='margin-top:8px;'>
                            <span style='font-size:0.95rem;color:#22c55e;'>Fees to collect: ${feeSummary}</span>
                            <button id='collectFeesBtn_${nft.id}' style='margin-left:8px; padding:4px 12px;'>Collect Fees</button>
                        </div>`;
                    }
                    // Purchase button for unowned
                    let actionBtn = '';
                    if (!nft.owner) {
                        actionBtn = `<button class='purchase-craft-btn' data-nft-id='${nft.id}' style='padding:10px 24px; font-size:1rem; background:#2563eb; color:#fff; border:none; border-radius:8px; cursor:pointer; font-weight:bold;'>Purchase</button>`;
                    } else {
                        actionBtn = `<button class='use-craft-btn' style='padding:10px 24px; font-size:1rem; background:${canUse ? '#22c55e' : '#e5e7eb'}; color:${canUse ? '#fff' : '#222'}; border:none; border-radius:8px; cursor:${canUse ? 'pointer' : 'not-allowed'}; font-weight:bold;' ${canUse ? '' : 'disabled'} data-nft-id='${nft.id}'>Use</button>`;
                    }
                    return `<div class='craft-nft-card' style='margin-bottom:24px; background:#f3f4f6; border-radius:14px; padding:18px 24px; width:100%; box-shadow:0 2px 8px rgba(0,0,0,0.08);'>
                        <div style='display:flex; align-items:center; gap:18px;'>
                            <img src='${nft.image}' alt='${nft.name}' style='width:64px; height:64px; border-radius:8px;' onerror="this.src='https://via.placeholder.com/64'">
                            <div style='flex:1;'>
                                <div style='font-size:1.1rem; font-weight:bold;'>${nft.name}</div>
                                <div style='font-size:0.9rem; color:#64748b;'>Owner: ${owner}</div>
                                <div style='font-size:0.95rem; color:#64748b;'>Usage Fee: <b>${fee}%</b> (${section.resource})</div>
                                ${feeUI}
                            </div>
                            ${actionBtn}
                        </div>
                    </div>`;
                }).join('');
            } else {
                nftsHTML = `<div style='margin:16px 0; color:#dc2626;'>No ${section.name} NFTs available.</div>`;
            }
            return `<div class='craft-section' style='width:100%; margin-bottom:32px;'>
                <h3 style='margin-bottom:12px; color:#334155;'><i class='fas fa-tools'></i> ${section.name}</h3>
                ${nftsHTML}
            </div>`;
        }).join('');

        // Success message area
        let successHTML = '';
        if (successMsg) {
            successHTML = `<div id='craftSuccessMsg' style='margin-bottom:18px; color:#22c55e; font-weight:bold; font-size:1.1rem;'>${successMsg}</div>`;
        }

        content.innerHTML = `
            <h2 style='margin-bottom: 24px; color: #1e293b;'><i class='fas fa-hammer'></i> Crafts in ${this.location.name}</h2>
            ${successHTML}
            <div style='width:100%;'>${sectionHTML}</div>
            <button id='closeCraftOptionsPanel' style='margin-top:40px; padding:12px 32px; font-size:1rem; background:#64748b; color:#fff; border:none; border-radius:8px; cursor:pointer;'>Close</button>
        `;

        panel.appendChild(content);
        document.body.appendChild(panel);

        // Attach close event
        document.getElementById('closeCraftOptionsPanel').onclick = () => {
            panel.remove();
        };
        panel.onclick = (e) => {
            if (e.target === panel) panel.remove();
        };

        // Attach use/purchase/set fee button events
        setTimeout(() => {
            // Use
            document.querySelectorAll('.use-craft-btn').forEach(btn => {
                btn.onclick = () => {
                    const nftId = btn.getAttribute('data-nft-id');
                    this.useCraftNFT(nftId);
                };
            });
            // Purchase
            document.querySelectorAll('.purchase-craft-btn').forEach(btn => {
                btn.onclick = () => {
                    const nftId = btn.getAttribute('data-nft-id');
                    this.purchaseCraftNFT(nftId);
                };
            });
            // Set fee
            craftSections.forEach(section => {
                Object.values(LAND_DATABASE).filter(nft => section.types.includes(nft.type)).forEach(nft => {
                    if (accountManager.currentUser?.username === nft.owner) {
                        const setFeeBtn = document.getElementById('setFeeBtn_' + nft.id);
                        const feeInput = document.getElementById('feeInput_' + nft.id);
                        if (setFeeBtn && feeInput) {
                            setFeeBtn.onclick = () => {
                                const newFee = parseInt(feeInput.value);
                                if (!isNaN(newFee) && newFee >= 1 && newFee <= 100) {
                                    nft.usageFee = newFee;
                                    accountManager.saveUsers();
                                    this.render('Fee updated!');
                                }
                            };
                        }
                        // Collect Fees button
                        const collectBtn = document.getElementById('collectFeesBtn_' + nft.id);
                        if (collectBtn) {
                            collectBtn.onclick = () => {
                                this.collectFees(nft);
                            };
                        }
                    }
                });
            });
        }, 0);
    }

    // Get all craft NFTs (forges) in this location
    getCraftNFTs() {
        console.log('[CraftOptionsPanel] Looking for forges at location:', this.location.id);
        console.log('[CraftOptionsPanel] Available LAND_DATABASE:', Object.keys(LAND_DATABASE).length, 'items');
        
        // Filter LAND_DATABASE for craft NFTs in this location or all forges if none at location
        const forgesAtLocation = Object.values(LAND_DATABASE).filter(nft => 
            nft.type === 'forge' && nft.location === this.location.id
        );
        
        console.log('[CraftOptionsPanel] Found forges at location:', forgesAtLocation.length);
        
        // If no forges at this specific location, show all forges with location info
        if (forgesAtLocation.length === 0) {
            const allForges = Object.values(LAND_DATABASE).filter(nft => 
                nft.type === 'forge' || nft.type === 'volcanic_forge'
            );
            console.log('[CraftOptionsPanel] Showing all forges:', allForges.length);
            return allForges;
        }
        
        return forgesAtLocation;
    }

    // Check if current player can use the craft NFT
    canUseCraftNFT(nft) {
        const user = accountManager.currentUser;
        if (!user) return false;
        // Example: must have enough game tokens
        const fee = nft.usageFee || 50;
        return (user.resources?.game_tokens || 0) >= fee;
    }

    // Use the craft NFT (pay fee, gain XP, mint item)
    useCraftNFT(nftId) {
        const user = accountManager.currentUser;
        const nft = Object.values(LAND_DATABASE).find(n => n.id === nftId);
        console.log('[CraftOptionsPanel] Opening craft confirmation for NFT:', nftId, nft);
        
        if (!user) {
            this.render('❌ No user found. Please log in.');
            return;
        }
        if (!nft) {
            this.render('❌ Craft NFT not found.');
            return;
        }
        
        // Show confirmation popup
        this.showCraftConfirmationPopup(nft);
    }

    showCraftConfirmationPopup(nft) {
        const user = accountManager.currentUser;
        
        // Remove existing popup if any
        const existing = document.getElementById('craftConfirmPopup');
        if (existing) existing.remove();

        // Determine resource type and requirements
        const craftRecipes = {
            'forge': { input: 'metals_t1', inputAmount: 3, output: 'metals_t2', outputAmount: 1 },
            'tailor': { input: 'cloth_t1', inputAmount: 3, output: 'cloth_t2', outputAmount: 1 },
            'mason': { input: 'stone_t1', inputAmount: 3, output: 'stone_t2', outputAmount: 1 },
            'carpenter': { input: 'wood_t1', inputAmount: 3, output: 'wood_t2', outputAmount: 1 },
            'jeweler': { input: 'metals_t1', inputAmount: 2, output: 'jewelry_t1', outputAmount: 1 }
        };
        
        const recipe = craftRecipes[nft.type] || { input: 'stone_t1', inputAmount: 3, output: 'metals_t2', outputAmount: 1 };
        const feePercent = nft.usageFee || 7;
        const userInputRes = user.resources?.[recipe.input] || 0;
        const maxCraftable = Math.floor(userInputRes / recipe.inputAmount);

        // Create popup
        const popup = document.createElement('div');
        popup.id = 'craftConfirmPopup';
        popup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10003;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: #fff;
            padding: 32px 28px;
            border-radius: 14px;
            max-width: 500px;
            width: 90vw;
            box-shadow: 0 6px 24px rgba(0,0,0,0.18);
        `;

        content.innerHTML = `
            <h3 style="margin-bottom: 20px; color: #1e293b;">⚒️ Craft with ${nft.name}</h3>
            <div style="margin-bottom: 16px;">
                <strong>Recipe:</strong> ${recipe.inputAmount} ${recipe.input.replace('_', ' ').toUpperCase()} → ${recipe.outputAmount} ${recipe.output.replace('_', ' ').toUpperCase()}
            </div>
            <div style="margin-bottom: 16px;">
                <strong>Usage Fee:</strong> ${feePercent}% of input resources (paid to owner)
            </div>
            <div style="margin-bottom: 16px; color: ${maxCraftable > 0 ? '#22c55e' : '#dc2626'};">
                <strong>You have:</strong> ${userInputRes} ${recipe.input.replace('_', ' ').toUpperCase()}<br>
                <strong>Max craftable:</strong> ${maxCraftable}
            </div>
            <label for="craftQuantityInput" style="display:block;margin-bottom:8px;font-weight:600;">How many times to craft?</label>
            <input id="craftQuantityInput" type="number" min="1" max="${maxCraftable}" value="1" style="width:100%;padding:10px;margin-bottom:16px;border:1px solid #ddd;border-radius:6px;" ${maxCraftable === 0 ? 'disabled' : ''}>
            <div id="craftSummary" style="margin-bottom:16px;padding:12px;background:#f3f4f6;border-radius:6px;font-size:0.95rem;">
                <div><strong>Total Input:</strong> <span id="totalInput">-</span></div>
                <div><strong>Fee to Owner:</strong> <span id="totalFee">-</span></div>
                <div><strong>You will receive:</strong> <span id="totalOutput">-</span></div>
            </div>
            <div style="display:flex;gap:12px;justify-content:flex-end;">
                <button id="cancelCraftBtn" style="padding:10px 24px;background:#94a3b8;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:bold;">Cancel</button>
                <button id="confirmCraftBtn" style="padding:10px 24px;background:#22c55e;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:bold;" ${maxCraftable === 0 ? 'disabled' : ''}>Craft</button>
            </div>
        `;

        popup.appendChild(content);
        document.body.appendChild(popup);

        // Update summary on quantity change
        const quantityInput = document.getElementById('craftQuantityInput');
        const updateSummary = () => {
            const qty = parseInt(quantityInput.value) || 0;
            const totalInputAmount = qty * recipe.inputAmount;
            const feeAmount = Math.ceil(totalInputAmount * (feePercent / 100));
            const totalOutputAmount = qty * recipe.outputAmount;
            document.getElementById('totalInput').textContent = `${totalInputAmount} ${recipe.input.replace('_', ' ').toUpperCase()}`;
            document.getElementById('totalFee').textContent = `${feeAmount} ${recipe.input.replace('_', ' ').toUpperCase()}`;
            document.getElementById('totalOutput').textContent = `${totalOutputAmount} ${recipe.output.replace('_', ' ').toUpperCase()}`;
        };
        if (quantityInput) {
            quantityInput.addEventListener('input', updateSummary);
            updateSummary();
        }

        // Cancel button
        document.getElementById('cancelCraftBtn').onclick = () => {
            popup.remove();
        };
        popup.onclick = (e) => {
            if (e.target === popup) popup.remove();
        };

        // Confirm button
        document.getElementById('confirmCraftBtn').onclick = () => {
            const qty = parseInt(quantityInput.value) || 0;
            if (qty > 0 && qty <= maxCraftable) {
                this.executeCraft(nft, recipe, qty, feePercent);
                popup.remove();
            }
        };
    }

    executeCraft(nft, recipe, quantity, feePercent) {
        const user = accountManager.currentUser;
        const totalInputAmount = quantity * recipe.inputAmount;
        const feeAmount = Math.ceil(totalInputAmount * (feePercent / 100));
        const totalOutputAmount = quantity * recipe.outputAmount;

        // Deduct input resources
        user.resources[recipe.input] -= totalInputAmount;
        
        // Add output resources
        user.resources[recipe.output] = (user.resources[recipe.output] || 0) + totalOutputAmount;
        
        // Accumulate fee in NFT
        nft.feeBalance = nft.feeBalance || {};
        nft.feeBalance[recipe.input] = (nft.feeBalance[recipe.input] || 0) + feeAmount;
        
        // Grant XP
        user.skills = user.skills || {};
        user.skills[nft.type] = (user.skills[nft.type] || 0) + (5 * quantity);
        
        accountManager.saveUsers();
        console.log(`[CraftOptionsPanel] Crafted ${quantity}x: Used ${totalInputAmount} ${recipe.input}, paid ${feeAmount} fee, received ${totalOutputAmount} ${recipe.output}`);
        
        // Update dashboard and map resources
        if (window.investmentDashboard && typeof window.investmentDashboard.updateDashboard === 'function') {
            window.investmentDashboard.updateDashboard({ user });
        }
        if (window.mapModal && typeof window.mapModal.updateResourceDisplay === 'function') {
            window.mapModal.updateResourceDisplay();
        }
        
        this.render(`✅ Crafted ${quantity}x with ${nft.name}! Used ${totalInputAmount} ${recipe.input.replace('_', ' ').toUpperCase()}, paid ${feeAmount} fee, received ${totalOutputAmount} ${recipe.output.replace('_', ' ').toUpperCase()}. Gained ${5 * quantity} XP.`);
    }

    purchaseCraftNFT(nftId) {
        // Example: purchase logic
        const user = accountManager.currentUser;
        const nft = Object.values(LAND_DATABASE).find(n => n.id === nftId);
        if (!user || !nft) {
            this.render('❌ Error purchasing NFT.');
            return;
        }
        // Example: deduct GT, assign owner
        const price = nft.price || 90000;
        if ((user.resources?.game_tokens || 0) < price) {
            this.render(`❌ Not enough GT to purchase. Need ${price} GT.`);
            return;
        }
        user.resources.game_tokens -= price;
        nft.owner = user.username;
        nft.usageFee = 7; // Set default fee to 7% after purchase
        accountManager.saveUsers();
        this.render('✅ Craft NFT purchased! You are now the owner.');
    }

    // Collect fees for NFT owner
    collectFees(nft) {
        const user = accountManager.currentUser;
        if (!user || nft.owner !== user.username) return;
        nft.feeBalance = nft.feeBalance || {};
        let collected = [];
        Object.keys(nft.feeBalance).forEach(type => {
            const amount = nft.feeBalance[type];
            if (amount > 0) {
                user.resources[type] = (user.resources[type] || 0) + amount;
                collected.push(`${amount} ${type.replace('_', ' ').toUpperCase()}`);
                nft.feeBalance[type] = 0;
            }
        });
        accountManager.saveUsers();
        this.render(collected.length > 0 ? `✅ Collected fees: ${collected.join(', ')}` : 'No fees to collect.');
    }
}

// Expose globally
window.CraftOptionsPanel = CraftOptionsPanel;
