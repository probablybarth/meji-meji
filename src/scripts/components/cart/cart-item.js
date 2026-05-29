class CartItem extends HTMLElement {
    constructor() {
        super();
    }

    connectedCallback() {
        this.render();
    }

    static get observedAttributes() {
        return ['title', 'price', 'quantity', 'image'];
    }

    attributeChangedCallback() {
        this.render();
    }

    get title() { return this.getAttribute('title') || ''; }
    get price() { return parseFloat(this.getAttribute('price')) || 0; }
    get quantity() { return parseInt(this.getAttribute('quantity')) || 1; }
    get image() { return this.getAttribute('image') || ''; }

    render() {
        this.innerHTML = `
            <div class="cart-item-container">
                <img src="${this.image}" alt="${this.title}" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <span class="cart-item-title text-label-xs">${this.title}</span>
                         <div class="cart-item-price text-body-base-regular">$${this.price.toFixed(2)}</div>
                    </div>
                    <div class="cart-item-controls-container">
                        <div class="cart-item-quantity-controls">
                            <button class="qty-btn minus text-label-xs">-</button>
                                <span class="qty-value text-body-small-regular">${this.quantity}</span>
                            <button class="qty-btn plus text-label-xs">+</button>
                        </div>
                        <button class="remove-item text-body-small-regular">
                            Remove
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.querySelector('.plus').addEventListener('click', () => this.updateQuantity(1));
        this.querySelector('.minus').addEventListener('click', () => this.updateQuantity(-1));
        this.querySelector('.remove-item').addEventListener('click', () => this.remove());
    }

    updateQuantity(change) {
        const newQty = Math.max(1, this.quantity + change);
        this.setAttribute('quantity', newQty);
        this.dispatchEvent(new CustomEvent('cart-item-updated', {
            bubbles: true,
            detail: { title: this.title, quantity: newQty }
        }));
    }

    remove() {
        this.dispatchEvent(new CustomEvent('cart-item-removed', {
            bubbles: true,
            detail: { title: this.title }
        }));
        super.remove();
    }
}

customElements.define('cart-item', CartItem);
