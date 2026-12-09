const CLOUDFLARE_WORKER_BASE_URL =
  'https://nameless-snowflake-ff7d.visionenterprises5700.workers.dev';
const POLL_INTERVAL_MS = 5000;
const MAX_POLL_ATTEMPTS = 72; // up to 6 minutes

export const AI_VIDEO_MODELS = [
  {
    id: 'h3-max-turbo',
    label: 'H3 Max Turbo (Fast - 5 Cr)',
    shortName: 'H3 Max Turbo',
    tier: 'Fast',
    credits: 5,
    etaSeconds: 45,
    qualityTier: 'standard',
  },
  {
    id: 'minimax-h3-max',
    label: 'MiniMax H3 Max (HD - 8 Cr)',
    shortName: 'MiniMax H3 Max',
    tier: 'HD',
    credits: 8,
    etaSeconds: 70,
    qualityTier: 'hd',
  },
  {
    id: 'kling-v2.5-pro',
    label: 'Kling v2.5 Pro (Ultra - 12 Cr)',
    shortName: 'Kling v2.5 Pro',
    tier: 'Ultra',
    credits: 12,
    etaSeconds: 105,
    qualityTier: 'ultra4k',
  },
];

export const CREDIT_PACKS = [
  {
    id: 'starter_49',
    name: 'Starter Pack',
    priceInr: 49,
    credits: 25,
    badge: null,
    highlight: 'No Watermark · Trial Upgrade',
    features: [
      '25 AI Video Credits',
      'Removes Made with SadhanBox.in Watermark',
      'Instant UPI / Razorpay Activation',
    ],
  },
  {
    id: 'creator_99',
    name: 'Creator Pack',
    priceInr: 99,
    credits: 60,
    badge: 'Popular',
    highlight: 'Best for Reels & Shorts',
    features: [
      '60 AI Video Credits',
      'Watermark-Free HD Exports',
      'Works with H3 Max, MiniMax & Kling v2.5',
    ],
  },
  {
    id: 'studio_199',
    name: 'Pro Studio Pack',
    priceInr: 199,
    credits: 150,
    badge: 'Best Value',
    highlight: 'Commercial & Business Ads',
    features: [
      '150 AI Video Credits',
      'Priority Ultra 4K & Talking Avatar',
      'Credits Never Expire',
    ],
  },
];

export const GENERATION_LOADING_MESSAGE =
  'AI व्हिडिओ तयार होत आहे... कृपया १-२ मिनिटे थांबा';

export function verifyCreditsForGeneration(requiredCredits, availableCredits) {
  const safeRequired = Number(requiredCredits) || 0;
  const safeAvailable = Number(availableCredits) || 0;
  if (safeAvailable < safeRequired) {
    return {
      ok: false,
      required: safeRequired,
      available: safeAvailable,
      remaining: safeAvailable,
      error: `Insufficient credits. Need ${safeRequired} credits, available ${safeAvailable}.`,
    };
  }
  return {
    ok: true,
    required: safeRequired,
    available: safeAvailable,
    remaining: safeAvailable - safeRequired,
    error: null,
  };
}

const STYLE_DIRECTIVES = {
  Cinematic:
    'cinematic anamorphic lens flare, dramatic golden-hour rim lighting, shallow depth of field, smooth dolly camera movement, rich film color grading',
  Realistic:
    'photorealistic 4K DSLR live-action footage, natural ambient lighting, authentic Indian setting, crisp skin and fabric textures, steady handheld motion',
  '3D':
    'stylized 3D Pixar-grade CGI render, volumetric studio lighting, vibrant saturated surfaces, smooth orbital camera sweep, ultra-clean textures',
  Spiritual:
    'serene Indian temple ambiance, warm glowing brass diyas, gentle incense smoke particles, devotional golden sunlight rays, peaceful slow-motion glide',
  Motivational:
    'high-energy inspiring visual sequence, bold sunrise silhouette, dynamic fast-cut framing, uplifting warm contrast, powerful focal subject',
};

