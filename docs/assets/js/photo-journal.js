// Data-driven content page
(async function () {
    const status = document.getElementById("page-status");
    const motion = typeof gsap !== "undefined" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = (tag, classes, text) => {
        const node = document.createElement(tag);
        node.className = classes;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const img = (path, alt, classes) => {
        const image = el("img", classes);
        image.src = siteUrl(path);
        image.alt = alt;
        image.loading = "lazy";
        return image;
    };
    try {
        const response = await fetch(siteUrl("data/photo-journal.json"));
        if (!response.ok) throw new Error("Unable to load page data.");
        const items = await response.json();
        const grid = document.getElementById("journal-grid");
        if (!items.length) { status.textContent = "More photographs coming soon."; return; }
        // Reuse the same accessible dialog used by destination galleries.
        const lightbox = createLightbox(items);
        items.forEach((item, index) => {
            const button = el("button", "group block w-full break-inside-avoid mb-5 text-left cursor-pointer");
            button.type = "button";
            button.setAttribute("aria-label", "Enlarge photograph: " + item.title);
            const frame = el("div", "overflow-hidden rounded-lg bg-lavender");
            const image = img(item.image, item.title, "w-full h-auto block");
            frame.append(image);
            button.append(frame);
            button.addEventListener("click", () => lightbox.open(index, button));
            if (motion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
                button.addEventListener("mouseenter", () => gsap.to(image,{scale:1.04,duration:0.3,overwrite:"auto"}));
                button.addEventListener("mouseleave", () => gsap.to(image,{scale:1,duration:0.3,overwrite:"auto"}));
            }
            grid.append(button);
            if (motion && typeof ScrollTrigger !== "undefined") gsap.fromTo(button,{opacity:0,y:15},{opacity:1,y:0,duration:0.45,clearProps:"opacity,transform",scrollTrigger:{trigger:button,start:"top 95%",once:true}});
        });
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        status.hidden = true;
    } catch (error) {
        console.error(error);
        status.textContent = "Unable to load this page's content.";
    }
})();
