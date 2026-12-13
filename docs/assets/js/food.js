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
        const response = await fetch(siteUrl("data/food.json"));
        if (!response.ok) throw new Error("Unable to load page data.");
        const items = await response.json();
        const grid = document.getElementById("food-grid");
        const filters = document.getElementById("food-filters");
        const count = document.getElementById("food-count");
        const countries = ["All", ...new Set(items.map(item => item.country || "Unspecified"))];
        let selected = "All";
        function render() {
            grid.replaceChildren();
            const visible = items.filter(item => selected === "All" || (item.country || "Unspecified") === selected);
            count.textContent = `${visible.length} food memories`;
            for (const item of visible) {
                const card = el("article", "bg-warm-white border border-lavender rounded-lg overflow-hidden shadow-sm");
                card.append(img(item.image, item.title, "w-full aspect-[4/3] object-cover"));
                const content = el("div", "p-5 space-y-3");
                content.append(el("h2", "font-heading text-2xl", item.title));
                if (item.location || (item.country && item.country !== "Unspecified")) content.append(el("p", "text-sm text-deep-purple", item.location || item.country));
                content.append(el("p", "leading-relaxed text-sm", item.description));
                card.append(content);
                grid.append(card);
            }
            for (const button of filters.children) {
                const active = button.dataset.country === selected;
                button.setAttribute("aria-pressed", String(active));
                button.className = "px-5 py-2 rounded-full text-sm cursor-pointer " + (active ? "bg-deep-purple text-white" : "bg-lavender text-deep-purple");
            }
            if (motion && grid.children.length) gsap.fromTo([...grid.children], {opacity:0,y:12}, {opacity:1,y:0,duration:0.35,stagger:0.035,clearProps:"opacity,transform"});
            if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        }
        for (const country of countries) {
            const button = el("button", "", country === "Unspecified" ? "Other Memories" : country);
            button.type = "button";
            button.dataset.country = country;
            button.addEventListener("click", () => { selected = country; render(); });
            filters.append(button);
        }
        render();
        status.hidden = true;
    } catch (error) {
        console.error(error);
        status.textContent = "Unable to load this page's content.";
    }
})();
