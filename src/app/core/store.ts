/**
 * Small values kept in the browser between visits (theme, sounds, number keys, pet count,
 * the version numbers last read from GitHub). Nothing here leaves the device. All access is
 * guarded: storage can be blocked or absent.
 */
const PREFIX = 'st-';

export const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(PREFIX + key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(PREFIX + key, value);
    } catch {
      // storage unavailable: the value just lasts for this visit
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      // storage unavailable: there is nothing to remove
    }
  },
};
