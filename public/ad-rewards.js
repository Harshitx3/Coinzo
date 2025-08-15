document.addEventListener('DOMContentLoaded', function() {
    const watchAdBtn = document.getElementById('watch-ad-btn');
    const takeSurveyBtn = document.getElementById('take-survey-btn');

    watchAdBtn?.addEventListener('click', function() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) {
            alert('Please login to earn coins');
            return;
        }

        // Simulate video ad
        watchAdBtn.disabled = true;
        watchAdBtn.textContent = 'Watching...';
        
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const userIndex = users.findIndex(u => u.username === currentUser.username);
            
            if (userIndex !== -1) {
                users[userIndex].coins += 50;
                currentUser.coins += 50;
                
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                document.getElementById('coins-amount').textContent = currentUser.coins;
                alert('Congratulations! You earned 50 coins!');
            }
            
            watchAdBtn.disabled = false;
            watchAdBtn.textContent = 'Watch Now';
        }, 30000); // 30 seconds
    });

    takeSurveyBtn?.addEventListener('click', function() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) {
            alert('Please login to earn coins');
            return;
        }
        
        // Redirect to survey page
        window.location.href = 'survey.html';
    });
});