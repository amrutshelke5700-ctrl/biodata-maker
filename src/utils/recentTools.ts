import { ToolRoute } from './routes';

const RECENT_TOOLS_STORAGE_KEY = 'sadhanbox_recent_tools_v1';
const MAX_RECENT_TOOLS = 4;

export function getRecentToolRoutes(): ToolRoute[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_TOOLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ToolRoute => typeof item === 'string').slice(0, MAX_RECENT_TOOLS);
  } catch {
    return [];
  }
}

export function recordRecentToolRoute(route: ToolRoute): ToolRoute[] {
  if (typeof window === 'undefined') return [];
  const current = getRecentToolRoutes();
  const next = [route, ...current.filter((item) => item !== route)].slice(0, MAX_RECENT_TOOLS);
  try {
    localStorage.setItem(RECENT_TOOLS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function clearRecentToolRoutes(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(RECENT_TOOLS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
