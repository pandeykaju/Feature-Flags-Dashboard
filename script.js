
// LocalStorage Key
const STORAGE_KEY = "featureFlags";

// Default Feature Flag State
const defaultFlags = Object.freeze({
    banner: true,
    dark: false,
    feedback: true
});

// Application State
let featureFlags = loadFlags();

// DOM Elements
const websitePreview = document.getElementById("website-preview");
const announcementBanner = document.getElementById("announcement-banner");
const feedbackWidget = document.getElementById("feedback-widget");

const totalCount = document.getElementById("total-count");
const enabledCount = document.getElementById("enabled-count");
const disabledCount = document.getElementById("disabled-count");

const resetButton = document.getElementById("reset-btn");
const feedbackButton = document.getElementById("feedback-btn");
const notification = document.getElementById("notification");

// Feature Configuration
const featureConfig = {
    banner: {
        toggle: document.getElementById("banner-toggle"),
        status: document.getElementById("banner-status"),
        update: (enabled) => {
            announcementBanner.classList.toggle("hidden", !enabled);
        }
    },

    dark: {
        toggle: document.getElementById("dark-toggle"),
        status: document.getElementById("dark-status"),
        update: (enabled) => {
            websitePreview.classList.toggle("dark-mode", enabled);
        }
    },

    feedback: {
        toggle: document.getElementById("feedback-toggle"),
        status: document.getElementById("feedback-status"),
        update: (enabled) => {
            feedbackWidget.classList.toggle("hidden", !enabled);
        }
    }
};

// Load Saved Feature Flags
function loadFlags() {
    try {
        const savedFlags = localStorage.getItem(STORAGE_KEY);

        if (savedFlags) {
            const parsedFlags = JSON.parse(savedFlags);
            const restoredFlags = { ...defaultFlags };

            // Validate Saved Values
            for (const key of Object.keys(defaultFlags)) {
                if (typeof parsedFlags?.[key] === "boolean") {
                    restoredFlags[key] = parsedFlags[key];
                }
            }

            return restoredFlags;
        }
    } catch (error) {
        console.error("Unable to load feature flags:", error);
    }

    return { ...defaultFlags };
}

// Save Feature Flags
function saveFlags() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(featureFlags)
        );

        return true;
    } catch (error) {
        console.error("Unable to save feature flags:", error);
        return false;
    }
}

// Update Status Label
function updateStatus(element, enabled) {
    element.textContent = enabled ? "Enabled" : "Disabled";

    element.classList.toggle("enabled", enabled);
    element.classList.toggle("disabled", !enabled);
}

// Update Summary Cards
function updateSummary() {
    const values = Object.values(featureFlags);

    const total = values.length;
    const enabled = values.filter(Boolean).length;
    const disabled = total - enabled;

    totalCount.textContent = total;
    enabledCount.textContent = enabled;
    disabledCount.textContent = disabled;
}

// Render Dashboard
function renderDashboard() {
    for (const [key, config] of Object.entries(featureConfig)) {
        const enabled = featureFlags[key];

        config.toggle.checked = enabled;

        updateStatus(config.status, enabled);

        config.update(enabled);
    }

    updateSummary();
}

// Notification Function
let notificationTimer;

function showNotification(message) {
    clearTimeout(notificationTimer);

    notification.textContent = message;

    notificationTimer = setTimeout(() => {
        notification.textContent = "";
    }, 3000);
}

// Handle Feature Toggle Events
for (const [key, config] of Object.entries(featureConfig)) {
    config.toggle.addEventListener("change", (event) => {

        featureFlags[key] = event.target.checked;

        renderDashboard();

        if (saveFlags()) {
            showNotification("Feature settings updated successfully.");
        } else {
            showNotification("Updated, but settings could not be saved.");
        }
    });
}

// Reset to Default Settings
resetButton.addEventListener("click", () => {

    featureFlags = { ...defaultFlags };

    renderDashboard();

    try {
        localStorage.removeItem(STORAGE_KEY);

        showNotification("All feature flags restored to defaults.");
    } catch (error) {
        console.error("Unable to clear saved settings:", error);

        showNotification("Reset applied, but saved data could not be cleared.");
    }
});

// Sample Feedback Button
feedbackButton.addEventListener("click", () => {
    alert("Thank you for trying our feedback feature!");
});

// Initialize Dashboard
renderDashboard();
