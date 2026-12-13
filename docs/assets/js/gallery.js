

// ==============================
// INTERACTIVE PHOTO GALLERY
// ==============================

async function initializeGallery() {

    const grid = document.getElementById("gallery-grid");

    const galleryKey = document.body.dataset.destination;

    if (!grid || !galleryKey) {
        return;
    }

    try {

        const response = await fetch(
            siteUrl("data/gallery.json")
        );

        if (!response.ok) {

            throw new Error(
                "Unable to load gallery data."
            );

        }

        const data = await response.json();

        const photos = data[galleryKey] || [];


        // England uses location-based gallery organization

        if (galleryKey === "england") {

            document.dispatchEvent(
                new CustomEvent("galleryLoaded", {

                    detail: {
                        photos: photos,
                        grid: grid
                    }

                })
            );

            console.log(
                "England gallery data loaded successfully."
            );

            return;

        }


        // Handle destinations without photographs

        if (!photos.length) {

            grid.textContent =
                "More photographs coming soon.";

            return;

        }


        // Display the standard destination gallery

        displayGallery(photos, grid);

        document.dispatchEvent(
            new CustomEvent("galleryLoaded", {

                detail: {
                    photos: photos,
                    grid: grid
                }

            })
        );


        if (typeof ScrollTrigger !== "undefined") {

            ScrollTrigger.refresh();

        }

        console.log(
            "Photo gallery loaded successfully."
        );

    } catch (error) {

        console.error(error);

        grid.textContent =
            "Unable to load gallery photographs.";

    }

}



// ==============================
// GENERATE GALLERY THUMBNAILS
// ==============================

function displayGallery(photos, grid) {

    grid.replaceChildren();

    const lightbox = createLightbox(photos);

    photos.forEach((photo, index) => {

        const button = document.createElement("button");

        button.type = "button";

        button.className = `
            gallery-card group text-left
            cursor-pointer w-full
        `;

        button.setAttribute(
            "aria-label",
            "Enlarge photograph: " + photo.title
        );

        button.innerHTML = `

            <div class="overflow-hidden rounded-lg
                        bg-lavender relative">

                <img class="gallery-image w-full
                            aspect-square object-cover"
                     loading="lazy">

                <span class="absolute bottom-3 right-3
                             bg-deep-purple text-white
                             w-8 h-8 rounded-full
                             flex items-center
                             justify-center"
                      aria-hidden="true">

                    +

                </span>

            </div>

            <p class="gallery-title font-heading
                      text-base mt-3">
            </p>

            <p class="gallery-location text-xs
                      text-deep-purple mt-1">
            </p>

        `;

        const image = button.querySelector(
            ".gallery-image"
        );

        image.src = siteUrl(photo.image);
        image.alt = photo.title;

        button.querySelector(
            ".gallery-title"
        ).textContent = photo.title;

        button.querySelector(
            ".gallery-location"
        ).textContent = photo.location;


        // Open the selected photograph

        button.addEventListener("click", () => {

            lightbox.open(index, button);

        });


        // Photograph hover animation

        const hoverSupported = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches;

        if (hoverSupported && galleryCanAnimate()) {

            button.addEventListener("mouseenter", () => {

                gsap.to(image, {
                    scale: 1.06,
                    duration: 0.4,
                    overwrite: "auto"
                });

            });

            button.addEventListener("mouseleave", () => {

                gsap.to(image, {
                    scale: 1,
                    duration: 0.4,
                    overwrite: "auto"
                });

            });

        }

        grid.appendChild(button);

    });

}


// ==============================
// CHECK ANIMATION PREFERENCES
// ==============================

function galleryCanAnimate() {

    return typeof gsap !== "undefined" &&
        !window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

}


// ==============================
// CREATE THE PHOTO LIGHTBOX
// ==============================

