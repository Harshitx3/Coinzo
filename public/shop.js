document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin and show admin controls
    if (localStorage.getItem('isAdmin') === 'true') {
        document.body.setAttribute('data-admin', 'true');
        
        // Show admin controls section
        const adminControls = document.getElementById('admin-controls');
        if (adminControls) {
            adminControls.classList.remove('hidden');
        }
    }
    
    // Load products
    loadProducts();
    
    // Filter products by category
    const categoryButtons = document.querySelectorAll('.shop-category');
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Filter products
            const category = this.getAttribute('data-category');
            filterProducts(category);
        });
    });
    
    // Add product button (for admin)
    const addProductBtn = document.getElementById('add-product-btn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', function() {
            const addProductModal = document.getElementById('add-product-modal');
            if (addProductModal) {
                addProductModal.style.display = 'block';
            }
        });
    }
    
    // Close modals when clicking on close button
    const closeButtons = document.querySelectorAll('.modal .close');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Add product form submission
    const addProductForm = document.getElementById('add-product-form');
    if (addProductForm) {
        addProductForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('product-name').value;
            const description = document.getElementById('product-description').value;
            const category = document.getElementById('product-category').value;
            const price = parseInt(document.getElementById('product-price').value);
            const imageInput = document.getElementById('product-image');
            const badge = document.getElementById('product-badge').value;
            
            if (!imageInput || !imageInput.files.length) {
                alert('Please select an image for the product');
                return;
            }
            
            const file = imageInput.files[0];
            const reader = new FileReader();
            
            reader.onload = function(e) {
                try {
                    // Get the image data and compress it if needed
                    let imageData = e.target.result;
                    
                    // Create new product object with unique ID
                    const timestamp = Date.now();
                    const randomSuffix = Math.floor(Math.random() * 1000);
                    const newProduct = {
                        id: `${timestamp}-${randomSuffix}`, // More unique ID format
                        name: name,
                        description: description,
                        category: category,
                        price: price,
                        image: imageData,
                        badge: badge
                    };
                    
                    // Get existing products - handle potential JSON parse errors
                    let products = [];
                    try {
                        const storedProducts = localStorage.getItem('shopProducts');
                        products = storedProducts ? JSON.parse(storedProducts) : [];
                        // Ensure products is an array
                        if (!Array.isArray(products)) {
                            products = [];
                        }
                    } catch (error) {
                        console.error('Error parsing products from localStorage:', error);
                        products = [];
                    }
                    
                    // Add new product
                    products.push(newProduct);
                    
                    try {
                        // Save to localStorage
                        localStorage.setItem('shopProducts', JSON.stringify(products));
                        
                        // Reset form
                        addProductForm.reset();
                        const imagePreview = document.getElementById('image-preview');
                        if (imagePreview) {
                            imagePreview.innerHTML = '';
                            imagePreview.style.display = 'none';
                        }
                        
                        // Close modal
                        const addProductModal = document.getElementById('add-product-modal');
                        if (addProductModal) {
                            addProductModal.style.display = 'none';
                        }
                        
                        // Reload products
                        loadProducts();
                        
                        // Show success message
                        alert('Product added successfully!');
                    } catch (storageError) {
                        console.error('Error saving to localStorage:', storageError);
                        alert('The image may be too large. Please use a smaller image file.');
                    }
                } catch (error) {
                    console.error('Error adding product:', error);
                    alert('There was an error adding the product. Please try again with a smaller image.');
                }
            };
            
            reader.onerror = function() {
                alert('There was an error reading the image file. Please try again.');
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    // Image preview for add product
    const productImageInput = document.getElementById('product-image');
    if (productImageInput) {
        productImageInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const imagePreview = document.getElementById('image-preview');
                    imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                    imagePreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// Function to load products
function loadProducts() {
    const productsGrid = document.querySelector('.products-grid');
    if (!productsGrid) return;
    
    // Clear existing products
    productsGrid.innerHTML = '';
    
    // Get products from localStorage
    const products = JSON.parse(localStorage.getItem('shopProducts')) || [];
    
    // Display products
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.setAttribute('data-category', product.category);
        productCard.setAttribute('data-id', product.id);
        
        let badgeHTML = '';
        if (product.badge) {
            const badgeText = product.badge.replace('badge-', '');
            badgeHTML = `<span class="product-badge ${product.badge}">${badgeText.charAt(0).toUpperCase() + badgeText.slice(1)}</span>`;
        }
        
        // Add admin controls if user is admin
        let adminControlsHTML = '';
        if (localStorage.getItem('isAdmin') === 'true') {
            adminControlsHTML = `
                <div class="product-admin-controls">
                    <button class="admin-btn edit" data-id="${product.id}"><i class="fas fa-edit"></i></button>
                    <button class="admin-btn delete" data-id="${product.id}"><i class="fas fa-trash"></i></button>
                </div>
            `;
        }
        
        productCard.innerHTML = `
            ${badgeHTML}
            ${adminControlsHTML}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">
                    <i class="fas fa-coins"></i> ${product.price}
                </div>
                <button class="btn-buy" 
                    data-product-id="${product.id}" 
                    data-product-name="${product.name}" 
                    data-product-price="${product.price}" 
                    data-product-image="${product.image}">
                    Buy Now
                </button>
            </div>
        `;
        
        productsGrid.appendChild(productCard);
    });
    
    // Reattach event listeners to buy buttons
    const buyButtons = document.querySelectorAll('.btn-buy');
    buyButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (localStorage.getItem('isLoggedIn') !== 'true') {
                alert('Please login to purchase items');
                return;
            }
            
            const productId = this.getAttribute('data-product-id');
            const productName = this.getAttribute('data-product-name');
            const productPrice = parseInt(this.getAttribute('data-product-price'));
            const productImage = this.getAttribute('data-product-image');
            
            showPurchaseModal(productId, productName, productPrice, productImage);
        });
    });
    
    // Setup admin controls if user is admin
    if (localStorage.getItem('isAdmin') === 'true') {
        setupAdminControls();
    }
}

