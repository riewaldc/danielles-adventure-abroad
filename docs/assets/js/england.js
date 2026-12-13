
// ==============================
// ENGLAND PHOTO GALLERY
// ==============================

if (document.body.dataset.destination === "england") {

    let englandCities = [];
    let englandPhotos = [];
    let englandGalleryGrid = null;

    let selectedGalleryCity = "all";


    // ==============================
    // LOAD DESTINATION INFORMATION
    // ==============================

    document.addEventListener(
        "destinationLoaded",
        event => {

            englandCities = event.detail?.cities || [];

            initializeEnglandGallery();

        },
        { once: true }
    );


    // ==============================
    // LOAD GALLERY INFORMATION
    // ==============================

    document.addEventListener(
        "galleryLoaded",
        event => {

            englandPhotos = event.detail.photos;

            englandGalleryGrid = event.detail.grid;

            initializeEnglandGallery();

        },
        { once: true }
    );


    // ==============================
    // INITIALIZE ENGLAND GALLERY
    // ==============================

    function initializeEnglandGallery() {

        // Wait until both JSON files have loaded

        if (!englandCities.length ||
            !englandGalleryGrid) {

            return;

        }

        createEnglandGalleryFilters();

        renderEnglandGallery(false);

        console.log(
            "England gallery filters initialized."
        );

    }


    // ==============================
    // CREATE LOCATION FILTERS
    // ==============================

    function createEnglandGalleryFilters() {

        const container = document.getElementById(
            "gallery-city-filters"
        );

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

            button.addEventListener("click", () => {

                selectedGalleryCity = city.id;

                renderEnglandGallery();

            });

            container.appendChild(button);

        });

        updateEnglandGalleryButtons();

    }


    // ==============================
    // UPDATE FILTER APPEARANCE
    // ==============================

    function updateEnglandGalleryButtons() {

        document.querySelectorAll(
            "#gallery-city-filters button"
        ).forEach(button => {

            const active =
                button.dataset.cityFilter ===
                selectedGalleryCity;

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

    }


    // ==============================
    // RENDER FILTERED GALLERY
    // ==============================

    function renderEnglandGallery(animate = true) {

        if (!englandGalleryGrid) {
            return;
        }


        // Remove the previous closed lightbox

        const oldLightbox = document.getElementById(
            "photo-lightbox"
        );

        if (oldLightbox?.open) {
            return;
        }

        if (oldLightbox) {
            oldLightbox.remove();
        }


        // Determine which locations to display

        const locations = selectedGalleryCity === "all"

            ? englandCities

            : englandCities.filter(city =>
                city.id === selectedGalleryCity
            );


        // Group photographs by location

        const groups = locations.map(city => ({

            name: city.name,

            photos: englandPhotos.filter(photo =>
                photo.city === city.id
            )

        })).filter(group => group.photos.length > 0);


        // Include photographs without a matching location
        // when All Locations is selected

        if (selectedGalleryCity === "all") {

            const otherPhotos = englandPhotos.filter(
                photo => !englandCities.some(
                    city => city.id === photo.city
                )
            );

            if (otherPhotos.length) {

                groups.push({
                    name: "Other Locations",
                    photos: otherPhotos
                });

            }

        }


        // Combine photographs in location order

        const visiblePhotos = groups.flatMap(
            group => group.photos
        );

        englandGalleryGrid.replaceChildren();


        // Handle locations without photographs

        if (!visiblePhotos.length) {

            const message =
                document.createElement("p");

            message.className = `
                text-center text-deep-purple py-8
            `;

            message.textContent =
                "More photographs coming soon.";

            englandGalleryGrid.appendChild(message);

            updateEnglandGalleryButtons();

            updateEnglandGalleryCount(0);

            refreshEnglandGallery();

            return;

        }


        // Generate photographs using existing gallery.js

        displayGallery(
            visiblePhotos,
            englandGalleryGrid
        );


        // Save the generated gallery cards

        const cards = Array.from(
            englandGalleryGrid.querySelectorAll(
                ".gallery-card"
            )
        );

        englandGalleryGrid.replaceChildren();


        // Create a separate section for each location

        let cardIndex = 0;

        groups.forEach(group => {

            const section =
                document.createElement("section");

            section.className = `
                border-t border-lavender pt-8
            `;


            // Location heading

            const heading =
                document.createElement("h3");

            heading.className = `
                font-heading text-3xl md:text-4xl
                text-charcoal mb-3
            `;

            heading.textContent = group.name;


            // Number of photographs in this location

            const count =
                document.createElement("p");

            count.className = `
                text-sm text-deep-purple mb-6
            `;

            count.textContent =
                group.photos.length +
                (group.photos.length === 1
                    ? " photograph"
                    : " photographs");


            // Responsive photograph grid

            const cityGrid =
                document.createElement("div");

            cityGrid.className = `
                grid grid-cols-2
                md:grid-cols-3 lg:grid-cols-4
                gap-4 md:gap-6
            `;


            // Move existing gallery cards into this grid

            group.photos.forEach(() => {

                const card = cards[cardIndex];

                if (card) {

                    cityGrid.appendChild(card);

                }

                cardIndex++;

            });


            section.appendChild(heading);
            section.appendChild(count);
            section.appendChild(cityGrid);

            englandGalleryGrid.appendChild(section);

        });


        // Update filters and photograph count

        updateEnglandGalleryButtons();

        updateEnglandGalleryCount(
            visiblePhotos.length
        );


        // Animate photographs after filtering

        if (animate && galleryCanAnimate()) {

            gsap.fromTo(cards,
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

        refreshEnglandGallery();

    }


    // ==============================
    // UPDATE PHOTOGRAPH COUNT
    // ==============================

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


    // ==============================
    // REFRESH SCROLL ANIMATIONS
    // ==============================

    function refreshEnglandGallery() {

        if (typeof ScrollTrigger !== "undefined") {

            ScrollTrigger.refresh();

        }

    }

}
