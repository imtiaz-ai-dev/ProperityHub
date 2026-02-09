// Sample Data
let listings = [
    {
        id: 1,
        title: "Luxury Apartment in DHA",
        category: "rent",
        price: 75000,
        city: "lahore",
        location: "DHA Phase 5, Lahore",
        description: "Beautiful 3 bedroom apartment with modern amenities, parking, and 24/7 security.",
        images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=500", "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500"],
        date: "2024-01-15",
        views: 245,
        featured: true,
        status: "available"
    },
    {
        id: 2,
        title: "Modern House for Sale",
        category: "sale",
        price: 15000000,
        city: "lahore",
        location: "Bahria Town, Lahore",
        description: "Spacious 5 marla house with 4 bedrooms, modern kitchen, and beautiful garden.",
        images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500", "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=500"],
        date: "2024-01-14",
        views: 189,
        featured: true,
        status: "available"
    },
    {
        id: 3,
        title: "Commercial Plaza for Rent",
        category: "rent",
        price: 250000,
        city: "lahore",
        location: "Gulberg III, Lahore",
        description: "Prime location commercial plaza suitable for offices, showrooms, or retail.",
        images: ["https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500", "https://images.unsplash.com/photo-1497366216548-37526070297c?w=500"],
        date: "2024-01-13",
        views: 312,
        featured: false,
        status: "available"
    },
    {
        id: 4,
        title: "Cozy Studio Apartment",
        category: "rent",
        price: 35000,
        city: "lahore",
        location: "Johar Town, Lahore",
        description: "Perfect for students or young professionals. Fully furnished with all utilities.",
        images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500", "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=500"],
        date: "2024-01-12",
        views: 156,
        featured: false,
        status: "available"
    },
    {
        id: 5,
        title: "Farmhouse with Land",
        category: "buy",
        price: 25000000,
        city: "lahore",
        location: "Bedian Road, Lahore",
        description: "Beautiful farmhouse on 2 kanal land with fruit trees and water supply.",
        images: ["https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=500", "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=500"],
        date: "2024-01-11",
        views: 278,
        featured: true,
        status: "available"
    },
    {
        id: 6,
        title: "Office Space in IT Tower",
        category: "rent",
        price: 180000,
        city: "lahore",
        location: "Arfa Tower, Lahore",
        description: "Modern office space with high-speed internet, parking, and conference rooms.",
        images: ["https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=500", "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=500"],
        date: "2024-01-10",
        views: 201,
        featured: false,
        status: "available"
    }
];

let currentUser = null;
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentPage = 1;
let itemsPerPage = 6;
let currentFilter = 'all';
let searchQuery = '';

// DOM Elements
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const addListingModal = document.getElementById('addListingModal');
const detailModal = document.getElementById('detailModal');
const notificationsPanel = document.getElementById('notificationsPanel');
const listingsGrid = document.getElementById('listingsGrid');
const loginBtn = document.getElementById('loginBtn');
const addListingBtn = document.getElementById('addListingBtn');
const notificationBtn = document.getElementById('notificationBtn');
const darkModeToggle = document.getElementById('darkModeToggle');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadListings();
    setupEventListeners();
    checkDarkMode();
    loadUserSession();
});

// Event Listeners
function setupEventListeners() {
    // Modal Controls
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModals();
        }
    });

    // Auth
    loginBtn.addEventListener('click', () => openModal(loginModal));
    document.getElementById('showSignup').addEventListener('click', (e) => {
        e.preventDefault();
        closeModals();
        openModal(signupModal);
    });
    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        closeModals();
        openModal(loginModal);
    });

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);

    // Listings
    addListingBtn.addEventListener('click', () => {
        if (!currentUser) {
            alert('Please login to add a listing');
            openModal(loginModal);
            return;
        }
        openModal(addListingModal);
    });

    document.getElementById('addListingForm').addEventListener('submit', handleAddListing);
    document.getElementById('imageUpload').addEventListener('change', handleImagePreview);

    // Search & Filter
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('searchInput').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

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

    // Notifications
    notificationBtn.addEventListener('click', () => {
        notificationsPanel.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
        if (!notificationBtn.contains(e.target) && !notificationsPanel.contains(e.target)) {
            notificationsPanel.classList.remove('active');
        }
    });

    // Dark Mode
    darkModeToggle.addEventListener('click', toggleDarkMode);
}

// Authentication
function handleLogin(e) {
    e.preventDefault();
    const email = e.target[0].value;
    currentUser = { email, name: email.split('@')[0] };
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUIForUser();
    closeModals();
    showNotification('Login successful!');
}

function handleSignup(e) {
    e.preventDefault();
    const name = e.target[0].value;
    const email = e.target[1].value;
    currentUser = { email, name };
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUIForUser();
    closeModals();
    showNotification('Account created successfully!');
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
        loginBtn.textContent = currentUser.name;
        loginBtn.onclick = logout;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    loginBtn.textContent = 'Login';
    loginBtn.onclick = () => openModal(loginModal);
    showNotification('Logged out successfully!');
}

