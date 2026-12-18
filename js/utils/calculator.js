export function calculateGauge({
                                   gaugeStitches,
                                   gaugeRows,
                                   width,
                                   height
                               }) {
    const values = [gaugeStitches, gaugeRows, width, height].map(Number);

    if (values.some(value => !Number.isFinite(value) || value <= 0)) {
        throw new Error("All values must be positive numbers");
    }

    const [stitchesPer10, rowsPer10, targetWidth, targetHeight] = values;

    const stitches = Math.max(1, Math.round(stitchesPer10 * targetWidth / 10));
    const rows = Math.max(1, Math.round(rowsPer10 * targetHeight / 10));

    return { stitches, rows };
}