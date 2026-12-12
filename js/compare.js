
/* ==================================================
   ASTRIX — PRODUCT COMPARISON
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initComparison() {

    const $ = id => document.getElementById(id);

    const MAX_COMPARE = 3;

    let products = [];

    let comparedProducts = [];

    let updating = false;


    /* 01 — CATEGORY LABELS */

    const categoryLabels = {

        "gaming-pcs": "Gaming PCs",

        cpu: "Processors",

        gpu: "Graphics Cards",

        motherboard: "Motherboards",

        ram: "Memory",

        storage: "Storage",

        psu: "Power Supplies",

        case: "PC Cases",

        cooling: "Cooling Solutions",

        monitors: "Monitors",

        keyboards: "Keyboards",

        mice: "Gaming Mice",

        headsets: "Gaming Headsets",

        mousepads: "Mousepads",

        controllers: "Controllers"
    };


    /* 02 — CATEGORY NAVIGATION */

    const componentCategories = [

        "cpu",
        "gpu",
        "motherboard",
        "ram",
        "storage",
        "psu",
        "case",
        "cooling"
    ];

    function getCategoryLink(category) {

        if (category === "gaming-pcs") {

            return "gaming-pcs.html";
        }

        if (componentCategories.includes(category)) {

            return `components.html?category=${encodeURIComponent(category)}`;
        }

        return `peripherals.html?category=${encodeURIComponent(category)}`;
    }


    /* 03 — HELPER FUNCTIONS */

    function escape(value) {

        return Astrix.escapeHTML(
            String(value ?? "")
        );
    }

    function formatPrice(value) {

        return new Intl.NumberFormat("en-MY", {

            style: "currency",

            currency: "MYR"

        }).format(value);
    }

    function icon(name) {

        return `

            <svg class="icon icon-sm"
                 aria-hidden="true">

                <use href="assets/icons/icons.svg#${name}"></use>

            </svg>
        `;
    }

    function formatSpecification(key, value) {

        if (
            value === undefined ||
            value === null ||
            value === ""
        ) {

            return "Not specified";
        }

        if (Array.isArray(value)) {

            return value.join(", ");
        }

        if (typeof value === "boolean") {

            return value ? "Yes" : "No";
        }

        if (typeof value === "object") {

            return Object.entries(value)

                .map(([name, item]) =>

                    `${Astrix.formatKey(name)}: ${item}`

                )

                .join(", ");
        }

        return String(
            Astrix.formatValue(key, value)
        );
    }


    /* 04 — READ COMPARISON STORAGE */

    function loadComparedProducts() {

        const ids = Astrix.getCompare();

        const selected = ids

            .map(id =>

                products.find(
                    product => product.id === id
                )

            )

            .filter(Boolean);

        if (!selected.length) {

            comparedProducts = [];

            return;
        }

        const category = selected[0].category;

        comparedProducts = selected

            .filter(product =>

                product.category === category

            )

            .slice(0, MAX_COMPARE);
    }


    /* 05 — COMPARISON STATUS MESSAGE */

    function showStatus(message, type = "info") {

        const status = $("compare-status");

        status.className =
            `alert alert-${type}`;

        status.innerHTML = `

            ${icon(

                type === "success"

                    ? "check-circle"

                    : type === "danger"

                        ? "triangle-alert"

                        : "info"

            )}

            <div>

                ${escape(message)}

            </div>
        `;

        status.hidden = false;
    }

    function hideStatus() {

        $("compare-status").hidden = true;

        $("compare-status").innerHTML = "";
    }


    /* 06 — COMPARISON TOOLBAR */

    function renderToolbar() {

        const count = comparedProducts.length;

        const category =
            comparedProducts[0]?.category;

        $("compare-count").textContent =

            `${count} of ${MAX_COMPARE} products selected`;

        $("compare-category").textContent =

            categoryLabels[category] ||

            Astrix.formatKey(category || "");

        $("differences-only").disabled =
            count < 2;

        if (count < 2) {

            $("differences-only").checked = false;
        }

        $("clear-comparison").hidden =
            count === 0;

        $("compare-limit-message").hidden =
            count < MAX_COMPARE;

        if (category) {

            $("compare-continue-shopping").href =
                getCategoryLink(category);
        }
    }


    /* 07 — PRODUCT COLUMN HEADER */

    function renderProductHeader(product) {

        const isAvailable =
            Boolean(product.inStock);

        return `

            <th scope="col">

                <article class="comparison-product">


                    <!-- REMOVE PRODUCT -->

                    <button
                        class="icon-btn comparison-remove"
                        type="button"
                        data-remove-compare="${escape(product.id)}"
                        aria-label="Remove ${escape(product.name)} from comparison">

                        ${icon("x")}

                    </button>


                    <!-- PRODUCT IMAGE -->

                    <a href="product.html?id=${encodeURIComponent(product.id)}">

                        <img
                            class="comparison-product-image"
                            src="${escape(product.image)}"
                            alt="${escape(product.name)}"
                            loading="lazy"
                            data-product-image
                        >

                    </a>


                    <!-- PRODUCT BRAND -->

                    <span class="eyebrow">

                        ${escape(product.brand || "ASTRIX")}

                    </span>


                    <!-- PRODUCT NAME -->

                    <h3 class="comparison-product-name">

                        <a href="product.html?id=${encodeURIComponent(product.id)}">

                            ${escape(product.name)}

                        </a>

                    </h3>


                    <!-- PRODUCT PRICE -->

                    <strong
                        class="product-price"
                        style="font-size: 24px;">

                        ${escape(formatPrice(product.price))}

                    </strong>


                    <!-- PRODUCT AVAILABILITY -->

                    <p style="
                        font-size: 12px;
                        margin-top: 10px;
                        color: ${isAvailable ? "#22C55E" : "#EF4444"};
                    ">

                        ${isAvailable
                            ? "In Stock"
                            : "Out of Stock"
                        }

                    </p>


                    <!-- PRODUCT ACTIONS -->

                    <div class="comparison-product-actions">

                        <a
                            href="product.html?id=${encodeURIComponent(product.id)}"
                            class="btn btn-outline btn-sm">

                            View Details

                            ${icon("arrow-right")}

                        </a>

                        <button
                            class="btn btn-primary btn-sm"
                            type="button"
                            data-action="cart"
                            data-id="${escape(product.id)}"
                            ${isAvailable ? "" : "disabled"}>

                            ${icon("shopping-cart")}

                            ${isAvailable
                                ? "Add to Cart"
                                : "Unavailable"
                            }

                        </button>

                        <button
                            class="btn btn-secondary btn-sm"
                            type="button"
                            data-action="wishlist"
                            data-id="${escape(product.id)}"
                            aria-pressed="false">

                            ${icon("heart")}

                            Wishlist

                        </button>

                    </div>

                </article>

            </th>
        `;
    }


    /* 08 — EMPTY COMPARISON COLUMN */

    function renderEmptySlot() {

        return `

            <th scope="col">

                <div class="comparison-empty-slot">

                    ${icon("plus")}

                    <strong>

                        Add a Product

                    </strong>

                    <p class="text-muted"
                       style="font-size: 13px;">

                        Select another product
                        from the same category.

                    </p>

                    <button
                        class="btn btn-outline btn-sm"
                        type="button"
                        data-focus-add>

                        Choose Product

                    </button>

                </div>

            </th>
        `;
    }


    /* 09 — COMPARISON TABLE HEADER */

    function renderTableHead() {

        const emptySlots =

            MAX_COMPARE - comparedProducts.length;

        $("comparison-head").innerHTML = `

            <tr>

                <th scope="col">

                    <div style="padding-top: 12px;">

                        <span class="eyebrow">

                            ASTRIX

                        </span>

                        <h3 style="margin-top: 8px;">

                            Product Comparison

                        </h3>

                        <p class="text-muted"
                           style="
                                font-size: 12px;
                                margin-top: 10px;
                           ">

                            Compare features,
                            specifications
                            and pricing.

                        </p>

                    </div>

                </th>

                ${comparedProducts.map(

                    renderProductHeader

                ).join("")}

                ${Array.from(

                    { length: emptySlots },

                    renderEmptySlot

                ).join("")}

            </tr>
        `;
    }


    /* 10 — SPECIFICATION ORDER */

    const preferredSpecOrder = [

        "cpu",
        "processor",
        "gpu",
        "graphicsCard",
        "architecture",
        "socket",
        "chipset",
        "cores",
        "threads",
        "baseClock",
        "boostClock",
        "motherboard",
        "ram",
        "memory",
        "memoryType",
        "capacity",
        "memorySpeed",
        "speed",
        "vram",
        "storage",
        "interface",
        "formFactor",
        "resolution",
        "screenSize",
        "panelType",
        "refreshRate",
        "responseTime",
        "connectivity",
        "switchType",
        "layout",
        "dpi",
        "sensor",
        "driverSize",
        "microphone",
        "batteryLife",
        "dimensions",
        "length",
        "weight",
        "wattage",
        "efficiency",
        "modularity",
        "psu",
        "cooling",
        "case",
        "colour",
        "color",
        "lighting",
        "rgb",
        "warranty"
    ];


    /* 11 — COLLECT SPECIFICATION KEYS */

    function collectSpecificationKeys() {

        const keys = new Set();

        comparedProducts.forEach(product => {

            Object.keys(
                product.specifications || {}
            ).forEach(key => {

                keys.add(key);
            });
        });

        return [...keys].sort((a, b) => {

            const indexA =
                preferredSpecOrder.indexOf(a);

            const indexB =
                preferredSpecOrder.indexOf(b);

            const positionA = indexA === -1

                ? 999

                : indexA;

            const positionB = indexB === -1

                ? 999

                : indexB;

            return positionA - positionB ||

                a.localeCompare(b);
        });
    }


    /* 12 — DETECT SPECIFICATION DIFFERENCES */

    function normaliseValue(value) {

        return String(value ?? "")

            .trim()

            .toLowerCase()

            .replace(/\s+/g, " ");
    }

    function hasDifference(values) {

        if (values.length < 2) {

            return false;
        }

        const uniqueValues = new Set(

            values.map(normaliseValue)

        );

        return uniqueValues.size > 1;
    }


    /* 13 — BUILD COMPARISON ROWS */

    function createComparisonRows() {

        const rows = [

            {

                label: "Price",

                values: comparedProducts.map(

                    product => formatPrice(product.price)

                )
            },

            {

                label: "Brand",

                values: comparedProducts.map(

                    product => product.brand || "Not specified"

                )
            },

            {

                label: "Availability",

                values: comparedProducts.map(

                    product => product.inStock

                        ? "In Stock"

                        : "Out of Stock"

                )
            }
        ];


        /* GAMING PC SERIES */

        if (
            comparedProducts[0]?.category === "gaming-pcs"
        ) {

            rows.push({

                label: "PC Series",

                values: comparedProducts.map(

                    product => product.series || "Not specified"

                )
            });
        }


        /* PRODUCT COLOUR */

        const hasColour = comparedProducts.some(

            product => product.color || product.colour

        );

        if (hasColour) {

            rows.push({

                label: "Colour",

                values: comparedProducts.map(product => {

                    const colour =
                        product.color ||
                        product.colour;

                    return Array.isArray(colour)

                        ? colour.join(", ")

                        : colour || "Not specified";
                })
            });
        }


        /* DYNAMIC SPECIFICATIONS */

        const keys = collectSpecificationKeys();

        keys.forEach(key => {

            rows.push({

                label: Astrix.formatKey(key),

                values: comparedProducts.map(product =>

                    formatSpecification(

                        key,

                        product.specifications?.[key]

                    )
                )
            });
        });

        return rows;
    }


    /* 14 — RENDER SPECIFICATION ROW */

    function renderSpecificationRow(row) {

        const different =
            hasDifference(row.values);

        const emptySlots =
            MAX_COMPARE - comparedProducts.length;

        return `

            <tr class="${different ? "difference-row" : ""}">

                <th scope="row">

                    ${escape(row.label)}

                    ${different

                        ? `

                            <span
                                class="text-primary"
                                title="Different specifications"
                                aria-label="Different specifications"
                                style="
                                    display: inline-block;
                                    margin-left: 6px;
                                ">

                                • 

                            </span>

                        `

                        : ""
                    }

                </th>

                ${row.values.map(value => `

                    <td>

                        ${escape(value)}

                    </td>

                `).join("")}

                ${Array.from(

                    { length: emptySlots },

                    () => `

                        <td class="text-muted">

                            —

                        </td>
                    `

                ).join("")}

            </tr>
        `;
    }


    /* 15 — RENDER COMPARISON TABLE BODY */

    function renderTableBody() {

        const differencesOnly =
            $("differences-only").checked;

        let rows = createComparisonRows();

        if (differencesOnly) {

            rows = rows.filter(

                row => hasDifference(row.values)

            );
        }

        if (!rows.length) {

            $("comparison-body").innerHTML = `

                <tr>

                    <td colspan="4"
                        style="
                            text-align: center;
                            padding: 32px;
                        ">

                        <strong>

                            No Differences Found

                        </strong>

                        <p class="text-muted"
                           style="margin-top: 8px;">

                            The available catalogue
                            specifications are identical.

                        </p>

                    </td>

                </tr>
            `;

            return;
        }

        $("comparison-body").innerHTML =

            rows.map(

                renderSpecificationRow

            ).join("");
    }


    /* 16 — ADDITIONAL PRODUCT SELECTOR */

    function renderProductSelector() {

        const count = comparedProducts.length;

        const category =
            comparedProducts[0]?.category;

        const select = $("compare-product-select");

        const addButton =
            $("add-comparison-product");

        const selectedIds = new Set(

            comparedProducts.map(
                product => product.id
            )

        );

        const available = products

            .filter(product =>

                product.category === category &&

                !selectedIds.has(product.id)

            )

            .sort((a, b) =>

                a.name.localeCompare(b.name)

            );

        $("compare-add-section").hidden =

            count === 0 ||

            count >= MAX_COMPARE;

        select.innerHTML = `

            <option value="">

                ${available.length

                    ? "Choose a product"

                    : "No additional products available"
                }

            </option>

            ${available.map(product => `

                <option value="${escape(product.id)}">

                    ${escape(product.name)}

                    — ${escape(formatPrice(product.price))}

                    ${product.inStock

                        ? ""

                        : " (Out of Stock)"
                    }

                </option>

            `).join("")}
        `;

        select.disabled =
            available.length === 0;

        addButton.disabled = true;
    }


    /* 17 — RENDER COMPLETE INTERFACE */

    function renderComparison() {

        loadComparedProducts();

        const hasProducts =
            comparedProducts.length > 0;

        $("compare-loading").hidden = true;

        $("compare-error").hidden = true;

        $("compare-empty").hidden =
            hasProducts;

        $("compare-interface").hidden =
            !hasProducts;

        $("clear-comparison").hidden =
            !hasProducts;

        hideStatus();

        if (!hasProducts) {

            $("comparison-head").innerHTML = "";

            $("comparison-body").innerHTML = "";

            $("differences-only").checked = false;

            Astrix.syncProductButtons();

            return;
        }

        renderToolbar();

        renderTableHead();

        renderTableBody();

        renderProductSelector();

        Astrix.syncProductButtons();

        if (comparedProducts.length === 1) {

            showStatus(

                "Add at least one more product from the same category to begin a side-by-side comparison."

            );
        }
    }


    /* 18 — ADD PRODUCT TO COMPARISON */

    async function addProduct() {

        if (updating) return;

        const select = $("compare-product-select");

        const id = select.value;

        if (!id) return;

        loadComparedProducts();

        if (
            comparedProducts.length >= MAX_COMPARE
        ) {

            showStatus(

                "You can compare a maximum of three products.",

                "danger"
            );

            return;
        }

        const product = products.find(

            item => item.id === id

        );

        if (!product) {

            showStatus(

                "The selected product could not be found.",

                "danger"
            );

            return;
        }

        const category =
            comparedProducts[0]?.category;

        if (
            category &&
            product.category !== category
        ) {

            showStatus(

                "Please select products from the same category.",

                "danger"
            );

            return;
        }

        if (Astrix.getCompare().includes(id)) {

            showStatus(

                "This product is already in your comparison list."

            );

            return;
        }

        updating = true;

        $("add-comparison-product").disabled = true;

        try {

            await Astrix.toggleCompare(id);

            renderComparison();

            if (Astrix.getCompare().includes(id)) {

                showStatus(

                    `${product.name} has been added to your comparison.`,

                    "success"
                );

            } else {

                showStatus(

                    "The product could not be added to your comparison.",

                    "danger"
                );
            }

        } catch (error) {

            console.error(
                "Unable to add comparison product:",
                error
            );

            showStatus(

                "Unable to update the comparison list. Please try again.",

                "danger"
            );

        } finally {

            updating = false;

            $("add-comparison-product").disabled =
                !$("compare-product-select").value;
        }
    }


    /* 19 — REMOVE PRODUCT */

    async function removeProduct(id) {

        if (updating) return;

        if (!Astrix.getCompare().includes(id)) {

            renderComparison();

            return;
        }

        const product = products.find(

            item => item.id === id

        );

        updating = true;

        try {

            await Astrix.toggleCompare(id);

            renderComparison();

            if (
                comparedProducts.length > 0 &&
                !Astrix.getCompare().includes(id)
            ) {

                showStatus(

                    `${product?.name || "Product"} has been removed from your comparison.`,

                    "success"
                );
            }

        } catch (error) {

            console.error(
                "Unable to remove comparison product:",
                error
            );

            showStatus(

                "Unable to remove this product. Please try again.",

                "danger"
            );

        } finally {

            updating = false;
        }
    }


    /* 20 — CLEAR COMPARISON LIST */

    async function clearComparison() {

        if (updating) return;

        if (!Astrix.getCompare().length) {

            return;
        }

        const confirmed = window.confirm(

            "Remove all products from your comparison list?"

        );

        if (!confirmed) return;

        updating = true;

        try {

            await Astrix.clearCompare();

            $("differences-only").checked = false;

            renderComparison();

        } catch (error) {

            console.error(
                "Unable to clear comparison:",
                error
            );

            showStatus(

                "Unable to clear the comparison list. Please try again.",

                "danger"
            );

        } finally {

            updating = false;
        }
    }


    /* 21 — FOCUS PRODUCT SELECTOR */

    function focusProductSelector() {

        const section = $("compare-add-section");

        if (section.hidden) return;

        section.scrollIntoView({

            behavior: window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches ? "auto" : "smooth",

            block: "center"
        });

        $("compare-product-select").focus({

            preventScroll: true

        });
    }


    /* 22 — EVENT LISTENERS */

    function initEvents() {

        $("differences-only").addEventListener(

            "change",

            renderTableBody

        );

        $("compare-product-select").addEventListener(

            "change",

            event => {

                $("add-comparison-product").disabled =

                    !event.target.value ||

                    updating;
            }
        );

        $("add-comparison-product").addEventListener(

            "click",

            addProduct

        );

        $("clear-comparison").addEventListener(

            "click",

            clearComparison

        );


        /* DYNAMIC TABLE BUTTONS */

        $("comparison-table").addEventListener(

            "click",

            event => {

                const removeButton =
                    event.target.closest(
                        "[data-remove-compare]"
                    );

                if (removeButton) {

                    removeProduct(
                        removeButton.dataset.removeCompare
                    );

                    return;
                }

                const addButton =
                    event.target.closest(
                        "[data-focus-add]"
                    );

                if (addButton) {

                    focusProductSelector();
                }
            }
        );


        /* SYNCHRONISE BETWEEN BROWSER TABS */

        window.addEventListener(

            "storage",

            event => {

                if (
                    event.key === "astrixCompare" ||
                    event.key === null
                ) {

                    renderComparison();
                }
            }
        );


        /* REFRESH WHEN RETURNING TO THE PAGE */

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted) {

                    renderComparison();
                }
            }
        );
    }


    /* 23 — LOAD PRODUCT DATABASE */

    try {

        await Astrix.loadProducts();

        products = Astrix.getProducts();

        if (
            !Array.isArray(products) ||
            products.length === 0
        ) {

            throw new Error(

                "Product database is unavailable."

            );
        }

        initEvents();

        renderComparison();

    } catch (error) {

        console.error(

            "Product comparison initialization failed:",

            error

        );

        $("compare-loading").hidden = true;

        $("compare-interface").hidden = true;

        $("compare-empty").hidden = true;

        $("clear-comparison").hidden = true;

        $("compare-error").hidden = false;

        $("compare-error").innerHTML =

            Astrix.emptyState(

                "Product Comparison Unavailable",

                "We could not load the product comparison list. Please explore our catalogue or try again later.",

                "gaming-pcs.html",

                "Explore Gaming PCs",

                "arrow-left-right"
            );
    }
}


/* 24 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initComparison

    );

} else {

    initComparison();
}


/* END OF ASTRIX PRODUCT COMPARISON */
