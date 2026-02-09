// Enhanced Sample Data with more properties
let listings = [
    {
        id: 1, title: "Luxury Apartment in DHA", category: "rent", propertyType: "apartment",
        price: 75000, city: "lahore", location: "DHA Phase 5, Lahore",
        description: "Beautiful 3 bedroom apartment with modern amenities, parking, and 24/7 security.",
        images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=500", "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500"],
        bedrooms: 3, bathrooms: 2, area: "10 Marla", year: 2020,
        amenities: ["parking", "gym", "security"], date: "2024-01-15", views: 245, featured: true,
        owner: "Ahmed Khan", ownerPhone: "+923001234567", rating: 4.5, reviews: []
    },
    {
        id: 2, title: "Modern House for Sale", category: "sale", propertyType: "house",
        price: 15000000, city: "lahore", location: "Bahria Town, Lahore",
        description: "Spacious 5 marla house with 4 bedrooms, modern kitchen, and beautiful garden.",
        images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500", "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=500"],
        bedrooms: 4, bathrooms: 3, area: "5 Marla", year: 2021,
        amenities: ["parking", "garden", "security"], date: "2024-01-14", views: 189, featured: true,
        owner: "Sara Ali", ownerPhone: "+923009876543", rating: 4.8, reviews: []
    },
    {
        id: 3, title: "Commercial Plaza", category: "rent", propertyType: "commercial",
        price: 250000, city: "lahore", location: "Gulberg III, Lahore",
        description: "Prime location commercial plaza suitable for offices, showrooms, or retail.",
        images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500"],
        bedrooms: 0, bathrooms: 4, area: "2000 sq ft", year: 2019,
        amenities: ["parking", "elevator", "security"], date: "2024-01-13", views: 312, featured: false,
        owner: "Bilal Sheikh", ownerPhone: "+923007654321", rating: 4.2, reviews: []
    }
];

let currentUser = null;
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentPage = 1, itemsPerPage = 6, currentFilter = 'all', currentStep = 1;
let chatMessages = [];

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadListings();
    setupAllEventListeners();
    checkDarkMode();
    loadUserSession();
}

function setupAllEventListeners() {
    setupModalListeners();
    setupAuthListeners();
    setupListingListeners();
    setupSearchListeners();
    setupFormStepListeners();
    setupChatListeners();
    setupDashboardListeners();
    setupAdvancedFilters();
    
    document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);
    document.getElementById('notificationBtn').addEventListener('click', () => {
        document.getElementById('notificationsPanel').classList.toggle('active');
    });
}

function setupModalListeners() {
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) closeModals();
    });
}

function setupAuthListeners() {
    document.getElementById('loginBtn').addEventListener('click', () => {
        if (currentUser) {
            openModal(document.getElementById('dashboardModal'));
            loadDashboard('overview');
        } else {
            openModal(document.getElementById('loginModal'));
        }
    });
    
    document.getElementById('showSignup')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeModals();
        openModal(document.getElementById('signupModal'));
    });
    
    document.getElementById('showLogin')?.addEventListener('click', (e) => {
        e.preventDefault();
        closeModals();
        openModal(document.getElementById('loginModal'));
    });
    
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
}

function setupListingListeners() {
    document.getElementById('addListingBtn').addEventListener('click', () => {
        if (!currentUser) {
            showNotification('Please login to add a listing', 'warning');
            openModal(document.getElementById('loginModal'));
            return;
        }
        currentStep = 1;
        updateFormStep();
        openModal(document.getElementById('addListingModal'));
    });
    
    document.getElementById('addListingForm').addEventListener('submit', handleAddListing);
    
    const uploadArea = document.getElementById('uploadArea');
    const imageUpload = document.getElementById('imageUpload');
    
    uploadArea.addEventListener('click', () => imageUpload.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary)';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        imageUpload.files = e.dataTransfer.files;
        handleImagePreview({ target: imageUpload });
    });
    imageUpload.addEventListener('change', handleImagePreview);
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            currentPage = 1;
            loadListings();
        });
    });
    
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const category = e.currentTarget.dataset.category;
            currentFilter = category;
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            document.querySelector(`[data-filter="${category}"]`).classList.add('active');
            document.getElementById('listings').scrollIntoView({ behavior: 'smooth' });
            loadListings();
        });
    });
    
    document.getElementById('sortBy')?.addEventListener('change', (e) => {
        sortListings(e.target.value);
    });
}

function setupSearchListeners() {
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
}

function setupFormStepListeners() {
    document.getElementById('nextStep')?.addEventListener('click', () => {
        if (currentStep < 3) {
            currentStep++;
            updateFormStep();
        }
    });
    
    document.getElementById('prevStep')?.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            updateFormStep();
        }
    });
}

