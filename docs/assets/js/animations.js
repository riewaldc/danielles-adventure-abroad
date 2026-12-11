
// Check that the GSAP library is available
if (typeof gsap !== "undefined") {

    // Register ScrollTrigger
    const hasScrollTrigger =
        typeof ScrollTrigger !== "undefined";

    if (hasScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Respect accessibility preferences
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion) {

        // ==============================
        // HOMEPAGE ENTRANCE ANIMATION
        // ==============================

        if (document.querySelector(".hero-title")) {

            const heroTimeline = gsap.timeline({
                defaults: {
                    duration: 0.8,
                    ease: "power2.out"
                }
            });

            heroTimeline
                .from(".hero-date", {
                    opacity: 0,
                    y: 15
                })
                .from(".hero-title", {
                    opacity: 0,
                    y: 30
                }, "-=0.4")
                .from(".hero-description", {
                    opacity: 0,
                    y: 20
                }, "-=0.4")
                .from(".hero-label", {
                    opacity: 0,
                    scale: 0.9
                }, "-=0.3");

        }


        // ==============================
        // HERO IMAGE ANIMATION
        // ==============================

        if (document.querySelector(".hero-image")) {

            gsap.from(".hero-image", {
                scale: 1.05,
                opacity: 0.6,
                duration: 1.5,
                ease: "power2.out"
            });

        }


        // ==============================
        // SCROLL-TRIGGERED ANIMATIONS
        // ==============================

        if (hasScrollTrigger) {

            gsap.utils.toArray(".reveal").forEach(element => {

                gsap.from(element, {
                    opacity: 0,
                    y: 35,
                    duration: 0.8,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 90%",
                        once: true
                    }
                });

            });

            // Recalculate positions after images load
            window.addEventListener("load", () => {
                ScrollTrigger.refresh();
            });

        }


        // ==============================
        // DESTINATION CARD ANIMATIONS
        // ==============================

        const hoverSupported = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches;

        if (hoverSupported) {

            document.querySelectorAll(".destination-card")
                .forEach(card => {

                    const image =
                        card.querySelector(".card-image");

                    card.addEventListener("mouseenter", () => {

                        gsap.to(card, {
                            y: -6,
                            duration: 0.3,
                            ease: "power2.out",
                            overwrite: "auto"
                        });

                        if (image) {

                            gsap.to(image, {
                                scale: 1.06,
                                duration: 0.5,
                                ease: "power2.out",
                                overwrite: "auto"
                            });

                        }

                    });

                    card.addEventListener("mouseleave", () => {

                        gsap.to(card, {
                            y: 0,
                            duration: 0.3,
                            ease: "power2.out",
                            overwrite: "auto"
                        });

                        if (image) {

                            gsap.to(image, {
                                scale: 1,
                                duration: 0.5,
                                ease: "power2.out",
                                overwrite: "auto"
                            });

                        }

                    });

                });

        }

    }

    console.log("GSAP loaded successfully.");

} else {

    console.error("GSAP failed to load.");

}


// ==============================
// DYNAMIC DESTINATION ANIMATIONS
// ==============================

document.addEventListener("destinationLoaded", () => {

    if (typeof gsap === "undefined") {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const cards = document.querySelectorAll(
        ".attraction-card"
    );

    if (!reducedMotion) {

        const hoverSupported = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches;

        if (hoverSupported) {

            cards.forEach(card => {

                const image = card.querySelector(
                    ".attraction-image"
                );

                if (!image) {
                    return;
                }

                card.addEventListener("mouseenter", () => {

                    gsap.to(image, {
                        scale: 1.05,
                        duration: 0.5,
                        ease: "power2.out",
                        overwrite: "auto"
                    });

                });

                card.addEventListener("mouseleave", () => {

                    gsap.to(image, {
                        scale: 1,
                        duration: 0.5,
                        ease: "power2.out",
                        overwrite: "auto"
                    });

                });

            });

        }

    }


    // Refresh ScrollTrigger after the JSON content loads

    if (typeof ScrollTrigger !== "undefined") {

        ScrollTrigger.refresh();

        const heroImage = document.getElementById(
            "destination-hero-image"
        );

        if (heroImage && !heroImage.complete) {

            heroImage.addEventListener("load", () => {

                ScrollTrigger.refresh();

            }, { once: true });

        }

    }

}, { once: true });
