export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 60000
): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;

  const externalSignal = init.signal;
  if (externalSignal?.aborted) {
    controller.abort();
  }

  const onExternalAbort = () => {
    controller.abort();
  };
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new Error(
        'The AI request timed out while waiting for the server. Please try again.'
      );
    }
    throw err;
  } finally {
    globalThis.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function fetchGeminiHealthStatus(): Promise<boolean | null> {
  try {
    const res = await fetchWithTimeout('/api/health', {}, 8000);
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      geminiConfigured?: boolean;
    };
    return typeof data.geminiConfigured === 'boolean' ? data.geminiConfigured : null;
  } catch {
    return null;
  }
}
