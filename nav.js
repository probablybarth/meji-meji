/**
 * Navigation Bar Component Behavior and Animations
 * Controls the mobile menu drawer toggle, sliding navigation links, 
 * and the dynamic active menu indicator (pill) follow animations.
 */
document.addEventListener('DOMContentLoaded', () => {
    // --- Constants & Config ---
    const ANIMATION_DURATION = 400; // Duration of the pill animation in ms
    const REVEAL_DELAY = 500;        // Delay before revealing the pill on menu open in ms
    const SHIFT_THRESHOLD = 75;      // Proximity range (px) to nudge adjacent menu links
    const MAX_NUDGE_SHIFT = 12;      // Maximum translation (px) for inactive link shift
    const ACTIVE_LINK_SHIFT = 14;    // Standard offset (px) for active menu link

    // --- DOM Elements ---
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenuContent = document.getElementById('mobile-menu-content');
    const navElement = document.querySelector('nav');
    const menuLinks = document.querySelectorAll('.menu-link');
    const menuPill = document.querySelector('.menu-pill');

    // --- State Variables ---
    let animationFrameId = null;
    let menuOpenTimeoutId = null;
    let currentPillY = 0;
    let linkCenters = [];

    // --- Position & Layout Helpers ---

    /**
     * Caches vertical center position for each mobile menu link item.
     * Prevents layout thrashing (forced reflow) on every frame of the animations.
     */
    function cacheLinkCenters() {
        linkCenters = Array.from(menuLinks).map(link => 
            link.offsetTop + (link.offsetHeight / 2) - 3
        );
    }

    /**
     * Instantly positions the menu pill at a given vertical Y coordinate.
     */
    function setPillPosition(yPos) {
        currentPillY = yPos;
        if (menuPill) {
            menuPill.style.transform = `translateY(${yPos}px)`;
        }
    }

    /**
     * Gets the cached Y coordinate center of the currently active menu link.
     */
    function getActiveLinkTargetY() {
        const activeLink = mobileMenuContent?.querySelector('.menu-link.active');
        if (!activeLink) return null;
        const activeIndex = Array.from(menuLinks).indexOf(activeLink);
        return linkCenters[activeIndex] ?? null;
    }

    // --- Animation Functions ---

    /**
     * Translates menu links horizontally based on their proximity to the moving active pill.
     * Creates a fluid magnetic "nudge" effect on the links as the pill passes by.
     */
    function updateLinkPositions(yPos, isMoving) {
        if (!isMoving) {
            menuLinks.forEach(link => link.style.transform = '');
            return;
        }

        menuLinks.forEach((link, index) => {
            const isActive = link.classList.contains('active');
            const linkCenterY = linkCenters[index] ?? (link.offsetTop + (link.offsetHeight / 2) - 3);
            const distance = Math.abs(yPos - linkCenterY);

            // Apply quadratic easing relative to proximity distance
            let nudgeFactor = 0;
            if (distance < SHIFT_THRESHOLD) {
                const normalized = 1 - (distance / SHIFT_THRESHOLD);
                nudgeFactor = Math.pow(normalized, 2.5);
            }

            const targetShift = Math.max(isActive ? ACTIVE_LINK_SHIFT : 0, nudgeFactor * MAX_NUDGE_SHIFT);
            link.style.transform = `translateX(${targetShift}px)`;
        });
    }

    /**
     * Animates the menu pill to the target vertical offset.
     * Uses cubic exponential easing for smooth, organic movement.
     */
    function animatePill(targetY) {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);

        const startY = currentPillY;
        const distance = targetY - startY;
        const startTime = performance.now();

        function tick(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / ANIMATION_DURATION, 1);

            // Cubic bezier easeOutExpo approximation: 1 - 2^(-10 * x)
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            currentPillY = startY + distance * ease;

            if (menuPill) {
                menuPill.style.transform = `translateY(${currentPillY}px)`;
            }

            updateLinkPositions(currentPillY, progress < 1);

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(tick);
            } else {
                setPillPosition(targetY);
                updateLinkPositions(targetY, false);
            }
        }

        animationFrameId = requestAnimationFrame(tick);
    }

    // --- Event Handlers & Listeners ---

    // Toggle Mobile Navigation Drawer
    if (menuToggle && mobileMenuContent && navElement) {
        menuToggle.addEventListener('click', () => {
            const isActive = mobileMenuContent.classList.toggle('active');
            navElement.classList.toggle('menu-open', isActive);
            menuToggle.textContent = isActive ? '(Close)' : 'Menu';

            // Dynamically update the status bar (theme-color) background color
            const themeColorMeta = document.querySelector('meta[name="theme-color"]');
            if (themeColorMeta) {
                themeColorMeta.setAttribute('content', isActive ? '#324038' : '#F9F7F2');
            }

            if (menuOpenTimeoutId) {
                clearTimeout(menuOpenTimeoutId);
                menuOpenTimeoutId = null;
            }

            if (isActive) {
                cacheLinkCenters();
                const targetY = getActiveLinkTargetY();
                if (targetY !== null) {
                    setPillPosition(targetY);
                    
                    // Reveal the pill after the sliding menu entry transitions complete
                    menuOpenTimeoutId = setTimeout(() => {
                        if (mobileMenuContent.classList.contains('active') && menuPill) {
                            menuPill.style.opacity = '1';
                        }
                    }, REVEAL_DELAY);
                }
            } else {
                // Reset positions and hide menu pill when menu closes
                menuLinks.forEach(link => link.style.transform = '');
                if (menuPill) menuPill.style.opacity = '0';
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
            }
        });
    }

    // Add click events to menu links to move the indicator pill
    menuLinks.forEach((link, index) => {
        link.addEventListener('click', () => {
            menuLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            cacheLinkCenters();
            const targetY = linkCenters[index];
            animatePill(targetY);
        });
    });

    // Recalculate positioning and layout details on window resize
    window.addEventListener('resize', () => {
        cacheLinkCenters();
        if (mobileMenuContent?.classList.contains('active')) {
            const targetY = getActiveLinkTargetY();
            if (targetY !== null) {
                setPillPosition(targetY);
            }
        }
    });
});
