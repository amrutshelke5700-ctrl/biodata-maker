import { loadPdfJs } from './loadPdfJs';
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
  if (
    route === '/biodata-maker' ||
    route === '/resume-maker' ||
    route === '/gst-invoice-maker' ||
    route === '/rent-receipt-generator'
  ) {
    runOnce('pdfExport', () => import('./pdfExport'));
    return;
  }

  if (route === '/pdf-tools' || route === '/watermark-adder' || route === '/id-card-print') {
    runOnce('pdf-lib', () => import('pdf-lib'));
    return;
  }

  if (route === '/pdf-compressor' || route === '/pdf-to-jpg-scanner') {
    runOnce('pdf-lib', () => import('pdf-lib'));
    runOnce('loadPdfJs', () => loadPdfJs());
    return;
  }

  if (route === '/background-remover') {
    runOnce('bg-removal', () => import('@imgly/background-removal'));
    return;
  }

  if (route === '/passport-photo-maker') {
    runOnce('bg-removal', () => import('@imgly/background-removal'));
    runOnce('pdf-lib', () => import('pdf-lib'));
    return;
  }

  if (route === '/invitation-card-maker') {
    runOnce('html2canvas', () => import('html2canvas'));
    return;
  }

  if (route === '/visiting-card-maker') {
    runOnce('html2canvas', () => import('html2canvas'));
    runOnce('jspdf', () => import('jspdf'));
  }
}
