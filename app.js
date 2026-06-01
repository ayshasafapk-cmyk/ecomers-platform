/* ==========================================
   AuraGlow Botanicals - Premium Application Logic
   ========================================== */

// Skincare Products Database
const PRODUCTS = [
    {
        id: 1,
        title: "Daily Glow Serum",
        category: "Serums & Treatments",
        price: 38.00,
        rating: 4.9,
        reviewsCount: 148,
        imageClass: "serum-style",
        imagePath: "assets/product_serum.png",
        hasRealImage: true,
        tag: "Bestseller",
        tagClass: "tag-bestseller",
        desc: "A lightweight, rapid-absorption facial oil infused with rosehip oil and aloe vera extract. Crafted to deliver glowing skin daily, with zero irritation or side effects.",
        benefits: ["Intense Hydration", "Natural Radiance", "Zero Synthetics"]
    },
    {
        id: 2,
        title: "Soothing Chamomile Cream",
        category: "Moisturizers",
        price: 32.00,
        rating: 4.8,
        reviewsCount: 92,
        imageClass: "cream-style",
        imagePath: "",
        hasRealImage: false,
        tag: "New",
        tagClass: "tag-new",
        desc: "A whipped daily moisturizer combining cold-pressed chamomile and organic shea butter. Locks in essential moisture without clogging pores. Perfect for sensitive skin.",
        benefits: ["Soothing Relief", "Barrier Repair", "Perfect Daily Hydration"]
    },
    {
        id: 3,
        title: "Rose Water Hydrosol",
        category: "Toners & Mists",
        price: 24.00,
        rating: 4.9,
        reviewsCount: 205,
        imageClass: "mist-style",
        imagePath: "",
        hasRealImage: false,
        tag: "Daily Essential",
        tagClass: "tag-new",
        desc: "100% pure steam-distilled organic rose water. A balancing facial mist that immediately refreshes, tones, and preps the skin. Free from drying alcohol.",
        benefits: ["PH Balancing", "Instant Hydration Boost", "Zero Additives"]
    },
    {
        id: 4,
        title: "Calendula Recovery Balm",
        category: "Salves & Balms",
        price: 28.00,
        rating: 5.0,
        reviewsCount: 67,
        imageClass: "balm-style",
        imagePath: "",
        hasRealImage: false,
        tag: "Small Batch",
        tagClass: "tag-bestseller",
        desc: "An intensive botanical salve infused with hand-picked calendula flower extract. Formulated to calm inflammation, soothe dry patches, and protect against daily stressors.",
        benefits: ["Restorative Support", "Calms Irritation", "Deeply Nutritive"]
    }
];

// Global Application State
let state = {
    cart: JSON.parse(localStorage.getItem('auraglow_cart')) || [],
    quizSelections: {
        skinType: "",
        primaryGoal: ""
    },
    activeReviewIndex: 0,
    freeShippingThreshold: 60.00
};

