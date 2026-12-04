export type ThemeMode = 'nebula' | 'black';

export const THEME_STORAGE_KEY = 'fluid-flow-theme-mode';
export const DEFAULT_THEME_MODE: ThemeMode = 'nebula';

export function parseThemeMode(raw: unknown): ThemeMode {
  return raw === 'black' ? 'black' : DEFAULT_THEME_MODE;
}

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'black' ? 'nebula' : 'black';
}

export function loadThemeMode(storage?: Pick<Storage, 'getItem'> | null): ThemeMode {
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!store) return DEFAULT_THEME_MODE;
    return parseThemeMode(store.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME_MODE;
  }
}

export function saveThemeMode(
  mode: ThemeMode,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  try {
    const store =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    store?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors (private mode / iframe restrictions)
  }
}

export function getThemeMeta(mode: ThemeMode): {
  isBlack: boolean;
  label: string;
  switchToLabel: string;
  toggleAriaLabel: string;
  themeColor: string;
  liquidTone: 'crimson' | 'mono';
} {
  if (mode === 'black') {
    return {
      isBlack: true,
      label: 'Black',
      switchToLabel: 'Crimson Nebula',
      toggleAriaLabel: 'Switch back to Crimson Nebula theme',
      themeColor: '#000000',
      liquidTone: 'mono',
    };
  }
  return {
    isBlack: false,
    label: 'Nebula',
    switchToLabel: 'Classic Black',
    toggleAriaLabel: 'Switch to Classic Black theme',
    themeColor: '#050309',
    liquidTone: 'crimson',
  };
}
