
// ==============================
// DESTINATION PAGE CONFIGURATION
// ==============================

const destinationKey = document.body.dataset.destination;

const destinationCategories = {
    historic: "Historic Sights",
    scenic: "Scenic Walks",
    experiences: "Experiences"
};


// ==============================
// LOAD DESTINATION DATA
// ==============================

async function loadDestination() {

    const status = document.getElementById(
        "destination-status"
    );

    try {

        const response = await fetch(
            siteUrl("data/destinations.json")
        );

        if (!response.ok) {
            throw new Error(
                "Unable to load destination data."
            );
        }

        const data = await response.json();

        const destination = data[destinationKey];

        if (!destination) {
            throw new Error(
                "Destination information was not found."
            );
        }

        displayDestination(destination);
        displayAttractions(destination.attractions);
        displayDestinationNavigation(destination.navigation);

        if (status) {
            status.hidden = true;
        }

        // Notify other scripts that the content is ready
        document.dispatchEvent(
            new CustomEvent("destinationLoaded", {
                detail: destination
            })
        );

        console.log(
            destination.name + " loaded successfully."
        );

    } catch (error) {

        console.error(error);

        if (status) {
            status.textContent =
                "Unable to load destination information.";
        }

    }

}


// ==============================
// DISPLAY DESTINATION INFORMATION
// ==============================

function displayDestination(destination) {

    document.title =
        destination.name +
        " | Danielle's Adventure Abroad";

    document.getElementById(
        "destination-name"
    ).textContent = destination.name;

    document.getElementById(
        "destination-year"
    ).textContent = destination.year;

    document.getElementById(
        "destination-subtitle"
    ).textContent = destination.subtitle;

    document.getElementById(
        "destination-location"
    ).textContent = destination.location;

    document.getElementById(
        "destination-duration"
    ).textContent = destination.duration;

    document.getElementById(
        "destination-trip-type"
    ).textContent = destination.tripType;


    // Display the hero photograph

    const heroImage = document.getElementById(
        "destination-hero-image"
    );

    heroImage.src = siteUrl(destination.heroImage);

    heroImage.alt =
        "Danielle's travels in " + destination.name;

    heroImage.hidden = false;


    // Display the introductory paragraphs

    const introduction = document.getElementById(
        "destination-introduction"
    );

    introduction.replaceChildren();

    destination.introduction.forEach(text => {

        const paragraph = document.createElement("p");

        paragraph.textContent = text;

        introduction.appendChild(paragraph);

    });

}


// ==============================
// GENERATE STAR RATINGS
// ==============================

function generateStars(rating) {

    const score = Math.min(
        5, Math.max(0, Math.round(Number(rating) || 0))
    );

    return "★".repeat(score) +
           "☆".repeat(5 - score);

}


// ==============================
// GENERATE ATTRACTION CARDS
// ==============================

function displayAttractions(attractions) {

    const grid = document.getElementById(
        "attraction-grid"
    );

    grid.replaceChildren();

    attractions.forEach((attraction, index) => {

        const card = document.createElement("article");

        card.className = `
            attraction-card bg-cream rounded-lg
            overflow-hidden shadow-sm
            border border-lavender
        `;

        card.dataset.category = attraction.category;
        card.dataset.city = attraction.city || "";

        const descriptionId =
            "attraction-description-" + index;

        card.innerHTML = `

            <div class="overflow-hidden">

                <img
                    class="attraction-image w-full
                           aspect-[4/3] object-cover"
                    loading="lazy">

            </div>

            <div class="p-6">

                <p class="attraction-category uppercase
                          tracking-widest text-xs
                          text-deep-purple mb-3">
                </p>

                <h3 class="attraction-name font-heading
                           text-2xl mb-3">
                </h3>

                <div class="flex items-center
                            gap-2 mb-3">

                    <span class="attraction-stars
                                 text-deep-purple
                                 text-xl tracking-wide"
                          aria-hidden="true">
                    </span>

                    <span class="attraction-rating
                                 text-sm text-deep-purple">
                    </span>

                </div>

                <p class="attraction-location text-sm
                          text-deep-purple mb-5">
                </p>

                <button type="button"
                        class="attraction-toggle
                               w-full text-left
                               border-t border-lavender
                               pt-4 text-sm
                               text-deep-purple
                               cursor-pointer
                               flex justify-between"
                        aria-expanded="false"
                        aria-controls="${descriptionId}">

                    <span class="toggle-label">
                        Read Danielle's Experience
                    </span>

                    <span class="toggle-icon"
                          aria-hidden="true">+</span>

                </button>

                <div id="${descriptionId}"
                     class="attraction-description
                            overflow-hidden"
                     hidden>

                    <p class="attraction-description-text
                              pt-4 text-sm leading-relaxed">
                    </p>

                </div>

            </div>

        `;


        // Insert attraction information safely

        const image = card.querySelector(
            ".attraction-image"
        );

        image.src = siteUrl(attraction.image);

        image.alt = attraction.name;

        card.querySelector(
            ".attraction-category"
        ).textContent =
            destinationCategories[attraction.category]
            || attraction.category;

        card.querySelector(
            ".attraction-name"
        ).textContent = attraction.name;

        card.querySelector(
            ".attraction-stars"
        ).textContent = generateStars(attraction.rating);

        card.querySelector(
            ".attraction-rating"
        ).textContent = attraction.rating + " / 5";

        card.querySelector(
            ".attraction-location"
        ).textContent = attraction.location;

        card.querySelector(
            ".attraction-description-text"
        ).textContent = attraction.description;


        // Add the card to the webpage

        grid.appendChild(card);

    });

    document.getElementById(
        "attraction-count"
    ).textContent =
        attractions.length + " places and experiences";

}


