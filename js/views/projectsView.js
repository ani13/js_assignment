import { createElement, createButton } from "../ui.js";

export function renderProjectOptions(projects, selectedId) {
    const select = document.getElementById("active-project");
    select.replaceChildren(new Option("Select a project", ""));

    projects.forEach((project) => {
        select.add(new Option(project.title, project.id));
    });

    select.value = selectedId ?? "";
}

export function renderProjects(projects, search = "") {
    const container = document.getElementById("project-list");
    const searchTerm = search.toLowerCase();
    const filteredProjects = projects.filter((project) =>
        project.title.toLowerCase().includes(searchTerm)
    );

    container.replaceChildren();

    if (filteredProjects.length === 0) {
        container.append(createElement("p", "No projects found."));
        return;
    }

    filteredProjects.forEach((project) => {
        const card = createElement("article", "", "project-card");
        const progress = document.createElement("progress");

        progress.max = 100;
        progress.value = project.progress;

        const actions = createElement("div", "", "actions");

        actions.append(
            createButton("Open pattern", "open", project.id),
            createButton("Edit", "edit", project.id),
            createButton("Delete", "delete", project.id)
        );

        card.append(
            createElement("h3", project.title),
            createElement("p", `Hook: ${project.hookSize} mm`),
            createElement("p", `Yarn: ${project.yarn || "Not specified"}`),
            progress,
            createElement("p", `${project.progress}% completed`),
            actions
        );

        container.append(card);
    });
}
