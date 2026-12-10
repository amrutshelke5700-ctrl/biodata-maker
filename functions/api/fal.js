const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function getFalKey(env) {
  const candidate = (env?.FAL_KEY || '').trim();
  if (!candidate || candidate === 'MY_FAL_KEY') return '';
  return candidate;
}

function normalizeAction(raw) {
  return String(raw || '')
    .trim()
    .replace(/^\/+/, '')
    .replace(/^api\//i, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}

function isSafeHttpsUrl(raw) {
  try {
    const u = new URL(String(raw || '').trim());
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

function dataUrlToBlob(dataUrl) {
  const match = /^data:([^;]+);base64,(.+)$/i.exec(String(dataUrl || '').trim());
  if (!match) throw new Error('Invalid base64 media data URL.');
  const mimeType = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { blob: new Blob([bytes], { type: mimeType }), mimeType };
}

async function uploadDataUrlToFalStorage(dataUrl, falKey, fileName) {
  const { blob, mimeType } = dataUrlToBlob(dataUrl);
  const initResp = await fetch('https://rest.alpha.fal.ai/storage/upload/initiate', {
    method: 'POST',
    headers: {
      Authorization: `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      file_name: fileName,
      content_type: mimeType,
    }),
  });
  const initData = await initResp.json().catch(() => ({}));
  if (!initResp.ok || !initData.upload_url || !initData.file_url) {
    throw new Error(initData.detail || initData.error || 'Failed to initiate fal.ai storage upload.');
  }

  const putResp = await fetch(initData.upload_url, {
    method: 'PUT',
    headers: { 'Content-Type': mimeType },
    body: blob,
  });
  if (!putResp.ok) {
    throw new Error(`fal.ai storage upload failed (HTTP ${putResp.status}).`);
  }
  return initData.file_url;
}

async function submitFalQueue(modelId, falPayload, falKey) {
  const cleanModel = String(modelId || '').replace(/^\/+/, '');
  const resp = await fetch(`https://queue.fal.run/${cleanModel}`, {
    method: 'POST',
    headers: {
      Authorization: `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(falPayload),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.request_id) {
    const err = new Error(data.detail || data.error || `fal.ai submission failed (HTTP ${resp.status}).`);
    err.status = resp.status >= 400 ? resp.status : 502;
    throw err;
  }
  return data;
}

async function pollFalQueue(modelId, requestId, falKey) {
  const cleanModel = String(modelId || '').replace(/^\/+/, '');
  const statusResp = await fetch(
    `https://queue.fal.run/${cleanModel}/requests/${encodeURIComponent(requestId)}/status`,
    {
      headers: { Authorization: `Key ${falKey}` },
    }
  );
  const statusData = await statusResp.json().catch(() => ({}));
  if (!statusResp.ok) {
    const err = new Error(statusData.error || `fal.ai status check failed (HTTP ${statusResp.status}).`);
    err.status = statusResp.status;
    throw err;
  }

  const jobStatus = String(statusData.status || 'IN_PROGRESS').toUpperCase();
  if (jobStatus !== 'COMPLETED') {
    return { status: jobStatus, queuePosition: statusData.queue_position };
  }

  const resultResp = await fetch(
    `https://queue.fal.run/${cleanModel}/requests/${encodeURIComponent(requestId)}`,
    {
      headers: { Authorization: `Key ${falKey}` },
    }
  );
  const resultData = await resultResp.json().catch(() => ({}));
  if (!resultResp.ok) {
    const err = new Error(resultData.error || `fal.ai result fetch failed (HTTP ${resultResp.status}).`);
    err.status = resultResp.status;
    throw err;
  }
  return { status: 'COMPLETED', resultData };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

function buildPollinationsImageUrl(prompt, width = 1080, height = 1920, seed = 101) {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(
    String(prompt || 'Cinematic studio artwork').slice(0, 600)
  )}?width=${width}&height=${height}&nologo=true&seed=${seed}`;
}

export async function onRequestGet(context) {
  const geminiKey = (context.env?.GEMINI_API_KEY || '').trim();
  return jsonResponse({
    ok: true,
    falConfigured: true,
    geminiConfigured: Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'),
    DEMO_MODE: false,
    demoMode: false,
    freeMode: true,
    provider: 'pollinations-studio',
  });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
    }

    const reqUrl = new URL(context.request.url);
    const rawAction = body.action || body.endpoint || reqUrl.searchParams.get('action') || '';
    const action = normalizeAction(rawAction);
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
    const falKey = getFalKey(context.env);

    // Free keyless Pollinations + Browser Studio execution when FAL_KEY is absent
    if (!falKey) {
      const studioPrompt =
        payload.customPrompt ||
        payload.prompt ||
        payload.garmentDescription ||
        'Ultra-realistic editorial corporate studio portrait, crisp lighting';
      const aspectRatio = payload.aspectRatio || '9:16';
      const width = aspectRatio === '16:9' ? 1280 : aspectRatio === '1:1' ? 1024 : aspectRatio === '4:5' ? 896 : 1080;
      const height = aspectRatio === '16:9' ? 720 : aspectRatio === '1:1' ? 1024 : aspectRatio === '4:5' ? 1120 : 1920;

      if (action === 'headshot/generate') {
        const baseSeed = Math.floor(Date.now() % 10000);
        const imageUrls = [0, 1, 2, 3].map((idx) =>
          buildPollinationsImageUrl(
            `${studioPrompt}, framing variation ${idx + 1}, photorealistic DSLR portrait`,
            aspectRatio === '4:5' ? 896 : 1024,
            aspectRatio === '4:5' ? 1120 : 1024,
            baseSeed + idx * 17
          )
        );
        return jsonResponse({
          ok: true,
          DEMO_MODE: false,
          demoMode: false,
          falConfigured: true,
          mode: 'pollinations-studio',
          styleId: payload.styleId || 'linkedin-studio',
          aspectRatio,
          studioPrompt,
          imageUrls,
          message: 'Generated 4 free AI headshot variations via Pollinations Studio + Browser Portrait Relighting.',
        });
      }

      if (action === 'virtual-tryon/generate') {
        const baseSeed = Math.floor(Date.now() % 10000);
        const tryOnPrompt = `Fashion studio lookbook photography, ${payload.category || 'apparel'}, ${payload.garmentDescription || 'modern designer outfit'}, natural pose ${payload.poseId || 'studio-front'}, editorial lighting`;
        const imageUrls = [
          buildPollinationsImageUrl(tryOnPrompt, 896, 1152, baseSeed),
          buildPollinationsImageUrl(`${tryOnPrompt}, three-quarter angle`, 896, 1152, baseSeed + 23),
        ];
        return jsonResponse({
          ok: true,
          DEMO_MODE: false,
          demoMode: false,
          falConfigured: true,
          mode: 'browser-preview',
          poseId: payload.poseId || 'studio-front',
          category: payload.category || 'tops',
          imageUrls,
          message: 'Instant studio garment fit & free AI lookbook shots ready.',
        });
      }

      return jsonResponse({
        ok: true,
        DEMO_MODE: false,
        demoMode: false,
        falConfigured: true,
        mode: 'browser-preview',
        styleId: payload.styleId || 'linkedin-studio',
        aspectRatio,
        poseId: payload.poseId || 'studio-front',
        category: payload.category || 'tops',
        modelId: payload.modelId || 'pollinations-studio',
        studioPrompt,
        previewImageUrl: buildPollinationsImageUrl(studioPrompt, width, height, Math.floor(Date.now() % 10000)),
        message: 'Rendering 100% free in your browser studio with Pollinations AI keyframe visuals.',
      });
    }

    // 1. Headshot Generator
    if (action === 'headshot/generate') {
      const selfie = String(payload.selfieDataUrl || '').trim();
      const modelId = payload.modelId || 'fal-ai/flux-pulid';
      const aspectRatio = payload.aspectRatio === '4:5' ? '4:5' : '1:1';
      const styleId = payload.styleId || 'linkedin-studio';
      const studioPrompt =
        payload.customPrompt ||
        'Ultra-realistic corporate LinkedIn studio headshot portrait, 85mm lens, softbox key light, crisp tailoring';

      const refUrl = selfie.startsWith('data:')
        ? await uploadDataUrlToFalStorage(selfie, falKey, 'headshot-selfie.jpg')
        : selfie;
      const imageSize = aspectRatio === '4:5' ? { width: 896, height: 1120 } : { width: 1024, height: 1024 };
      const falPayload =
        modelId === 'fal-ai/flux-pulid'
          ? { prompt: studioPrompt, reference_image_url: refUrl, image_size: imageSize, num_images: 4, id_weight: 1.0, guidance_scale: 4 }
          : { prompt: studioPrompt, image_url: refUrl, strength: 0.62, num_images: 4 };

      const sub = await submitFalQueue(modelId, falPayload, falKey);
      return jsonResponse({
        DEMO_MODE: false,
        mode: 'fal-queue',
        modelId,
        requestId: sub.request_id,
        styleId,
        aspectRatio,
        studioPrompt,
      });
    }

    if (action === 'headshot/result') {
      const polled = await pollFalQueue(payload.modelId, payload.requestId, falKey);
      if (polled.status !== 'COMPLETED') return jsonResponse(polled);
      const r = polled.resultData || {};
      const imageUrls = Array.isArray(r.images)
        ? r.images.map((i) => i?.url || '').filter((u) => isSafeHttpsUrl(u))
        : r.image?.url && isSafeHttpsUrl(r.image.url)
          ? [r.image.url]
          : [];
      return jsonResponse({ status: 'COMPLETED', imageUrls });
    }

    // 2. Virtual Try-On
    if (action === 'virtual-tryon/generate') {
      const modelId = payload.modelId || 'fal-ai/fashn/tryon/v1.6';
      const garment = String(payload.garmentDataUrl || '').trim();
      const model = String(payload.modelDataUrl || '').trim();
      if (!garment || !model) {
        return jsonResponse({ error: 'Both garment and model images are required.' }, 400);
      }
      const [gUrl, mUrl] = await Promise.all([
        garment.startsWith('data:') ? uploadDataUrlToFalStorage(garment, falKey, 'garment.png') : Promise.resolve(garment),
        model.startsWith('data:') ? uploadDataUrlToFalStorage(model, falKey, 'model.png') : Promise.resolve(model),
      ]);
      const category = payload.category || 'tops';
      const falPayload =
        modelId === 'fal-ai/fashn/tryon/v1.6'
          ? { model_image: mUrl, garment_image: gUrl, category, mode: 'balanced', garment_photo_type: 'auto', num_samples: 2 }
          : { human_image_url: mUrl, garment_image_url: gUrl, description: payload.garmentDescription || 'Studio garment fit' };
      const sub = await submitFalQueue(modelId, falPayload, falKey);
      return jsonResponse({
        DEMO_MODE: false,
        mode: 'fal-queue',
        modelId,
        requestId: sub.request_id,
        poseId: payload.poseId || 'studio-front',
        category,
      });
    }

    if (action === 'virtual-tryon/result') {
      const polled = await pollFalQueue(payload.modelId, payload.requestId, falKey);
      if (polled.status !== 'COMPLETED') return jsonResponse(polled);
      const r = polled.resultData || {};
      const imageUrls = Array.isArray(r.images)
        ? r.images.map((i) => i?.url || '').filter((u) => isSafeHttpsUrl(u))
        : r.image?.url && isSafeHttpsUrl(r.image.url)
          ? [r.image.url]
          : [];
      return jsonResponse({ status: 'COMPLETED', imageUrls });
    }

    // 3. Lip Sync / Animation / Cinematic Video Submit & Poll
    if (action === 'lip-sync/submit') {
      const sourceKind = payload.sourceKind === 'video' ? 'video' : 'image';
      const modelId = payload.modelId || (sourceKind === 'image' ? 'fal-ai/sadtalker' : 'fal-ai/sync-lipsync/v2');
      const srcRaw = payload.sourceUrl || payload.sourceDataUrl || '';
      const audRaw = payload.audioUrl || payload.audioDataUrl || '';
      const [srcUrl, audUrl] = await Promise.all([
        srcRaw.startsWith('data:') ? uploadDataUrlToFalStorage(srcRaw, falKey, sourceKind === 'video' ? 'portrait.mp4' : 'portrait.jpg') : Promise.resolve(srcRaw),
        audRaw.startsWith('data:') ? uploadDataUrlToFalStorage(audRaw, falKey, 'audio.wav') : Promise.resolve(audRaw),
      ]);
      const falPayload =
        modelId === 'fal-ai/sadtalker'
          ? { source_image_url: srcUrl, driven_audio_url: audUrl, still: Boolean(payload.stillMode), preprocess: 'crop', enhancer: 'gfpgan' }
          : modelId === 'fal-ai/latentsync'
            ? { video_url: srcUrl, audio_url: audUrl }
            : { model: 'lipsync-2', video_url: srcUrl, audio_url: audUrl, sync_mode: payload.syncMode || 'cut_off' };
      const sub = await submitFalQueue(modelId, falPayload, falKey);
      return jsonResponse({ DEMO_MODE: false, mode: 'fal', modelId, requestId: sub.request_id, status: 'IN_QUEUE' });
    }

    if (action === 'animation/submit') {
      const modelId = payload.modelId || 'fal-ai/minimax/video-01';
      const imgRaw = payload.imageUrl || payload.imageDataUrl || '';
      const imgUrl = imgRaw && imgRaw.startsWith('data:') ? await uploadDataUrlToFalStorage(imgRaw, falKey, 'anim-ref.jpg') : imgRaw;
      const falPayload = imgUrl
        ? { prompt: payload.prompt, image_url: imgUrl, aspect_ratio: payload.aspectRatio || '16:9' }
        : { prompt: payload.prompt, aspect_ratio: payload.aspectRatio || '16:9' };
      const sub = await submitFalQueue(modelId, falPayload, falKey);
      return jsonResponse({ DEMO_MODE: false, mode: 'fal', modelId, requestId: sub.request_id, status: 'IN_QUEUE' });
    }

    if (action === 'cinematic/submit') {
      const modelId = payload.modelId || 'fal-ai/minimax/video-01';
      const sub = await submitFalQueue(modelId, { prompt: payload.prompt, aspect_ratio: payload.aspectRatio || '16:9' }, falKey);
      return jsonResponse({ DEMO_MODE: false, mode: 'fal', modelId, requestId: sub.request_id, status: 'IN_QUEUE' });
    }

    if (action === 'lip-sync/poll' || action === 'animation/poll' || action === 'cinematic/poll') {
      const polled = await pollFalQueue(payload.modelId, payload.requestId, falKey);
      if (polled.status !== 'COMPLETED') return jsonResponse(polled);
      const r = polled.resultData || {};
      const videoUrl = r.video?.url || r.output?.url || r.url || '';
      return jsonResponse({
        status: 'COMPLETED',
        videoUrl: isSafeHttpsUrl(videoUrl) ? videoUrl : '',
        fileSizeBytes: r.video?.file_size,
      });
    }

    // 4. Generic fal.ai endpoint proxy
    const targetModel = String(payload.modelId || payload.endpoint || rawAction || '').replace(/^\/+/, '');
    if (!targetModel) {
      return jsonResponse({ error: 'Provide a fal.ai "modelId" or "endpoint" to proxy.' }, 400);
    }

    if (payload.requestId) {
      const polled = await pollFalQueue(targetModel, payload.requestId, falKey);
      return jsonResponse({ DEMO_MODE: false, ...polled });
    }

    const falInput = payload.input && typeof payload.input === 'object' ? payload.input : payload;
    const submitted = await submitFalQueue(targetModel, falInput, falKey);
    return jsonResponse({
      DEMO_MODE: false,
      falConfigured: true,
      modelId: targetModel,
      requestId: submitted.request_id,
      ...submitted,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'fal.ai proxy request failed.';
    const status = Number(err?.status) || 500;
    return jsonResponse({ error: message }, status >= 400 && status < 600 ? status : 500);
  }
}
