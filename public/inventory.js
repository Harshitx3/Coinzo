document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    
    // Load inventory items
    loadInventory();
    
    // Category filtering
    const categories = document.querySelectorAll('.inventory-category');
    categories.forEach(category => {
        category.addEventListener('click', function() {
            // Remove active class from all categories
            categories.forEach(c => c.classList.remove('active'));
            // Add active class to clicked category
            this.classList.add('active');
            
            const selectedCategory = this.getAttribute('data-category');
            filterInventoryItems(selectedCategory);
        });
    });
});

// Function to load inventory items
function loadInventory() {
    const inventoryGrid = document.querySelector('.inventory-grid');
    const emptyInventory = document.querySelector('.empty-inventory');
    
    if (!inventoryGrid) return;
    
    // Clear existing items (except empty inventory message)
    Array.from(inventoryGrid.children).forEach(child => {
        if (!child.classList.contains('empty-inventory')) {
            child.remove();
        }
    });
    
    // Get current user's username
    const currentUser = localStorage.getItem('username');
    
    // Get all inventories from localStorage
    const allInventories = JSON.parse(localStorage.getItem('allUserInventories')) || {};
    
    // Get current user's inventory
    const inventory = allInventories[currentUser] || [];
    
    // If no inventory exists in the new format, try the old format for backward compatibility
    if (inventory.length === 0 && localStorage.getItem('userInventory')) {
        const oldInventory = JSON.parse(localStorage.getItem('userInventory')) || [];
        
        // If there are items in the old inventory, migrate them to the new format
        if (oldInventory.length > 0) {
            allInventories[currentUser] = oldInventory;
            localStorage.setItem('allUserInventories', JSON.stringify(allInventories));
        }
    }
    
    // Show empty inventory message if no items
    if (inventory.length === 0) {
        if (emptyInventory) {
            emptyInventory.classList.remove('hidden');
        }
        return;
    } else {
        if (emptyInventory) {
            emptyInventory.classList.add('hidden');
        }
    }
    
    // Display inventory items
    inventory.forEach(item => {
        const itemCard = document.createElement('div');
        itemCard.className = 'inventory-item';
        itemCard.setAttribute('data-category', item.category);
        itemCard.setAttribute('data-id', item.id);
        
        // Format purchase date
        const purchaseDate = new Date(item.purchaseDate);
        const formattedDate = purchaseDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        itemCard.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-info">
                <h3>${item.name}</h3>
                <p class="item-category">${getCategoryDisplayName(item.category)}</p>
                <p class="item-purchase-date">Purchased: ${formattedDate}</p>
                <button class="btn-view-details" data-id="${item.id}">View Details</button>
            </div>
        `;
        
        inventoryGrid.appendChild(itemCard);
    });
    
    // Add event listeners to view details buttons
    document.querySelectorAll('.btn-view-details').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = this.getAttribute('data-id');
            showItemDetails(itemId);
        });
    });
}

// Function to filter inventory items by category
function filterInventoryItems(category) {
    const items = document.querySelectorAll('.inventory-item');
    
    items.forEach(item => {
        if (category === 'all' || item.getAttribute('data-category') === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Function to show item details
function showItemDetails(itemId) {
    // Get inventory from localStorage
    const inventory = JSON.parse(localStorage.getItem('userInventory')) || [];
    const item = inventory.find(i => i.id.toString() === itemId.toString());
    
    if (!item) {
        alert('Item not found');
        return;
    }
    
    // Format purchase date
    const purchaseDate = new Date(item.purchaseDate);
    const formattedDate = purchaseDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Create modal content
    const modal = document.getElementById('item-details-modal');
    if (!modal) return;
    
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            <div class="item-details">
                <div class="item-details-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="item-details-info">
                    <h2>${item.name}</h2>
                    <p class="item-description">${item.description}</p>
                    <div class="item-meta">
                        <p><strong>Category:</strong> ${getCategoryDisplayName(item.category)}</p>
                        <p><strong>Purchase Date:</strong> ${formattedDate}</p>
                        <p><strong>Price Paid:</strong> <i class="fas fa-coins"></i> ${item.price}</p>
                    </div>
                    <div class="item-actions">
                        <button class="btn btn-primary" id="use-item" data-id="${item.id}">Use Item</button>
                        <button class="btn" id="gift-item" data-id="${item.id}">Gift to Friend</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Show modal
    modal.style.display = 'block';
    
    // Add event listeners
    document.querySelector('#item-details-modal .close').addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    // Use item button
    const useItemBtn = document.getElementById('use-item');
    if (useItemBtn) {
        useItemBtn.addEventListener('click', function() {
            alert(`You are now using the ${item.name}!`);
            modal.style.display = 'none';
        });
    }
    
    // Gift item button
    const giftItemBtn = document.getElementById('gift-item');
    if (giftItemBtn) {
        giftItemBtn.addEventListener('click', function() {
            alert('Gifting feature coming soon!');
        });
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Helper function to get display name for category
function getCategoryDisplayName(category) {
    const categoryMap = {
        'game-items': 'Game Items',
        'avatars': 'Avatars',
        'boosters': 'Boosters',
        'merchandise': 'Merchandise'
    };
    
    return categoryMap[category] || category;
}