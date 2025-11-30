// Bank Menu Component
// Allows players to digitize resources into tokens and trade tokens for the main coin

class BankMenu {
    constructor() {
        this.init();
    }

    init() {
        this.createBankMenuHTML();
        this.setupEventListeners();
    }


    createBankMenuHTML() {
        // Add the Bank menu to the navigation bar as a nav-link
        const navLinks = document.querySelector('.nav-links');
        if (navLinks && !document.getElementById('bankMenuBtn')) {
            const bankLink = document.createElement('a');
            bankLink.href = '#';
            bankLink.className = 'nav-link';
            bankLink.id = 'bankMenuBtn';
            bankLink.innerHTML = '<i class="fas fa-university"></i> Bank';
            navLinks.appendChild(bankLink);
        }

        // Add the Bank section to the main content area (hidden by default)
        const mainContent = document.querySelector('.main-content');
        if (mainContent && !document.getElementById('bankSection')) {
            const section = document.createElement('section');
            section.id = 'bankSection';
            section.className = 'bank-section-main';
            section.style.display = 'none';
            section.innerHTML = `
                <div class="bank-main-content">
                    <h2><i class="fas fa-university"></i> Bank</h2>
                    <div class="bank-section">
                        <h4>Land Yield</h4>
                        <p>Your lands generate yield automatically (10/sec per land, even when away).</p>
                        <div id="bankYieldInfo"></div>
                        <!-- <button id="collectYieldBtn" class="collect-btn">Collect Yield</button> -->
                        <div style="color:#888; font-size:0.98em; margin:8px 0 12px 0;">Yield can now only be collected from your NFT cards in the dashboard.</div>
                        <button id="tradeYieldBtn" class="trade-btn">Trade Yield for Tokens (10:1)</button>
                    </div>
                    <div class="bank-section">
                        <h4>Trade Resources</h4>
                        <button id="bankTradeResourcesBtn" class="trade-btn" style="background:#8e44ad;color:#fff;border:none;border-radius:4px;padding:10px 20px;">Trade Resources for Bank Tokens</button>
                        <div id="bankTradeInfo"></div>
                    </div>
                </div>
            `;
            // Insert before the NFT grid section for visibility
            const nftGridSection = mainContent.querySelector('.nft-grid-section');
            if (nftGridSection) {
                mainContent.insertBefore(section, nftGridSection);
            } else {
                mainContent.appendChild(section);
            }
        }
    }

    setupEventListeners() {
        const bankBtn = document.getElementById('bankMenuBtn');
        const bankSection = document.getElementById('bankSection');
        if (bankBtn && bankSection) {
            bankBtn.addEventListener('click', (e) => {
                e.preventDefault();
                // Hide all other main content sections except the bank
                document.querySelectorAll('.main-content > section').forEach(sec => {
                    if (sec.id === 'bankSection') {
                        sec.style.display = 'block';
                    } else {
                        sec.style.display = 'none';
                    }
                });
                this.renderYieldInfo();
                this.setupYieldButtons();
                this.setupBankTradeButton();
            });
        }

        // Make nav menu restore marketplace view
        document.querySelectorAll('.nav-links .nav-link').forEach(link => {
            if (link.id !== 'bankMenuBtn') {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    // Show all main content sections except the bank
                    document.querySelectorAll('.main-content > section').forEach(sec => {
                        if (sec.id === 'bankSection') {
                            sec.style.display = 'none';
                        } else {
                            sec.style.display = '';
                        }
                    });
                });
            }
        });
    }

    renderYieldInfo() {
        const yieldInfo = document.getElementById('bankYieldInfo');
        if (!yieldInfo) return;
        // Calculate up-to-date yield for all lands
        if (!accountManager.currentUser) {
            yieldInfo.innerHTML = '<p>Please log in to see your yield.</p>';
            return;
        }
        // Update all lands' accumulated yield
        accountManager.collectLandYield();
        const totalYield = accountManager.getTotalAccumulatedYield();
        yieldInfo.innerHTML = `<strong>Uncollected Yield:</strong> <span id="uncollectedYield">${totalYield}</span> units`;
    }

    setupYieldButtons() {
        const collectBtn = document.getElementById('collectYieldBtn');
        const tradeBtn = document.getElementById('tradeYieldBtn');
        if (collectBtn) {
            collectBtn.onclick = () => {
                accountManager.collectLandYield();
                this.renderYieldInfo();
                this.renderBankLists();
            };
        }
        if (tradeBtn) {
            tradeBtn.onclick = () => {
                // Claim all yield and convert to tokens (10:1)
                const totalYield = accountManager.getTotalAccumulatedYield();
                const tokensToAdd = Math.floor(totalYield / 10);
                if (tokensToAdd > 0) {
                    accountManager.claimAllYield();
                    // Add tokens to user.tokens.yield
                    const user = accountManager.currentUser;
                    if (!user.tokens) user.tokens = {};
                    user.tokens.yield = (user.tokens.yield || 0) + tokensToAdd;
                    accountManager.saveUsers();
                    this.renderYieldInfo();
                    this.renderBankLists();
                    alert(`Traded ${tokensToAdd * 10} yield for ${tokensToAdd} Yield Tokens!`);
                } else {
                    alert('Not enough yield to trade. You need at least 10 yield units.');
                }
            };
        }
    }

    renderBankLists() {
        // ...existing code...
    }

    setupBankTradeButton() {
        const tradeBtn = document.getElementById('bankTradeResourcesBtn');
        if (tradeBtn) {
            tradeBtn.onclick = () => {
                if (window.investmentDashboard && typeof window.investmentDashboard.showTradeResourcesModal === 'function') {
                    window.investmentDashboard.showTradeResourcesModal();
                } else {
                    alert('Trade system not available.');
                }
            };
        }
    }
}

// Expose globally
window.bankMenu = new BankMenu();
