export function createElement(tag, text = "", className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    return element;
}

export function createButton(text, action, id) {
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
            element.value = data[element.name] ?? "";
        }
    });
}

export function getFormData(form) {
    return Object.fromEntries(new FormData(form));
}

export function resetProjectForm() {
    document.getElementById("project-form").reset();
    document.getElementById("cancel-edit").hidden = true;
}

export function resetRowForm() {
    document.getElementById("row-form").reset();
    document.getElementById("cancel-row-edit").hidden = true;
}
