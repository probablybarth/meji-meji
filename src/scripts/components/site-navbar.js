class SiteNavbar extends HTMLElement {
    connectedCallback() {
        this.render();
        this.navbar = this.querySelector(".navbar");
        this.handleScroll = this.handleScroll.bind(this);
        window.addEventListener("scroll", this.handleScroll, { passive: true });
        this.handleScroll();
    }

    disconnectedCallback() {
        window.removeEventListener("scroll", this.handleScroll);
    }

    handleScroll() {
        this.navbar?.classList.toggle("navbar--filled", window.scrollY > 0);
    }

    render() {
        this.innerHTML = `
            <nav class="navbar" aria-label="Primary navigation">
                <div class="nav-container">
                    <div class="nav-left desktop-only">
                        <a class="nav-item label-xs" href="products.html">Shop</a>
                        <a class="nav-item label-xs" href="dairy.html">Diary</a>
                        <a class="nav-item label-xs" href="policy.html">Pre-Order</a>
                    </div>
                    <div class="nav-left mobile-only">
                        <a class="nav-item label-xs" href="products.html">Menu</a>
                    </div>
                    
                    <div class="nav-center">
                        <a href="index.html" aria-label="Meji Meji home">
                            <img src="public/assets/images/brand/mejimeji_logo.png" alt="Logo" class="nav-logo">
                        </a>
                    </div>
                    
                    <div class="nav-right desktop-only">
                        <span class="nav-item label-xs">search</span>
                        <span class="nav-item label-xs">USA | $</span>
                        <span class="nav-item label-xs">Cart | <span class="cart-count-badge">0</span></span>
                    </div>
                    <div class="nav-right mobile-only">
                        <span class="nav-item label-xs">Cart | <span class="cart-count-badge">0</span></span>
                    </div>
                </div>
            </nav>
        `;
    }
}

customElements.define('site-navbar', SiteNavbar);