// Function to setup admin controls
function setupAdminControls() {
    // Edit buttons
    document.querySelectorAll('.admin-btn.edit').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const productId = this.getAttribute('data-id');
            editProduct(productId);
        });
    });
    
    // Delete buttons
    document.querySelectorAll('.admin-btn.delete').forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const productId = this.getAttribute('data-id');
            deleteProduct(productId);
        });
    });
}

// Function to edit product
function editProduct(productId) {
    // Get products from localStorage
    const products = JSON.parse(localStorage.getItem('shopProducts')) || [];
    const product = products.find(p => p.id.toString() === productId.toString());
    
    if (!product) {
        alert('Product not found');
        return;
    }
    
    // Create edit modal
    const editModal = document.createElement('div');
    editModal.className = 'modal';
    editModal.id = 'edit-product-modal';
    
    editModal.innerHTML = `
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2>Edit Product</h2>
            <form id="edit-product-form">
                <input type="hidden" id="edit-product-id" value="${product.id}">
                <div class="form-group">
                    <label for="edit-product-name">Product Name</label>
                    <input type="text" id="edit-product-name" value="${product.name}" required>
                </div>
                <div class="form-group">
                    <label for="edit-product-description">Description</label>
                    <textarea id="edit-product-description" required>${product.description}</textarea>
                </div>
                <div class="form-group">
                    <label for="edit-product-category">Category</label>
                    <select id="edit-product-category" required>
                        <option value="game-items" ${product.category === 'game-items' ? 'selected' : ''}>Game Items</option>
                        <option value="avatars" ${product.category === 'avatars' ? 'selected' : ''}>Avatars</option>
                        <option value="boosters" ${product.category === 'boosters' ? 'selected' : ''}>Boosters</option>
                        <option value="merchandise" ${product.category === 'merchandise' ? 'selected' : ''}>Merchandise</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="edit-product-price">Price (Coins)</label>
                    <input type="number" id="edit-product-price" min="1" value="${product.price}" required>
                </div>
                <div class="form-group">
                    <label>Current Image</label>
                    <div class="current-image">
                        <img src="${product.image}" alt="${product.name}">
                    </div>
                    <label for="edit-product-image">Change Image (optional)</label>
                    <input type="file" id="edit-product-image" accept="image/*">
                    <div id="edit-image-preview" class="image-preview"></div>
                </div>
                <div class="form-group">
                    <label for="edit-product-badge">Badge (Optional)</label>
                    <select id="edit-product-badge">
                        <option value="" ${!product.badge ? 'selected' : ''}>None</option>
                        <option value="badge-new" ${product.badge === 'badge-new' ? 'selected' : ''}>New</option>
                        <option value="badge-popular" ${product.badge === 'badge-popular' ? 'selected' : ''}>Popular</option>
                        <option value="badge-sale" ${product.badge === 'badge-sale' ? 'selected' : ''}>Sale</option>
                    </select>
                </div>
                <div class="edit-product-actions">
                    <button type="button" id="cancel-edit" class="btn">Cancel</button>
                    <button type="submit" class="btn btn-primary">Save Changes</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(editModal);
    editModal.style.display = 'block';
    
    // Handle image preview
    const editImageInput = document.getElementById('edit-product-image');
    const editImagePreview = document.getElementById('edit-image-preview');
    
    if (editImageInput) {
        editImageInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    editImagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                    editImagePreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Handle form submission
    const editForm = document.getElementById('edit-product-form');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const productId = document.getElementById('edit-product-id').value;
            const name = document.getElementById('edit-product-name').value;
            const description = document.getElementById('edit-product-description').value;
            const category = document.getElementById('edit-product-category').value;
            const price = parseInt(document.getElementById('edit-product-price').value);
            const badge = document.getElementById('edit-product-badge').value;
            
            // Get products from localStorage
            const products = JSON.parse(localStorage.getItem('shopProducts')) || [];
            
            // Find the product
            const productIndex = products.findIndex(p => p.id.toString() === productId.toString());
            
            if (productIndex === -1) {
                alert('Product not found');
                return;
            }
            
            // Update product data
            products[productIndex].name = name;
            products[productIndex].description = description;
            products[productIndex].category = category;
            products[productIndex].price = price;
            products[productIndex].badge = badge;
            
            // Update image if a new one was selected
            const imageInput = document.getElementById('edit-product-image');
            if (imageInput && imageInput.files.length > 0) {
                const file = imageInput.files[0];
                const reader = new FileReader();
                reader.onload = function(e) {
                    products[productIndex].image = e.target.result;
                    
                    // Save updated products to localStorage
                    localStorage.setItem('shopProducts', JSON.stringify(products));
                    
                    // Close modal
                    document.getElementById('edit-product-modal').remove();
                    
                    // Reload products
                    loadProducts();
                    
                    // Show success message
                    alert('Product updated successfully!');
                };
                reader.readAsDataURL(file);
            } else {
                // Save updated products to localStorage
                localStorage.setItem('shopProducts', JSON.stringify(products));
                
                // Close modal
                document.getElementById('edit-product-modal').remove();
                
                // Reload products
                loadProducts();
                
                // Show success message
                alert('Product updated successfully!');
            }
        });
    }
    
    // Handle cancel button
    const cancelButton = document.getElementById('cancel-edit');
    if (cancelButton) {
        cancelButton.addEventListener('click', function() {
            document.getElementById('edit-product-modal').remove();
        });
    }
    
    // Handle close button
    const closeButton = editModal.querySelector('.close');
    if (closeButton) {
        closeButton.addEventListener('click', function() {
            document.getElementById('edit-product-modal').remove();
        });
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === editModal) {
            document.getElementById('edit-product-modal').remove();
        }
    });
}

// Function to delete product
function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        return;
    }
    
    // Get products from localStorage
    const products = JSON.parse(localStorage.getItem('shopProducts')) || [];
    
    // Find the product
    const productIndex = products.findIndex(p => p.id.toString() === productId.toString());
    
    if (productIndex === -1) {
        alert('Product not found');
        return;
    }
    
    // Remove the product
    products.splice(productIndex, 1);
    
    // Save updated products to localStorage
    localStorage.setItem('shopProducts', JSON.stringify(products));
    
    // Reload products
    loadProducts();
    
    // Show success message
    alert('Product deleted successfully!');
}

// Function to filter products by category
function filterProducts(category) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-category') === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Function to show purchase modal
function showPurchaseModal(productId, productName, productPrice, productImage) {
    // Check if user has enough coins
    const userCoins = parseInt(localStorage.getItem('coins')) || 0;
    
    if (userCoins < productPrice) {
        alert(`You don't have enough coins to purchase this item. You need ${productPrice} coins.`);
        return;
    }
    
    // Confirm purchase
    if (confirm(`Are you sure you want to purchase ${productName} for ${productPrice} coins?`)) {
        // Deduct coins
        const newCoins = userCoins - productPrice;
        localStorage.setItem('coins', newCoins);
        
        // Update coins display
        const coinsAmount = document.getElementById('coins-amount');
        if (coinsAmount) {
            coinsAmount.textContent = newCoins;
        }
        
        // Add to inventory
        const inventory = JSON.parse(localStorage.getItem('inventory')) || [];
        inventory.push({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            purchasedAt: new Date().toISOString()
        });
        localStorage.setItem('inventory', JSON.stringify(inventory));
        
        // Show success message
        alert(`You have successfully purchased ${productName}! Check your inventory to view your items.`);
    }
}