function setupChatListeners() {
    document.getElementById('sendMessage')?.addEventListener('click', sendChatMessage);
    document.getElementById('messageInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendChatMessage();
    });
}

function setupDashboardListeners() {
    document.querySelectorAll('.dashboard-nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.dashboard-nav a').forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            loadDashboard(e.target.dataset.tab);
        });
    });
}

function setupAdvancedFilters() {
    document.getElementById('advancedFilterBtn')?.addEventListener('click', () => {
        document.getElementById('advancedFilters').classList.toggle('active');
    });
}

function handleLogin(e) {
    e.preventDefault();
    const email = e.target[0].value;
    currentUser = { email, name: email.split('@')[0], id: Date.now() };
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUIForUser();
    closeModals();
    showNotification('Welcome back!', 'success');
}

function handleSignup(e) {
    e.preventDefault();
    const name = e.target[0].value;
    const email = e.target[1].value;
    currentUser = { email, name, id: Date.now() };
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUIForUser();
    closeModals();
    showNotification('Account created successfully!', 'success');
}

function loadUserSession() {
    const user = localStorage.getItem('user');
    if (user) {
        currentUser = JSON.parse(user);
        updateUIForUser();
    }
}

function updateUIForUser() {
    if (currentUser) {
        document.getElementById('loginBtn').innerHTML = `<i class="fas fa-user-circle"></i> ${currentUser.name}`;
    }
}

function loadListings() {
    let filteredListings = [...listings];
    
    if (currentFilter !== 'all') {
        filteredListings = filteredListings.filter(l => l.category === currentFilter);
    }
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedListings = filteredListings.slice(startIndex, startIndex + itemsPerPage);
    
    const grid = document.getElementById('listingsGrid');
    grid.innerHTML = paginatedListings.map(listing => createListingCard(listing)).join('');
    
    renderPagination(filteredListings.length);
    attachListingEvents();
}

function createListingCard(listing) {
    const isFavorite = favorites.includes(listing.id);
    const daysAgo = Math.floor((new Date() - new Date(listing.date)) / (1000 * 60 * 60 * 24));
    
    return `
        <div class="listing-card" data-id="${listing.id}">
            <div class="listing-image-container">
                <img src="${listing.images[0]}" alt="${listing.title}" class="listing-image">
                <span class="listing-badge">${listing.category.toUpperCase()}</span>
                <span class="verified-badge"><i class="fas fa-check-circle"></i> Verified</span>
            </div>
            <div class="listing-content">
                <h3 class="listing-title">${listing.title}</h3>
                <div class="listing-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${listing.location}</span>
                </div>
                <div class="listing-price">PKR ${listing.price.toLocaleString()} <small>/month</small></div>
                <div class="property-features">
                    ${listing.bedrooms ? `<div class="feature-item"><i class="fas fa-bed"></i> ${listing.bedrooms} Beds</div>` : ''}
                    ${listing.bathrooms ? `<div class="feature-item"><i class="fas fa-bath"></i> ${listing.bathrooms} Baths</div>` : ''}
                    ${listing.area ? `<div class="feature-item"><i class="fas fa-ruler-combined"></i> ${listing.area}</div>` : ''}
                </div>
                <div class="listing-owner">
                    <img src="https://ui-avatars.com/api/?name=${listing.owner}" class="owner-avatar" alt="${listing.owner}">
                    <div class="owner-info">
                        <strong>${listing.owner}</strong>
                        <span><i class="fas fa-star" style="color: #fbbf24;"></i> ${listing.rating}</span>
                    </div>
                </div>
                <div class="listing-meta">
                    <span><i class="fas fa-eye"></i> ${listing.views}</span>
                    <span><i class="fas fa-clock"></i> ${daysAgo}d ago</span>
                </div>
                <div class="listing-actions">
                    <button class="btn-icon-action favorite ${isFavorite ? 'active' : ''}" data-id="${listing.id}">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="btn-icon-action view-detail" data-id="${listing.id}">
                        <i class="fas fa-eye"></i> View
                    </button>
                </div>
            </div>
        </div>
    `;
}

function attachListingEvents() {
    document.querySelectorAll('.listing-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.listing-actions')) {
                showListingDetail(card.dataset.id);
            }
        });
    });
    
    document.querySelectorAll('.favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(btn.dataset.id);
        });
    });
    
    document.querySelectorAll('.view-detail').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            showListingDetail(btn.dataset.id);
        });
    });
}

