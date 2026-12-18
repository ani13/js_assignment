import {
    PROJECTS_KEY,
    loadProjects,
    saveProjects,
    loadSession,
    saveSession
} from "./services/storage.js";

import { showView, resetProjectForm, resetRowForm } from "./ui.js";
import { renderProjects, renderProjectOptions } from "./views/projectsView.js";
import { renderEditor } from "./views/patternView.js";
import { renderTracker } from "./views/toolsView.js";

const VIEWS = ["projects", "editor", "tracker", "calculator"];

export const state = {
    projects: [],
    templates: [],
    activeProjectId: null,
    activeView: "projects"
};

export function getActiveProject() {
    return state.projects.find((project) => project.id === state.activeProjectId);
}

export function restoreState() {
    state.projects = loadProjects();

    const session = loadSession();

    state.activeProjectId = state.projects.some((project) => project.id === session.projectId)
        ? session.projectId
        : (state.projects[0]?.id ?? null);

    state.activeView = VIEWS.includes(session.view) ? session.view : "projects";
}

export function renderAll() {
    const project = getActiveProject();
    const search = document.getElementById("project-search").value;

    renderProjects(state.projects, search);
    renderProjectOptions(state.projects, state.activeProjectId);
    renderEditor(project);
    renderTracker(project);
}

function rememberSession() {
    try {
        saveSession({
            projectId: state.activeProjectId,
            view: state.activeView
        });
    } catch (error) {
        console.error(error);
    }
}

export function saveChanges() {
    try {
        saveProjects(state.projects);
        rememberSession();
    } catch (error) {
        console.error(error);
        alert("Changes could not be saved.");
    }

    renderAll();
}

export function selectProject(id) {
    state.activeProjectId = id || null;

    resetRowForm();
    rememberSession();
    renderAll();
}

export function navigate(view) {
    if (!VIEWS.includes(view)) {
        return;
    }

    state.activeView = view;
    showView(view);
    rememberSession();
}

export function handleStorageChange(event) {
    if (event.storageArea !== localStorage || (event.key !== PROJECTS_KEY && event.key !== null)) {
        return;
    }

    try {
        state.projects = loadProjects();

        if (!getActiveProject()) {
            state.activeProjectId = state.projects[0]?.id ?? null;
        }

        resetProjectForm();
        resetRowForm();
        rememberSession();
        renderAll();
    } catch (error) {
        console.error(error);
    }
}
