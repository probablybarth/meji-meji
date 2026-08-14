class SiteNav extends HTMLElement {
  // --- Constants ---
  static PILL_TRANSITION = "transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)";
  static STAGGER_BASE = 300;
  static STAGGER_PER_ITEM = 40;
  static ITEM_TRANSITION_MS = 250;
  static PILL_BUFFER = 30;

  _getRootPrefix() {
    const link = document.querySelector('link[href*="style.css"]');
    const href = link ? link.getAttribute("href") : "";
    if (href.startsWith("../")) return "../";
    return "";
  }

  connectedCallback() {
    const root = this._getRootPrefix();
    const activePage = this.getAttribute("active-page") || "";

    this.innerHTML = /* html */ `
      <nav>
        <header class="nav-header">
          <div class="nav-left">
            <button id="menu-toggle" class="mobile-only nav-toggle-btn" aria-label="Toggle navigation menu" aria-controls="mobile-menu-content" aria-expanded="false">
              <span class="menu-text label-xs">Menu</span>
              <span class="close-text label-xs">(Close)</span>
            </button>
            <div class="desktop-only nav-link-group">
              <a href="${root}index.html" class="nav-link label-xs ${activePage === "Shop" ? "active" : ""}">Shop</a>
              <a href="${root}about/about.html" class="nav-link label-xs ${activePage === "About Us" ? "active" : ""}">About Us</a>
              <a href="#" class="nav-link label-xs">Mama's Diary</a>
              <a href="#" class="nav-link label-xs">TV &amp; Radio</a>
            </div>
          </div>
          <a href="${root}index.html" class="nav-logo-link" aria-label="Meji-Meji Home">
            <img
              src="${root}assets/images/meji-meji-logo.avif"
              alt="Meji-Meji Logo"
              class="nav-logo"
            />
          </a>
          <div class="nav-right">
            <div class="nav-link-group">
              <div class="desktop-only nav-link-group">
                <div class="currency-menu-container">
                  <button
                    id="desktop-currency-btn"
                    class="nav-btn label-xs currency-trigger"
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded="false"
                    aria-controls="currency-modal"
                    aria-label="Select currency, currently NGN - Nigeria"
                  ><span class="currency-trigger-text">Currency (<span class="current-currency-code">NGN</span>)</span></button>
                </div>
                <a href="#" class="nav-link label-xs">Search</a>
              </div>
              <button class="nav-btn label-xs" aria-label="Shopping Cart, 0 items">
                Cart
                <span class="cart-count">0</span>
              </button>
            </div>
          </div>
        </header>
        <div id="mobile-menu-content" class="mobile-only mobile-menu-content">
          <div class="mobile-menu-inner">
            <ul class="mobile-menu-list">
              <li class="menu-pill-wrapper" aria-hidden="true">
                <svg
                  class="menu-pill"
                  xmlns="http://www.w3.org/2000/svg"
                  width="6"
                  height="6"
                  viewBox="0 0 6 6"
                  fill="none"
                >
                  <circle cx="3" cy="3" r="3" fill="white" />
                </svg>
              </li>
              <a href="${root}index.html" class="menu-link ${activePage === "Shop" || activePage === "Home" ? "active" : ""}" style="--i: 1">Home</a>
              <a href="#" class="menu-link" style="--i: 2">New Arrivals</a>
              <a href="${root}about/about.html" class="menu-link ${activePage === "About Us" ? "active" : ""}" style="--i: 3">About Us</a>
              <a href="#" class="menu-link" style="--i: 4">Mama's Diary</a>
              <a href="#" class="menu-link" style="--i: 5">Tv &amp; Radio</a>
            </ul>
            <div class="menu-extra" style="--i: 6">
              <button class="currency-btn" id="mobile-currency-btn" type="button" aria-label="Select currency, currently NGN">
                <span class="currency-label">Currency (<span class="current-currency-code">NGN</span>)</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 7C4.95008 9.73012 7.68011 12.1273 9.08496 13.2772C9.62128 13.7162 10.3787 13.7162 10.915 13.2772C12.3199 12.1273 15.0499 9.73012 17 7"
                    stroke="white"
                    stroke-width="1.57"
                  />
                </svg>
              </button>
            </div>
            <div class="menu-extra" style="--i: 7">
              <h2 class="menu-section-title label-xs">Follow Us</h2>
              <div class="social-links">
                <a href="#" class="social-link">Instagram</a>
                <a href="#" class="social-link">Facebook</a>
                <a href="#" class="social-link">Tik Tok</a>
                <a href="#" class="social-link">X (Twitter)</a>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <div class="nav-overlay"></div>
      <currency-modal id="currency-modal"></currency-modal>
    `;

    this._menuToggle = this.querySelector("#menu-toggle");
    this._mobileMenuContent = this.querySelector("#mobile-menu-content");
    this._navElement = this.querySelector("nav");
    this._menuLinks = this.querySelectorAll(".menu-link");
    this._menuPill = this.querySelector(".menu-pill");
    this._navOverlay = this.querySelector(".nav-overlay");

    // Currency modal elements
    this._desktopCurrencyBtn = this.querySelector("#desktop-currency-btn");
    this._mobileCurrencyBtn = this.querySelector("#mobile-currency-btn");
    this._currencyModal = this.querySelector("currency-modal");

    this._menuOpenTimeoutId = null;
    this._menuOpeningTimeoutId = null;
    this._themeColorTimeoutId = null;
    this._currentPillY = 0;

    this._bindEvents();
    this._bindCurrencyEvents();
  }

  disconnectedCallback() {
    this._removeEvents();
  }

  // --- Helpers ---

  _getActiveLinkTargetY() {
    const activeLink = this._mobileMenuContent?.querySelector(".menu-link.active");
    if (!activeLink) return 0;
    return activeLink.offsetTop + activeLink.offsetHeight / 2 - 3;
  }

  _setPillTransform(x, y, animate) {
    if (!this._menuPill) return;
    this._menuPill.style.transition = animate
      ? SiteNav.PILL_TRANSITION
      : "none";
    this._menuPill.style.transform = `translate(${x}px, ${y}px)`;
  }

  _getActiveLinkFinishTime() {
    const activeLink = this._mobileMenuContent?.querySelector(".menu-link.active");
    if (!activeLink) return 560;
    const i =
      parseInt(getComputedStyle(activeLink).getPropertyValue("--i")) || 1;
    return (
      SiteNav.STAGGER_BASE +
      i * SiteNav.STAGGER_PER_ITEM +
      SiteNav.ITEM_TRANSITION_MS +
      SiteNav.PILL_BUFFER
    );
  }

  // --- Currency Modal Integration ---

  _bindCurrencyEvents() {
    const container = this.querySelector(".currency-menu-container");
    if (container) {
      container.addEventListener("mouseenter", () => {
        if (window.innerWidth >= 768) {
          this._currencyModal?.open(this._desktopCurrencyBtn, false);
        }
      });
      container.addEventListener("mouseleave", () => {
        if (window.innerWidth >= 768) {
          this._currencyModal?.close(false, false, false);
        }
      });
    }

    if (this._desktopCurrencyBtn) {
      this._desktopCurrencyBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._currencyModal?.open(this._desktopCurrencyBtn, true);
      });

      this._desktopCurrencyBtn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this._currencyModal?.open(this._desktopCurrencyBtn, true);
        }
      });
    }

    if (this._mobileCurrencyBtn) {
      this._mobileCurrencyBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._currencyModal?.open(this._mobileCurrencyBtn, true);
      });
    }

    this.addEventListener("currency-change", (e) => {
      const { country, currency } = e.detail;
      this.querySelectorAll(".current-currency-code").forEach((span) => {
        span.textContent = currency;
      });
      if (this._desktopCurrencyBtn) {
        this._desktopCurrencyBtn.setAttribute(
          "aria-label",
          `Select currency, currently ${currency} - ${country}`
        );
      }
      if (this._mobileCurrencyBtn) {
        this._mobileCurrencyBtn.setAttribute(
          "aria-label",
          `Select currency, currently ${currency}`
        );
      }
    });
  }

  // --- Menu open / close ---

  _closeMenu() {
    const { _mobileMenuContent: menu, _navElement: nav } = this;

    menu.classList.remove("active");
    nav.classList.remove("menu-open", "menu-opening");
    nav.classList.add("menu-closing");
    this._menuToggle?.setAttribute("aria-expanded", "false");

    if (this._themeColorTimeoutId) {
      clearTimeout(this._themeColorTimeoutId);
      this._themeColorTimeoutId = null;
    }
    this._themeColorTimeoutId = setTimeout(() => {
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", "#fff");
      this._themeColorTimeoutId = null;
    }, 500);

    if (this._menuOpenTimeoutId) {
      clearTimeout(this._menuOpenTimeoutId);
      this._menuOpenTimeoutId = null;
    }
    if (this._menuOpeningTimeoutId) {
      clearTimeout(this._menuOpeningTimeoutId);
      this._menuOpeningTimeoutId = null;
    }

    this._menuOpeningTimeoutId = setTimeout(() => {
      nav.classList.remove("menu-closing");
      this._menuOpeningTimeoutId = null;
    }, 1000);

    const activeLink = menu?.querySelector(".menu-link.active");
    if (activeLink) {
      activeLink.style.transition =
        "opacity 0.25s cubic-bezier(0.25, 0.1, 0.25, 1), transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)";
      activeLink.style.transform = "translate(0, 0)";
      activeLink.style.opacity = "0.7";
    }

    this._setPillTransform(-50, this._currentPillY, true);

    setTimeout(() => {
      nav.classList.remove("pill-visible");
      if (activeLink) {
        activeLink.style.transition = "";
        activeLink.style.transform = "";
        activeLink.style.opacity = "";
      }
    }, 250);
  }

  _openMenu() {
    const { _mobileMenuContent: menu, _navElement: nav } = this;

    if (this._menuOpenTimeoutId) {
      clearTimeout(this._menuOpenTimeoutId);
      this._menuOpenTimeoutId = null;
    }
    if (this._menuOpeningTimeoutId) {
      clearTimeout(this._menuOpeningTimeoutId);
      this._menuOpeningTimeoutId = null;
    }
    if (this._themeColorTimeoutId) {
      clearTimeout(this._themeColorTimeoutId);
      this._themeColorTimeoutId = null;
    }

    menu.classList.add("active");
    nav.classList.add("menu-open");
    nav.classList.remove("menu-closing");
    nav.classList.add("menu-opening");
    this._menuToggle?.setAttribute("aria-expanded", "true");

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", "#324038");

    this._menuOpeningTimeoutId = setTimeout(() => {
      nav.classList.remove("menu-opening");
      this._menuOpeningTimeoutId = null;
    }, 1000);

    const targetY = this._getActiveLinkTargetY();
    this._currentPillY = targetY;
    this._setPillTransform(-50, targetY, false);

    const revealDelay = this._getActiveLinkFinishTime();
    this._menuOpenTimeoutId = setTimeout(() => {
      if (menu.classList.contains("active")) {
        this._setPillTransform(0, targetY, true);
        nav.classList.add("pill-visible");
      }
    }, revealDelay);
  }

  // --- Event binding ---

  _onToggleClick = () => {
    const isOpen = this._mobileMenuContent.classList.contains("active");
    isOpen ? this._closeMenu() : this._openMenu();
  };

  _onOverlayClick = () => {
    if (this._mobileMenuContent?.classList.contains("active")) {
      this._closeMenu();
    }
  };

  _onKeydown = (e) => {
    if (e.key === "Escape" || e.key === "Esc") {
      if (this._mobileMenuContent?.classList.contains("active")) {
        this._closeMenu();
        document.activeElement?.blur();
      }
    }
  };

  _onResize = () => {
    if (window.innerWidth >= 768) {
      if (this._mobileMenuContent?.classList.contains("active")) {
        this._closeMenu();
      }
    } else {
      if (this._mobileMenuContent?.classList.contains("active")) {
        const targetY = this._getActiveLinkTargetY();
        this._currentPillY = targetY;
        this._setPillTransform(0, targetY, false);
      }
    }
  };

  _bindEvents() {
    if (this._menuToggle && this._mobileMenuContent && this._navElement) {
      this._menuToggle.addEventListener("click", this._onToggleClick);
    }

    this._navOverlay?.addEventListener("click", this._onOverlayClick);

    this._menuLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();

        if (link.classList.contains("active")) {
          this._closeMenu();
          return;
        }

        const newTargetY = link.offsetTop + link.offsetHeight / 2 - 3;

        this._setPillTransform(-50, this._currentPillY, true);

        const oldActiveLink = this._mobileMenuContent?.querySelector(
          ".menu-link.active",
        );
        oldActiveLink?.classList.remove("active");

        setTimeout(() => {
          this._currentPillY = newTargetY;
          this._setPillTransform(-50, newTargetY, false);

          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              this._setPillTransform(0, newTargetY, true);
              link.classList.add("active");

              setTimeout(() => {
                this._closeMenu();
              }, 300);
            });
          });
        }, 250);
      });
    });

    window.addEventListener("resize", this._onResize);
    document.addEventListener("keydown", this._onKeydown);
  }

  _removeEvents() {
    this._menuToggle?.removeEventListener("click", this._onToggleClick);
    this._navOverlay?.removeEventListener("click", this._onOverlayClick);
    window.removeEventListener("resize", this._onResize);
    document.removeEventListener("keydown", this._onKeydown);
  }
}

customElements.define("site-nav", SiteNav);
