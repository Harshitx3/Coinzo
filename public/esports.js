// API URL
const API_URL = 'http://localhost:3081/api';

// Main initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded - main initialization");
    
    initializeUserInterface();
    initializeAuth();
    setupTabSwitching();
    setupModals();
    setupGameSelection();
    setupFormSubmission();
    setupPrizePoolCalculation();
    
    // Update upcoming tournaments display
    updateUpcomingTournaments();
});

// Initialize user interface based on login status
function initializeUserInterface() {
    // Check if user is logged in from localStorage
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    
    if (isLoggedIn && username) {
        // Show or hide create match section based on admin status
        const createMatchSection = document.querySelector('.create-match');
        if (createMatchSection) {
            if (isAdmin) {
                createMatchSection.classList.remove('hidden');
            } else {
                createMatchSection.classList.add('hidden');
            }
        }
    }
    
    // Set current date + 1 hour as default for match time
    const matchTimeInput = document.getElementById('match-time');
    if (matchTimeInput) {
        const now = new Date();
        now.setHours(now.getHours() + 1);
        matchTimeInput.min = now.toISOString().slice(0, 16);
        matchTimeInput.value = now.toISOString().slice(0, 16);
    }
}

// Set up prize pool calculation
function setupPrizePoolCalculation() {
    // Set up event listeners for prize pool calculation
    const entryFeeInput = document.getElementById('entry-fee');
    const maxPlayersSelect = document.getElementById('max-players');
    
    if (entryFeeInput) {
        entryFeeInput.addEventListener('input', calculatePrizePool);
        console.log("Entry fee listener added");
    }
    
    if (maxPlayersSelect) {
        maxPlayersSelect.addEventListener('change', calculatePrizePool);
        console.log("Max players listener added");
    }
    
    // Calculate initial prize pool
    if (document.getElementById('entry-fee') && document.getElementById('max-players')) {
        calculatePrizePool();
        console.log("Initial prize pool calculated");
    }
}

// Calculate prize pool based on entry fee and max players
function calculatePrizePool() {
    console.log("Calculating prize pool...");
    const entryFee = parseInt(document.getElementById('entry-fee').value) || 0;
    const maxPlayers = parseInt(document.getElementById('max-players').value) || 100;
    
    // Calculate prize pool (90% of total entry fees)
    const totalFees = entryFee * maxPlayers;
    const prizePool = Math.floor(totalFees * 0.9); // Platform keeps 10%
    
    // Update the prize pool input
    const prizePoolInput = document.getElementById('prize-pool');
    if (prizePoolInput) {
        prizePoolInput.value = prizePool;
        console.log(`Prize pool calculated: ${prizePool} (Entry fee: ${entryFee}, Max players: ${maxPlayers})`);
    } else {
        console.log("Prize pool input not found");
    }
}

// Initialize authentication-related elements
function initializeAuth() {
    // Update user info display
    updateUserInfo();
    
    // Set up login/register/logout buttons
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            // Show login modal
            const loginModal = document.getElementById('login-modal');
            if (loginModal) loginModal.style.display = 'block';
        });
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', function() {
            // Show register modal
            const registerModal = document.getElementById('register-modal');
            if (registerModal) registerModal.style.display = 'block';
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            // Handle logout
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('username');
            localStorage.removeItem('isAdmin');
            updateUserInfo();
            
            // Reload page to update UI
            window.location.reload();
        });
    }
}

// Update user info display
function updateUserInfo() {
    const userInfo = document.getElementById('user-info');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const usernameDisplay = document.getElementById('username-display');
    const coinsAmount = document.getElementById('coins-amount');
    
    if (localStorage.getItem('isLoggedIn') === 'true') {
        if (userInfo) userInfo.classList.remove('hidden');
        if (loginBtn) loginBtn.classList.add('hidden');
        if (registerBtn) registerBtn.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        
        if (usernameDisplay) {
            usernameDisplay.textContent = localStorage.getItem('username') || 'User';
        }
        
        if (coinsAmount) {
            coinsAmount.textContent = localStorage.getItem('coins') || '1000';
        }
    } else {
        if (userInfo) userInfo.classList.add('hidden');
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (registerBtn) registerBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
    }
}