// DOM Elements Cache
const DOM = {
    header: document.querySelector('.header'),
    cartBadge: document.querySelector('.cart-badge'),
    cartCountText: document.querySelector('.cart-drawer-count'),
    cartItemsList: document.getElementById('cart-items'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartOverlay: document.getElementById('cart-drawer-overlay'),
    shippingProgress: document.getElementById('shipping-progress-fill'),
    shippingText: document.getElementById('shipping-text-status'),
    subtotal: document.getElementById('cart-subtotal'),
    shippingCost: document.getElementById('cart-shipping'),
    total: document.getElementById('cart-total'),
    checkoutModal: document.getElementById('checkout-modal-overlay'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutModalBody: document.querySelector('.checkout-modal-body'),
    checkoutSuccessView: document.getElementById('checkout-success-view'),
    orderSummaryItems: document.getElementById('order-summary-items'),
    orderSummaryTotal: document.getElementById('order-summary-total'),

    // Quiz Elements
    quizStep1: document.getElementById('quiz-step-1'),
    quizStep2: document.getElementById('quiz-step-2'),
    quizResults: document.getElementById('quiz-results'),
    quizProgressFill: document.getElementById('quiz-progress-fill'),
    quizOptions: document.querySelectorAll('.quiz-option-card'),
    btnNextQuiz: document.getElementById('btn-next-quiz'),
    btnBackQuiz: document.getElementById('btn-back-quiz'),
    btnResetQuiz: document.getElementById('btn-reset-quiz'),
    morningSteps: document.getElementById('morning-routine-steps'),
    eveningSteps: document.getElementById('evening-routine-steps'),
    routineTitle: document.getElementById('routine-title'),

    // Ingredient Spotlight
    ingredientTabs: document.querySelectorAll('.ingredient-tab'),
    ingredientContents: document.querySelectorAll('.ingredient-content'),

    // Reviews Carousel
    reviews: document.querySelectorAll('.review-card'),
    dots: document.querySelectorAll('.dot'),

    // Mobile Navigation
    mobileToggle: document.querySelector('.mobile-menu-toggle'),
    navMenu: document.querySelector('.nav-menu')
};

// ==========================================
// Initialization & Core Events
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupEventListeners();
    setupIntersectionObserver();
});

function initApp() {
    renderCart();
    updateCartBadge();
    initReviewCarousel();
}

function setupEventListeners() {
    // Scroll behavior
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            DOM.header.classList.add('scrolled');
        } else {
            DOM.header.classList.remove('scrolled');
        }
    });

    // Toggle Cart Drawer
    document.querySelectorAll('[data-toggle-cart]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const open = DOM.cartDrawer.classList.toggle('active');
            DOM.cartOverlay.classList.toggle('active', open);
        });
    });

    // Add to Cart Buttons
    document.addEventListener('click', (e) => {
        const addToCartBtn = e.target.closest('.add-to-cart-action');
        if (addToCartBtn) {
            e.preventDefault();
            const id = parseInt(addToCartBtn.dataset.id);
            addToCart(id);
        }
    });

    // Close Drawer on Overlay Click
    DOM.overlayCartClose = DOM.cartOverlay.addEventListener('click', () => {
        DOM.cartDrawer.classList.remove('active');
        DOM.cartOverlay.classList.remove('active');
    });

    // Quiz Navigation
    DOM.quizOptions.forEach(card => {
        card.addEventListener('click', () => {
            const step = card.dataset.step;
            const value = card.dataset.value;
            const category = card.dataset.category;

            // Highlight selected option within current step
            document.querySelectorAll(`.quiz-option-card[data-step="${step}"]`).forEach(c => {
                c.classList.remove('selected');
            });
            card.classList.add('selected');

            // Set state
            if (category === 'skinType') {
                state.quizSelections.skinType = value;
                DOM.btnNextQuiz.removeAttribute('disabled');
            } else if (category === 'goal') {
                state.quizSelections.primaryGoal = value;
                generateSkincareRoutine();
            }
        });
    });

    DOM.btnNextQuiz.addEventListener('click', () => {
        if (state.quizSelections.skinType) {
            DOM.quizStep1.classList.remove('active');
            DOM.quizStep2.classList.add('active');
            DOM.quizProgressFill.style.width = '100%';
            DOM.btnBackQuiz.removeAttribute('disabled');
        }
    });

    DOM.btnBackQuiz.addEventListener('click', () => {
        DOM.quizStep2.classList.remove('active');
        DOM.quizStep1.classList.add('active');
        DOM.quizProgressFill.style.width = '50%';
        DOM.btnBackQuiz.setAttribute('disabled', 'true');
    });

    DOM.btnResetQuiz.addEventListener('click', () => {
        state.quizSelections.skinType = "";
        state.quizSelections.primaryGoal = "";

        DOM.quizOptions.forEach(c => c.classList.remove('selected'));
        DOM.quizResults.classList.remove('active');
        DOM.quizStep1.classList.add('active');
        DOM.quizStep2.classList.remove('active');

        DOM.quizProgressFill.style.width = '50%';
        DOM.btnNextQuiz.setAttribute('disabled', 'true');
        DOM.btnBackQuiz.setAttribute('disabled', 'true');
    });

    // Ingredient Tabs
    DOM.ingredientTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            DOM.ingredientTabs.forEach(t => t.classList.remove('active'));
            DOM.ingredientContents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            const targetId = tab.dataset.target;
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Reviews dots
    DOM.dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            setActiveReview(index);
        });
    });

    // Mobile Toggle
    DOM.mobileToggle.addEventListener('click', () => {
        const active = DOM.navMenu.classList.toggle('active');
        DOM.mobileToggle.classList.toggle('active', active);
        if (active) {
            DOM.navMenu.style.display = 'flex';
            DOM.navMenu.style.flexDirection = 'column';
            DOM.navMenu.style.position = 'absolute';
            DOM.navMenu.style.top = '100%';
            DOM.navMenu.style.left = '0';
            DOM.navMenu.style.width = '100%';
            DOM.navMenu.style.backgroundColor = 'var(--bg-base)';
            DOM.navMenu.style.padding = '24px';
            DOM.navMenu.style.boxShadow = 'var(--shadow-md)';
            DOM.navMenu.style.borderTop = '1px solid var(--border-color)';
        } else {
            DOM.navMenu.style.display = '';
        }
    });

    // Checkout Drawer trigger
    document.getElementById('checkout-drawer-btn').addEventListener('click', () => {
        if (state.cart.length > 0) {
            DOM.cartDrawer.classList.remove('active');
            DOM.cartOverlay.classList.remove('active');
            openCheckoutModal();
        }
    });

    // Close Checkout Modal
    document.getElementById('close-checkout-modal').addEventListener('click', () => {
        DOM.checkoutModal.classList.remove('active');
    });

    // Payment method selector
    document.querySelectorAll('.payment-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.payment-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
        });
    });

    // Form submission
    DOM.checkoutForm.addEventListener('submit', handleCheckoutSubmit);
}

