import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export enum ThemModeEnum {
  light = "light",
  dark = "dark",
}

export type ThemeStoreType = {
  themeMode: ThemModeEnum;
  handleToggleMode: () => void;
};

/** Gắn class `dark` lên <html> để Tailwind dark: hoạt động */
export function applyThemeToDocument(mode: ThemModeEnum) {
  const root = document.documentElement;
  if (mode === ThemModeEnum.dark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

function readPersistedThemeMode(): ThemModeEnum | null {
  try {
    const raw = localStorage.getItem("themeStore");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { themeMode?: string } };
    const mode = parsed?.state?.themeMode;
    if (mode === ThemModeEnum.dark || mode === ThemModeEnum.light) {
      return mode;
    }
  } catch {
    /* ignore */
  }
  return null;
}

// Áp theme ngay khi load trang (trước React) — tránh nháy sáng/tối
const initialMode = readPersistedThemeMode() ?? ThemModeEnum.light;
applyThemeToDocument(initialMode);

export const useThemModeStore = create(
  persist<ThemeStoreType>(
    (set, get) => ({
      themeMode: initialMode,
      handleToggleMode() {
        const next =
          get().themeMode === ThemModeEnum.light
            ? ThemModeEnum.dark
            : ThemModeEnum.light;
        applyThemeToDocument(next);
        set({ themeMode: next });
      },
    }),
    {
      name: "themeStore",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state?.themeMode) {
          applyThemeToDocument(state.themeMode);
        }
      },
    }
  )
);

useThemModeStore.subscribe((state) => {
  applyThemeToDocument(state.themeMode);
});
