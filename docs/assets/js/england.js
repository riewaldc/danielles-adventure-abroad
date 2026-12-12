
// ==============================
// ENGLAND DESTINATION FILTERING
// ==============================

if (document.body.dataset.destination === "england") {

    let englandCities = [];
    let englandPhotos = [];
    let englandGalleryGrid = null;

    let selectedCity = "all";
    let selectedCategory = "all";
    let selectedGalleryCity = "all";

    let attractionCards = [];
    let citySections = [];

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    // ==============================
    // ANIMATION HELPERS
    // ==============================

    function englandCanAnimate() {

        return !reducedMotion &&
            typeof gsap !== "undefined";

    }


    function animateEnglandItems(items) {

        if (!englandCanAnimate() || !items.length) {
            return;
        }

        gsap.killTweensOf(items);

        gsap.fromTo(items,
            {
                opacity: 0,
                y: 15
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.4,
                stagger: 0.04,
                ease: "power2.out",
                clearProps: "opacity,transform"
            }
        );

    }


    function refreshEnglandLayout() {

        if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.refresh();
        }

    }


    // ==============================
    // GENERATE CITY FILTER BUTTONS
    // ==============================

    function createCityButtons(
        container,
        selected,
        callback
    ) {

        if (!container) {
            return;
        }

        container.replaceChildren();

        const locations = [
            {
                id: "all",
                name: "All Locations"
            },
            ...englandCities
        ];

        locations.forEach(city => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.dataset.cityFilter = city.id;

            button.className = `
                px-5 py-2 rounded-full
                text-sm cursor-pointer
            `;

            button.textContent = city.name;

            const active = city.id === selected;

            updateEnglandButton(button, active);

            button.addEventListener("click", () => {

                callback(city.id);

            });

            container.appendChild(button);

        });

    }


    // ==============================
    // UPDATE FILTER BUTTON APPEARANCE
    // ==============================

    function updateEnglandButton(button, active) {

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

    }


    // ==============================
    // GROUP ATTRACTIONS BY CITY
    // ==============================

    function groupEnglandAttractions() {

        const grid = document.getElementById(
            "attraction-grid"
        );

        if (!grid) {
            return;
        }

        attractionCards = Array.from(
            grid.querySelectorAll(".attraction-card")
        );

        grid.replaceChildren();

        citySections = [];

        const groups = [...englandCities];

        // Keep attractions visible if a city is missing
        // or has not yet been added to the cities array.

        const unknownCards = attractionCards.filter(
            card => !englandCities.some(
                city => city.id === card.dataset.city
            )
        );

        if (unknownCards.length) {

            groups.push({
                id: "other",
                name: "Other Locations"
            });

        }

        groups.forEach(city => {

            const cards = city.id === "other"
                ? unknownCards
                : attractionCards.filter(card =>
                    card.dataset.city === city.id
                );

            if (!cards.length) {
                return;
            }

            const section =
                document.createElement("section");

            section.dataset.cityGroup = city.id;

            section.className = `
                border-t border-lavender pt-8
            `;

            const heading =
                document.createElement("h3");

            heading.className = `
                font-heading text-3xl md:text-4xl
                text-charcoal mb-6
            `;

            heading.textContent = city.name;

            const cityGrid =
                document.createElement("div");

            cityGrid.className = `
                grid grid-cols-1
                sm:grid-cols-2 lg:grid-cols-3
                gap-6 md:gap-8
            `;

            cards.forEach(card => {

                cityGrid.appendChild(card);

            });

            section.appendChild(heading);
            section.appendChild(cityGrid);

            grid.appendChild(section);

            citySections.push({
                city: city.id,
                element: section,
                cards: cards
            });

        });

    }


    // ==============================
    // APPLY COMBINED ATTRACTION FILTERS
    // ==============================

    function applyEnglandFilters(animate = true) {

        const visibleCards = [];

        citySections.forEach(group => {

            const cityMatches =
                selectedCity === "all" ||
                group.city === selectedCity;

            let visibleCount = 0;

            group.cards.forEach(card => {

                const categoryMatches =
                    selectedCategory === "all" ||
                    card.dataset.category === selectedCategory;

                const visible =
                    cityMatches && categoryMatches;

                if (englandCanAnimate()) {

                    gsap.killTweensOf(card);

                    gsap.set(card, {
                        clearProps: "opacity,transform"
                    });

                }

                card.hidden = !visible;

                if (visible) {

                    visibleCount++;
                    visibleCards.push(card);

                }

            });

            // Hide city headings without matching cards

            group.element.hidden = visibleCount === 0;

        });


        // Update city filter buttons

        document.querySelectorAll(
            "#city-filters [data-city-filter]"
        ).forEach(button => {

            updateEnglandButton(
                button,
                button.dataset.cityFilter === selectedCity
            );

        });


        // Update category filter buttons

        document.querySelectorAll(
            "#attraction-filters .filter-button"
        ).forEach(button => {

            updateEnglandButton(
                button,
                button.dataset.filter === selectedCategory
            );

        });


        // Update attraction count

        const count = document.getElementById(
            "attraction-count"
        );

        if (count) {

            count.textContent = visibleCards.length
                ? visibleCards.length +
                  " places and experiences"
                : "No matching places or experiences.";

        }


        if (animate) {

            animateEnglandItems(visibleCards);

        }

        refreshEnglandLayout();

    }


    // ==============================
    // INITIALIZE ATTRACTION FILTERS
    // ==============================

    document.addEventListener(
        "destinationLoaded",
        event => {

            englandCities = event.detail?.cities || [];

            groupEnglandAttractions();

            const cityFilterContainer =
                document.getElementById("city-filters");

            createCityButtons(
                cityFilterContainer,
                selectedCity,
                city => {

                    selectedCity = city;

                    applyEnglandFilters();

                }
            );


            // Category filter interactions

            document.querySelectorAll(
                "#attraction-filters .filter-button"
            ).forEach(button => {

                button.addEventListener("click", () => {

                    selectedCategory =
                        button.dataset.filter;

                    applyEnglandFilters();

                });

            });


            applyEnglandFilters(false);

            initializeEnglandGalleryFilters();

            console.log(
                "England attraction filters initialized."
            );

        },
        { once: true }
    );


    // ==============================
    // INITIALIZE GALLERY FILTERS
    // ==============================

    document.addEventListener(
        "galleryLoaded",
        event => {

            englandPhotos = event.detail.photos;

            englandGalleryGrid = event.detail.grid;

            initializeEnglandGalleryFilters();

        },
        { once: true }
    );


    function initializeEnglandGalleryFilters() {

        // Wait until destination and gallery data
        // have both finished loading.

        if (!englandCities.length ||
            !englandGalleryGrid) {

            return;

        }

        const container = document.getElementById(
            "gallery-city-filters"
        );

        createCityButtons(
            container,
            selectedGalleryCity,
            city => {

                selectedGalleryCity = city;

                applyEnglandGalleryFilter();

            }
        );

        updateEnglandGalleryCount(
            englandPhotos.length
        );

        console.log(
            "England gallery filters initialized."
        );

    }


    // ==============================
    // APPLY GALLERY LOCATION FILTER
    // ==============================

    function applyEnglandGalleryFilter() {

        if (!englandGalleryGrid) {
            return;
        }

        const filteredPhotos = englandPhotos.filter(
            photo =>
                selectedGalleryCity === "all" ||
                photo.city === selectedGalleryCity
        );


        // Remove the previous lightbox before
        // generating a new filtered gallery.

        const oldLightbox = document.getElementById(
            "photo-lightbox"
        );

        if (oldLightbox?.open) {
            return;
        }

        if (oldLightbox) {
            oldLightbox.remove();
        }


        // Rebuild gallery using existing functionality

        englandGalleryGrid.replaceChildren();

        if (filteredPhotos.length) {

            displayGallery(
                filteredPhotos,
                englandGalleryGrid
            );

            const cards = Array.from(
                englandGalleryGrid.querySelectorAll(
                    ".gallery-card"
                )
            );

            animateEnglandItems(cards);

        } else {

            const message =
                document.createElement("p");

            message.className = `
                col-span-full text-center
                text-deep-purple py-8
            `;

            message.textContent =
                "No photographs available for this location.";

            englandGalleryGrid.appendChild(message);

        }


        // Update selected gallery filter

        document.querySelectorAll(
            "#gallery-city-filters [data-city-filter]"
        ).forEach(button => {

            updateEnglandButton(
                button,
                button.dataset.cityFilter === selectedGalleryCity
            );

        });


        updateEnglandGalleryCount(
            filteredPhotos.length
        );

        refreshEnglandLayout();

    }


    function updateEnglandGalleryCount(count) {

        const element = document.getElementById(
            "gallery-photo-count"
        );

        if (element) {

            element.textContent =
                count + (count === 1
                    ? " photograph"
                    : " photographs");

        }

    }

}
