class SiteNav extends HTMLElement {
  // --- Constants ---
  static PILL_TRANSITION = "transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)";
  static STAGGER_BASE = 300;
  static STAGGER_PER_ITEM = 40;
  static ITEM_TRANSITION_MS = 250;
  static PILL_BUFFER = 30;

  constructor() {
    super();

    this.innerHTML = /* html */ `
      <nav>
        <header class="nav-header">
          <div class="nav-left">
            <button id="menu-toggle" class="mobile-only nav-toggle-btn">
              <span class="menu-text label-xs">Menu</span>
              <span class="close-text label-xs">(Close)</span>
            </button>
            <div class="desktop-only nav-link-group">
              <a href="index.html" class="nav-link label-xs">Shop</a>
              <a href="about.html" class="nav-link label-xs">About Us</a>
              <a href="#" class="nav-link label-xs">Mama's Diary</a>
              <a href="#" class="nav-link label-xs">TV &amp; Radio</a>
            </div>
          </div>
          <a href="#" class="nav-logo-link">
            <img
              src="assets/images/meji-meji-logo.avif"
              alt="Meji-Meji Logo"
              class="nav-logo"
            />
          </a>
          <div class="nav-right">
            <div class="nav-link-group">
              <div class="desktop-only nav-link-group">
                <button class="nav-btn label-xs">Currency (NGN)</button>
                <a href="#" class="nav-link label-xs">Search</a>
              </div>
              <button class="nav-btn label-xs">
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
              <a href="index.html" class="menu-link" style="--i: 1">Home</a>
              <a href="#" class="menu-link" style="--i: 2">New Arrivals</a>
              <a href="about.html" class="menu-link" style="--i: 3">About Us</a>
              <a href="#" class="menu-link" style="--i: 4">Mama's Diary</a>
              <a href="#" class="menu-link" style="--i: 5">Tv &amp; Radio</a>
            </ul>
            <div class="menu-extra" style="--i: 6">
              <button class="currency-btn">
                <span class="currency-label">
                  <span>Currency</span>
                  <span>(NGN)</span>
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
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
    `;
  }

  connectedCallback() {
    this._menuToggle = this.querySelector("#menu-toggle");
    this._mobileMenuContent = this.querySelector("#mobile-menu-content");
    this._navElement = this.querySelector("nav");
    this._menuLinks = this.querySelectorAll(".menu-link");
    this._menuPill = this.querySelector(".menu-pill");
    this._navOverlay = this.querySelector(".nav-overlay");

    this._menuOpenTimeoutId = null;
    this._menuOpeningTimeoutId = null;
    this._themeColorTimeoutId = null;
    this._currentPillY = 0;

    this._bindEvents();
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

  // --- Menu open / close ---

  _closeMenu() {
    const { _mobileMenuContent: menu, _navElement: nav } = this;

    menu.classList.remove("active");
    nav.classList.remove("menu-open", "menu-opening");
    nav.classList.add("menu-closing");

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
    if (
      (e.key === "Escape" || e.key === "Esc") &&
      this._mobileMenuContent?.classList.contains("active")
    ) {
      this._closeMenu();
      document.activeElement?.blur();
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
