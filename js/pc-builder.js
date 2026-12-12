
/* ==================================================
   ASTRIX — CUSTOM PC BUILDER
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initPCBuilder() {

    const $ = id => document.getElementById(id);

    const categories = [
        "cpu",
        "gpu",
        "motherboard",
        "ram",
        "storage",
        "psu",
        "case",
        "cooling"
    ];

    const categoryNames = {
        cpu: "Processor",
        gpu: "Graphics Card",
        motherboard: "Motherboard",
        ram: "Memory",
        storage: "Storage",
        psu: "Power Supply",
        case: "PC Case",
        cooling: "Cooling Solution"
    };

    const selections = {};

    let products = [];

    let addingBuild = false;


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

    function spec(product, ...keys) {

        if (!product) return null;

        for (const key of keys) {

            const value =
                product.specifications?.[key] ??
                product[key];

            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {

                return value;
            }
        }

        return null;
    }

    function numeric(value) {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {

            return null;
        }

        const match = String(value)
            .replace(/,/g, "")
            .match(/\d+(?:\.\d+)?/);

        return match ? Number(match[0]) : null;
    }

    function normalise(value) {

        return String(value ?? "")
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");
    }

    function selectedProducts() {

        return categories
            .map(category => selections[category])
            .filter(Boolean);
    }

    function calculateTotal() {

        return selectedProducts().reduce(

            (total, product) =>
                total + Number(product.price),

            0
        );
    }


    /* 02 — COMPONENT DROPDOWNS */

    function populateSelectors() {

        categories.forEach(category => {

            const select = $(`select-${category}`);

            const available = products

                .filter(product =>

                    product.category === category &&
                    product.inStock

                )

                .sort((a, b) =>
                    a.price - b.price
                );

            select.innerHTML = `
                <option value="">
                    Choose ${escape(categoryNames[category])}
                </option>

                ${available.map(product => `

                    <option value="${escape(product.id)}">

                        ${escape(product.name)}
                        — ${escape(formatPrice(product.price))}

                    </option>

                `).join("")}
            `;
        });
    }


    /* 03 — COMPONENT PREVIEW */

    function renderSelectedComponent(category) {

        const product = selections[category];

        const container = $(`selected-${category}`);

        if (!product) {

            container.hidden = true;
            container.innerHTML = "";

            return;
        }

        container.hidden = false;

        const specifications = Object.entries(
            product.specifications || {}
        )

            .filter(([key, value]) =>

                value !== null &&
                value !== undefined &&
                value !== ""

            )

            .slice(0, 4);

        container.innerHTML = `

            <div style="
                display: flex;
                align-items: flex-start;
                flex-wrap: wrap;
                gap: 20px;
                background: #0D0D12;
                border: 1px solid #30303E;
                border-radius: 12px;
                padding: 16px;
                margin-top: 16px;
            ">

                <img
                    src="${escape(product.image)}"
                    alt="${escape(product.name)}"
                    loading="lazy"
                    data-product-image
                    style="
                        width: 110px;
                        height: 110px;
                        object-fit: contain;
                        border-radius: 8px;
                    "
                >

                <div style="flex: 1; min-width: 180px;">

                    <span class="eyebrow">
                        ${escape(product.brand)}
                    </span>

                    <h4 style="margin-top: 6px;">

                        <a href="product.html?id=${encodeURIComponent(product.id)}">

                            ${escape(product.name)}

                        </a>

                    </h4>

                    <div style="margin-top: 10px;">

                        ${specifications.map(([key, value]) => `

                            <p class="text-muted"
                               style="font-size: 12px; margin-bottom: 4px;">

                                ${escape(Astrix.formatKey(key))}:

                                ${escape(
                                    Array.isArray(value)
                                        ? value.join(", ")
                                        : Astrix.formatValue(key, value)
                                )}

                            </p>

                        `).join("")}

                    </div>

                    <strong class="text-primary"
                            style="display: block; margin-top: 12px;">

                        ${escape(formatPrice(product.price))}

                    </strong>

                </div>

                <button
                    class="icon-btn"
                    type="button"
                    data-remove-component="${category}"
                    aria-label="Remove ${escape(categoryNames[category])}">

                    ${icon("x")}

                </button>

            </div>
        `;
    }


    /* 04 — BUILD PROGRESS */

    function renderProgress() {

        const count = selectedProducts().length;

        const percentage = Math.round(
            count / categories.length * 100
        );

        $("build-progress-text").textContent =
            `${count} of ${categories.length} components selected`;

        $("build-progress-percent").textContent =
            `${percentage}%`;

        $("build-progress-bar").style.width =
            `${percentage}%`;

        $("build-progress-track").setAttribute(
            "aria-valuenow",
            String(count)
        );
    }


    /* 05 — CASE PREVIEW */

    function renderCasePreview() {

        const pcCase = selections.case;

        const image = $("build-preview-image");

        const name = $("build-preview-name");

        const placeholder =
            $("build-preview-placeholder");

        if (!pcCase) {

            placeholder.hidden = false;

            image.hidden = true;

            name.hidden = true;

            image.removeAttribute("src");

            return;
        }

        placeholder.hidden = true;

        image.hidden = false;

        name.hidden = false;

        image.src = pcCase.image;

        image.alt = pcCase.name;

        name.textContent = pcCase.name;
    }


    /* 06 — LIVE BUILD SUMMARY */

    function renderSummary() {

        $("build-summary-items").innerHTML =

            categories.map(category => {

                const product = selections[category];

                return `

                    <tr>

                        <td>

                            <strong>
                                ${escape(categoryNames[category])}
                            </strong>

                            <div class="text-muted"
                                 style="font-size: 12px; margin-top: 4px;">

                                ${product
                                    ? escape(product.name)
                                    : "Not selected"
                                }

                            </div>

                        </td>

                        <td style="white-space: nowrap;">

                            ${product
                                ? escape(formatPrice(product.price))
                                : "—"
                            }

                        </td>

                    </tr>
                `;

            }).join("");

        const total = calculateTotal();

        $("build-subtotal").textContent =
            formatPrice(total);

        $("build-total").textContent =
            formatPrice(total);

        renderCasePreview();
    }


    /* 07 — POWER ESTIMATION */

    function calculatePower() {

        const cpu = selections.cpu;

        const gpu = selections.gpu;

        const psu = selections.psu;

        const cpuPower = numeric(
            spec(cpu, "maxPower", "maxTurboPower", "tdp")
        );

        const gpuPower = numeric(
            spec(gpu, "tbp", "tdp", "powerConsumption", "boardPower")
        );

        const gpuRecommended = numeric(
            spec(gpu, "recommendedPSU", "recommendedPsu")
        );

        const psuWattage = numeric(
            spec(psu, "wattage")
        );

        let estimated = null;

        let recommended = null;

        /*
           Reserve approximately 75W for other
           system components.

           Apply an additional allowance for CPU
           boost power and overall PSU headroom.
           This is an illustrative estimate only.
        */

        if (
            cpuPower !== null &&
            gpuPower !== null
        ) {

            estimated = Math.ceil(

                cpuPower * 1.3 +
                gpuPower +
                75

            );

            recommended = Math.ceil(

                estimated * 1.3 / 50

            ) * 50;

            if (gpuRecommended !== null) {

                recommended = Math.max(
                    recommended,
                    gpuRecommended
                );
            }

        } else if (gpuRecommended !== null) {

            recommended = gpuRecommended;
        }

        return {
            estimated,
            recommended,
            psuWattage,
            gpuRecommended
        };
    }


    function renderPower() {

        const power = calculatePower();

        $("estimated-wattage").textContent =

            power.estimated !== null
                ? `~${power.estimated}W`
                : "—";

        $("recommended-wattage").textContent =

            power.recommended !== null
                ? `${power.recommended}W or higher`
                : "—";

        $("selected-wattage").textContent =

            power.psuWattage !== null
                ? `${power.psuWattage}W`
                : "—";

        let percentage = 0;

        let message =
            "Select a processor, graphics card and power supply to review estimated power requirements.";

        let colour = "#8B5CF6";

        if (
            power.estimated !== null &&
            power.psuWattage > 0
        ) {

            percentage = Math.round(

                power.estimated /
                power.psuWattage * 100

            );

            message =
                `Estimated PSU utilisation: ${percentage}%.`;

            if (percentage > 100) {

                colour = "#EF4444";

                message +=
                    " Estimated demand exceeds PSU capacity.";

            } else if (
                power.recommended !== null &&
                power.psuWattage < power.recommended
            ) {

                colour = "#F59E0B";

                message +=
                    " A higher-capacity PSU is recommended.";

            } else {

                colour = "#22C55E";

                message +=
                    " Estimated capacity appears sufficient.";
            }

        } else if (
            power.recommended !== null &&
            power.psuWattage !== null
        ) {

            message =
                "GPU-based PSU recommendation available. Full system consumption could not be estimated.";

        } else if (selectedProducts().length >= 3) {

            message =
                "Additional power specifications are required for a complete estimate.";
        }

        $("power-usage-bar").style.width =
            `${Math.min(100, percentage)}%`;

        $("power-usage-bar").style.background =
            colour;

        $("power-usage-track").setAttribute(
            "aria-valuenow",
            String(Math.min(100, percentage))
        );

        $("power-usage-message").textContent =
            message;
    }


    /* 08 — COMPATIBILITY CHECKER */

    function checkCompatibility() {

        const results = [];

        const cpu = selections.cpu;

        const gpu = selections.gpu;

        const motherboard = selections.motherboard;

        const ram = selections.ram;

        const pcCase = selections.case;

        const cooling = selections.cooling;

        const psu = selections.psu;

        const storage = selections.storage;


        function add(status, title, message) {

            results.push({
                status,
                title,
                message
            });
        }


        /* CHECK 01 — CPU AND MOTHERBOARD SOCKET */

        if (cpu && motherboard) {

            const cpuSocket = spec(cpu, "socket");

            const boardSocket = spec(
                motherboard,
                "socket"
            );

            if (!cpuSocket || !boardSocket) {

                add(
                    "warning",
                    "Processor Socket",
                    "Socket information requires manual verification."
                );

            } else if (
                normalise(cpuSocket) ===
                normalise(boardSocket)
            ) {

                add(
                    "success",
                    "Processor Socket",
                    `Both components use the ${cpuSocket} socket.`
                );

            } else {

                add(
                    "error",
                    "Processor Socket",
                    `The processor uses ${cpuSocket}, but the motherboard requires ${boardSocket}.`
                );
            }
        }


        /* CHECK 02 — MEMORY STANDARD */

        if (ram && motherboard) {

            const ramType = spec(
                ram,
                "memoryType",
                "type"
            );

            const boardType = spec(
                motherboard,
                "memoryType"
            );

            if (!ramType || !boardType) {

                add(
                    "warning",
                    "Memory Standard",
                    "Memory compatibility requires manual verification."
                );

            } else if (
                normalise(ramType) ===
                normalise(boardType)
            ) {

                add(
                    "success",
                    "Memory Standard",
                    `The motherboard and memory kit both use ${ramType}.`
                );

            } else {

                add(
                    "error",
                    "Memory Standard",
                    `The selected memory uses ${ramType}, while the motherboard requires ${boardType}.`
                );
            }
        }


        /* CHECK 03 — MOTHERBOARD AND CASE */

        function formFactor(value) {

            const text = normalise(value);

            if (
                text === "MATX" ||
                text === "MICROATX"
            ) {

                return "MATX";
            }

            if (
                text === "ITX" ||
                text === "MINIITX"
            ) {

                return "ITX";
            }

            if (
                text === "EATX" ||
                text === "EXTENDEDATX"
            ) {

                return "EATX";
            }

            if (
                text === "ATX" ||
                text === "ATXMIDTOWER"
            ) {

                return "ATX";
            }

            return text;
        }

        if (motherboard && pcCase) {

            const boardSize = formFactor(
                spec(motherboard, "formFactor")
            );

            const supported = spec(
                pcCase,
                "supportedMotherboards",
                "supportedFormFactors",
                "motherboardSupport"
            );

            const caseSize = formFactor(
                spec(pcCase, "formFactor")
            );

            let allowed = [];

            if (supported) {

                allowed = (

                    Array.isArray(supported)

                        ? supported

                        : String(supported).split(/[,;/]+/)

                ).map(formFactor);

            } else {

                const defaults = {
                    EATX: ["EATX", "ATX", "MATX", "ITX"],
                    ATX: ["ATX", "MATX", "ITX"],
                    MATX: ["MATX", "ITX"],
                    ITX: ["ITX"]
                };

                allowed = defaults[caseSize] || [];
            }

            if (!boardSize || !allowed.length) {

                add(
                    "warning",
                    "Motherboard Fit",
                    "Case motherboard support requires manual verification."
                );

            } else if (allowed.includes(boardSize)) {

                add(
                    "success",
                    "Motherboard Fit",
                    "The motherboard form factor appears supported by the selected case."
                );

            } else {

                add(
                    "error",
                    "Motherboard Fit",
                    "The selected motherboard form factor is not supported by the available case specifications."
                );
            }
        }


        /* CHECK 04 — GRAPHICS CARD CLEARANCE */

        if (gpu && pcCase) {

            const gpuLength = numeric(

                spec(
                    gpu,
                    "length",
                    "lengthMM",
                    "gpuLength",
                    "cardLength"
                )
            );

            const maximumLength = numeric(

                spec(
                    pcCase,
                    "maxGPULength",
                    "gpuClearance"
                )
            );

            if (
                gpuLength === null ||
                maximumLength === null
            ) {

                add(
                    "warning",
                    "Graphics Card Clearance",
                    "Exact graphics card and case dimensions must be verified."
                );

            } else if (gpuLength <= maximumLength) {

                add(
                    "success",
                    "Graphics Card Clearance",
                    `${gpuLength}mm graphics card within the listed ${maximumLength}mm case clearance.`
                );

            } else {

                add(
                    "error",
                    "Graphics Card Clearance",
                    `The graphics card is ${gpuLength}mm long, exceeding the case limit of ${maximumLength}mm.`
                );
            }
        }


        /* CHECK 05 — COOLER SOCKET SUPPORT */

        if (cpu && cooling) {

            const socket = normalise(
                spec(cpu, "socket")
            );

            const sockets = spec(
                cooling,
                "supportedSockets",
                "sockets",
                "socketSupport"
            );

            const supportedSockets = sockets

                ? (

                    Array.isArray(sockets)

                        ? sockets

                        : String(sockets).split(/[,;/]+/)

                ).map(normalise)

                : [];

            if (
                !socket ||
                !supportedSockets.length
            ) {

                add(
                    "warning",
                    "Cooler Socket Support",
                    "Verify the cooler mounting hardware for the selected processor."
                );

            } else if (
                supportedSockets.includes(socket)
            ) {

                add(
                    "success",
                    "Cooler Socket Support",
                    `The selected cooler lists support for ${spec(cpu, "socket")}.`
                );

            } else {

                add(
                    "error",
                    "Cooler Socket Support",
                    "The cooler does not list support for the selected processor socket."
                );
            }
        }


        /* CHECK 06 — COOLER PHYSICAL CLEARANCE */

        if (cooling && pcCase) {

            const type = String(
                spec(cooling, "type") || ""
            ).toLowerCase();

            const radiatorSize = numeric(
                spec(cooling, "radiatorSize")
            );

            const coolerHeight = numeric(
                spec(cooling, "height", "coolerHeight")
            );

            const liquidCooling =

                type.includes("liquid") ||
                type.includes("aio") ||
                radiatorSize > 0;

            if (liquidCooling) {

                const maximumRadiator = numeric(
                    spec(pcCase, "maxRadiatorSize")
                );

                const supportedRadiators = spec(
                    pcCase,
                    "supportedRadiators",
                    "radiatorSupport"
                );

                let exactSupport = null;

                if (Array.isArray(supportedRadiators)) {

                    exactSupport = supportedRadiators
                        .map(numeric)
                        .includes(radiatorSize);
                }

                if (
                    radiatorSize === null ||
                    (
                        maximumRadiator === null &&
                        exactSupport === null
                    )
                ) {

                    add(
                        "warning",
                        "Radiator Clearance",
                        "Verify available radiator mounting positions and dimensions."
                    );

                } else if (
                    exactSupport === false ||
                    (
                        maximumRadiator !== null &&
                        radiatorSize > maximumRadiator
                    )
                ) {

                    add(
                        "error",
                        "Radiator Clearance",
                        `The selected ${radiatorSize}mm radiator exceeds or conflicts with the listed case support.`
                    );

                } else {

                    add(
                        "warning",
                        "Radiator Clearance",
                        `The ${radiatorSize}mm radiator appears within the listed case limits. Confirm mounting position, thickness and fan clearance.`
                    );
                }

            } else {

                const maximumHeight = numeric(
                    spec(pcCase, "maxCoolerHeight")
                );

                if (
                    coolerHeight === null ||
                    maximumHeight === null
                ) {

                    add(
                        "warning",
                        "CPU Cooler Clearance",
                        "Verify the air cooler height and case clearance."
                    );

                } else if (
                    coolerHeight <= maximumHeight
                ) {

                    add(
                        "success",
                        "CPU Cooler Clearance",
                        `${coolerHeight}mm cooler within the listed ${maximumHeight}mm case clearance.`
                    );

                } else {

                    add(
                        "error",
                        "CPU Cooler Clearance",
                        "The selected air cooler exceeds the case height limit."
                    );
                }
            }
        }


        /* CHECK 07 — POWER SUPPLY CAPACITY */

        if (psu && (cpu || gpu)) {

            const power = calculatePower();

            if (
                power.recommended === null ||
                power.psuWattage === null
            ) {

                add(
                    "warning",
                    "Power Supply Capacity",
                    "Available specifications are insufficient to confirm power requirements."
                );

            } else if (
                power.psuWattage < power.recommended
            ) {

                add(
                    "error",
                    "Power Supply Capacity",
                    `The selected ${power.psuWattage}W PSU is below the preliminary recommendation of ${power.recommended}W.`
                );

            } else {

                add(
                    "success",
                    "Power Supply Capacity",
                    `The selected ${power.psuWattage}W PSU meets the preliminary ${power.recommended}W recommendation.`
                );
            }
        }


        /* CHECK 08 — MEMORY CAPACITY */

        if (ram && motherboard) {

            const capacity = numeric(
                spec(ram, "capacity")
            );

            const maximumCapacity = numeric(
                spec(
                    motherboard,
                    "maxMemory",
                    "maxMemoryCapacity"
                )
            );

            if (
                capacity !== null &&
                maximumCapacity !== null
            ) {

                if (capacity > maximumCapacity) {

                    add(
                        "error",
                        "Memory Capacity",
                        "The memory kit exceeds the listed motherboard memory capacity."
                    );

                } else {

                    add(
                        "success",
                        "Memory Capacity",
                        "The selected memory capacity is within the listed motherboard limit."
                    );
                }

            } else {

                add(
                    "warning",
                    "Memory Capacity",
                    "Verify maximum memory capacity, DIMM slots and supported memory profiles."
                );
            }
        }


        /* CHECK 09 — STORAGE INTERFACE */

        if (storage && motherboard) {

            const storageInterface = String(

                spec(
                    storage,
                    "interface",
                    "type"
                ) || ""

            ).toUpperCase();

            const m2Slots = numeric(
                spec(motherboard, "m2Slots")
            );

            const sataPorts = numeric(
                spec(motherboard, "sataPorts")
            );

            if (
                storageInterface.includes("NVME") ||
                storageInterface.includes("PCIE")
            ) {

                if (m2Slots === 0) {

                    add(
                        "error",
                        "Storage Interface",
                        "The motherboard does not list an available M.2 slot."
                    );

                } else {

                    add(
                        "warning",
                        "Storage Interface",
                        "Verify M.2 slot type, drive length and supported PCIe generation."
                    );
                }

            } else if (
                storageInterface.includes("SATA")
            ) {

                if (sataPorts === 0) {

                    add(
                        "error",
                        "Storage Interface",
                        "The motherboard does not list SATA connectivity."
                    );

                } else {

                    add(
                        "warning",
                        "Storage Interface",
                        "Verify SATA connectivity, power cables and case drive mounting."
                    );
                }

            } else {

                add(
                    "warning",
                    "Storage Interface",
                    "Verify storage connectivity and motherboard support."
                );
            }
        }


        /* CHECK 10 — BIOS REQUIREMENTS */

        if (cpu && motherboard) {

            add(
                "warning",
                "BIOS Support",
                "Matching sockets do not guarantee processor support. Verify the motherboard CPU support list and required BIOS version."
            );
        }


        /* CHECK 11 — POWER CONNECTORS */

        if (gpu && psu) {

            add(
                "warning",
                "Power Connectors",
                "Verify graphics card power connectors, cable requirements and PSU compatibility."
            );
        }

        return results;
    }


    /* 09 — DISPLAY COMPATIBILITY RESULTS */

    function renderCompatibility() {

        const results = checkCompatibility();

        const errors = results.filter(
            result => result.status === "error"
        );

        const warnings = results.filter(
            result => result.status === "warning"
        );

        const successes = results.filter(
            result => result.status === "success"
        );

        const complete =
            selectedProducts().length === categories.length;

        const status = $("compatibility-status");

        if (!results.length) {

            status.innerHTML = `

                <div class="alert alert-info">

                    ${icon("info")}

                    Select additional components
                    to begin compatibility checks.

                </div>
            `;

        } else if (errors.length > 0) {

            status.innerHTML = `

                <div class="alert alert-danger"
                     style="border-color: #EF4444;">

                    ${icon("triangle-alert")}

                    <div>

                        <strong>
                            Compatibility Issues Detected
                        </strong>

                        <p>
                            Resolve ${errors.length}
                            identified issue(s) before
                            completing your build.
                        </p>

                    </div>

                </div>
            `;

        } else if (complete) {

            status.innerHTML = `

                <div class="alert alert-success"
                     style="border-color: #22C55E;">

                    ${icon("check-circle")}

                    <div>

                        <strong>
                            No Blocking Issues Detected
                        </strong>

                        <p>
                            Review all advisory warnings
                            before proceeding.
                        </p>

                    </div>

                </div>
            `;

        } else {

            status.innerHTML = `

                <div class="alert alert-info">

                    ${icon("info")}

                    <div>

                        <strong>
                            Checks in Progress
                        </strong>

                        <p>
                            No blocking issues detected
                            among the current selections.
                        </p>

                    </div>

                </div>
            `;
        }

        const ordered = [
            ...errors,
            ...warnings,
            ...successes
        ];

        const colours = {
            error: "#EF4444",
            warning: "#F59E0B",
            success: "#22C55E"
        };

        $("compatibility-results").innerHTML =

            ordered.map(result => `

                <div style="
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    border-bottom: 1px solid #30303E;
                    padding: 14px 0;
                ">

                    <span style="
                        color: ${colours[result.status]};
                        flex-shrink: 0;
                    ">

                        ${icon(
                            result.status === "success"
                                ? "check-circle"
                                : "triangle-alert"
                        )}

                    </span>

                    <div>

                        <strong style="font-size: 13px;">

                            ${escape(result.title)}

                        </strong>

                        <p class="text-muted"
                           style="font-size: 12px; margin-top: 4px;">

                            ${escape(result.message)}

                        </p>

                    </div>

                </div>

            `).join("");

        return {
            errors,
            warnings,
            successes
        };
    }


    /* 10 — BUILD ACTION STATUS */

    function renderBuildAction(compatibility) {

        const complete =
            selectedProducts().length === categories.length;

        const hasErrors =
            compatibility.errors.length > 0;

        $("add-build-cart").disabled =

            !complete ||
            hasErrors ||
            addingBuild;

        if (!complete) {

            const remaining =
                categories.length -
                selectedProducts().length;

            $("build-action-message").textContent =

                `Select ${remaining} more component(s) to complete your build.`;

        } else if (hasErrors) {

            $("build-action-message").textContent =

                "Resolve compatibility issues before adding your build to the cart.";

        } else {

            $("build-action-message").textContent =

                "Your build is ready for the simulated checkout. Review all compatibility advisories.";
        }
    }


    /* 11 — UPDATE BUILDER */

    function updateBuilder() {

        categories.forEach(
            renderSelectedComponent
        );

        renderProgress();

        renderSummary();

        renderPower();

        const compatibility =
            renderCompatibility();

        renderBuildAction(compatibility);
    }


    /* 12 — COMPONENT SELECTION */

    function initSelectors() {

        categories.forEach(category => {

            $(`select-${category}`)
                .addEventListener("change", event => {

                    const product = products.find(

                        item =>

                            item.id === event.target.value &&
                            item.category === category &&
                            item.inStock

                    );

                    if (product) {

                        selections[category] = product;

                    } else {

                        delete selections[category];
                    }

                    updateBuilder();
                });
        });

        $("builder-interface")
            .addEventListener("click", event => {

                const button = event.target.closest(
                    "[data-remove-component]"
                );

                if (!button) return;

                const category =
                    button.dataset.removeComponent;

                if (!categories.includes(category)) {
                    return;
                }

                delete selections[category];

                $(`select-${category}`).value = "";

                updateBuilder();
            });
    }


    /* 13 — RESET BUILD */

    function resetBuild() {

        if (
            selectedProducts().length > 0 &&
            !window.confirm(
                "Reset your current PC configuration?"
            )
        ) {

            return;
        }

        categories.forEach(category => {

            delete selections[category];

            $(`select-${category}`).value = "";
        });

        $("build-name").value = "";

        updateBuilder();
    }


    /* 14 — ADD CUSTOM BUILD TO CART */

    async function addBuildToCart() {

        if (addingBuild) return;

        if (
            selectedProducts().length !== categories.length
        ) {

            return;
        }

        const compatibility =
            checkCompatibility();

        if (
            compatibility.some(
                result => result.status === "error"
            )
        ) {

            updateBuilder();

            return;
        }

        const hasWarnings = compatibility.some(

            result => result.status === "warning"

        );

        if (
            hasWarnings &&
            !window.confirm(
                "This configuration has compatibility advisories that require manual verification. Continue with the simulated purchase?"
            )
        ) {

            return;
        }

        const componentIds = categories.map(

            category => selections[category].id

        );

        const buildName = $("build-name")
            .value
            .trim()
            .slice(0, 40) ||
            "ASTRIX Custom Gaming PC";

        addingBuild = true;

        $("add-build-cart").disabled = true;

        $("build-action-message").textContent =
            "Adding your custom build to the cart...";

        try {

            /*
               Use the shared Astrix cart system.

               The existing main.js accepts the
               selected component IDs and creates
               a custom-build cart item.
            */

            const previousCart = JSON.parse(

                localStorage.getItem("astrixCart") ||
                "[]"

            );

            const previousIds = new Set(

                Array.isArray(previousCart)

                    ? previousCart.map(item => item.id)

                    : []

            );

            const result = await Astrix.addBuildToCart(
                componentIds
            );

            if (result === false) {

                throw new Error(
                    "Unable to add custom build."
                );
            }

            /*
               Apply the optional custom build name
               to the newly created cart entry.
            */

            const cart = JSON.parse(

                localStorage.getItem("astrixCart") ||
                "[]"

            );

            if (!Array.isArray(cart)) {

                throw new Error(
                    "Invalid cart data."
                );
            }

            const newBuild = cart.find(item =>

                item.type === "custom-build" &&
                !previousIds.has(item.id) &&
                Array.isArray(item.componentIds) &&
                item.componentIds.length === componentIds.length &&
                componentIds.every(
                    id => item.componentIds.includes(id)
                )

            );

            if (!newBuild) {

                throw new Error(
                    "The new custom build could not be confirmed in the cart."
                );
            }

            newBuild.name = buildName;

            localStorage.setItem(

                "astrixCart",

                JSON.stringify(cart)

            );

            window.location.href = "cart.html";

        } catch (error) {

            console.error(
                "Unable to add custom build:",
                error
            );

            addingBuild = false;

            updateBuilder();

            $("build-action-message").textContent =

                "The build could not be fully saved. Check your cart before trying again.";
        }
    }


    /* 15 — INITIALISE EVENTS */

    function initEvents() {

        initSelectors();

        $("reset-build").addEventListener(
            "click",
            resetBuild
        );

        $("add-build-cart").addEventListener(
            "click",
            addBuildToCart
        );
    }


    /* 16 — LOAD PRODUCT DATABASE */

    try {

        await Astrix.loadProducts();

        products = Astrix.getProducts().filter(

            product =>
                categories.includes(product.category)

        );

        if (!products.length) {

            throw new Error(
                "No components available."
            );
        }

        populateSelectors();

        initEvents();

        updateBuilder();

        $("builder-loading").hidden = true;

        $("builder-error").hidden = true;

        $("builder-interface").hidden = false;

        $("reset-build").disabled = false;

    } catch (error) {

        console.error(
            "PC Builder initialization failed:",
            error
        );

        $("builder-loading").hidden = true;

        $("builder-interface").hidden = true;

        $("builder-error").hidden = false;

        $("builder-error").innerHTML =

            Astrix.emptyState(

                "PC Builder Unavailable",

                "We could not load the available hardware. Please return to the component catalogue or try again later.",

                "components.html",

                "Explore Components",

                "pc-case"
            );
    }
}


/* 17 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initPCBuilder
    );

} else {

    initPCBuilder();
}


/* END OF ASTRIX CUSTOM PC BUILDER */
