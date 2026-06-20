class CartDrawer extends HTMLElement {
    constructor() {
        super();
        this.isOpen = false;
    }

    connectedCallback() {
        this.render();
        this.addEventListeners();
        this.loadDemoItems();
        this.updateSubtotal();
    }

    render() {
        this.innerHTML = `
            <div class="cart-header">
                <h2>Your Cart</h2>
                <button class="close-cart" aria-label="Close cart">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="cart-items" id="cartItemsList">
                <!-- Cart items will be injected here -->
            </div>
            <div class="cart-footer">
                <div class="subtotal-container">
                    <span>Subtotal</span>
                    <span id="cartSubtotal">$0.00</span>
                </div>
                <div class="cart-actions">
                    <button class="btn-checkout text-label-xs">Checkout</button>
                    <button class="btn-view-cart text-label-xs">View Cart</button>
                </div>
                <p class="text-body-small-regular" style="
                padding-top: 10px;
                padding-bottom: 2px;
                margin: 0;">
                Taxes and shipping calculated at checkout.
                </p>
            </div>
        `;
    }

    addEventListeners() {
        this.querySelector('.close-cart').addEventListener('click', () => this.close());
        
        // Listen for item updates to recalculate subtotal
        this.addEventListener('cart-item-updated', () => this.updateSubtotal());
        this.addEventListener('cart-item-removed', () => {
            this.updateSubtotal();
            this.updateCartCount();
        });

        // Close on overlay click (if we implement it)
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.contains(e.target) && !e.target.closest('.nav-item')) {
                // Simplified: assuming any nav item might open it, or we check specifically for the cart link
                // For now, let's just use the close button and a backdrop if we add one.
            }
        });
    }

    open() {
        this.isOpen = true;
        this.classList.add('open');
        const overlay = document.querySelector('.cart-overlay');
        if (overlay) overlay.classList.add('open');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    close() {
        this.isOpen = false;
        this.classList.remove('open');
        const overlay = document.querySelector('.cart-overlay');
        if (overlay) overlay.classList.remove('open');
        document.body.style.overflow = ''; // Restore scrolling
    }

    toggle() {
        this.isOpen ? this.close() : this.open();
    }

    loadDemoItems() {
        const items = [
            { title: 'Ko mi je', price: 120.00, image: 'public/assets/images/products/meji_meji_komije copy.png', quantity: 1 },
            { title: 'Ghana Jersey', price: 159.00, image: 'public/assets/images/products/black_star_jersey_front.png', quantity: 1 },
            { title: 'Mama G Blue Dress', price: 499.00, image: 'public/assets/images/products/0EB6DF62-886A-4622-B30C-85E04DAC33CE (1).png', quantity: 1 },
            { title: 'Sisi Ologe', price: 120.00, image: 'public/assets/images/products/sisi_ologe.png', quantity: 1 },
            { title: 'Finger Of God', price: 89.00, image: 'public/assets/images/products/finger_of_god (1).png', quantity: 1 },
            { title: 'Sisi Ologe', price: 120.00, image: 'public/assets/images/products/sisi_ologe.png', quantity: 1 },
            { title: 'Sisi Ologe', price: 120.00, image: 'public/assets/images/products/sisi_ologe.png', quantity: 1 },
            { title: 'Sisi Ologe', price: 120.00, image: 'public/assets/images/products/sisi_ologe.png', quantity: 1 },
            { title: 'Finger Of God', price: 89.00, image: 'public/assets/images/products/finger_of_god (1).png', quantity: 1 }
        ];

        const list = this.querySelector('#cartItemsList');
        items.forEach(item => {
            const cartItem = document.createElement('cart-item');
            cartItem.setAttribute('title', item.title);
            cartItem.setAttribute('price', item.price);
            cartItem.setAttribute('image', item.image);
            cartItem.setAttribute('quantity', item.quantity);
            list.appendChild(cartItem);
        });
        this.updateCartCount();
    }

    updateSubtotal() {
        const items = this.querySelectorAll('cart-item');
        let total = 0;
        items.forEach(item => {
            total += item.price * item.quantity;
        });
        this.querySelector('#cartSubtotal').textContent = `$${total.toFixed(2)}`;
    }

    updateCartCount() {
        const items = this.querySelectorAll('cart-item');
        const countBadges = document.querySelectorAll('.cart-count-badge');
        if (countBadges.length > 0) {
            countBadges.forEach(badge => {
                badge.textContent = items.length;
            });
        } else {
            const cartNavItems = document.querySelectorAll('.nav-item');
            cartNavItems.forEach(nav => {
                if (nav.textContent.includes('Cart')) {
                    nav.textContent = `Cart | ${items.length}`;
                }
            });
        }
    }
}

customElements.define('cart-drawer', CartDrawer);

// Create overlay element
if (!document.querySelector('.cart-overlay')) {
    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', () => {
        const drawer = document.querySelector('cart-drawer');
        if (drawer) drawer.close();
    });
}
