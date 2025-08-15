// Ludo Game with Betting System
class LudoGame {
    constructor() {
        this.gameContainer = document.getElementById('game-container');
        this.scoreValue = document.getElementById('score-value');
        this.gameScore = document.getElementById('game-score');
        this.startButton = document.getElementById('start-game');
        this.playerCoins = parseInt(document.getElementById('coins-amount').textContent) || 1000;
        this.betAmount = 0;
        this.players = ['red', 'green', 'yellow', 'blue'];
        this.currentPlayer = 0;
        this.pawns = {};
        this.diceValue = 0;
        this.gameStarted = false;
        this.gameEnded = false;
        this.playerColor = 'red'; // User is always red
        this.computerColors = ['green', 'yellow', 'blue'];
        this.winner = null;
        
        // Game board configuration
        this.boardSize = 15; // 15x15 grid
        this.pathCoordinates = this.generatePath();
        
        // Initialize the game
        this.init();
    }
    
    init() {
        this.createBettingInterface();
        
        this.startButton.addEventListener('click', () => {
            if (!this.gameStarted) {
                this.startGame();
            } else if (this.gameEnded) {
                this.resetGame();
            } else {
                this.rollDice();
            }
        });
    }
    
    createBettingInterface() {
        this.gameContainer.innerHTML = `
            <div class="betting-interface">
                <h3>Place Your Bet</h3>
                <p>Your coins: <span id="player-coins">${this.playerCoins}</span></p>
                <div class="bet-controls">
                    <button id="decrease-bet" class="btn">-</button>
                    <span id="bet-amount">50</span>
                    <button id="increase-bet" class="btn">+</button>
                </div>
                <p class="bet-info">Min bet: 50 coins | Max bet: 500 coins</p>
            </div>
        `;
        
        this.betAmount = 50; // Default bet
        
        const decreaseBet = document.getElementById('decrease-bet');
        const increaseBet = document.getElementById('increase-bet');
        const betAmountDisplay = document.getElementById('bet-amount');
        
        decreaseBet.addEventListener('click', () => {
            if (this.betAmount > 50) {
                this.betAmount -= 10;
                betAmountDisplay.textContent = this.betAmount;
            }
        });
        
        increaseBet.addEventListener('click', () => {
            if (this.betAmount < 500 && this.betAmount < this.playerCoins) {
                this.betAmount += 10;
                betAmountDisplay.textContent = this.betAmount;
            }
        });
        
        this.startButton.textContent = 'Place Bet & Start Game';
    }
    
    startGame() {
        if (this.betAmount > this.playerCoins) {
            alert("You don't have enough coins for this bet!");
            return;
        }
        
        // Deduct bet amount from player's coins
        this.playerCoins -= this.betAmount;
        document.getElementById('coins-amount').textContent = this.playerCoins;
        
        this.gameStarted = true;
        this.startButton.textContent = 'Roll Dice';
        
        // Create the game board
        this.createGameBoard();
        
        // Initialize pawns for all players
        this.initializePawns();
        
        // Update game status
        this.updateGameStatus(`Game started! You bet ${this.betAmount} coins. Roll the dice to begin.`);
    }
    
