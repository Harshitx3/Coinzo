function updateUserInterface() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    const userInfo = document.getElementById('user-info');
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (currentUser) {
        // Find user in users array to get updated coin amount
        const userFromStorage = users.find(user => user.username === currentUser.username);
        const currentCoins = userFromStorage ? userFromStorage.coins : currentUser.coins;
        
        // Show user info and hide login/register buttons
        userInfo.classList.remove('hidden');
        loginBtn.classList.add('hidden');
        registerBtn.classList.add('hidden');
        logoutBtn.classList.remove('hidden');
        
        // Update username and coins display
        document.getElementById('username-display').textContent = currentUser.username;
        document.getElementById('coins-amount').textContent = currentCoins;
    } else {
        // Show login/register buttons and hide user info
        userInfo.classList.add('hidden');
        loginBtn.classList.remove('hidden');
        registerBtn.classList.remove('hidden');
        logoutBtn.classList.add('hidden');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', updateUserInterface);

// Add logout functionality
document.getElementById('logout-btn')?.addEventListener('click', function() {
    localStorage.removeItem('currentUser');
    window.location.reload();
});