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

let cloudflareGatewayMode: boolean | null = null;

function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

export async function fetchGeminiHealthStatus(): Promise<boolean | null> {
  if (cloudflareGatewayMode !== true) {
    try {
      const res = await fetchWithTimeout('/api/health', {}, 8000);
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json().catch(() => ({}))) as {
          geminiConfigured?: boolean;
        };
        if (typeof data.geminiConfigured === 'boolean') {
          cloudflareGatewayMode = false;
          return data.geminiConfigured;
        }
      }
      if (res.status === 404 || res.status === 405 || !isJsonResponse(res)) {
        cloudflareGatewayMode = true;
      }
    } catch {
      // Fall through to /api/gemini check
    }
  }

  try {
    const cfRes = await fetchWithTimeout('/api/gemini', {}, 8000);
    if (!cfRes.ok || !isJsonResponse(cfRes)) return null;
    const data = (await cfRes.json().catch(() => ({}))) as {
      geminiConfigured?: boolean;
    };
    return typeof data.geminiConfigured === 'boolean' ? data.geminiConfigured : null;
  } catch {
    return null;
  }
}

export async function fetchStatusWithGatewayFallback<T extends object>(
  expressStatusPath: string,
  provider: 'gemini' | 'fal' = 'gemini'
): Promise<T> {
  if (cloudflareGatewayMode !== true) {
    try {
      const res = await fetchWithTimeout(expressStatusPath, {}, 8000);
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        if (
          typeof data.geminiConfigured === 'boolean' ||
          typeof data.falConfigured === 'boolean'
        ) {
          cloudflareGatewayMode = false;
          return data as T;
        }
      }
      if (res.status === 404 || res.status === 405 || !isJsonResponse(res)) {
        cloudflareGatewayMode = true;
      }
    } catch {
      // Try Cloudflare Pages Function status route
    }
  }

  const gatewayPath = provider === 'fal' ? '/api/fal' : '/api/gemini';
  const gwRes = await fetchWithTimeout(gatewayPath, {}, 8000);
  if (!gwRes.ok || !isJsonResponse(gwRes)) {
    throw new Error(`Status check failed (${gwRes.status}).`);
  }
  return (await gwRes.json()) as T;
}

export async function postApiWithGatewayFallback(
  expressPath: string,
  payload: unknown,
  provider: 'gemini' | 'fal' = 'gemini',
  timeoutMs = 60000,
  signal?: AbortSignal
): Promise<Response> {
  const gatewayPath = provider === 'fal' ? '/api/fal' : '/api/gemini';

  if (cloudflareGatewayMode === true) {
    return fetchWithTimeout(
      gatewayPath,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: expressPath, payload }),
        signal,
      },
      timeoutMs
    );
  }

  const res = await fetchWithTimeout(
    expressPath,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
    timeoutMs
  );

  const shouldFallback =
    res.status === 404 ||
    res.status === 405 ||
    (res.ok && !isJsonResponse(res));

  if (shouldFallback) {
    cloudflareGatewayMode = true;
    return fetchWithTimeout(
      gatewayPath,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: expressPath, payload }),
        signal,
      },
      timeoutMs
    );
  }

  return res;
}

