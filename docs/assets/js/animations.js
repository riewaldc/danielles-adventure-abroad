
// Verify that GSAP loaded successfully
if (typeof gsap !== "undefined") {

    // Register the ScrollTrigger plugin
    if (typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Respect the user's reduced-motion preferences
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Homepage entrance animation
    if (!reducedMotion) {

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

    console.log("GSAP loaded successfully.");

} else {

    console.error("GSAP failed to load.");

}
