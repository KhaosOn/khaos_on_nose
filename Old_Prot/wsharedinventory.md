// Load and render shared inventory in bank page using InventorySystem
document.addEventListener('DOMContentLoaded', function() {
	window.inventorySystem = new InventorySystem();
	// Render inventory to #inventoryGrid (same as craft.html)
	inventorySystem.renderAll();
});

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bank</title>
  <link rel="stylesheet" href="inventory.css" />
  <link rel="stylesheet" href="topbar.css" />
  <link rel="stylesheet" href="epic-sidebar.css" />
  <link rel="stylesheet" href="sidebar-parchment.css" />
  <style>
    .panel-row {
      display: flex !important;
      flex-direction: row !important;
      align-items: flex-start !important;
      justify-content: flex-start !important;
      gap: 32px !important;
      padding: 0 !important;
      margin: 0 !important;
      width: fit-content !important;
      max-width: none !important;
      min-width: 0 !important;
      flex-wrap: nowrap !important;
    }
    #inventoryPanel {
      background: #101828;
      border-radius: 12px;
      padding: 12px 18px 24px 18px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.18);
      width: 100%;
      min-width:320px;
      max-width:340px;
      margin-left:18px;
      margin-top:-7px;
    }
    .main { max-width: none; width: auto !important; margin: 120px 0 0 0; box-sizing: border-box; }
    body { background: #101828; color: #e2e8f0; font-family: Inter, sans-serif; }
  </style>
</head>
<body class="has-fixed-topbar">
  <!-- Topbar Leaderboard (WoW style) -->
  <div id="topbar-leaderboard-container"></div>
  <script>
    fetch('topbar-leaderboard.html')
      .then(res => res.text())
      .then(html => {
        document.getElementById('topbar-leaderboard-container').innerHTML = html;
      });
  </script>
  <div class="content">
    <div class="sidebar"></div>
    <div class="main" style="padding-left:0; margin-left:0;">
      <div class="panel-row">
        <div class="panel" id="inventoryPanel">
          <div class="inventory-grid" id="inventoryGrid" style="width:100%; max-width:340px; grid-template-columns:repeat(6,44px); gap:12px; margin-bottom:8px;"></div>
        </div>
      </div>
    </div>
  </div>
  <script src="inventory.js"></script>
  <script src="bank.js"></script>
  <script src="sidebar-shared.js" defer></script>
  <script src="sidebar-theme-toggle.js" defer></script>
  <script src="sidebar-mode.js" defer></script>
</body>
</html>
