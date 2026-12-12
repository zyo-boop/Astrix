
/* ==================================================
   ASTRIX — SHARED JAVASCRIPT
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

const Astrix = (() => {

    /* 01 — CONFIGURATION */

    const config = {
        currency: "MYR",
        locale: "en-MY",
        database: "data/products.json",
        maxCompare: 3,
        maxQuantity: 99,
        storage: {
            cart: "astrixCart",
            wishlist: "astrixWishlist",
            compare: "astrixCompare",
            order: "astrixOrder"
        }
    };

    const categories = {
        "gaming-pcs": "Gaming PCs",
        cpu: "Processors",
        gpu: "Graphics Cards",
        motherboard: "Motherboards",
        ram: "Memory (RAM)",
        storage: "Storage",
        psu: "Power Supplies",
        case: "PC Cases",
        cooling: "Cooling",
        monitors: "Monitors",
        keyboards: "Keyboards",
        mice: "Gaming Mice",
        headsets: "Headsets",
        mousepads: "Mousepads",
        controllers: "Controllers"
    };

    const componentCategories = [
        "cpu", "gpu", "motherboard", "ram",
        "storage", "psu", "case", "cooling"
    ];

    const peripheralCategories = [
        "monitors", "keyboards", "mice",
        "headsets", "mousepads", "controllers"
    ];

    let products = [];
    let databasePromise = null;


    /* 02 — GENERAL UTILITIES */

    function money(amount) {
        return new Intl.NumberFormat(config.locale, {
            style: "currency",
            currency: config.currency,
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);
    }

    function escapeHTML(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function icon(name, extraClass = "") {
        return `
            <svg class="icon ${escapeHTML(extraClass)}"
                 aria-hidden="true">
                <use href="assets/icons/icons.svg#${escapeHTML(name)}"></use>
            </svg>
        `;
    }

    function getParameter(name) {
        return new URLSearchParams(
            window.location.search
        ).get(name);
    }

    function categoryName(category) {
        return categories[category] || category;
    }

    function categoryPage(category) {

        if (category === "gaming-pcs") {
            return "gaming-pcs.html";
        }

        if (componentCategories.includes(category)) {
            return "components.html?category=" +
                encodeURIComponent(category);
        }

        if (peripheralCategories.includes(category)) {
            return "peripherals.html?category=" +
                encodeURIComponent(category);
        }

        return "index.html";
    }

    function productURL(id) {
        return "product.html?id=" + encodeURIComponent(id);
    }

    function formatKey(key) {

        const labels = {
            cpu: "Processor",
            gpu: "Graphics Card",
            ram: "Memory",
            psu: "Power Supply",
            rgb: "RGB Lighting",
            dpi: "DPI",
            tdp: "TDP",
            vram: "Graphics Memory",
            rpm: "RPM",
            memoryType: "Memory Type",
            maxGPULength: "Maximum GPU Length",
            maxCoolerHeight: "Maximum Cooler Height",
            maxRadiatorSize: "Maximum Radiator Size",
            recommendedPSU: "Recommended PSU",
            pcCompatible: "PC Compatible"
        };

        if (labels[key]) {
            return labels[key];
        }

        return key
            .replace(/([a-z])([A-Z])/g, "$1 $2")
            .replace(/^./, char => char.toUpperCase());
    }

    function formatValue(key, value) {

        if (typeof value === "boolean") {
            return value ? "Yes" : "No";
        }

        if (Array.isArray(value)) {
            return value.join(", ");
        }

        const units = {
            tdp: " W",
            wattage: " W",
            recommendedPSU: " W",
            vram: " GB",
            capacity: " GB",
            speed: " MT/s",
            readSpeed: " MB/s",
            fanSize: " mm",
            height: " mm",
            radiatorSize: " mm",
            maxGPULength: " mm",
            maxCoolerHeight: " mm",
            maxRadiatorSize: " mm",
            refreshRate: " Hz",
            screenSize: '"',
            driverSize: " mm",
            dpi: " DPI",
            rpm: " RPM"
        };

        if (typeof value === "number" && units[key]) {
            return value + units[key];
        }

        return String(value ?? "Not specified");
    }


    /* 03 — PRODUCT DATABASE */

    async function loadProducts() {

        if (databasePromise) {
            return databasePromise;
        }

        databasePromise = (async () => {

            const response = await fetch(config.database);

            if (!response.ok) {
                throw new Error(
                    "Unable to load the product database."
                );
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error("Invalid product database.");
            }

            products = data;

            return products;

        })().catch(error => {

            databasePromise = null;

            console.error(
                "Astrix database error:",
                error
            );

            throw error;
        });

        return databasePromise;
    }

    function getProducts() {
        return products.slice();
    }

    function getProduct(id) {
        return products.find(product => product.id === id);
    }

    function getByCategory(category) {
        return products.filter(
            product => product.category === category
        );
    }

    function searchProducts(query) {

        const words = String(query)
            .toLowerCase()
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        if (!words.length) {
            return [];
        }

        return products.filter(product => {

            const searchable = [
                product.id,
                product.name,
                product.brand,
                product.color,
                product.series,
                categoryName(product.category),
                product.description,
                ...Object.values(
                    product.specifications || {}
                )
            ].join(" ").toLowerCase();

            return words.every(
                word => searchable.includes(word)
            );
        });
    }


    /* 04 — LOCAL STORAGE */

    function readStorage(key, fallback = []) {

        try {

            const value = localStorage.getItem(key);

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch (error) {

            console.warn("Storage read failed:", error);

            return fallback;
        }
    }

    function writeStorage(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.error("Storage write failed:", error);

            notify(
                "Browser storage is unavailable.",
                "error"
            );

            return false;
        }
    }

    function readArray(key) {

        const value = readStorage(key, []);

        return Array.isArray(value) ? value : [];
    }

    function emitChange(type) {

        updateHeaderCounts();
        syncProductButtons();

        document.dispatchEvent(
            new CustomEvent("astrix:" + type)
        );
    }


    /* 05 — SHOPPING CART */

    function getCart() {

        return readArray(config.storage.cart)
            .filter(item =>
                item &&
                typeof item.id === "string" &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0 &&
                item.quantity <= config.maxQuantity
            );
    }

    function saveCart(cart) {

        if (!writeStorage(config.storage.cart, cart)) {
            return false;
        }

        emitChange("cart");

        return true;
    }

    function addToCart(id, quantity = 1) {

        const product = getProduct(id);

        if (!product || !product.inStock) {

            notify(
                "This product is currently unavailable.",
                "error"
            );

            return false;
        }

        quantity = Math.floor(Number(quantity));

        if (!Number.isFinite(quantity) || quantity < 1) {
            quantity = 1;
        }

        const cart = getCart();

        const existing = cart.find(
            item => item.id === id &&
                item.type === "product"
        );

        if (existing) {

            existing.quantity = Math.min(
                existing.quantity + quantity,
                config.maxQuantity
            );

        } else {

            cart.push({
                id: product.id,
                type: "product",
                quantity: Math.min(
                    quantity,
                    config.maxQuantity
                )
            });
        }

        if (!saveCart(cart)) {
            return false;
        }

        notify(
            product.name + " added to your cart.",
            "success"
        );

        return true;
    }

    function addBuildToCart(componentIds) {

        if (!Array.isArray(componentIds)) {
            return false;
        }

        const selected = componentIds.map(getProduct);

        const valid =
            selected.length === componentCategories.length &&
            selected.every(Boolean) &&
            selected.every(product => product.inStock) &&
            componentCategories.every(category =>
                selected.filter(
                    product => product.category === category
                ).length === 1
            );

        if (!valid) {

            notify(
                "Please complete all eight component selections.",
                "warning"
            );

            return false;
        }

        const cart = getCart();

        const id = "BUILD-" +
            Date.now() + "-" +
            Math.random().toString(36).slice(2, 8);

        cart.push({
            id: id,
            type: "custom-build",
            name: "ASTRIX Custom Gaming PC",
            componentIds: componentIds.slice(),
            quantity: 1
        });

        if (!saveCart(cart)) {
            return false;
        }

        notify(
            "Your custom PC has been added to the cart.",
            "success"
        );

        return true;
    }

    function updateQuantity(id, quantity) {

        quantity = Math.floor(Number(quantity));

        if (!Number.isFinite(quantity)) {
            return false;
        }

        if (quantity < 1) {
            return removeFromCart(id);
        }

        const cart = getCart();

        const item = cart.find(item => item.id === id);

        if (!item) {
            return false;
        }

        item.quantity = Math.min(
            quantity,
            config.maxQuantity
        );

        return saveCart(cart);
    }

    function removeFromCart(id) {

        const cart = getCart().filter(
            item => item.id !== id
        );

        if (!saveCart(cart)) {
            return false;
        }

        notify("Item removed from cart.");

        return true;
    }

    function clearCart() {
        return saveCart([]);
    }

    function resolveCartItem(item) {

        if (item.type === "custom-build") {

            if (!Array.isArray(item.componentIds)) {
                return null;
            }

            const selected = item.componentIds.map(
                getProduct
            );

            if (selected.some(product => !product)) {
                return null;
            }

            const price = selected.reduce(
                (total, product) => total + product.price,
                0
            );

            const pcCase = selected.find(
                product => product.category === "case"
            );

            return {
                ...item,
                name: "ASTRIX Custom Gaming PC",
                image: pcCase ? pcCase.image : "",
                components: selected,
                price: price,
                available: selected.every(
                    product => product.inStock
                ),
                total: price * item.quantity
            };
        }

        const product = getProduct(item.id);

        if (!product) {
            return null;
        }

        return {
            ...item,
            name: product.name,
            image: product.image,
            price: product.price,
            available: product.inStock,
            product: product,
            total: product.price * item.quantity
        };
    }

    function getCartDetails() {

        return getCart()
            .map(resolveCartItem)
            .filter(Boolean);
    }

    function cartSubtotal() {

        return getCartDetails().reduce(
            (total, item) => total + item.total,
            0
        );
    }

    function cartCount() {

        return getCart().reduce(
            (total, item) => total + item.quantity,
            0
        );
    }


    /* 06 — WISHLIST */

    function getWishlist() {

        return [...new Set(
            readArray(config.storage.wishlist)
                .filter(id => typeof id === "string")
        )];
    }

    function isWishlisted(id) {
        return getWishlist().includes(id);
    }

    function toggleWishlist(id) {

        const product = getProduct(id);

        if (!product) {
            return false;
        }

        let wishlist = getWishlist();

        const removing = wishlist.includes(id);

        if (removing) {

            wishlist = wishlist.filter(
                item => item !== id
            );

        } else {

            wishlist.push(id);
        }

        if (!writeStorage(
            config.storage.wishlist,
            wishlist
        )) {
            return false;
        }

        emitChange("wishlist");

        notify(
            removing
                ? "Removed from your wishlist."
                : "Added to your wishlist.",
            removing ? "info" : "success"
        );

        return true;
    }

    function clearWishlist() {

        if (!writeStorage(
            config.storage.wishlist,
            []
        )) {
            return false;
        }

        emitChange("wishlist");

        notify("Wishlist cleared.");

        return true;
    }


    /* 07 — PRODUCT COMPARISON */

    function getCompare() {

        return [...new Set(
            readArray(config.storage.compare)
                .filter(id => typeof id === "string")
        )].slice(0, config.maxCompare);
    }

    function isCompared(id) {
        return getCompare().includes(id);
    }

    function toggleCompare(id) {

        const product = getProduct(id);

        if (!product) {
            return false;
        }

        let comparison = getCompare().filter(
            item => Boolean(getProduct(item))
        );

        const removing = comparison.includes(id);

        if (removing) {

            comparison = comparison.filter(
                item => item !== id
            );

        } else {

            if (comparison.length >= config.maxCompare) {

                notify(
                    "You can compare up to three products.",
                    "warning"
                );

                return false;
            }

            if (comparison.length > 0) {

                const first = getProduct(comparison[0]);

                if (first.category !== product.category) {

                    notify(
                        "Please compare products from the same category.",
                        "warning"
                    );

                    return false;
                }
            }

            comparison.push(id);
        }

        if (!writeStorage(
            config.storage.compare,
            comparison
        )) {
            return false;
        }

        emitChange("compare");

        notify(
            removing
                ? "Product removed from comparison."
                : "Product added to comparison.",
            removing ? "info" : "success"
        );

        return true;
    }

    function clearCompare() {

        if (!writeStorage(
            config.storage.compare,
            []
        )) {
            return false;
        }

        emitChange("compare");

        return true;
    }


    /* 08 — HEADER COUNTERS */

    function updateHeaderCounts() {

        const counts = {
            cart: cartCount(),
            wishlist: getWishlist().length,
            compare: getCompare().length
        };

        Object.entries(counts).forEach(
            ([name, count]) => {

                document.querySelectorAll(
                    `[data-count="${name}"]`
                ).forEach(element => {

                    element.textContent =
                        count > 99 ? "99+" : count;

                    element.hidden = count === 0;
                });
            }
        );
    }

    function syncProductButtons() {

        document.querySelectorAll(
            '[data-action="wishlist"]'
        ).forEach(button => {

            const active = isWishlisted(
                button.dataset.id
            );

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );
        });

        document.querySelectorAll(
            '[data-action="compare"]'
        ).forEach(button => {

            const active = isCompared(
                button.dataset.id
            );

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );
        });
    }


    /* 09 — TOAST NOTIFICATIONS */

    function notify(message, type = "info") {

        let container = document.querySelector(
            ".toast-container"
        );

        if (!container) {

            container = document.createElement("div");

            container.className = "toast-container";

            container.setAttribute(
                "aria-live",
                "polite"
            );

            document.body.appendChild(container);
        }

        const icons = {
            success: "check-circle",
            error: "triangle-alert",
            warning: "triangle-alert",
            info: "info"
        };

        const toast = document.createElement("div");

        toast.className = "toast " + type;

        toast.innerHTML = `
            ${icon(icons[type] || "info")}

            <span class="toast-message">
                ${escapeHTML(message)}
            </span>

            <button class="icon-btn"
                    type="button"
                    aria-label="Dismiss notification">
                ${icon("x", "icon-sm")}
            </button>
        `;

        toast.querySelector("button")
            .addEventListener("click", () => {

                toast.remove();
            });

        container.appendChild(toast);

        while (container.children.length > 4) {
            container.firstElementChild.remove();
        }

        setTimeout(() => {
            toast.remove();
        }, 4500);
    }


    /* 10 — PRODUCT CARD SPECIFICATIONS */

    function cardSpecs(product) {

        const specs = product.specifications || {};

        const keys = {

            "gaming-pcs": [
                "cpu", "gpu", "ram", "storage"
            ],

            cpu: [
                "socket", "cores", "threads", "boostClock"
            ],

            gpu: [
                "chipset", "vram", "memoryType"
            ],

            motherboard: [
                "socket", "chipset",
                "memoryType", "formFactor"
            ],

            ram: [
                "capacity", "memoryType",
                "speed", "latency"
            ],

            storage: [
                "capacity", "type",
                "interface", "readSpeed"
            ],

            psu: [
                "wattage", "efficiency", "modularity"
            ],

            case: [
                "formFactor", "maxGPULength",
                "maxRadiatorSize"
            ],

            cooling: [
                "type", "fanSize",
                "radiatorSize", "height"
            ],

            monitors: [
                "screenSize", "resolution",
                "refreshRate", "panel"
            ],

            keyboards: [
                "layout", "type", "connectivity"
            ],

            mice: [
                "dpi", "connectivity", "rgb"
            ],

            headsets: [
                "connectivity", "driverSize", "rgb"
            ],

            mousepads: [
                "dimensions", "surface", "rgb"
            ],

            controllers: [
                "connectivity", "vibration",
                "backButtons"
            ]
        };

        return (keys[product.category] || [])
            .filter(key => specs[key] !== undefined)
            .map(key => {

                return `
                    <li>
                        ${escapeHTML(formatKey(key))}:
                        ${escapeHTML(
                            formatValue(key, specs[key])
                        )}
                    </li>
                `;
            }).join("");
    }


    /* 11 — REUSABLE PRODUCT CARDS */

    function productCard(product) {

        const id = escapeHTML(product.id);

        const url = escapeHTML(
            productURL(product.id)
        );

        const wished = isWishlisted(product.id);

        const compared = isCompared(product.id);

        return `
            <article class="product-card"
                     data-category="${escapeHTML(product.category)}">

                <div class="product-badges">

                    ${product.series ? `
                        <span class="badge badge-primary">
                            ${escapeHTML(product.series)}
                        </span>
                    ` : ""}

                    ${product.specialEdition ? `
                        <span class="badge badge-special">
                            Special Edition
                        </span>
                    ` : ""}

                    ${!product.inStock ? `
                        <span class="badge badge-danger">
                            Out of Stock
                        </span>
                    ` : ""}

                </div>

                <a class="product-image" href="${url}">

                    <img
                        src="${escapeHTML(product.image)}"
                        alt="${escapeHTML(product.name)}"
                        loading="lazy"
                        data-product-image
                    >

                </a>

                <div class="product-card-body">

                    <span class="product-brand">
                        ${escapeHTML(product.brand)}
                    </span>

                    <h3 class="product-name">
                        <a href="${url}">
                            ${escapeHTML(product.name)}
                        </a>
                    </h3>

                    <ul class="product-specs">
                        ${cardSpecs(product)}
                    </ul>

                    <div class="product-price">
                        ${money(product.price)}
                    </div>

                    <div class="product-actions">

                        <button
                            class="btn btn-primary"
                            type="button"
                            data-action="cart"
                            data-id="${id}"
                            ${product.inStock ? "" : "disabled"}>

                            ${icon("shopping-cart", "icon-sm")}

                            Add to Cart

                        </button>

                        <button
                            class="icon-btn ${wished ? "active" : ""}"
                            type="button"
                            data-action="wishlist"
                            data-id="${id}"
                            aria-label="Toggle wishlist"
                            aria-pressed="${wished}"
                            title="Wishlist">

                            ${icon("heart", "icon-sm")}

                        </button>

                        <button
                            class="icon-btn ${compared ? "active" : ""}"
                            type="button"
                            data-action="compare"
                            data-id="${id}"
                            aria-label="Toggle comparison"
                            aria-pressed="${compared}"
                            title="Compare">

                            ${icon("arrow-left-right", "icon-sm")}

                        </button>

                    </div>

                </div>

            </article>
        `;
    }


    /* 12 — EMPTY AND LOADING STATES */

    function emptyState(
        heading,
        description,
        link = "",
        linkText = "",
        iconName = "package-check"
    ) {

        return `
            <div class="empty-state">

                ${icon(iconName)}

                <h2>${escapeHTML(heading)}</h2>

                <p>${escapeHTML(description)}</p>

                ${link ? `
                    <a class="btn btn-primary"
                       href="${escapeHTML(link)}">
                        ${escapeHTML(linkText)}
                        ${icon("arrow-right", "icon-sm")}
                    </a>
                ` : ""}

            </div>
        `;
    }

    function loadingState(
        message = "Loading products..."
    ) {

        return `
            <div class="loading-state"
                 role="status">

                <div class="spinner"
                     aria-hidden="true"></div>

                <span>${escapeHTML(message)}</span>

            </div>
        `;
    }

    function errorState() {

        return emptyState(
            "Something went wrong",
            "The product database could not be loaded. Please refresh the page or open the website through a local web server.",
            "",
            "",
            "triangle-alert"
        );
    }


    /* 13 — SHARED HEADER */

    function renderHeader() {

        const target = document.getElementById(
            "site-header"
        );

        if (!target) {
            return;
        }

        const page = window.location.pathname
            .split("/")
            .pop() || "index.html";

        const navigation = [
            ["index.html", "Home"],
            ["gaming-pcs.html", "Gaming PCs"],
            ["components.html", "Components"],
            ["peripherals.html", "Peripherals"],
            ["pc-builder.html", "Build Your PC"],
            ["about.html", "About Us"],
            ["support.html", "Support"]
        ];

        target.innerHTML = `

            <div class="announcement-bar">
                <p>
                    Nationwide Delivery Across Malaysia
                    &nbsp; | &nbsp;
                    Built for Every Gamer
                </p>
            </div>

            <header class="site-header">

                <div class="container header-inner">

                    <a class="site-logo"
                       href="index.html"
                       aria-label="Astrix homepage">

                        <img
                            src="assets/logos/logo-primary.svg"
                            alt="Astrix"
                        >

                    </a>

                    <nav class="main-nav"
                         id="main-nav"
                         aria-label="Main navigation">

                        ${navigation.map(([href, label]) => `

                            <a href="${href}"
                               ${page === href
                                    ? 'class="active" aria-current="page"'
                                    : ""}>

                                ${label}

                            </a>

                        `).join("")}

                    </nav>

                    <div class="header-actions">

                        <button
                            class="icon-btn"
                            id="search-toggle"
                            type="button"
                            aria-label="Search products"
                            aria-controls="search-panel"
                            aria-expanded="false">

                            ${icon("search")}

                        </button>

                        <a class="icon-btn"
                           href="compare.html"
                           aria-label="Compare products"
                           title="Compare">

                            ${icon("arrow-left-right")}

                            <span class="action-count"
                                  data-count="compare"
                                  hidden>0</span>

                        </a>

                        <a class="icon-btn"
                           href="wishlist.html"
                           aria-label="Wishlist"
                           title="Wishlist">

                            ${icon("heart")}

                            <span class="action-count"
                                  data-count="wishlist"
                                  hidden>0</span>

                        </a>

                        <a class="icon-btn"
                           href="cart.html"
                           aria-label="Shopping cart"
                           title="Shopping Cart">

                            ${icon("shopping-cart")}

                            <span class="action-count"
                                  data-count="cart"
                                  hidden>0</span>

                        </a>

                        <button
                            class="icon-btn mobile-menu-btn"
                            id="mobile-menu-toggle"
                            type="button"
                            aria-label="Toggle navigation"
                            aria-controls="main-nav"
                            aria-expanded="false">

                            ${icon("menu")}

                        </button>

                    </div>

                </div>

                <div class="search-panel"
                     id="search-panel"
                     hidden>

                    <div class="container">

                        <div class="search-field">

                            ${icon("search")}

                            <input
                                type="search"
                                id="global-search"
                                placeholder="Search products, brands or models..."
                                aria-label="Search product catalogue"
                                autocomplete="off"
                            >

                            <button
                                class="icon-btn"
                                id="search-close"
                                type="button"
                                aria-label="Close search">

                                ${icon("x")}

                            </button>

                        </div>

                        <div class="search-results"
                             id="global-search-results"
                             aria-live="polite">

                            <p class="text-muted">
                                Discover your next upgrade.
                            </p>

                        </div>

                    </div>

                </div>

            </header>
        `;

        /*
           Keep the shared header wrapper sticky.
           This avoids the sticky header being confined
           to a short parent container.
        */

        target.style.position = "sticky";
        target.style.top = "0";
        target.style.zIndex = "1000";
    }


    /* 14 — SHARED FOOTER */

    function renderFooter() {

        const target = document.getElementById(
            "site-footer"
        );

        if (!target) {
            return;
        }

        target.innerHTML = `

            <footer class="site-footer">

                <div class="container footer-main">

                    <div class="footer-brand">

                        <a href="index.html">

                            <img
                                src="assets/logos/logo-primary.svg"
                                alt="Astrix"
                            >

                        </a>

                        <p>
                            A Sarawak-born gaming PC and
                            hardware retailer dedicated to
                            performance, innovation and
                            personalised computing solutions.
                        </p>

                        <span class="eyebrow">
                            Unleash Your Performance.
                        </span>

                    </div>

                    <div class="footer-column">

                        <h3>Shop</h3>

                        <ul class="footer-links">

                            <li>
                                <a href="gaming-pcs.html">
                                    Gaming PCs
                                </a>
                            </li>

                            <li>
                                <a href="components.html">
                                    PC Components
                                </a>
                            </li>

                            <li>
                                <a href="peripherals.html">
                                    Gaming Peripherals
                                </a>
                            </li>

                            <li>
                                <a href="pc-builder.html">
                                    Custom PC Builder
                                </a>
                            </li>

                            <li>
                                <a href="pc-finder.html">
                                    Find My PC
                                </a>
                            </li>

                        </ul>

                    </div>

                    <div class="footer-column">

                        <h3>Customer Care</h3>

                        <ul class="footer-links">

                            <li>
                                <a href="about.html">
                                    About Astrix
                                </a>
                            </li>

                            <li>
                                <a href="support.html">
                                    Support &amp; Services
                                </a>
                            </li>

                            <li>
                                <a href="support.html#warranty">
                                    Warranty
                                </a>
                            </li>

                            <li>
                                <a href="support.html#delivery">
                                    Delivery Information
                                </a>
                            </li>

                            <li>
                                <a href="support.html#faq">
                                    Frequently Asked Questions
                                </a>
                            </li>

                            <li>
                                <a href="contact.html">
                                    Contact Us
                                </a>
                            </li>

                        </ul>

                    </div>

                    <div class="footer-column">

                        <h3>Get in Touch</h3>

                        <div class="footer-contact">

                            ${icon("map-pin")}

                            <span>
                                Kuching, Sarawak, Malaysia
                            </span>

                        </div>

                        <div class="footer-contact">

                            ${icon("mail")}

                            <span>
                                support@astrix.example
                            </span>

                        </div>

                        <div class="footer-contact">

                            ${icon("info")}

                            <span>
                                Monday – Saturday<br>
                                10:00 AM – 7:00 PM
                            </span>

                        </div>

                    </div>

                </div>

                <div class="container footer-bottom">

                    <p>
                        &copy; 2026 Astrix.
                        All rights reserved.
                    </p>

                    <p>
                        Designed for IMD318
                        &mdash; Corporate Website Project
                    </p>

                </div>

                <div class="footer-disclaimer">

                    <div class="container">

                        Astrix is a fictional company created
                        for academic purposes. All prices,
                        stock information, services and
                        transactions are simulated.
                        Product trademarks belong to their
                        respective owners. No commercial
                        affiliation is implied.

                    </div>

                </div>

            </footer>
        `;
    }


    /* 15 — MOBILE NAVIGATION */

    function initNavigation() {

        const button = document.getElementById(
            "mobile-menu-toggle"
        );

        const nav = document.getElementById(
            "main-nav"
        );

        if (!button || !nav) {
            return;
        }

        function closeMenu() {

            nav.classList.remove("open");

            button.setAttribute(
                "aria-expanded",
                "false"
            );

            button.innerHTML = icon("menu");
        }

        button.addEventListener("click", () => {

            const open = nav.classList.toggle("open");

            button.setAttribute(
                "aria-expanded",
                String(open)
            );

            button.innerHTML = icon(
                open ? "x" : "menu"
            );

            if (open) {

                const panel = document.getElementById(
                    "search-panel"
                );

                const searchButton =
                    document.getElementById(
                        "search-toggle"
                    );

                if (panel) {
                    panel.hidden = true;
                }

                if (searchButton) {

                    searchButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );
                }
            }
        });

        nav.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", event => {

            if (
                !nav.contains(event.target) &&
                !button.contains(event.target)
            ) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                nav.classList.contains("open")
            ) {

                closeMenu();
                button.focus();
            }
        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 1024) {
                closeMenu();
            }
        });
    }


    /* 16 — GLOBAL PRODUCT SEARCH */

    function initSearch() {

        const toggle = document.getElementById(
            "search-toggle"
        );

        const panel = document.getElementById(
            "search-panel"
        );

        const close = document.getElementById(
            "search-close"
        );

        const input = document.getElementById(
            "global-search"
        );

        const results = document.getElementById(
            "global-search-results"
        );

        if (
            !toggle || !panel ||
            !close || !input || !results
        ) {
            return;
        }

        let timer;

        function closeSearch(restoreFocus = false) {

            panel.hidden = true;

            toggle.setAttribute(
                "aria-expanded",
                "false"
            );

            if (restoreFocus) {
                toggle.focus();
            }
        }

        function openSearch() {

            panel.hidden = false;

            toggle.setAttribute(
                "aria-expanded",
                "true"
            );

            const nav = document.getElementById(
                "main-nav"
            );

            const menu = document.getElementById(
                "mobile-menu-toggle"
            );

            if (nav) {
                nav.classList.remove("open");
            }

            if (menu) {

                menu.setAttribute(
                    "aria-expanded",
                    "false"
                );

                menu.innerHTML = icon("menu");
            }

            input.focus();
        }

        toggle.addEventListener("click", () => {

            if (panel.hidden) {
                openSearch();
            } else {
                closeSearch();
            }
        });

        close.addEventListener("click", () => {
            closeSearch(true);
        });

        async function performSearch() {

            const query = input.value.trim();

            if (!query) {

                results.innerHTML = `
                    <p class="text-muted">
                        Discover your next upgrade.
                    </p>
                `;

                return;
            }

            results.innerHTML = loadingState(
                "Searching..."
            );

            try {

                await loadProducts();

                if (query !== input.value.trim()) {
                    return;
                }

                const matches = searchProducts(query);

                if (!matches.length) {

                    results.innerHTML = `
                        <p class="text-muted">
                            No products found for
                            "${escapeHTML(query)}".
                        </p>
                    `;

                    return;
                }

                results.innerHTML = matches
                    .slice(0, 8)
                    .map(product => `

                        <a class="search-result"
                           href="${escapeHTML(productURL(product.id))}">

                            <img
                                src="${escapeHTML(product.image)}"
                                alt=""
                                data-product-image
                            >

                            <div class="full-width">

                                <strong>
                                    ${escapeHTML(product.name)}
                                </strong>

                                <div class="text-muted">
                                    ${escapeHTML(categoryName(product.category))}
                                </div>

                                <div class="text-primary">
                                    ${money(product.price)}
                                </div>

                            </div>

                            ${icon("arrow-right", "icon-sm")}

                        </a>

                    `).join("");

                if (matches.length > 8) {

                    results.insertAdjacentHTML(
                        "beforeend",
                        `
                            <p class="text-muted">
                                Showing 8 of ${matches.length}
                                matching products.
                                Refine your search for more
                                specific results.
                            </p>
                        `
                    );
                }

            } catch (error) {

                results.innerHTML = errorState();
            }
        }

        input.addEventListener("input", () => {

            clearTimeout(timer);

            timer = setTimeout(
                performSearch,
                200
            );
        });

        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                !panel.hidden
            ) {
                closeSearch(true);
            }
        });

        document.addEventListener("click", event => {

            if (
                !panel.hidden &&
                !panel.contains(event.target) &&
                !toggle.contains(event.target)
            ) {
                closeSearch();
            }
        });
    }


    /* 17 — SHARED PRODUCT ACTIONS */

    function initProductActions() {

        document.addEventListener(
            "click",
            async event => {

                const button = event.target.closest(
                    "[data-action][data-id]"
                );

                if (!button || button.disabled) {
                    return;
                }

                const action = button.dataset.action;

                const supported = [
                    "cart",
                    "wishlist",
                    "compare",
                    "remove-cart"
                ];

                if (!supported.includes(action)) {
                    return;
                }

                event.preventDefault();

                const id = button.dataset.id;

                try {

                    await loadProducts();

                    switch (action) {

                        case "cart": {

                            const quantityInput =
                                document.getElementById(
                                    "product-quantity"
                                );

                            const quantity =
                                button.dataset.quantitySource === "detail" &&
                                quantityInput
                                    ? quantityInput.value
                                    : 1;

                            addToCart(id, quantity);

                            break;
                        }

                        case "wishlist":

                            toggleWishlist(id);

                            break;

                        case "compare":

                            toggleCompare(id);

                            break;

                        case "remove-cart":

                            removeFromCart(id);

                            break;
                    }

                } catch (error) {

                    notify(
                        "Unable to complete this action.",
                        "error"
                    );
                }
            }
        );
    }


    /* 18 — IMAGE ERROR HANDLING */

    function initImageFallback() {

        document.addEventListener(
            "error",
            event => {

                const image = event.target;

                if (
                    image.tagName !== "IMG" ||
                    !image.hasAttribute(
                        "data-product-image"
                    ) ||
                    image.dataset.fallback === "true"
                ) {
                    return;
                }

                image.dataset.fallback = "true";

                const placeholder = `
                    <svg xmlns="http://www.w3.org/2000/svg"
                         width="600"
                         height="450"
                         viewBox="0 0 600 450">

                        <rect width="600"
                              height="450"
                              fill="#191922"/>

                        <rect x="235"
                              y="125"
                              width="130"
                              height="100"
                              rx="12"
                              fill="none"
                              stroke="#8B5CF6"
                              stroke-width="5"/>

                        <path d="M235 205 L275 165
                                 L305 195 L330 175
                                 L365 210"
                              fill="none"
                              stroke="#8B5CF6"
                              stroke-width="5"/>

                        <text x="300"
                              y="275"
                              text-anchor="middle"
                              fill="#C4B5FD"
                              font-family="Arial"
                              font-size="20">

                            ASTRIX

                        </text>

                        <text x="300"
                              y="305"
                              text-anchor="middle"
                              fill="#A1A1B5"
                              font-family="Arial"
                              font-size="14">

                            Image unavailable

                        </text>

                    </svg>
                `;

                image.src =
                    "data:image/svg+xml;charset=UTF-8," +
                    encodeURIComponent(placeholder);
            },
            true
        );
    }


    /* 19 — DELIVERY INFORMATION */

    function deliveryInfo(state) {

        const region = String(state)
            .trim()
            .toLowerCase();

        if (region === "sarawak") {

            return {
                region: "Sarawak",
                fee: 30,
                estimate: "3–7 working days"
            };
        }

        if (
            region === "sabah" ||
            region === "labuan" ||
            region === "w.p. labuan"
        ) {

            return {
                region: "Sabah & Labuan",
                fee: 50,
                estimate: "5–10 working days"
            };
        }

        const peninsular = [
            "johor",
            "kedah",
            "kelantan",
            "melaka",
            "negeri sembilan",
            "pahang",
            "penang",
            "pulau pinang",
            "perak",
            "perlis",
            "selangor",
            "terengganu",
            "kuala lumpur",
            "putrajaya",
            "w.p. kuala lumpur",
            "w.p. putrajaya"
        ];

        if (peninsular.includes(region)) {

            return {
                region: "Peninsular Malaysia",
                fee: 80,
                estimate: "5–10 working days"
            };
        }

        return null;
    }


    /* 20 — CROSS-TAB SYNCHRONISATION */

    function initStorageSync() {

        window.addEventListener("storage", event => {

            if (event.key === config.storage.cart) {
                emitChange("cart");
            }

            if (event.key === config.storage.wishlist) {
                emitChange("wishlist");
            }

            if (event.key === config.storage.compare) {
                emitChange("compare");
            }

            if (event.key === null) {

                emitChange("cart");
                emitChange("wishlist");
                emitChange("compare");
            }
        });
    }


    /* 21 — INITIALISATION */

    function init() {

        initImageFallback();

        renderHeader();
        renderFooter();

        initNavigation();
        initSearch();
        initProductActions();
        initStorageSync();

        updateHeaderCounts();
        syncProductButtons();
    }


    /* 22 — PUBLIC FUNCTIONS */

    return {

        config,
        categories,
        componentCategories,
        peripheralCategories,

        money,
        escapeHTML,
        icon,
        getParameter,
        categoryName,
        categoryPage,
        productURL,
        formatKey,
        formatValue,

        loadProducts,
        getProducts,
        getProduct,
        getByCategory,
        searchProducts,

        readStorage,
        writeStorage,

        getCart,
        addToCart,
        addBuildToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getCartDetails,
        cartSubtotal,
        cartCount,

        getWishlist,
        isWishlisted,
        toggleWishlist,
        clearWishlist,

        getCompare,
        isCompared,
        toggleCompare,
        clearCompare,

        updateHeaderCounts,
        syncProductButtons,
        notify,

        productCard,
        emptyState,
        loadingState,
        errorState,

        deliveryInfo,
        init
    };

})();


/* 23 — START APPLICATION */

window.Astrix = Astrix;

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        Astrix.init
    );

} else {

    Astrix.init();
}


/* END OF ASTRIX SHARED JAVASCRIPT */
