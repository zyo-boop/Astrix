
/* ==================================================
   ASTRIX — CONTACT FORM
   IMD318 Corporate Website Project
   ================================================== */

"use strict";

function initContact() {

    const $ = id => document.getElementById(id);

    const form = $("contact-form");

    if (!form) return;

    const success = $("contact-success");
    const errorSummary = $("contact-error-summary");
    const submitButton = $("contact-submit");
    const message = $("contact-message");
    const characterCount = $("contact-character-count");


    /* 01 — FORM FIELDS */

    const fields = {

        name: $("contact-name"),

        email: $("contact-email"),

        phone: $("contact-phone"),

        category: $("contact-category"),

        subject: $("contact-subject"),

        message: $("contact-message"),

        consent: $("contact-consent")
    };


    /* 02 — ENQUIRY CATEGORIES */

    const categories = {

        general: "General Enquiry",

        product: "Product Information",

        "custom-pc": "Custom PC Consultation",

        upgrade: "Hardware Upgrades",

        warranty: "Warranty & Technical Support",

        order: "Order & Delivery",

        business: "Business & Bulk Purchases"
    };


    /* 03 — CHARACTER COUNTER */

    function updateCharacterCount() {

        const length = message.value.length;

        characterCount.textContent = `${length} / 1500`;

        if (length >= 1500) {

            characterCount.style.color = "#FCA5A5";

        } else if (length >= 1350) {

            characterCount.style.color = "#FBBF24";

        } else {

            characterCount.style.color = "";
        }
    }


    /* 04 — DISPLAY FIELD ERROR */

    function showError(field, errorMessage) {

        const errorElement = $(`${field.id}-error`);

        field.setAttribute("aria-invalid", "true");

        if (errorElement) {

            errorElement.textContent = errorMessage;
        }
    }


    /* 05 — CLEAR FIELD ERROR */

    function clearError(field) {

        const errorElement = $(`${field.id}-error`);

        field.removeAttribute("aria-invalid");

        if (errorElement) {

            errorElement.textContent = "";
        }
    }


    /* 06 — CLEAR ALL ERRORS */

    function clearAllErrors() {

        Object.values(fields).forEach(field => {

            clearError(field);

        });

        errorSummary.hidden = true;
    }


    /* 07 — VALIDATE FULL NAME */

    function validateName() {

        const value = fields.name.value.trim();

        if (!value) {

            return "Please enter your full name.";
        }

        if (value.length < 2) {

            return "Your name must contain at least 2 characters.";
        }

        if (value.length > 100) {

            return "Your name must not exceed 100 characters.";
        }

        if (!/\p{L}/u.test(value)) {

            return "Please enter a valid name.";
        }

        return "";
    }


    /* 08 — VALIDATE EMAIL */

    function validateEmail() {

        const value = fields.email.value.trim();

        if (!value) {

            return "Please enter an email address.";
        }

        if (value.length > 150) {

            return "Your email address must not exceed 150 characters.";
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(value)) {

            return "Please enter a valid email address.";
        }

        return "";
    }


    /* 09 — VALIDATE OPTIONAL PHONE NUMBER */

    function validatePhone() {

        const value = fields.phone.value.trim();

        if (!value) {

            return "";
        }

        if (value.length > 20) {

            return "Your phone number must not exceed 20 characters.";
        }

        const phonePattern = /^\+?[\d\s()-]+$/;

        if (!phonePattern.test(value)) {

            return "Please enter a valid phone number.";
        }

        const digits = value.replace(/\D/g, "");

        if (digits.length < 7 || digits.length > 15) {

            return "Please enter a phone number containing 7 to 15 digits.";
        }

        return "";
    }


    /* 10 — VALIDATE ENQUIRY CATEGORY */

    function validateCategory() {

        const value = fields.category.value;

        if (!Object.prototype.hasOwnProperty.call(categories, value)) {

            return "Please select an enquiry category.";
        }

        return "";
    }


    /* 11 — VALIDATE SUBJECT */

    function validateSubject() {

        const value = fields.subject.value.trim();

        if (!value) {

            return "Please enter a subject.";
        }

        if (value.length < 5) {

            return "Your subject must contain at least 5 characters.";
        }

        if (value.length > 120) {

            return "Your subject must not exceed 120 characters.";
        }

        return "";
    }


    /* 12 — VALIDATE MESSAGE */

    function validateMessage() {

        const value = fields.message.value.trim();

        if (!value) {

            return "Please enter your message.";
        }

        if (value.length < 20) {

            return "Your message must contain at least 20 characters.";
        }

        if (value.length > 1500) {

            return "Your message must not exceed 1500 characters.";
        }

        return "";
    }


    /* 13 — VALIDATE ACKNOWLEDGEMENT */

    function validateConsent() {

        if (!fields.consent.checked) {

            return "Please acknowledge the academic demonstration notice.";
        }

        return "";
    }


    /* 14 — VALIDATOR COLLECTION */

    const validators = {

        name: validateName,

        email: validateEmail,

        phone: validatePhone,

        category: validateCategory,

        subject: validateSubject,

        message: validateMessage,

        consent: validateConsent
    };


    /* 15 — VALIDATE INDIVIDUAL FIELD */

    function validateField(key) {

        const field = fields[key];

        const validator = validators[key];

        if (!field || !validator) {

            return true;
        }

        const errorMessage = validator();

        if (errorMessage) {

            showError(field, errorMessage);

            return false;
        }

        clearError(field);

        return true;
    }


    /* 16 — VALIDATE COMPLETE FORM */

    function validateForm() {

        clearAllErrors();

        let firstInvalidField = null;

        let invalidCount = 0;

        Object.keys(fields).forEach(key => {

            const valid = validateField(key);

            if (!valid) {

                invalidCount++;

                if (!firstInvalidField) {

                    firstInvalidField = fields[key];
                }
            }
        });

        if (invalidCount > 0) {

            errorSummary.textContent =

                `Please review ${invalidCount} highlighted ` +

                `${invalidCount === 1 ? "field" : "fields"} ` +

                "before submitting your enquiry.";

            errorSummary.hidden = false;

            if (firstInvalidField) {

                firstInvalidField.focus();
            }

            return false;
        }

        return true;
    }


    /* 17 — GENERATE DEMONSTRATION REFERENCE */

    function generateReference() {

        const year = new Intl.DateTimeFormat("en-MY", {

            year: "numeric",

            timeZone: "Asia/Kuala_Lumpur"

        }).format(new Date());

        const randomNumber = Math.floor(

            10000 + Math.random() * 90000

        );

        return `AST-ENQ-${year}-${randomNumber}`;
    }


    /* 18 — FORMAT MALAYSIAN DATE AND TIME */

    function formatDate(date) {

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


    /* 19 — DISPLAY SUCCESS STATE */

    function showSuccess() {

        const reference = generateReference();

        const category = categories[fields.category.value];

        const submissionDate = formatDate(new Date());

        $("contact-reference").textContent = reference;

        $("contact-success-category").textContent = category;

        $("contact-success-date").textContent = submissionDate;


        /* Remove entered contact information */

        form.reset();

        clearAllErrors();

        updateCharacterCount();


        /* Display confirmation */

        form.hidden = true;

        success.hidden = false;

        success.focus();
    }


    /* 20 — HANDLE FORM SUBMISSION */

    function handleSubmit(event) {

        event.preventDefault();

        if (!validateForm()) {

            return;
        }

        /*
           Academic demonstration only.

           No network requests are made.
           No emails are sent.
           No contact information is saved
           in localStorage or sessionStorage.
        */

        showSuccess();
    }


    /* 21 — RESET FORM */

    function handleReset() {

        clearAllErrors();

        /*
           The browser resets field values after
           the reset event has been dispatched.
        */

        window.setTimeout(() => {

            updateCharacterCount();

        }, 0);
    }


    /* 22 — START NEW ENQUIRY */

    function startNewEnquiry() {

        form.reset();

        clearAllErrors();

        updateCharacterCount();

        $("contact-reference").textContent = "—";

        $("contact-success-category").textContent = "—";

        $("contact-success-date").textContent = "—";

        success.hidden = true;

        form.hidden = false;

        fields.name.focus();
    }


    /* 23 — OPTIONAL CATEGORY FROM URL */

    function applyCategoryParameter() {

        const parameters = new URLSearchParams(

            window.location.search

        );

        const category = parameters.get("category");

        if (

            category &&

            Object.prototype.hasOwnProperty.call(

                categories,

                category

            )

        ) {

            fields.category.value = category;
        }
    }


    /* 24 — LIVE FIELD VALIDATION */

    function initLiveValidation() {

        Object.entries(fields).forEach(([key, field]) => {

            if (

                field.type === "checkbox" ||

                field.tagName === "SELECT"

            ) {

                field.addEventListener("change", () => {

                    validateField(key);

                    updateErrorSummary();
                });

            } else {

                field.addEventListener("blur", () => {

                    if (

                        field.value.trim() ||

                        field.getAttribute("aria-invalid") === "true"

                    ) {

                        validateField(key);

                        updateErrorSummary();
                    }
                });

                field.addEventListener("input", () => {

                    if (

                        field.getAttribute("aria-invalid") === "true"

                    ) {

                        validateField(key);

                        updateErrorSummary();
                    }
                });
            }
        });
    }


    /* 25 — UPDATE ERROR SUMMARY */

    function updateErrorSummary() {

        if (errorSummary.hidden) {

            return;
        }

        const invalidCount = Object.values(fields).filter(

            field =>

                field.getAttribute("aria-invalid") === "true"

        ).length;

        if (invalidCount === 0) {

            errorSummary.hidden = true;

        } else {

            errorSummary.textContent =

                `Please review ${invalidCount} highlighted ` +

                `${invalidCount === 1 ? "field" : "fields"} ` +

                "before submitting your enquiry.";
        }
    }


    /* 26 — EVENT LISTENERS */

    function initEvents() {

        form.addEventListener(

            "submit",

            handleSubmit

        );

        form.addEventListener(

            "reset",

            handleReset

        );

        message.addEventListener(

            "input",

            updateCharacterCount

        );

        $("contact-new-enquiry").addEventListener(

            "click",

            startNewEnquiry

        );

        initLiveValidation();
    }


    /* 27 — INITIALISE CONTACT PAGE */

    initEvents();

    applyCategoryParameter();

    updateCharacterCount();

    submitButton.disabled = false;
}


/* 28 — INITIALISATION */

if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        initContact

    );

} else {

    initContact();
}


/* END OF ASTRIX CONTACT FORM JAVASCRIPT */
