import { LimitedCounter } from "./Counter.js";

function createRow({
    id = crypto.randomUUID(),
    instruction,
    modification = "",
    stitches,
    repeats = 1,
    notes = "",
    stitchCount = 0,
    repeatCount = 0,
    completed = false
}) {
    stitches = Number(stitches);
    repeats = Number(repeats);

    if (!Number.isInteger(stitches) || stitches < 1 || !Number.isInteger(repeats) || repeats < 1) {
        throw new Error("Invalid stitch or repeat count");
    }

    return {
        id,
        instruction: instruction.trim(),
        modification: modification.trim(),
        stitches,
        repeats,
        notes,
        stitchCount: Math.min(stitchCount, stitches),
        repeatCount: Math.min(repeatCount, repeats),
        completed
    };
}

export class Project {
    constructor({
        id = crypto.randomUUID(),
        title,
        hookSize,
        yarn = "",
        sourceUrl = "",
        notes = "",
        originalPattern = "",
        rows = [],
        currentRowId = null
    }) {
        this.id = id;
        this.title = title.trim();
        this.hookSize = Number(hookSize);
        this.yarn = yarn;
        this.sourceUrl = sourceUrl;
        this.notes = notes;
        this.originalPattern = originalPattern;
        this.rows = rows.map((row) => createRow(row));

        this.currentRowId = this.rows.some((row) => row.id === currentRowId)
            ? currentRowId
            : (this.rows[0]?.id ?? null);
    }

    updateDetails({ title, hookSize, yarn, sourceUrl, notes }) {
        this.title = title.trim();
        this.hookSize = Number(hookSize);
        this.yarn = yarn;
        this.sourceUrl = sourceUrl;
        this.notes = notes;
    }

    addRow(data) {
        const row = createRow(data);
        this.rows.push(row);

        if (!this.currentRowId) {
            this.currentRowId = row.id;
        }
    }

    updateRow(id, data) {
        const index = this.rows.findIndex((row) => row.id === id);

        if (index === -1) {
            return;
        }

        const oldRow = this.rows[index];

        const updatedRow = createRow({
            ...oldRow,
            ...data,
            id
        });

        if (
            oldRow.instruction !== updatedRow.instruction ||
            oldRow.modification !== updatedRow.modification ||
            oldRow.stitches !== updatedRow.stitches ||
            oldRow.repeats !== updatedRow.repeats
        ) {
            updatedRow.completed = false;
        }

        this.rows[index] = updatedRow;
    }

    deleteRow(id) {
        const index = this.rows.findIndex((row) => row.id === id);

        if (index === -1) {
            return;
        }

        this.rows.splice(index, 1);

        if (this.currentRowId === id) {
            const nextIndex = Math.min(index, this.rows.length - 1);
            this.currentRowId = this.rows[nextIndex]?.id ?? null;
        }
    }

    get currentRow() {
        return this.rows.find((row) => row.id === this.currentRowId);
    }

    get currentRowIndex() {
        return this.rows.findIndex((row) => row.id === this.currentRowId);
    }

    get progress() {
        if (this.rows.length === 0) {
            return 0;
        }

        const completedRows = this.rows.filter((row) => row.completed);
        return Math.round((completedRows.length / this.rows.length) * 100);
    }

    changeCounter(type, change) {
        const row = this.currentRow;

        if (!row) {
            return;
        }

        let field;
        let limit;

        switch (type) {
            case "stitch":
                field = "stitchCount";
                limit = row.stitches;
                break;

            case "repeat":
                field = "repeatCount";
                limit = row.repeats;
                break;

            default:
                return;
        }

        const counter = new LimitedCounter(limit, row[field]);

        if (change === 1) {
            counter.increment();
        } else if (change === -1) {
            counter.decrement();
            row.completed = false;
        }

        row[field] = counter.value;
    }

    completeRow() {
        if (!this.currentRow) {
            return;
        }

        this.currentRow.completed = true;
        const nextRow = this.rows[this.currentRowIndex + 1];

        if (nextRow) {
            this.currentRowId = nextRow.id;
        }
    }

    previousRow() {
        const previousRow = this.rows[this.currentRowIndex - 1];

        if (previousRow) {
            this.currentRowId = previousRow.id;
        }
    }

    resetCurrentRow() {
        if (this.currentRow) {
            this.currentRow.stitchCount = 0;
            this.currentRow.repeatCount = 0;
            this.currentRow.completed = false;
        }
    }
}
