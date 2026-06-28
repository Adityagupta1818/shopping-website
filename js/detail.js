// Product Details Page Logic

// Helper to get query parameter
function getProductIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// DOM Elements
const breadcrumbCategory = document.getElementById('breadcrumb-category');
const breadcrumbTitle = document.getElementById('breadcrumb-title');
const detailsLayout = document.getElementById('details-layout');
const reviewsGrid = document.getElementById('reviews-grid');
const relatedProductsGrid = document.getElementById('related-products-grid');

let currentProduct = null;
let selectedQuantity = 1;

// Init
document.addEventListener('DOMContentLoaded', () => {
    const id = getProductIdFromUrl();
    if (!id) {
        window.location.href = 'index.html';
        return;
    }
    fetchProductDetails(id);
});

// Fetch Single Product
async function fetchProductDetails(id) {
    try {
        const response = await fetch(`https://dummyjson.com/products/${id}`);
        if (!response.ok) throw new Error('Product not found');
        const product = await response.json();
        currentProduct = product;
        
        // Update document title
        document.title = `${product.title} | GlowCart`;
        
        // Render Breadcrumbs
        breadcrumbCategory.textContent = product.category.replace('-', ' ');
        breadcrumbCategory.style.cursor = 'pointer';
        breadcrumbCategory.addEventListener('click', () => {
            window.location.href = `index.html`; // Go back to shop (we could also pass filter in future)
        });
        breadcrumbTitle.textContent = product.title;
        
        // Render Details Page content
        renderProductGallery(product);
        renderProductInfo(product);
        renderReviews(product);
        fetchRelatedProducts(product);
        
    } catch (error) {
        console.error('Error fetching details:', error);
        detailsLayout.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; width: 100%;">
                <div class="empty-state-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                </div>
                <h2>Product Not Found</h2>
                <p>The product you are looking for does not exist or has been removed.</p>
                <a href="index.html" class="empty-state-btn">Back to Shop</a>
            </div>
        `;
    }
}

// Render Gallery
function renderProductGallery(product) {
    const galleryContainer = detailsLayout.querySelector('.gallery-container');
    galleryContainer.innerHTML = '';
    
    // Images array
    const images = product.images && product.images.length > 0 ? product.images : [product.thumbnail];
    
    // Viewport
    const viewport = document.createElement('div');
    viewport.className = 'main-image-viewport';
    viewport.innerHTML = `<img id="main-product-image" src="${images[0]}" alt="${product.title}">`;
    galleryContainer.appendChild(viewport);
    
    // Thumbnails if multiple images
    if (images.length > 1) {
        const thumbsGrid = document.createElement('div');
        thumbsGrid.className = 'thumbnails-grid';
        
        images.forEach((imgUrl, index) => {
            const thumb = document.createElement('div');
            thumb.className = `thumbnail-card ${index === 0 ? 'active' : ''}`;
            thumb.innerHTML = `<img src="${imgUrl}" alt="${product.title} Thumbnail ${index + 1}">`;
            
            // Swap image on click/hover
            const updateImage = () => {
                document.querySelectorAll('.thumbnail-card').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
                document.getElementById('main-product-image').src = imgUrl;
            };
            
            thumb.addEventListener('click', updateImage);
            thumb.addEventListener('mouseenter', updateImage);
            
            thumbsGrid.appendChild(thumb);
        });
        
        galleryContainer.appendChild(thumbsGrid);
    }
}

// Render Specs Info
function renderProductInfo(product) {
    const detailsContent = detailsLayout.querySelector('.details-content');
    detailsContent.innerHTML = '';
    
    // Original price calculation
    const originalPrice = product.discountPercentage 
        ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
        : null;
        
    const discountBadgeHtml = product.discountPercentage && product.discountPercentage > 5
        ? `<div class="discount-badge" style="position:relative; display:inline-block; top:0; left:0; width:fit-content; margin-left:12px;">-${Math.round(product.discountPercentage)}% OFF</div>`
        : '';
        
    const priceRowHtml = originalPrice 
        ? `<span class="details-original-price">$${originalPrice}</span>
           <span class="details-current-price">$${product.price.toFixed(2)}</span>
           ${discountBadgeHtml}`
        : `<span class="details-current-price">$${product.price.toFixed(2)}</span>`;
        
    // Stock Indicator
    let stockClass = 'stock-in';
    let stockText = `In Stock (${product.stock} available)`;
    let isOutOfStock = false;
    
    if (product.stock === 0) {
        stockClass = 'stock-out';
        stockText = 'Out of Stock';
        isOutOfStock = true;
    } else if (product.stock <= 10) {
        stockClass = 'stock-low';
        stockText = `Low Stock (only ${product.stock} left!)`;
    }
    
    // Stars HTML
    const starsHtml = renderStars(product.rating);
    
    // Brand name fallback
    const brandName = product.brand || 'GlowCart Select';
    
    // Dimensions HTML
    const dims = product.dimensions 
        ? `${product.dimensions.width} x ${product.dimensions.height} x ${product.dimensions.depth} cm` 
        : 'N/A';
        
    detailsContent.innerHTML = `
        <div class="details-brand">${brandName}</div>
        <h1 class="details-title">${product.title}</h1>
        
        <div class="details-rating rating-container">
            <div class="stars">${starsHtml}</div>
            <span class="rating-num" style="font-size:15px;">${product.rating.toFixed(1)} / 5.0 (${product.reviews ? product.reviews.length : 0} verified customer reviews)</span>
        </div>
        
        <div class="details-price-card">
            <div class="details-pricing">
                ${priceRowHtml}
            </div>
            <div class="stock-indicator ${stockClass}">
                <span class="stock-dot"></span>
                <span>${stockText}</span>
            </div>
        </div>
        
        <p class="details-description">${product.description}</p>
        
        <div class="meta-info-grid">
            <div class="meta-item">
                <span>Category:</span>
                <span style="text-transform: capitalize;">${product.category.replace('-', ' ')}</span>
            </div>
            <div class="meta-item">
                <span>SKU:</span>
                <span>${product.sku || 'N/A'}</span>
            </div>
            <div class="meta-item">
                <span>Weight:</span>
                <span>${product.weight ? product.weight + 'g' : 'N/A'}</span>
            </div>
            <div class="meta-item">
                <span>Dimensions:</span>
                <span>${dims}</span>
            </div>
            <div class="meta-item" style="grid-column: span 2;">
                <span>Warranty:</span>
                <span>${product.warrantyInformation || 'N/A'}</span>
            </div>
            <div class="meta-item" style="grid-column: span 2;">
                <span>Shipping:</span>
                <span>${product.shippingInformation || 'Standard shipping applies'}</span>
            </div>
            <div class="meta-item" style="grid-column: span 2;">
                <span>Returns:</span>
                <span>${product.returnPolicy || '30-day return policy'}</span>
            </div>
        </div>
        
        <div class="purchase-controls">
            <div class="quantity-selector">
                <button class="qty-btn" id="qty-minus" ${isOutOfStock ? 'disabled' : ''}>&minus;</button>
                <input type="number" class="qty-input" id="qty-input" value="1" min="1" max="${product.stock}" ${isOutOfStock ? 'disabled' : ''}>
                <button class="qty-btn" id="qty-plus" ${isOutOfStock ? 'disabled' : ''}>&plus;</button>
            </div>
            <button class="details-add-btn" id="add-to-cart-detail-btn" ${isOutOfStock ? 'disabled' : ''}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                </svg>
                ${isOutOfStock ? 'Out of Stock' : 'Add to Shopping Cart'}
            </button>
        </div>
    `;
    
    // Hook up Quantity selector events
    if (!isOutOfStock) {
        const qtyInput = document.getElementById('qty-input');
        const qtyMinus = document.getElementById('qty-minus');
        const qtyPlus = document.getElementById('qty-plus');
        
        const updateQtyValue = (val) => {
            let num = parseInt(val);
            if (isNaN(num) || num < 1) num = 1;
            if (num > product.stock) num = product.stock;
            qtyInput.value = num;
            selectedQuantity = num;
        };
        
        qtyMinus.addEventListener('click', () => updateQtyValue(parseInt(qtyInput.value) - 1));
        qtyPlus.addEventListener('click', () => updateQtyValue(parseInt(qtyInput.value) + 1));
        qtyInput.addEventListener('change', (e) => updateQtyValue(e.target.value));
        
        // Add to Cart Details Click
        const addBtn = document.getElementById('add-to-cart-detail-btn');
        addBtn.addEventListener('click', () => {
            addToCart(product, selectedQuantity);
        });
    }
}

// Render Customer Reviews
function renderReviews(product) {
    reviewsGrid.innerHTML = '';
    
    const reviews = product.reviews || [];
    
    if (reviews.length === 0) {
        reviewsGrid.innerHTML = `
            <div style="text-align: center; color: var(--text-secondary); padding: 20px; font-weight: 600;">
                No reviews yet for this product. Be the first to review!
            </div>
        `;
        return;
    }
    
    reviews.forEach(review => {
        const card = document.createElement('div');
        card.className = 'review-card';
        
        const date = new Date(review.date).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        card.innerHTML = `
            <div class="review-header">
                <div class="review-author">${review.reviewerName}</div>
                <div class="stars" style="color:var(--accent); font-size:12px;">${renderStars(review.rating)}</div>
                <div class="review-date">${date}</div>
            </div>
            <p class="review-comment">"${review.comment}"</p>
        `;
        reviewsGrid.appendChild(card);
    });
}

// Fetch and Render Related Products
async function fetchRelatedProducts(product) {
    try {
        relatedProductsGrid.innerHTML = `
            <div class="skeleton-card"><div class="skeleton-image skeleton"></div><div class="skeleton-text skeleton"></div></div>
            <div class="skeleton-card"><div class="skeleton-image skeleton"></div><div class="skeleton-text skeleton"></div></div>
            <div class="skeleton-card"><div class="skeleton-image skeleton"></div><div class="skeleton-text skeleton"></div></div>
            <div class="skeleton-card"><div class="skeleton-image skeleton"></div><div class="skeleton-text skeleton"></div></div>
        `;
        
        const response = await fetch(`https://dummyjson.com/products/category/${product.category}`);
        if (!response.ok) throw new Error('Could not load related products');
        
        const data = await response.json();
        
        // Filter out current product
        let related = data.products.filter(p => p.id !== product.id);
        
        // Take top 4 related products
        related = related.slice(0, 4);
        
        relatedProductsGrid.innerHTML = '';
        
        if (related.length === 0) {
            relatedProductsGrid.innerHTML = `<div style="grid-column:1/-1; color: var(--text-secondary); font-weight: 600;">No similar products found.</div>`;
            return;
        }
        
        related.forEach(prod => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.setAttribute('data-id', prod.id);
            
            const originalPrice = prod.discountPercentage 
                ? (prod.price / (1 - prod.discountPercentage / 100)).toFixed(2)
                : null;
                
            const priceRowHtml = originalPrice 
                ? `<span class="original-price">$${originalPrice}</span>
                   <span class="current-price">$${prod.price.toFixed(2)}</span>`
                : `<span class="current-price">$${prod.price.toFixed(2)}</span>`;
                
            card.innerHTML = `
                <div class="product-image-container">
                    <img class="product-image" src="${prod.thumbnail}" alt="${prod.title}" loading="lazy">
                </div>
                <div class="product-info">
                    <div class="product-category">${prod.category.replace('-', ' ')}</div>
                    <h3 class="product-title" style="font-size:16px; height:45px;">${prod.title}</h3>
                    <div class="rating-container">
                        <div class="stars">${renderStars(prod.rating)}</div>
                        <span class="rating-num">(${prod.rating.toFixed(1)})</span>
                    </div>
                    <div class="product-price-row">
                        ${priceRowHtml}
                    </div>
                </div>
            `;
            
            card.addEventListener('click', () => {
                window.location.href = `product.html?id=${prod.id}`;
            });
            
            relatedProductsGrid.appendChild(card);
        });
        
    } catch (error) {
        console.error('Error loading related products:', error);
        relatedProductsGrid.innerHTML = `<div style="grid-column:1/-1; color: var(--danger); font-weight:600;">Failed to load similar products.</div>`;
    }
}

// Helper to render rating stars
function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let starsHtml = '';
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            starsHtml += `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>`;
        } else if (i === fullStars + 1 && hasHalf) {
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
            starsHtml += `
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>`;
        }
    }
    return starsHtml;
}
