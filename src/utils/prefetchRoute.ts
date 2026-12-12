import { AppRoute } from './routes';

const prefetchedKeys = new Set<string>();

function runOnce(key: string, loader: () => Promise<unknown>): void {
  if (prefetchedKeys.has(key)) return;
  prefetchedKeys.add(key);
  void loader().catch(() => {
    prefetchedKeys.delete(key);
  });
}

/**
 * Prefetches any on-demand export or sample helper chunks associated with a route
 * when the user hovers or touches a tool card / navigation link.
 */
export function prefetchRoute(route: AppRoute): void {
  if (route === '/biodata-maker' || route === '/resume-maker') {
    runOnce('pdfExport', () => import('./pdfExport'));
    return;
  }

  if (
    route === '/pdf-tools' ||
    route === '/pdf-compressor' ||
    route === '/pdf-to-jpg-scanner'
  ) {
    runOnce('pdf-lib', () => import('pdf-lib'));
  }
}
