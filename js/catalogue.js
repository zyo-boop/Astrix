
/* ==================================================
   ASTRIX — PRODUCT CATALOGUE
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initCatalogue() {

    const catalogueType = document.body.dataset.catalogue;

    if (!catalogueType) return;

    const grid = document.getElementById("product-grid");
    const count = document.getElementById("result-count");
    const search = document.getElementById("catalogue-search");
    const minPrice = document.getElementById("min-price");
    const maxPrice = document.getElementById("max-price");
    const sort = document.getElementById("sort-products");
    const stock = document.getElementById("in-stock-only");
    const dynamicFilters = document.getElementById("dynamic-filters");
    const sidebar = document.getElementById("filter-sidebar");
    const filterToggle = document.getElementById("filter-toggle");
    const resetButton = document.getElementById("reset-filters");
    const gridButton = document.getElementById("grid-view");
    const listButton = document.getElementById("list-view");

    const tabs = document.querySelectorAll(
        "#category-tabs [data-category]"
    );

    const isGamingPC = catalogueType === "gaming-pcs";

    let catalogueProducts = [];
    let activeCategory = "all";
    let selectedFilters = {};
    let currentView = "grid";


    /* 01 — CATEGORY-SPECIFIC FILTERS */

    const specificationFilters = {

        "gaming-pcs": [
            ["tier", "Performance Tier"],
            ["resolution", "Target Resolution"],
            ["cpu", "Processor"],
            ["gpu", "Graphics Card"],
            ["ram", "Memory"]
        ],

        cpu: [
            ["socket", "CPU Socket"],
            ["cores", "CPU Cores"],
            ["memoryType", "Memory Type"]
        ],

        gpu: [
            ["chipset", "Graphics Chipset"],
            ["vram", "Graphics Memory"],
            ["memoryType", "Memory Type"]
        ],

        motherboard: [
            ["socket", "CPU Socket"],
            ["chipset", "Chipset"],
            ["memoryType", "Memory Type"],
            ["formFactor", "Form Factor"]
        ],

        ram: [
            ["memoryType", "Memory Type"],
            ["capacity", "Capacity"],
            ["speed", "Memory Speed"]
        ],

        storage: [
            ["type", "Storage Type"],
            ["capacity", "Capacity"],
            ["interface", "Interface"]
        ],

        psu: [
            ["wattage", "Wattage"],
            ["efficiency", "Efficiency Rating"],
            ["modularity", "Modularity"]
        ],

        case: [
            ["formFactor", "Form Factor"],
            ["maxRadiatorSize", "Radiator Support"]
        ],

        cooling: [
            ["type", "Cooling Type"],
            ["radiatorSize", "Radiator Size"],
            ["fanSize", "Fan Size"]
        ],

        monitors: [
            ["resolution", "Resolution"],
            ["refreshRate", "Refresh Rate"],
            ["panel", "Panel Technology"],
            ["screenSize", "Screen Size"]
        ],

        keyboards: [
            ["layout", "Keyboard Layout"],
            ["type", "Keyboard Type"],
            ["connectivity", "Connectivity"]
        ],

        mice: [
            ["connectivity", "Connectivity"],
            ["dpi", "Sensor DPI"]
        ],

        headsets: [
            ["connectivity", "Connectivity"],
            ["driverSize", "Driver Size"]
        ],

        mousepads: [
            ["surface", "Surface Type"],
            ["rgb", "RGB Lighting"]
        ],

        controllers: [
            ["connectivity", "Connectivity"],
            ["pcCompatible", "PC Compatibility"]
        ]
    };


    /* 02 — COLOUR SWATCHS */

    const colourMap = {
        black: "#18181B",
        white: "#F5F5F5",
        pink: "#F4A6C1",
        purple: "#8B5CF6",
        lavender: "#C4B5FD",
        lilac: "#C8A2C8",
        red: "#DC2626",
        orange: "#F97316",
        green: "#22C55E",
        blue: "#3B82F6",
        cyan: "#22D3EE",
        silver: "#C0C0C0",
        grey: "#71717A",
        gray: "#71717A",
        brown: "#92400E",
        walnut: "#795548",
        charcoal: "#36454F",
        beige: "#D6C3A3",
        gold: "#D4AF37",
        yellow: "#EAB308"
    };

    function getColour(value) {

        const name = String(value).toLowerCase();

        const match = Object.keys(colourMap).find(
            colour => name.includes(colour)
        );

        return match ? colourMap[match] : "#71717A";
    }


    /* 03 — PRODUCT VALUES */

    function getValues(product, key) {

        let value;

        if (key === "brand") {

            value = product.brand;

        } else if (key === "color") {

            value = product.color ?? product.colour;

        } else if (key === "specialEdition") {

            value = Boolean(product.specialEdition);

        } else {

            value = product.specifications?.[key]
                ?? product[key];
        }

        if (
            value === undefined ||
            value === null ||
            value === ""
        ) {
            return [];
        }

        return Array.isArray(value)
            ? value.map(String)
            : [String(value)];
    }

    function formatFilterValue(key, value) {

        if (value === "true") return "Yes";
        if (value === "false") return "No";

        const numericKeys = [
            "cores", "threads", "capacity",
            "vram", "speed", "wattage",
            "refreshRate", "screenSize",
            "dpi", "driverSize", "fanSize",
            "radiatorSize", "maxRadiatorSize"
        ];

        if (
            numericKeys.includes(key) &&
            value.trim() !== "" &&
            Number.isFinite(Number(value))
        ) {

            return Astrix.formatValue(
                key,
                Number(value)
            );
        }

        return value;
    }


    /* 04 — ACTIVE CATEGORY */

    function getCategoryProducts() {

        if (activeCategory === "all") {
            return catalogueProducts.slice();
        }

        return catalogueProducts.filter(product => {

            if (isGamingPC) {

                return String(product.series || "")
                    .toUpperCase()
                    .replace(/^ASTRIX\s+/, "") ===
                    activeCategory.toUpperCase();
            }

            return product.category === activeCategory;
        });
    }


    /* 05 — DYNAMIC FILTER GENERATION */

    function createFilterGroup(
        key,
        label,
        sourceProducts
    ) {

        const values = [...new Set(

            sourceProducts.flatMap(
                product => getValues(product, key)
            )

        )].sort((a, b) =>

            a.localeCompare(
                b,
                undefined,
                { numeric: true }
            )
        );

        if (values.length < 2) {
            return "";
        }

        return `
            <div class="filter-group">

                <h4>${Astrix.escapeHTML(label)}</h4>

                ${values.map(value => {

                    const checked =
                        (selectedFilters[key] || [])
                        .includes(value);

                    return `
                        <label class="filter-option">

                            <input
                                type="checkbox"
                                data-filter-key="${Astrix.escapeHTML(key)}"
                                value="${Astrix.escapeHTML(value)}"
                                ${checked ? "checked" : ""}
                            >

                            ${key === "color" ? `
                                <span
                                    class="color-swatch"
                                    aria-hidden="true"
                                    style="
                                        display: inline-block;
                                        width: 16px;
                                        height: 16px;
                                        border-radius: 50%;
                                        flex-shrink: 0;
                                        border: 1px solid #71717A;
                                        background: ${getColour(value)};
                                    ">
                                </span>
                            ` : ""}

                            <span>
                                ${Astrix.escapeHTML(
                                    formatFilterValue(key, value)
                                )}
                            </span>

                        </label>
                    `;

                }).join("")}

            </div>
        `;
    }

    function renderFilters() {

        const sourceProducts = getCategoryProducts();

        let filters = [

            ["brand", "Brand"],
            ["color", "Colour"]

        ];

        if (isGamingPC) {

            filters = [
                ...filters,
                ...specificationFilters["gaming-pcs"]
            ];

        } else if (activeCategory !== "all") {

            filters = [
                ...filters,
                ...(specificationFilters[activeCategory] || [])
            ];
        }

        if (catalogueType === "peripherals") {

            filters.push([
                "specialEdition",
                "Special Edition"
            ]);
        }

        dynamicFilters.innerHTML = filters
            .map(([key, label]) =>

                createFilterGroup(
                    key,
                    label,
                    sourceProducts
                )

            ).join("");
    }


    /* 06 — PRODUCT FILTERING */

    function filterProducts() {

        let results = getCategoryProducts();

        const query = search.value
            .trim()
            .toLowerCase();

        const minimum = minPrice.value === ""
            ? 0
            : Math.max(0, Number(minPrice.value));

        const maximum = maxPrice.value === ""
            ? Infinity
            : Math.max(0, Number(maxPrice.value));


        /* SEARCH */

        if (query) {

            const words = query
                .split(/\s+/)
                .filter(Boolean);

            results = results.filter(product => {

                const searchable = [

                    product.id,
                    product.name,
                    product.brand,
                    product.color,
                    product.series,
                    product.description,

                    Astrix.categoryName(product.category),

                    ...Object.values(
                        product.specifications || {}
                    )

                ].join(" ").toLowerCase();

                return words.every(
                    word => searchable.includes(word)
                );
            });
        }


        /* PRICE */

        results = results.filter(product =>

            product.price >= minimum &&
            product.price <= maximum

        );


        /* STOCK */

        if (stock.checked) {

            results = results.filter(
                product => product.inStock
            );
        }


        /* DYNAMIC FILTERS */

        Object.entries(selectedFilters).forEach(
            ([key, values]) => {

                if (!values.length) return;

                results = results.filter(product => {

                    const productValues =
                        getValues(product, key);

                    return values.some(
                        value => productValues.includes(value)
                    );
                });
            }
        );

        return results;
    }


    /* 07 — PRODUCT SORTING */

    function sortProducts(products) {

        const results = products.slice();

        switch (sort.value) {

            case "price-low":

                results.sort(
                    (a, b) => a.price - b.price
                );

                break;

            case "price-high":

                results.sort(
                    (a, b) => b.price - a.price
                );

                break;

            case "name-asc":

                results.sort(
                    (a, b) => a.name.localeCompare(b.name)
                );

                break;

            case "name-desc":

                results.sort(
                    (a, b) => b.name.localeCompare(a.name)
                );

                break;

            default:

                break;
        }

        return results;
    }


    /* 08 — PRODUCT RENDERING */

    function renderProducts() {

        const results = sortProducts(
            filterProducts()
        );

        const total = getCategoryProducts().length;

        count.textContent =
            `Showing ${results.length} of ${total} products`;

        if (results.length === 0) {

            grid.innerHTML = `
                <div style="grid-column: 1 / -1;">

                    ${Astrix.emptyState(
                        "No Products Found",
                        "Try adjusting your filters, search terms or price range.",
                        "",
                        "",
                        "search"
                    )}

                    <div class="text-center">

                        <button
                            class="btn btn-primary"
                            type="button"
                            id="empty-reset">

                            Reset Filters

                        </button>

                    </div>

                </div>
            `;

            document.getElementById("empty-reset")
                .addEventListener("click", resetFilters);

            return;
        }

        grid.innerHTML = results
            .map(product => Astrix.productCard(product))
            .join("");

        Astrix.syncProductButtons();
    }


    /* 09 — CATEGORY SELECTION */

    function setCategory(category, scroll = false) {

        const valid = [...tabs].some(
            tab => tab.dataset.category === category
        );

        activeCategory = valid ? category : "all";

        selectedFilters = {};

        tabs.forEach(tab => {

            const active =
                tab.dataset.category === activeCategory;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );
        });

        renderFilters();

        renderProducts();

        if (scroll) {

            document.getElementById("category-tabs")
                .scrollIntoView({
                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",
                    block: "start"
                });
        }
    }


    /* 10 — RESET FILTERS */

    function resetFilters() {

        search.value = "";
        minPrice.value = "";
        maxPrice.value = "";
        sort.value = "featured";
        stock.checked = false;

        selectedFilters = {};

        setCategory("all");
    }


    /* 11 — GRID AND LIST VIEW */

    function setView(view) {

        currentView = view === "list"
            ? "list"
            : "grid";

        const listActive = currentView === "list";

        grid.classList.toggle(
            "list-view",
            listActive
        );

        gridButton.classList.toggle(
            "active",
            !listActive
        );

        listButton.classList.toggle(
            "active",
            listActive
        );

        gridButton.setAttribute(
            "aria-pressed",
            String(!listActive)
        );

        listButton.setAttribute(
            "aria-pressed",
            String(listActive)
        );
    }


    /* 12 — MOBILE FILTER SIDEBAR */

    function toggleFilters() {

        const open = sidebar.classList.toggle("open");

        filterToggle.setAttribute(
            "aria-expanded",
            String(open)
        );
    }


    /* 13 — URL PARAMETERS */

    function applyURLFilters() {

        const requestedCategory = isGamingPC

            ? Astrix.getParameter("series")

            : Astrix.getParameter("category");

        const requestedBrand =
            Astrix.getParameter("brand");

        const requestedSearch =
            Astrix.getParameter("search");

        if (requestedCategory) {

            const matchingTab = [...tabs].find(tab =>

                tab.dataset.category.toLowerCase() ===
                requestedCategory.toLowerCase()

            );

            if (matchingTab) {

                activeCategory =
                    matchingTab.dataset.category;
            }
        }

        if (requestedBrand) {

            const matchingBrands = [...new Set(

                getCategoryProducts().map(
                    product => product.brand
                )

            )].filter(brand =>

                String(brand).toLowerCase() ===
                requestedBrand.toLowerCase()

            );

            if (matchingBrands.length) {

                selectedFilters.brand = matchingBrands;
            }
        }

        if (requestedSearch) {

            search.value = requestedSearch;
        }

        tabs.forEach(tab => {

            const active =
                tab.dataset.category === activeCategory;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-pressed",
                String(active)
            );
        });
    }


    /* 14 — EVENT LISTENERS */

    function initEvents() {

        tabs.forEach(tab => {

            tab.addEventListener("click", () => {

                setCategory(tab.dataset.category);
            });
        });


        /* CATEGORY SHOWCASE BUTTONS */

        document.querySelectorAll(
            "[data-category-select]"
        ).forEach(button => {

            button.addEventListener("click", () => {

                setCategory(
                    button.dataset.categorySelect,
                    true
                );
            });
        });


        /* GAMING PC SERIES BUTTONS */

        document.querySelectorAll(
            "[data-series-select]"
        ).forEach(button => {

            button.addEventListener("click", () => {

                setCategory(
                    button.dataset.seriesSelect,
                    true
                );
            });
        });


        /* SEARCH AND PRICE FILTERS */

        search.addEventListener(
            "input",
            renderProducts
        );

        minPrice.addEventListener(
            "input",
            renderProducts
        );

        maxPrice.addEventListener(
            "input",
            renderProducts
        );


        /* SORT AND STOCK */

        sort.addEventListener(
            "change",
            renderProducts
        );

        stock.addEventListener(
            "change",
            renderProducts
        );


        /* DYNAMIC CHECKBOXES */

        dynamicFilters.addEventListener(
            "change",
            event => {

                const checkbox = event.target;

                if (!checkbox.matches(
                    "input[data-filter-key]"
                )) {
                    return;
                }

                const key = checkbox.dataset.filterKey;

                const checkedValues = [

                    ...dynamicFilters.querySelectorAll(
                        "input[data-filter-key]:checked"
                    )

                ].filter(input =>

                    input.dataset.filterKey === key

                ).map(input => input.value);

                selectedFilters[key] = checkedValues;

                renderProducts();
            }
        );


        /* RESET BUTTON */

        resetButton.addEventListener(
            "click",
            resetFilters
        );


        /* VIEW BUTTONS */

        gridButton.addEventListener("click", () => {

            setView("grid");
        });

        listButton.addEventListener("click", () => {

            setView("list");
        });


        /* MOBILE FILTERS */

        filterToggle.addEventListener(
            "click",
            toggleFilters
        );
    }


    /* 15 — LOAD PRODUCT DATABASE */

    try {

        await Astrix.loadProducts();

        const products = Astrix.getProducts();

        if (isGamingPC) {

            catalogueProducts = products.filter(

                product =>
                    product.category === "gaming-pcs"

            );

        } else if (catalogueType === "components") {

            catalogueProducts = products.filter(

                product =>
                    Astrix.componentCategories.includes(
                        product.category
                    )

            );

        } else if (catalogueType === "peripherals") {

            catalogueProducts = products.filter(

                product =>
                    Astrix.peripheralCategories.includes(
                        product.category
                    )

            );
        }

        applyURLFilters();

        renderFilters();

        initEvents();

        setView("grid");

        renderProducts();

    } catch (error) {

        console.error(
            "Catalogue loading failed:",
            error
        );

        count.textContent =
            "Unable to load products";

        grid.innerHTML = `
            <div style="grid-column: 1 / -1;">

                ${Astrix.errorState()}

            </div>
        `;
    }
}


/* 16 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initCatalogue
    );

} else {

    initCatalogue();
}


/* END OF ASTRIX PRODUCT CATALOGUE */
