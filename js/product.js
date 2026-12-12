
/* ==================================================
   ASTRIX — DYNAMIC PRODUCT DETAILS
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initProductPage() {

    const $ = id => document.getElementById(id);

    const loading = $("product-loading");
    const content = $("product-content");
    const errorSection = $("product-error");

    const quantity = $("product-quantity");

    let currentProduct = null;


    /* 01 — HELPER FUNCTIONS */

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
            <svg class="icon icon-sm" aria-hidden="true">
                <use href="assets/icons/icons.svg#${name}"></use>
            </svg>
        `;
    }

    function formatSpecification(key, value) {

        if (value === null || value === undefined) {
            return "Not specified";
        }

        if (Array.isArray(value)) {
            return value.join(", ");
        }

        if (typeof value === "boolean") {
            return value ? "Yes" : "No";
        }

        return Astrix.formatValue(key, value);
    }

    function getCatalogueLink(product) {

        if (product.category === "gaming-pcs") {

            return "gaming-pcs.html";
        }

        if (
            Astrix.componentCategories.includes(
                product.category
            )
        ) {

            return "components.html?category=" +
                encodeURIComponent(product.category);
        }

        return "peripherals.html?category=" +
            encodeURIComponent(product.category);
    }


    /* 02 — ERROR HANDLING */

    function showError(message) {

        loading.hidden = true;
        content.hidden = true;
        errorSection.hidden = false;

        $("product-error-content").innerHTML =

            Astrix.emptyState(
                "Product Unavailable",
                message,
                "gaming-pcs.html",
                "Explore Products",
                "package-check"
            );

        document.title =
            "Product Unavailable | ASTRIX";
    }


    /* 03 — BREADCRUMB */

    function renderBreadcrumb(product) {

        const categoryName =
            Astrix.categoryName(product.category);

        $("product-breadcrumb").innerHTML = `

            <a href="index.html">Home</a>

            <span aria-hidden="true">/</span>

            <a href="${escape(getCatalogueLink(product))}">
                ${escape(categoryName)}
            </a>

            <span aria-hidden="true">/</span>

            <span class="current"
                  aria-current="page">

                ${escape(product.name)}

            </span>
        `;
    }


    /* 04 — PRODUCT IMAGE GALLERY */

    function renderGallery(product) {

        const mainImage = $("product-image");

        const thumbnails = $("product-thumbnails");

        const additionalImages =
            Array.isArray(product.images)
                ? product.images
                : [];

        const images = [...new Set([

            product.image,
            ...additionalImages

        ].filter(image =>
            typeof image === "string" &&
            image.startsWith("assets/images/")
        ))];

        mainImage.alt = product.name;

        if (images.length === 0) {

            mainImage.removeAttribute("src");

            thumbnails.hidden = true;

            return;
        }

        mainImage.src = images[0];

        thumbnails.innerHTML = "";

        thumbnails.hidden = images.length <= 1;

        images.forEach((image, index) => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "product-thumbnail" +
                (index === 0 ? " active" : "");

            button.setAttribute(
                "aria-label",
                `View product image ${index + 1}`
            );

            button.setAttribute(
                "aria-pressed",
                String(index === 0)
            );

            const thumbnail =
                document.createElement("img");

            thumbnail.src = image;

            thumbnail.alt =
                `${product.name} — View ${index + 1}`;

            thumbnail.loading = "lazy";

            thumbnail.setAttribute(
                "data-product-image",
                ""
            );

            button.appendChild(thumbnail);

            button.addEventListener("click", () => {

                mainImage.src = image;

                mainImage.alt =
                    `${product.name} — View ${index + 1}`;

                thumbnails.querySelectorAll("button")
                    .forEach(item => {

                        const active = item === button;

                        item.classList.toggle(
                            "active",
                            active
                        );

                        item.setAttribute(
                            "aria-pressed",
                            String(active)
                        );
                    });
            });

            thumbnails.appendChild(button);
        });
    }


    /* 05 — PRODUCT BADGES */

    function renderBadges(product) {

        const badges = [];

        if (product.series) {

            badges.push(
                String(product.series)
            );
        }

        if (product.tier) {

            badges.push(
                String(product.tier)
            );
        }

        if (product.specialEdition) {

            badges.push("Special Edition");
        }

        if (product.edition) {

            badges.push(
                String(product.edition)
            );
        }

        $("product-badges").innerHTML =

            [...new Set(badges)]

                .map(badge => `

                    <span class="badge badge-primary">
                        ${escape(badge)}
                    </span>

                `).join("");
    }


    /* 06 — BASIC PRODUCT INFORMATION */

    function renderInformation(product) {

        document.title =
            `${product.name} | ASTRIX`;

        const metaDescription =
            document.querySelector(
                'meta[name="description"]'
            );

        if (metaDescription) {

            metaDescription.content =
                product.description || product.name;
        }

        $("product-brand").textContent =
            product.brand || "ASTRIX";

        $("product-name").textContent =
            product.name;

        $("product-sku").textContent =
            `SKU: ${product.id}`;

        $("product-price").textContent =
            formatPrice(product.price);

        $("product-description").textContent =
            product.description ||
            "Discover this product from the Astrix collection.";

        $("product-stock").innerHTML =

            product.inStock

                ? `
                    <span class="badge badge-success">
                        ${icon("check-circle")}
                        In Stock
                    </span>
                `

                : `
                    <span class="badge badge-danger">
                        Out of Stock
                    </span>
                `;

        $("product-add-cart").disabled =
            !product.inStock;

        $("product-buy-now").disabled =
            !product.inStock;

        quantity.disabled =
            !product.inStock;

        $("quantity-minus").disabled =
            !product.inStock;

        $("quantity-plus").disabled =
            !product.inStock;

        renderBadges(product);
    }


    /* 07 — KEY SPECIFICATIONS */

    const keySpecifications = {

        "gaming-pcs": [
            "cpu",
            "gpu",
            "ram",
            "storage",
            "resolution",
            "psu"
        ],

        cpu: [
            "socket",
            "cores",
            "threads",
            "boostClock",
            "tdp",
            "memoryType"
        ],

        gpu: [
            "chipset",
            "vram",
            "memoryType",
            "boostClock",
            "recommendedPSU"
        ],

        motherboard: [
            "socket",
            "chipset",
            "memoryType",
            "formFactor",
            "wifi"
        ],

        ram: [
            "memoryType",
            "capacity",
            "speed",
            "latency",
            "rgb"
        ],

        storage: [
            "type",
            "capacity",
            "interface",
            "formFactor",
            "readSpeed"
        ],

        psu: [
            "wattage",
            "efficiency",
            "modularity",
            "formFactor"
        ],

        case: [
            "formFactor",
            "maxGPULength",
            "maxCoolerHeight",
            "maxRadiatorSize"
        ],

        cooling: [
            "type",
            "fanSize",
            "radiatorSize",
            "height",
            "supportedSockets"
        ],

        monitors: [
            "screenSize",
            "resolution",
            "refreshRate",
            "panel",
            "responseTime"
        ],

        keyboards: [
            "type",
            "layout",
            "connectivity",
            "switchType",
            "rgb"
        ],

        mice: [
            "connectivity",
            "dpi",
            "weight",
            "sensor",
            "rgb"
        ],

        headsets: [
            "connectivity",
            "driverSize",
            "microphone",
            "rgb"
        ],

        mousepads: [
            "size",
            "dimensions",
            "surface",
            "thickness",
            "rgb"
        ],

        controllers: [
            "connectivity",
            "pcCompatible",
            "platforms",
            "features"
        ]
    };


    function renderKeySpecifications(product) {

        const specs = product.specifications || {};

        const preferredKeys =
            keySpecifications[product.category] || [];

        const entries = [];

        preferredKeys.forEach(key => {

            const value =
                specs[key] ?? product[key];

            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {

                entries.push([key, value]);
            }
        });

        /* Fill missing key specifications */

        Object.entries(specs).forEach(
            ([key, value]) => {

                if (
                    entries.length < 6 &&
                    value !== null &&
                    value !== undefined &&
                    value !== "" &&
                    !entries.some(item => item[0] === key)
                ) {

                    entries.push([key, value]);
                }
            }
        );

        $("product-key-specifications").innerHTML = `

            <div class="grid grid-2"
                 style="margin-top: 14px;">

                ${entries.slice(0, 6).map(
                    ([key, value]) => `

                        <div style="
                            padding: 12px;
                            background: #191922;
                            border: 1px solid #30303E;
                            border-radius: 8px;
                        ">

                            <span class="text-muted"
                                  style="font-size: 12px;">

                                ${escape(Astrix.formatKey(key))}

                            </span>

                            <strong style="
                                display: block;
                                margin-top: 4px;
                                font-size: 14px;
                            ">

                                ${escape(
                                    formatSpecification(
                                        key,
                                        value
                                    )
                                )}

                            </strong>

                        </div>

                    `
                ).join("")}

            </div>
        `;
    }


    /* 08 — COMPLETE SPECIFICATION TABLE */

    function renderSpecifications(product) {

        const specifications = {

            brand: product.brand,

            model: product.name,

            category: Astrix.categoryName(
                product.category
            ),

            ...(product.specifications || {})
        };

        if (product.color || product.colour) {

            specifications.color =
                product.color || product.colour;
        }

        if (product.series) {

            specifications.series =
                product.series;
        }

        if (product.tier) {

            specifications.tier =
                product.tier;
        }

        if (product.specialEdition) {

            specifications.specialEdition =
                product.edition || true;
        }

        $("product-specifications").innerHTML =

            Object.entries(specifications)

                .filter(([key, value]) =>

                    value !== undefined &&
                    value !== null &&
                    value !== ""

                )

                .map(([key, value]) => `

                    <tr>

                        <th scope="row">

                            ${escape(
                                Astrix.formatKey(key)
                            )}

                        </th>

                        <td>

                            ${escape(
                                formatSpecification(
                                    key,
                                    value
                                )
                            )}

                        </td>

                    </tr>

                `).join("");
    }


    /* 09 — PRODUCT COLOUR */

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


    function renderColour(product) {

        const colour =
            product.color ??
            product.colour ??
            product.specifications?.color;

        if (!colour) {

            $("product-colour-section").hidden = true;

            return;
        }

        const colourName = Array.isArray(colour)
            ? colour.join(" / ")
            : String(colour);

        const matchedColours =

            Object.keys(colourMap).filter(name =>

                colourName.toLowerCase().includes(name)
            );

        const colours = [...new Set(

            matchedColours.map(
                name => colourMap[name]
            )

        )];

        let background = "#71717A";

        if (colours.length === 1) {

            background = colours[0];

        } else if (colours.length > 1) {

            const segments = colours.map(
                (value, index) => {

                    const start =
                        index / colours.length * 100;

                    const end =
                        (index + 1) / colours.length * 100;

                    return `${value} ${start}% ${end}%`;
                }
            );

            background =
                `conic-gradient(${segments.join(",")})`;
        }

        $("product-colour-section").hidden = false;

        $("product-colour").innerHTML = `

            <span
                aria-hidden="true"
                style="
                    display: inline-block;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    border: 2px solid #71717A;
                    background: ${background};
                    flex-shrink: 0;
                ">

            </span>

            <span>${escape(colourName)}</span>
        `;
    }


    /* 10 — PRODUCT OVERVIEW */

    function renderOverview(product) {

        $("overview-product-name").textContent =
            product.name;

        $("overview-description").textContent =
            product.description ||
            "Explore this product from the Astrix collection.";

        const features = Array.isArray(product.features)
            ? product.features
            : [];

        const container = $("overview-features");

        if (features.length === 0) {

            container.hidden = true;

            return;
        }

        container.hidden = false;

        container.innerHTML = `

            <h4 style="margin-bottom: 14px;">
                Product Highlights
            </h4>

            <div class="grid grid-2">

                ${features.map(feature => `

                    <div class="flex gap-sm"
                         style="align-items: flex-start;">

                        <span class="text-primary">
                            ${icon("check-circle")}
                        </span>

                        <span>
                            ${escape(feature)}
                        </span>

                    </div>

                `).join("")}

            </div>
        `;
    }


    /* 11 — QUANTITY CONTROLS */

    function getQuantity() {

        const number =
            Math.floor(Number(quantity.value));

        if (!Number.isFinite(number)) {
            return 1;
        }

        return Math.max(
            1,
            Math.min(10, number)
        );
    }

    function updateQuantity(value) {

        quantity.value = Math.max(
            1,
            Math.min(10, value)
        );

        $("quantity-minus").disabled =
            !currentProduct.inStock ||
            Number(quantity.value) <= 1;

        $("quantity-plus").disabled =
            !currentProduct.inStock ||
            Number(quantity.value) >= 10;
    }

    function initQuantityControls() {

        $("quantity-minus")
            .addEventListener("click", () => {

                updateQuantity(
                    getQuantity() - 1
                );
            });

        $("quantity-plus")
            .addEventListener("click", () => {

                updateQuantity(
                    getQuantity() + 1
                );
            });

        quantity.addEventListener("change", () => {

            updateQuantity(getQuantity());
        });

        updateQuantity(1);
    }


    /* 12 — PURCHASE ACTIONS */

    function initPurchaseActions(product) {

        $("product-add-cart")
            .addEventListener("click", () => {

                if (!product.inStock) return;

                updateQuantity(getQuantity());

                Astrix.addToCart(
                    product.id,
                    getQuantity()
                );
            });

        $("product-buy-now")
            .addEventListener("click", async () => {

                if (!product.inStock) return;

                updateQuantity(getQuantity());

                const result = await Astrix.addToCart(
                    product.id,
                    getQuantity()
                );

                if (result !== false) {

                    window.location.href = "cart.html";
                }
            });
    }


    /* 13 — WISHLIST AND COMPARISON */

    function initProductActions(product) {

        const wishlistButton =
            $("product-wishlist");

        const compareButton =
            $("product-compare");

        /*
           Use the shared action system from main.js.
           This avoids duplicating cart, wishlist and
           comparison storage logic.
        */

        wishlistButton.dataset.action = "wishlist";

        wishlistButton.dataset.id = product.id;

        wishlistButton.dataset.category =
            product.category;

        compareButton.dataset.action = "compare";

        compareButton.dataset.id = product.id;

        compareButton.dataset.category =
            product.category;

        Astrix.syncProductButtons();
    }


    /* 14 — INFORMATION TABS */

    function initTabs() {

        const tabs = [

            ...document.querySelectorAll(
                "#product-tabs [data-tab]"
            )

        ];

        function activateTab(selectedTab, focus = false) {

            tabs.forEach(tab => {

                const active = tab === selectedTab;

                tab.classList.toggle(
                    "active",
                    active
                );

                tab.setAttribute(
                    "aria-selected",
                    String(active)
                );

                tab.tabIndex = active ? 0 : -1;

                const panel = document.getElementById(
                    `panel-${tab.dataset.tab}`
                );

                if (panel) {

                    panel.hidden = !active;
                }
            });

            if (focus) {

                selectedTab.focus();
            }
        }

        tabs.forEach((tab, index) => {

            tab.addEventListener("click", () => {

                activateTab(tab);
            });

            tab.addEventListener("keydown", event => {

                let nextIndex = index;

                switch (event.key) {

                    case "ArrowRight":

                        nextIndex =
                            (index + 1) % tabs.length;

                        break;

                    case "ArrowLeft":

                        nextIndex =
                            (index - 1 + tabs.length) %
                            tabs.length;

                        break;

                    case "Home":

                        nextIndex = 0;

                        break;

                    case "End":

                        nextIndex = tabs.length - 1;

                        break;

                    default:

                        return;
                }

                event.preventDefault();

                activateTab(
                    tabs[nextIndex],
                    true
                );
            });
        });

        if (tabs.length > 0) {

            activateTab(tabs[0]);
        }
    }


    /* 15 — RELATED PRODUCTS */

    function renderRelatedProducts(product) {

        const related = Astrix.getProducts()

            .filter(item =>

                item.id !== product.id &&
                item.category === product.category

            )

            .sort((a, b) => {

                /* Prioritise available products */

                if (
                    Boolean(a.inStock) !==
                    Boolean(b.inStock)
                ) {

                    return Number(b.inStock) -
                        Number(a.inStock);
                }

                /* Prioritise similar prices */

                return Math.abs(
                    a.price - product.price
                ) - Math.abs(
                    b.price - product.price
                );
            })

            .slice(0, 4);

        if (related.length === 0) {

            $("related-products-section").hidden = true;

            return;
        }

        $("related-products-link").href =
            getCatalogueLink(product);

        $("related-products").innerHTML =

            related.map(
                item => Astrix.productCard(item)
            ).join("");

        Astrix.syncProductButtons();
    }


    /* 16 — LOAD PRODUCT */

    try {

        await Astrix.loadProducts();

        const productId =
            Astrix.getParameter("id");

        if (!productId) {

            showError(
                "No product has been selected. Please choose a product from our catalogue."
            );

            return;
        }

        currentProduct = Astrix.getProducts()

            .find(product =>

                String(product.id).toLowerCase() ===
                String(productId).toLowerCase()
            );

        if (!currentProduct) {

            showError(
                "The requested product could not be found in our catalogue."
            );

            return;
        }


        /* RENDER ALL PRODUCT SECTIONS */

        renderBreadcrumb(currentProduct);

        renderGallery(currentProduct);

        renderInformation(currentProduct);

        renderKeySpecifications(currentProduct);

        renderSpecifications(currentProduct);

        renderColour(currentProduct);

        renderOverview(currentProduct);

        renderRelatedProducts(currentProduct);


        /* ACTIVATE INTERACTIVE FEATURES */

        initQuantityControls();

        initPurchaseActions(currentProduct);

        initProductActions(currentProduct);

        initTabs();


        /* DISPLAY COMPLETED PRODUCT PAGE */

        loading.hidden = true;

        errorSection.hidden = true;

        content.hidden = false;

    } catch (error) {

        console.error(
            "Unable to load product details:",
            error
        );

        showError(
            "We could not load the product details. Please return to the catalogue and try again."
        );
    }
}


/* 17 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initProductPage
    );

} else {

    initProductPage();
}


/* END OF ASTRIX PRODUCT DETAILS JAVASCRIPT */
