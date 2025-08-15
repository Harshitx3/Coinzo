// DOM Elements
const gamesGrid = document.getElementById('games-grid');

// Game filtering functionality
document.addEventListener('DOMContentLoaded', function() {
    // Filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    const gameCards = document.querySelectorAll('.game-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            
            gameCards.forEach(card => {
                if (filter === 'all') {
                    card.style.display = 'block';
                } else {
                    if (card.getAttribute('data-category') === filter) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                }
            });
        });
    });
    
    // Game modal functionality
    const gameModal = document.getElementById('game-modal');
    const closeButtons = document.querySelectorAll('.close');
    const gameTitle = document.getElementById('game-title');
    const startGameBtn = document.getElementById('start-game');
    const gameContainer = document.getElementById('game-container');
    const gameScore = document.getElementById('game-score');
    const scoreValue = document.getElementById('score-value');
    
    // Close modal when clicking on X
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.style.display = 'none';
            
            // Reset game container if it's the game modal
            if (modal.id === 'game-modal') {
                gameContainer.innerHTML = '';
                gameScore.classList.add('hidden');
                startGameBtn.style.display = 'block';
            }
        });
    });
    
    // Close modal when clicking outside of it
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
            
            // Reset game container if it's the game modal
            if (event.target.id === 'game-modal') {
                gameContainer.innerHTML = '';
                gameScore.classList.add('hidden');
                startGameBtn.style.display = 'block';
            }
        }
    });
    
    // Start game button
    startGameBtn.addEventListener('click', function() {
        const game = gameTitle.textContent;
        // Show betting page instead of starting game directly
        showBettingPage(game);
        this.style.display = 'none';
    });
    
    // Add event listener for bet confirmation
    document.addEventListener('click', function(event) {
        if (event.target.id === 'confirm-bet-btn') {
            const betAmount = parseInt(document.getElementById('bet-amount').value);
            const game = gameTitle.textContent;
            
            // Validate bet amount
            const coinsAmount = document.getElementById('coins-amount');
            const currentCoins = parseInt(coinsAmount.textContent);
            
            if (isNaN(betAmount) || betAmount <= 0) {
                alert('Please enter a valid bet amount');
                return;
            }
            
            if (betAmount > currentCoins) {
                alert('You don\'t have enough coins for this bet');
                return;
            }
            
            // Deduct bet amount from user's coins
            updateCoins(-betAmount);
            
            // Start the game with bet amount
            startGame(game, betAmount);
            
            // Show score display
            gameScore.classList.remove('hidden');
            
            // Hide betting UI
            document.querySelector('.betting-container').style.display = 'none';
        }
    });
});

// Open game modal
// Function to open game modal with betting page
function openGameModal(gameName) {
    const gameModal = document.getElementById('game-modal');
    const gameTitle = document.getElementById('game-title');
    const gameContainer = document.getElementById('game-container');
    const startGameBtn = document.getElementById('start-game');
    const gameScore = document.getElementById('game-score');
    
    // Check if user is logged in
    const userInfo = document.getElementById('user-info');
    if (userInfo.classList.contains('hidden')) {
        // User is not logged in, show login modal
        document.getElementById('login-modal').style.display = 'block';
        return;
    }
    
    // Set game title
    gameTitle.textContent = gameName;
    
    // Show betting page directly
    showBettingPage(gameName);
    
    // Hide start game button and score
    startGameBtn.style.display = 'none';
    gameScore.classList.add('hidden');
    
    // Show the modal
    gameModal.style.display = 'block';
}

