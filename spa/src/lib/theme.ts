import { useStore } from "@tanstack/react-store";
import { createStore } from "@tanstack/store";

export type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "theme";
const darkMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

function readStoredTheme(): Theme | null {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored === "light" || stored === "dark" || stored === "system"
            ? stored
            : null;
    } catch {
        return null;
    }
}

export function resolveTheme(theme: Theme): "light" | "dark" {
    if (theme === "system") {
        return darkMediaQuery.matches ? "dark" : "light";
    }
    return theme;
}

export function applyTheme(theme: Theme): void {
    document.documentElement.classList.toggle(
        "dark",
        resolveTheme(theme) === "dark",
    );
}

export const themeStore = createStore<{ theme: Theme }>({
    theme: readStoredTheme() ?? "system",
});

export function setTheme(theme: Theme): void {
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Ignore storage errors (e.g. private browsing).
    }
    applyTheme(theme);
    themeStore.setState(() => ({ theme }));
}

export function useTheme(): Theme {
    return useStore(themeStore, (state) => state.theme);
}

darkMediaQuery.addEventListener("change", () => {
    if (themeStore.state.theme === "system") {
        applyTheme("system");
    }
});

applyTheme(themeStore.state.theme);