// ==========================================
// Shopping Cart Logic
// ==========================================
function addToCart(id) {
    const product = PRODUCTS.find(p => p.id === id);
    const existing = state.cart.find(item => item.id === id);

    if (existing) {
        existing.qty++;
    } else {
        state.cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            imageClass: product.imageClass,
            imagePath: product.imagePath,
            hasRealImage: product.hasRealImage,
            qty: 1
        });
    }

    saveCart();
    renderCart();
    updateCartBadge();

    // Open cart drawer immediately on add to provide immediate visual confirmation
    DOM.cartDrawer.classList.add('active');
    DOM.cartOverlay.classList.add('active');
}

function removeFromCart(id) {
    state.cart = state.cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
    updateCartBadge();
}

function updateQty(id, delta) {
    const item = state.cart.find(item => item.id === id);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        removeFromCart(id);
    } else {
        saveCart();
        renderCart();
        updateCartBadge();
    }
}

function saveCart() {
    localStorage.setItem('auraglow_cart', JSON.stringify(state.cart));
}

function updateCartBadge() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    DOM.cartBadge.textContent = count;
    DOM.cartBadge.style.display = count > 0 ? 'flex' : 'none';
}

function renderCart() {
    DOM.cartItemsList.innerHTML = '';

    if (state.cart.length === 0) {
        DOM.cartItemsList.innerHTML = `
            <div class="cart-empty-state">
                <i class="cart-empty-icon">🍃</i>
                <p style="font-size: 16px; font-weight: 500; margin-bottom: 6px; color: var(--primary-dark)">Your cart is empty</p>
                <p style="font-size: 13px; color: var(--text-muted)">Add homemade, daily skincare products to start your journey.</p>
            </div>
        `;
        document.getElementById('checkout-drawer-btn').setAttribute('disabled', 'true');
        updateCartPricing(0);
        return;
    }

    document.getElementById('checkout-drawer-btn').removeAttribute('disabled');

    state.cart.forEach(item => {
        const card = document.createElement('div');
        card.className = 'cart-item-card';

        let imgContent = '';
        if (item.hasRealImage) {
            imgContent = `<img src="${item.imagePath}" alt="${item.title}">`;
        } else {
            imgContent = `
                <div class="product-illustration" style="transform: scale(0.45); height: auto;">
                    <div class="bottle-cap"></div>
                    <div class="bottle-neck"></div>
                    <div class="bottle-body ${item.imageClass}"></div>
                </div>
            `;
        }

        card.innerHTML = `
            <div class="cart-item-img">
                ${imgContent}
            </div>
            <div class="cart-item-info">
                <h4 class="cart-item-title">${item.title}</h4>
                <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
                <div class="cart-item-actions">
                    <div class="qty-controls">
                        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
                        <span class="qty-val">${item.qty}</span>
                        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart(${item.id})">🗑️</button>
                </div>
            </div>
        `;
        DOM.cartItemsList.appendChild(card);
    });

    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    updateCartPricing(subtotal);
}

