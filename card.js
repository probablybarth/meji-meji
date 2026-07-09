class ProductCard extends HTMLElement {
    connectedCallback() {
        const image = this.getAttribute('image') || '';
        const title = this.getAttribute('title') || '';
        const price = this.getAttribute('price') || '';

        this.innerHTML = `
            <div class="card">
                <div class="card-image">
                    <img src="${image}" alt="${title}">
                </div>
                <div class="card-details">
                    <h2 class="label-m card-title">${title}</h2>
                    <p class="label-m card-price">${price}</p>
                </div>
            </div>
        `;
    }
}

customElements.define('product-card', ProductCard);
