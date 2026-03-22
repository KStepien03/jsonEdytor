import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
  initTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      isDark: true,
      toggleTheme: () =>
        set((state) => {
          const newIsDark = !state.isDark;
          if (newIsDark) {
            document.documentElement.classList.add("dark");
            document.documentElement.classList.remove("light");
          } else {
            document.documentElement.classList.remove("dark");
            document.documentElement.classList.add("light");
          }
          return { isDark: newIsDark };
        }),
      initTheme: () => {
        const { isDark } = get();
        if (isDark) {
          document.documentElement.classList.add("dark");
          document.documentElement.classList.remove("light");
        } else {
          document.documentElement.classList.remove("dark");
          document.documentElement.classList.add("light");
        }
      },
    }),
    {
      name: "theme-storage",
      onRehydrateStorage: () => (state) => {
        state?.initTheme();
      },
    },
  ),
);

// Standalone init function for synchronous theme initialization
export function initTheme() {
  // Check localStorage for persisted theme
  const stored = localStorage.getItem("theme-storage");
  let isDark = true; // default to dark

  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      isDark = parsed.state?.isDark ?? true;
    } catch {
      // Use default
    }
  }

  if (isDark) {
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("light");
  } else {
    document.documentElement.classList.remove("dark");
    document.documentElement.classList.add("light");
  }
}
