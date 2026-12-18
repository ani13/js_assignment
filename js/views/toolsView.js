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

export function renderCalculatorResult({ stitches, rows }) {
    const result = document.getElementById("calculator-result");
    result.textContent = `Estimated stitches: ${stitches} | Estimated rows: ${rows}`;
    result.hidden = false;
}
