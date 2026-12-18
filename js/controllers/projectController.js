import { Project } from "../models/Project.js";
import { state, selectProject, navigate, saveChanges } from "../app.js";
import { fillForm, getFormData, resetProjectForm, resetRowForm } from "../ui.js";
import { renderProjects } from "../views/projectsView.js";

const projectForm = document.getElementById("project-form");
const projectSearch = document.getElementById("project-search");

function handleProjectSubmit(event) {
    event.preventDefault();

    const { id, ...details } = getFormData(projectForm);

    if (!details.title.trim()) {
        alert("Please enter a project name.");
        return;
    }

    if (id) {
        const project = state.projects.find((item) => item.id === id);

        if (!project) {
            return;
        }

        project.updateDetails(details);
        state.activeProjectId = project.id;
    } else {
        const project = new Project(details);
        state.projects.push(project);
        state.activeProjectId = project.id;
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
    const project = state.projects.find((item) => item.id === id);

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

            state.projects = state.projects.filter((item) => item.id !== id);

            if (state.activeProjectId === id) {
                state.activeProjectId = state.projects[0]?.id ?? null;
            }

            resetProjectForm();
            resetRowForm();
            saveChanges();
            break;
    }
}

export function registerProjectEvents() {
    projectForm.addEventListener("submit", handleProjectSubmit);

    document.getElementById("cancel-edit").addEventListener("click", resetProjectForm);

    projectSearch.addEventListener("input", (event) => {
        renderProjects(state.projects, event.target.value);
    });

    document.getElementById("project-list").addEventListener("click", handleProjectAction);
}
