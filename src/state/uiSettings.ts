/**
 * UI Settings store
 * - Controls font and UI scale using CSS variables
 * - Persists to localStorage for stable preferences across reloads
 */
import { create } from 'zustand';

type UiScale = 0.9 | 1 | 1.1 | 1.25;
type FontScale = 1 | 1.1 | 1.2 | 1.3;

interface UiSettingsState {
  uiScale: UiScale;
  fontScale: FontScale;
  setUiScale: (scale: UiScale) => void;
  setFontScale: (scale: FontScale) => void;
  applyToDocument: () => void;
}

const LS_KEY = 'aegis-ui-settings';

function loadPersisted(): { uiScale: UiScale; fontScale: FontScale } {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return { uiScale: 1, fontScale: 1 };
    const parsed = JSON.parse(raw);
    return {
      uiScale: (parsed.uiScale ?? 1) as UiScale,
      fontScale: (parsed.fontScale ?? 1) as FontScale,
    };
  } catch {
    return { uiScale: 1, fontScale: 1 };
  }
}

export const useUiSettings = create<UiSettingsState>((set, get) => ({
  ...loadPersisted(),
  setUiScale: (scale) => {
    set({ uiScale: scale });
    persist();
    get().applyToDocument();
  },
  setFontScale: (scale) => {
    set({ fontScale: scale });
    persist();
    get().applyToDocument();
  },
  applyToDocument: () => {
    const { uiScale, fontScale } = get();
    const root = document.documentElement;
    root.style.setProperty('--ui-scale', String(uiScale));
    root.style.setProperty('--font-scale', String(fontScale));
  },
}));

function persist() {
  try {
    const state = useUiSettings.getState();
    localStorage.setItem(LS_KEY, JSON.stringify({
      uiScale: state.uiScale,
      fontScale: state.fontScale,
    }));
  } catch {
    // no-op
  }
}


