import { getActiveProject, saveChanges } from "../app.js";

function handleCounterClick(event) {
    const button = event.target.closest("button[data-counter]");
    const project = getActiveProject();

    if (!button || !project) {
        return;
    }

    const { counter, change } = button.dataset;
    project.changeCounter(counter, Number(change));
    saveChanges();
}

function updateTracker(action) {
    const project = getActiveProject();

    if (!project) {
        return;
    }

    switch (action) {
        case "next":
            project.completeRow();
            break;

        case "previous":
            project.previousRow();
            break;

        case "reset":
            if (!confirm("Reset the counters for this row?")) {
                return;
            }

            project.resetCurrentRow();
            break;

        default:
            return;
    }

    saveChanges();
}

export function registerTrackerEvents() {
    document.getElementById("tracker-content").addEventListener("click", handleCounterClick);

    document.getElementById("next-row").addEventListener("click", () => updateTracker("next"));

    document
        .getElementById("previous-row")
        .addEventListener("click", () => updateTracker("previous"));

    document.getElementById("reset-row").addEventListener("click", () => updateTracker("reset"));
}
