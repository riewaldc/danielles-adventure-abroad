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
        const response = await fetch(siteUrl("data/experiences.json"));
        if (!response.ok) throw new Error("Unable to load page data.");
        const items = await response.json();
        const list = document.getElementById("experience-list");
        items.forEach((item, index) => {
            const section = el("article", "grid md:grid-cols-2 gap-8 items-center border-b border-lavender pb-12");
            const images = el("div", "space-y-3");
            images.append(img(item.images[0], item.title, "w-full aspect-[4/3] object-cover rounded-lg"));
            if (item.images.length > 1) {
                const extras = el("div", "grid grid-cols-2 gap-3");
                item.images.slice(1).forEach((path, i) => extras.append(img(path, item.title + " photograph " + (i+2), "w-full aspect-square object-cover rounded-lg")));
                images.append(extras);
            }
            const text = el("div", "space-y-4");
            text.append(el("h2", "font-heading text-3xl md:text-4xl", item.title), el("p", "leading-relaxed text-base md:text-lg", item.description));
            if (index % 2) images.classList.add("md:order-last");
            section.append(images, text);
            list.append(section);
            if (motion && typeof ScrollTrigger !== "undefined") gsap.fromTo(section, {opacity:0,y:25}, {opacity:1,y:0,duration:0.65,clearProps:"opacity,transform",scrollTrigger:{trigger:section,start:"top 90%",once:true}});
        });
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        status.hidden = true;
    } catch (error) {
        console.error(error);
        status.textContent = "Unable to load this page's content.";
    }
})();
