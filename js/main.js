import {
    state,
    restoreState,
    renderAll,
    selectProject,
    navigate,
    handleStorageChange
} from "./app.js";
import { showView, getFormData } from "./ui.js";
import { loadTheme, saveTheme } from "./services/storage.js";
import { loadPatterns } from "./services/patterns.js";
import { calculateGauge } from "./utils/calculator.js";
import { renderTemplates } from "./views/patternView.js";
import { renderCalculatorResult } from "./views/toolsView.js";
import { registerProjectEvents } from "./controllers/projectController.js";
import { registerPatternEvents } from "./controllers/patternController.js";
import { registerTrackerEvents } from "./controllers/trackerController.js";

function handleCalculatorSubmit(event) {
    event.preventDefault();

    try {
        const result = calculateGauge(getFormData(event.currentTarget));
        renderCalculatorResult(result);
    } catch (error) {
        alert(error.message);
    }
}

function toggleTheme() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = theme;
    saveTheme(theme);
}

function registerEvents() {
    registerProjectEvents();
    registerPatternEvents();
    registerTrackerEvents();

    document.querySelector("nav").addEventListener("click", (event) => {
        const button = event.target.closest("button[data-view]");

        if (button) {
            navigate(button.dataset.view);
        }
    });

    document.getElementById("active-project").addEventListener("change", (event) => {
        selectProject(event.target.value);
    });

    document.getElementById("calculator-form").addEventListener("submit", handleCalculatorSubmit);

    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);

    window.addEventListener("storage", handleStorageChange);
}

async function initialize() {
    try {
        restoreState();
        document.documentElement.dataset.theme = loadTheme();
    } catch (error) {
        console.error(error);
        alert("Saved data could not be loaded.");
        return;
    }

    registerEvents();
    showView(state.activeView);
    renderAll();

    try {
        state.templates = await loadPatterns();
        renderTemplates(state.templates);
    } catch (error) {
        console.error(error);
        document.getElementById("template-status").textContent =
            "Could not load pattern templates.";
    }
}

document.addEventListener("DOMContentLoaded", initialize);
