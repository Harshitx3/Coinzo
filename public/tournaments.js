document.addEventListener('DOMContentLoaded', function() {
    // Check which page we're on
    const isUpcomingPage = window.location.pathname.includes('upcoming-tournaments');
    const isActivePage = window.location.pathname.includes('active-tournaments');
    
    if (isUpcomingPage) {
        loadUpcomingTournaments();
    } else if (isActivePage) {
        loadActiveTournaments();
    }
    
    // Update match statuses
    updateMatchStatus();
});

// Load upcoming tournaments
function loadUpcomingTournaments() {
    const tournamentList = document.getElementById('tournament-list');
    const noTournamentsMsg = document.getElementById('no-tournaments');
    
    // Get all matches - check both storage keys
    let matches = JSON.parse(localStorage.getItem('customMatches')) || [];
    const upcomingMatches = JSON.parse(localStorage.getItem('upcomingMatches')) || [];
    
    // Combine both arrays if needed
    if (upcomingMatches.length > 0) {
        matches = matches.concat(upcomingMatches);
        // Optionally consolidate storage
        localStorage.setItem('customMatches', JSON.stringify(matches));
    }
    
    // Filter for upcoming matches
    const filteredMatches = matches.filter(match => 
        match.status === 'upcoming' || !match.status // Handle matches without status
    );
    
    // Sort by match time (earliest first)
    filteredMatches.sort((a, b) => new Date(a.matchTime) - new Date(b.matchTime));
    
    // Clear existing content
    tournamentList.innerHTML = '';
    
    // Show message if no tournaments
    if (filteredMatches.length === 0) {
        noTournamentsMsg.classList.remove('hidden');
        tournamentList.appendChild(noTournamentsMsg);
        return;
    }
    
    // Hide no tournaments message
    noTournamentsMsg.classList.add('hidden');
    
    // Add each tournament
    filteredMatches.forEach(match => {
        const tournamentCard = createTournamentCard(match);
        tournamentList.appendChild(tournamentCard);
    });
    
    console.log("Loaded upcoming tournaments:", filteredMatches);
}

// Load active tournaments
function loadActiveTournaments() {
    const tournamentList = document.getElementById('tournament-list');
    const noTournamentsMsg = document.getElementById('no-tournaments');
    
    // Get all matches
    let matches = JSON.parse(localStorage.getItem('customMatches')) || [];
    
    // Filter for active matches
    const activeMatches = matches.filter(match => match.status === 'active');
    
    // Sort by match time (earliest first)
    activeMatches.sort((a, b) => new Date(a.matchTime) - new Date(b.matchTime));
    
    // Clear existing content
    tournamentList.innerHTML = '';
    
    // Show message if no tournaments
    if (activeMatches.length === 0) {
        noTournamentsMsg.classList.remove('hidden');
        tournamentList.appendChild(noTournamentsMsg);
        return;
    }
    
    // Hide no tournaments message
    noTournamentsMsg.classList.add('hidden');
    
    // Add each tournament
    activeMatches.forEach(match => {
        const tournamentCard = createTournamentCard(match);
        tournamentList.appendChild(tournamentCard);
    });
}

