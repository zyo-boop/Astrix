
/* ==================================================
   ASTRIX — HOMEPAGE JAVASCRIPT
   IMD318 Corporate Website Project
   ================================================== */

"use strict";


/* 01 — HERO SLIDESHOW */

function initHeroSlideshow() {

    const hero = document.getElementById("hero");

    if (!hero) {
        return;
    }

    const slides = hero.querySelectorAll(".hero-slide");
    const dots = hero.querySelectorAll(".hero-dot");

    const previousButton = document.getElementById("hero-prev");
    const nextButton = document.getElementById("hero-next");

    if (slides.length === 0) {
        return;
    }

    let currentSlide = 0;
    let autoplayTimer = null;
    let manuallyPaused = false;

    const autoplayDelay = 6500;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* DISPLAY SELECTED SLIDE */

    function showSlide(index) {

        currentSlide =
            (index + slides.length) % slides.length;

        slides.forEach((slide, i) => {

            const active = i === currentSlide;

            slide.classList.toggle("active", active);

            slide.setAttribute(
                "aria-hidden",
                String(!active)
            );

            slide.inert = !active;
        });

        dots.forEach((dot, i) => {

            const active = i === currentSlide;

            dot.classList.toggle("active", active);

            dot.setAttribute(
                "aria-pressed",
                String(active)
            );
        });
    }


    /* SLIDE NAVIGATION */

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function previousSlide() {
        showSlide(currentSlide - 1);
    }


    /* AUTOPLAY */

    function stopAutoplay() {

        if (autoplayTimer !== null) {

            clearInterval(autoplayTimer);

            autoplayTimer = null;
        }
    }

    function startAutoplay() {

        stopAutoplay();

        if (
            manuallyPaused ||
            reducedMotion.matches ||
            document.hidden ||
            hero.matches(":hover") ||
            hero.contains(document.activeElement) ||
            slides.length < 2
        ) {
            return;
        }

        autoplayTimer = setInterval(
            nextSlide,
            autoplayDelay
        );
    }


    /* PAUSE AND PLAY CONTROL */

    const controls = hero.querySelector(".hero-controls");

    if (controls) {

        const pauseButton = document.createElement("button");

        pauseButton.type = "button";
        pauseButton.className = "btn btn-secondary btn-sm";
        pauseButton.textContent = "Pause";

        pauseButton.setAttribute(
            "aria-label",
            "Pause automatic slideshow"
        );

        if (reducedMotion.matches) {
            manuallyPaused = true;
            pauseButton.textContent = "Play";
            pauseButton.setAttribute(
                "aria-label",
                "Play automatic slideshow"
            );
        }

        pauseButton.addEventListener("click", () => {

            manuallyPaused = !manuallyPaused;

            pauseButton.textContent =
                manuallyPaused ? "Play" : "Pause";

            pauseButton.setAttribute(
                "aria-label",
                manuallyPaused
                    ? "Play automatic slideshow"
                    : "Pause automatic slideshow"
            );

            if (manuallyPaused) {
                stopAutoplay();
            } else {
                startAutoplay();
            }
        });

        controls.style.alignItems = "center";

        controls.appendChild(pauseButton);

        reducedMotion.addEventListener("change", () => {

            if (reducedMotion.matches) {

                manuallyPaused = true;

                pauseButton.textContent = "Play";

                pauseButton.setAttribute(
                    "aria-label",
                    "Play automatic slideshow"
                );

                stopAutoplay();
            }
        });
    }


    /* PREVIOUS BUTTON */

    if (previousButton) {

        previousButton.addEventListener("click", () => {

            previousSlide();
            startAutoplay();
        });
    }


    /* NEXT BUTTON */

    if (nextButton) {

        nextButton.addEventListener("click", () => {

            nextSlide();
            startAutoplay();
        });
    }


    /* SLIDESHOW INDICATORS */

    dots.forEach(dot => {

        dot.addEventListener("click", () => {

            const index = Number(dot.dataset.slide);

            if (
                Number.isInteger(index) &&
                index >= 0 &&
                index < slides.length
            ) {

                showSlide(index);
                startAutoplay();
            }
        });
    });


    /* PAUSE WHEN HOVERING */

    hero.addEventListener("mouseenter", stopAutoplay);

    hero.addEventListener("mouseleave", startAutoplay);


    /* KEYBOARD ACCESSIBILITY */

    hero.addEventListener("focusin", stopAutoplay);

    hero.addEventListener("focusout", event => {

        if (!hero.contains(event.relatedTarget)) {

            setTimeout(startAutoplay, 0);
        }
    });

    hero.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            previousSlide();
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();

            nextSlide();
        }
    });


    /* PAUSE WHEN BROWSER TAB IS INACTIVE */

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            stopAutoplay();

        } else {

            startAutoplay();
        }
    });


    /* INITIALISE SLIDESHOW */

    showSlide(0);

    startAutoplay();
}


/* 02 — FEATURED GAMING PCS */

async function loadFeaturedProducts() {

    const container = document.getElementById(
        "featured-products"
    );

    if (!container) {
        return;
    }

    try {

        await Astrix.loadProducts();

        const gamingPCs = Astrix.getByCategory(
            "gaming-pcs"
        );

        const availablePCs = gamingPCs.filter(
            product => product.inStock
        );


        /* PREFERRED FEATURED PRODUCTS */

        const preferredNames = [
            "PULSE Spark",
            "NOVA Flare",
            "ECLIPSE Lunar",
            "TITAN Forge"
        ];

        const featured = preferredNames
            .map(name => {

                return availablePCs.find(product =>

                    product.name.toLowerCase().includes(
                        name.toLowerCase()
                    )
                );
            })
            .filter(Boolean);


        /* FILL REMAINING FEATURED SLOTS */

        if (featured.length < 4) {

            const remaining = availablePCs.filter(
                product => !featured.some(
                    item => item.id === product.id
                )
            );

            remaining.sort(
                (a, b) => a.price - b.price
            );

            featured.push(
                ...remaining.slice(
                    0,
                    4 - featured.length
                )
            );
        }


        /* EMPTY STATE */

        if (featured.length === 0) {

            container.innerHTML = `
                <div style="grid-column: 1 / -1;">

                    ${Astrix.emptyState(
                        "Gaming PCs Coming Soon",
                        "Explore our hardware collection while we prepare our gaming PC lineup.",
                        "components.html",
                        "Explore Components",
                        "pc-case"
                    )}

                </div>
            `;

            return;
        }


        /* RENDER FEATURED PRODUCT CARDS */

        container.innerHTML = featured
            .slice(0, 4)
            .map(product => Astrix.productCard(product))
            .join("");

        Astrix.syncProductButtons();

    } catch (error) {

        console.error(
            "Unable to load featured gaming PCs:",
            error
        );

        container.innerHTML = `
            <div style="grid-column: 1 / -1;">

                ${Astrix.errorState()}

            </div>
        `;
    }
}


/* 03 — HOMEPAGE INITIALISATION */

function initHomepage() {

    initHeroSlideshow();

    loadFeaturedProducts();
}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initHomepage
    );

} else {

    initHomepage();
}


/* END OF ASTRIX HOMEPAGE JAVASCRIPT */
