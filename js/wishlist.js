
/* ==================================================
   ASTRIX — WISHLIST
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initWishlist() {

    const $ = id => document.getElementById(id);

    let products = [];

    let savedProducts = [];

    let updating = false;


    /* 01 — PRODUCT CATEGORIES */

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

    const peripheralCategories = [

        "monitors",
        "keyboards",
        "mice",
        "headsets",
        "mousepads",
        "controllers"
    ];


    /* 02 — HELPER FUNCTIONS */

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

    function getProductGroup(product) {

        const category = String(
            product.category || ""
        ).toLowerCase();

        if (category === "gaming-pcs") {

            return "gaming-pcs";
        }

        if (
            componentCategories.includes(category) ||
            category === "components"
        ) {

            return "components";
        }

        if (
            peripheralCategories.includes(category) ||
            category === "peripherals"
        ) {

            return "peripherals";
        }

        return "other";
    }


    /* 03 — WISHLIST STORAGE */

    function getWishlistIds() {

        if (
            typeof Astrix.getWishlist === "function"
        ) {

            const wishlist = Astrix.getWishlist();

            return Array.isArray(wishlist)

                ? wishlist.map(item =>

                    typeof item === "object"

                        ? item.id

                        : item

                ).filter(Boolean)

                : [];
        }

        try {

            const wishlist = JSON.parse(

                localStorage.getItem("astrixWishlist") ||
                "[]"

            );

            return Array.isArray(wishlist)

                ? wishlist.map(item =>

                    typeof item === "object"

                        ? item.id

                        : item

                ).filter(Boolean)

                : [];

        } catch (error) {

            console.error(
                "Unable to read wishlist:",
                error
            );

            return [];
        }
    }


    /* 04 — LOAD SAVED PRODUCTS */

    function loadSavedProducts() {

        const ids = [...new Set(getWishlistIds())];

        savedProducts = ids

            .map(id =>

                products.find(

                    product => product.id === id

                )

            )

            .filter(Boolean);
    }


    /* 05 — STATUS MESSAGES */

    function showStatus(message, type = "info") {

        const status = $("wishlist-status");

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

        $("wishlist-status").hidden = true;

        $("wishlist-status").innerHTML = "";
    }


    /* 06 — FILTER SAVED PRODUCTS */

    function filterProducts() {

        const category =
            $("wishlist-category").value;

        if (category === "all") {

            return savedProducts.slice();
        }

        return savedProducts.filter(

            product =>

                getProductGroup(product) === category

        );
    }


    /* 07 — SORT SAVED PRODUCTS */

    function sortProducts(items) {

        const sort = $("wishlist-sort").value;

        const sorted = items.slice();

        switch (sort) {

            case "price-low":

                sorted.sort(

                    (a, b) => a.price - b.price

                );

                break;


            case "price-high":

                sorted.sort(

                    (a, b) => b.price - a.price

                );

                break;


            case "name-asc":

                sorted.sort(

                    (a, b) =>

                        a.name.localeCompare(b.name)

                );

                break;


            case "name-desc":

                sorted.sort(

                    (a, b) =>

                        b.name.localeCompare(a.name)

                );

                break;


            case "recent":

            default:

                /*
                   Assumes new wishlist entries
                   are appended to the saved list.
                */

                sorted.reverse();

                break;
        }

        return sorted;
    }


    /* 08 — WISHLIST COUNTER */

    function renderCount() {

        const count = savedProducts.length;

        $("wishlist-count").textContent =

            `${count} saved ${count === 1

                ? "product"

                : "products"

            }`;
    }


    /* 09 — WISHLIST SUMMARY */

    function renderSummary() {

        const total = savedProducts.reduce(

            (sum, product) =>

                sum + (Number(product.price) || 0),

            0
        );

        const available = savedProducts.filter(

            product => Boolean(product.inStock)

        );

        const unavailable =

            savedProducts.length - available.length;

        $("wishlist-total").textContent =
            formatPrice(total);

        $("wishlist-availability").textContent =

            `${available.length} ${available.length === 1

                ? "product"

                : "products"

            } available` +

            (unavailable > 0

                ? ` • ${unavailable} out of stock`

                : ""
            );

        $("wishlist-add-all").disabled =

            available.length === 0 ||

            updating;
    }


    /* 10 — WISHLIST PRODUCT CARD */

    function renderWishlistCard(product) {

        return `

            <div class="wishlist-card-wrapper">

                ${Astrix.productCard(product)}

                <button
                    class="btn btn-outline btn-sm wishlist-remove-button"
                    type="button"
                    data-remove-wishlist="${escape(product.id)}"
                    aria-label="Remove ${escape(product.name)} from wishlist">

                    ${icon("trash-2")}

                    Remove from Wishlist

                </button>

            </div>
        `;
    }


    /* 11 — RENDER PRODUCT GRID */

    function renderGrid() {

        const filtered = filterProducts();

        const sorted = sortProducts(filtered);

        const grid = $("wishlist-grid");

        const total = savedProducts.length;

        const count = sorted.length;

        $("wishlist-result-count").textContent =

            `Showing ${count} of ${total} saved ${total === 1

                ? "product"

                : "products"

            }`;

        grid.hidden = count === 0;

        $("wishlist-no-results").hidden =
            count > 0;

        grid.innerHTML = sorted

            .map(renderWishlistCard)

            .join("");

        Astrix.syncProductButtons();
    }


    /* 12 — RENDER COMPLETE WISHLIST */

    function renderWishlist() {

        loadSavedProducts();

        const hasProducts =
            savedProducts.length > 0;

        $("wishlist-loading").hidden = true;

        $("wishlist-error").hidden = true;

        $("wishlist-empty").hidden =
            hasProducts;

        $("wishlist-interface").hidden =
            !hasProducts;

        $("clear-wishlist").hidden =
            !hasProducts;

        hideStatus();

        if (!hasProducts) {

            $("wishlist-grid").innerHTML = "";

            $("wishlist-category").value = "all";

            $("wishlist-sort").value = "recent";

            Astrix.syncProductButtons();

            return;
        }

        renderCount();

        renderSummary();

        renderGrid();
    }


    /* 13 — REMOVE SAVED PRODUCT */

    async function removeProduct(id) {

        if (updating) return;

        if (!getWishlistIds().includes(id)) {

            renderWishlist();

            return;
        }

        const product = products.find(

            item => item.id === id

        );

        updating = true;

        try {

            await Astrix.toggleWishlist(id);

            renderWishlist();

            if (getWishlistIds().includes(id)) {

                showStatus(

                    "The product could not be removed. Please try again.",

                    "danger"
                );

            } else if (savedProducts.length > 0) {

                showStatus(

                    `${product?.name || "Product"} has been removed from your wishlist.`,

                    "success"
                );
            }

        } catch (error) {

            console.error(
                "Unable to remove wishlist product:",
                error
            );

            showStatus(

                "Unable to remove this product. Please try again.",

                "danger"
            );

        } finally {

            updating = false;

            renderSummary();
        }
    }


    /* 14 — CLEAR WISHLIST */

    async function clearWishlist() {

        if (updating) return;

        const ids = [...new Set(getWishlistIds())];

        if (!ids.length) return;

        const confirmed = window.confirm(

            "Remove all saved products from your wishlist?"

        );

        if (!confirmed) return;

        updating = true;

        $("clear-wishlist").disabled = true;

        try {

            if (
                typeof Astrix.clearWishlist === "function"
            ) {

                await Astrix.clearWishlist();

            } else {

                for (const id of ids) {

                    if (getWishlistIds().includes(id)) {

                        await Astrix.toggleWishlist(id);
                    }
                }
            }

            renderWishlist();

            if (getWishlistIds().length > 0) {

                showStatus(

                    "Some saved products could not be removed.",

                    "danger"
                );
            }

        } catch (error) {

            console.error(
                "Unable to clear wishlist:",
                error
            );

            renderWishlist();

            showStatus(

                "Unable to clear your wishlist. Please try again.",

                "danger"
            );

        } finally {

            updating = false;

            $("clear-wishlist").disabled = false;

            renderSummary();
        }
    }


    /* 15 — READ SHOPPING CART */

    function getCartItems() {

        if (
            typeof Astrix.getCart === "function"
        ) {

            const cart = Astrix.getCart();

            return Array.isArray(cart) ? cart : [];
        }

        try {

            const cart = JSON.parse(

                localStorage.getItem("astrixCart") ||
                "[]"

            );

            return Array.isArray(cart) ? cart : [];

        } catch (error) {

            console.error(
                "Unable to read shopping cart:",
                error
            );

            return [];
        }
    }

    function getCartQuantity(id) {

        return getCartItems()

            .filter(item =>

                item.id === id ||

                item.productId === id

            )

            .reduce(

                (total, item) =>

                    total + (
                        Number(item.quantity ?? item.qty ?? 1) || 0
                    ),

                0
            );
    }


    /* 16 — ADD AVAILABLE PRODUCTS TO CART */

    async function addAllToCart() {

        if (updating) return;

        loadSavedProducts();

        const available = savedProducts.filter(

            product => Boolean(product.inStock)

        );

        if (!available.length) {

            showStatus(

                "There are no available products to add to your cart.",

                "info"
            );

            return;
        }

        const confirmed = window.confirm(

            `Add available saved products to your shopping cart? Products already in your cart will be skipped.`

        );

        if (!confirmed) return;

        updating = true;

        const button = $("wishlist-add-all");

        const originalHTML = button.innerHTML;

        button.disabled = true;

        button.textContent = "Adding Products...";

        let added = 0;

        let skipped = 0;

        let failed = 0;

        try {

            for (const product of available) {

                const previousQuantity =
                    getCartQuantity(product.id);

                if (previousQuantity > 0) {

                    skipped++;

                    continue;
                }

                try {

                    await Astrix.addToCart(

                        product.id,

                        1
                    );

                    const currentQuantity =
                        getCartQuantity(product.id);

                    if (
                        currentQuantity > previousQuantity
                    ) {

                        added++;

                    } else {

                        failed++;
                    }

                } catch (error) {

                    failed++;

                    console.error(

                        "Unable to add product:",

                        product.id,

                        error
                    );
                }
            }

            const messages = [];

            if (added > 0) {

                messages.push(

                    `${added} ${added === 1

                        ? "product has"

                        : "products have"

                    } been added to your shopping cart.`

                );
            }

            if (skipped > 0) {

                messages.push(

                    `${skipped} ${skipped === 1

                        ? "product was"

                        : "products were"

                    } skipped because they are already in your cart.`

                );
            }

            if (failed > 0) {

                messages.push(

                    `${failed} ${failed === 1

                        ? "product could"

                        : "products could"

                    } not be added.`

                );
            }

            const unavailable =

                savedProducts.length - available.length;

            if (unavailable > 0) {

                messages.push(

                    `${unavailable} out-of-stock ${unavailable === 1

                        ? "product was"

                        : "products were"

                    } excluded.`

                );
            }

            showStatus(

                messages.join(" "),

                failed > 0

                    ? "danger"

                    : added > 0

                        ? "success"

                        : "info"
            );

            Astrix.syncProductButtons();

        } catch (error) {

            console.error(

                "Unable to update shopping cart:",

                error
            );

            showStatus(

                "Unable to complete the request. Please review your shopping cart.",

                "danger"
            );

        } finally {

            updating = false;

            button.innerHTML = originalHTML;

            renderSummary();
        }
    }


    /* 17 — RESET FILTERS */

    function resetFilters() {

        $("wishlist-category").value = "all";

        $("wishlist-sort").value = "recent";

        hideStatus();

        renderGrid();
    }


    /* 18 — SYNCHRONISE PRODUCT CARD ACTIONS */

    function refreshAfterCardAction(previousIds) {

        let attempts = 0;

        function checkWishlist() {

            const currentIds = JSON.stringify(

                getWishlistIds()

            );

            if (currentIds !== previousIds) {

                renderWishlist();

                return;
            }

            attempts++;

            if (attempts < 20) {

                window.setTimeout(

                    checkWishlist,

                    100
                );
            }
        }

        window.setTimeout(

            checkWishlist,

            0
        );
    }


    /* 19 — EVENT LISTENERS */

    function initEvents() {


        /* CATEGORY FILTER */

        $("wishlist-category").addEventListener(

            "change",

            () => {

                hideStatus();

                renderGrid();
            }
        );


        /* PRODUCT SORTING */

        $("wishlist-sort").addEventListener(

            "change",

            renderGrid
        );


        /* RESET FILTERS */

        $("reset-wishlist-filters").addEventListener(

            "click",

            resetFilters
        );


        /* CLEAR WISHLIST */

        $("clear-wishlist").addEventListener(

            "click",

            clearWishlist
        );


        /* ADD ALL AVAILABLE PRODUCTS */

        $("wishlist-add-all").addEventListener(

            "click",

            addAllToCart
        );


        /* DYNAMIC PRODUCT CARD BUTTONS */

        $("wishlist-grid").addEventListener(

            "click",

            event => {

                const removeButton =
                    event.target.closest(
                        "[data-remove-wishlist]"
                    );

                if (removeButton) {

                    removeProduct(

                        removeButton.dataset.removeWishlist

                    );

                    return;
                }


                /*
                   Shared main.js handles the
                   original product-card heart button.

                   Refresh the wishlist after its
                   stored state has changed.
                */

                const wishlistButton =
                    event.target.closest(
                        '[data-action="wishlist"]'
                    );

                if (wishlistButton) {

                    const previousIds = JSON.stringify(

                        getWishlistIds()

                    );

                    refreshAfterCardAction(previousIds);
                }
            },

            true
        );


        /* SYNCHRONISE BROWSER TABS */

        window.addEventListener(

            "storage",

            event => {

                if (

                    event.key === "astrixWishlist" ||

                    event.key === null

                ) {

                    renderWishlist();
                }

                if (

                    event.key === "astrixCart" ||

                    event.key === null

                ) {

                    Astrix.syncProductButtons();
                }
            }
        );


        /* REFRESH WHEN RETURNING TO PAGE */

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted) {

                    renderWishlist();
                }
            }
        );
    }


    /* 20 — LOAD PRODUCT DATABASE */

    try {

        await Astrix.loadProducts();

        if (
            typeof Astrix.getProducts === "function"
        ) {

            products = Astrix.getProducts();

        } else {

            const categories = [

                "gaming-pcs",

                ...componentCategories,

                ...peripheralCategories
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

        renderWishlist();

    } catch (error) {

        console.error(

            "Wishlist initialization failed:",

            error
        );

        $("wishlist-loading").hidden = true;

        $("wishlist-interface").hidden = true;

        $("wishlist-empty").hidden = true;

        $("clear-wishlist").hidden = true;

        $("wishlist-error").hidden = false;

        $("wishlist-error").innerHTML =

            Astrix.emptyState(

                "Wishlist Unavailable",

                "We could not load your saved products. Please explore our catalogue or try again later.",

                "gaming-pcs.html",

                "Explore Gaming PCs",

                "heart"
            );
    }
}


/* 21 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initWishlist

    );

} else {

    initWishlist();
}


/* END OF ASTRIX WISHLIST JAVASCRIPT */
