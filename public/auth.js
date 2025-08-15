// DOM Elements for Auth
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');
const usernameDisplay = document.getElementById('username-display');
const coinsAmount = document.getElementById('coins-amount');

const loginModal = document.getElementById('login-modal');
const registerModal = document.getElementById('register-modal');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const switchToRegister = document.getElementById('switch-to-register');
const switchToLogin = document.getElementById('switch-to-login');

// API URL
const API_URL = 'http://localhost:3081/api';

// Auth State
let currentUser = null;
let token = localStorage.getItem('token');

// Update UI based on auth state
const updateUI = (isLoggedIn) => {
    if (isLoggedIn) {
        const username = localStorage.getItem('username');
        const coins = localStorage.getItem('coins');
        
        if (loginBtn) loginBtn.classList.add('hidden');
        if (registerBtn) registerBtn.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        if (userInfo) userInfo.classList.remove('hidden');
        
        if (usernameDisplay) usernameDisplay.textContent = username;
        if (coinsAmount) coinsAmount.textContent = coins || '1000';
    } else {
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (registerBtn) registerBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
        if (userInfo) userInfo.classList.add('hidden');
    }
};

// Event Listeners
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        if (loginModal) loginModal.style.display = 'block';
    });
}

if (registerBtn) {
    registerBtn.addEventListener('click', () => {
        if (registerModal) registerModal.style.display = 'block';
    });
}

if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        // Clear login data
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        localStorage.removeItem('coins');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('token');
        
        token = null;
        currentUser = null;
        
        updateUI(false);
        
        // Redirect to home page
        window.location.href = 'index.html';
    });
}

if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        if (loginModal) loginModal.style.display = 'none';
        if (registerModal) registerModal.style.display = 'block';
    });
}

if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        if (registerModal) registerModal.style.display = 'none';
        if (loginModal) loginModal.style.display = 'block';
    });
}

// Close modals
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', () => {
        if (loginModal) loginModal.style.display = 'none';
        if (registerModal) registerModal.style.display = 'none';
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

// Login form submission
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        // Check if this is an admin user
        const isAdmin = username.toLowerCase() === 'admin';
        
        // Save login state to localStorage
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', username);
        localStorage.setItem('coins', '1000');
        localStorage.setItem('isAdmin', isAdmin ? 'true' : 'false');
        
        // Update UI
        updateUI(true);
        
        // Close modal
        if (loginModal) loginModal.style.display = 'none';
    });
}

// Registration form submission
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        
        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        
        // Save login state to localStorage
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', username);
        localStorage.setItem('coins', '1000');
        localStorage.setItem('isAdmin', 'false'); // New users are not admins by default
        
        // Update UI
        updateUI(true);
        
        // Close modal
        if (registerModal) registerModal.style.display = 'none';
    });
}

// Check login status when page loads
// Check if user is logged in
function checkLoggedIn() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const userInfo = document.getElementById('user-info');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const usernameDisplay = document.getElementById('username-display');
    const coinsAmount = document.getElementById('coins-amount');

    if (currentUser) {
        // User is logged in
        if (userInfo) userInfo.classList.remove('hidden');
        if (loginBtn) loginBtn.classList.add('hidden');
        if (registerBtn) registerBtn.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        
        // Update username and coins display
        if (usernameDisplay) usernameDisplay.textContent = currentUser.username;
        if (coinsAmount) coinsAmount.textContent = currentUser.coins || 1000;
    } else {
        // User is not logged in
        if (userInfo) userInfo.classList.add('hidden');
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (registerBtn) registerBtn.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
    }
}

// Call this function when the page loads
document.addEventListener('DOMContentLoaded', function() {
    checkLoggedIn();
    
    // Login form submission handler
    document.getElementById('login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            // Use the existing coins from the user's data
            const currentUser = {
                username: user.username,
                coins: user.coins // This will preserve the user's existing coins
            };
            
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Close modal and refresh page
            document.getElementById('login-modal').style.display = 'none';
            window.location.reload();
        } else {
            alert('Invalid username or password');
        }
    });
});