// Set up tab switching
function setupTabSwitching() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // If it's the upcoming tab, redirect to a dedicated page
            if (tabId === 'upcoming') {
                window.location.href = 'upcoming-tournaments.html';
                return;
            }
            
            // For other tabs, continue with normal tab switching
            // Remove active class from all buttons and content
            tabButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Show corresponding content
            const tabContent = document.getElementById(`${tabId}-tournaments`);
            if (tabContent) {
                tabContent.classList.add('active');
            }
        });
    });
    
    // Add click handler for the "Upcoming Tournaments" heading
    const upcomingHeading = document.querySelector('.tournaments-heading[data-tab="upcoming"]');
    if (upcomingHeading) {
        upcomingHeading.addEventListener('click', function() {
            // Redirect to upcoming tournaments page
            window.location.href = 'upcoming-tournaments.html';
        });
    }
}

// Set up modal functionality
function setupModals() {
    // Close buttons for modals
    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Show match options modal
    window.showMatchOptions = function(game) {
        const modal = document.getElementById('match-options-modal');
        const title = document.getElementById('match-options-title');
        
        if (modal && title) {
            if (game === 'pubg') {
                title.textContent = 'PUBG Mobile';
            } else if (game === 'freefire') {
                title.textContent = 'Free Fire';
            }
            
            modal.style.display = 'block';
        }
    };
    
    // Scroll to create match section
    window.scrollToCreateMatch = function() {
        const createMatchSection = document.querySelector('.create-match');
        if (createMatchSection) {
            createMatchSection.scrollIntoView({ behavior: 'smooth' });
            
            const modal = document.getElementById('match-options-modal');
            if (modal) {
                modal.style.display = 'none';
            }
            
            // Highlight the section briefly
            createMatchSection.classList.add('highlight');
            setTimeout(() => {
                createMatchSection.classList.remove('highlight');
            }, 1500);
        }
    };
}

// Set up game selection filtering
function setupGameSelection() {
    const gameSelect = document.getElementById('game-select');
    
    if (gameSelect) {
        gameSelect.addEventListener('change', function() {
            const selectedGame = this.value;
            const mapSelect = document.getElementById('map-select');
            
            if (!mapSelect) return;
            
            // Show/hide maps based on selected game
            const pubgMaps = document.querySelectorAll('.pubg-map');
            const ffMaps = document.querySelectorAll('.ff-map');
            
            if (selectedGame === 'pubg') {
                pubgMaps.forEach(map => map.style.display = '');
                ffMaps.forEach(map => map.style.display = 'none');
            } else if (selectedGame === 'freefire') {
                pubgMaps.forEach(map => map.style.display = 'none');
                ffMaps.forEach(map => map.style.display = '');
            } else {
                pubgMaps.forEach(map => map.style.display = '');
                ffMaps.forEach(map => map.style.display = '');
            }
            
            // Reset map selection
            mapSelect.value = '';
        });
    }
}

// Set up form submission
function setupFormSubmission() {
    const createMatchForm = document.getElementById('create-match-form');
    
    if (createMatchForm) {
        createMatchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Check if user is logged in
            if (localStorage.getItem('isLoggedIn') !== 'true') {
                alert('Please login to create a match');
                return;
            }
            
            // Get form values
            const game = document.getElementById('game-select').value;
            const matchType = document.getElementById('match-type').value;
            const map = document.getElementById('map-select').value;
            const perspective = document.getElementById('perspective').value;
            const entryFee = parseInt(document.getElementById('entry-fee').value);
            const prizePool = parseInt(document.getElementById('prize-pool').value);
            const maxPlayers = parseInt(document.getElementById('max-players').value);
            const matchTime = document.getElementById('match-time').value;
            const rules = document.getElementById('match-rules').value;
            
            // Validate form values
            if (!game || !matchType || !map || !perspective || !entryFee || !prizePool || !maxPlayers || !matchTime) {
                alert('Please fill in all required fields');
                return;
            }
            
            // Generate room ID and password
            const roomId = Math.floor(100000 + Math.random() * 900000);
            const roomPassword = Math.floor(1000 + Math.random() * 9000);
            
            // Create match object
            const newMatch = {
                id: 'match_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                game: game,
                matchType: matchType,
                map: map,
                perspective: perspective,
                entryFee: entryFee,
                prizePool: prizePool,
                maxPlayers: maxPlayers,
                currentPlayers: 1, // Creator is first player
                matchTime: matchTime,
                rules: rules,
                roomId: roomId,
                roomPassword: roomPassword,
                creator: localStorage.getItem('username') || 'Anonymous',
                createdAt: new Date().toISOString(),
                status: 'upcoming'
            };
            
            console.log("Creating new match:", newMatch);
            
            // Get existing matches - use customMatches for consistency
            let matches = [];
            try {
                const existingMatches = localStorage.getItem('customMatches');
                if (existingMatches) {
                    matches = JSON.parse(existingMatches);
                }
            } catch (error) {
                console.error("Error parsing existing matches:", error);
                matches = [];
            }
            
            // Add new match
            matches.push(newMatch);
            
            // Save to localStorage - use customMatches for consistency
            localStorage.setItem('customMatches', JSON.stringify(matches));
            console.log("Saved matches to localStorage:", JSON.stringify(matches));
            
            // Show success message
            alert(`Match created successfully!\n\nRoom ID: ${roomId}\nPassword: ${roomPassword}\n\nShare these details with your friends to join the match.`);
            
            // Reset form
            this.reset();
            
            // Redirect to upcoming tournaments page
            window.location.href = 'upcoming-tournaments.html';
        });
    }
}