function updateCartPricing(subtotal) {
    DOM.subtotal.textContent = `$${subtotal.toFixed(2)}`;

    // Free Shipping Progress
    const shippingProgressPercent = Math.min((subtotal / state.quizSelections.freeShippingThreshold || state.freeShippingThreshold) * 100, 100);
    DOM.shippingProgress.style.width = `${shippingProgressPercent}%`;

    let shippingCost = 0;
    if (subtotal === 0) {
        DOM.shippingText.innerHTML = `Add items to calculate shipping`;
        shippingCost = 0;
    } else if (subtotal >= state.freeShippingThreshold) {
        DOM.shippingText.innerHTML = `<span>🎉 You've unlocked <strong>Free Standard Shipping</strong>!</span>`;
        shippingCost = 0;
    } else {
        const remaining = state.freeShippingThreshold - subtotal;
        DOM.shippingText.innerHTML = `Add <strong>$${remaining.toFixed(2)}</strong> more for <strong>Free Shipping</strong>`;
        shippingCost = 5.99;
    }

    DOM.shippingCost.textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`;
    const total = subtotal + shippingCost;
    DOM.total.textContent = `$${total.toFixed(2)}`;
}

// Global functions attached to window so inline onclick handlers work
window.updateQty = updateQty;
window.removeFromCart = removeFromCart;

// ==========================================
// Skincare Quiz Recommendation Logic
// ==========================================
function generateSkincareRoutine() {
    const type = state.quizSelections.skinType;
    const goal = state.quizSelections.primaryGoal;

    DOM.quizStep2.classList.remove('active');
    DOM.quizResults.classList.add('active');

    // Animate header title based on skin type
    DOM.routineTitle.textContent = `${capitalize(type)} Skin Daily Skincare Routine`;

    // Recommend products based on selections
    let morningHTML = "";
    let eveningHTML = "";

    // Default morning & evening items based on natural suitability
    if (type === 'oily' || type === 'combination') {
        morningHTML = `
            <div class="step-card">
                <div class="step-num">1</div>
                <div class="step-info">
                    <h5>Rose Water Hydrosol</h5>
                    <p>Mist lightly onto the face to hydrate and normalize sebum production. Excellent natural pH balancer without drying alcohols.</p>
                </div>
            </div>
            <div class="step-card">
                <div class="step-num">2</div>
                <div class="step-info">
                    <h5>Daily Glow Serum</h5>
                    <p>Apply 2-3 drops. Infused with organic aloe and rosehip oil to provide oil-free glow and antioxidant defense. 100% side-effect free.</p>
                </div>
            </div>
        `;
        eveningHTML = `
            <div class="step-card">
                <div class="step-num">1</div>
                <div class="step-info">
                    <h5>Rose Water Prep</h5>
                    <p>Cleanse skin thoroughly and mist Rose Water to settle skin cells after daily micro-stressors.</p>
                </div>
            </div>
            <div class="step-card">
                <div class="step-num">2</div>
                <div class="step-info">
                    <h5>Soothing Chamomile Cream</h5>
                    <p>Massage a small amount. The chamomile flower oil naturally calms skin irritation and nourishes deep cells without blocking sebum glands.</p>
                </div>
            </div>
        `;
    } else if (type === 'dry') {
        morningHTML = `
            <div class="step-card">
                <div class="step-num">1</div>
                <div class="step-info">
                    <h5>Splash of warm water & Rose Mist</h5>
                    <p>Keep the moisture barrier locked. Mist Rose Water Hydrosol onto damp skin to trap vital moisture molecules.</p>
                </div>
            </div>
            <div class="step-card">
                <div class="step-num">2</div>
                <div class="step-info">
                    <h5>Soothing Chamomile Cream</h5>
                    <p>Rich hydration layer. Provides lipid support through raw shea butter for immediate softening and zero dry patches.</p>
                </div>
            </div>
        `;
        eveningHTML = `
            <div class="step-card">
                <div class="step-num">1</div>
                <div class="step-info">
                    <h5>Daily Glow Serum</h5>
                    <p>Apply 3-4 drops to freshly cleansed skin. The high-concentration cold-pressed botanicals reconstruct collagen structures overnight.</p>
                </div>
            </div>
            <div class="step-card">
                <div class="step-num">2</div>
                <div class="step-info">
                    <h5>Calendula Recovery Balm</h5>
                    <p>Our handmade gold-standard salve. Massage onto extremely dry areas. Restores dry, flaky skin completely with no chemical reactions.</p>
                </div>
            </div>
        `;
    } else { // sensitive / normal
        morningHTML = `
            <div class="step-card">
                <div class="step-num">1</div>
                <div class="step-info">
                    <h5>Rose Water Hydrosol</h5>
                    <p>Distilled in copper vessels. Extremely pure mist that acts as a gentle shield to defend your cells against daily smog.</p>
                </div>
            </div>
            <div class="step-card">
                <div class="step-num">2</div>
                <div class="step-info">
                    <h5>Daily Glow Serum</h5>
                    <p>2 drops tapped gently. Designed strictly without synthetic preservatives so there is absolutely zero side effects on hyper-reactive skin.</p>
                </div>
            </div>
        `;
        eveningHTML = `
            <div class="step-card">
                <div class="step-num">1</div>
                <div class="step-info">
                    <h5>Rose Water prep</h5>
                    <p>Cool down facial heat and redness after a long day.</p>
                </div>
            </div>
            <div class="step-card">
                <div class="step-num">2</div>
                <div class="step-info">
                    <h5>Calendula Recovery Balm</h5>
                    <p>Apply a thin comforting layer. Natural calendula extract stimulates skin-healing hormones and eases skin fatigue organically while you sleep.</p>
                </div>
            </div>
        `;
    }

    DOM.morningSteps.innerHTML = morningHTML;
    DOM.eveningSteps.innerHTML = eveningHTML;
}

function capitalize(s) {
    if (!s) return "";
    return s.charAt(0).toUpperCase() + s.slice(1);
}

// ==========================================
// Testimonial Carousel
// ==========================================
function initReviewCarousel() {
    // Show first review
    setActiveReview(0);

    // Auto Advance
    setInterval(() => {
        let nextIndex = (state.activeReviewIndex + 1) % DOM.reviews.length;
        setActiveReview(nextIndex);
    }, 6000);
}

function setActiveReview(index) {
    state.activeReviewIndex = index;

    DOM.reviews.forEach((review, i) => {
        review.classList.toggle('active', i === index);
    });

    DOM.dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
}

// ==========================================
// Checkout Modal & Simulation
// ==========================================
function openCheckoutModal() {
    DOM.checkoutModal.classList.add('active');
    DOM.checkoutSuccessView.classList.remove('active');
    DOM.checkoutModalBody.style.display = 'block';

    // Populate order summary
    DOM.orderSummaryItems.innerHTML = '';
    let totalItemsPrice = 0;
    state.cart.forEach(item => {
        const itemLine = document.createElement('div');
        itemLine.className = 'order-details-row';
        itemLine.innerHTML = `
            <span class="order-details-label">${item.title} (x${item.qty})</span>
            <span class="order-details-val">$${(item.price * item.qty).toFixed(2)}</span>
        `;
        DOM.orderSummaryItems.appendChild(itemLine);
        totalItemsPrice += item.price * item.qty;
    });

    const isFreeShipping = totalItemsPrice >= state.freeShippingThreshold;
    const shippingValue = isFreeShipping ? 0 : 5.99;
    const finalTotal = totalItemsPrice + shippingValue;

    DOM.orderSummaryTotal.innerHTML = `
        <div class="order-details-row" style="margin-top: 12px; border-top: 1px solid var(--border-color); padding-top: 8px;">
            <span class="order-details-label" style="font-weight: 600; color: var(--text-main);">Shipping</span>
            <span class="order-details-val">${isFreeShipping ? 'FREE' : '$5.99'}</span>
        </div>
        <div class="order-details-row" style="margin-top: 4px; font-weight: 700;">
            <span class="order-details-label" style="color: var(--primary-dark); font-size: 16px;">Total</span>
            <span class="order-details-val" style="font-size: 16px; color: var(--primary-dark);">$${finalTotal.toFixed(2)}</span>
        </div>
    `;
}

function handleCheckoutSubmit(event) {
    event.preventDefault();

    // Simulate premium loader
    const submitBtn = DOM.checkoutForm.querySelector('.submit-order-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.setAttribute('disabled', 'true');
    submitBtn.innerHTML = `
        <span style="display: flex; align-items: center; justify-content: center; gap: 8px;">
            <span class="spinner" style="width: 18px; height: 18px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; animation: float 1s infinite linear;"></span>
            Processing Secure Payment...
        </span>
    `;

    setTimeout(() => {
        // Form field extracts
        const customerName = document.getElementById('checkout-name').value;
        const customerEmail = document.getElementById('checkout-email').value;
        const customerAddress = document.getElementById('checkout-address').value;

        // Finalize order calculations
        const totalItemsPrice = state.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const isFreeShipping = totalItemsPrice >= state.freeShippingThreshold;
        const finalPrice = totalItemsPrice + (isFreeShipping ? 0 : 5.99);
        const orderNumber = `AG-${Math.floor(100000 + Math.random() * 900000)}`;

        // Populate Success details
        document.getElementById('success-order-num').textContent = orderNumber;
        document.getElementById('success-customer-name').textContent = customerName;
        document.getElementById('success-customer-email').textContent = customerEmail;
        document.getElementById('success-customer-address').textContent = customerAddress;
        document.getElementById('success-total-price').textContent = `$${finalPrice.toFixed(2)}`;

        // Transition views
        DOM.checkoutModalBody.style.display = 'none';
        DOM.checkoutSuccessView.classList.add('active');

        // Clear Cart
        state.cart = [];
        saveCart();
        renderCart();
        updateCartBadge();

        // Reset submit button state
        submitBtn.removeAttribute('disabled');
        submitBtn.innerHTML = originalText;
        DOM.checkoutForm.reset();
    }, 1800);
}

// ==========================================
// Intersection Observer for Smooth Entry Animations
// ==========================================
function setupIntersectionObserver() {
    const animationClass = 'animate-fade-up';

    // Apply styling rules to elements dynamically to ensure they start transparent
    const animElements = document.querySelectorAll('.pillar-card, .product-card, .quiz-container, .ingredient-grid, .timeline-item, .reviews-carousel');

    const observerOptions = {
        threshold: 0.12,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.25, 0.8, 0.25, 1), transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)';
        observer.observe(el);
    });
}
