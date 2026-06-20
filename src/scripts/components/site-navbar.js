class SiteNavbar extends HTMLElement {
    connectedCallback() {
        this.render();
        this.navbar = this.querySelector(".navbar");
        this.handleScroll = this.handleScroll.bind(this);
        window.addEventListener("scroll", this.handleScroll, { passive: true });
        this.handleScroll();
        this.setupToggles();
    }

    disconnectedCallback() {
        window.removeEventListener("scroll", this.handleScroll);
    }

    handleScroll() {
        this.navbar?.classList.toggle("navbar--filled", window.scrollY > 0);
    }

    setupToggles() {
        const menuBtn = this.querySelector('.nav-menu-btn');
        const closeBtn = this.querySelector('.nav-close-btn');
        const mobileOverlay = this.querySelector('.nav-mobile-overlay');
        const cartBtns = this.querySelectorAll('.nav-cart-btn');

        // Toggle mobile overlay
        if (menuBtn && mobileOverlay) {
            menuBtn.addEventListener('click', (e) => {
                e.preventDefault();
                mobileOverlay.classList.add('active');
                document.body.classList.add('nav-menu-open');
            });
        }

        if (closeBtn && mobileOverlay) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                mobileOverlay.classList.remove('active');
                document.body.classList.remove('nav-menu-open');
            });
        }

        // Close overlay on any overlay link click
        const overlayLinks = this.querySelectorAll('.nav-mobile-overlay a');
        overlayLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (mobileOverlay) {
                    mobileOverlay.classList.remove('active');
                    document.body.classList.remove('nav-menu-open');
                }
            });
        });

        // Trigger cart drawer open
        cartBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // If in mobile menu overlay, close it first
                if (mobileOverlay && mobileOverlay.classList.contains('active')) {
                    mobileOverlay.classList.remove('active');
                    document.body.classList.remove('nav-menu-open');
                }
                const drawer = document.querySelector('cart-drawer');
                if (drawer) {
                    drawer.open();
                }
            });
        });
    }

    render() {
        this.innerHTML = `
            <nav class="navbar" aria-label="Primary navigation">
                <div class="nav-container">
                    <!-- Desktop Left Links -->
                    <div class="nav-left desktop-only">
                        <a class="nav-link" href="/products">New Arrivals</a>
                        <a class="nav-link" href="/about">About Us</a>
                        <a class="nav-link" href="/dairy">Mama’s Diary</a>
                        <a class="nav-link" href="#">TV & Radio</a>
                    </div>
                    
                    <!-- Mobile Menu Trigger -->
                    <div class="nav-left mobile-only">
                        <button class="nav-menu-btn" aria-label="Open menu">Menu</button>
                    </div>
                    
                    <!-- Center Logo -->
                    <div class="nav-center">
                        <a href="/" aria-label="Meji Meji home">
                            <img src="public/assets/images/brand/mejimeji_logo.png" alt="Logo" class="nav-logo">
                        </a>
                    </div>
                    
                    <!-- Desktop Right Links -->
                    <div class="nav-right desktop-only">
                        <a class="nav-link" href="/policy">Customer Care</a>
                        <a class="nav-link" href="/policy">Privacy Policy</a>
                        <span class="nav-currency-selector">Currency (NGN)</span>
                        <button class="nav-cart-btn">
                            Cart<span class="cart-divider"></span><span class="cart-count-badge">0</span>
                        </button>
                    </div>
                    
                    <!-- Mobile Right Cart Button -->
                    <div class="nav-right mobile-only">
                        <button class="nav-cart-btn">
                            Cart<span class="cart-divider"></span><span class="cart-count-badge">0</span>
                        </button>
                    </div>
                </div>
            </nav>

            <!-- Mobile Overlay Menu (Mobile Open State) -->
            <div class="nav-mobile-overlay">
                <div class="mobile-overlay-header">
                    <button class="nav-close-btn" aria-label="Close menu">(Close)</button>
                    <a href="/" aria-label="Meji Meji home" class="mobile-overlay-logo">
                        <img src="public/assets/images/brand/mejimeji_logo.png" alt="Logo" class="nav-logo">
                    </a>
                    <button class="nav-cart-btn">
                        Cart<span class="cart-divider"></span><span class="cart-count-badge">0</span>
                    </button>
                </div>
                
                <div class="mobile-overlay-menu-links">
                    <div class="mobile-overlay-menu-item">
                        <span class="menu-bullet"></span>
                        <a href="/">Home</a>
                    </div>
                    <div class="mobile-overlay-menu-item">
                        <a href="/products">New Arrivals</a>
                    </div>
                    <div class="mobile-overlay-menu-item">
                        <a href="/about">About Us</a>
                    </div>
                    <div class="mobile-overlay-menu-item">
                        <a href="/dairy">Mama’s Diary</a>
                    </div>
                    <div class="mobile-overlay-menu-item">
                        <a href="#">Tv & Radio</a>
                    </div>
                    <div class="mobile-overlay-menu-item">
                        <a href="/policy">Customer Care</a>
                    </div>
                    <div class="mobile-overlay-menu-item">
                        <a href="/policy">Privacy Policy</a>
                    </div>
                </div>
                
                <div class="mobile-overlay-footer">
                    <div class="mobile-overlay-currency">
                        <span>Currency (NGN)</span>
                        <svg class="chevron-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.57" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </div>
                    <div class="mobile-overlay-socials">
                        <span class="social-label">Follow Us</span>
                        <div class="social-pills">
                            <a href="https://instagram.com" target="_blank" rel="noopener" class="social-pill">Instagram</a>
                            <a href="https://facebook.com" target="_blank" rel="noopener" class="social-pill">Facebook</a>
                            <a href="https://tiktok.com" target="_blank" rel="noopener" class="social-pill">Tiktok</a>
                            <a href="https://twitter.com" target="_blank" rel="noopener" class="social-pill">X (Twitter)</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

customElements.define('site-navbar', SiteNavbar);
