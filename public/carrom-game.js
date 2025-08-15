// Carrom Game with Betting System
let selectedDifficulty = 'easy';
let selectedMultiplier = 1.2;
let currentBet = 50;
let gameActive = false;
let gameTimer = null;
let gameSeconds = 0;
let shotsTaken = 0;
let coinsPocketed = 0;
let totalCoins = 9;

// Initialize the game
document.addEventListener('DOMContentLoaded', function() {
    // Update user balance from localStorage
    updateUserBalance();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load game history from localStorage
    loadGameHistory();
});

// Update user balance display
function updateUserBalance() {
    const userCoins = parseInt(localStorage.getItem('coins')) || 1000;
    
    // Update in sidebar
    const userBalanceSpan = document.getElementById('user-balance');
    if (userBalanceSpan) {
        userBalanceSpan.textContent = userCoins;
    }
    
    // Update in header
    const headerCoinsAmount = document.getElementById('coins-amount');
    if (headerCoinsAmount) {
        headerCoinsAmount.textContent = userCoins;
    }
    
    // Update user info visibility
    const userInfo = document.getElementById('user-info');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (localStorage.getItem('isLoggedIn') === 'true') {
        if (userInfo) userInfo.classList.remove('hidden');
        if (loginBtn) loginBtn.classList.add('hidden');
        if (registerBtn) registerBtn.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        
        // Set username
        const usernameDisplay = document.getElementById('username-display');
        if (usernameDisplay) {
            usernameDisplay.textContent = localStorage.getItem('username') || 'User';
        }
    } else {
        if (userInfo) userInfo.classList.add('hidden');
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (registerBtn) registerBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
    }
}

// Set up event listeners
function setupEventListeners() {
    // Bet amount input
    const betAmountInput = document.getElementById('bet-amount');
    if (betAmountInput) {
        betAmountInput.addEventListener('input', updatePotentialWin);
    }
    
    // Difficulty buttons
    const difficultyBtns = document.querySelectorAll('.difficulty-btn');
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            difficultyBtns.forEach(b => b.classList.remove('selected'));
            this.classList.add('selected');
            
            selectedDifficulty = this.getAttribute('data-difficulty');
            selectedMultiplier = parseFloat(this.getAttribute('data-multiplier'));
            
            updatePotentialWin();
        });
    });
    
    // Place bet button
    const placeBetBtn = document.getElementById('place-bet-btn');
    if (placeBetBtn) {
        placeBetBtn.addEventListener('click', placeBet);
    }
    
    // Start game button
    const startGameBtn = document.getElementById('start-game-btn');
    if (startGameBtn) {
        startGameBtn.addEventListener('click', startGame);
    }
    
    // Reset game button
    const resetGameBtn = document.getElementById('reset-game-btn');
    if (resetGameBtn) {
        resetGameBtn.addEventListener('click', resetGame);
    }
    
    // Close modal buttons
    const closeButtons = document.querySelectorAll('.close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Striker interaction
    const striker = document.getElementById('striker');
    if (striker) {
        striker.addEventListener('mousedown', startStrikerDrag);
    }
    
    // Carrom board click for shooting
    const carromBoard = document.getElementById('carrom-board');
    if (carromBoard) {
        carromBoard.addEventListener('click', shootStriker);
    }
    
    // Auth related event listeners
    setupAuthListeners();
}

// Setup authentication related event listeners
function setupAuthListeners() {
    // Login button
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            document.getElementById('login-modal').style.display = 'block';
        });
    }
    
    // Register button
    const registerBtn = document.getElementById('register-btn');
    if (registerBtn) {
        registerBtn.addEventListener('click', function() {
            document.getElementById('register-modal').style.display = 'block';
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('username');
            updateUserBalance();
            window.location.href = 'index.html';
        });
    }
    
    // Switch to register
    const switchToRegister = document.getElementById('switch-to-register');
    if (switchToRegister) {
        switchToRegister.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('login-modal').style.display = 'none';
            document.getElementById('register-modal').style.display = 'block';
        });
    }
    
    // Switch to login
    const switchToLogin = document.getElementById('switch-to-login');
    if (switchToLogin) {
        switchToLogin.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('register-modal').style.display = 'none';
            document.getElementById('login-modal').style.display = 'block';
        });
    }
    
    // Login form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;
            
            // Simple login logic (in a real app, this would validate against a server)
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', username);
            localStorage.setItem('coins', localStorage.getItem('coins') || 1000);
            
            document.getElementById('login-modal').style.display = 'none';
            updateUserBalance();
        });
    }
    
    // Register form submission
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('register-username').value;
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm-password').value;
            
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }
            
            // Simple registration logic
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', username);
            localStorage.setItem('coins', 1000); // Start with 1000 coins
            
            document.getElementById('register-modal').style.display = 'none';
            updateUserBalance();
        });
    }
}

