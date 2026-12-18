function createElement(tag, text = "", className = "") {
    const element = document.createElement(tag);

    element.textContent = text;
    element.className = className;

    return element;
}

function createButton(text, action, id) {
    const button = createElement("button", text);

    button.type = "button";
    button.dataset.action = action;
    button.dataset.id = id;

    return button;
}

export function showView(view) {
    document.querySelectorAll(".page").forEach((page) => {
        page.hidden = page.id !== view;
    });

    document.querySelectorAll("nav button").forEach((button) => {
        button.classList.toggle("active", button.dataset.view === view);
    });
}

export function fillForm(form, data) {
    Array.from(form.elements).forEach((element) => {
        if (element.name && Object.hasOwn(data, element.name)) {
            element.value = data[element.name];
        }
    });
}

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

    const filteredProjects = projects.filter((project) =>
        project.title.toLowerCase().includes(search.toLowerCase())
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

export function renderRows(project) {
    const container = document.getElementById("row-list");

    container.replaceChildren();

    if (!project || project.rows.length === 0) {
        container.append(createElement("p", "No pattern rows yet."));
        return;
    }

    project.rows.forEach((row, index) => {
        const card = createElement("article", "", "row-card");
        const actions = createElement("div", "", "actions");

        actions.append(
            createButton("Edit", "edit", row.id),
            createButton("Delete", "delete", row.id)
        );

        card.append(
            createElement("h3", `Row ${index + 1}`),
            createElement("p", `Original: ${row.instruction}`),
            createElement("p", `Modification: ${row.modification || "None"}`),
            createElement("p", `Stitches: ${row.stitches} | Repeats: ${row.repeats}`),
            createElement("p", `Notes: ${row.notes || "None"}`),
            createElement("p", row.completed ? "Completed" : "Not completed"),
            actions
        );

        container.append(card);
    });
}

export function renderEditor(project) {
    const patternForm = document.getElementById("pattern-form");

    patternForm.elements.originalPattern.value = project?.originalPattern ?? "";

    document
        .querySelectorAll(
            "#pattern-form textarea, #pattern-form button, " +
                "#row-form input, #row-form textarea, #row-form button, " +
                "#template-select, #load-template"
        )
        .forEach((element) => {
            element.disabled = !project;
        });

    renderRows(project);
}

export function renderTracker(project) {
    const row = project?.currentRow;

    document.getElementById("tracker-empty").hidden = Boolean(row);
    document.getElementById("tracker-content").hidden = !row;

    if (!row) {
        return;
    }

    document.getElementById("row-position").textContent =
        `Row ${project.currentRowIndex + 1} of ${project.rows.length}`;

    document.getElementById("current-instruction").textContent =
        row.modification || row.instruction;

    document.getElementById("current-notes").textContent = row.notes;

    document.getElementById("stitch-count").textContent = `${row.stitchCount} / ${row.stitches}`;

    document.getElementById("repeat-count").textContent = `${row.repeatCount} / ${row.repeats}`;

    document.getElementById("project-progress").value = project.progress;

    document.getElementById("progress-label").textContent = `${project.progress}% completed`;

    document.getElementById("previous-row").disabled = project.currentRowIndex === 0;

    const nextButton = document.getElementById("next-row");

    nextButton.textContent = row.completed ? "Next row" : "Complete row";

    nextButton.disabled = row.completed && project.currentRowIndex === project.rows.length - 1;
}

export function renderTemplates(templates) {
    const select = document.getElementById("template-select");

    select.replaceChildren(new Option("Choose a template", ""));

    templates.forEach((template) => {
        select.add(new Option(template.name, template.id));
    });
}

export function renderCalculatorResult({ stitches, rows }) {
    const result = document.getElementById("calculator-result");

    result.textContent = `Estimated stitches: ${stitches} | Estimated rows: ${rows}`;

    result.hidden = false;
}