const AD_TEMPLATE_DIRECTIVES = {
  'Real Estate':
    'luxury architectural walkthrough lighting, wide-angle property showcase pan, crisp modern interior details, golden sunset exterior warmth',
  'Shop Sale':
    'vibrant Indian retail boutique showcase, festive warm spotlights, dynamic storefront display pan, rich colorful merchandise detail',
  'Food/Cafe':
    'mouth-watering macro culinary cinematography, rising warm steam, cozy ambient cafe bokeh lights, slow rotating gourmet hero shot',
  'Online Product':
    'clean high-converting e-commerce studio pedestal shot, 360-degree specular rim lighting, razor-sharp product hero close-up',
};

// Lightweight Marathi & Hindi keyword glossary for client-side semantic enrichment to cinematic English
const INDIC_TO_ENGLISH_GLOSSARY = [
  [/दिवाळी|दीपावली/gi, 'festive Diwali celebration with glowing clay diyas and warm lights'],
  [/सण|सणासुदी|उत्सव|त्योहार/gi, 'vibrant Indian festive celebration'],
  [/सूट|डिस्काउंट|ऑफर|सेल|धमाका/gi, 'special promotional sale offer showcase'],
  [/दुकान|शोरूम|कपडे|साडी|साड्या|बुटिक/gi, 'Indian retail clothing boutique and saree showroom'],
  [/नवीन कलेक्शन|नया कलेक्शन/gi, 'brand new festive collection showcase'],
  [/मंदिर|देऊळ|आरती|भक्ती|पूजा|विठ्ठल|गणपती|महादेव|शिव|हनुमान/gi, 'sacred Indian temple, glowing brass lamps, devotional spiritual atmosphere'],
  [/सकाळ|सूर्योदय|निसर्ग|डोंगर|धबधबा|नदी|पाऊस|पावसाळा|गाव/gi, 'scenic Indian landscape, lush green hills, morning golden sunlight mist'],
  [/शेतकरी|शेती|पीक|किसान/gi, 'hardworking Indian farmer in sunlit green agricultural fields'],
  [/जेवण|चहा|कॉफी|कॅफे|हॉटेल|मिठाई|नाश्ता/gi, 'steaming hot Indian food and artisan cafe presentation'],
  [/घर|फ्लॅट|प्रॉपर्टी|बंगला|जमीन/gi, 'modern Indian residential apartment and real estate showcase'],
  [/लग्न|विवाह|हळद|मेहंदी|समारंभ/gi, 'colorful traditional Indian wedding celebration with marigold flowers'],
  [/व्यायाम|फिटनेस|सकाळी|धावणे|प्रयत्न|यश|प्रेरणा/gi, 'inspiring Indian athlete sunrise workout and success journey'],
  [/विद्यार्थी|शिक्षण|अभ्यास|परीक्षा/gi, 'focused Indian student studying with determination in warm library light'],
  [/पुणे|मुंबई|नाशिक|नागपूर|कोल्हापूर|दिल्ली|जयपूर|भारत/gi, 'authentic modern Indian cityscape'],
  [/नमस्कार|स्वागत/gi, 'warm welcoming gesture with folded hands'],
];

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