// Show betting page
function showBettingPage(gameName) {
    const gameContainer = document.getElementById('game-container');
    const coinsAmount = document.getElementById('coins-amount');
    const currentCoins = parseInt(coinsAmount.textContent);
    
    // Create betting UI
    gameContainer.innerHTML = `
        <div class="betting-container">
            <h3>Place Your Bet</h3>
            <p>How many coins would you like to bet on ${gameName}?</p>
            
            <div class="bet-options">
                <button class="bet-option-btn" data-amount="10">10</button>
                <button class="bet-option-btn" data-amount="50">50</button>
                <button class="bet-option-btn" data-amount="100">100</button>
                <button class="bet-option-btn" data-amount="500">500</button>
            </div>
            
            <div class="custom-bet">
                <label for="bet-amount">Custom amount:</label>
                <input type="number" id="bet-amount" min="1" max="${currentCoins}" value="10">
            </div>
            
            <div class="bet-info">
                <p>Your current balance: <span class="coins-highlight">${currentCoins} coins</span></p>
                <p>Potential winnings: <span id="potential-winnings">20 coins</span></p>
            </div>
            
            <button id="confirm-bet-btn" class="btn btn-primary">Confirm Bet & Play</button>
            <button id="cancel-bet-btn" class="btn">Cancel</button>
        </div>
    `;
    
    // Add event listeners for bet option buttons
    const betOptionBtns = gameContainer.querySelectorAll('.bet-option-btn');
    const betAmountInput = gameContainer.querySelector('#bet-amount');
    const potentialWinnings = gameContainer.querySelector('#potential-winnings');
    const confirmBetBtn = gameContainer.querySelector('#confirm-bet-btn');
    const cancelBetBtn = gameContainer.querySelector('#cancel-bet-btn');
    
    betOptionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove selected class from all buttons
            betOptionBtns.forEach(b => b.classList.remove('selected'));
            // Add selected class to clicked button
            this.classList.add('selected');
            
            const amount = parseInt(this.getAttribute('data-amount'));
            betAmountInput.value = amount;
            updatePotentialWinnings(amount);
        });
    });
    
    // Update potential winnings when input changes
    betAmountInput.addEventListener('input', function() {
        updatePotentialWinnings(parseInt(this.value));
    });
    
    // Initial update of potential winnings
    updatePotentialWinnings(parseInt(betAmountInput.value));
    
    // Confirm bet button
    confirmBetBtn.addEventListener('click', function() {
        const betAmount = parseInt(betAmountInput.value);
        
        // Validate bet amount
        if (isNaN(betAmount) || betAmount <= 0) {
            alert('Please enter a valid bet amount');
            return;
        }
        
        if (betAmount > currentCoins) {
            alert('You don\'t have enough coins for this bet');
            return;
        }
        
        // Deduct bet amount from user's coins
        updateCoins(-betAmount);
        
        // Start the game with bet amount (load Poki game)
        loadPokiGame(gameName, betAmount);
    });
    
    // Cancel bet button
    cancelBetBtn.addEventListener('click', function() {
        // Close the modal
        const gameModal = document.getElementById('game-modal');
        gameModal.style.display = 'none';
    });
    
    // Function to update potential winnings display
    function updatePotentialWinnings(betAmount) {
        if (!isNaN(betAmount)) {
            // Simple 2x multiplier for now
            potentialWinnings.textContent = `${betAmount * 2} coins`;
        }
    }
}

// Load Poki game after bet is confirmed
function loadPokiGame(gameName, betAmount) {
    const gameContainer = document.getElementById('game-container');
    const gameScore = document.getElementById('game-score');
    
    // Show score display
    gameScore.classList.remove('hidden');
    
    // Reset score
    const scoreValue = document.getElementById('score-value');
    scoreValue.textContent = '0';
    
    // Game URL based on game name
    let gameUrl = '';
    switch(gameName.toLowerCase()) {
        case 'ludo':
            gameUrl = 'https://poki.com/en/g/ludo-multiplayer';
            break;
        case 'snake & ladder':
            gameUrl = 'https://poki.com/en/g/snakes-and-ladders';
            break;
        case 'pool':
            gameUrl = 'https://poki.com/en/g/9-ball-pool';
            break;
        case 'carrom':
            gameUrl = 'https://poki.com/en/g/carrom-rush';
            break;
        default:
            gameUrl = 'https://poki.com';
    }
    
    // Create game iframe with bet information
    gameContainer.innerHTML = `
        <div class="bet-info-display">
            <p>Your bet: <span class="bet-amount-display">${betAmount} coins</span></p>
            <p>Potential win: <span class="potential-win-display">${betAmount * 2} coins</span></p>
        </div>
        <iframe src="${gameUrl}" width="100%" height="500px" frameborder="0" allowfullscreen></iframe>
        <div class="game-controls">
            <button onclick="finishGame(${betAmount}, true)" class="btn btn-success">Win Game</button>
            <button onclick="finishGame(${betAmount}, false)" class="btn btn-danger">Lose Game</button>
        </div>
    `;
}

