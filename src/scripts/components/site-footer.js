class SiteFooter extends HTMLElement {
    connectedCallback() {
        this.render();
    }

    render() {
        this.innerHTML = `
            <footer class="site-footer">
                <div class="footer-container">
                    <div class="footer-top-container">
                        <div class="footer-links-grid">
                            <div class="footer-column">
                                <h3 class="text-label-xs">Navigate</h3>
                                <ul>
                                    <li><a class="text-body-base-regular" href="products.html">Shop</a></li>
                                    <li><a class="text-body-base-regular" href="dairy.html">Diary</a></li>
                                    <li><a class="text-body-base-regular" href="products.html">Gallery</a></li>
                                    <li><a class="text-body-base-regular" href="returns-exchanges.html">Pre-Order Guide</a></li>
                                </ul>
                            </div>
                            <div class="footer-column">
                                <h3 class="text-label-xs">Help</h3>
                                <ul>
                                    <li><a class="text-body-base-regular" href="returns-exchanges.html">Returns</a></li>
                                    <li><a class="text-body-base-regular" href="#">FAQs</a></li>
                                    <li><a class="text-body-base-regular" href="#">Shipping &amp; Delivery</a></li>
                                </ul>
                            </div>
                            <div class="footer-column">
                                <h3 class="text-label-xs">The Company</h3>
                                <ul>
                                    <li><a class="text-body-base-regular" href="#">About Us</a></li>
                                    <li><a class="text-body-base-regular" href="#">Contact</a></li>
                                    <li><a class="text-body-base-regular" href="#">Careers</a></li>
                                </ul>
                            </div>
                            <div class="footer-column social-links">
                                <h3 class="text-label-xs">Social</h3>
                                <ul>
                                    <li><a class="text-body-base-regular" href="#" aria-label="Instagram">Instagram</a></li>
                                    <li><a class="text-body-base-regular" href="#" aria-label="Twitter">Twitter / X</a></li>
                                    <li><a class="text-body-base-regular" href="#" aria-label="TikTok">TikTok</a></li>
                                </ul>
                            </div>
                        </div>

                        <div class="footer-column newsletter-column">
                            <h3 class="text-label-xs">SIGN UP FOR MEJI MEJI UPDATES</h3>
                            <p class="text-body-small-regular">Subscribe to receive updates, access to exclusive deals, and more.</p>
                            <form class="newsletter-form">
                                <input class="text-body-base-regular" type="email" placeholder="Enter your email" required aria-label="Email address" />
                                <button class="text-label-xs" type="submit">Subscribe</button>
                            </form>
                            <p class="legal-text text-body-small-regular">By subscribing, you agree to our Terms of Use and Privacy Policy.</p>
                        </div>

                        <img class="footer-art" src="public/assets/images/decorative/group-52-p-800.png" alt="" aria-hidden="true" />
                    </div>
                </div>
            </footer>
        `;
    }
}

customElements.define('site-footer', SiteFooter);
