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

    // --- State Variables ---
    let menuOpenTimeoutId = null;
    let menuOpeningTimeoutId = null;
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
    if (menuToggle && mobileMenuContent && navElement) {
        menuToggle.addEventListener('click', () => {
            const isActive = mobileMenuContent.classList.toggle('active');
            navElement.classList.toggle('menu-open', isActive);

            // Dynamically update the status bar (theme-color) background color
            const themeColorMeta = document.querySelector('meta[name="theme-color"]');
            if (themeColorMeta) {
                themeColorMeta.setAttribute('content', isActive ? '#324038' : '#F9F7F2');
            }

            if (menuOpenTimeoutId) {
                clearTimeout(menuOpenTimeoutId);
                menuOpenTimeoutId = null;
            }
            if (menuOpeningTimeoutId) {
                clearTimeout(menuOpeningTimeoutId);
                menuOpeningTimeoutId = null;
            }

            if (isActive) {
                navElement.classList.remove('menu-closing');
                navElement.classList.add('menu-opening');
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
            } else {
                navElement.classList.remove('menu-opening');
                navElement.classList.add('menu-closing');
                menuOpeningTimeoutId = setTimeout(() => {
                    navElement.classList.remove('menu-closing');
                    menuOpeningTimeoutId = null;
                }, 1000);

                // Animate the active link back to the left alongside the pill via inline styles.
                // We can't rely on CSS classes here because .mobile-menu-content loses .active
                // on toggle, breaking the cascade for the transition rules.
                const activeLink = mobileMenuContent?.querySelector('.menu-link.active');
                if (activeLink) {
                    // Apply the same transition as the pill so they move in lockstep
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
                        // Clear inline styles so CSS takes over on next open
                        activeLink.style.transition = '';
                        activeLink.style.transform = '';
                        activeLink.style.opacity = '';
                    }
                }, 250);
            }
        });
    }

    // Add click events to menu links to trigger slide-out, snap, slide-in animation
    menuLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            // Prevent default navigation for demo
            e.preventDefault();

            // If already active, do nothing
            if (link.classList.contains('active')) return;

            const newTargetY = link.offsetTop + (link.offsetHeight / 2) - 3;

            // 1. Slide the pill out to the left
            setPillTransform(-50, currentPillY, true);

            // Remove active class from old link to slide it back left
            const oldActiveLink = mobileMenuContent?.querySelector('.menu-link.active');
            if (oldActiveLink) {
                oldActiveLink.classList.remove('active');
            }

            // 2. Wait for slide-out to finish, then snap vertically and slide in
            setTimeout(() => {
                currentPillY = newTargetY;

                // Snap vertically instantly while off-screen
                setPillTransform(-50, newTargetY, false);

                // Force the browser to paint the snap before animating the slide-in.
                // Double rAF ensures the "transition: none" snap is committed to a
                // frame before the animated transform is applied in the next frame.
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        // Slide in to the new link
                        setPillTransform(0, newTargetY, true);

                        // Add active class to new link to slide it right
                        link.classList.add('active');
                    });
                });
            }, 250);
        });
    });

    // Recalculate positioning and layout details on window resize
    window.addEventListener('resize', () => {
        if (mobileMenuContent?.classList.contains('active')) {
            const targetY = getActiveLinkTargetY();
            currentPillY = targetY;
            setPillTransform(0, targetY, false);
        }
    });
});
