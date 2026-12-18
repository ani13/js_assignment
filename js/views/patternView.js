import { createElement, createButton } from "../ui.js";

function renderRows(project) {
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

export function renderTemplates(templates) {
    const select = document.getElementById("template-select");
    select.replaceChildren(new Option("Choose a template", ""));

    templates.forEach((template) => {
        select.add(new Option(template.name, template.id));
    });
}