function extractTranslatedConcept(rawText) {
  const cleaned = (rawText || '').trim();
  if (!cleaned) return '';

  const hasDevanagari = DEVANAGARI_REGEX.test(cleaned);
  if (!hasDevanagari) {
    return cleaned;
  }

  const matchedThemes = [];
  for (const [pattern, englishPhrase] of INDIC_TO_ENGLISH_GLOSSARY) {
    if (pattern.test(cleaned) && !matchedThemes.includes(englishPhrase)) {
      matchedThemes.push(englishPhrase);
    }
  }

  // Extract ASCII words, numbers, percentages, and currency tokens so numbers/brands survive cleanly
  const asciiTokens = cleaned
    .replace(/[\u0900-\u097F।]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const parts = [];
  if (matchedThemes.length > 0) {
    parts.push(matchedThemes.join(', '));
  } else {
    parts.push('authentic Indian visual scene depicting the narrated story');
  }

  if (asciiTokens) {
    parts.push(`featuring "${asciiTokens}"`);
  }

  // Preserve original script context softly after semantic English description
  return `${parts.join(' ')} (regional context: ${cleaned})`;
}

export function buildCinematicEnglishPrompt({
  mode = 'text-to-video',
  sourceLang = 'en',
  rawPrompt = '',
  stylePreset = 'Cinematic',
  motionPrompt = '',
  dialogueScript = '',
  voiceStyle = 'Warm Storyteller',
  brandName = '',
  offerText = '',
  adTemplate = 'Shop Sale',
  cameraMotion = 'Smooth Zoom In',
  aspectRatio = '9:16',
  duration = '5s',
}) {
  const aspectContext =
    aspectRatio === '9:16'
      ? 'vertical 9:16 social reels framing'
      : aspectRatio === '1:1'
        ? 'balanced 1:1 square feed composition'
        : 'widescreen 16:9 horizontal cinema framing';

  const styleDirective = STYLE_DIRECTIVES[stylePreset] || STYLE_DIRECTIVES.Cinematic;
  const langLabel =
    sourceLang === 'mr' ? 'Marathi' : sourceLang === 'hi' ? 'Hindi' : 'English';

  if (mode === 'image-to-video') {
    const translatedMotion = extractTranslatedConcept(
      motionPrompt || 'Smooth natural camera push-in with subtle ambient life and lighting'
    );
    return `Animate uploaded reference photo cleanly for ${duration} in ${aspectContext}. Motion direction: ${translatedMotion}. Maintain subject fidelity, ${styleDirective}, ultra-crisp 60fps fluid motion.`;
  }

  if (mode === 'talking-avatar') {
    const translatedScript = extractTranslatedConcept(
      dialogueScript || 'Welcome to our brand! Discover quality and trust crafted for India.'
    );
    return `Realistic studio talking avatar portrait video (${duration}, ${aspectContext}) of the uploaded person speaking naturally with synchronized lip movements, expressive blinking, subtle head gestures, and ${voiceStyle} delivery in ${langLabel}. Script focus: ${translatedScript}. Studio key lighting, crisp microphone clarity.`;
  }

  if (mode === 'business-ad') {
    const adDirective = AD_TEMPLATE_DIRECTIVES[adTemplate] || AD_TEMPLATE_DIRECTIVES['Shop Sale'];
    const safeBrand = (brandName || 'Indian Local Brand').trim();
    const translatedOffer = extractTranslatedConcept(
      offerText || 'Special Limited-Time Offer'
    );
    return `High-converting ${adTemplate} commercial promo video (${duration}, ${aspectContext}) for "${safeBrand}". Visual spotlight on uploaded product/shop image with ${adDirective}. Bold promotional highlight: ${translatedOffer}. Crisp studio color grading, high-retention pacing.`;
  }

  if (mode === 'photo-to-promo') {
    const translatedOverlay = extractTranslatedConcept(
      rawPrompt || 'Festive Special Offer'
    );
    return `Dynamic promotional photo reel (${duration}, ${aspectContext}) featuring uploaded product photos with ${cameraMotion} camera movement, sleek kinetic motion graphics for "${translatedOverlay}", warm studio lighting, clean commercial polish.`;
  }

  // Default: text-to-video
  const translatedCore = extractTranslatedConcept(
    rawPrompt ||
      'A glowing Indian marketplace at dusk with festive lanterns, vibrant textiles, and joyful shoppers'
  );
  return `${translatedCore}. Visual style: ${styleDirective}. Composed for ${aspectContext}, duration ${duration}, razor-sharp focus, smooth camera work.`;
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function parseApiJson(response) {
  const rawText = await response.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    if (!response.ok) {
      throw new Error(rawText);
    }
    throw new Error(`Unexpected response from server: ${rawText.slice(0, 200)}`);
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  let timedOut = false;
  const externalSignal = options.signal;

  if (externalSignal?.aborted) {
    controller.abort();
  }

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (timedOut) {
      throw new Error(
        'Cloud video server timed out. Please try again in a few moments.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function generateVideoViaApi(payload, onProgress, signal) {
  const creditCheck = verifyCreditsForGeneration(
    payload?.requiredCredits,
    payload?.currentCredits
  );
  if (!creditCheck.ok) {
    throw new Error(creditCheck.error || 'Insufficient credits');
  }

  onProgress?.({
    percent: 12,
    label: GENERATION_LOADING_MESSAGE,
    status: 'SUBMITTING',
    attempt: 0,
  });

  const selectedRatio = payload.aspectRatio || '9:16';

  const requestBody = {
    mode: payload.mode,
    model: payload.model || 'h3-max-turbo',
    prompt: payload.prompt || '',
    originalPrompt: payload.originalPrompt || payload.prompt || '',
    sourceLanguage: payload.sourceLanguage || 'en',
    imageUrl: payload.imageUrl || null,
    audioUrl: payload.audioUrl || null,
    aspectRatio: selectedRatio,
    aspect_ratio: selectedRatio,
    duration: payload.duration || '5s',
    qualityTier: payload.qualityTier || 'standard',
    voiceLang: payload.voiceLang || 'Indian English',
    stylePreset: payload.stylePreset || 'Cinematic',
    adTemplate: payload.adTemplate || null,
    watermark: Boolean(payload.watermark),
    userId: 'guest-user',
  };

  const generateResponse = await fetchWithTimeout(
    `${CLOUDFLARE_WORKER_BASE_URL}/generate`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
      body: JSON.stringify(requestBody),
    },
    45000
  );

  const generateData = await parseApiJson(generateResponse);

  if (!generateResponse.ok) {
    throw new Error(
      generateData?.error ||
        generateData?.message ||
        generateData?.detail ||
        `API Error (${generateResponse.status})`
    );
  }

  if (generateData?.error) {
    throw new Error(String(generateData.error));
  }

  if (generateData?.status === 'COMPLETED' && generateData?.videoUrl) {
    onProgress?.({
      percent: 100,
      label: GENERATION_LOADING_MESSAGE,
      status: 'COMPLETED',
      attempt: 0,
    });
    return {
      ok: true,
      videoUrl: generateData.videoUrl,
      status: 'COMPLETED',
      creditsDeducted: creditCheck.required,
      remainingCredits: creditCheck.remaining,
    };
  }

  const responseUrl =
    generateData?.responseUrl || generateData?.response_url || generateData?.statusUrl;

  if (!responseUrl) {
    throw new Error(
      generateData?.message ||
        'Video generation API did not return a status polling URL (responseUrl).'
    );
  }

  for (let attempt = 1; attempt <= MAX_POLL_ATTEMPTS; attempt += 1) {
    const simulatedProgress = Math.min(92, 18 + attempt * 4);
    onProgress?.({
      percent: simulatedProgress,
      label: GENERATION_LOADING_MESSAGE,
      status: 'IN_PROGRESS',
      attempt,
    });

    await wait(POLL_INTERVAL_MS, signal);

    const statusResponse = await fetchWithTimeout(
      `${CLOUDFLARE_WORKER_BASE_URL}/status?url=${encodeURIComponent(responseUrl)}`,
      {
        method: 'GET',
        signal,
      },
      25000
    );

    const statusData = await parseApiJson(statusResponse);

    if (!statusResponse.ok) {
      throw new Error(
        statusData?.error ||
          statusData?.message ||
          statusData?.detail ||
          `Status check failed (${statusResponse.status})`
      );
    }

    if (statusData?.error) {
      throw new Error(String(statusData.error));
    }

    const currentStatus = String(statusData?.status || '').toUpperCase();
    if (
      currentStatus === 'FAILED' ||
      currentStatus === 'ERROR' ||
      currentStatus === 'CANCELLED'
    ) {
      throw new Error(
        statusData?.message ||
          statusData?.detail ||
          `Video generation failed with status: ${statusData.status}`
      );
    }

    if (currentStatus === 'COMPLETED' && statusData?.videoUrl) {
      onProgress?.({
        percent: 100,
        label: GENERATION_LOADING_MESSAGE,
        status: 'COMPLETED',
        attempt,
      });
      return {
        ok: true,
        videoUrl: statusData.videoUrl,
        status: 'COMPLETED',
        creditsDeducted: creditCheck.required,
        remainingCredits: creditCheck.remaining,
      };
    }
  }

  throw new Error(
    'Video generation timed out while waiting for completion. Please try again.'
  );
}
