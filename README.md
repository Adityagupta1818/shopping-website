<<<<<<< HEAD
# GlowCart - Premium Vanilla E-Commerce App

A modern, highly aesthetic e-commerce web application built using standard **HTML5, CSS3, and Vanilla JavaScript**.

This project connects to the **DummyJSON API** to load products dynamically, search/sort/filter catalog entries, display details and reviews for individual items, suggest related products, and handle a fully persistent shopping cart and bill breakdown.

---

## 🌟 Key Features

1. **Task 1: Product Listing Page (`index.html`)**
   - **Dynamic Grid**: Displays up to 194 products fetched from the DummyJSON API.
   - **Skeleton Loading**: Displays modern pulse skeleton loaders while the API call is in progress.
   - **Instant Search**: Client-side searching matching titles, descriptions, brand, or category.
   - **Category Filters**: Horizontally scrollable category chips extracted dynamically from the product dataset.
   - **Multi-Sort**: Sort products by Featured, Price (Low to High), Price (High to Low), or Customer Rating.
   - **Fast Action Add**: Add products directly to your cart from the grid card without navigating away.

2. **Task 2: Detailed Product Page (`product.html`)**
   - **Interactive Gallery**: Main image viewport with clickable/hoverable thumbnail navigation.
   - **Smart Inventory Alerts**: Dynamic stock level notifications (e.g., green for In Stock, amber for Low Stock, red/disabled button for Out of Stock).
   - **Metadata Breakdown**: Displays weight, SKU, dimensions, shipping time, warranty, and return policies.
   - **Customer Reviews**: Dynamic review panels displaying reviewer names, stars, dates, and comments.
   - **Smart Recommendations**: Auto-fetches and displays 4 similar products from the same category.

3. **Task 3: Persistent Shopping Cart & Bill Summary (`cart.html`)**
   - **Shared State**: Persists cart items (`localStorage`) seamlessly across pages.
   - **Quantity Editors**: Increase/decrease quantities dynamically with immediate subtotal updates.
   - **Micro-Animations**: Slide-out transition animations when removing items.
   - **Promo Coupons**: Supports codes like `SAVE10` (10% off the subtotal) and `FREESHIP` (makes shipping free).
   - **Accurate Bill Breakdown**: Calculates Subtotal, Discount Deductions, Shipping Fee ($15.00, free over $150.00 or with FREESHIP coupon), 5% Tax, and Final Total.
   - **Checkout Confirmation**: Generates a random reference number (`#GC-XXXXX`) and displays a success popup.

4. **Bonus & UX Extras**
   - **Sleek Light/Dark Mode**: Modern dual-theme toggler that remembers user preferences via local storage.
   - **Toast Notifications**: Interactive floating toast notifications for cart events.
   - **Fully Responsive Design**: Optimized layout for smartphones, tablets, laptops, and desktops.

---

## 📂 Project Structure

```text
mernproject/
│
├── index.html          # Listing page (Hero, Search, Sorting, Categories, Product cards grid)
├── product.html        # Product detail layout (Gallery, Specifications, Review panels, Recommendations)
├── cart.html           # Cart listings, invoice breakdown, promo coupons, checkout success modal
│
├── css/
│   └── style.css       # Design System (Variables, light/dark themes, grids, cards, animations)
│
└── js/
    ├── cart-helper.js  # Shared logic (Theme toggle setup, persistent cart CRUD, badges, toasts)
    ├── list.js         # Listing page controllers (Fetch, search, sort, filter chips, rating stars)
    ├── detail.js       # Detail page controllers (URL query parser, image selector, reviews, related)
    └── cart.js         # Cart page controllers (List render, billing math, coupons, modal popup triggers)
```

---

## 🚀 How to Run Locally

Since this app uses vanilla HTML, CSS, and JS:
1. **Direct Access**: Double-click `index.html` to open it in your browser.
2. **Local Server (Recommended)**:
   - For the best experience (avoiding occasional browser security limitations on URL param navigation or local file requests), serve the files.
   - If you have VS Code, right-click `index.html` and select **Open with Live Server**.
   - Alternatively, run the following in terminal/command prompt:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Or using Node
     npx serve
     ```
     Then navigate to `http://localhost:8000` or `http://localhost:3000`.

---

## 🔌 API Integration

- **All Products**: `https://dummyjson.com/products?limit=194`
- **Single Product Details**: `https://dummyjson.com/products/{id}`
- **Category Filter**: `https://dummyjson.com/products/category/{category_name}`
=======
# shopping-website
Ecommerce project using HTML CSS JavaScript
>>>>>>> 7074b6dd5542a5816cb1bfdcbab7e4a50ff6a6f6
