document.addEventListener('DOMContentLoaded', () => {
    // --- Constants ---
    const PILL_TRANSITION = 'transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)';
    // Stagger timing constants (must match CSS values)
    const STAGGER_BASE = 300;      // 0.3s base delay from CSS
    const STAGGER_PER_ITEM = 40;   // 0.04s per --i from CSS
    const ITEM_TRANSITION_MS = 250; // 0.25s transition duration from CSS
    const PILL_BUFFER = 30;         // Small buffer after item finishes

    // --- DOM Elements ---
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenuContent = document.getElementById('mobile-menu-content');
    const navElement = document.querySelector('nav');
    const menuLinks = document.querySelectorAll('.menu-link');
    const menuPill = document.querySelector('.menu-pill');
    const navOverlay = document.querySelector('.nav-overlay');

    // --- State Variables ---
    let menuOpenTimeoutId = null;
    let menuOpeningTimeoutId = null;
    let themeColorTimeoutId = null;
    let currentPillY = 0;

    // --- Helpers ---
    function getActiveLinkTargetY() {
        const activeLink = mobileMenuContent?.querySelector('.menu-link.active');
        if (!activeLink) return 0;
        return activeLink.offsetTop + (activeLink.offsetHeight / 2) - 3;
    }

    function setPillTransform(x, y, animate) {
        if (!menuPill) return;
        menuPill.style.transition = animate ? PILL_TRANSITION : 'none';
        menuPill.style.transform = `translate(${x}px, ${y}px)`;
    }

    /** Calculate when the active link's entrance animation finishes */
    function getActiveLinkFinishTime() {
        const activeLink = mobileMenuContent?.querySelector('.menu-link.active');
        if (!activeLink) return 560; // fallback
        const i = parseInt(getComputedStyle(activeLink).getPropertyValue('--i')) || 1;
        return STAGGER_BASE + (i * STAGGER_PER_ITEM) + ITEM_TRANSITION_MS + PILL_BUFFER;
    }

    // Toggle Mobile Navigation Drawer
    /** Close the mobile menu with pill + text slide-out animation */
    function closeMenu() {
        mobileMenuContent.classList.remove('active');
        navElement.classList.remove('menu-open');
        navElement.classList.remove('menu-opening');
        navElement.classList.add('menu-closing');

        if (themeColorTimeoutId) {
            clearTimeout(themeColorTimeoutId);
            themeColorTimeoutId = null;
        }
        themeColorTimeoutId = setTimeout(() => {
            const themeColorMeta = document.querySelector('meta[name="theme-color"]');
            if (themeColorMeta) {
                themeColorMeta.setAttribute('content', '#fff');
            }
            themeColorTimeoutId = null;
        }, 500); // 500ms matches the closing transition duration + delay (0.4s + 0.1s)

        if (menuOpenTimeoutId) {
            clearTimeout(menuOpenTimeoutId);
            menuOpenTimeoutId = null;
        }
        if (menuOpeningTimeoutId) {
            clearTimeout(menuOpeningTimeoutId);
            menuOpeningTimeoutId = null;
        }

        menuOpeningTimeoutId = setTimeout(() => {
            navElement.classList.remove('menu-closing');
            menuOpeningTimeoutId = null;
        }, 1000);

        // Animate the active link back to the left alongside the pill via inline styles
        const activeLink = mobileMenuContent?.querySelector('.menu-link.active');
        if (activeLink) {
            activeLink.style.transition = 'opacity 0.25s cubic-bezier(0.25, 0.1, 0.25, 1), transform 0.25s cubic-bezier(0.25, 0.1, 0.25, 1)';
            activeLink.style.transform = 'translate(0, 0)';
            activeLink.style.opacity = '0.7';
        }

        // Slide the pill out to the left
        setPillTransform(-50, currentPillY, true);

        // Clean up after the slide-out animation finishes
        setTimeout(() => {
            navElement.classList.remove('pill-visible');
            if (activeLink) {
                activeLink.style.transition = '';
                activeLink.style.transform = '';
                activeLink.style.opacity = '';
            }
        }, 250);
    }

    if (menuToggle && mobileMenuContent && navElement) {
        menuToggle.addEventListener('click', () => {
            const isOpen = mobileMenuContent.classList.contains('active');

            if (isOpen) {
                closeMenu();
            } else {
                if (menuOpenTimeoutId) {
                    clearTimeout(menuOpenTimeoutId);
                    menuOpenTimeoutId = null;
                }
                if (menuOpeningTimeoutId) {
                    clearTimeout(menuOpeningTimeoutId);
                    menuOpeningTimeoutId = null;
                }
                if (themeColorTimeoutId) {
                    clearTimeout(themeColorTimeoutId);
                    themeColorTimeoutId = null;
                }

                mobileMenuContent.classList.add('active');
                navElement.classList.add('menu-open');
                navElement.classList.remove('menu-closing');
                navElement.classList.add('menu-opening');

                const themeColorMeta = document.querySelector('meta[name="theme-color"]');
                if (themeColorMeta) {
                    themeColorMeta.setAttribute('content', '#324038');
                }

                menuOpeningTimeoutId = setTimeout(() => {
                    navElement.classList.remove('menu-opening');
                    menuOpeningTimeoutId = null;
                }, 1000);

                const targetY = getActiveLinkTargetY();
                currentPillY = targetY;
                setPillTransform(-50, targetY, false);

                // Reveal the pill only after the active item has finished its staggered entrance
                const revealDelay = getActiveLinkFinishTime();
                menuOpenTimeoutId = setTimeout(() => {
                    if (mobileMenuContent.classList.contains('active')) {
                        setPillTransform(0, targetY, true);
                        navElement.classList.add('pill-visible');
                    }
                }, revealDelay);
            }
        });
    }

    if (navOverlay) {
        navOverlay.addEventListener('click', () => {
            if (mobileMenuContent && mobileMenuContent.classList.contains('active')) {
                closeMenu();
            }
        });
    }

    // Add click events to menu links to switch active item then close the menu
    menuLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // If already active, just close the menu
            if (link.classList.contains('active')) {
                closeMenu();
                return;
            }

            const newTargetY = link.offsetTop + (link.offsetHeight / 2) - 3;

            // 1. Slide the pill out to the left
            setPillTransform(-50, currentPillY, true);

            // Remove active class from old link to slide it back left
            const oldActiveLink = mobileMenuContent?.querySelector('.menu-link.active');
            if (oldActiveLink) {
                oldActiveLink.classList.remove('active');
            }

            // 2. Wait for slide-out, snap, slide-in, then close the menu
            setTimeout(() => {
                currentPillY = newTargetY;
                setPillTransform(-50, newTargetY, false);

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        setPillTransform(0, newTargetY, true);
                        link.classList.add('active');

                        // Close the menu after the pill finishes sliding in
                        setTimeout(() => {
                            closeMenu();
                        }, 300);
                    });
                });
            }, 250);
        });
    });

    // Recalculate positioning and layout details on window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 768) {
            if (mobileMenuContent?.classList.contains('active')) {
                closeMenu();
            }
        } else {
            if (mobileMenuContent?.classList.contains('active')) {
                const targetY = getActiveLinkTargetY();
                currentPillY = targetY;
                setPillTransform(0, targetY, false);
            }
        }
    });

    // Close menu when Escape key is pressed
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.key === 'Esc') {
            if (mobileMenuContent && mobileMenuContent.classList.contains('active')) {
                closeMenu();
                // Remove focus from the toggle button or any focused elements to prevent unwanted focus outlines
                if (document.activeElement && typeof document.activeElement.blur === 'function') {
                    document.activeElement.blur();
                }
            }
        }
    });
});