// Update potential win based on bet amount and multiplier
function updatePotentialWin() {
    const betAmount = parseInt(document.getElementById('bet-amount').value) || 0;
    const potentialWin = Math.floor(betAmount * selectedMultiplier);
    document.getElementById('potential-win').textContent = potentialWin;
    currentBet = betAmount;
}

// Place bet and prepare for game
function placeBet() {
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        document.getElementById('login-modal').style.display = 'block';
        return;
    }
    
    // Get current user coins
    const userCoins = parseInt(localStorage.getItem('coins')) || 0;
    
    // Check if user has enough coins
    if (userCoins < currentBet) {
        alert('You don\'t have enough coins for this bet!');
        return;
    }
    
    // Deduct bet amount from user's coins
    localStorage.setItem('coins', userCoins - currentBet);
    updateUserBalance();
    
    // Disable betting panel
    document.getElementById('bet-amount').disabled = true;
    document.querySelectorAll('.difficulty-btn').forEach(btn => btn.disabled = true);
    document.getElementById('place-bet-btn').disabled = true;
    
    // Enable game controls
    document.getElementById('start-game-btn').disabled = false;
    document.getElementById('start-game-btn').focus();
    
    // Show notification
    showNotification(`Bet placed: ${currentBet} coins. Click Start Game to begin!`);
}

// Show notification
function showNotification(message) {
    // Create notification element if it doesn't exist
    let notification = document.querySelector('.notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    notification.textContent = message;
    
    // Show notification with animation
    setTimeout(() => {
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }, 100);
}

// Start the game
function startGame() {
    if (gameActive) return;
    
    gameActive = true;
    shotsTaken = 0;
    coinsPocketed = 0;
    gameSeconds = 0;
    
    // Update UI
    document.getElementById('coins-pocketed').textContent = `0/${totalCoins}`;
    document.getElementById('shots-taken').textContent = '0';
    document.getElementById('time-elapsed').textContent = '00:00';
    
    // Disable start button, enable reset button
    document.getElementById('start-game-btn').disabled = true;
    document.getElementById('reset-game-btn').disabled = false;
    
    // Show striker
    document.getElementById('striker').style.display = 'block';
    
    // Create coins
    createCoins();
    
    // Start game timer
    gameTimer = setInterval(updateGameTimer, 1000);
}

// Update game timer
function updateGameTimer() {
    gameSeconds++;
    const minutes = Math.floor(gameSeconds / 60);
    const seconds = gameSeconds % 60;
    document.getElementById('time-elapsed').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Create coins on the board
function createCoins() {
    // Clear previous coins
    const coinsContainer = document.getElementById('coins-container');
    coinsContainer.innerHTML = '';
    
    // Get board dimensions
    const boardRect = document.getElementById('carrom-board').getBoundingClientRect();
    const centerX = boardRect.width / 2;
    const centerY = boardRect.height / 2;
    const radius = Math.min(centerX, centerY) * 0.15;
    
    // Create coins in a circular pattern
    const coins = [];
    
    // Center red coin
    const redCoin = document.createElement('div');
    redCoin.className = 'coin red';
    redCoin.style.left = `${centerX - 12.5}px`;
    redCoin.style.top = `${centerY - 12.5}px`;
    coinsContainer.appendChild(redCoin);
    coins.push(redCoin);
    
    // Create black and white coins in a circle
    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI / 4);
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        const coin = document.createElement('div');
        coin.className = `coin ${i % 2 === 0 ? 'black' : 'white'}`;
        coin.style.left = `${x - 12.5}px`;
        coin.style.top = `${y - 12.5}px`;
        coinsContainer.appendChild(coin);
        coins.push(coin);
    }
    
    // Add data attributes for game logic
    coins.forEach((coin, index) => {
        coin.setAttribute('data-index', index);
        coin.setAttribute('data-pocketed', 'false');
    });
}