// Listings Management
function loadListings() {
    let filteredListings = listings;

    // Apply category filter
    if (currentFilter !== 'all') {
        filteredListings = filteredListings.filter(l => l.category === currentFilter);
    }

    // Apply search
    if (searchQuery) {
        filteredListings = filteredListings.filter(l => 
            l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            l.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
            l.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    // Pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedListings = filteredListings.slice(startIndex, endIndex);

    // Render
    listingsGrid.innerHTML = paginatedListings.map(listing => createListingCard(listing)).join('');

    // Pagination controls
    renderPagination(filteredListings.length);

    // Add event listeners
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
}

function createListingCard(listing) {
    const isFavorite = favorites.includes(listing.id);
    const daysAgo = Math.floor((new Date() - new Date(listing.date)) / (1000 * 60 * 60 * 24));

    return `
        <div class="listing-card" data-id="${listing.id}">
            <div style="position: relative;">
                <img src="${listing.images[0]}" alt="${listing.title}" class="listing-image">
                <span class="listing-badge">${listing.category.toUpperCase()}</span>
            </div>
            <div class="listing-content">
                <div class="listing-header">
                    <div>
                        <h3 class="listing-title">${listing.title}</h3>
                        <div class="listing-location">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${listing.location}</span>
                        </div>
                    </div>
                </div>
                <div class="listing-price">PKR ${listing.price.toLocaleString()}</div>
                <div class="listing-meta">
                    <span><i class="fas fa-eye"></i> ${listing.views}</span>
                    <span><i class="fas fa-clock"></i> ${daysAgo}d ago</span>
                    ${listing.featured ? '<span><i class="fas fa-star"></i> Featured</span>' : ''}
                </div>
                <div class="listing-actions">
                    <button class="btn-icon-action favorite ${isFavorite ? 'active' : ''}" data-id="${listing.id}">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="btn-icon-action" onclick="event.stopPropagation(); showListingDetail(${listing.id})">
                        <i class="fas fa-eye"></i> View
                    </button>
                </div>
            </div>
        </div>
    `;
}

function showListingDetail(id) {
    const listing = listings.find(l => l.id == id);
    if (!listing) return;

    // Increment views
    listing.views++;

    const detailContent = document.getElementById('detailContent');
    detailContent.innerHTML = `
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
            <p class="detail-description">${listing.description}</p>
            <div class="listing-meta">
                <span><i class="fas fa-eye"></i> ${listing.views} views</span>
                <span><i class="fas fa-clock"></i> Posted ${new Date(listing.date).toLocaleDateString()}</span>
                <span><i class="fas fa-tag"></i> ${listing.category.toUpperCase()}</span>
            </div>
        </div>
        <div class="contact-buttons">
            <button class="btn-contact btn-call" onclick="window.location.href='tel:+923001234567'">
                <i class="fas fa-phone"></i> Call
            </button>
            <button class="btn-contact btn-whatsapp" onclick="window.open('https://wa.me/923001234567', '_blank')">
                <i class="fab fa-whatsapp"></i> WhatsApp
            </button>
            <button class="btn-contact btn-chat">
                <i class="fas fa-comment"></i> Chat
            </button>
        </div>
    `;

    openModal(detailModal);
}

function handleAddListing(e) {
    e.preventDefault();
    const form = e.target;
    
    const newListing = {
        id: listings.length + 1,
        title: form[0].value,
        category: form[1].value,
        price: parseInt(form[2].value),
        city: form[3].value,
        location: form[4].value,
        description: form[5].value,
        images: ["https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=500"],
        date: new Date().toISOString().split('T')[0],
        views: 0,
        featured: false,
        status: "available"
    };

    listings.unshift(newListing);
    loadListings();
    closeModals();
    form.reset();
    document.getElementById('imagePreview').innerHTML = '';
    showNotification('Listing added successfully!');
}

function handleImagePreview(e) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    
    Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.className = 'preview-img';
            preview.appendChild(img);
        };
        reader.readAsDataURL(file);
    });
}

// Search & Filter
function handleSearch() {
    searchQuery = document.getElementById('searchInput').value;
    const city = document.getElementById('citySelect').value;
    const category = document.getElementById('categorySelect').value;
    
    if (category !== 'all') {
        currentFilter = category;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-filter="${category}"]`).classList.add('active');
    }
    
    currentPage = 1;
    loadListings();
    document.getElementById('listings').scrollIntoView({ behavior: 'smooth' });
}

// Favorites
function toggleFavorite(id) {
    id = parseInt(id);
    const index = favorites.indexOf(id);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('Removed from favorites');
    } else {
        favorites.push(id);
        showNotification('Added to favorites');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    loadListings();
}

// Pagination
function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';
    
    if (currentPage > 1) {
        html += `<button class="page-btn" onclick="changePage(${currentPage - 1})">Previous</button>`;
    }
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<span>...</span>`;
        }
    }
    
    if (currentPage < totalPages) {
        html += `<button class="page-btn" onclick="changePage(${currentPage + 1})">Next</button>`;
    }
    
    pagination.innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    loadListings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Dark Mode
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    darkModeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

function checkDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

// Modal Controls
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = 'auto';
}

// Notifications
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 3000;
        animation: slideIn 0.3s;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Navigation smooth scroll
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        }
    });
});

// Pull to refresh simulation
let startY = 0;
document.addEventListener('touchstart', (e) => {
    startY = e.touches[0].pageY;
});

document.addEventListener('touchmove', (e) => {
    const currentY = e.touches[0].pageY;
    if (currentY - startY > 100 && window.scrollY === 0) {
        loadListings();
        showNotification('Refreshed!');
    }
});
