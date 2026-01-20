// --- Configuration ---
// TO USER: Replace this with your actual Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDfL09hg0QJk_WBcZiqQde7qAIYXpHzyMg",
    authDomain: "ecommerce-c027b.firebaseapp.com",
    projectId: "ecommerce-c027b",
    storageBucket: "ecommerce-c027b.firebasestorage.app",
    messagingSenderId: "776886992702",
    appId: "1:776886992702:web:231eaebf1b6fadf9a6f66f"
};

// Initialize Firebase (Compat)
let db;
try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    console.log("Firebase initialized");
} catch (e) {
    console.warn("Firebase initialization failed (likely missing config). App will work in offline mode.");
}

// --- State ---
const products = [
    {
        id: 1,
        name: "CyberPunk Headphones",
        price: 349,
        image: "images/cyberpunk_headphones_1765693408603.png",
        desc: "Noise cancelling, zero-gravity fit. Experience immersive audio with advanced noise cancellation technology and a comfortable design that feels weightless.",
        category: "audio",
        rating: 4.8,
        reviews: 124,
        featured: true,
        badge: "new"
    },
    {
        id: 2,
        name: "Holo-Smartwatch",
        price: 299,
        image: "images/neon_smartwatch_1765693429092.png",
        desc: "Holographic display, biometrics. Revolutionary holographic interface with comprehensive health monitoring and futuristic design.",
        category: "wearables",
        rating: 4.6,
        reviews: 89,
        featured: true,
        badge: null
    },
    {
        id: 3,
        name: "Neo-VR Headset",
        price: 899,
        image: "images/vr_headset_future_1765693445023.png",
        desc: "8K per eye, tactile feedback. Step into the future with ultra-high resolution displays and haptic feedback that brings virtual worlds to life.",
        category: "vr",
        rating: 4.9,
        reviews: 203,
        featured: true,
        badge: "sale"
    },
    {
        id: 4,
        name: "Pro-Optic Camera",
        price: 1299,
        image: "images/pro_camera_lens_1765693462761.png",
        desc: "Mirrorless, low-light master. Professional-grade photography with exceptional low-light performance and cutting-edge sensor technology.",
        category: "camera",
        rating: 4.7,
        reviews: 156,
        featured: false,
        badge: null
    },
    {
        id: 5,
        name: "Quantum Keyboard",
        price: 199,
        image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=500&q=80",
        desc: "Mechanical, RGB syncing. Premium mechanical switches with customizable RGB lighting that syncs across all your devices.",
        category: "accessories",
        rating: 4.5,
        reviews: 78,
        featured: false,
        badge: null
    },
    {
        id: 6,
        name: "Smart Watch",
        price: 1000,
        image: "images/sm.png",
        desc: "360 sound, anti-gravity base. Experience immersive 360-degree audio with a mesmerizing levitating design that defies gravity.",
        category: "audio",
        rating: 4.4,
        reviews: 92,
        featured: false,
        badge: "new"
    }
];

let cart = [];
let currentCategory = 'all';
let searchQuery = '';

// --- DOM Elements ---
const productsGrid = document.getElementById('products-grid');
const featuredGrid = document.getElementById('featured-grid');
const cartBtn = document.getElementById('cart-btn');
const cartBadge = document.getElementById('cart-badge');
const cartModalOverlay = document.getElementById('cart-modal-overlay');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartCountHeader = document.getElementById('cart-count-header');
const checkoutBtn = document.getElementById('checkout-btn');
const toast = document.getElementById('toast');
const searchInput = document.getElementById('search-input');
const categoryBtns = document.querySelectorAll('.category-btn');
const productModalOverlay = document.getElementById('product-modal-overlay');
const closeProductModalBtn = document.getElementById('close-product-modal');
const productModalContent = document.getElementById('product-modal-content');
const newsletterForm = document.getElementById('newsletter-form');
const feedbackForm = document.getElementById('feedback-form');

