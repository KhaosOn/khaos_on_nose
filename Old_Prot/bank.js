// Load and render shared inventory in bank page using InventorySystem
document.addEventListener('DOMContentLoaded', function() {
	window.inventorySystem = new InventorySystem();
	// Render inventory to #inventoryGrid (same as craft.html)
	inventorySystem.renderAll();
	// --- Bank Inventory Logic ---
	const BANK_STORAGE_KEY = 'bank.inventory';
	const BANK_SIZE = 30;

	function loadBankInventory() {
		try {
			const raw = localStorage.getItem(BANK_STORAGE_KEY);
			if (raw && raw !== 'null' && raw !== '') {
				const data = JSON.parse(raw);
				if (Array.isArray(data)) return data;
			}
		} catch (e) { console.log('[bank.js] Error loading bank inventory:', e); }
		return Array(BANK_SIZE).fill(null);
	}

	function saveBankInventory(bankInv) {
		try {
			localStorage.setItem(BANK_STORAGE_KEY, JSON.stringify(bankInv));
		} catch (e) { console.log('[bank.js] Error saving bank inventory:', e); }
	}

	let bankInventory = loadBankInventory();

	function renderBankGrid() {
		const grid = document.getElementById('bankGrid');
		grid.innerHTML = '';
		for (let i = 0; i < BANK_SIZE; i++) {
			const slot = document.createElement('div');
			slot.className = 'slot' + (!bankInventory[i] ? ' empty-placeholder' : '');
			slot.dataset.slot = `bank-${i}`;
			slot.tabIndex = 0;
			slot.draggable = false;
			if (bankInventory[i]) {
				// Render item
				let content = '';
				if (bankInventory[i].emoji) {
					content = `<span class='emoji-fallback'>${bankInventory[i].emoji}</span>`;
				} else if (bankInventory[i].icon && typeof bankInventory[i].icon === 'string') {
					content = `<span class='item-wrapper'><img src='${bankInventory[i].icon}' alt='' style='max-width:90%;max-height:90%;' onerror='this.style.display=\'none\';'></span>`;
				} else {
					content = `<span class='emoji-fallback'>📦</span>`;
				}
				if (bankInventory[i].quantity) {
					content += `<span class='qty'>${bankInventory[i].quantity}</span>`;
				}
				slot.innerHTML = content;
				slot.title = bankInventory[i].name || 'Item';
				// Double-click to withdraw
				slot.addEventListener('dblclick', function() {
					withdrawFromBank(i);
				});
			} else {
				slot.innerHTML = `<span class='emoji-fallback'>📦</span>`;
			}
			grid.appendChild(slot);
		}
	}

	function showToast(message) {
		const toast = document.createElement('div');
		toast.textContent = message;
		toast.style.cssText = `position:fixed;top:16px;right:16px;z-index:1000;background:rgba(15,23,42,0.95);color:#e2e8f0;border:1px solid rgba(255,255,255,0.1);padding:8px 12px;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,0.5);font-size:13px;backdrop-filter:blur(2px);opacity:0;transform:translateY(-8px);transition:opacity .2s ease,transform .2s ease;`;
		document.body.appendChild(toast);
		requestAnimationFrame(() => {
			toast.style.opacity = '1';
			toast.style.transform = 'translateY(0)';
		});
		setTimeout(() => {
			toast.style.opacity = '0';
			toast.style.transform = 'translateY(-8px)';
			setTimeout(() => toast.remove(), 200);
		}, 1600);
	}

	function depositToBank(invIndex) {
		const item = inventorySystem.inventory[invIndex];
		if (!item) return;
		const bankIdx = bankInventory.findIndex(x => !x);
		if (bankIdx === -1) {
			showToast('Bank is full');
			return;
		}
		// Clone item and ensure icon is present
		const bankItem = Object.assign({}, item);
		if (!bankItem.icon && bankItem.name === 'Starter Bow') {
			bankItem.icon = 'assets/weapons/arc.png';
		}
		bankInventory[bankIdx] = bankItem;
		inventorySystem.inventory[invIndex] = null;
		inventorySystem.saveState();
		saveBankInventory(bankInventory);
		inventorySystem.renderAll();
		renderBankGrid();
		showToast('Deposited to bank');
	}

	function withdrawFromBank(bankIndex) {
		const item = bankInventory[bankIndex];
		if (!item) return;
		const invIdx = inventorySystem.inventory.findIndex(x => !x);
		if (invIdx === -1) {
			showToast('Inventory is full');
			return;
		}
		inventorySystem.inventory[invIdx] = item;
		bankInventory[bankIndex] = null;
		inventorySystem.saveState();
		saveBankInventory(bankInventory);
		inventorySystem.renderAll();
		renderBankGrid();
		showToast('Withdrawn from bank');
	}

	// Add double-click to inventory slots for deposit
	setTimeout(() => {
		for (let i = 0; i < inventorySystem.inventory.length; i++) {
			const slot = document.querySelector(`[data-slot="inventory-${i}"]`);
			if (slot) {
				slot.addEventListener('dblclick', function() {
					depositToBank(i);
				});
			}
		}
	}, 300);

	// Initial render
	renderBankGrid();
	// Re-render bank grid on inventory update
	document.addEventListener('inventory:updated', renderBankGrid);
});
