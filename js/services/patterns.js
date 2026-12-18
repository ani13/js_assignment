export async function loadPatterns() {
    const url = new URL("../../data/patterns.json", import.meta.url);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Failed to load pattern templates");
    }

    return response.json();
}
