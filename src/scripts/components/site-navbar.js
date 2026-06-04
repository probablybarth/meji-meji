class SiteNavbar extends HTMLElement {
    connectedCallback() {
        this.render();
    }

    render() {
        this.innerHTML = `
            <nav class="navbar" aria-label="Primary navigation">
                <div class="nav-container">
                    <div class="nav-left desktop-only">
                        <a class="nav-item text-label-xs" href="products.html">Shop</a>
                        <a class="nav-item text-label-xs" href="dairy.html">Diary</a>
                        <a class="nav-item text-label-xs" href="returns-exchanges.html">Pre-Order</a>
                    </div>
                    <div class="nav-left mobile-only">
                        <a class="nav-item text-label-xs" href="products.html">Menu</a>
                    </div>
                    
                    <div class="nav-center">
                        <a href="index.html" aria-label="Meji Meji home">
                            <img src="public/assets/images/brand/mejimeji_logo.png" alt="Logo" class="nav-logo">
                        </a>
                    </div>
                    
                    <div class="nav-right desktop-only">
                        <span class="nav-item text-label-xs">search</span>
                        <a class="nav-item text-label-xs" href="returns-exchanges.html">Customer Service</a>
                        <span class="nav-item text-label-xs">USA | $</span>
                        <span class="nav-item text-label-xs">Cart | <span class="cart-count-badge">0</span></span>
                    </div>
                    <div class="nav-right mobile-only">
                        <span class="nav-item text-label-xs">Cart | <span class="cart-count-badge">0</span></span>
                    </div>
                </div>
            </nav>
        `;
    }
}

customElements.define('site-navbar', SiteNavbar);