// Create tournament card element
function createTournamentCard(match) {
    const card = document.createElement('div');
    card.className = 'tournament-card';
    card.dataset.id = match.id;
    
    // Format date and time
    const matchDate = new Date(match.matchTime);
    const formattedDate = matchDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'short', 
        day: 'numeric' 
    });
    const formattedTime = matchDate.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    // Add live status if match is active
    if (match.status === 'active') {
        const statusDiv = document.createElement('div');
        statusDiv.className = 'tournament-status live';
        statusDiv.innerHTML = '<span class="status-dot"></span> LIVE NOW';
        card.appendChild(statusDiv);
    }
    
    // Create card content
    card.innerHTML += `
        <div class="tournament-header">
            <img src="images/${match.game}-icon.png" alt="${match.game}" 
                 onerror="this.src='https://via.placeholder.com/50x50?text=${match.game.toUpperCase()}'">
            <div class="tournament-info">
                <h3>${match.game.toUpperCase()} ${match.matchType} Match</h3>
                <p>${match.matchType} | ${match.map} | ${match.perspective}</p>
            </div>
            <div class="tournament-prize">
                <i class="fas fa-coins"></i>
                <span>${match.prizePool}</span>
            </div>
        </div>
        <div class="tournament-details">
            <div class="detail">
                <i class="fas fa-calendar"></i>
                <span>${formattedDate}, ${formattedTime}</span>
            </div>
            <div class="detail">
                <i class="fas fa-users"></i>
                <span>${match.currentPlayers}/${match.maxPlayers} Players</span>
            </div>
            <div class="detail">
                <i class="fas fa-gamepad"></i>
                <span>Entry: ${match.entryFee} coins</span>
            </div>
        </div>
        <div class="tournament-actions">
            <button class="btn btn-primary join-tournament" data-id="${match.id}">
                ${match.status === 'active' ? 'Join Now' : 'Register'}
            </button>
            ${match.status === 'active' ? '<button class="btn btn-secondary spectate-tournament">Spectate</button>' : ''}
        </div>
    `;
    
    // Add event listeners
    setTimeout(() => {
        const joinBtn = card.querySelector('.join-tournament');
        if (joinBtn) {
            joinBtn.addEventListener('click', function() {
                joinTournament(match.id);
            });
        }
        
        const spectateBtn = card.querySelector('.spectate-tournament');
        if (spectateBtn) {
            spectateBtn.addEventListener('click', function() {
                spectateTournament(match.id);
            });
        }
    }, 0);
    
    return card;
}

// Join tournament function
function joinTournament(matchId) {
    // Check if user is logged in
    const username = localStorage.getItem('username');
    if (!username) {
        alert('Please log in to join tournaments');
        return;
    }
    
    // Get user coins
    let userCoins = parseInt(localStorage.getItem('userCoins')) || 0;
    
    // Get match details
    let matches = JSON.parse(localStorage.getItem('customMatches')) || [];
    const matchIndex = matches.findIndex(m => m.id === matchId);
    
    if (matchIndex === -1) {
        alert('Tournament not found');
        return;
    }
    
    const match = matches[matchIndex];
    
    // Check if user has enough coins
    if (userCoins < match.entryFee) {
        alert(`Not enough coins. You need ${match.entryFee} coins to join this tournament.`);
        return;
    }
    
    // Check if tournament is full
    if (match.currentPlayers >= match.maxPlayers) {
        alert('Tournament is full');
        return;
    }
    
    // Deduct coins
    userCoins -= match.entryFee;
    localStorage.setItem('userCoins', userCoins);
    
    // Update coins display
    const coinsDisplay = document.getElementById('coins-amount');
    if (coinsDisplay) {
        coinsDisplay.textContent = userCoins;
    }
    
    // Update player count
    matches[matchIndex].currentPlayers += 1;
    localStorage.setItem('customMatches', JSON.stringify(matches));
    
    // Show success message with more details
    alert(`Successfully joined the tournament! 
    - Entry fee of ${match.entryFee} coins has been deducted
    - Tournament: ${match.game.toUpperCase()} ${match.matchType}
    - Map: ${match.map}
    - Time: ${new Date(match.matchTime).toLocaleString()}`);
    
    // Reload tournaments
    if (window.location.pathname.includes('upcoming-tournaments')) {
        loadUpcomingTournaments();
    } else if (window.location.pathname.includes('active-tournaments')) {
        loadActiveTournaments();
    }
}

// Spectate tournament function
function spectateTournament(matchId) {
    alert('Spectator mode will be available soon!');
}

// Check for matches that should move from upcoming to active
function updateMatchStatus() {
    // Get all matches
    let matches = JSON.parse(localStorage.getItem('customMatches')) || [];
    let updated = false;
    
    // Current time
    const now = new Date();
    
    // Check each match
    matches.forEach(match => {
        const matchTime = new Date(match.matchTime);
        
        // If match time has passed and status is still upcoming, change to active
        if (matchTime <= now && match.status === 'upcoming') {
            match.status = 'active';
            updated = true;
        }
    });
    
    // Save updated matches if any changes were made
    if (updated) {
        localStorage.setItem('customMatches', JSON.stringify(matches));
        
        // Reload tournaments if we're on one of the tournament pages
        if (window.location.pathname.includes('upcoming-tournaments')) {
            loadUpcomingTournaments();
        } else if (window.location.pathname.includes('active-tournaments')) {
            loadActiveTournaments();
        }
    }
}