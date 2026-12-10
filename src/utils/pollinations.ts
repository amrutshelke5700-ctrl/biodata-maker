export function getDimensionsForAspectRatio(aspectRatio: string): {
  width: number;
  height: number;
} {
  switch (aspectRatio) {
    case '16:9':
      return { width: 1280, height: 720 };
    case '4:5':
      return { width: 1024, height: 1280 };
    case '1:1':
      return { width: 1024, height: 1024 };
    case '9:16':
    default:
      return { width: 1080, height: 1920 };
  }
}

export function buildPollinationsUrl(
  prompt: string,
  options?: {
    width?: number;
    height?: number;
    aspectRatio?: string;
    seed?: number;
  }
): string {
  const dims =
    options?.width && options?.height
      ? { width: options.width, height: options.height }
      : getDimensionsForAspectRatio(options?.aspectRatio || '9:16');
  const cleanPrompt = String(prompt || 'Cinematic studio artwork')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 600);
  const seed = typeof options?.seed === 'number' ? Math.floor(options.seed) : 101;
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(
    cleanPrompt
  )}?width=${dims.width}&height=${dims.height}&nologo=true&seed=${seed}`;
}

export async function fetchPollinationsObjectUrl(
  prompt: string,
  aspectRatio = '9:16',
  seed = 101,
  timeoutMs = 15000
): Promise<string | null> {
  if (typeof window === 'undefined' || !prompt.trim()) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = buildPollinationsUrl(prompt, { aspectRatio, seed });
    const resp = await fetch(url, { mode: 'cors', signal: controller.signal });
    if (!resp.ok) return null;
    const blob = await resp.blob();
    if (!blob.size || (blob.type && !blob.type.startsWith('image/'))) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchPollinationsDataUrl(
  prompt: string,
  aspectRatio = '1:1',
  seed = 101,
  timeoutMs = 15000
): Promise<string | null> {
  if (typeof window === 'undefined' || !prompt.trim()) return null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = buildPollinationsUrl(prompt, { aspectRatio, seed });
    const resp = await fetch(url, { mode: 'cors', signal: controller.signal });
    if (!resp.ok) return null;
    const blob = await resp.blob();
    if (!blob.size || (blob.type && !blob.type.startsWith('image/'))) return null;
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
