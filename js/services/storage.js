import { Project } from "../models/Project.js";

export const PROJECTS_KEY = "crochet-buddy-projects";
const SESSION_KEY = "crochet-buddy-session";

export function saveProjects(projects) {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function loadProjects() {
    const data = localStorage.getItem(PROJECTS_KEY);

    if (!data) {
        return [];
    }

    return JSON.parse(data).map((project) => new Project(project));
}

export function saveSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession() {
    const data = sessionStorage.getItem(SESSION_KEY);

    return data
        ? JSON.parse(data)
        : {
              projectId: null,
              view: "projects"
          };
}

export function saveTheme(theme) {
    document.cookie = `theme=${theme}; max-age=31536000; path=/; SameSite=Lax`;
}

export function loadTheme() {
    const cookie = document.cookie
        .split(";")
        .map((item) => item.trim())
        .find((item) => item.startsWith("theme="));

    return cookie === "theme=dark" ? "dark" : "light";
}