// Function to handle game completion
function finishGame(betAmount, isWin) {
    if (isWin) {
        // Player won - give them 2x their bet
        const winnings = betAmount * 2;
        updateCoins(winnings);
        alert(`Congratulations! You won ${winnings} coins!`);
    } else {
        // Player already lost their bet when they started
        alert('Better luck next time!');
    }
    
    // Close the game modal
    const gameModal = document.getElementById('game-modal');
    gameModal.style.display = 'none';
}

// Start the game
function startGame(gameName, betAmount) {
    const gameContainer = document.getElementById('game-container');
    const scoreValue = document.getElementById('score-value');
    
    // Reset score
    scoreValue.textContent = '0';
    
    // Simple placeholder for game content
    gameContainer.innerHTML = `<div class="game-placeholder">
        <h3>${gameName} Game</h3>
        <p>Game is loading... This is a placeholder for the actual game.</p>
        <p>Your bet: ${betAmount} coins</p>
        <div class="game-controls">
            <button onclick="updateScore(10, ${betAmount})" class="btn">+10 Points</button>
            <button onclick="updateScore(-5, ${betAmount})" class="btn">-5 Points</button>
        </div>
    </div>`;
}

// Update score
function updateScore(points, betAmount) {
    const scoreValue = document.getElementById('score-value');
    let currentScore = parseInt(scoreValue.textContent);
    currentScore += points;
    scoreValue.textContent = currentScore;
    
    // Update user coins based on score and bet amount
    if (points > 0) {
        // Calculate reward based on bet amount
        const reward = Math.floor(points * (betAmount / 10));
        updateCoins(reward);
    }
}

// Update user coins
function updateCoins(amount) {
    const coinsAmount = document.getElementById('coins-amount');
    let currentCoins = parseInt(coinsAmount.textContent);
    currentCoins += amount;
    coinsAmount.textContent = currentCoins;
    
    // Save to localStorage
    localStorage.setItem('userCoins', currentCoins);
}

// API URL
const API_URL = 'http://localhost:3081/api';

// Game variables
let allGames = [];
let currentGame = null;
let gameInterval = null;
let score = 0;

// Fetch all games
const fetchGames = async () => {
    try {
        const response = await fetch(`${API_URL}/games`);
        if (response.ok) {
            allGames = await response.json();
            displayGames(allGames);
        } else {
            showError('No games available yet. Check back later!');
        }
    } catch (error) {
        console.error('Error fetching games:', error);
        showError('Failed to load games');
    }
};

// Display games
const displayGames = (games) => {
    gamesGrid.innerHTML = '';
    
    if (games.length === 0) {
        gamesGrid.innerHTML = '<div class="no-games">No games available yet. Check back later!</div>';
        return;
    }
    
    games.forEach(game => {
        const gameCard = document.createElement('div');
        gameCard.className = 'game-card';
        gameCard.setAttribute('data-game', game.name.toLowerCase());
        
        gameCard.innerHTML = `
            <div class="game-image">
                <img src="${game.imageUrl}" alt="${game.name}">
                <div class="game-category">${game.category}</div>
            </div>
            <div class="game-info">
                <h3>${game.name}</h3>
                <p>${game.description}</p>
                <div class="game-meta">
                    <span class="min-coins"><i class="fas fa-coins"></i> ${game.minCoins} min</span>
                    <span><i class="fas fa-gamepad"></i> ${getPlayCount(game.name)}</span>
                </div>
                <button class="btn btn-play">Play Now</button>
            </div>
        `;
        
        gameCard.querySelector('.btn-play').addEventListener('click', () => {
            if (!currentUser) {
                loginModal.style.display = 'block';
                return;
            }
            
            if (currentUser.coins < game.minCoins) {
                alert(`You need at least ${game.minCoins} coins to play this game!`);
                return;
            }
            
            openGameModal(game.name.toLowerCase());
        });
        
        gamesGrid.appendChild(gameCard);
    });
};

// Show error message
const showError = (message) => {
    gamesGrid.innerHTML = `<div class="no-games">${message}</div>`;
};

// Initialize page
fetchGames();