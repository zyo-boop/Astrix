
/* ==================================================
   ASTRIX — CHECKOUT
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initCheckout() {

    const $ = id => document.getElementById(id);

    const CART_KEY = "astrixCart";

    const ORDER_KEY = "astrixConfirmedOrder";

    const MAX_QUANTITY = 10;

    let products = [];

    let orderItems = [];

    let subtotal = 0;

    let submitting = false;

    let cartSnapshot = "";


    /* 01 — PAYMENT METHODS */

    const paymentMethods = {

        fpx: "FPX Online Banking",

        card: "Credit / Debit Card",

        ewallet: "E-Wallet"
    };


    /* 02 — DELIVERY REGIONS */

    const peninsularStates = [

        "Johor",
        "Kedah",
        "Kelantan",
        "Kuala Lumpur",
        "Melaka",
        "Negeri Sembilan",
        "Pahang",
        "Penang",
        "Perak",
        "Perlis",
        "Putrajaya",
        "Selangor",
        "Terengganu"
    ];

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


    /* 03 — HELPER FUNCTIONS */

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

    function roundPrice(value) {

        return Math.round(value * 100) / 100;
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


    /* 04 — READ SHOPPING CART */

    function readCart() {

        const cart =

            typeof Astrix.getCart === "function"

                ? Astrix.getCart()

                : JSON.parse(

                    localStorage.getItem(CART_KEY) || "[]"

                );

        if (!Array.isArray(cart)) {

            throw new Error("Invalid shopping cart.");
        }

        return cart;
    }


    /* 05 — NORMALISE INDIVIDUAL PRODUCTS */

    function normaliseProduct(item) {

        const product = getProduct(

            item.productId ?? item.id

        );

        if (!product) {

            return {

                name: "Unavailable Product",

                available: false,

                price: 0,

                quantity: 1,

                image: "assets/logos/logo-symbol.svg"
            };
        }

        return {

            type: "product",

            id: product.id,

            name: product.name,

            brand: product.brand || "ASTRIX",

            sku: product.sku || "",

            category: product.category,

            image: product.image ||

                "assets/logos/logo-symbol.svg",

            price: Number(product.price) || 0,

            quantity: normaliseQuantity(

                item.quantity ?? item.qty ?? 1

            ),

            available:

                Boolean(product.inStock) &&

                Number.isFinite(Number(product.price)) &&

                Number(product.price) >= 0
        };
    }


    /* 06 — NORMALISE CUSTOM PC BUILDS */

    function normaliseBuild(item) {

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

            return getProduct(id) || {

                id,

                name: "Unavailable Component",

                category: "unknown",

                price: 0,

                inStock: false
            };
        });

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

            components.every(component =>

                Boolean(component.inStock) &&

                Number.isFinite(Number(component.price)) &&

                Number(component.price) >= 0

            );

        return {

            type: "custom-build",

            id: item.id || item.buildId || "",

            name: item.name || "ASTRIX Custom PC",

            brand: "ASTRIX",

            image: "assets/images/hero/promo-pc-builder.jpg",

            price: roundPrice(totalPrice),

            quantity: normaliseQuantity(

                item.quantity ?? item.qty ?? 1

            ),

            available,

            components: components.map(component => ({

                id: component.id,

                name: component.name,

                category:

                    component.subcategory ||

                    component.category,

                price: Number(component.price) || 0

            }))
        };
    }


    /* 07 — PREPARE ORDER ITEMS */

    function prepareOrderItems(cart) {

        return cart.map(item => {

            if (

                item.type === "custom-build" ||

                item.type === "build" ||

                item.componentIds

            ) {

                return normaliseBuild(item);
            }

            return normaliseProduct(item);
        });
    }

    function calculateSubtotal(items) {

        return roundPrice(

            items.reduce(

                (total, item) =>

                    total + item.price * item.quantity,

                0
            )
        );
    }

    function calculateQuantity(items) {

        return items.reduce(

            (total, item) => total + item.quantity,

            0
        );
    }


    /* 08 — CALCULATE DELIVERY CHARGES */

    function getDelivery(state) {

        if (state === "Sarawak") {

            return {

                region: "Sarawak",

                method: "Standard Delivery",

                price: 30,

                estimate: "3–7 working days"
            };
        }

        if (

            state === "Sabah" ||

            state === "Labuan"

        ) {

            return {

                region: "Sabah & Labuan",

                method: "Standard Delivery",

                price: 50,

                estimate: "5–10 working days"
            };
        }

        if (peninsularStates.includes(state)) {

            return {

                region: "Peninsular Malaysia",

                method: "Standard Delivery",

                price: 80,

                estimate: "5–10 working days"
            };
        }

        return null;
    }


    /* 09 — SELECTED PAYMENT METHOD */

    function getPaymentMethod() {

        const selected = document.querySelector(

            'input[name="paymentMethod"]:checked'

        );

        return selected

            ? selected.value

            : "";
    }


    /* 10 — CHECKOUT STATUS MESSAGES */

    function showStatus(message, type = "danger") {

        const status = $("checkout-status");

        status.className = `alert alert-${type}`;

        status.innerHTML = `

            ${icon(

                type === "success"

                    ? "check-circle"

                    : "triangle-alert"

            )}

            <div>

                ${escape(message)}

            </div>
        `;

        status.hidden = false;

        status.focus();

        status.scrollIntoView({

            behavior: "smooth",

            block: "center"

        });
    }

    function hideStatus() {

        $("checkout-status").hidden = true;

        $("checkout-status").innerHTML = "";
    }


    /* 11 — RENDER ORDER ITEMS */

    function renderOrderItems() {

        $("checkout-items").innerHTML =

            orderItems.map(item => `

                <article class="checkout-summary-item">

                    <img
                        src="${escape(item.image)}"
                        alt="${escape(item.name)}"
                        loading="lazy"
                        data-product-image
                    >

                    <div>

                        <h3>

                            ${escape(item.name)}

                        </h3>

                        <p>

                            Quantity: ${item.quantity}

                        </p>

                        ${item.type === "custom-build"

                            ? `

                                <p>

                                    ${item.components.length}
                                    selected components

                                </p>

                            `

                            : ""
                        }

                        ${!item.available

                            ? `

                                <p style="color: #F87171;">

                                    Currently Unavailable

                                </p>

                            `

                            : ""
                        }

                        <strong>

                            ${escape(

                                formatPrice(

                                    item.price * item.quantity

                                )

                            )}

                        </strong>

                    </div>

                </article>

            `).join("");
    }


    /* 12 — UPDATE DELIVERY INFORMATION */

    function updateDelivery() {

        const state = $("state").value;

        const delivery = getDelivery(state);

        if (!delivery) {

            $("delivery-region").textContent =

                "Select your delivery state.";

            $("delivery-estimate").textContent =

                "Estimated delivery will be displayed here.";

            $("delivery-price").textContent = "—";

            $("checkout-delivery").textContent =

                "Select state";

            $("checkout-total").textContent = "—";

            updateSubmitButton();

            return;
        }

        $("delivery-region").textContent =

            delivery.region;

        $("delivery-estimate").textContent =

            `Estimated delivery: ${delivery.estimate}.`;

        $("delivery-price").textContent =

            formatPrice(delivery.price);

        $("checkout-delivery").textContent =

            formatPrice(delivery.price);

        $("checkout-total").textContent =

            formatPrice(

                roundPrice(subtotal + delivery.price)

            );

        updateSubmitButton();
    }


    /* 13 — UPDATE PAYMENT SUMMARY */

    function updatePayment() {

        const method = getPaymentMethod();

        $("checkout-payment-label").textContent =

            paymentMethods[method] ||

            "Select payment method";

        updateSubmitButton();
    }


    /* 14 — UPDATE ORDER SUMMARY */

    function renderSummary() {

        subtotal = calculateSubtotal(orderItems);

        $("checkout-item-count").textContent =

            calculateQuantity(orderItems);

        $("checkout-subtotal").textContent =

            formatPrice(subtotal);

        renderOrderItems();

        updateDelivery();

        updatePayment();
    }


    /* 15 — ENABLE OR DISABLE ORDER BUTTON */

    function updateSubmitButton() {

        const available =

            orderItems.length > 0 &&

            orderItems.every(item => item.available);

        $("place-order").disabled =

            submitting ||

            !available ||

            !getDelivery($("state").value) ||

            !paymentMethods[getPaymentMethod()] ||

            !$("academic-acknowledgement").checked;
    }


    /* 16 — FORM FIELD ERRORS */

    function setFieldError(fieldId, message) {

        const field = $(fieldId);

        const errorId =

            fieldId === "academic-acknowledgement"

                ? "acknowledgement-error"

                : `${fieldId}-error`;

        const error = $(errorId);

        field.setAttribute("aria-invalid", "true");

        if (error) {

            error.textContent = message;

            error.hidden = false;
        }
    }

    function clearFieldError(fieldId) {

        const field = $(fieldId);

        const errorId =

            fieldId === "academic-acknowledgement"

                ? "acknowledgement-error"

                : `${fieldId}-error`;

        const error = $(errorId);

        field.removeAttribute("aria-invalid");

        if (error) {

            error.textContent = "";

            error.hidden = true;
        }
    }

    function clearAllErrors() {

        [

            "full-name",

            "email",

            "phone",

            "address-line-1",

            "postcode",

            "city",

            "state",

            "academic-acknowledgement"

        ].forEach(clearFieldError);

        hideStatus();
    }


    /* 17 — VALIDATE CONTACT AND DELIVERY FORM */

    function validateForm() {

        clearAllErrors();

        let valid = true;

        let firstInvalidField = null;

        function invalid(fieldId, message) {

            setFieldError(fieldId, message);

            if (!firstInvalidField) {

                firstInvalidField = $(fieldId);
            }

            valid = false;
        }


        /* FULL NAME */

        const fullName = $("full-name").value.trim();

        if (

            fullName.length < 2 ||

            fullName.length > 100

        ) {

            invalid(

                "full-name",

                "Please enter a valid fictional full name."

            );
        }


        /* EMAIL ADDRESS */

        const email = $("email").value.trim();

        const emailPattern =

            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (

            !emailPattern.test(email) ||

            email.length > 150

        ) {

            invalid(

                "email",

                "Please enter a valid email address."

            );
        }


        /* PHONE NUMBER */

        const phone = $("phone").value.trim();

        const phoneDigits = phone.replace(/\D/g, "");

        if (

            !/^\+?[\d\s()-]+$/.test(phone) ||

            phoneDigits.length < 9 ||

            phoneDigits.length > 13

        ) {

            invalid(

                "phone",

                "Please enter a valid fictional phone number."

            );
        }


        /* STREET ADDRESS */

        const address = $("address-line-1").value.trim();

        if (

            address.length < 5 ||

            address.length > 200

        ) {

            invalid(

                "address-line-1",

                "Please enter a valid fictional street address."

            );
        }


        /* POSTCODE */

        const postcode = $("postcode").value.trim();

        if (!/^\d{5}$/.test(postcode)) {

            invalid(

                "postcode",

                "Please enter a five-digit Malaysian postcode."

            );
        }


        /* CITY */

        const city = $("city").value.trim();

        if (

            city.length < 2 ||

            city.length > 100

        ) {

            invalid(

                "city",

                "Please enter a valid city or town."

            );
        }


        /* STATE */

        if (!getDelivery($("state").value)) {

            invalid(

                "state",

                "Please select your delivery state."

            );
        }


        /* PAYMENT METHOD */

        if (!paymentMethods[getPaymentMethod()]) {

            valid = false;
        }


        /* ACADEMIC ACKNOWLEDGEMENT */

        if (!$("academic-acknowledgement").checked) {

            invalid(

                "academic-acknowledgement",

                "Please acknowledge that this order is a simulation."

            );
        }


        /* DISPLAY VALIDATION RESULTS */

        if (!valid) {

            showStatus(

                "Please review the required information before placing your demo order."

            );

            if (firstInvalidField) {

                firstInvalidField.focus();

                firstInvalidField.scrollIntoView({

                    behavior: "smooth",

                    block: "center"

                });
            }
        }

        return valid;
    }


    /* 18 — GENERATE DEMO ORDER REFERENCE */

    function generateOrderReference() {

        const year = new Date().getFullYear();

        let number;

        if (window.crypto?.getRandomValues) {

            const random = new Uint32Array(1);

            window.crypto.getRandomValues(random);

            number = random[0] % 100000;

        } else {

            number = Math.floor(

                Math.random() * 100000

            );
        }

        const reference = String(number).padStart(

            5,

            "0"

        );

        return `AST-${year}-${reference}`;
    }


    /* 19 — CREATE ORDER CONFIRMATION */

    function createOrder(items, delivery) {

        const payment = getPaymentMethod();

        const orderSubtotal = calculateSubtotal(items);

        return {

            reference: generateOrderReference(),

            createdAt: new Date().toISOString(),

            status: "confirmed",

            simulated: true,

            items: items.map(item => ({

                type: item.type,

                id: item.id,

                name: item.name,

                brand: item.brand,

                image: item.image,

                price: item.price,

                quantity: item.quantity,

                total: roundPrice(

                    item.price * item.quantity

                ),

                components: item.components || []

            })),

            itemCount: calculateQuantity(items),

            subtotal: orderSubtotal,

            delivery: {

                method: delivery.method,

                region: delivery.region,

                price: delivery.price,

                estimate: delivery.estimate
            },

            destination: {

                city: $("city").value.trim(),

                state: $("state").value,

                country: "Malaysia"
            },

            payment: {

                method: payment,

                label: paymentMethods[payment],

                status: "Simulated — No Payment Processed"
            },

            total: roundPrice(

                orderSubtotal + delivery.price

            )
        };
    }


    /* 20 — CLEAR CART AFTER ORDER */

    async function clearCompletedCart() {

        if (typeof Astrix.clearCart === "function") {

            await Astrix.clearCart();

        } else {

            localStorage.setItem(

                CART_KEY,

                JSON.stringify([])

            );
        }

        if (readCart().length !== 0) {

            throw new Error(

                "Shopping cart could not be cleared."

            );
        }

        if (typeof Astrix.updateCounters === "function") {

            Astrix.updateCounters();
        }

        if (typeof Astrix.updateHeaderCounts === "function") {

            Astrix.updateHeaderCounts();
        }

        if (typeof Astrix.updateBadges === "function") {

            Astrix.updateBadges();
        }
    }


    /* 21 — PLACE DEMO ORDER */

    async function placeOrder(event) {

        event.preventDefault();

        if (submitting) return;

        if (!validateForm()) return;

        const button = $("place-order");

        const originalHTML = button.innerHTML;

        submitting = true;

        button.disabled = true;

        button.textContent = "Preparing Your Order...";

        hideStatus();

        let orderSaved = false;

        let cartCleared = false;

        try {


            /* RECHECK SHOPPING CART */

            const currentCart = readCart();

            if (!currentCart.length) {

                throw new Error(

                    "Your shopping cart is empty."

                );
            }

            if (

                JSON.stringify(currentCart) !== cartSnapshot

            ) {

                orderItems = prepareOrderItems(currentCart);

                cartSnapshot = JSON.stringify(currentCart);

                renderSummary();

                showStatus(

                    "Your shopping cart has changed. Please review your updated order before continuing."

                );

                return;
            }


            /* RECHECK PRODUCT AVAILABILITY */

            const currentItems =

                prepareOrderItems(currentCart);

            if (

                currentItems.some(item => !item.available)

            ) {

                orderItems = currentItems;

                renderSummary();

                throw new Error(

                    "One or more products are unavailable. Please return to your shopping cart."

                );
            }


            /* RECHECK DELIVERY REGION */

            const delivery = getDelivery(

                $("state").value

            );

            if (!delivery) {

                throw new Error(

                    "Please select a valid delivery state."

                );
            }


            /* GENERATE ORDER */

            const order = createOrder(

                currentItems,

                delivery

            );


            /*
               Store the confirmation in sessionStorage.

               Full name, email, telephone number,
               street address and postcode are not saved.

               No information is sent to an external server.
            */

            sessionStorage.setItem(

                ORDER_KEY,

                JSON.stringify(order)

            );

            orderSaved = true;


            /* CLEAR COMPLETED CART */

            await clearCompletedCart();

            cartCleared = true;


            /* RESET PERSONAL INFORMATION */

            $("checkout-form").reset();


            /* OPEN CONFIRMATION PAGE */

            window.location.replace(

                "confirmation.html"

            );

        } catch (error) {

            console.error(

                "Demo order could not be completed:",

                error

            );

            /*
               If the cart has already been cleared,
               retain the confirmation for recovery.
            */

            if (orderSaved) {

                try {

                    if (!readCart().length) {

                        cartCleared = true;
                    }

                    if (!cartCleared) {

                        sessionStorage.removeItem(

                            ORDER_KEY

                        );
                    }

                } catch (storageError) {

                    console.error(storageError);
                }
            }

            if (cartCleared && orderSaved) {

                window.location.replace(

                    "confirmation.html"

                );

                return;
            }

            showStatus(

                error.message ||

                "Unable to complete your demo order. Please try again."

            );

        } finally {

            if (!cartCleared) {

                submitting = false;

                button.innerHTML = originalHTML;

                updateSubmitButton();
            }
        }
    }


    /* 22 — DISPLAY EMPTY CART */

    function showEmptyCart() {

        $("checkout-loading").hidden = true;

        $("checkout-error").hidden = true;

        $("checkout-interface").hidden = true;

        $("checkout-empty").hidden = false;
    }


    /* 23 — RENDER CHECKOUT */

    function renderCheckout() {

        const cart = readCart();

        cartSnapshot = JSON.stringify(cart);

        orderItems = prepareOrderItems(cart);

        if (!orderItems.length) {

            showEmptyCart();

            return;
        }

        $("checkout-loading").hidden = true;

        $("checkout-empty").hidden = true;

        $("checkout-error").hidden = true;

        $("checkout-interface").hidden = false;

        renderSummary();

        if (

            orderItems.some(item => !item.available)

        ) {

            showStatus(

                "Your cart contains unavailable products. Please return to your shopping cart and remove them before continuing."

            );
        }

        updateSubmitButton();
    }


    /* 24 — EVENT LISTENERS */

    function initEvents() {


        /* DELIVERY STATE */

        $("state").addEventListener(

            "change",

            () => {

                clearFieldError("state");

                updateDelivery();
            }
        );


        /* PAYMENT METHOD */

        document.querySelectorAll(

            'input[name="paymentMethod"]'

        ).forEach(input => {

            input.addEventListener(

                "change",

                updatePayment

            );
        });


        /* ACADEMIC ACKNOWLEDGEMENT */

        $("academic-acknowledgement").addEventListener(

            "change",

            () => {

                clearFieldError(

                    "academic-acknowledgement"

                );

                updateSubmitButton();
            }
        );


        /* CLEAR FIELD ERRORS WHILE EDITING */

        [

            "full-name",

            "email",

            "phone",

            "address-line-1",

            "postcode",

            "city"

        ].forEach(fieldId => {

            $(fieldId).addEventListener(

                "input",

                () => clearFieldError(fieldId)

            );
        });


        /* POSTCODE INPUT */

        $("postcode").addEventListener(

            "input",

            event => {

                event.target.value =

                    event.target.value

                        .replace(/\D/g, "")

                        .slice(0, 5);
            }
        );


        /* SUBMIT ORDER */

        $("checkout-form").addEventListener(

            "submit",

            placeOrder

        );


        /* CART CHANGES FROM ANOTHER TAB */

        window.addEventListener(

            "storage",

            event => {

                if (submitting) return;

                if (

                    event.key === CART_KEY ||

                    event.key === null

                ) {

                    renderCheckout();

                    if (orderItems.length) {

                        showStatus(

                            "Your shopping cart has been updated. Please review your order summary.",

                            "info"

                        );
                    }
                }
            }
        );


        /* BROWSER BACK AND FORWARD NAVIGATION */

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted) {

                    submitting = false;

                    $("checkout-form").reset();

                    clearAllErrors();

                    renderCheckout();
                }
            }
        );


        /* PRODUCT IMAGE FALLBACK */

        $("checkout-items").addEventListener(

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


    /* 25 — LOAD PRODUCT DATABASE */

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

        renderCheckout();

    } catch (error) {

        console.error(

            "Checkout initialization failed:",

            error

        );

        $("checkout-loading").hidden = true;

        $("checkout-interface").hidden = true;

        $("checkout-empty").hidden = true;

        $("checkout-error").hidden = false;

        $("checkout-error").innerHTML = `

            <div class="feature-card text-center"
                 style="padding: 40px 24px;">

                <h2>Checkout Unavailable</h2>

                <p class="text-muted"
                   style="margin: 16px 0 24px;">

                    We could not prepare your checkout.

                    Please return to your shopping cart
                    and try again.

                </p>

                <a href="cart.html"
                   class="btn btn-primary">

                    Return to Shopping Cart

                </a>

            </div>
        `;
    }
}


/* 26 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initCheckout

    );

} else {

    initCheckout();
}


/* END OF ASTRIX CHECKOUT JAVASCRIPT */
