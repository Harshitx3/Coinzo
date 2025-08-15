// API URL
const API_URL = 'http://localhost:3081/api';

// Function to update UI based on login status
function updateUI(isLoggedIn) {
    if (isLoggedIn) {
        const username = localStorage.getItem('username');
        const coins = localStorage.getItem('coins') || '1000';
        
        // Update display elements
        document.getElementById('username-display').textContent = username;
        document.getElementById('coins-amount').textContent = coins;
        
        // Show/hide appropriate elements
        document.getElementById('user-info').classList.remove('hidden');
        document.getElementById('logout-btn').classList.remove('hidden');
        document.getElementById('login-btn').classList.add('hidden');
        document.getElementById('register-btn').classList.add('hidden');
    } else {
        // Hide/show appropriate elements
        document.getElementById('user-info').classList.add('hidden');
        document.getElementById('logout-btn').classList.add('hidden');
        document.getElementById('login-btn').classList.remove('hidden');
        document.getElementById('register-btn').classList.remove('hidden');
    }
}

// Check login status when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in from localStorage
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');
    
    if (isLoggedIn && username) {
        updateUI(true);
    }
});