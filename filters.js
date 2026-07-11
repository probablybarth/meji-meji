class ShopFilters extends HTMLElement {
  static get observedAttributes() {
    return ["active-category"];
  }

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "active-category" && oldValue !== newValue) {
      this.updateActiveCategory();
    }
  }

  render() {
    const activeCategory = this.getAttribute("active-category") || "";

    // Ensure we have the base styling class
    if (!this.classList.contains("filter-section")) {
      this.classList.add("filter-section");
    }

    // Collect authored children before restructuring
    const categoryItems = Array.from(this.querySelectorAll("[data-category]"));
    const dropdowns = Array.from(this.querySelectorAll("dropdown-select"));

    // 1. Desktop category filters wrapper
    let desktopWrapper = this.querySelector(".desktop-filters-wrapper");
    if (!desktopWrapper) {
      desktopWrapper = document.createElement("div");
      desktopWrapper.className = "desktop-filters-wrapper desktop-only";
      this.prepend(desktopWrapper);
    }

    // Move category items into the desktop wrapper and set initial active state
    categoryItems.forEach((item) => {
      const cat = item.getAttribute("data-category") || "";
      const isActive = cat.toLowerCase() === activeCategory.toLowerCase();
      item.classList.toggle("filter-item-active", isActive);
      item.classList.toggle("filter-item-inactive", !isActive);
      desktopWrapper.appendChild(item);
    });

    // 2. Mobile category filters wrapper -- find the one authored in HTML
    let mobileWrapper = this.querySelector(".mobile-filters-wrapper");
    if (mobileWrapper) {
      // Update the title text inside the authored mobile wrapper
      const mobileTitle = mobileWrapper.querySelector(".mobile-category-title");
      if (mobileTitle) {
        mobileTitle.textContent = activeCategory;
      }
    }

    // 3. Dropdowns wrapper
    let dropdownsWrapper = this.querySelector(".dropdowns-wrapper");
    if (!dropdownsWrapper) {
      dropdownsWrapper = document.createElement("div");
      dropdownsWrapper.className = "dropdowns-wrapper";
      this.appendChild(dropdownsWrapper);
    }
    dropdowns.forEach((dropdown) => dropdownsWrapper.appendChild(dropdown));
  }

  setupEventListeners() {
    this.addEventListener("click", (e) => {
      const item = e.target.closest("[data-category]");
      if (item) {
        const newCategory = item.getAttribute("data-category");
        this.setAttribute("active-category", newCategory);

        // Mark as user-selected so the gradient + underline styles apply
        const items = this.querySelectorAll("[data-category]");
        items.forEach((el) => el.classList.remove("filter-item-selected"));
        item.classList.add("filter-item-selected");

        this.dispatchEvent(
          new CustomEvent("categorychange", {
            detail: { category: newCategory },
            bubbles: true,
          }),
        );
      }
    });
  }

  updateActiveCategory() {
    const activeCategory = this.getAttribute("active-category") || "";

    // Update mobile title
    const mobileTitle = this.querySelector(".mobile-category-title");
    if (mobileTitle) {
      mobileTitle.textContent = activeCategory;
    }

    // Update active/inactive classes on category items
    const items = this.querySelectorAll("[data-category]");
    items.forEach((item) => {
      const cat = item.getAttribute("data-category") || "";
      const isActive = cat.toLowerCase() === activeCategory.toLowerCase();
      item.classList.toggle("filter-item-active", isActive);
      item.classList.toggle("filter-item-inactive", !isActive);
    });
  }
}

customElements.define("shop-filters", ShopFilters);
