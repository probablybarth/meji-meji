document.addEventListener('DOMContentLoaded', () => {
    // --- Constants ---
    const REVEAL_DELAY = 560; // Delay before revealing the pill on menu open
    const PILL_TRANSITION = 'transform 0.18s cubic-bezier(0.08, 0.82, 0.17, 1)';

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

                // Reveal and slide the pill in after the sliding menu entry transitions complete
                menuOpenTimeoutId = setTimeout(() => {
                    if (mobileMenuContent.classList.contains('active')) {
                        setPillTransform(0, targetY, true);
                        navElement.classList.add('pill-visible');
                    }
                }, REVEAL_DELAY);
            } else {
                navElement.classList.remove('menu-opening');
                navElement.classList.add('menu-closing');
                menuOpeningTimeoutId = setTimeout(() => {
                    navElement.classList.remove('menu-closing');
                    menuOpeningTimeoutId = null;
                }, 1000);

                // Reset positions and hide menu pill when menu closes
                navElement.classList.remove('pill-visible');
                menuLinks.forEach(link => link.style.transform = '');
                setPillTransform(-50, currentPillY, true);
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
            }, 180);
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