    createGameBoard() {
        // Create the Ludo board
        let boardHTML = '<div class="ludo-board">';
        
        // Create the grid
        for (let y = 0; y < this.boardSize; y++) {
            for (let x = 0; x < this.boardSize; x++) {
                let cellClass = 'ludo-cell';
                
                // Add special cell classes based on coordinates
                if (this.isHomeCell(x, y)) {
                    cellClass += ` home-${this.getHomeColor(x, y)}`;
                } else if (this.isSafeCell(x, y)) {
                    cellClass += ' safe-cell';
                } else if (this.isPathCell(x, y)) {
                    cellClass += ' path-cell';
                }
                
                boardHTML += `<div class="ludo-cell ${cellClass}" data-x="${x}" data-y="${y}"></div>`;
            }
        }
        
        boardHTML += '</div>';
        
        // Add dice and game status
        boardHTML += `
            <div class="ludo-controls">
                <div class="dice">
                    <div class="dice-value">Roll</div>
                </div>
                <div class="game-status">
                    <p id="status-message">Place your bet and start the game!</p>
                </div>
            </div>
        `;
        
        this.gameContainer.innerHTML = boardHTML;
        
        // Add CSS for the Ludo board
        const style = document.createElement('style');
        style.textContent = `
            .ludo-board {
                display: grid;
                grid-template-columns: repeat(${this.boardSize}, 1fr);
                grid-template-rows: repeat(${this.boardSize}, 1fr);
                width: 500px;
                height: 500px;
                margin: 0 auto;
                background-color: #f0f0f0;
                border: 2px solid #333;
            }
            
            .ludo-cell {
                border: 1px solid #ddd;
                position: relative;
            }
            
            .home-red { background-color: rgba(255, 0, 0, 0.3); }
            .home-green { background-color: rgba(0, 128, 0, 0.3); }
            .home-yellow { background-color: rgba(255, 255, 0, 0.3); }
            .home-blue { background-color: rgba(0, 0, 255, 0.3); }
            
            .safe-cell { background-color: #ddd; }
            .path-cell { background-color: #eee; }
            
            .pawn {
                width: 80%;
                height: 80%;
                border-radius: 50%;
                position: absolute;
                top: 10%;
                left: 10%;
                cursor: pointer;
            }
            
            .pawn-red { background-color: red; }
            .pawn-green { background-color: green; }
            .pawn-yellow { background-color: yellow; }
            .pawn-blue { background-color: blue; }
            
            .ludo-controls {
                display: flex;
                justify-content: space-between;
                margin-top: 20px;
            }
            
            .dice {
                width: 60px;
                height: 60px;
                background-color: white;
                border: 2px solid #333;
                display: flex;
                justify-content: center;
                align-items: center;
                font-size: 24px;
                font-weight: bold;
                cursor: pointer;
            }
            
            .betting-interface {
                text-align: center;
                padding: 20px;
            }
            
            .bet-controls {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 10px;
                margin: 15px 0;
            }
            
            #bet-amount {
                font-size: 24px;
                font-weight: bold;
                min-width: 60px;
            }
            
            .bet-info {
                font-size: 14px;
                color: #666;
            }
        `;
        document.head.appendChild(style);
    }
    
    generatePath() {
        // Simplified path generation for Ludo
        // In a real implementation, this would be more complex
        return {
            'red': [/* Array of coordinates for red path */],
            'green': [/* Array of coordinates for green path */],
            'yellow': [/* Array of coordinates for yellow path */],
            'blue': [/* Array of coordinates for blue path */]
        };
    }
    
    isHomeCell(x, y) {
        // Check if cell is a home cell
        // Simplified implementation
        return false;
    }
    
    getHomeColor(x, y) {
        // Return the color of the home cell
        // Simplified implementation
        return '';
    }
    
    isSafeCell(x, y) {
        // Check if cell is a safe cell
        // Simplified implementation
        return false;
    }
    
    isPathCell(x, y) {
        // Check if cell is part of the path
        // Simplified implementation
        return false;
    }
    
    initializePawns() {
        // Initialize pawns for all players
        // Simplified implementation
    }
    
    rollDice() {
        this.diceValue = Math.floor(Math.random() * 6) + 1;
        document.querySelector('.dice-value').textContent = this.diceValue;
        
        // Simulate game progress
        this.simulateGameTurn();
    }
    
    simulateGameTurn() {
        // For simplicity, we'll simulate the game progress
        // In a real implementation, this would involve actual game logic
        
        // Simulate some turns
        setTimeout(() => {
            if (Math.random() > 0.9 || this.currentPlayer > 20) {
                // Game ends
                this.endGame();
            } else {
                this.currentPlayer++;
                this.updateGameStatus(`Turn ${this.currentPlayer}: Player rolled ${this.diceValue}. Your turn next!`);
            }
        }, 1000);
    }
    
    updateGameStatus(message) {
        document.getElementById('status-message').textContent = message;
    }
    
    endGame() {
        this.gameEnded = true;
        
        // Randomly determine winner (for demo purposes)
        const playerWon = Math.random() > 0.5;
        
        if (playerWon) {
            // Player wins double the bet
            const winnings = this.betAmount * 2;
            this.playerCoins += winnings;
            document.getElementById('coins-amount').textContent = this.playerCoins;
            this.updateGameStatus(`Congratulations! You won ${winnings} coins!`);
        } else {
            this.updateGameStatus(`Sorry, you lost ${this.betAmount} coins. Better luck next time!`);
        }
        
        this.startButton.textContent = 'Play Again';
    }
    
    resetGame() {
        this.gameStarted = false;
        this.gameEnded = false;
        this.currentPlayer = 0;
        this.init();
    }
}

// Initialize the game when the module is loaded
window.initLudoGame = function() {
    return new LudoGame();
};