// Start dragging the striker
function startStrikerDrag(e) {
    if (!gameActive) return;
    
    const striker = document.getElementById('striker');
    const carromBoard = document.getElementById('carrom-board');
    const boardRect = carromBoard.getBoundingClientRect();
    const boardBottom = boardRect.bottom - 40; // Striker height
    const boardLeft = boardRect.left;
    const boardRight = boardRect.right - 40; // Striker width
    
    function moveStriker(e) {
        const x = Math.min(Math.max(e.clientX - boardLeft, 0), boardRight - boardLeft);
        striker.style.left = `${x}px`;
    }
    
    function stopDrag() {
        document.removeEventListener('mousemove', moveStriker);
        document.removeEventListener('mouseup', stopDrag);
    }
    
    document.addEventListener('mousemove', moveStriker);
    document.addEventListener('mouseup', stopDrag);
}

// Shoot the striker
function shootStriker(e) {
    if (!gameActive || e.target === document.getElementById('striker')) return;
    
    shotsTaken++;
    document.getElementById('shots-taken').textContent = shotsTaken;
    
    const striker = document.getElementById('striker');
    const carromBoard = document.getElementById('carrom-board');
    
    // Get click position relative to board
    const boardRect = carromBoard.getBoundingClientRect();
    const clickX = e.clientX - boardRect.left;
    const clickY = e.clientY - boardRect.top;
    
    // Get striker position
    const strikerRect = striker.getBoundingClientRect();
    const strikerX = strikerRect.left - boardRect.left + strikerRect.width / 2;
    const strikerY = strikerRect.top - boardRect.top + strikerRect.height / 2;
    
    // Calculate direction vector
    const dirX = clickX - strikerX;
    const dirY = clickY - strikerY;
    
    // Normalize direction
    const length = Math.sqrt(dirX * dirX + dirY * dirY);
    const normDirX = dirX / length;
    const normDirY = dirY / length;
    
    // Animate striker movement
    striker.style.transition = 'transform 0.5s ease-out';
    striker.style.transform = `translate(${normDirX * 100}px, ${normDirY * 100}px)`;
    
    // Simulate coin pocketing based on difficulty
    setTimeout(() => {
        simulateCoinPocketing();
        
        // Reset striker position
        setTimeout(() => {
            striker.style.transition = 'none';
            striker.style.transform = 'translateX(-50%)';
        }, 500);
    }, 500);
}

// Simulate coin pocketing based on difficulty
function simulateCoinPocketing() {
    // Set probability based on difficulty
    let pocketProbability;
    switch (selectedDifficulty) {
        case 'easy':
            pocketProbability = 0.4;
            break;
        case 'medium':
            pocketProbability = 0.25;
            break;
        case 'hard':
            pocketProbability = 0.15;
            break;
        default:
            pocketProbability = 0.25;
    }
    
    // Continuing from the simulateCoinPocketing function...
    
    // Get all non-pocketed coins
    const availableCoins = Array.from(document.querySelectorAll('.coin[data-pocketed="false"]'));
    
    // If no coins left, end game
    if (availableCoins.length === 0) {
        endGame(true);
        return;
    }
    
    // Determine if a coin is pocketed
    if (Math.random() < pocketProbability && availableCoins.length > 0) {
        // Randomly select a coin to pocket
        const randomIndex = Math.floor(Math.random() * availableCoins.length);
        const coinToPocket = availableCoins[randomIndex];
        
        // Animate coin pocketing
        coinToPocket.style.transition = 'transform 0.3s ease-out, opacity 0.3s ease-out';
        coinToPocket.style.transform = 'scale(0.1)';
        coinToPocket.style.opacity = '0';
        
        // Mark as pocketed
        coinToPocket.setAttribute('data-pocketed', 'true');
        
        // Update coins pocketed count
        coinsPocketed++;
        document.getElementById('coins-pocketed').textContent = `${coinsPocketed}/${totalCoins}`;
        
        // Check if all coins are pocketed
        if (coinsPocketed === totalCoins) {
            endGame(true);
        }
    }
    
    // End game if too many shots taken
    const maxShots = totalCoins * 3;
    if (shotsTaken >= maxShots) {
        endGame(false);
    }
}

