// Marketplace (Wall Street) - Simple DEX Simulation for Demo
(function(){
	const TOKENS = [
		{ sym:'WOOD', price: 0.0007, history: [], change24h: 0 },
		{ sym:'GLD',  price: 0.02, history: [], change24h: 0 },
		{ sym:'STONE', price: 0.0012, history: [], change24h: 0 },
		{ sym:'PORK',  price: 0.0011, history: [], change24h: 0 },
		{ sym:'OIL', price: 0.0013, history: [], change24h: 0 },
		{ sym:'WHT', price: 0.0015, history: [], change24h: 0 },
		{ sym:'EGG', price: 0.0008, history: [], change24h: 0 },
		{ sym:'BEEF', price: 0.0014, history: [], change24h: 0 },
		{ sym:'FISH', price: 0.0009, history: [], change24h: 0 },
		{ sym:'APPLE', price: 0.0006, history: [], change24h: 0 },
		{ sym:'POTATO', price: 0.0005, history: [], change24h: 0 },
		{ sym:'CORN', price: 0.0007, history: [], change24h: 0 },
		{ sym:'SALT', price: 0.0003, history: [], change24h: 0 },
		{ sym:'MILK', price: 0.0009, history: [], change24h: 0 },
		{ sym:'GRAPES', price: 0.0008, history: [], change24h: 0 },
		{ sym:'CARROT', price: 0.0004, history: [], change24h: 0 },
		{ sym:'CHICKEN', price: 0.0010, history: [], change24h: 0 },
		{ sym:'CHOC', price: 0.0016, history: [], change24h: 0 },
		{ sym:'BEANS', price: 0.0006, history: [], change24h: 0 },
		{ sym:'RICE', price: 0.0007, history: [], change24h: 0 },
		{ sym:'SILVER', price: 0.0020, history: [], change24h: 0 },
		{ sym:'COPPER', price: 0.0018, history: [], change24h: 0 },
		{ sym:'POULTRY', price: 0.0011, history: [], change24h: 0 },
		{ sym:'BTC', price: 1.00, base:true, history: [], change24h: 0 }
	];
	window.TOKENS = TOKENS; // Expose TOKENS to the global window object
	const keyC = 'rt.currencies.v1';
	function loadBal(){ try{ const o=JSON.parse(localStorage.getItem(keyC)||'{}'); if (typeof o.BTC!== 'number') o.BTC=500; TOKENS.forEach(t=>{ if (typeof o[t.sym]!== 'number') o[t.sym] = 500; }); localStorage.setItem(keyC, JSON.stringify(o)); return o; }catch{ return { BTC:500 }; } }
	function saveBal(o){ try{ localStorage.setItem(keyC, JSON.stringify(o)); }catch{} }

	let prices = Object.fromEntries(TOKENS.map(t=>[t.sym, t.price]));
	
	// Initialize price history
	TOKENS.forEach(token => {
		for(let i = 0; i < 20; i++) {
			token.history.push(token.price + (Math.random() - 0.5) * token.price * 0.1);
		}
	});
	
	function mutatePrices(){ 
		TOKENS.forEach(t=>{ 
			if (t.base) return; 
			const oldPrice = prices[t.sym];
			const drift = (Math.random() - 0.5) * 0.15; // Increased volatility
			const newPrice = Math.max(0.0001, prices[t.sym] * (1 + drift)); 
			prices[t.sym] = newPrice;
			
			// Update history (keep last 20 points)
			t.history.push(newPrice);
			if (t.history.length > 20) t.history.shift();
			
			// Calculate 24h change (simulate with recent history)
			const oldestPrice = t.history[0];
			t.change24h = ((newPrice - oldestPrice) / oldestPrice) * 100;
		}); 
		renderTable(); 
		renderRateBox(); 
	}

	function renderSelects(){
		const fromSel = document.getElementById('fromToken');
		const toSel = document.getElementById('toToken');
		if (!fromSel || !toSel) return;
		fromSel.innerHTML = ''; toSel.innerHTML = '';
		TOKENS.forEach(t=>{
			const o1=document.createElement('option'); o1.value=t.sym; o1.textContent = `${t.sym}`; fromSel.appendChild(o1);
			const o2=document.createElement('option'); o2.value=t.sym; o2.textContent = `${t.sym}`; toSel.appendChild(o2);
		});
		fromSel.value='BTC'; toSel.value='GLD';
	}
	function renderTable() {
		const tb = document.getElementById('tokenTbody'); if (!tb) return; tb.innerHTML = '';
		// Add header row with TOKEN at the top of the table
		if (!tb.parentElement.querySelector('.token-header')) {
			const trHeader = document.createElement('tr');
			trHeader.className = 'token-header';
			trHeader.innerHTML = `
				<th>TOKEN</th>
				<th>Price</th>
				<th>24h Change</th>
				<th>Trend</th>
				<th>Supply</th>
				<th>Cap</th>
				<th>Qtity</th>
			`;
			tb.parentElement.insertBefore(trHeader, tb);
		}
		const bal = loadBal();
		let listedTokens = window.listedTokens || ['BTC','WHT','FISH','WOOD','EGG'];
		// Show all tokens in listedTokens, including custom ones
		listedTokens.forEach(tokenSym => {
			let t = TOKENS.find(tk => tk.sym === tokenSym);
			if (t) {
				// Standard token
				const tr = document.createElement('tr');
				tr.innerHTML = `
				   <td>${t.sym}</td>
				   <td class="price-cell">${t.price.toFixed(6)}</td>
				   <td class="${t.change24h > 0 ? 'change-up' : (t.change24h < 0 ? 'change-down' : '')}">${t.change24h > 0 ? '↗' : (t.change24h < 0 ? '↘' : '→')} ${Math.abs(t.change24h).toFixed(2)}%</td>
				   <td><span class="spark"></span></td>
				   <td>${t.supply || 0}</td>
				   <td>${t.cap || 0}</td>
				   <td style="color:#fff;font-weight:600;">${(bal[t.sym]||0).toFixed(0)}</td>
				`;
				tb.appendChild(tr);
				// Render sparkline in the Trend column
				const sparkCell = tr.querySelector('.spark');
				if (sparkCell) {
					const sparkCanvas = createSparkline(t.history);
					if (sparkCanvas) sparkCell.appendChild(sparkCanvas);
				}
			} else {
				// Custom token (not in TOKENS)
				// Use a random price and default values
				let price = 1000 + Math.floor(Math.random()*9000);
				const tr = document.createElement('tr');
				tr.innerHTML = `
				   <td>${tokenSym}</td>
				   <td class="price-cell">${price.toFixed(2)}</td>
				   <td class="change-up">↗ NEW</td>
				   <td></td>
				   <td>0</td>
				   <td>0</td>
				   <td style="color:#fff;font-weight:600;">500</td>
				`;
				tb.appendChild(tr);
			}
		});
    }
	
	function createSparkline(history) {
		if (history.length < 2) return '';
		
		// Create canvas element and add it to a temporary container
		const canvas = document.createElement('canvas');
		canvas.width = 50;
		canvas.height = 16;
		canvas.style.display = 'block';
		const ctx = canvas.getContext('2d');
		
		const min = Math.min(...history);
		const max = Math.max(...history);
		const range = max - min || 0.0001;
		
		// Determine if trend is up or down
		const firstPrice = history[0];
		const lastPrice = history[history.length - 1];
		const isUpTrend = lastPrice > firstPrice;
		
		// Clear canvas
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		
		// Set line color
		ctx.strokeStyle = isUpTrend ? '#16a34a' : '#dc2626';
		ctx.lineWidth = 2;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		
		// Draw the line
		ctx.beginPath();
		history.forEach((price, i) => {
			const x = (i / (history.length - 1)) * (canvas.width - 2) + 1;
			const y = (canvas.height - 2) - ((price - min) / range) * (canvas.height - 4) + 1;
			if (i === 0) {
				ctx.moveTo(x, y);
			} else {
				ctx.lineTo(x, y);
			}
		});
		ctx.stroke();
		
		return canvas;
	}
	function renderBalances(){
		const b = loadBal();
		const box = document.getElementById('balanceBox'); if (!box) return;
		box.innerHTML = TOKENS.map(t=> `${t.sym}: ${(b[t.sym]||0).toFixed(4)}`).join(' \u00b7 ');
	}
	function rate(from,to){ if (from===to) return 1; const pf = prices[from]; const pt = prices[to]; return pf/pt; }
	function renderRateBox(){
		const fromSel=document.getElementById('fromToken');
		const toSel=document.getElementById('toToken');
		const box=document.getElementById('rateBox'); if (!fromSel||!toSel||!box) return;
		const r = rate(fromSel.value, toSel.value);
		box.textContent = `1 ${fromSel.value} = ${r.toFixed(6)} ${toSel.value}`;
	}
	function trade(dir){
	const fromSel=document.getElementById('fromToken');
	const toSel=document.getElementById('toToken');
	const amtEl=document.getElementById('amountInput');
	if (!fromSel||!toSel||!amtEl) return;
	const amt = parseFloat(amtEl.value||''); if (!isFinite(amt) || amt<=0) return alert('Enter a valid amount');
	const from = fromSel.value; const to = toSel.value; if (from===to) return alert('Pick different tokens');
	const r = rate(from,to); const out = amt*r;
	const b = loadBal();
	if ((b[from]||0) < amt) return alert('Insufficient balance');
	b[from] = (b[from]||0) - amt; b[to] = (b[to]||0) + out; saveBal(b);
	renderBalances();
	renderTable(); // Force market board update after trade
	}
	function reset(){ localStorage.removeItem(keyC); renderBalances(); }

	function hook(){
		renderSelects(); renderTable(); renderBalances(); renderRateBox();
		const fromSel=document.getElementById('fromToken');
		const toSel=document.getElementById('toToken');
		if (fromSel) fromSel.addEventListener('change', renderRateBox);
		if (toSel) toSel.addEventListener('change', renderRateBox);
		const buyBtn=document.getElementById('buyBtn'); if (buyBtn) buyBtn.addEventListener('click', ()=> trade('buy'));
		const sellBtn=document.getElementById('sellBtn'); if (sellBtn) sellBtn.addEventListener('click', ()=> trade('sell'));
		const swapBtn=document.getElementById('swapBtn'); if (swapBtn) swapBtn.addEventListener('click', ()=>{
			const fromSel=document.getElementById('fromToken');
			const toSel=document.getElementById('toToken');
			const tmp=fromSel.value; fromSel.value = toSel.value; toSel.value = tmp; renderRateBox();
		});
		const resetBtn=document.getElementById('dexResetBtn'); if (resetBtn) resetBtn.addEventListener('click', reset);
		// price ticker
		setInterval(mutatePrices, 3000);
	}
	if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
