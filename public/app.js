// DOM Elements
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');
const usernameDisplay = document.getElementById('username-display');
const coinsAmount = document.getElementById('coins-amount');
const playNowBtn = document.getElementById('play-now-btn');

const loginModal = document.getElementById('login-modal');
const registerModal = document.getElementById('register-modal');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const switchToRegister = document.getElementById('switch-to-register');
const switchToLogin = document.getElementById('switch-to-login');

const closeBtns = document.querySelectorAll('.close');

// API URL
const API_URL = 'http://localhost:3081/api';

// Auth State
let currentUser = null;
let token = localStorage.getItem('token');

// Check if user is logged in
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
                currentUser = data.user;
                updateUI(true);
            } else {
                // Token invalid
                localStorage.removeItem('token');
                token = null;
                updateUI(false);
            }
        } catch (error) {
            console.error('Auth check error:', error);
            updateUI(false);
        }
    } else {
        updateUI(false);
    }
};

// Update UI based on auth state
const updateUI = (isLoggedIn) => {
    if (isLoggedIn && currentUser) {
        loginBtn.classList.add('hidden');
        registerBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        userInfo.classList.remove('hidden');
        
        usernameDisplay.textContent = currentUser.username;
        coinsAmount.textContent = currentUser.coins;
    } else {
        loginBtn.classList.remove('hidden');
        registerBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
        userInfo.classList.add('hidden');
    }
};

// Event Listeners
loginBtn.addEventListener('click', () => {
    loginModal.style.display = 'block';
});

registerBtn.addEventListener('click', () => {
    registerModal.style.display = 'block';
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    token = null;
    currentUser = null;
    updateUI(false);
});

playNowBtn.addEventListener('click', () => {
    if (currentUser) {
        // Redirect to games page
        window.location.href = 'games.html';
    } else {
        // Show login modal
        loginModal.style.display = 'block';
    }
});

switchToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginModal.style.display = 'none';
    registerModal.style.display = 'block';
});

switchToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerModal.style.display = 'none';
    loginModal.style.display = 'block';
});

// Close modals
closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        loginModal.style.display = 'none';
        registerModal.style.display = 'none';
    });
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
        loginModal.style.display = 'none';
    }
    if (e.target === registerModal) {
        registerModal.style.display = 'none';
    }
});

// Form submissions
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            token = data.token;
            currentUser = data.user;
            
            localStorage.setItem('token', token);
            
            updateUI(true);
            loginModal.style.display = 'none';
            loginForm.reset();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred. Please try again.');
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            token = data.token;
            currentUser = data.user;
            
            localStorage.setItem('token', token);
            
            updateUI(true);
            registerModal.style.display = 'none';
            registerForm.reset();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('An error occurred. Please try again.');
    }
});

// Initialize app
checkAuth();

// Remove the commented-out code block and replace with proper event handlers
// Get all play buttons
const playButtons = document.querySelectorAll('.btn-play');

// Add click event listener to each play button
playButtons.forEach(button => {
    button.addEventListener('click', function(e) {
        // Stop event propagation to prevent card click from firing
        e.stopPropagation();
        
        // Get the game type from data-game attribute
        const gameType = this.getAttribute('data-game');
        
        console.log("Play button clicked for game:", gameType); // Debug log
        
        // Check if user is logged in
        if (!currentUser) {
            loginModal.style.display = 'block';
            return;
        }
        
        // Redirect to specific game page based on game type
        if (gameType === 'ludo') {
            console.log("Redirecting to ludo-game.html"); // Debug log
            window.location.href = 'ludo-game.html';
            return;
        } else if (gameType === 'snake-ladder') {
            window.location.href = 'snake-ladder-game.html';
            return;
        } else if (gameType === 'pool') {
            window.location.href = 'pool-game.html';
            return;
        } else if (gameType === 'carrom') {
            window.location.href = 'carrom-game.html';
            return;
        }
        
        // For other games or if no game type specified, use modal
        const gameTitle = this.parentElement.querySelector('h3').textContent;
        document.getElementById('game-title').textContent = gameTitle;
        document.getElementById('game-modal').style.display = 'block';
    });
});

// Handle card clicks (not button clicks)
const gameCards = document.querySelectorAll('.game-card');

gameCards.forEach(card => {
    card.addEventListener('click', function(e) {
        // Only handle clicks on the card itself, not on buttons
        if (!e.target.closest('.btn-play')) {
            if (!currentUser) {
                loginModal.style.display = 'block';
                return;
            }
            
            // Redirect to games page
            window.location.href = 'games.html';
        }
    });
});

// Carousel functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get carousel elements
    const carousel = document.querySelector('.promotional-carousel');
    const container = carousel.querySelector('.promo-container');
    const slides = carousel.querySelectorAll('.promo-banner');
    const prevBtn = carousel.querySelector('.prev');
    const nextBtn = carousel.querySelector('.next');
    const dots = carousel.querySelectorAll('.dot');
    
    let currentIndex = 0;
    const slideCount = slides.length;
    
    // Initialize carousel
    function initCarousel() {
        // Set initial position
        updateCarousel();
        
        // Add active class to first dot
        if (dots.length > 0) {
            dots[0].classList.add('active');
        }
        
        // Set up event listeners
        prevBtn.addEventListener('click', showPrevSlide);
        nextBtn.addEventListener('click', showNextSlide);
        
        // Set up dot navigation
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                currentIndex = index;
                updateCarousel();
            });
        });
        
        // Auto slide every 5 seconds
        setInterval(showNextSlide, 5000);
    }
    
    function updateCarousel() {
        // Hide all slides
        slides.forEach(slide => {
            slide.style.display = 'none';
        });
        
        // Show current slide
        slides[currentIndex].style.display = 'flex';
        
        // Update dots
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    function showNextSlide() {
        currentIndex = (currentIndex + 1) % slideCount;
        updateCarousel();
    }
    
    function showPrevSlide() {
        currentIndex = (currentIndex - 1 + slideCount) % slideCount;
        updateCarousel();
    }
    
    // Initialize the carousel
    initCarousel();
});