function showListingDetail(id) {
    const listing = listings.find(l => l.id == id);
    if (!listing) return;
    
    listing.views++;
    
    const content = document.getElementById('detailContent');
    content.innerHTML = `
        <div class="detail-images">
            ${listing.images.map(img => `<img src="${img}" alt="${listing.title}">`).join('')}
        </div>
        <div class="detail-info">
            <h2>${listing.title}</h2>
            <div class="listing-location">
                <i class="fas fa-map-marker-alt"></i>
                <span>${listing.location}</span>
            </div>
            <div class="detail-price">PKR ${listing.price.toLocaleString()}</div>
            <div class="property-features">
                ${listing.bedrooms ? `<div class="feature-item"><i class="fas fa-bed"></i> ${listing.bedrooms} Bedrooms</div>` : ''}
                ${listing.bathrooms ? `<div class="feature-item"><i class="fas fa-bath"></i> ${listing.bathrooms} Bathrooms</div>` : ''}
                ${listing.area ? `<div class="feature-item"><i class="fas fa-ruler-combined"></i> ${listing.area}</div>` : ''}
                ${listing.year ? `<div class="feature-item"><i class="fas fa-calendar"></i> Built ${listing.year}</div>` : ''}
            </div>
            <p class="detail-description">${listing.description}</p>
            ${listing.amenities.length ? `
                <div style="margin: 20px 0;">
                    <h4>Amenities</h4>
                    <div class="property-features">
                        ${listing.amenities.map(a => `<div class="feature-item"><i class="fas fa-check"></i> ${a}</div>`).join('')}
                    </div>
                </div>
            ` : ''}
            <div class="listing-meta">
                <span><i class="fas fa-eye"></i> ${listing.views} views</span>
                <span><i class="fas fa-clock"></i> Posted ${new Date(listing.date).toLocaleDateString()}</span>
            </div>
        </div>
        <div class="contact-buttons">
            <button class="btn-contact btn-call" onclick="window.location.href='tel:${listing.ownerPhone}'">
                <i class="fas fa-phone"></i> Call
            </button>
            <button class="btn-contact btn-whatsapp" onclick="window.open('https://wa.me/${listing.ownerPhone.replace('+', '')}', '_blank')">
                <i class="fab fa-whatsapp"></i> WhatsApp
            </button>
            <button class="btn-contact btn-chat" onclick="openChat()">
                <i class="fas fa-comment"></i> Chat
            </button>
        </div>
    `;
    
    openModal(document.getElementById('detailModal'));
}

function openChat() {
    closeModals();
    openModal(document.getElementById('chatModal'));
}

function sendChatMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    if (!message) return;
    
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.innerHTML += `
        <div class="message sent">
            <p>${message}</p>
            <span>${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
    `;
    
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    setTimeout(() => {
        messagesContainer.innerHTML += `
            <div class="message received">
                <p>Thank you for your message. I'll get back to you soon!</p>
                <span>${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
        `;
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1000);
}

function handleAddListing(e) {
    e.preventDefault();
    const form = e.target;
    
    const newListing = {
        id: listings.length + 1,
        title: form.elements[0].value,
        propertyType: form.elements.propertyType.value,
        category: form.elements.category.value,
        price: parseInt(form.elements.price.value),
        city: form.elements.city.value,
        location: form.elements.location.value,
        bedrooms: parseInt(form.elements.bedrooms?.value) || 0,
        bathrooms: parseInt(form.elements.bathrooms?.value) || 0,
        area: form.elements.area?.value || '',
        year: parseInt(form.elements.year?.value) || new Date().getFullYear(),
        description: form.elements.description.value,
        amenities: Array.from(form.querySelectorAll('.amenities-grid input:checked')).map(cb => cb.value),
        images: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=500"],
        date: new Date().toISOString().split('T')[0],
        views: 0,
        featured: false,
        owner: currentUser.name,
        ownerPhone: form.elements.phone.value,
        rating: 5.0,
        reviews: []
    };
    
    listings.unshift(newListing);
    loadListings();
    closeModals();
    form.reset();
    currentStep = 1;
    showNotification('Listing added successfully!', 'success');
}

function handleImagePreview(e) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    
    Array.from(e.target.files).slice(0, 10).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.innerHTML += `<img src="${e.target.result}" class="preview-img">`;
        };
        reader.readAsDataURL(file);
    });
}

function updateFormStep() {
    document.querySelectorAll('.form-step').forEach((step, index) => {
        step.classList.toggle('active', index + 1 === currentStep);
    });
    
    document.querySelectorAll('.step').forEach((step, index) => {
        step.classList.toggle('active', index + 1 === currentStep);
        step.classList.toggle('completed', index + 1 < currentStep);
    });
    
    document.getElementById('prevStep').style.display = currentStep === 1 ? 'none' : 'block';
    document.getElementById('nextStep').style.display = currentStep === 3 ? 'none' : 'block';
    document.getElementById('submitListing').style.display = currentStep === 3 ? 'block' : 'none';
}

