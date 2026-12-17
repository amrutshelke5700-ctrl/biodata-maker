declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (
      command: 'event' | 'config' | 'js' | 'set',
      targetOrEventName: string | Date,
      params?: Record<string, unknown>
    ) => void;
  }
}

export const GA4_MEASUREMENT_ID = 'G-W0V2N4L3X9';

export function trackEvent(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
    (window as any).gtag('event', eventName, params);
  }
}

export function trackToolDownload(
  toolName: string,
  fileType: string,
  isProDownload: boolean
): void {
  trackEvent(isProDownload ? 'pro_download' : 'free_download', {
    tool_name: toolName,
    file_type: fileType,
  });
}

export function trackGa4PageView(pagePath: string, pageTitle: string): void {
  if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
    (window as any).gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: pageTitle,
      page_location: window.location.href,
      send_to: GA4_MEASUREMENT_ID,
    });
  }
}

export function pushDataLayerEvent(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });

  trackEvent(eventName, params);
}

export type DocumentType = 'biodata' | 'resume';

export interface FileDownloadEventParams {
  documentType: DocumentType;
  fileName: string;
  downloadVariant: 'free_sample' | 'hd_pdf' | 'a4_png';
  downloadMethod?: 'promo_code' | 'upi_payment';
  templateId: string;
  language: string;
}

export function trackFileDownloadEvent({
  documentType,
  fileName,
  downloadVariant,
  downloadMethod,
  templateId,
  language,
}: FileDownloadEventParams): void {
  pushDataLayerEvent('file_download', {
    document_type: documentType,
    file_name: fileName,
    file_extension: downloadVariant === 'a4_png' ? 'png' : 'pdf',
    download_variant: downloadVariant,
    ...(downloadMethod ? { download_method: downloadMethod } : {}),
    template_id: templateId,
    language,
  });
}