// Update upcoming tournaments display
function updateUpcomingTournaments() {
    console.log("Updating upcoming tournaments");
    
    // Get the container for upcoming tournaments
    const upcomingContainer = document.getElementById('upcoming-tournaments');
    
    if (!upcomingContainer) {
        console.log("Upcoming tournaments container not found");
        return;
    }
    
    // Get stored matches - use customMatches instead of upcomingMatches
    const upcomingMatches = JSON.parse(localStorage.getItem('customMatches')) || [];
    
    // Filter for only upcoming matches
    const filteredMatches = upcomingMatches.filter(match => match.status === 'upcoming');
    
    console.log("Retrieved matches:", filteredMatches);
    
    // Clear container
    upcomingContainer.innerHTML = '';
    
    // If no matches, show message
    if (filteredMatches.length === 0) {
        upcomingContainer.innerHTML = '<div class="no-tournaments">No upcoming tournaments. Be the first to create one!</div>';
        return;
    }
    
    // Sort matches by time (closest first)
    filteredMatches.sort((a, b) => new Date(a.matchTime) - new Date(b.matchTime));
    
    // Add each match to the container
    filteredMatches.forEach(match => {
        const matchDate = new Date(match.matchTime);
        const formattedDate = matchDate.toLocaleDateString();
        const formattedTime = matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        const gameTitle = match.game === 'pubg' ? 'PUBG Mobile' : 
                          match.game === 'freefire' ? 'Free Fire' : match.game;
        
        const tournamentCard = document.createElement('div');
        tournamentCard.className = 'tournament-card';
        tournamentCard.innerHTML = `
            <div class="tournament-header">
                <h3>${gameTitle} - ${match.matchType}</h3>
                <span class="tournament-date">${formattedDate} at ${formattedTime}</span>
            </div>
            <div class="tournament-details">
                <div class="detail-item">
                    <span class="detail-label">Map:</span>
                    <span class="detail-value">${match.map}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Entry Fee:</span>
                    <span class="detail-value">${match.entryFee} coins</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Prize Pool:</span>
                    <span class="detail-value">${match.prizePool} coins</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Players:</span>
                    <span class="detail-value">${match.currentPlayers}/${match.maxPlayers}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Created by:</span>
                    <span class="detail-value">${match.creator}</span>
                </div>
            </div>
            <div class="tournament-actions">
                <button class="btn btn-primary join-tournament" data-id="${match.id}">Join Tournament</button>
            </div>
        `;
        
        upcomingContainer.appendChild(tournamentCard);
    });
    
    // Add event listeners to join buttons
    const joinButtons = document.querySelectorAll('.join-tournament');
    joinButtons.forEach(button => {
        button.addEventListener('click', function() {
            const matchId = this.getAttribute('data-id');
            joinTournament(matchId);
        });
    });
}

// Handle joining a tournament
function joinTournament(matchId) {
    // Get stored matches - use customMatches instead of upcomingMatches
    const matches = JSON.parse(localStorage.getItem('customMatches')) || [];
    
    // Find the match
    const matchIndex = matches.findIndex(match => match.id.toString() === matchId);
    
    if (matchIndex === -1) {
        alert('Tournament not found');
        return;
    }
    
    const match = matches[matchIndex];
    
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        alert('Please login to join a tournament');
        return;
    }
    
    // Check if user has enough coins
    const userCoins = parseInt(localStorage.getItem('coins')) || 0;
    if (userCoins < match.entryFee) {
        alert(`You need at least ${match.entryFee} coins to join this tournament`);
        return;
    }
    
    // Check if tournament is full
    if (match.currentPlayers >= match.maxPlayers) {
        alert('This tournament is already full');
        return;
    }
    
    // Deduct entry fee
    localStorage.setItem('coins', userCoins - match.entryFee);
    updateUserInfo(); // Update displayed coins
    
    // Show room details
    alert(`You have joined the tournament!\n\nRoom ID: ${match.roomId}\nPassword: ${match.roomPassword}\n\nUse these details to join the game.`);
    
    // Update player count
    match.currentPlayers++;
    matches[matchIndex] = match;
    localStorage.setItem('customMatches', JSON.stringify(matches));
    
    // Update display
    updateUpcomingTournaments();
}

