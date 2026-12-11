
// ==============================
// ATTRACTION CATEGORY FILTERING
// ==============================

function initializeAttractionFilters() {

    const filterContainer = document.getElementById(
        "attraction-filters"
    );

    const cards = Array.from(
        document.querySelectorAll(".attraction-card")
    );

    const count = document.getElementById(
        "attraction-count"
    );

    if (!filterContainer || !cards.length) {
        return;
    }

    const buttons = filterContainer.querySelectorAll(
        ".filter-button"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const canAnimate =
        !reducedMotion &&
        typeof gsap !== "undefined";


    function applyFilter(category) {

        // Update the selected filter button

        buttons.forEach(button => {

            const active =
                button.dataset.filter === category;

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

            button.classList.toggle(
                "bg-deep-purple", active
            );

            button.classList.toggle(
                "text-white", active
            );

            button.classList.toggle(
                "bg-lavender", !active
            );

            button.classList.toggle(
                "text-deep-purple", !active
            );

        });


        // Determine which cards should be visible

        const visibleCards = cards.filter(card =>
            category === "all" ||
            card.dataset.category === category
        );


        // Update the displayed cards

        cards.forEach(card => {

            if (canAnimate) {
                gsap.killTweensOf(card);
                gsap.set(card, {
                    clearProps: "opacity,transform"
                });
            }

            card.hidden = !visibleCards.includes(card);

        });


        // Animate matching cards into view

        if (canAnimate && visibleCards.length) {

            gsap.fromTo(visibleCards,
                {
                    opacity: 0,
                    y: 20
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.4,
                    stagger: 0.06,
                    ease: "power2.out",
                    clearProps: "opacity,transform"
                }
            );

        }


        // Update the attraction count

        if (count) {

            count.textContent =
                visibleCards.length +
                " places and experiences";

        }


        // Recalculate scroll animation positions

        if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.refresh();
        }

    }


    // Listen for filter button clicks

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            applyFilter(button.dataset.filter);

        });

    });

}


// Initialize after JSON content has loaded

document.addEventListener(
    "destinationLoaded",
    initializeAttractionFilters,
    { once: true }
);
