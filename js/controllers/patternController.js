import { Project } from "../models/Project.js";
import { state, getActiveProject, saveChanges } from "../app.js";
import { fillForm, getFormData, resetRowForm } from "../ui.js";

const patternForm = document.getElementById("pattern-form");
const rowForm = document.getElementById("row-form");

function handlePatternSubmit(event) {
    event.preventDefault();

    const project = getActiveProject();

    if (project) {
        project.originalPattern = patternForm.elements.originalPattern.value;
        saveChanges();
    }
}

function handleRowSubmit(event) {
    event.preventDefault();

    const project = getActiveProject();

    if (!project) {
        return;
    }

    const { id, ...data } = getFormData(rowForm);

    if (!data.instruction.trim()) {
        alert("Please enter a row instruction.");
        return;
    }

    try {
        if (id) {
            project.updateRow(id, data);
        } else {
            project.addRow(data);
        }

        resetRowForm();
        saveChanges();
    } catch (error) {
        alert(error.message);
    }
}

function handleRowAction(event) {
    const button = event.target.closest("button[data-action]");
    const project = getActiveProject();

    if (!button || !project) {
        return;
    }

    const { action, id } = button.dataset;
    const row = project.rows.find((item) => item.id === id);

    if (!row) {
        return;
    }

    switch (action) {
        case "edit":
            fillForm(rowForm, row);
            document.getElementById("cancel-row-edit").hidden = false;
            break;

        case "delete":
            if (confirm("Delete this row?")) {
                project.deleteRow(id);
                resetRowForm();
                saveChanges();
            }
            break;
    }
}

function handleTemplateLoad() {
    const project = getActiveProject();
    const selectedId = document.getElementById("template-select").value;
    const template = state.templates.find((item) => String(item.id) === selectedId);

    if (!project || !template) {
        return;
    }

    if (project.rows.length > 0 || project.originalPattern) {
        if (!confirm("Replace the current pattern and its progress?")) {
            return;
        }
    }

    const index = state.projects.findIndex((item) => item.id === project.id);

    state.projects[index] = new Project({
        ...project,
        originalPattern: template.originalPattern,
        rows: template.rows,
        currentRowId: null
    });

    resetRowForm();
    saveChanges();

    document.getElementById("template-status").textContent = "Template loaded successfully.";
}

export function registerPatternEvents() {
    patternForm.addEventListener("submit", handlePatternSubmit);
    rowForm.addEventListener("submit", handleRowSubmit);

    document.getElementById("cancel-row-edit").addEventListener("click", resetRowForm);

    document.getElementById("row-list").addEventListener("click", handleRowAction);

    document.getElementById("load-template").addEventListener("click", handleTemplateLoad);
}
