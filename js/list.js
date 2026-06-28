// Product Listing Page Logic

const PRODUCTS_API = 'https://dummyjson.com/products?limit=194';

// State
let products = [];
let filteredProducts = [];
let categories = [];
let activeCategory = 'all';
let searchQuery = '';
let currentSort = 'default';

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const categoriesContainer = document.getElementById('categories-container');
const searchBar = document.getElementById('search-bar');
const sortBy = document.getElementById('sort-by');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    searchBar.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        applyFilters();
    });

    sortBy.addEventListener('change', (e) => {
        currentSort = e.target.value;
        applyFilters();
    });
}

// Fetch products from API
async function fetchProducts() {
    try {
        const response = await fetch(PRODUCTS_API);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        
        products = data.products;
        filteredProducts = [...products];
        
        // Extract categories dynamically
        extractCategories();
        
        // Render everything
        renderCategories();
        applyFilters();
        
    } catch (error) {
        console.error('Error fetching products:', error);
        productsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                </div>
                <h2>Failed to Load Products</h2>
                <p>Please check your internet connection and try again.</p>
                <button class="empty-state-btn" onclick="fetchProducts()">Retry Fetch</button>
            </div>
        `;
    }
}

// Extract unique categories
function extractCategories() {
    const rawCategories = products.map(p => p.category);
    // Remove duplicates and capitalize
    categories = ['all', ...new Set(rawCategories)];
}

// Render Category Chips
function renderCategories() {
    // Keep 'All' chip, and append others
    const allChip = categoriesContainer.firstElementChild;
    categoriesContainer.innerHTML = '';
    categoriesContainer.appendChild(allChip);
    
    categories.forEach(category => {
        if (category === 'all') return; // Skip, already present
        
        const chip = document.createElement('button');
        chip.className = 'category-chip';
        // Capitalize for display
        chip.textContent = category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        chip.setAttribute('data-category', category);
        
        chip.addEventListener('click', () => {
            document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeCategory = category;
            applyFilters();
        });
        
        categoriesContainer.appendChild(chip);
    });
    
    // Add click listener to the 'All' chip
    allChip.addEventListener('click', () => {
        document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
        allChip.classList.add('active');
        activeCategory = 'all';
        applyFilters();
    });
}

// Apply Search, Category Filters, and Sort
function applyFilters() {
    // 1. Filter by category
    filteredProducts = products.filter(product => {
        const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
        
        // 2. Filter by search query
        const matchesSearch = product.title.toLowerCase().includes(searchQuery) ||
                             product.description.toLowerCase().includes(searchQuery) ||
                             (product.brand && product.brand.toLowerCase().includes(searchQuery)) ||
                             product.category.toLowerCase().includes(searchQuery);
                             
        return matchesCategory && matchesSearch;
    });
    
    // 3. Apply sorting
    sortProducts();
    
    // 4. Render output
    renderProducts();
}

// Sort Products logic
function sortProducts() {
    if (currentSort === 'price-low') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-high') {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'rating') {
        filteredProducts.sort((a, b) => b.rating - a.rating);
    } else {
        // 'default' - order by product ID
        filteredProducts.sort((a, b) => a.id - b.id);
    }
}

// Render Products Grid
function renderProducts() {
    productsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                </div>
                <h2>No Products Found</h2>
                <p>We couldn't find any products matching your criteria. Try adjusting your filters or search terms.</p>
            </div>
        `;
        return;
    }
    
    filteredProducts.forEach(product => {
        // Calculate original price if there is a discount
        const originalPrice = product.discountPercentage 
            ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
            : null;
            
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-id', product.id);
        
        // Stars HTML
        const starsHtml = renderStars(product.rating);
        
        // Discount badge HTML
        const discountBadgeHtml = product.discountPercentage && product.discountPercentage > 5
            ? `<div class="discount-badge">-${Math.round(product.discountPercentage)}%</div>`
            : '';
            
        // Price Row HTML
        const priceRowHtml = originalPrice 
            ? `<span class="original-price">$${originalPrice}</span>
               <span class="current-price">$${product.price.toFixed(2)}</span>`
            : `<span class="current-price">$${product.price.toFixed(2)}</span>`;
            
        card.innerHTML = `
            <div class="product-image-container">
                ${discountBadgeHtml}
                <img class="product-image" src="${product.thumbnail}" alt="${product.title}" loading="lazy">
            </div>
            <div class="product-info">
                <div class="product-category">${product.category.replace('-', ' ')}</div>
                <h2 class="product-title">${product.title}</h2>
                <div class="rating-container">
                    <div class="stars">${starsHtml}</div>
                    <span class="rating-num">(${product.rating.toFixed(1)})</span>
                </div>
                <div class="product-price-row">
                    ${priceRowHtml}
                </div>
                <button class="add-to-cart-btn" data-id="${product.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                    </svg>
                    Add to Cart
                </button>
            </div>
        `;
        
        // Navigation on card click
        card.addEventListener('click', (e) => {
            // Prevent navigation if clicking on Add to Cart button
            if (e.target.closest('.add-to-cart-btn')) return;
            window.location.href = `product.html?id=${product.id}`;
        });
        
        // Add to Cart handler
        const addBtn = card.querySelector('.add-to-cart-btn');
        addBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            addToCart(product);
        });
        
        productsGrid.appendChild(card);
    });
}

// Helper to render rating stars
function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let starsHtml = '';
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            // Filled Star
            starsHtml += `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>`;
        } else if (i === fullStars + 1 && hasHalf) {
            // Half Star (using linear gradient clip path or a specific half SVG)
            // For simple modern look, a half-filled SVG:
            starsHtml += `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <defs>
                        <linearGradient id="halfGrad-${rating.toString().replace('.', '')}">
                            <stop offset="50%" stop-color="currentColor"/>
                            <stop offset="50%" stop-color="transparent" stop-opacity="1"/>
                        </linearGradient>
                    </defs>
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="url(#halfGrad-${rating.toString().replace('.', '')})"/>
                </svg>`;
        } else {
            // Empty Star
            starsHtml += `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>`;
        }
    }
    
    return starsHtml;
}