// Reset the game
function resetGame() {
    // Stop the game
    gameActive = false;
    clearInterval(gameTimer);
    
    // Hide striker
    document.getElementById('striker').style.display = 'none';
    
    // Clear coins
    document.getElementById('coins-container').innerHTML = '';
    
    // Reset UI
    document.getElementById('coins-pocketed').textContent = `0/${totalCoins}`;
    document.getElementById('shots-taken').textContent = '0';
    document.getElementById('time-elapsed').textContent = '00:00';
    
    // Enable betting panel
    document.getElementById('bet-amount').disabled = false;
    document.querySelectorAll('.difficulty-btn').forEach(btn => btn.disabled = false);
    document.getElementById('place-bet-btn').disabled = false;
    
    // Disable game controls
    document.getElementById('start-game-btn').disabled = true;
    document.getElementById('reset-game-btn').disabled = true;
}

// End the game
function endGame(isWin) {
    // Stop the game
    gameActive = false;
    clearInterval(gameTimer);
    
    // Hide striker
    document.getElementById('striker').style.display = 'none';
    
    // Enable/disable buttons
    document.getElementById('start-game-btn').disabled = true;
    document.getElementById('reset-game-btn').disabled = false;
    
    // Calculate result
    const winAmount = isWin ? Math.floor(currentBet * selectedMultiplier) : 0;
    
    // Update user balance if won
    if (isWin) {
        const userCoins = parseInt(localStorage.getItem('coins')) || 0;
        localStorage.setItem('coins', userCoins + winAmount);
        updateUserBalance();
    }
    
    // Show result modal
    showResultModal(isWin, winAmount);
    
    // Add to game history
    addGameToHistory(isWin, currentBet, winAmount);
}

// Show result modal
function showResultModal(isWin, winAmount) {
    const resultContent = document.getElementById('result-content');
    resultContent.innerHTML = '';
    
    const resultDiv = document.createElement('div');
    resultDiv.className = isWin ? 'result-win' : 'result-loss';
    
    if (isWin) {
        resultDiv.innerHTML = `
            <h2>Congratulations!</h2>
            <p>You won with ${coinsPocketed} coins pocketed in ${shotsTaken} shots!</p>
            <div class="result-amount">+${winAmount} coins</div>
            <button class="btn btn-primary" onclick="document.getElementById('result-modal').style.display='none'">Collect Winnings</button>
        `;
    } else {
        resultDiv.innerHTML = `
            <h2>Game Over</h2>
            <p>You pocketed ${coinsPocketed} out of ${totalCoins} coins.</p>
            <div class="result-amount">-${currentBet} coins</div>
            <button class="btn btn-primary" onclick="resetGame()">Try Again</button>
        `;
    }
    
    resultContent.appendChild(resultDiv);
    document.getElementById('result-modal').style.display = 'block';
}

// Add game to history
function addGameToHistory(isWin, betAmount, winAmount) {
    // Get existing history or create new array
    let gameHistory = JSON.parse(localStorage.getItem('carromGameHistory')) || [];
    
    // Add new game to history
    const gameRecord = {
        date: new Date().toISOString(),
        isWin: isWin,
        betAmount: betAmount,
        winAmount: winAmount,
        difficulty: selectedDifficulty,
        coinsPocketed: coinsPocketed,
        shotsTaken: shotsTaken,
        gameTime: gameSeconds
    };
    
    // Add to beginning of array
    gameHistory.unshift(gameRecord);
    
    // Limit history to 10 items
    if (gameHistory.length > 10) {
        gameHistory = gameHistory.slice(0, 10);
    }
    
    // Save to localStorage
    localStorage.setItem('carromGameHistory', JSON.stringify(gameHistory));
    
    // Update history display
    loadGameHistory();
}

// Load game history from localStorage
function loadGameHistory() {
    const historyList = document.getElementById('history-list');
    if (!historyList) return;
    
    // Get game history
    const gameHistory = JSON.parse(localStorage.getItem('carromGameHistory')) || [];
    
    // Clear history list
    historyList.innerHTML = '';
    
    // If no history, show message
    if (gameHistory.length === 0) {
        historyList.innerHTML = '<p class="no-history">No recent games</p>';
        return;
    }
    
    // Add each game to history list
    gameHistory.forEach(game => {
        const date = new Date(game.date);
        const formattedDate = `${date.getDate()}/${date.getMonth() + 1} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
        
        const historyItem = document.createElement('div');
        historyItem.className = `history-item ${game.isWin ? 'win' : 'loss'}`;
        
        historyItem.innerHTML = `
            <div class="history-details">
                <div>${formattedDate}</div>
                <div>${game.difficulty.charAt(0).toUpperCase() + game.difficulty.slice(1)}</div>
            </div>
            <div class="history-result">
                ${game.isWin ? `+${game.winAmount}` : `-${game.betAmount}`} coins
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
}