// --- Initialization ---
// Wait for DOM to be fully loaded just in case
document.addEventListener('DOMContentLoaded', () => {
    init();
});

function init() {
    console.log("Initializing app...");
    renderFeaturedProducts();
    renderProducts();
    setupEventListeners();
}

// --- Functions ---
function getFilteredProducts() {
    return products.filter(product => {
        const matchesCategory = currentCategory === 'all' || product.category === currentCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.desc.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });
}

function renderFeaturedProducts() {
    if (!featuredGrid) return;
    const featured = products.filter(p => p.featured);
    featuredGrid.innerHTML = featured.map(product => `
        <div class="featured-card" data-id="${product.id}">
            ${product.badge ? `<div class="featured-badge">${product.badge.toUpperCase()}</div>` : ''}
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/400x400/111/00f0ff?text=No+Image'">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <div class="product-rating">
                    <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
                    <span class="rating-text">${product.rating} (${product.reviews})</span>
                </div>
                <span class="price">$${product.price}</span>
                <button class="add-to-cart-btn" data-id="${product.id}">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function renderProducts() {
    if (!productsGrid) return;
    const filteredProducts = getFilteredProducts();
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem; color: var(--text-muted);">
                <span class="material-icons-round" style="font-size: 4rem; margin-bottom: 1rem; display: block;">search_off</span>
                <h3>No products found</h3>
                <p>Try adjusting your search or category filter</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-id="${product.id}">
            ${product.badge ? `<div class="product-badge ${product.badge}">${product.badge.toUpperCase()}</div>` : ''}
            <button class="view-details-btn" data-id="${product.id}">
                <span class="material-icons-round">visibility</span>
            </button>
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/400x400/111/00f0ff?text=No+Image'">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <div class="product-rating">
                    <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
                    <span class="rating-text">${product.rating} (${product.reviews})</span>
                </div>
                <span class="price">$${product.price}</span>
                <button class="add-to-cart-btn" data-id="${product.id}">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
    console.log(`Rendered ${filteredProducts.length} products`);
}

function showProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    productModalContent.innerHTML = `
        <div class="product-modal-image">
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/400x400/111/00f0ff?text=No+Image'">
        </div>
        <div class="product-modal-info">
            <h2>${product.name}</h2>
            <div class="product-rating">
                <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
                <span class="rating-text">${product.rating} (${product.reviews} reviews)</span>
            </div>
            <span class="price">$${product.price}</span>
            <p class="desc">${product.desc}</p>
            <div class="product-modal-actions">
                <button class="add-to-cart-modal-btn" data-id="${product.id}">
                    Add to Cart
                </button>
                <button class="close-modal-btn" id="close-modal-btn">Close</button>
            </div>
        </div>
    `;
    
    productModalOverlay.classList.add('open');
    
    // Add event listeners for modal buttons
    const addToCartModalBtn = productModalContent.querySelector('.add-to-cart-modal-btn');
    const closeModalBtn = productModalContent.querySelector('#close-modal-btn');
    
    if (addToCartModalBtn) {
        addToCartModalBtn.addEventListener('click', () => {
            addToCart(product.id);
            toggleProductModal(false);
        });
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => toggleProductModal(false));
    }
}

function toggleProductModal(show) {
    if (show) {
        productModalOverlay.classList.add('open');
    } else {
        productModalOverlay.classList.remove('open');
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    showToast(`Added ${product.name} to cart`);
}

function updateCartUI() {
    // Update Badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;
    cartCountHeader.textContent = totalItems;

    // Update List
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <span class="item-price">$${item.price} x ${item.quantity}</span>
                </div>
                <div class="cart-item-actions">
                    <span class="item-total">$${item.price * item.quantity}</span>
                    <button class="remove-btn" data-id="${item.id}">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Update Total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `$${total.toFixed(2)}`;
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

async function handleCheckout() {
    if (cart.length === 0) return;

    // Loading state
    const originalText = checkoutBtn.innerHTML;
    checkoutBtn.innerHTML = 'Processing...';
    checkoutBtn.disabled = true;

    try {
        const orderData = {
            items: cart,
            totalAmount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'new'
        };

        if (db) {
            await db.collection("orders").add(orderData);
            showToast("Order placed successfully! 🚀");
            cart = [];
            updateCartUI();
            toggleCart(false);
        } else {
            // Simulated success if DB not init
            console.log("Mock Order Data:", orderData);
            setTimeout(() => {
                showToast("Order placed! (Simulated - No DB)");
                cart = [];
                updateCartUI();
                toggleCart(false);
            }, 1000);
        }

    } catch (error) {
        console.error("Checkout Error:", error);
        showToast("Error placing order. See console.");
    } finally {
        checkoutBtn.innerHTML = originalText;
        checkoutBtn.disabled = false;
    }
}

function toggleCart(show) {
    if (show) {
        cartModalOverlay.classList.add('open');
    } else {
        cartModalOverlay.classList.remove('open');
    }
}

function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function setupEventListeners() {
    // Open/Close Cart
    cartBtn.addEventListener('click', () => toggleCart(true));
    closeCartBtn.addEventListener('click', () => toggleCart(false));
    cartModalOverlay.addEventListener('click', (e) => {
        if (e.target === cartModalOverlay) toggleCart(false);
    });

    // Product Modal
    closeProductModalBtn.addEventListener('click', () => toggleProductModal(false));
    productModalOverlay.addEventListener('click', (e) => {
        if (e.target === productModalOverlay) toggleProductModal(false);
    });

    // Add to Cart Delegate
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (btn) {
            e.stopPropagation();
            addToCart(Number(btn.dataset.id));
        }
    });

    // View Product Details
    document.addEventListener('click', (e) => {
        const viewBtn = e.target.closest('.view-details-btn');
        if (viewBtn) {
            e.stopPropagation();
            showProductModal(Number(viewBtn.dataset.id));
        }
        
        // Also allow clicking on product card to view details
        const productCard = e.target.closest('.product-card');
        if (productCard && !e.target.closest('.add-to-cart-btn') && !e.target.closest('.view-details-btn')) {
            const productId = Number(productCard.dataset.id);
            if (productId) showProductModal(productId);
        }
        
        // Featured cards
        const featuredCard = e.target.closest('.featured-card');
        if (featuredCard && !e.target.closest('.add-to-cart-btn')) {
            const productId = Number(featuredCard.dataset.id);
            if (productId) showProductModal(productId);
        }
    });

    // Remove from Cart Delegate
    cartItemsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.remove-btn');
        if (btn) {
            removeFromCart(Number(btn.dataset.id));
        }
    });

    // Checkout
    checkoutBtn.addEventListener('click', handleCheckout);

    // Search
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            renderProducts();
        });
    }

    // Category Filters
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderProducts();
        });
    });

    // Newsletter Form
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('newsletter-email').value;
            if (email) {
                showToast('Thanks for subscribing! 🎉');
                newsletterForm.reset();
                
                // Optionally save to Firebase
                if (db) {
                    db.collection('newsletter').add({
                        email: email,
                        subscribedAt: firebase.firestore.FieldValue.serverTimestamp()
                    }).catch(err => console.error('Newsletter signup error:', err));
                }
            }
        });
    }

    // Feedback Form (Validation via JS)
    // NOTE: Kept simple and exam-friendly; does not touch cart/search/Firebase order logic.
    if (feedbackForm) {
        const nameInput = document.getElementById('feedback-name');
        const emailInput = document.getElementById('feedback-email');
        const mobileInput = document.getElementById('feedback-mobile');
        const messageInput = document.getElementById('feedback-message');

        // Helpers to show/clear errors below inputs + highlight invalid fields
        function setFieldError(inputEl, errorElId, message) {
            const errorEl = document.getElementById(errorElId);
            if (errorEl) errorEl.textContent = message;
            if (inputEl) inputEl.classList.add('input-error');
        }

        function clearFieldError(inputEl, errorElId) {
            const errorEl = document.getElementById(errorElId);
            if (errorEl) errorEl.textContent = '';
            if (inputEl) inputEl.classList.remove('input-error');
        }

        // Basic email format check (simple + readable)
        function isValidEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }

        // Mobile validation: allow only numbers, exactly 10 digits if entered
        function normalizeMobile(raw) {
            return String(raw || '').trim();
        }

        // Optional: restrict typing to digits (still validates on submit)
        if (mobileInput) {
            mobileInput.addEventListener('input', () => {
                // Keep only digits (exam-friendly UX)
                mobileInput.value = mobileInput.value.replace(/\D/g, '');
            });
        }

        // Clear errors as user types
        if (nameInput) nameInput.addEventListener('input', () => clearFieldError(nameInput, 'feedback-name-error'));
        if (emailInput) emailInput.addEventListener('input', () => clearFieldError(emailInput, 'feedback-email-error'));
        if (mobileInput) mobileInput.addEventListener('input', () => clearFieldError(mobileInput, 'feedback-mobile-error'));
        if (messageInput) messageInput.addEventListener('input', () => clearFieldError(messageInput, 'feedback-message-error'));

        feedbackForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Prevent submission if validation fails (and for SPA behavior)

            // Reset errors
            clearFieldError(nameInput, 'feedback-name-error');
            clearFieldError(emailInput, 'feedback-email-error');
            clearFieldError(mobileInput, 'feedback-mobile-error');
            clearFieldError(messageInput, 'feedback-message-error');

            const name = String(nameInput?.value || '').trim();
            const email = String(emailInput?.value || '').trim();
            const mobile = normalizeMobile(mobileInput?.value);
            const message = String(messageInput?.value || '').trim();

            let isValid = true;
            let firstInvalid = null;

            // Name → cannot be empty
            if (!name) {
                isValid = false;
                firstInvalid = firstInvalid || nameInput;
                setFieldError(nameInput, 'feedback-name-error', 'Name is required.');
            }

            // Email → cannot be empty AND must be valid format
            if (!email) {
                isValid = false;
                firstInvalid = firstInvalid || emailInput;
                setFieldError(emailInput, 'feedback-email-error', 'Email is required.');
            } else if (!isValidEmail(email)) {
                isValid = false;
                firstInvalid = firstInvalid || emailInput;
                setFieldError(emailInput, 'feedback-email-error', 'Please enter a valid email address.');
            }

            // Mobile number → allow only numbers, exactly 10 digits if entered
            if (mobile) {
                if (!/^\d+$/.test(mobile)) {
                    isValid = false;
                    firstInvalid = firstInvalid || mobileInput;
                    setFieldError(mobileInput, 'feedback-mobile-error', 'Mobile number can contain digits only.');
                } else if (mobile.length !== 10) {
                    isValid = false;
                    firstInvalid = firstInvalid || mobileInput;
                    setFieldError(mobileInput, 'feedback-mobile-error', 'Mobile number must be exactly 10 digits.');
                }
            }

            // Feedback message → cannot be empty
            if (!message) {
                isValid = false;
                firstInvalid = firstInvalid || messageInput;
                setFieldError(messageInput, 'feedback-message-error', 'Feedback message is required.');
            }

            if (!isValid) {
                if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
                return;
            }

            const feedbackData = {
                name,
                email,
                mobile: mobile || null,
                message,
                createdAt: db ? firebase.firestore.FieldValue.serverTimestamp() : new Date().toISOString()
            };

            // Success (toast) + clear form
            showToast('Thanks for your feedback! ✅');
            feedbackForm.reset();

            // Optional: log to console for exam/demo
            console.log('Feedback submitted:', feedbackData);

            // Optional: save to Firebase if configured (does not break offline mode)
            if (db) {
                try {
                    await db.collection('feedback').add(feedbackData);
                } catch (err) {
                    console.error('Feedback save error:', err);
                }
            }
        });
    }
}
