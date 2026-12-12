
/* ==================================================
   ASTRIX — ORDER CONFIRMATION
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

function initConfirmation() {

    const $ = id => document.getElementById(id);

    const ORDER_KEY = "astrixConfirmedOrder";


    /* 01 — HELPER FUNCTIONS */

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

        }).format(Number(value));
    }

    function formatDate(value) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "Date unavailable";
        }

        return new Intl.DateTimeFormat("en-MY", {

            day: "numeric",

            month: "long",

            year: "numeric",

            hour: "numeric",

            minute: "2-digit",

            hour12: true,

            timeZone: "Asia/Kuala_Lumpur"

        }).format(date) + " (MYT)";
    }

    function setText(id, value) {

        const element = $(id);

        if (element) {

            element.textContent = value;
        }
    }

    function icon(name) {

        return `

            <svg class="icon icon-sm"
                 aria-hidden="true">

                <use href="assets/icons/icons.svg#${name}"></use>

            </svg>
        `;
    }

    function safeImage(value) {

        const path = String(value || "");

        if (

            /^assets\/images\/[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp)$/i.test(path)

        ) {

            return path;
        }

        return "assets/logos/logo-symbol.svg";
    }


    /* 02 — CATEGORY LABELS */

    const categoryLabels = {

        cpu: "Processor",

        gpu: "Graphics Card",

        motherboard: "Motherboard",

        ram: "Memory",

        storage: "Storage",

        psu: "Power Supply",

        case: "PC Case",

        cooling: "Cooling Solution"
    };


    /* 03 — READ CONFIRMED ORDER */

    function readOrder() {

        const storedOrder = sessionStorage.getItem(

            ORDER_KEY

        );

        if (!storedOrder) {

            return null;
        }

        return JSON.parse(storedOrder);
    }


    /* 04 — VALIDATE ORDER DATA */

    function validateOrder(order) {

        if (!order || typeof order !== "object") {

            return false;
        }

        if (

            order.simulated !== true ||

            order.status !== "confirmed"

        ) {

            return false;
        }

        if (

            typeof order.reference !== "string" ||

            !/^AST-\d{4}-\d{5}$/.test(order.reference)

        ) {

            return false;
        }

        if (

            Number.isNaN(

                new Date(order.createdAt).getTime()

            )

        ) {

            return false;
        }

        if (

            !Array.isArray(order.items) ||

            order.items.length === 0

        ) {

            return false;
        }

        if (

            !order.delivery ||

            !order.destination ||

            !order.payment

        ) {

            return false;
        }

        const validItems = order.items.every(item => {

            return (

                item &&

                typeof item.name === "string" &&

                Number.isFinite(item.price) &&

                item.price >= 0 &&

                Number.isInteger(item.quantity) &&

                item.quantity >= 1 &&

                item.quantity <= 10 &&

                Number.isFinite(item.total) &&

                Math.abs(

                    item.total -

                    item.price * item.quantity

                ) < 0.01

            );
        });

        if (!validItems) {

            return false;
        }

        const calculatedSubtotal = order.items.reduce(

            (total, item) =>

                total + item.price * item.quantity,

            0
        );

        const calculatedQuantity = order.items.reduce(

            (total, item) => total + item.quantity,

            0
        );

        if (

            !Number.isFinite(order.subtotal) ||

            !Number.isFinite(order.delivery.price) ||

            !Number.isFinite(order.total) ||

            order.delivery.price < 0

        ) {

            return false;
        }

        if (

            Math.abs(

                order.subtotal - calculatedSubtotal

            ) >= 0.01

        ) {

            return false;
        }

        if (

            Math.abs(

                order.total -

                (order.subtotal + order.delivery.price)

            ) >= 0.01

        ) {

            return false;
        }

        if (order.itemCount !== calculatedQuantity) {

            return false;
        }

        return true;
    }


    /* 05 — DISPLAY PAGE STATE */

    function showState(state) {

        const states = [

            "confirmation-loading",

            "confirmation-empty",

            "confirmation-error",

            "confirmation-content"
        ];

        states.forEach(id => {

            $(id).hidden = id !== state;

        });
    }


    /* 06 — RENDER ORDER DETAILS */

    function renderOrderDetails(order) {

        setText(

            "order-reference",

            order.reference

        );

        setText(

            "detail-order-reference",

            order.reference

        );

        setText(

            "order-date",

            formatDate(order.createdAt)

        );

        $("order-status").innerHTML = `

            ${icon("check-circle")}

            Confirmed — Demo

        `;

        setText(

            "order-payment-method",

            order.payment.label || "Simulated Payment"

        );

        setText(

            "order-payment-status",

            "Simulated — No Payment Processed"

        );

        setText(

            "order-item-count",

            order.itemCount

        );
    }


    /* 07 — RENDER DELIVERY INFORMATION */

    function renderDeliveryDetails(order) {

        const destination = [

            order.destination.city,

            order.destination.state,

            order.destination.country

        ].filter(Boolean).join(", ");

        setText(

            "order-destination",

            destination || "Malaysia"

        );

        setText(

            "order-delivery-region",

            order.delivery.region || "Malaysia"

        );

        setText(

            "order-delivery-method",

            order.delivery.method || "Standard Delivery"

        );

        setText(

            "order-delivery-estimate",

            order.delivery.estimate || "Not available"

        );
    }


    /* 08 — RENDER CUSTOM BUILD COMPONENTS */

    function renderBuildComponents(components) {

        if (

            !Array.isArray(components) ||

            components.length === 0

        ) {

            return "";
        }

        return `

            <details class="confirmation-build-details">

                <summary>

                    View ${components.length} Build Components

                </summary>

                <ul>

                    ${components.map(component => `

                        <li>

                            <strong>

                                ${escape(

                                    categoryLabels[component.category] ||

                                    "Component"

                                )}:

                            </strong>

                            ${escape(component.name)}

                        </li>

                    `).join("")}

                </ul>

            </details>
        `;
    }


    /* 09 — RENDER INDIVIDUAL PRODUCT */

    function renderProduct(item) {

        const productLink =

            `product.html?id=${encodeURIComponent(item.id)}`;

        return `

            <article class="confirmation-order-item">

                <a href="${productLink}">

                    <img
                        src="${escape(safeImage(item.image))}"
                        alt="${escape(item.name)}"
                        loading="lazy"
                        data-product-image
                    >

                </a>

                <div>

                    <span class="eyebrow"
                          style="font-size: 10px;">

                        ${escape(item.brand || "ASTRIX")}

                    </span>

                    <h3>

                        <a href="${productLink}">

                            ${escape(item.name)}

                        </a>

                    </h3>

                    <p>

                        Quantity: ${item.quantity}

                    </p>

                    <p>

                        Unit Price:

                        ${escape(formatPrice(item.price))}

                    </p>

                </div>

                <strong class="confirmation-item-price">

                    ${escape(formatPrice(item.total))}

                </strong>

            </article>
        `;
    }


    /* 10 — RENDER CUSTOM PC BUILD */

    function renderCustomBuild(item) {

        return `

            <article class="confirmation-order-item">

                <img
                    src="${escape(safeImage(item.image))}"
                    alt="Illustrative custom PC configuration"
                    loading="lazy"
                    style="object-fit: cover;"
                >

                <div>

                    <span class="eyebrow"
                          style="font-size: 10px;">

                        ASTRIX Custom Configuration

                    </span>

                    <h3>

                        ${escape(item.name)}

                    </h3>

                    <p>

                        Quantity: ${item.quantity}

                    </p>

                    <p>

                        Configuration Price:

                        ${escape(formatPrice(item.price))}

                    </p>

                    ${renderBuildComponents(item.components)}

                </div>

                <strong class="confirmation-item-price">

                    ${escape(formatPrice(item.total))}

                </strong>

            </article>
        `;
    }


    /* 11 — RENDER ALL ORDERED ITEMS */

    function renderOrderItems(order) {

        $("confirmation-items").innerHTML =

            order.items.map(item => {

                if (item.type === "custom-build") {

                    return renderCustomBuild(item);
                }

                return renderProduct(item);

            }).join("");
    }


    /* 12 — RENDER ORDER SUMMARY */

    function renderSummary(order) {

        setText(

            "confirmation-item-count",

            order.itemCount

        );

        setText(

            "confirmation-subtotal",

            formatPrice(order.subtotal)

        );

        setText(

            "confirmation-delivery",

            formatPrice(order.delivery.price)

        );

        setText(

            "confirmation-payment",

            order.payment.label || "Simulated Payment"

        );

        setText(

            "confirmation-total",

            formatPrice(order.total)

        );
    }


    /* 13 — UPDATE PAGE TITLE */

    function updatePageTitle(order) {

        document.title =

            `Order ${order.reference} | ASTRIX`;
    }


    /* 14 — UPDATE HEADER COUNTERS */

    function refreshHeader() {

        if (typeof Astrix === "undefined") {

            return;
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


    /* 15 — RENDER COMPLETE CONFIRMATION */

    function renderConfirmation(order) {

        renderOrderDetails(order);

        renderDeliveryDetails(order);

        renderOrderItems(order);

        renderSummary(order);

        updatePageTitle(order);

        showState("confirmation-content");

        refreshHeader();
    }


    /* 16 — PRINT CONFIRMATION */

    let printDetails = [];

    function preparePrint() {

        printDetails = Array.from(

            document.querySelectorAll(

                ".confirmation-build-details"

            )

        ).map(details => ({

            element: details,

            wasOpen: details.open

        }));

        printDetails.forEach(item => {

            item.element.open = true;

        });
    }

    function restoreAfterPrint() {

        printDetails.forEach(item => {

            item.element.open = item.wasOpen;

        });

        printDetails = [];
    }

    function printConfirmation() {

        window.print();
    }


    /* 17 — PRODUCT IMAGE FALLBACK */

    function initImageFallback() {

        $("confirmation-items").addEventListener(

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


    /* 18 — EVENT LISTENERS */

    function initEvents() {

        $("print-confirmation").addEventListener(

            "click",

            printConfirmation

        );

        window.addEventListener(

            "beforeprint",

            preparePrint

        );

        window.addEventListener(

            "afterprint",

            restoreAfterPrint

        );

        initImageFallback();

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted) {

                    loadConfirmation();
                }
            }
        );
    }


    /* 19 — LOAD ORDER CONFIRMATION */

    function loadConfirmation() {

        try {

            const order = readOrder();

            if (!order) {

                document.title =

                    "Order Confirmation | ASTRIX";

                showState("confirmation-empty");

                return;
            }

            if (!validateOrder(order)) {

                throw new Error(

                    "Invalid order confirmation data."

                );
            }

            renderConfirmation(order);

        } catch (error) {

            console.error(

                "Unable to load order confirmation:",

                error

            );

            document.title =

                "Order Confirmation | ASTRIX";

            showState("confirmation-error");
        }
    }


    /* 20 — INITIALISE PAGE */

    initEvents();

    loadConfirmation();
}


/* 21 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initConfirmation

    );

} else {

    initConfirmation();
}


/* END OF ASTRIX ORDER CONFIRMATION JAVASCRIPT */
