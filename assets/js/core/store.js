import {settings} from '../../../course-connections.js';

const moduleSidebarStorageKey = settings.sidebarStorageKey;

export function readModuleSidebarPreference() {
  try {
    return window.localStorage?.getItem(moduleSidebarStorageKey) === 'true';
  } catch {
    return false;
  }
}

export function writeModuleSidebarPreference(collapsed) {
  try {
    window.localStorage?.setItem(moduleSidebarStorageKey, String(collapsed));
  } catch {
    // Preference persistence is optional; the control remains fully functional.
  }
}