// Function to show match options modal
function showMatchOptions(game) {
    const modal = document.getElementById('match-options-modal');
    const modalTitle = document.getElementById('match-options-title');
    
    // Set the title based on the game
    modalTitle.textContent = game === 'pubg' ? 'PUBG Mobile' : 'Free Fire';
    
    // Store selected game for later use
    sessionStorage.setItem('selectedGame', game);
    
    // Show the modal
    modal.style.display = 'block';
}

// Function to scroll to create match section
function scrollToCreateMatch() {
    const createMatchSection = document.querySelector('.create-match');
    const game = sessionStorage.getItem('selectedGame');
    
    // Close the modal
    document.getElementById('match-options-modal').style.display = 'none';
    
    // Pre-select the game in the dropdown
    if (game) {
        document.getElementById('game-select').value = game;
        
        // Trigger change event to update map options
        const event = new Event('change');
        document.getElementById('game-select').dispatchEvent(event);
    }
    
    // Scroll to the create match section
    createMatchSection.scrollIntoView({ behavior: 'smooth' });
}

// Initialize match creation functionality
function initMatchCreation() {
    const createMatchForm = document.getElementById('create-match-form');
    if (!createMatchForm) return; // Exit if form doesn't exist
    
    const gameSelect = document.getElementById('game-select');
    const mapSelect = document.getElementById('map-select');
    
    // Show/hide map options based on selected game
    gameSelect.addEventListener('change', function() {
        const game = this.value;
        
        // Get all map options
        const mapOptions = mapSelect.querySelectorAll('option');
        
        // Hide all map options except the default one
        mapOptions.forEach(option => {
            if (option.value === '') {
                option.style.display = 'block';
            } else {
                option.style.display = 'none';
            }
        });
        
        // Show maps for the selected game
        if (game === 'pubg') {
            mapSelect.querySelectorAll('.pubg-map').forEach(map => {
                map.style.display = 'block';
            });
        } else if (game === 'freefire') {
            mapSelect.querySelectorAll('.ff-map').forEach(map => {
                map.style.display = 'block';
            });
        }
        
        // Reset map selection
        mapSelect.value = '';
    });
    
    // Handle form submission
    createMatchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Check if user is logged in as admin
        const username = localStorage.getItem('username');
        const isAdmin = localStorage.getItem('isAdmin') === 'true';
        
        if (!username) {
            alert('Please log in to create a tournament');
            return;
        }
        
        // Get form data
        const formData = {
            game: gameSelect.value,
            matchType: document.getElementById('match-type').value,
            map: mapSelect.value,
            perspective: document.getElementById('perspective').value,
            entryFee: parseInt(document.getElementById('entry-fee').value),
            prizePool: parseInt(document.getElementById('prize-pool').value),
            maxPlayers: parseInt(document.getElementById('max-players').value),
            matchTime: document.getElementById('match-time').value,
            rules: document.getElementById('match-rules').value,
            createdBy: username,
            currentPlayers: 0,
            status: 'upcoming',
            id: generateMatchId()
        };
        
        // Save match to localStorage
        saveMatch(formData);
        
        // Show success message
        alert('Match created successfully! It will appear in the Upcoming Tournaments section.');
        
        // Reset form
        createMatchForm.reset();
        
        // Redirect to upcoming tournaments page
        window.location.href = 'upcoming-tournaments.html';
    });
}

// Generate a unique match ID
function generateMatchId() {
    return 'match_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
}

// Save match to localStorage
function saveMatch(matchData) {
    // Get existing matches
    let matches = JSON.parse(localStorage.getItem('customMatches')) || [];
    
    // Add new match
    matches.push(matchData);
    
    // Save to localStorage
    localStorage.setItem('customMatches', JSON.stringify(matches));
    
    console.log('Match saved:', matchData);
    console.log('All matches:', matches);
}

// Initialize match options modal
function initMatchOptionsModal() {
    const modal = document.getElementById('match-options-modal');
    if (!modal) return; // Exit if modal doesn't exist
    
    const closeBtn = modal.querySelector('.close');
    
    // Close modal when clicking the X
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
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
    }
}

// Check match status every minute
setInterval(updateMatchStatus, 60000);

// Run once on page load
updateMatchStatus();