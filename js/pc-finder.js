
/* ==================================================
   ASTRIX — BUDGET PC FINDER
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

async function initPCFinder() {

    const $ = id => document.getElementById(id);

    const form = $("finder-form");

    const questionNames = [
        "budget",
        "usage",
        "resolution"
    ];

    let currentStep = 1;

    let gamingPCs = [];


    /* 01 — BUDGET CONFIGURATION */

    const budgets = {

        entry: {
            min: 1500,
            max: 2499,
            label: "RM1,500 – RM2,499"
        },

        mainstream: {
            min: 2500,
            max: 3999,
            label: "RM2,500 – RM3,999"
        },

        performance: {
            min: 4000,
            max: 5999,
            label: "RM4,000 – RM5,999"
        },

        "high-end": {
            min: 6000,
            max: 9999,
            label: "RM6,000 – RM9,999"
        },

        flagship: {
            min: 10000,
            max: Infinity,
            label: "RM10,000 and Above"
        }
    };


    /* 02 — USAGE AND RESOLUTION LABELS */

    const usageLabels = {

        gaming: "Gaming",

        competitive: "Competitive Gaming",

        creation: "Content Creation",

        productivity: "Study & Work"
    };

    const resolutionLabels = {

        "1080p": "1080p Full HD",

        "1440p": "1440p Quad HD",

        "4k": "4K Ultra HD",

        unsure: "Not Sure"
    };


    /* 03 — PREDEFINED HARDWARE PROFILES */

    /*
       These profiles are illustrative selection
       criteria, not measured gaming benchmarks.

       GPU and CPU scores are relative values
       used only by the Astrix PC Finder.
    */

    const profiles = {

        "pulse-spark": {
            cpu: 2,
            gpu: 1,
            memory: 16,
            resolution: 1,
            dedicatedGPU: false
        },

        "pulse-volt": {
            cpu: 2,
            gpu: 3,
            memory: 16,
            resolution: 1,
            dedicatedGPU: true
        },

        "pulse-surge": {
            cpu: 2,
            gpu: 2,
            memory: 16,
            resolution: 1,
            dedicatedGPU: true
        },

        "nova-ignite": {
            cpu: 3,
            gpu: 4,
            memory: 16,
            resolution: 1,
            dedicatedGPU: true
        },

        "nova-flare": {
            cpu: 3,
            gpu: 4,
            memory: 16,
            resolution: 1,
            dedicatedGPU: true
        },

        "nova-burst": {
            cpu: 4,
            gpu: 5,
            memory: 32,
            resolution: 1,
            dedicatedGPU: true
        },

        "eclipse-shadow": {
            cpu: 4,
            gpu: 6,
            memory: 32,
            resolution: 2,
            dedicatedGPU: true
        },

        "eclipse-lunar": {
            cpu: 5,
            gpu: 7,
            memory: 32,
            resolution: 2,
            dedicatedGPU: true
        },

        "eclipse-solar": {
            cpu: 6,
            gpu: 8,
            memory: 32,
            resolution: 2,
            dedicatedGPU: true
        },

        "titan-forge": {
            cpu: 7,
            gpu: 7,
            memory: 32,
            resolution: 2,
            dedicatedGPU: true
        },

        "titan-prime": {
            cpu: 8,
            gpu: 8,
            memory: 32,
            resolution: 3,
            dedicatedGPU: true
        },

        "titan-ultra": {
            cpu: 8,
            gpu: 9,
            memory: 64,
            resolution: 3,
            dedicatedGPU: true
        },

        "infinity-zenith": {
            cpu: 9,
            gpu: 9,
            memory: 64,
            resolution: 3,
            dedicatedGPU: true
        },

        "infinity-apex": {
            cpu: 10,
            gpu: 10,
            memory: 64,
            resolution: 3,
            dedicatedGPU: true
        },

        "infinity-omega": {
            cpu: 10,
            gpu: 10,
            memory: 96,
            resolution: 3,
            dedicatedGPU: true
        }
    };


    /* 04 — HELPER FUNCTIONS */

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

    function getAnswer(name) {

        const selected = form.querySelector(
            `input[name="${name}"]:checked`
        );

        return selected ? selected.value : "";
    }

    function getAnswers() {

        return {

            budget: getAnswer("budget"),

            usage: getAnswer("usage"),

            resolution: getAnswer("resolution")
        };
    }

    function getProfile(product) {

        const filename = String(product.image || "")
            .split("/")
            .pop()
            .replace(/\.[^.]+$/, "")
            .toLowerCase();

        if (profiles[filename]) {

            return profiles[filename];
        }

        const productName = String(product.name || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");

        const matchingProfile = Object.keys(profiles)
            .find(key => productName.includes(key));

        return matchingProfile
            ? profiles[matchingProfile]
            : null;
    }

    function getResolutionLevel(resolution) {

        const levels = {

            "1080p": 1,

            "1440p": 2,

            "4k": 3,

            unsure: 0
        };

        return levels[resolution] || 0;
    }


    /* 05 — QUESTIONNAIRE PROGRESS */

    function updateProgress() {

        const completed = questionNames.filter(

            name => Boolean(getAnswer(name))

        ).length;

        const percentage = Math.round(
            completed / questionNames.length * 100
        );

        $("finder-step-title").textContent =
            `Question ${currentStep} of 3`;

        $("finder-progress-percent").textContent =
            `${percentage}%`;

        $("finder-progress-bar").style.width =
            `${percentage}%`;

        $("finder-progress-track").setAttribute(
            "aria-valuenow",
            String(completed)
        );
    }


    /* 06 — SELECTED OPTION STYLING */

    function updateSelectedOptions() {

        form.querySelectorAll(".finder-option")
            .forEach(option => {

                const input =
                    option.querySelector("input");

                const selected =
                    Boolean(input?.checked);

                option.classList.toggle(
                    "active",
                    selected
                );

                option.style.borderColor = selected

                    ? "#8B5CF6"

                    : "";

                option.style.background = selected

                    ? "rgba(139, 92, 246, 0.12)"

                    : "";
            });
    }


    /* 07 — QUESTION NAVIGATION */

    function showStep(step, focus = true) {

        currentStep = Math.max(
            1,
            Math.min(3, step)
        );

        form.querySelectorAll(".finder-step")
            .forEach(section => {

                section.hidden =

                    Number(section.dataset.step) !==
                    currentStep;
            });

        $("finder-back").disabled =
            currentStep === 1;

        $("finder-next").hidden =
            currentStep === 3;

        $("finder-submit").hidden =
            currentStep !== 3;

        $("finder-validation").hidden = true;

        updateProgress();

        updateSelectedOptions();

        if (focus) {

            const section = $(
                `finder-step-${currentStep}`
            );

            section.querySelector("h2")?.focus({
                preventScroll: true
            });

            section.scrollIntoView({

                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth",

                block: "start"
            });
        }
    }


    /* 08 — QUESTION VALIDATION */

    function validateStep() {

        const question =
            questionNames[currentStep - 1];

        const answer = getAnswer(question);

        if (!answer) {

            $("finder-validation").hidden = false;

            return false;
        }

        $("finder-validation").hidden = true;

        return true;
    }


    /* 09 — RECOMMENDATION SCORING */

    function scoreProduct(product, answers) {

        const profile = getProfile(product);

        if (!profile) return -Infinity;

        const budget = budgets[answers.budget];

        const targetResolution =
            getResolutionLevel(answers.resolution);

        let score = 0;


        /* GAMING */

        if (answers.usage === "gaming") {

            score += profile.gpu * 6;

            score += profile.cpu * 2;

            score += Math.min(profile.memory, 32) / 4;

            if (!profile.dedicatedGPU) {

                score -= 20;
            }
        }


        /* COMPETITIVE GAMING */

        if (answers.usage === "competitive") {

            score += profile.cpu * 6;

            score += profile.gpu * 4;

            score += Math.min(profile.memory, 32) / 4;

            if (!profile.dedicatedGPU) {

                score -= 15;
            }

            if (
                /9800x3d|9950x3d/i.test(
                    String(product.specifications?.cpu || "")
                )
            ) {

                score += 8;
            }
        }


        /* CONTENT CREATION */

        if (answers.usage === "creation") {

            score += profile.cpu * 6;

            score += profile.gpu * 4;

            score += profile.memory / 2;

            const gpuName = String(
                product.specifications?.gpu || ""
            );

            if (/RTX/i.test(gpuName)) {

                score += 5;
            }
        }


        /* STUDY AND WORK */

        if (answers.usage === "productivity") {

            score += Math.min(profile.cpu, 5) * 4;

            score += Math.min(profile.memory, 32) / 2;

            /*
               Avoid recommending unnecessarily
               expensive hardware for everyday tasks.
            */

            score -= Number(product.price) / 200;
        }


        /* RESOLUTION MATCH */

        if (
            targetResolution > 0 &&
            answers.usage !== "productivity"
        ) {

            if (
                profile.resolution >= targetResolution
            ) {

                score += 25;

            } else {

                score -=

                    (targetResolution -
                    profile.resolution) * 35;
            }
        }


        /* BUDGET PREFERENCE */

        if (
            Number(product.price) >= budget.min &&
            Number(product.price) <= budget.max &&
            answers.usage !== "productivity"
        ) {

            score += 10;
        }


        /* VALUE ADJUSTMENT */

        if (answers.usage !== "productivity") {

            score -= Number(product.price) / 1500;
        }

        return score;
    }


    /* 10 — FIND SUITABLE PRODUCTS */

    function findRecommendations(answers) {

        const budget = budgets[answers.budget];

        const available = gamingPCs.filter(

            product =>

                product.inStock &&
                getProfile(product) !== null &&
                Number.isFinite(Number(product.price))

        );

        const withinBudget = available.filter(

            product =>

                Number(product.price) <= budget.max

        );

        const ranked = withinBudget

            .map(product => ({

                product,

                score: scoreProduct(product, answers)

            }))

            .sort((a, b) =>

                b.score - a.score ||

                a.product.price - b.product.price

            );

        if (ranked.length > 0) {

            return {

                primary: ranked[0].product,

                alternatives: ranked
                    .slice(1, 3)
                    .map(item => item.product),

                overBudget: false
            };
        }


        /* NO PRODUCTS WITHIN BUDGET */

        const cheapest = available

            .slice()

            .sort((a, b) => a.price - b.price);

        return {

            primary: cheapest[0] || null,

            alternatives: [],

            overBudget: cheapest.length > 0
        };
    }


    /* 11 — DISPLAY USER PREFERENCES */

    function renderPreferences(answers) {

        $("result-budget").textContent =
            budgets[answers.budget].label;

        $("result-usage").textContent =
            usageLabels[answers.usage];

        $("result-resolution").textContent =
            resolutionLabels[answers.resolution];
    }


    /* 12 — BUDGET AND PERFORMANCE ADVISORIES */

    function renderAdvisory(
        product,
        answers,
        overBudget
    ) {

        const messages = [];

        const profile = getProfile(product);

        const budget = budgets[answers.budget];

        const target =
            getResolutionLevel(answers.resolution);

        if (overBudget) {

            const difference =
                Number(product.price) - budget.max;

            messages.push(

                `No available configuration fits your selected budget. The displayed system exceeds your budget by ${formatPrice(difference)}.`
            );
        }

        if (
            profile &&
            target > profile.resolution &&
            answers.usage !== "productivity"
        ) {

            messages.push(

                "Your selected budget may not provide the intended performance at your preferred gaming resolution. Consider a lower resolution, reduced graphics settings or a higher budget."
            );
        }

        if (
            profile &&
            !profile.dedicatedGPU &&
            answers.usage !== "productivity"
        ) {

            messages.push(

                "This configuration uses integrated graphics and is primarily suited to lighter gaming and everyday computing."
            );
        }

        if (
            answers.usage === "creation" &&
            profile.memory < 32
        ) {

            messages.push(

                "For demanding video editing, rendering and multitasking, a configuration with 32GB of memory or more may be preferable."
            );
        }

        if (
            answers.usage === "productivity" &&
            Number(product.price) < budget.min
        ) {

            messages.push(

                "A more affordable system has been selected because everyday study and work tasks may not require your full budget."
            );
        }

        const advisory = $("finder-advisory");

        advisory.hidden = messages.length === 0;

        advisory.innerHTML = messages.length

            ? `
                ${icon("triangle-alert")}

                <div>

                    <strong>
                        Recommendation Advisory
                    </strong>

                    ${messages.map(message => `

                        <p style="margin-top: 8px;">

                            ${escape(message)}

                        </p>

                    `).join("")}

                </div>
            `

            : "";
    }


    /* 13 — PRIMARY PRODUCT RECOMMENDATION */

    function renderPrimary(product, overBudget) {

        const specs = product.specifications || {};

        const specificationKeys = [

            ["cpu", "Processor"],

            ["gpu", "Graphics Card"],

            ["ram", "Memory"],

            ["storage", "Storage"],

            ["resolution", "Target Resolution"],

            ["psu", "Power Supply"]
        ];

        const specificationHTML = specificationKeys

            .filter(([key]) =>

                specs[key] !== undefined &&
                specs[key] !== null &&
                specs[key] !== ""

            )

            .map(([key, label]) => `

                <div style="
                    background: #0D0D12;
                    border: 1px solid #30303E;
                    border-radius: 8px;
                    padding: 12px;
                ">

                    <span class="text-muted"
                          style="font-size: 12px;">

                        ${escape(label)}

                    </span>

                    <strong style="
                        display: block;
                        margin-top: 5px;
                        font-size: 14px;
                    ">

                        ${escape(
                            Array.isArray(specs[key])

                                ? specs[key].join(", ")

                                : Astrix.formatValue(
                                    key,
                                    specs[key]
                                )
                        )}

                    </strong>

                </div>

            `).join("");

        $("primary-recommendation").innerHTML = `

            <article class="feature-card"
                     style="
                        border: 1px solid #8B5CF6;
                        padding: clamp(20px, 4vw, 36px);
                     ">

                <div class="grid grid-2"
                     style="align-items: center;">


                    <!-- PRODUCT IMAGE -->

                    <div style="
                        background: radial-gradient(
                            ellipse at center,
                            rgba(139, 92, 246, 0.18),
                            transparent 70%
                        );
                        border-radius: 12px;
                        padding: 16px;
                    ">

                        <img
                            src="${escape(product.image)}"
                            alt="${escape(product.name)}"
                            data-product-image
                            style="
                                width: 100%;
                                height: 320px;
                                object-fit: contain;
                            "
                        >

                    </div>


                    <!-- PRODUCT INFORMATION -->

                    <div>

                        <span class="badge badge-primary">

                            ${overBudget

                                ? "Closest Available Option"

                                : "Recommended Match"
                            }

                        </span>

                        <span class="eyebrow"
                              style="
                                display: block;
                                margin-top: 18px;
                              ">

                            ${escape(product.series || "ASTRIX")}

                        </span>

                        <h2 style="margin-top: 8px;">

                            ${escape(product.name)}

                        </h2>

                        <p class="text-muted">

                            ${escape(
                                product.description ||
                                "Discover your recommended Astrix gaming PC."
                            )}

                        </p>

                        <strong class="product-price"
                                style="
                                    display: block;
                                    font-size: 36px;
                                    margin: 20px 0;
                                ">

                            ${escape(formatPrice(product.price))}

                        </strong>

                        <div class="grid grid-2">

                            ${specificationHTML}

                        </div>


                        <!-- PRODUCT ACTIONS -->

                        <div class="hero-actions"
                             style="margin-top: 24px;">

                            <a
                                href="product.html?id=${encodeURIComponent(product.id)}"
                                class="btn btn-primary">

                                View Product

                                ${icon("arrow-right")}

                            </a>

                            <button
                                class="btn btn-outline"
                                type="button"
                                data-action="cart"
                                data-id="${escape(product.id)}">

                                ${icon("shopping-cart")}

                                Add to Cart

                            </button>

                        </div>

                        <div class="hero-actions"
                             style="margin-top: 12px;">

                            <button
                                class="btn btn-secondary"
                                type="button"
                                data-action="compare"
                                data-id="${escape(product.id)}"
                                data-category="${escape(product.category)}"
                                aria-pressed="false">

                                ${icon("arrow-left-right")}

                                Compare

                            </button>

                            <button
                                class="btn btn-secondary"
                                type="button"
                                data-action="wishlist"
                                data-id="${escape(product.id)}"
                                aria-pressed="false">

                                ${icon("heart")}

                                Wishlist

                            </button>

                        </div>

                    </div>

                </div>

            </article>
        `;
    }


    /* 14 — RECOMMENDATION REASONS */

    function renderReasons(
        product,
        answers,
        overBudget
    ) {

        const profile = getProfile(product);

        const budget = budgets[answers.budget];

        const reasons = [];

        const target =
            getResolutionLevel(answers.resolution);


        /* BUDGET REASON */

        if (!overBudget) {

            reasons.push({

                title: "Within Your Budget",

                description:

                    `At ${formatPrice(product.price)}, this configuration stays within your selected spending limit.`

            });

        } else {

            reasons.push({

                title: "Closest Available Configuration",

                description:

                    "This is the lowest-priced available configuration, although it exceeds your selected budget."

            });
        }


        /* PRIMARY USAGE REASON */

        const usageReasons = {

            gaming: {

                title: "Gaming-Focused Selection",

                description:

                    "Selected by prioritising graphics capability, processor performance and available memory."

            },

            competitive: {

                title: "Competitive Gaming Focus",

                description:

                    "Selected by giving additional importance to processor performance and graphics capability for responsive gameplay."

            },

            creation: {

                title: "Creative Workload Focus",

                description:

                    "Selected by considering processor capability, graphics hardware and memory capacity for creative applications."

            },

            productivity: {

                title: "Practical Everyday Computing",

                description:

                    "Selected by balancing everyday computing requirements against hardware cost to avoid unnecessary spending."

            }
        };

        reasons.push(
            usageReasons[answers.usage]
        );


        /* RESOLUTION REASON */

        if (
            target > 0 &&
            answers.usage !== "productivity"
        ) {

            if (profile.resolution >= target) {

                reasons.push({

                    title: "Resolution Preference",

                    description:

                        `The configuration meets or exceeds the catalogue's intended ${resolutionLabels[answers.resolution]} gaming category. Actual performance will vary.`

                });

            } else {

                reasons.push({

                    title: "Resolution Trade-Off",

                    description:

                        "This configuration is a budget-based compromise. Your preferred gaming resolution may require stronger graphics hardware."

                });
            }
        }


        /* MEMORY REASON */

        reasons.push({

            title: "System Memory",

            description:

                `Includes ${profile.memory}GB of memory for gaming, multitasking and general computing workloads.`

        });

        $("recommendation-reasons").innerHTML =

            reasons.map(reason => `

                <div style="
                    display: flex;
                    align-items: flex-start;
                    gap: 14px;
                    padding: 16px 0;
                    border-bottom: 1px solid #30303E;
                ">

                    <span class="text-primary"
                          style="flex-shrink: 0;">

                        ${icon("check-circle")}

                    </span>

                    <div>

                        <strong>

                            ${escape(reason.title)}

                        </strong>

                        <p class="text-muted"
                           style="margin-top: 5px;">

                            ${escape(reason.description)}

                        </p>

                    </div>

                </div>

            `).join("");
    }


    /* 15 — ALTERNATIVE PRODUCTS */

    function renderAlternatives(products) {

        const section = $(
            "alternative-recommendations-section"
        );

        section.hidden = products.length === 0;

        $("alternative-recommendations").innerHTML =

            products.map(

                product => Astrix.productCard(product)

            ).join("");
    }


    /* 16 — DISPLAY RECOMMENDATION RESULTS */

    function showResults() {

        const answers = getAnswers();

        if (
            !budgets[answers.budget] ||
            !usageLabels[answers.usage] ||
            !resolutionLabels[answers.resolution]
        ) {

            const missingIndex = questionNames.findIndex(

                name => !getAnswer(name)

            );

            showStep(
                missingIndex >= 0
                    ? missingIndex + 1
                    : 1
            );

            $("finder-validation").hidden = false;

            return;
        }

        const recommendations =
            findRecommendations(answers);

        renderPreferences(answers);

        const primary = recommendations.primary;

        $("primary-recommendation-section").hidden =
            false;

        $("recommendation-reasons-section").hidden =
            !primary;

        if (!primary) {

            $("finder-advisory").hidden = true;

            $("primary-recommendation").innerHTML =

                Astrix.emptyState(

                    "No Available Configurations",

                    "No gaming PCs are currently available for recommendation. Please explore our full catalogue.",

                    "gaming-pcs.html",

                    "Browse Gaming PCs",

                    "pc-case"
                );

            renderAlternatives([]);

        } else {

            renderAdvisory(

                primary,

                answers,

                recommendations.overBudget
            );

            renderPrimary(

                primary,

                recommendations.overBudget
            );

            renderReasons(

                primary,

                answers,

                recommendations.overBudget
            );

            renderAlternatives(
                recommendations.alternatives
            );
        }

        $("finder-interface").hidden = true;

        $("finder-results").hidden = false;

        Astrix.syncProductButtons();

        $("finder-results-title").focus({

            preventScroll: true

        });

        $("finder-results").scrollIntoView({

            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "auto" : "smooth",

            block: "start"
        });
    }


    /* 17 — RESTART QUESTIONNAIRE */

    function restartFinder() {

        form.reset();

        $("finder-results").hidden = true;

        $("finder-interface").hidden = false;

        $("finder-advisory").hidden = true;

        $("primary-recommendation").innerHTML = "";

        $("recommendation-reasons").innerHTML = "";

        $("alternative-recommendations").innerHTML = "";

        showStep(1);
    }


    /* 18 — EVENT LISTENERS */

    function initEvents() {

        form.addEventListener("change", event => {

            if (
                event.target.matches(
                    'input[type="radio"]'
                )
            ) {

                $("finder-validation").hidden = true;

                updateSelectedOptions();

                updateProgress();
            }
        });

        $("finder-next").addEventListener(

            "click",

            () => {

                if (validateStep()) {

                    showStep(currentStep + 1);
                }
            }
        );

        $("finder-back").addEventListener(

            "click",

            () => {

                showStep(currentStep - 1);
            }
        );

        form.addEventListener("submit", event => {

            event.preventDefault();

            if (!validateStep()) return;

            if (currentStep < 3) {

                showStep(currentStep + 1);

                return;
            }

            showResults();
        });

        $("finder-restart").addEventListener(

            "click",

            restartFinder
        );
    }


    /* 19 — LOAD GAMING PC DATABASE */

    try {

        await Astrix.loadProducts();

        gamingPCs = Astrix.getByCategory(
            "gaming-pcs"
        );

        if (
            !Array.isArray(gamingPCs) ||
            gamingPCs.length === 0
        ) {

            throw new Error(
                "Gaming PC database is unavailable."
            );
        }

        initEvents();

        $("finder-loading").hidden = true;

        $("finder-error").hidden = true;

        $("finder-interface").hidden = false;

        showStep(1, false);

    } catch (error) {

        console.error(
            "PC Finder initialization failed:",
            error
        );

        $("finder-loading").hidden = true;

        $("finder-interface").hidden = true;

        $("finder-error").hidden = false;

        $("finder-error").innerHTML =

            Astrix.emptyState(

                "PC Finder Unavailable",

                "We could not load the gaming PC configurations. Please explore our gaming PC catalogue or try again later.",

                "gaming-pcs.html",

                "Explore Gaming PCs",

                "pc-case"
            );
    }
}


/* 20 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initPCFinder
    );

} else {

    initPCFinder();
}


/* END OF ASTRIX PC FINDER JAVASCRIPT */
