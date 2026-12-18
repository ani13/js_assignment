export class Counter {
    #value;

    constructor(value = 0) {
        if (!Counter.isValidValue(value)) {
            throw new Error("Invalid counter value");
        }

        this.#value = value;
    }

    get value() {
        return this.#value;
    }

    increment() {
        this.#value++;
    }

    decrement() {
        if (this.#value > 0) {
            this.#value--;
        }
    }

    reset() {
        this.#value = 0;
    }

    static isValidValue(value) {
        return Number.isInteger(value) && value >= 0;
    }
}

export class LimitedCounter extends Counter {
    #limit;

    constructor(limit, value = 0) {
        super(value);

        if (!Number.isInteger(limit) || limit < 1 || value > limit) {
            throw new Error("Invalid counter limit");
        }

        this.#limit = limit;
    }

    get limit() {
        return this.#limit;
    }

    increment() {
        if (this.value < this.#limit) {
            super.increment();
        }
    }
}
