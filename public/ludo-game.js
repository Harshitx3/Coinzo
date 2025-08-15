// Ludo Game with Betting System
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const playerUsername = document.getElementById('player-username');
    const playerCoinsDisplay = document.getElementById('player-coins');
    const availableCoinsDisplay = document.getElementById('available-coins');
    
    const decreaseBetBtn = document.getElementById('decrease-bet');
    const increaseBetBtn = document.getElementById('increase-bet');
    const betAmountDisplay = document.getElementById('bet-amount');
    const placeBetBtn = document.getElementById('place-bet-btn');
    
    const ludoBoardContainer = document.getElementById('ludo-board-container');
    const ludoBoard = document.getElementById('ludo-board');
    const dice = document.getElementById('dice');
    const statusMessage = document.getElementById('status-message');
    
    const rollDiceBtn = document.getElementById('roll-dice-btn');
    const endGameBtn = document.getElementById('end-game-btn');
    const playAgainBtn = document.getElementById('play-again-btn');
    
    // Game state
    let playerCoins = 1000;
    let betAmount = 50;
    let gameStarted = false;
    let gameEnded = false;
    let currentPlayer = 0;
    let diceValue = 0;
    let playerColor = 'red';
    let computerColors = ['green', 'yellow', 'blue'];
    let winner = null;
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const API_URL = 'http://localhost:3081/api';
    
    const checkAuth = async () => {
        if (token) {
            try {
                const response = await fetch(`${API_URL}/profile`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    playerUsername.textContent = data.user.username;
                    playerCoins = data.user.coins;
                    playerCoinsDisplay.textContent = playerCoins;
                    availableCoinsDisplay.textContent = playerCoins;
                } else {
                    // Token invalid
                    playerUsername.textContent = 'Guest';
                }
            } catch (error) {
                console.error('Auth check error:', error);
                playerUsername.textContent = 'Guest';
            }
        } else {
            playerUsername.textContent = 'Guest';
        }
    };
    
    // Initialize the game
    const init = () => {
        checkAuth();
        
        // Set up betting controls
        decreaseBetBtn.addEventListener('click', () => {
            if (betAmount > 50) {
                betAmount -= 10;
                betAmountDisplay.textContent = betAmount;
            }
        });
        
        increaseBetBtn.addEventListener('click', () => {
            if (betAmount < 500 && betAmount < playerCoins) {
                betAmount += 10;
                betAmountDisplay.textContent = betAmount;
            }
        });
        
        placeBetBtn.addEventListener('click', startGame);
        rollDiceBtn.addEventListener('click', rollDice);
        endGameBtn.addEventListener('click', endGame);
        playAgainBtn.addEventListener('click', resetGame);
        
        // Create the Ludo board
        createLudoBoard();
    };
    
    // Create the Ludo board
    const createLudoBoard = () => {
        // Clear the board
        ludoBoard.innerHTML = '';
        
        // Create the grid (15x15)
        for (let y = 0; y < 15; y++) {
            for (let x = 0; x < 15; x++) {
                let cellClass = 'ludo-cell';
                
                // Add special cell classes based on coordinates
                // This is a simplified version - a real Ludo board would have more complex logic
                if ((x < 6 && y < 6) && !(x < 1 || y < 1)) {
                    cellClass += ' home-red';
                } else if ((x > 8 && y < 6) && !(x > 13 || y < 1)) {
                    cellClass += ' home-green';
                } else if ((x < 6 && y > 8) && !(x < 1 || y > 13)) {
                    cellClass += ' home-yellow';
                } else if ((x > 8 && y > 8) && !(x > 13 || y > 13)) {
                    cellClass += ' home-blue';
                } else if (x === 7 || y === 7) {
                    cellClass += ' path-cell';
                }
                
                const cell = document.createElement('div');
                cell.className = cellClass;
                cell.dataset.x = x;
                cell.dataset.y = y;
                ludoBoard.appendChild(cell);
            }
        }
    };
    
    // Start the game
    const startGame = () => {
        if (betAmount > playerCoins) {
            alert("You don't have enough coins for this bet!");
            return;
        }
        
        // Deduct bet amount from player's coins
        playerCoins -= betAmount;
        playerCoinsDisplay.textContent = playerCoins;
        availableCoinsDisplay.textContent = playerCoins;
        
        // Update UI
        gameStarted = true;
        ludoBoardContainer.classList.remove('hidden');
        placeBetBtn.classList.add('hidden');
        rollDiceBtn.classList.remove('hidden');
        
        // Update game status
        statusMessage.textContent = `Game started! You bet ${betAmount} coins. Roll the dice to begin.`;
        
        // Initialize pawns (simplified for demo)
        initializePawns();
    };
    
    // Initialize pawns
    const initializePawns = () => {
        // For simplicity, we'll just place one pawn per player in their home area
        const pawnPositions = {
            'red': [2, 2],
            'green': [12, 2],
            'yellow': [2, 12],
            'blue': [12, 12]
        };
        
        // Add pawns to the board
        for (const color in pawnPositions) {
            const [x, y] = pawnPositions[color];
            const cell = document.querySelector(`.ludo-cell[data-x="${x}"][data-y="${y}"]`);
            
            const pawn = document.createElement('div');
            pawn.className = `pawn pawn-${color}`;
            pawn.dataset.color = color;
            
            cell.appendChild(pawn);
        }
    };
    
    // Roll the dice
    const rollDice = () => {
        diceValue = Math.floor(Math.random() * 6) + 1;
        dice.querySelector('.dice-value').textContent = diceValue;
        
        // Disable roll button temporarily
        rollDiceBtn.disabled = true;
        
        // Simulate game progress
        simulateGameTurn();
    };
    
    // Simulate a game turn
    const simulateGameTurn = () => {
        // For simplicity, we'll simulate the game progress
        // In a real implementation, this would involve actual game logic
        
        // Update status message
        statusMessage.textContent = `You rolled a ${diceValue}. Moving your pawn...`;
        
        // Simulate pawn movement (simplified)
        setTimeout(() => {
            // Simulate computer turns
            statusMessage.textContent = `Computer players are taking their turns...`;
            
            setTimeout(() => {
                currentPlayer++;
                
                // Check if game should end
                if (Math.random() > 0.8 || currentPlayer > 10) {
                    // Show end game button
                    rollDiceBtn.classList.add('hidden');
                    endGameBtn.classList.remove('hidden');
                    statusMessage.textContent = `Your turn is complete. End the game to see the results.`;
                } else {
                    // Enable roll button for next turn
                    rollDiceBtn.disabled = false;
                    statusMessage.textContent = `Turn ${currentPlayer} complete. Roll again for your next turn.`;
                }
            }, 1000);
        }, 1000);
    };
    
    // End the game
    const endGame = () => {
        gameEnded = true;
        
        // Randomly determine winner (for demo purposes)
        const playerWon = Math.random() > 0.5;
        
        if (playerWon) {
            // Player wins double the bet
            const winnings = betAmount * 2;
            playerCoins += winnings;
            playerCoinsDisplay.textContent = playerCoins;
            availableCoinsDisplay.textContent = playerCoins;
            statusMessage.textContent = `Congratulations! You won ${winnings} coins!`;
            
            // Update coins on server if logged in
            if (token) {
                updateCoinsOnServer(playerCoins);
            }
        } else {
            statusMessage.textContent = `Sorry, you lost ${betAmount} coins. Better luck next time!`;
            
            // Update coins on server if logged in
            if (token) {
                updateCoinsOnServer(playerCoins);
            }
        }
        
        // Show play again button
        endGameBtn.classList.add('hidden');
        playAgainBtn.classList.remove('hidden');
    };
    
    // Update coins on server
    const updateCoinsOnServer = async (coins) => {
        try {
            const response = await fetch(`${API_URL}/update-coins`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ coins })
            });
            
            if (!response.ok) {
                console.error('Failed to update coins on server');
            }
        } catch (error) {
            console.error('Error updating coins:', error);
        }
    };
    
    // Reset the game
    const resetGame = () => {
        gameStarted = false;
        gameEnded = false;
        currentPlayer = 0;
        
        // Reset UI
        ludoBoardContainer.classList.add('hidden');
        playAgainBtn.classList.add('hidden');
        placeBetBtn.classList.remove('hidden');
        
        // Reset bet amount
        betAmount = 50;
        betAmountDisplay.textContent = betAmount;
        
        // Reset status message
        statusMessage.textContent = 'Place your bet and start the game!';
    };
    
    // Initialize the game
    init();
});