// ==============================
// DESTINATION NAVIGATION
// ==============================

function displayDestinationNavigation(navigation) {

    const previous = document.getElementById(
        "previous-destination"
    );

    const next = document.getElementById(
        "next-destination"
    );

    if (navigation?.previous) {

        previous.href = siteUrl(
            navigation.previous.path
        );

        previous.textContent =
            "← " + navigation.previous.name;

        previous.hidden = false;

    }

    if (navigation?.next) {

        next.href = siteUrl(
            navigation.next.path
        );

        next.textContent =
            navigation.next.name + " →";

        next.hidden = false;

    }

}


// ==============================
// INITIALIZE DESTINATION PAGE
// ==============================

if (destinationKey) {

    loadDestination();

}


// ==============================
// EXPANDABLE ATTRACTION DESCRIPTIONS
// ==============================

function initializeAttractionDescriptions() {

    const buttons = document.querySelectorAll(
        ".attraction-toggle"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const canAnimate =
        !reducedMotion &&
        typeof gsap !== "undefined";


    buttons.forEach(button => {

        button.addEventListener("click", () => {

            const descriptionId =
                button.getAttribute("aria-controls");

            const description =
                document.getElementById(descriptionId);

            const label = button.querySelector(
                ".toggle-label"
            );

            const icon = button.querySelector(
                ".toggle-icon"
            );

            if (!description) {
                return;
            }

            const isOpen =
                button.getAttribute("aria-expanded")
                === "true";

            const opening = !isOpen;

            button.setAttribute(
                "aria-expanded",
                String(opening)
            );

            label.textContent = opening
                ? "Read Less"
                : "Read Danielle's Experience";

            icon.textContent = opening ? "−" : "+";


            // Refresh scroll positions after resizing

            function refreshLayout() {

                if (typeof ScrollTrigger !== "undefined") {
                    ScrollTrigger.refresh();
                }

            }


            // Stop any previous animation

            if (canAnimate) {
                gsap.killTweensOf(description);
            }


            // Open the description

            if (opening) {

                description.hidden = false;

                if (canAnimate) {

                    gsap.fromTo(description,
                        {
                            height: 0,
                            opacity: 0
                        },
                        {
                            height: "auto",
                            opacity: 1,
                            duration: 0.35,
                            ease: "power2.out",
                            clearProps: "height,opacity",
                            onComplete: refreshLayout
                        }
                    );

                } else {

                    refreshLayout();

                }

            }


            // Close the description

            else {

                if (canAnimate) {

                    gsap.to(description, {
                        height: 0,
                        opacity: 0,
                        duration: 0.25,
                        ease: "power2.inOut",

                        onComplete: () => {

                            description.hidden = true;

                            gsap.set(description, {
                                clearProps: "height,opacity"
                            });

                            refreshLayout();

                        }

                    });

                } else {

                    description.hidden = true;

                    refreshLayout();

                }

            }

        });

    });

}


// Initialize after the destination content loads

document.addEventListener(
    "destinationLoaded",
    initializeAttractionDescriptions,
    { once: true }
);
