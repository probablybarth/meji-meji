document.addEventListener('DOMContentLoaded', () => {
    // --- Constants ---
    const REVEAL_DELAY = 560; // Delay before revealing the pill on menu open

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
                if (menuPill) {
                    menuPill.style.transition = 'none';
                    menuPill.style.transform = `translate(-50px, ${targetY}px)`;
                }

                // Reveal and slide the pill in after the sliding menu entry transitions complete
                menuOpenTimeoutId = setTimeout(() => {
                    if (mobileMenuContent.classList.contains('active') && menuPill) {
                        menuPill.style.transition = 'transform 0.25s cubic-bezier(0.08, 0.82, 0.17, 1)';
                        menuPill.style.transform = `translate(0px, ${targetY}px)`;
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
                if (menuPill) {
                    menuPill.style.transition = 'transform 0.25s cubic-bezier(0.08, 0.82, 0.17, 1)';
                    menuPill.style.transform = `translate(-50px, ${currentPillY}px)`;
                }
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
            if (menuPill) {
                menuPill.style.transition = 'transform 0.25s cubic-bezier(0.08, 0.82, 0.17, 1)';
                menuPill.style.transform = `translate(-50px, ${currentPillY}px)`;
            }

            // Remove active class from old link to slide it back left
            const oldActiveLink = mobileMenuContent?.querySelector('.menu-link.active');
            if (oldActiveLink) {
                oldActiveLink.classList.remove('active');
            }

            // 2. Wait for slide-out to finish, then snap vertically and slide in
            setTimeout(() => {
                currentPillY = newTargetY;

                if (menuPill) {
                    // Snap vertically instantly while off-screen
                    menuPill.style.transition = 'none';
                    menuPill.style.transform = `translate(-50px, ${newTargetY}px)`;
                }

                // Defer style changes to the next frame to prevent browser style batching/diagonal sliding
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        if (menuPill) {
                            // Slide in to the new link
                            menuPill.style.transition = 'transform 0.25s cubic-bezier(0.08, 0.82, 0.17, 1)';
                            menuPill.style.transform = `translate(0px, ${newTargetY}px)`;
                        }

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
            if (menuPill) {
                menuPill.style.transition = 'none';
                menuPill.style.transform = `translate(0px, ${targetY}px)`;
            }
        }
    });
});
