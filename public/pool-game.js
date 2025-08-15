document.addEventListener('DOMContentLoaded', function() {
    // Game elements
    const poolTable = document.getElementById('pool-table');
    const startGameBtn = document.getElementById('start-game');
    const resetGameBtn = document.getElementById('reset-game');
    const powerBar = document.getElementById('power-bar');
    const playerBallsCount = document.getElementById('player-balls');
    const opponentBallsCount = document.getElementById('opponent-balls');
    
    // Betting elements
    const betInput = document.getElementById('bet-input');
    const clearBetBtn = document.getElementById('clear-bet');
    const placeBetBtn = document.getElementById('place-bet');
    const potAmount = document.getElementById('pot-amount');
    const stakeOptions = document.querySelectorAll('.stake-option');
    const chips = document.querySelectorAll('.chip');
    const coinsAmount = document.getElementById('coins-amount');
    
    // Game state
    let gameStarted = false;
    let playerTurn = true;
    let playerBalls = 0;
    let opponentBalls = 0;
    let power = 0;
    let increasingPower = true;
    let powerInterval;
    let currentBet = 0;
    let totalPot = 0;
    let gameInProgress = false;
    let userCoins = parseInt(coinsAmount.textContent) || 1000;
    
    // Ball positions
    const balls = [
        { id: 'cue', x: 200, y: 200, color: '#ffffff', radius: 15 },
        { id: '1', x: 400, y: 180, color: '#ffdd00', radius: 15, solid: true },
        { id: '2', x: 430, y: 165, color: '#0000ff', radius: 15, solid: true },
        { id: '3', x: 430, y: 195, color: '#ff0000', radius: 15, solid: true },
        { id: '4', x: 460, y: 150, color: '#800080', radius: 15, solid: true },
        { id: '5', x: 460, y: 180, color: '#ffa500', radius: 15, solid: true },
        { id: '6', x: 460, y: 210, color: '#008000', radius: 15, solid: true },
        { id: '7', x: 490, y: 135, color: '#800000', radius: 15, solid: true },
        { id: '8', x: 490, y: 165, color: '#000000', radius: 15 },
        { id: '9', x: 490, y: 195, color: '#ffdd00', radius: 15, striped: true },
        { id: '10', x: 490, y: 225, color: '#0000ff', radius: 15, striped: true },
        { id: '11', x: 520, y: 120, color: '#ff0000', radius: 15, striped: true },
        { id: '12', x: 520, y: 150, color: '#800080', radius: 15, striped: true },
        { id: '13', x: 520, y: 180, color: '#ffa500', radius: 15, striped: true },
        { id: '14', x: 520, y: 210, color: '#008000', radius: 15, striped: true },
        { id: '15', x: 520, y: 240, color: '#800000', radius: 15, striped: true }
    ];
    
    // Initialize the game
    function initGame() {
        // Clear the table
        poolTable.innerHTML = '';
        
        // Create the balls
        balls.forEach(ball => {
            const ballElement = document.createElement('div');
            ballElement.id = `ball-${ball.id}`;
            ballElement.className = 'pool-ball';
            ballElement.style.width = `${ball.radius * 2}px`;
            ballElement.style.height = `${ball.radius * 2}px`;
            ballElement.style.backgroundColor = ball.color;
            ballElement.style.left = `${ball.x - ball.radius}px`;
            ballElement.style.top = `${ball.y - ball.radius}px`;
            
            if (ball.striped) {
                ballElement.classList.add('striped');
            }
            
            if (ball.id !== 'cue' && ball.id !== '8') {
                const ballNumber = document.createElement('span');
                ballNumber.className = 'ball-number';
                ballNumber.textContent = ball.id;
                ballElement.appendChild(ballNumber);
            }
            
            poolTable.appendChild(ballElement);
        });
        
        // Reset game state
        gameStarted = false;
        playerTurn = true;
        playerBalls = 0;
        opponentBalls = 0;
        power = 0;
        gameInProgress = false;
        
        // Update UI
        playerBallsCount.textContent = playerBalls;
        opponentBallsCount.textContent = opponentBalls;
        powerBar.style.width = '0%';
        startGameBtn.textContent = 'Start Game';
        startGameBtn.disabled = totalPot === 0;
        
        // Enable betting if game not in progress
        betInput.disabled = false;
        placeBetBtn.disabled = false;
        clearBetBtn.disabled = false;
        stakeOptions.forEach(option => {
            option.style.pointerEvents = 'auto';
        });
        chips.forEach(chip => {
            chip.style.pointerEvents = 'auto';
        });
    }
    
    // Start the game
    function startGame() {
        if (!gameStarted) {
            if (totalPot === 0) {
                alert('Please place a bet to start the game');
                return;
            }
            
            gameStarted = true;
            gameInProgress = true;
            startGameBtn.textContent = 'Hit Ball';
            
            // Disable betting during game
            betInput.disabled = true;
            placeBetBtn.disabled = true;
            clearBetBtn.disabled = true;
            stakeOptions.forEach(option => {
                option.style.pointerEvents = 'none';
            });
            chips.forEach(chip => {
                chip.style.pointerEvents = 'none';
            });
            
            // Start power bar animation
            powerInterval = setInterval(updatePower, 30);
        } else {
            // Hit the ball
            hitBall();
        }
    }
    
    // Update power bar
    function updatePower() {
        if (increasingPower) {
            power += 1;
            if (power >= 100) {
                increasingPower = false;
            }
        } else {
            power -= 1;
            if (power <= 0) {
                increasingPower = true;
            }
        }
        
        powerBar.style.width = `${power}%`;
    }
    
    // Hit the ball
    function hitBall() {
        // Stop power bar
        clearInterval(powerInterval);
        
        // Simulate ball movement (in a real game, this would use physics)
        setTimeout(() => {
            // Simulate pocketing a ball
            if (playerTurn) {
                playerBalls++;
                playerBallsCount.textContent = playerBalls;
                
                // Animate a random ball to pocket
                const availableBalls = Array.from(document.querySelectorAll('.pool-ball')).filter(ball => {
                    return ball.id !== 'ball-cue' && !ball.classList.contains('pocketed');
                });
                
                if (availableBalls.length > 0) {
                    const randomBall = availableBalls[Math.floor(Math.random() * availableBalls.length)];
                    randomBall.classList.add('pocketed');
                    randomBall.style.opacity = '0';
                    randomBall.style.transform = 'scale(0.5)';
                }
            } else {
                opponentBalls++;
                opponentBallsCount.textContent = opponentBalls;
                
                // Animate a random ball to pocket for opponent
                const availableBalls = Array.from(document.querySelectorAll('.pool-ball')).filter(ball => {
                    return ball.id !== 'ball-cue' && !ball.classList.contains('pocketed');
                });
                
                if (availableBalls.length > 0) {
                    const randomBall = availableBalls[Math.floor(Math.random() * availableBalls.length)];
                    randomBall.classList.add('pocketed');
                    randomBall.style.opacity = '0';
                    randomBall.style.transform = 'scale(0.5)';
                }
            }
            
            // Switch turns
            playerTurn = !playerTurn;
            
            // Reset power
            power = 0;
            powerBar.style.width = '0%';
            
            // Check for game end
            if (playerBalls >= 7 || opponentBalls >= 7) {
                const winner = playerBalls >= 7 ? 'You' : 'Opponent';
                
                // Update coins based on win/loss
                if (winner === 'You') {
                    userCoins += totalPot;
                    alert(`Congratulations! You won ${totalPot} coins!`);
                } else {
                    alert(`You lost the game and your bet of ${currentBet} coins.`);
                }
                
                // Update UI
                coinsAmount.textContent = userCoins;
                
                // Reset game and pot
                totalPot = 0;
                currentBet = 0;
                potAmount.textContent = '0 coins';
                betInput.value = '50';
                
                gameInProgress = false;
                initGame();
            } else {
                // Continue game
                startGameBtn.textContent = 'Hit Ball';
                
                // If it's opponent's turn, simulate after a delay
                if (!playerTurn) {
                    startGameBtn.disabled = true;
                    setTimeout(() => {
                        // Simulate opponent's shot
                        const randomPower = Math.floor(Math.random() * 100);
                        powerBar.style.width = `${randomPower}%`;
                        
                        setTimeout(() => {
                            hitBall();
                            startGameBtn.disabled = false;
                        }, 500);
                    }, 1500);
                } else {
                    // Start power bar animation for player's turn
                    powerInterval = setInterval(updatePower, 30);
                }
            }
        }, 1000);
    }
    
    // Place a bet
    function placeBet() {
        if (gameInProgress) {
            alert('Cannot place bet while game is in progress');
            return;
        }
        
        const betValue = parseInt(betInput.value);
        
        if (isNaN(betValue) || betValue <= 0) {
            alert('Please enter a valid bet amount');
            return;
        }
        
        if (betValue > userCoins) {
            alert('You do not have enough coins for this bet');
            return;
        }
        
        // Get min/max from active stake option
        const activeStake = document.querySelector('.stake-option.active');
        const minBet = parseInt(activeStake.dataset.min);
        const maxBet = parseInt(activeStake.dataset.max);
        
        if (betValue < minBet || betValue > maxBet) {
            alert(`Bet must be between ${minBet} and ${maxBet} for the selected stake level`);
            return;
        }
        
        // Update current bet and total pot
        currentBet = betValue;
        totalPot = currentBet * 2; // Player bet + house match
        
        // Update UI
        potAmount.textContent = `${totalPot} coins`;
        userCoins -= currentBet;
        coinsAmount.textContent = userCoins;
        
        // Enable start game button
        startGameBtn.disabled = false;
        
        alert(`Bet placed! ${currentBet} coins added to the pot. The house matches your bet for a total pot of ${totalPot} coins.`);
    }
    
    // Clear bet
    function clearBet() {
        if (gameInProgress) {
            alert('Cannot clear bet while game is in progress');
            return;
        }
        
        betInput.value = '50';
    }
    
    // Handle stake option selection
    function handleStakeSelection(e) {
        if (gameInProgress) return;
        
        // Remove active class from all options
        stakeOptions.forEach(option => {
            option.classList.remove('active');
        });
        
        // Add active class to clicked option
        e.currentTarget.classList.add('active');
        
        // Update bet input min/max
        const minBet = parseInt(e.currentTarget.dataset.min);
        const maxBet = parseInt(e.currentTarget.dataset.max);
        
        betInput.min = minBet;
        betInput.max = maxBet;
        betInput.value = minBet;
    }
    
    // Handle chip click
    function handleChipClick(e) {
        if (gameInProgress) return;
        
        const chipValue = parseInt(e.currentTarget.dataset.value);
        const currentValue = parseInt(betInput.value) || 0;
        
        betInput.value = currentValue + chipValue;
    }
    
    // Event listeners
    startGameBtn.addEventListener('click', startGame);
    resetGameBtn.addEventListener('click', initGame);
    placeBetBtn.addEventListener('click', placeBet);
    clearBetBtn.addEventListener('click', clearBet);
    
    stakeOptions.forEach(option => {
        option.addEventListener('click', handleStakeSelection);
    });
    
    chips.forEach(chip => {
        chip.addEventListener('click', handleChipClick);
    });
    
    // Initialize the game on load
    initGame();
    
    // Add CSS for the pool balls
    const style = document.createElement('style');
    style.textContent = `
        .pool-ball {
            position: absolute;
            border-radius: 50%;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            transition: all 0.5s ease;
        }
        
        .striped:before {
            content: '';
            position: absolute;
            top: 20%;
            left: 0;
            right: 0;
            height: 60%;
            background-color: white;
            border-radius: 50%;
            z-index: 1;
        }
        
        .ball-number {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: white;
            font-size: 10px;
            font-weight: bold;
            z-index: 2;
        }
        
        .pocketed {
            transition: all 0.5s ease;
        }
    `;
    document.head.appendChild(style);
});