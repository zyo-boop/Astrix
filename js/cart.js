
/* ==================================================
   ASTRIX — SHOPPING CART
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initCart() {

    const $ = id => document.getElementById(id);

    const MAX_QUANTITY = 10;

    const CART_KEY = "astrixCart";

    let products = [];

    let cartItems = [];

    let updating = false;


    /* 01 — CATEGORY LABELS */

    const categoryLabels = {

        "gaming-pcs": "Gaming PC",

        cpu: "Processor",

        gpu: "Graphics Card",

        motherboard: "Motherboard",

        ram: "Memory",

        storage: "Storage",

        psu: "Power Supply",

        case: "PC Case",

        cooling: "Cooling Solution",

        monitors: "Monitor",

        keyboards: "Keyboard",

        mice: "Gaming Mouse",

        headsets: "Gaming Headset",

        mousepads: "Mousepad",

        controllers: "Controller"
    };


    /* 02 — HELPER FUNCTIONS */

    function escape(value) {

        return String(value ?? "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#39;");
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

    function getProduct(id) {

        return products.find(

            product => String(product.id) === String(id)

        );
    }

    function normaliseQuantity(value) {

        const quantity = Math.floor(Number(value));

        if (!Number.isFinite(quantity)) {

            return 1;
        }

        return Math.min(

            MAX_QUANTITY,

            Math.max(1, quantity)

        );
    }


    /* 03 — CART STORAGE */

    function readCart() {

        if (typeof Astrix.getCart === "function") {

            const cart = Astrix.getCart();

            if (!Array.isArray(cart)) {

                throw new Error("Invalid cart format.");
            }

            return cart;
        }

        const cart = JSON.parse(

            localStorage.getItem(CART_KEY) || "[]"

        );

        if (!Array.isArray(cart)) {

            throw new Error("Invalid cart format.");
        }

        return cart;
    }

    function saveCart(cart) {

        localStorage.setItem(

            CART_KEY,

            JSON.stringify(cart)

        );

        refreshSharedInterface();
    }

    function refreshSharedInterface() {

        if (typeof Astrix.updateCounters === "function") {

            Astrix.updateCounters();
        }

        if (typeof Astrix.updateHeaderCounts === "function") {

            Astrix.updateHeaderCounts();
        }

        if (typeof Astrix.updateBadges === "function") {

            Astrix.updateBadges();
        }

        if (typeof Astrix.syncProductButtons === "function") {

            Astrix.syncProductButtons();
        }
    }


    /* 04 — NORMALISE INDIVIDUAL PRODUCTS */

    function normaliseProduct(item, index) {

        const productId =

            item.productId ??

            item.id;

        const product = getProduct(productId);

        const quantity = normaliseQuantity(

            item.quantity ?? item.qty ?? 1

        );

        if (!product) {

            return {

                index,

                type: "product",

                id: productId,

                name: "Unavailable Product",

                brand: "ASTRIX",

                category: "unknown",

                image: "assets/logos/logo-symbol.svg",

                price: 0,

                quantity,

                available: false,

                missing: true
            };
        }

        return {

            index,

            type: "product",

            id: product.id,

            name: product.name,

            brand: product.brand || "ASTRIX",

            category: product.category,

            sku: product.sku || "",

            colour: product.color || product.colour || "",

            image: product.image ||

                "assets/logos/logo-symbol.svg",

            price: Number(product.price) || 0,

            quantity,

            available:

                Boolean(product.inStock) &&

                Number.isFinite(Number(product.price)) &&

                Number(product.price) >= 0,

            missing: false
        };
    }


    /* 05 — NORMALISE CUSTOM PC BUILDS */

    function normaliseBuild(item, index) {

        let componentIds =

            item.componentIds ||

            item.components ||

            [];

        if (!Array.isArray(componentIds)) {

            componentIds = Object.values(componentIds);
        }

        componentIds = componentIds.map(component => {

            if (typeof component === "object" && component) {

                return component.productId ?? component.id;
            }

            return component;
        });

        const components = componentIds.map(id => {

            const product = getProduct(id);

            if (!product) {

                return {

                    id,

                    name: "Unavailable Component",

                    category: "unknown",

                    price: 0,

                    inStock: false
                };
            }

            return product;
        });

        const requiredCategories = [

            "cpu",

            "gpu",

            "motherboard",

            "ram",

            "storage",

            "psu",

            "case",

            "cooling"
        ];

        const complete = requiredCategories.every(

            category => components.some(

                component =>

                    component.category === category ||

                    component.subcategory === category

            )

        );

        const totalPrice = components.reduce(

            (total, component) =>

                total + (Number(component.price) || 0),

            0
        );

        const available =

            complete &&

            components.every(

                component =>

                    Boolean(component.inStock) &&

                    Number.isFinite(Number(component.price)) &&

                    Number(component.price) >= 0

            );

        return {

            index,

            type: "custom-build",

            id: item.id || item.buildId || "",

            name: item.name || "ASTRIX Custom PC",

            brand: "ASTRIX",

            category: "custom-build",

            image: "assets/images/hero/promo-pc-builder.jpg",

            price: totalPrice,

            quantity: normaliseQuantity(

                item.quantity ?? item.qty ?? 1

            ),

            components,

            available,

            complete
        };
    }


    /* 06 — LOAD CART ITEMS */

    function loadCartItems() {

        const storedCart = readCart();

        cartItems = storedCart.map((item, index) => {

            if (

                item.type === "custom-build" ||

                item.type === "build" ||

                item.componentIds

            ) {

                return normaliseBuild(item, index);
            }

            return normaliseProduct(item, index);
        });
    }


    /* 07 — STATUS MESSAGES */

    function showStatus(message, type = "info") {

        const status = $("cart-status");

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

        $("cart-status").hidden = true;

        $("cart-status").innerHTML = "";
    }


    /* 08 — QUANTITY CONTROLS */

    function renderQuantityControls(item) {

        return `

            <div class="cart-quantity-control">

                <button
                    type="button"
                    data-cart-minus="${item.index}"
                    aria-label="Decrease quantity of ${escape(item.name)}"
                    ${item.quantity <= 1 ? "disabled" : ""}>

                    ${icon("minus")}

                </button>

                <input
                    type="number"
                    min="1"
                    max="${MAX_QUANTITY}"
                    step="1"
                    value="${item.quantity}"
                    data-cart-quantity="${item.index}"
                    aria-label="Quantity of ${escape(item.name)}"
                >

                <button
                    type="button"
                    data-cart-plus="${item.index}"
                    aria-label="Increase quantity of ${escape(item.name)}"
                    ${item.quantity >= MAX_QUANTITY ? "disabled" : ""}>

                    ${icon("plus")}

                </button>

            </div>
        `;
    }


    /* 09 — STOCK AVAILABILITY */

    function renderAvailability(item) {

        return `

            <p style="
                font-size: 13px;
                margin-top: 10px;
                color: ${item.available ? "#22C55E" : "#F87171"};
            ">

                ${item.available

                    ? "In Stock"

                    : "Currently Unavailable"

                }

            </p>
        `;
    }


    /* 10 — INDIVIDUAL PRODUCT CARD */

    function renderProductItem(item) {

        const productLink =

            `product.html?id=${encodeURIComponent(item.id)}`;

        const colour = Array.isArray(item.colour)

            ? item.colour.join(", ")

            : item.colour;

        return `

            <article class="cart-item">


                <!-- PRODUCT IMAGE -->

                <div>

                    ${item.missing

                        ? `

                            <img
                                class="cart-item-image"
                                src="${escape(item.image)}"
                                alt="Unavailable product"
                            >

                        `

                        : `

                            <a href="${productLink}">

                                <img
                                    class="cart-item-image"
                                    src="${escape(item.image)}"
                                    alt="${escape(item.name)}"
                                    loading="lazy"
                                    data-product-image
                                >

                            </a>

                        `
                    }

                </div>


                <!-- PRODUCT INFORMATION -->

                <div class="cart-item-details">

                    <span class="eyebrow">

                        ${escape(item.brand)}

                    </span>

                    <h3 class="cart-item-name">

                        ${item.missing

                            ? escape(item.name)

                            : `

                                <a href="${productLink}">

                                    ${escape(item.name)}

                                </a>

                            `
                        }

                    </h3>

                    <div class="cart-item-meta">

                        <div>

                            ${escape(

                                categoryLabels[item.category] ||

                                "Hardware Product"

                            )}

                        </div>

                        ${item.sku

                            ? `

                                <div>

                                    SKU: ${escape(item.sku)}

                                </div>

                            `

                            : ""
                        }

                        ${colour

                            ? `

                                <div>

                                    Colour: ${escape(colour)}

                                </div>

                            `

                            : ""
                        }

                    </div>

                    ${renderAvailability(item)}

                    <strong class="cart-item-price">

                        ${item.missing

                            ? "Price unavailable"

                            : escape(formatPrice(item.price))

                        }

                    </strong>


                    <!-- PRODUCT ACTIONS -->

                    <div class="cart-item-actions">

                        <div>

                            ${renderQuantityControls(item)}

                            <div style="margin-top: 10px;">

                                <button
                                    class="cart-remove-button"
                                    type="button"
                                    data-cart-remove="${item.index}">

                                    ${icon("trash-2")}

                                    Remove

                                </button>

                            </div>

                        </div>

                        <div class="cart-item-total">

                            <span>

                                Item Total

                            </span>

                            <strong>

                                ${item.missing

                                    ? "Unavailable"

                                    : escape(

                                        formatPrice(

                                            item.price * item.quantity

                                        )

                                    )

                                }

                            </strong>

                        </div>

                    </div>

                </div>

            </article>
        `;
    }


    /* 11 — CUSTOM BUILD COMPONENT LIST */

    function renderBuildComponents(components) {

        if (!components.length) {

            return `

                <p class="text-muted">

                    No component information available.

                </p>
            `;
        }

        return components.map(component => `

            <div class="cart-build-component-row">

                <div>

                    <span
                        class="text-muted"
                        style="
                            display: block;
                            font-size: 11px;
                            margin-bottom: 4px;
                        ">

                        ${escape(

                            categoryLabels[component.subcategory] ||

                            categoryLabels[component.category] ||

                            "Component"

                        )}

                    </span>

                    ${escape(component.name)}

                    ${!component.inStock

                        ? `

                            <span style="
                                display: block;
                                color: #F87171;
                                font-size: 12px;
                            ">

                                Unavailable

                            </span>

                        `

                        : ""
                    }

                </div>

                <strong>

                    ${escape(

                        formatPrice(

                            Number(component.price) || 0

                        )

                    )}

                </strong>

            </div>

        `).join("");
    }


    /* 12 — CUSTOM PC BUILD CARD */

    function renderBuildItem(item) {

        return `

            <article class="cart-item">


                <!-- BUILD IMAGE -->

                <div>

                    <img
                        class="cart-item-image"
                        src="${escape(item.image)}"
                        alt="Illustrative custom PC assembly"
                        loading="lazy"
                        style="object-fit: cover;"
                    >

                </div>


                <!-- BUILD INFORMATION -->

                <div class="cart-item-details">

                    <span class="eyebrow">

                        ASTRIX Custom Configuration

                    </span>

                    <h3 class="cart-item-name">

                        ${escape(item.name)}

                    </h3>

                    <div class="cart-item-meta">

                        Personalised Gaming PC

                        <br>

                        ${item.components.length} selected components

                    </div>

                    <p style="
                        font-size: 13px;
                        margin-top: 10px;
                        color: ${item.available ? "#22C55E" : "#F87171"};
                    ">

                        ${item.available

                            ? "Components Available"

                            : "Configuration Requires Review"

                        }

                    </p>

                    <strong class="cart-item-price">

                        ${escape(formatPrice(item.price))}

                    </strong>


                    <!-- EXPANDABLE COMPONENT LIST -->

                    <details class="cart-build-components">

                        <summary>

                            View Build Components

                        </summary>

                        <div class="cart-build-component-list">

                            ${renderBuildComponents(item.components)}

                        </div>

                    </details>


                    <!-- BUILD ACTIONS -->

                    <div class="cart-item-actions">

                        <div>

                            ${renderQuantityControls(item)}

                            <div style="margin-top: 10px;">

                                <button
                                    class="cart-remove-button"
                                    type="button"
                                    data-cart-remove="${item.index}">

                                    ${icon("trash-2")}

                                    Remove Build

                                </button>

                            </div>

                        </div>

                        <div class="cart-item-total">

                            <span>

                                Configuration Total

                            </span>

                            <strong>

                                ${escape(

                                    formatPrice(

                                        item.price * item.quantity

                                    )

                                )}

                            </strong>

                        </div>

                    </div>

                </div>

            </article>
        `;
    }


    /* 13 — RENDER CART ITEMS */

    function renderItems() {

        $("cart-items").innerHTML = cartItems.map(item => {

            if (item.type === "custom-build") {

                return renderBuildItem(item);
            }

            return renderProductItem(item);

        }).join("");
    }


    /* 14 — ORDER SUMMARY */

    function renderSummary() {

        const totalQuantity = cartItems.reduce(

            (total, item) =>

                total + item.quantity,

            0
        );

        const subtotal = cartItems.reduce(

            (total, item) =>

                total + item.price * item.quantity,

            0
        );

        const unavailable = cartItems.some(

            item => !item.available

        );

        const containsBuild = cartItems.some(

            item => item.type === "custom-build"

        );

        $("cart-item-count").textContent =

            `${totalQuantity} ${totalQuantity === 1

                ? "item"

                : "items"

            } in your shopping cart`;

        $("summary-item-count").textContent =

            totalQuantity;

        $("cart-subtotal").textContent =

            formatPrice(subtotal);

        $("cart-total").textContent =

            formatPrice(subtotal);

        $("cart-stock-warning").hidden =

            !unavailable;

        $("cart-build-notice").hidden =

            !containsBuild;

        const checkout = $("checkout-button");

        const canCheckout =

            cartItems.length > 0 &&

            !unavailable;

        checkout.setAttribute(

            "aria-disabled",

            String(!canCheckout)

        );

        checkout.classList.toggle(

            "disabled",

            !canCheckout

        );

        if (canCheckout) {

            checkout.href = "checkout.html";

            checkout.style.opacity = "1";

            checkout.style.cursor = "";

            checkout.removeAttribute("tabindex");

        } else {

            checkout.removeAttribute("href");

            checkout.style.opacity = "0.5";

            checkout.style.cursor = "not-allowed";

            checkout.setAttribute("tabindex", "-1");
        }
    }


    /* 15 — RECOMMENDED PERIPHERALS */

    function renderRecommendations() {

        const selectedIds = new Set();

        cartItems.forEach(item => {

            if (item.type === "custom-build") {

                item.components.forEach(component => {

                    selectedIds.add(component.id);

                });

            } else {

                selectedIds.add(item.id);
            }
        });

        const categories = [

            "monitors",

            "keyboards",

            "mice",

            "headsets"
        ];

        const recommendations = [];

        categories.forEach(category => {

            const product = products

                .filter(item =>

                    (

                        item.category === category ||

                        item.subcategory === category

                    ) &&

                    item.inStock &&

                    !selectedIds.has(item.id)

                )

                .sort((a, b) =>

                    Number(a.price) - Number(b.price)

                )[0];

            if (product) {

                recommendations.push(product);
            }
        });

        $("cart-recommendations-section").hidden =

            recommendations.length === 0;

        $("cart-recommendations").innerHTML =

            recommendations.map(product =>

                Astrix.productCard(product)

            ).join("");

        refreshSharedInterface();
    }


    /* 16 — RENDER COMPLETE CART */

    function renderCart() {

        loadCartItems();

        const hasItems = cartItems.length > 0;

        $("cart-loading").hidden = true;

        $("cart-error").hidden = true;

        $("cart-empty").hidden = hasItems;

        $("cart-interface").hidden = !hasItems;

        $("clear-cart").hidden = !hasItems;

        hideStatus();

        if (!hasItems) {

            $("cart-items").innerHTML = "";

            $("cart-item-count").textContent =

                "Your shopping cart is currently empty.";

            $("summary-item-count").textContent = "0";

            $("cart-subtotal").textContent =

                formatPrice(0);

            $("cart-total").textContent =

                formatPrice(0);

        } else {

            renderItems();

            renderSummary();
        }

        renderRecommendations();

        refreshSharedInterface();
    }


    /* 17 — UPDATE PRODUCT QUANTITY */

    function updateQuantity(index, value) {

        if (updating) return;

        const quantity = normaliseQuantity(value);

        updating = true;

        try {

            const cart = readCart();

            if (!cart[index]) {

                renderCart();

                return;
            }

            if (

                Object.prototype.hasOwnProperty.call(

                    cart[index],

                    "qty"

                )

            ) {

                cart[index].qty = quantity;
            }

            if (

                Object.prototype.hasOwnProperty.call(

                    cart[index],

                    "quantity"

                ) ||

                !Object.prototype.hasOwnProperty.call(

                    cart[index],

                    "qty"

                )

            ) {

                cart[index].quantity = quantity;
            }

            saveCart(cart);

            renderCart();

        } catch (error) {

            console.error(

                "Unable to update cart quantity:",

                error

            );

            showStatus(

                "Unable to update the quantity. Please try again.",

                "danger"

            );

        } finally {

            updating = false;
        }
    }


    /* 18 — REMOVE CART ITEM */

    function removeItem(index) {

        if (updating) return;

        const item = cartItems.find(

            product => product.index === index

        );

        if (!item) return;

        updating = true;

        try {

            const cart = readCart();

            if (!cart[index]) {

                renderCart();

                return;
            }

            cart.splice(index, 1);

            saveCart(cart);

            renderCart();

            if (cartItems.length > 0) {

                showStatus(

                    `${item.name} has been removed from your shopping cart.`,

                    "success"

                );
            }

        } catch (error) {

            console.error(

                "Unable to remove cart item:",

                error

            );

            showStatus(

                "Unable to remove the selected item. Please try again.",

                "danger"

            );

        } finally {

            updating = false;
        }
    }


    /* 19 — CLEAR SHOPPING CART */

    function clearCart() {

        if (updating) return;

        if (!cartItems.length) return;

        const confirmed = window.confirm(

            "Remove all products and custom PC builds from your shopping cart?"

        );

        if (!confirmed) return;

        updating = true;

        try {

            saveCart([]);

            renderCart();

        } catch (error) {

            console.error(

                "Unable to clear shopping cart:",

                error

            );

            showStatus(

                "Unable to clear your shopping cart. Please try again.",

                "danger"

            );

        } finally {

            updating = false;
        }
    }


    /* 20 — VALIDATE CHECKOUT ACCESS */

    function validateCheckout(event) {

        try {

            loadCartItems();

            if (

                !cartItems.length ||

                cartItems.some(item => !item.available)

            ) {

                event.preventDefault();

                renderCart();

                if (cartItems.length) {

                    showStatus(

                        "Please remove unavailable items before proceeding to checkout.",

                        "danger"

                    );
                }
            }

        } catch (error) {

            event.preventDefault();

            showStatus(

                "Your cart could not be verified. Please try again.",

                "danger"

            );
        }
    }


    /* 21 — REFRESH AFTER RECOMMENDATION ACTION */

    function refreshAfterProductAction(previousCart) {

        let attempts = 0;

        function checkCart() {

            try {

                const currentCart = JSON.stringify(

                    readCart()

                );

                if (currentCart !== previousCart) {

                    renderCart();

                    return;
                }

                attempts++;

                if (attempts < 20) {

                    window.setTimeout(checkCart, 100);
                }

            } catch (error) {

                console.error(

                    "Unable to refresh shopping cart:",

                    error

                );
            }
        }

        window.setTimeout(checkCart, 0);
    }


    /* 22 — EVENT LISTENERS */

    function initEvents() {


        /* QUANTITY BUTTONS AND ITEM REMOVAL */

        $("cart-items").addEventListener(

            "click",

            event => {

                const minusButton =

                    event.target.closest("[data-cart-minus]");

                const plusButton =

                    event.target.closest("[data-cart-plus]");

                const removeButton =

                    event.target.closest("[data-cart-remove]");

                if (minusButton) {

                    const index = Number(

                        minusButton.dataset.cartMinus

                    );

                    const item = cartItems.find(

                        product => product.index === index

                    );

                    if (item) {

                        updateQuantity(

                            index,

                            item.quantity - 1

                        );
                    }

                    return;
                }

                if (plusButton) {

                    const index = Number(

                        plusButton.dataset.cartPlus

                    );

                    const item = cartItems.find(

                        product => product.index === index

                    );

                    if (item) {

                        updateQuantity(

                            index,

                            item.quantity + 1

                        );
                    }

                    return;
                }

                if (removeButton) {

                    removeItem(

                        Number(removeButton.dataset.cartRemove)

                    );
                }
            }
        );


        /* MANUAL QUANTITY INPUT */

        $("cart-items").addEventListener(

            "change",

            event => {

                const input = event.target.closest(

                    "[data-cart-quantity]"

                );

                if (!input) return;

                updateQuantity(

                    Number(input.dataset.cartQuantity),

                    input.value

                );
            }
        );


        /* CLEAR CART BUTTON */

        $("clear-cart").addEventListener(

            "click",

            clearCart

        );


        /* CHECKOUT BUTTON */

        $("checkout-button").addEventListener(

            "click",

            validateCheckout

        );


        /* RECOMMENDED PRODUCT ACTIONS */

        $("cart-recommendations").addEventListener(

            "click",

            event => {

                const button = event.target.closest(

                    '[data-action="cart"], [data-action="add-to-cart"], [data-add-cart]'

                );

                if (button) {

                    refreshAfterProductAction(

                        JSON.stringify(readCart())

                    );
                }
            },

            true
        );


        /* SYNCHRONISE BETWEEN BROWSER TABS */

        window.addEventListener(

            "storage",

            event => {

                if (

                    event.key === CART_KEY ||

                    event.key === null

                ) {

                    renderCart();
                }
            }
        );


        /* REFRESH WHEN RETURNING TO THE PAGE */

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted) {

                    renderCart();
                }
            }
        );


        /* IMAGE FALLBACK */

        $("cart-items").addEventListener(

            "error",

            event => {

                const image = event.target;

                if (

                    image.tagName === "IMG" &&

                    !image.dataset.fallbackApplied

                ) {

                    image.dataset.fallbackApplied = "true";

                    image.src =

                        "assets/logos/logo-symbol.svg";
                }
            },

            true
        );
    }


    /* 23 — LOAD PRODUCT DATABASE */

    try {

        const loadedProducts =

            await Astrix.loadProducts();

        if (typeof Astrix.getProducts === "function") {

            products = Astrix.getProducts();

        } else if (Array.isArray(loadedProducts)) {

            products = loadedProducts;

        } else if (

            Array.isArray(loadedProducts?.products)

        ) {

            products = loadedProducts.products;

        } else {

            const categories = [

                "gaming-pcs",

                "cpu",

                "gpu",

                "motherboard",

                "ram",

                "storage",

                "psu",

                "case",

                "cooling",

                "monitors",

                "keyboards",

                "mice",

                "headsets",

                "mousepads",

                "controllers"
            ];

            products = categories.flatMap(

                category =>

                    Astrix.getByCategory(category) || []

            );
        }

        if (

            !Array.isArray(products) ||

            products.length === 0

        ) {

            throw new Error(

                "Product database is unavailable."

            );
        }

        initEvents();

        renderCart();

    } catch (error) {

        console.error(

            "Shopping cart initialization failed:",

            error

        );

        $("cart-loading").hidden = true;

        $("cart-empty").hidden = true;

        $("cart-interface").hidden = true;

        $("clear-cart").hidden = true;

        $("cart-error").hidden = false;

        $("cart-error").innerHTML = `

            <div class="feature-card text-center"
                 style="padding: 40px 24px;">

                <h2>Shopping Cart Unavailable</h2>

                <p class="text-muted"
                   style="margin: 16px 0 24px;">

                    We could not load your shopping cart.

                    Please refresh the page or return
                    to our product catalogue.

                </p>

                <a href="gaming-pcs.html"
                   class="btn btn-primary">

                    Explore Gaming PCs

                </a>

            </div>
        `;
    }
}


/* 24 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initCart

    );

} else {

    initCart();
}


/* END OF ASTRIX SHOPPING CART JAVASCRIPT */