function createLightbox(photos) {

    let currentIndex = 0;
    let previousFocus = null;
    let previousOverflow = "";
    let closing = false;

    const dialog = document.createElement("dialog");

    dialog.id = "photo-lightbox";

    dialog.className = `
        fixed inset-0 m-auto
        w-[96%] max-w-6xl
        max-h-[94dvh] overflow-y-auto
        bg-charcoal text-white
        rounded-xl p-4 md:p-6
        border-0
    `;

    dialog.setAttribute(
        "aria-labelledby",
        "lightbox-title"
    );

    dialog.innerHTML = `

        <div id="lightbox-content">

            <!-- Top controls -->

            <div class="flex items-center
                        justify-between mb-4">

                <p id="lightbox-count"
                   class="text-lavender text-sm"
                   aria-live="polite">
                </p>

                <button id="lightbox-close"
                        type="button"
                        aria-label="Close photo gallery"
                        class="text-white text-3xl
                               cursor-pointer p-2"
                        autofocus>

                    &times;

                </button>

            </div>


            <!-- Photograph -->

            <div class="flex items-center gap-2
                        md:gap-5">

                <button id="lightbox-previous"
                        type="button"
                        aria-label="Previous photograph"
                        class="shrink-0 bg-deep-purple
                               hover:bg-amethyst
                               w-9 h-9 md:w-12 md:h-12
                               rounded-full text-xl
                               cursor-pointer">

                    &larr;

                </button>

                <div class="flex-1 min-w-0">

                    <img id="lightbox-image"
                         class="w-full max-h-[60dvh]
                                object-contain rounded-lg">

                </div>

                <button id="lightbox-next"
                        type="button"
                        aria-label="Next photograph"
                        class="shrink-0 bg-deep-purple
                               hover:bg-amethyst
                               w-9 h-9 md:w-12 md:h-12
                               rounded-full text-xl
                               cursor-pointer">

                    &rarr;

                </button>

            </div>


            <!-- Photograph information -->

            <div class="text-center px-3 py-5"
                 aria-live="polite">

                <h3 id="lightbox-title"
                    class="font-heading text-2xl
                           md:text-3xl mb-2">
                </h3>

                <p id="lightbox-location"
                   class="text-lavender text-sm mb-3">
                </p>

                <p id="lightbox-caption"
                   class="text-sm md:text-base
                          max-w-2xl mx-auto
                          leading-relaxed">
                </p>

            </div>

        </div>

    `;

    document.body.appendChild(dialog);


    // Get lightbox elements

    const content = dialog.querySelector(
        "#lightbox-content"
    );

    const image = dialog.querySelector(
        "#lightbox-image"
    );

    const title = dialog.querySelector(
        "#lightbox-title"
    );

    const location = dialog.querySelector(
        "#lightbox-location"
    );

    const caption = dialog.querySelector(
        "#lightbox-caption"
    );

    const count = dialog.querySelector(
        "#lightbox-count"
    );

    const closeButton = dialog.querySelector(
        "#lightbox-close"
    );

    const previousButton = dialog.querySelector(
        "#lightbox-previous"
    );

    const nextButton = dialog.querySelector(
        "#lightbox-next"
    );


    // ==============================
    // DISPLAY CURRENT PHOTOGRAPH
    // ==============================

    function showPhoto(animate = true) {

        const photo = photos[currentIndex];

        image.src = siteUrl(photo.image);
        image.alt = photo.title;

        title.textContent = photo.title;
        location.textContent = photo.location;
        caption.textContent = photo.caption;

        count.textContent =
            (currentIndex + 1) + " / " + photos.length;

        if (animate && galleryCanAnimate()) {

            gsap.fromTo(image,
                {
                    opacity: 0,
                    scale: 0.98
                },
                {
                    opacity: 1,
                    scale: 1,
                    duration: 0.35,
                    ease: "power2.out",
                    overwrite: "auto",
                    clearProps: "opacity,transform"
                }
            );

        }

    }


    // ==============================
    // OPEN LIGHTBOX
    // ==============================

    function open(index, trigger) {

        if (dialog.open) {
            return;
        }

        currentIndex = index;
        previousFocus = trigger;
        closing = false;

        previousOverflow = document.body.style.overflow;

        showPhoto(false);

        dialog.showModal();

        document.body.style.overflow = "hidden";

        if (galleryCanAnimate()) {

            gsap.fromTo(content,
                {
                    opacity: 0,
                    scale: 0.96,
                    y: 15
                },
                {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    ease: "power2.out",
                    clearProps: "opacity,transform"
                }
            );

        }

    }


    // ==============================
    // CLOSE LIGHTBOX
    // ==============================

    function close() {

        if (!dialog.open || closing) {
            return;
        }

        closing = true;

        if (galleryCanAnimate()) {

            gsap.killTweensOf(content);

            gsap.to(content, {

                opacity: 0,
                scale: 0.96,
                duration: 0.2,

                onComplete: () => {

                    dialog.close();

                    gsap.set(content, {
                        clearProps: "opacity,transform"
                    });

                }

            });

        } else {

            dialog.close();

        }

    }


    // Restore normal page scrolling and focus

    dialog.addEventListener("close", () => {

        document.body.style.overflow = previousOverflow;

        closing = false;

        if (previousFocus) {
            previousFocus.focus();
        }

    });


    // ==============================
    // PREVIOUS AND NEXT PHOTOGRAPHS
    // ==============================

    function changePhoto(direction) {

        if (closing) {
            return;
        }

        currentIndex =
            (currentIndex + direction + photos.length)
            % photos.length;

        showPhoto();

    }

    previousButton.addEventListener("click", () => {
        changePhoto(-1);
    });

    nextButton.addEventListener("click", () => {
        changePhoto(1);
    });

    closeButton.addEventListener("click", close);


    // ==============================
    // KEYBOARD NAVIGATION
    // ==============================

    dialog.addEventListener("keydown", event => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();
            changePhoto(-1);

        }

        if (event.key === "ArrowRight") {

            event.preventDefault();
            changePhoto(1);

        }

    });

    // Handle the Escape key

    dialog.addEventListener("cancel", event => {

        event.preventDefault();
        close();

    });


    // Close when clicking outside the lightbox

    dialog.addEventListener("click", event => {

        if (event.target === dialog) {

            const bounds = dialog.getBoundingClientRect();

            const outside =
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom;

            if (outside) {
                close();
            }

        }

    });

    return { open };

}


// ==============================
// INITIALIZE THE GALLERY
// ==============================

initializeGallery();
