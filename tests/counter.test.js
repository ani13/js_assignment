import { describe, test, expect } from "@jest/globals";
import { Counter, LimitedCounter } from "../js/models/Counter.js";

describe("Counter", () => {
    test("starts at zero by default", () => {
        const counter = new Counter();

        expect(counter.value).toBe(0);
    });

    test("increments the value", () => {
        const counter = new Counter();

        counter.increment();

        expect(counter.value).toBe(1);
    });

    test("decrements the value", () => {
        const counter = new Counter(5);

        counter.decrement();

        expect(counter.value).toBe(4);
    });

    test("does not decrement below zero", () => {
        const counter = new Counter();

        counter.decrement();

        expect(counter.value).toBe(0);
    });

    test("resets the value to zero", () => {
        const counter = new Counter(10);

        counter.reset();

        expect(counter.value).toBe(0);
    });

    test("rejects negative initial values", () => {
        expect(() => new Counter(-1))
            .toThrow("Invalid counter value");
    });
});

describe("LimitedCounter", () => {
    test("inherits from Counter", () => {
        const counter = new LimitedCounter(10);

        expect(counter).toBeInstanceOf(Counter);
    });

    test("does not exceed its limit", () => {
        const counter = new LimitedCounter(10, 9);

        counter.increment();
        counter.increment();

        expect(counter.value).toBe(10);
    });

    test("rejects an invalid limit", () => {
        expect(() => new LimitedCounter(0))
            .toThrow("Invalid counter limit");
    });

    test("supports inherited reset method", () => {
        const counter = new LimitedCounter(10, 5);

        counter.reset();

        expect(counter.value).toBe(0);
    });
});