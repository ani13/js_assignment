import { describe, test, expect } from "@jest/globals";
import { calculateGauge } from "../js/utils/calculator.js";

describe("Gauge Calculator", () => {
    test("calculates stitches and rows correctly", () => {
        const result = calculateGauge({
            gaugeStitches: 20,
            gaugeRows: 25,
            width: 40,
            height: 30
        });

        expect(result).toEqual({
            stitches: 80,
            rows: 75
        });
    });

    test("accepts numeric strings from form inputs", () => {
        const result = calculateGauge({
            gaugeStitches: "20",
            gaugeRows: "25",
            width: "40",
            height: "30"
        });

        expect(result).toEqual({
            stitches: 80,
            rows: 75
        });
    });

    test("rounds results to whole numbers", () => {
        const result = calculateGauge({
            gaugeStitches: 17,
            gaugeRows: 23,
            width: 15,
            height: 15
        });

        expect(result).toEqual({
            stitches: 26,
            rows: 35
        });
    });

    test("throws an error for invalid input", () => {
        expect(() =>
            calculateGauge({
                gaugeStitches: 0,
                gaugeRows: 25,
                width: 40,
                height: 30
            })
        ).toThrow("All values must be positive numbers");
    });
});
