// Shopping Cart and Checkout Logic

// DOM Elements
const cartItemsContainer = document.getElementById('cart-items-container');
const summaryCard = document.getElementById('summary-card');
const summarySubtotal = document.getElementById('summary-subtotal');
const summaryDiscount = document.getElementById('summary-discount');
const discountRow = document.getElementById('discount-row');
const discountLabel = document.getElementById('discount-label');
const summaryShipping = document.getElementById('summary-shipping');
const summaryTax = document.getElementById('summary-tax');
const summaryTotal = document.getElementById('summary-total');
const couponInput = document.getElementById('coupon-input');
const couponApplyBtn = document.getElementById('coupon-apply-btn');
const couponMsg = document.getElementById('coupon-msg');
const checkoutBtn = document.getElementById('checkout-btn');
const modalOverlay = document.getElementById('checkout-modal-overlay');
const modalCloseBtn = document.getElementById('modal-close-btn');
const orderRefNum = document.getElementById('order-ref-num');

// Coupons state
let appliedCoupon = null; // 'SAVE10' or 'FREESHIP'

// Init
document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    setupCartListeners();
});

// Setup events
function setupCartListeners() {
    couponApplyBtn.addEventListener('click', () => {
        const code = couponInput.value.trim().toUpperCase();
        applyPromoCode(code);
    });
    
    checkoutBtn.addEventListener('click', handleCheckout);
    
    modalCloseBtn.addEventListener('click', () => {
        // Clear Cart
        saveCart([]);
        modalOverlay.classList.remove('active');
        window.location.href = 'index.html';
    });
}

// Render Cart
function renderCart() {
    const cart = getCart();
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        // Empty State
        cartItemsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
                    </svg>
                </div>
                <h2>Your Shopping Cart is Empty</h2>
                <p>Add some products to your cart and they will show up here.</p>
                <a href="index.html" class="empty-state-btn">Shop Now</a>
            </div>
        `;
        summaryCard.style.display = 'none';
        return;
    }
    
    summaryCard.style.display = 'block';
    
    // Render list items
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        const card = document.createElement('div');
        card.className = 'cart-card';
        card.setAttribute('data-id', item.id);
        
        card.innerHTML = `
            <div class="cart-card-image">
                <img src="${item.thumbnail}" alt="${item.title}">
            </div>
            
            <div class="cart-card-details">
                <a href="product.html?id=${item.id}" class="cart-card-title">${item.title}</a>
                <span class="cart-card-price">$${item.price.toFixed(2)}</span>
            </div>
            
            <div class="quantity-selector" style="height:36px;">
                <button class="qty-btn" data-action="minus" data-id="${item.id}" style="width:36px; height:36px;">&minus;</button>
                <input type="number" class="qty-input" data-id="${item.id}" value="${item.quantity}" min="1" style="width:40px; height:36px; border:none;" readOnly>
                <button class="qty-btn" data-action="plus" data-id="${item.id}" style="width:36px; height:36px;">&plus;</button>
            </div>
            
            <span class="cart-card-subtotal">$${subtotal.toFixed(2)}</span>
            
            <button class="remove-cart-item" data-id="${item.id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
            </button>
        `;
        
        // Quantity Controls
        const minusBtn = card.querySelector('[data-action="minus"]');
        const plusBtn = card.querySelector('[data-action="plus"]');
        
        minusBtn.addEventListener('click', () => {
            if (item.quantity > 1) {
                updateCartQuantity(item.id, item.quantity - 1);
                renderCart();
            }
        });
        
        plusBtn.addEventListener('click', () => {
            updateCartQuantity(item.id, item.quantity + 1);
            renderCart();
        });
        
        // Remove Item click (with modern slide animation)
        const removeBtn = card.querySelector('.remove-cart-item');
        removeBtn.addEventListener('click', () => {
            card.classList.add('removing');
            card.addEventListener('animationend', () => {
                removeFromCart(item.id);
                renderCart();
            });
        });
        
        cartItemsContainer.appendChild(card);
    });
    
    // Recalculate summary details
    calculateBillSummary();
}

// Calculate Bill summary
function calculateBillSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // 1. Discount calculation
    let discount = 0;
    if (appliedCoupon === 'SAVE10') {
        discount = subtotal * 0.10;
        discountLabel.textContent = '10%';
        discountRow.style.display = 'flex';
    } else {
        discountRow.style.display = 'none';
    }
    
    // 2. Shipping calculation (Free over $150 or if FREESHIP applied)
    let shipping = 15.00;
    if (subtotal >= 150.00 || appliedCoupon === 'FREESHIP') {
        shipping = 0.00;
    }
    
    // 3. Tax calculation (5% of discounted subtotal)
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * 0.05;
    
    // 4. Total calculation
    const total = taxableAmount + shipping + tax;
    
    // Display values
    summarySubtotal.textContent = `$${subtotal.toFixed(2)}`;
    summaryDiscount.textContent = `-$${discount.toFixed(2)}`;
    summaryShipping.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    summaryTax.textContent = `$${tax.toFixed(2)}`;
    summaryTotal.textContent = `$${total.toFixed(2)}`;
}

// Apply Promo Code
function applyPromoCode(code) {
    couponMsg.style.display = 'block';
    
    if (code === 'SAVE10') {
        appliedCoupon = 'SAVE10';
        couponMsg.textContent = 'Coupon "SAVE10" applied! 10% off subtotal.';
        couponMsg.className = 'coupon-message success';
        calculateBillSummary();
    } else if (code === 'FREESHIP') {
        appliedCoupon = 'FREESHIP';
        couponMsg.textContent = 'Coupon "FREESHIP" applied! Free shipping on order.';
        couponMsg.className = 'coupon-message success';
        calculateBillSummary();
    } else if (code === '') {
        appliedCoupon = null;
        couponMsg.style.display = 'none';
        calculateBillSummary();
    } else {
        couponMsg.textContent = 'Invalid promo code. Try "SAVE10" or "FREESHIP".';
        couponMsg.className = 'coupon-message error';
        appliedCoupon = null;
        calculateBillSummary();
    }
}

// Handle checkout logic
function handleCheckout() {
    // Generate order reference number
    const rand = Math.floor(10000 + Math.random() * 90000);
    orderRefNum.textContent = `#GC-${rand}`;
    
    // Trigger Success Modal
    modalOverlay.classList.add('active');
}
