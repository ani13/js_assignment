import { Project } from "./models/Project.js";

import {
    PROJECTS_KEY,
    loadProjects,
    saveProjects,
    loadSession,
    saveSession,
    loadTheme,
    saveTheme
} from "./services/storage.js";

import { loadPatterns } from "./services/patterns.js";
import { calculateGauge } from "./utils/calculator.js";

import {
    showView,
    fillForm,
    renderProjects,
    renderProjectOptions,
    renderEditor,
    renderTracker,
    renderTemplates,
    renderCalculatorResult
} from "./ui.js";

let projects = [];
let templates = [];
let activeProjectId = null;
let activeView = "projects";

const views = ["projects", "editor", "tracker", "calculator"];

const projectForm = document.getElementById("project-form");
const rowForm = document.getElementById("row-form");
const patternForm = document.getElementById("pattern-form");
const calculatorForm = document.getElementById("calculator-form");
const projectSearch = document.getElementById("project-search");

function getActiveProject() {
    return projects.find(project => project.id === activeProjectId);
}

function getFormData(form) {
    return Object.fromEntries(new FormData(form));
}

function renderAll() {
    const project = getActiveProject();

    renderProjects(projects, projectSearch.value);
    renderProjectOptions(projects, activeProjectId);
    renderEditor(project);
    renderTracker(project);
}

function rememberSession() {
    try {
        saveSession({
            projectId: activeProjectId,
            view: activeView
        });
    } catch (error) {
        console.error(error);
    }
}

function saveChanges() {
    try {
        saveProjects(projects);
        rememberSession();
    } catch (error) {
        console.error(error);
        alert("Changes could not be saved.");
    }

    renderAll();
}

function resetProjectForm() {
    projectForm.reset();
    document.getElementById("cancel-edit").hidden = true;
}

function resetRowForm() {
    rowForm.reset();
    document.getElementById("cancel-row-edit").hidden = true;
}

function selectProject(id) {
    activeProjectId = id || null;

    resetRowForm();
    rememberSession();
    renderAll();
}

function navigate(view) {
    if (!views.includes(view)) {
        return;
    }

    activeView = view;

    showView(view);
    rememberSession();
}

// Project management

function handleProjectSubmit(event) {
    event.preventDefault();

    const { id, ...details } = getFormData(projectForm);

    if (!details.title.trim()) {
        alert("Please enter a project name.");
        return;
    }

    if (id) {
        const project = projects.find(item => item.id === id);

        if (!project) {
            return;
        }

        project.updateDetails(details);
        activeProjectId = project.id;
    } else {
        const project = new Project(details);

        projects.push(project);
        activeProjectId = project.id;
    }

    resetProjectForm();
    resetRowForm();
    saveChanges();
}

function handleProjectAction(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const { action, id } = button.dataset;
    const project = projects.find(item => item.id === id);

    if (!project) {
        return;
    }

    switch (action) {
        case "open":
            selectProject(id);
            navigate("editor");
            break;

        case "edit":
            fillForm(projectForm, project);
            document.getElementById("cancel-edit").hidden = false;
            break;

        case "delete":
            if (!confirm(`Delete "${project.title}"?`)) {
                return;
            }

            projects = projects.filter(item => item.id !== id);

            if (activeProjectId === id) {
                activeProjectId = projects[0]?.id ?? null;
            }

            resetProjectForm();
            resetRowForm();
            saveChanges();
            break;
    }
}

// Pattern editor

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
    const row = project.rows.find(item => item.id === id);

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

    const template = templates.find(item =>
        String(item.id) === selectedId
    );

    if (!project || !template) {
        return;
    }

    if (project.rows.length > 0 || project.originalPattern) {
        if (!confirm("Replace the current pattern and its progress?")) {
            return;
        }
    }

    const index = projects.findIndex(item => item.id === project.id);

    projects[index] = new Project({
        ...project,
        originalPattern: template.originalPattern,
        rows: template.rows,
        currentRowId: null
    });

    resetRowForm();
    saveChanges();

    document.getElementById("template-status").textContent =
        "Template loaded successfully.";
}

// Progress tracker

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
            project.resetCurrentRow();
            break;
    }

    saveChanges();
}

// Calculator

function handleCalculatorSubmit(event) {
    event.preventDefault();

    try {
        const result = calculateGauge(getFormData(calculatorForm));

        renderCalculatorResult(result);
    } catch (error) {
        alert(error.message);
    }
}

// Theme

function toggleTheme() {
    const root = document.documentElement;

    const theme = root.dataset.theme === "dark"
        ? "light"
        : "dark";

    root.dataset.theme = theme;
    saveTheme(theme);
}

// Synchronize data between browser tabs

function handleStorageChange(event) {
    if (event.storageArea !== localStorage ||
        (event.key !== PROJECTS_KEY && event.key !== null)) {
        return;
    }

    try {
        projects = loadProjects();

        if (!getActiveProject()) {
            activeProjectId = projects[0]?.id ?? null;
        }

        resetProjectForm();
        resetRowForm();
        rememberSession();
        renderAll();
    } catch (error) {
        console.error(error);
    }
}

// Event listeners

function registerEvents() {
    document.querySelector("nav").addEventListener("click", event => {
        const button = event.target.closest("button[data-view]");

        if (button) {
            navigate(button.dataset.view);
        }
    });

    document.getElementById("active-project")
        .addEventListener("change", event => {
            selectProject(event.target.value);
        });

    projectForm.addEventListener("submit", handleProjectSubmit);

    document.getElementById("cancel-edit")
        .addEventListener("click", resetProjectForm);

    projectSearch.addEventListener("input", event => {
        renderProjects(projects, event.target.value);
    });

    document.getElementById("project-list")
        .addEventListener("click", handleProjectAction);

    patternForm.addEventListener("submit", handlePatternSubmit);
    rowForm.addEventListener("submit", handleRowSubmit);

    document.getElementById("cancel-row-edit")
        .addEventListener("click", resetRowForm);

    document.getElementById("row-list")
        .addEventListener("click", handleRowAction);

    document.getElementById("load-template")
        .addEventListener("click", handleTemplateLoad);

    document.getElementById("tracker-content")
        .addEventListener("click", handleCounterClick);

    document.getElementById("next-row")
        .addEventListener("click", () => updateTracker("next"));

    document.getElementById("previous-row")
        .addEventListener("click", () => updateTracker("previous"));

    document.getElementById("reset-row")
        .addEventListener("click", () => updateTracker("reset"));

    calculatorForm.addEventListener("submit", handleCalculatorSubmit);

    document.getElementById("theme-toggle")
        .addEventListener("click", toggleTheme);

    window.addEventListener("storage", handleStorageChange);
}

// Application initialization

async function initialize() {
    try {
        projects = loadProjects();

        const session = loadSession();

        activeProjectId = projects.some(project =>
            project.id === session.projectId
        ) ? session.projectId : projects[0]?.id ?? null;

        activeView = views.includes(session.view)
            ? session.view
            : "projects";

        document.documentElement.dataset.theme = loadTheme();
    } catch (error) {
        console.error(error);
        alert("Saved data could not be loaded.");
        return;
    }

    registerEvents();
    showView(activeView);
    renderAll();

    try {
        templates = await loadPatterns();
        renderTemplates(templates);
    } catch (error) {
        console.error(error);

        document.getElementById("template-status").textContent =
            "Could not load pattern templates.";
    }
}

document.addEventListener("DOMContentLoaded", initialize);