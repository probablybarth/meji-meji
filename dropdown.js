class DropdownSelect extends HTMLElement {
  static get observedAttributes() {
    return ["selected"];
  }

  constructor() {
    super();
    this.isOpen = false;
    this._outsideClickListener = this.handleOutsideClick.bind(this);
  }

  connectedCallback() {
    if (!this.querySelector(".dropdown-container")) {
      this.render();
      this.setupEventListeners();
    } else {
      document.addEventListener("click", this._outsideClickListener);
    }
  }

  disconnectedCallback() {
    document.removeEventListener("click", this._outsideClickListener);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "selected" && oldValue !== newValue) {
      this.updateSelectedValue();
    }
  }

  render() {
    const label = this.getAttribute("label") || "";
    const selected = this.getAttribute("selected") || "";

    // Read options from <option> children defined in HTML
    const optionEls = Array.from(this.querySelectorAll("option"));
    const options = optionEls.map((el) => ({
      value: el.value || el.textContent.trim(),
      text: el.textContent.trim(),
    }));

    // Clear original <option> children now that we've captured them
    this.innerHTML = "";

    // Build the interactive dropdown structure
    const container = document.createElement("div");
    container.className = "dropdown-container";

    const labelSpan = document.createElement("span");
    labelSpan.className = "label-xs dropdown-label";
    labelSpan.textContent = label;

    const wrapper = document.createElement("div");
    wrapper.className = "dropdown-wrapper";

    const trigger = document.createElement("button");
    trigger.className = "dropdown-trigger";
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const valueSpan = document.createElement("span");
    valueSpan.className = "label-xs dropdown-value";
    valueSpan.textContent = selected;

    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.classList.add("dropdown-icon");
    icon.setAttribute("width", "16");
    icon.setAttribute("height", "16");
    icon.setAttribute("viewBox", "0 0 16 16");
    icon.setAttribute("fill", "none");
    icon.innerHTML = `<path d="M4 8L7.52148 11.5215L11.043 8" stroke="currentColor" stroke-width="0.9" stroke-linecap="round" />`;

    trigger.append(valueSpan, icon);

    const menu = document.createElement("div");
    menu.className = "dropdown-menu";
    menu.setAttribute("role", "listbox");

    options.forEach(({ value, text }) => {
      const item = document.createElement("div");
      item.className = "dropdown-item";
      item.setAttribute("role", "option");
      item.setAttribute("data-value", value);

      if (value === selected) {
        item.classList.add("selected");
        item.setAttribute("aria-selected", "true");
      } else {
        item.setAttribute("aria-selected", "false");
      }

      const itemLabel = document.createElement("span");
      itemLabel.className = "label-xs dropdown-item-label";
      itemLabel.textContent = text;

      item.appendChild(itemLabel);
      menu.appendChild(item);
    });

    wrapper.append(trigger, menu);
    container.append(labelSpan, wrapper);
    this.appendChild(container);
  }

  setupEventListeners() {
    const trigger = this.querySelector(".dropdown-trigger");
    const menu = this.querySelector(".dropdown-menu");

    if (!trigger || !menu) return;

    // Toggle dropdown on trigger click
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggleDropdown();
    });

    // Handle option click
    menu.addEventListener("click", (e) => {
      const item = e.target.closest(".dropdown-item");
      if (item) {
        e.stopPropagation();
        const newValue = item.getAttribute("data-value");
        this.setAttribute("selected", newValue);

        this.dispatchEvent(
          new CustomEvent("change", {
            detail: { value: newValue },
            bubbles: true,
          }),
        );

        this.closeDropdown();
      }
    });

    // Close dropdown on click outside
    document.addEventListener("click", this._outsideClickListener);
  }

  handleOutsideClick(e) {
    if (!this.contains(e.target)) {
      this.closeDropdown();
    }
  }

  toggleDropdown() {
    this.isOpen ? this.closeDropdown() : this.openDropdown();
  }

  openDropdown() {
    // Close other dropdowns first
    document.querySelectorAll("dropdown-select").forEach((dropdown) => {
      if (dropdown !== this) {
        dropdown.closeDropdown();
      }
    });

    this.isOpen = true;
    const wrapper = this.querySelector(".dropdown-wrapper");
    const trigger = this.querySelector(".dropdown-trigger");
    if (wrapper && trigger) {
      wrapper.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    }
  }

  closeDropdown() {
    this.isOpen = false;
    const wrapper = this.querySelector(".dropdown-wrapper");
    const trigger = this.querySelector(".dropdown-trigger");
    if (wrapper && trigger) {
      wrapper.classList.remove("open");
      trigger.setAttribute("aria-expanded", "false");
    }
  }

  updateSelectedValue() {
    const selected = this.getAttribute("selected") || "";
    const valSpan = this.querySelector(".dropdown-value");
    if (valSpan) {
      valSpan.textContent = selected;
    }

    // Update active class on items
    this.querySelectorAll(".dropdown-item").forEach((item) => {
      const isSelected = item.getAttribute("data-value") === selected;
      item.classList.toggle("selected", isSelected);
      item.setAttribute("aria-selected", isSelected ? "true" : "false");
    });
  }
}

customElements.define("dropdown-select", DropdownSelect);