function handleSearch() {
    const city = document.getElementById('citySelect').value;
    const category = document.getElementById('categorySelect').value;
    const propertyType = document.getElementById('propertyType').value;
    const priceRange = document.getElementById('priceRange').value;
    
    let filtered = [...listings];
    
    if (city !== 'all') filtered = filtered.filter(l => l.city === city);
    if (category !== 'all') filtered = filtered.filter(l => l.category === category);
    if (propertyType !== 'all') filtered = filtered.filter(l => l.propertyType === propertyType);
    
    if (priceRange !== 'all') {
        const [min, max] = priceRange.split('-').map(Number);
        filtered = filtered.filter(l => l.price >= min && l.price <= max);
    }
    
    listings = filtered.length ? filtered : listings;
    loadListings();
    document.getElementById('listings').scrollIntoView({ behavior: 'smooth' });
}

function sortListings(sortBy) {
    switch(sortBy) {
        case 'newest':
            listings.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'oldest':
            listings.sort((a, b) => new Date(a.date) - new Date(b.date));
            break;
        case 'price-low':
            listings.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            listings.sort((a, b) => b.price - a.price);
            break;
        case 'popular':
            listings.sort((a, b) => b.views - a.views);
            break;
    }
    loadListings();
}

function toggleFavorite(id) {
    id = parseInt(id);
    const index = favorites.indexOf(id);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('Removed from favorites', 'info');
    } else {
        favorites.push(id);
        showNotification('Added to favorites', 'success');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    loadListings();
}

function loadDashboard(tab) {
    const content = document.getElementById('dashboardContent');
    
    switch(tab) {
        case 'overview':
            content.innerHTML = `
                <h2>Dashboard Overview</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-top: 20px;">
                    <div style="background: var(--primary); color: white; padding: 30px; border-radius: 12px;">
                        <h3>Total Listings</h3>
                        <p style="font-size: 2.5rem; font-weight: bold;">${listings.filter(l => l.owner === currentUser.name).length}</p>
                    </div>
                    <div style="background: var(--secondary); color: white; padding: 30px; border-radius: 12px;">
                        <h3>Favorites</h3>
                        <p style="font-size: 2.5rem; font-weight: bold;">${favorites.length}</p>
                    </div>
                    <div style="background: var(--warning); color: white; padding: 30px; border-radius: 12px;">
                        <h3>Total Views</h3>
                        <p style="font-size: 2.5rem; font-weight: bold;">${listings.reduce((sum, l) => sum + l.views, 0)}</p>
                    </div>
                </div>
            `;
            break;
        case 'my-listings':
            const myListings = listings.filter(l => l.owner === currentUser.name);
            content.innerHTML = `
                <h2>My Listings</h2>
                <div class="listings-grid" style="margin-top: 20px;">
                    ${myListings.map(l => createListingCard(l)).join('') || '<p>No listings yet</p>'}
                </div>
            `;
            attachListingEvents();
            break;
        case 'favorites':
            const favListings = listings.filter(l => favorites.includes(l.id));
            content.innerHTML = `
                <h2>Favorite Listings</h2>
                <div class="listings-grid" style="margin-top: 20px;">
                    ${favListings.map(l => createListingCard(l)).join('') || '<p>No favorites yet</p>'}
                </div>
            `;
            attachListingEvents();
            break;
        case 'messages':
            content.innerHTML = `<h2>Messages</h2><p>No messages yet</p>`;
            break;
        case 'settings':
            content.innerHTML = `
                <h2>Account Settings</h2>
                <button class="btn-primary" onclick="logout()" style="margin-top: 20px;">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            `;
            break;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    document.getElementById('loginBtn').innerHTML = 'Login';
    closeModals();
    showNotification('Logged out successfully', 'info');
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    if (currentPage > 1) html += `<button class="page-btn" onclick="changePage(${currentPage - 1})">Previous</button>`;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
        }
    }
    
    if (currentPage < totalPages) html += `<button class="page-btn" onclick="changePage(${currentPage + 1})">Next</button>`;
    pagination.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    loadListings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    document.getElementById('darkModeToggle').innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

function checkDarkMode() {
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-mode');
        document.getElementById('darkModeToggle').innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
    document.body.style.overflow = 'auto';
}

function showNotification(message, type = 'success') {
    const colors = { success: '#10b981', warning: '#f59e0b', info: '#3b82f6', error: '#ef4444' };
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed; top: 80px; right: 20px; background: ${colors[type]}; color: white;
        padding: 15px 25px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 3000; animation: slideIn 0.3s;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
