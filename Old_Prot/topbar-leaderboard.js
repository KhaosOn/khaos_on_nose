

// Attach event listeners for inlined topbar
document.addEventListener('DOMContentLoaded', function() {
  const leaderboardDropdown = document.querySelector('.wow-leaderboard-dropdown');
  const leaderboardBtn = document.querySelector('.wow-leaderboard-btn');
  if (leaderboardBtn && leaderboardDropdown) {
    leaderboardBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      leaderboardDropdown.classList.toggle('open');
      const menu = leaderboardDropdown.querySelector('.wow-leaderboard-menu');
      if (leaderboardDropdown.classList.contains('open')) {
        menu.style.display = 'block';
      } else {
        menu.style.display = 'none';
      }
    });
    document.addEventListener('click', function(e) {
      if (!leaderboardDropdown.contains(e.target)) {
        leaderboardDropdown.classList.remove('open');
        const menu = leaderboardDropdown.querySelector('.wow-leaderboard-menu');
        menu.style.display = 'none';
      }
    });
  }
  // Refresh button functionality
  const refreshBtn = document.querySelector('.wow-refresh-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', function() {
      location.reload();
    });
  }
  // Change character button is a link, no extra JS needed
});
