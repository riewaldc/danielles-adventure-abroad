
// Establish the website's base URL.
// Works on Live Server and GitHub Pages.
const siteRoot = new URL("../../", document.currentScript.src);

function siteUrl(path) {
    return new URL(path, siteRoot).href;
}

// Website navigation links
const navigationLinks = [
    { name: "Home", path: "index.html" },
    { name: "Destinations", path: "index.html#destinations" },
    { name: "Food & Culture", path: "food-culture.html" },
    { name: "Experiences", path: "experiences.html" },
    { name: "Photo Journal", path: "photo-journal.html" }
];

// Generate navigation links
function createNavigationLinks() {
    return navigationLinks.map(link => `
        <a href="${siteUrl(link.path)}"
           class="text-deep-purple hover:text-amethyst
                  transition-colors duration-200">
            ${link.name}
        </a>
    `).join("");
}

// Shared website header
const header = document.getElementById("site-header");

if (header) {
    header.innerHTML = `
        <header class="bg-cream border-b border-lavender">

            <div class="max-w-7xl mx-auto px-6 py-6">

                <div class="flex items-center
                            justify-between md:justify-center">

                    <a href="${siteUrl("index.html")}"
                       class="md:text-center">

                        <div class="font-heading text-xl
                                    md:text-3xl text-charcoal">
                            Danielle's Adventure Abroad
                        </div>

                        <div class="hidden md:block text-xs
                                    uppercase tracking-widest
                                    text-deep-purple mt-2">
                            A Personal Travel Journal
                        </div>

                    </a>

                    <button id="menu-toggle"
                            type="button"
                            aria-label="Toggle navigation"
                            aria-expanded="false"
                            aria-controls="mobile-menu"
                            class="md:hidden text-deep-purple
                                   text-2xl p-2 cursor-pointer">
                        &#9776;
                    </button>

                </div>

                <!-- Desktop navigation -->
                <nav aria-label="Main navigation"
                     class="hidden md:flex justify-center
                            gap-8 mt-6 text-sm">

                    ${createNavigationLinks()}

                </nav>

                <!-- Mobile navigation -->
                <nav id="mobile-menu"
                     aria-label="Mobile navigation"
                     class="hidden md:hidden flex-col
                            gap-4 pt-6 text-sm">

                    ${createNavigationLinks()}

                </nav>

            </div>

        </header>
    `;
}

// Shared website footer
const footer = document.getElementById("site-footer");

if (footer) {
    footer.innerHTML = `
        <footer class="bg-lavender text-deep-purple
                       px-6 py-10 text-center">

            <div class="max-w-5xl mx-auto">

                <h2 class="font-heading text-2xl mb-3">
                    Danielle's Adventure Abroad
                </h2>

                <p class="text-sm italic mb-6">
                    A collection of places, experiences,
                    and memories.
                </p>

                <nav aria-label="Footer navigation"
                     class="flex flex-wrap justify-center
                            gap-5 text-sm mb-8">

                    ${createNavigationLinks()}

                </nav>

                <div class="border-t border-deep-purple/20
                            pt-6 text-xs">

                    &copy; Danielle Riewaldt.
                    All rights reserved.

                </div>

            </div>

        </footer>
    `;
}

// Mobile navigation functionality
const menuToggle = document.getElementById("menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");

if (menuToggle && mobileMenu) {

    function setMenuOpen(open) {

        mobileMenu.classList.toggle("hidden", !open);
        mobileMenu.classList.toggle("flex", open);

        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.textContent = open ? "\u2715" : "\u2630";

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (open && !reducedMotion &&
            typeof gsap !== "undefined") {

            gsap.fromTo(mobileMenu,
                { opacity: 0, y: -10 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.3,
                    clearProps: "opacity,transform"
                }
            );
        }
    }

    menuToggle.addEventListener("click", () => {

        const open =
            menuToggle.getAttribute("aria-expanded") === "true";

        setMenuOpen(!open);

    });

    mobileMenu.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {
            setMenuOpen(false);
        });

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" &&
            menuToggle.getAttribute("aria-expanded") === "true") {

            setMenuOpen(false);
            menuToggle.focus();

        }

    });

}


// ==============================
// BACK-TO-TOP BUTTON
// ==============================

const backToTop = document.createElement("button");

backToTop.type = "button";
backToTop.id = "back-to-top";

backToTop.setAttribute(
    "aria-label",
    "Return to the top of the page"
);

backToTop.className = `
    fixed bottom-6 right-6 z-50
    bg-deep-purple text-white
    w-12 h-12 rounded-full shadow-lg
    text-xl cursor-pointer
    hover:bg-charcoal
    transition-colors duration-200
`;

backToTop.textContent = "\u2191";

// Hide the button until the user scrolls
backToTop.hidden = true;

document.body.appendChild(backToTop);

function updateBackToTop() {

    const shouldShow = window.scrollY > 400;

    if (shouldShow && backToTop.hidden) {

        backToTop.hidden = false;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (!reducedMotion &&
            typeof gsap !== "undefined") {

            gsap.fromTo(backToTop,
                {
                    opacity: 0,
                    y: 15
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.3
                }
            );

        }

    } else if (!shouldShow) {

        backToTop.hidden = true;

    }

}

window.addEventListener(
    "scroll",
    updateBackToTop,
    { passive: true }
);

backToTop.addEventListener("click", () => {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "instant" : "smooth"
    });

});

updateBackToTop();
