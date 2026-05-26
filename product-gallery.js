class ProductGallery extends HTMLElement {
    constructor() {
        super();
        this.imageContainers = [];
        this.images = [];
        this.thumbnailContainer = null;
    }

    connectedCallback() {
        // Use a small timeout to ensure DOM is ready, 
        // especially if children are added dynamically or if not using Shadow DOM.
        setTimeout(() => this.init(), 0);
    }

    init() {
        this.imageContainers = Array.from(this.querySelectorAll('.image-container'));
        this.images = this.imageContainers.map(container => container.querySelector('img'));
        
        if (this.images.length > 0) {
            this.createThumbnails();
            this.setupZoom();
            this.setupActiveThumbnailObserver();
        }
    }

    createThumbnails() {
        this.thumbnailContainer = document.createElement('div');
        this.thumbnailContainer.className = 'thumbnails-picker';
        
        this.images.forEach((img, index) => {
            const thumb = document.createElement('div');
            thumb.className = 'thumbnail';
            if (index === 0) thumb.classList.add('active');

            const thumbImg = document.createElement('img');
            thumbImg.src = img.src;
            thumb.appendChild(thumbImg);
            
            thumb.addEventListener('click', () => {
                this.imageContainers[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
            
            this.thumbnailContainer.appendChild(thumb);
        });
        
        this.appendChild(this.thumbnailContainer);
    }

    setupZoom() {
        this.imageContainers.forEach(container => {
            const img = container.querySelector('img');
            
            container.addEventListener('mouseenter', () => {
                if (window.innerWidth < 1024) return;
                this.createZoomLens(container, img);
            });

            container.addEventListener('mousemove', (e) => {
                if (window.innerWidth < 1024) return;
                this.updateZoom(e, container);
            });

            container.addEventListener('mouseleave', () => {
                this.removeZoomLens(container);
            });
        });
    }

    createZoomLens(container, img) {
        const lens = document.createElement('div');
        lens.className = 'zoom-lens';
        lens.style.backgroundImage = `url(${img.src})`;
        // Set background size to something large for zoom effect
        lens.style.backgroundSize = `${container.offsetWidth * 2}px ${container.offsetHeight * 2}px`;
        container.appendChild(lens);
    }

    updateZoom(e, container) {
        const lens = container.querySelector('.zoom-lens');
        if (!lens) return;

        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate background position
        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;

        lens.style.backgroundPosition = `${xPercent}% ${yPercent}%`;
        
        // Move lens with cursor
        const lensWidth = lens.offsetWidth;
        const lensHeight = lens.offsetHeight;
        
        let left = x - lensWidth / 2;
        let top = y - lensHeight / 2;

        // Keep lens within container bounds
        left = Math.max(0, Math.min(left, rect.width - lensWidth));
        top = Math.max(0, Math.min(top, rect.height - lensHeight));

        lens.style.left = `${left}px`;
        lens.style.top = `${top}px`;
    }

    removeZoomLens(container) {
        const lens = container.querySelector('.zoom-lens');
        if (lens) lens.remove();
    }

    setupActiveThumbnailObserver() {
        const options = {
            root: null, // Use viewport to handle both desktop column scroll and mobile page scroll
            threshold: 0.5
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const index = this.imageContainers.indexOf(entry.target);
                    this.updateActiveThumbnail(index);
                }
            });
        }, options);

        this.imageContainers.forEach(container => observer.observe(container));
    }

    updateActiveThumbnail(index) {
        if (!this.thumbnailContainer) return;
        const thumbs = this.thumbnailContainer.querySelectorAll('.thumbnail');
        thumbs.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
    }
}

customElements.define('product-gallery', ProductGallery);
