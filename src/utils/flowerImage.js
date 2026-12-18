function getBgRemovalPublicPath() {
  return new URL(
    `${import.meta.env.BASE_URL}imgly-background-removal/`,
    window.location.origin,
  ).href;
}

function getBgRemovalConfig() {
  return {
    publicPath: getBgRemovalPublicPath(),
    output: { format: "image/png" },
  };
}

let bgRemovalModulePromise = null;
let preloadPromise = null;

function loadBgRemoval() {
  if (!bgRemovalModulePromise) {
    bgRemovalModulePromise = import("@imgly/background-removal");
  }
  return bgRemovalModulePromise;
}

async function ensureBgRemovalAssets() {
  const { preload } = await loadBgRemoval();
  if (!preloadPromise) {
    preloadPromise = preload(getBgRemovalConfig());
  }
  await preloadPromise;
}

const FLOWER_UPLOAD_MAX_SIZE = 512;
const FLOWER_WEBP_QUALITY = 0.92;

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/** Resize transparent flower to max 512px and encode as alpha WebP (PNG fallback). */
async function optimizeFlowerBlob(blob) {
  try {
    const img = await loadImageFromBlob(blob);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const scale = Math.min(1, FLOWER_UPLOAD_MAX_SIZE / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return blobToDataUrl(blob);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    const webpUrl = canvas.toDataURL("image/webp", FLOWER_WEBP_QUALITY);
    if (webpUrl.startsWith("data:image/webp")) {
      return webpUrl;
    }
    return canvas.toDataURL("image/png");
  } catch {
    return blobToDataUrl(blob);
  }
}

/** Remove image background for compositing on the grass globe. */
export async function applyTransparency(src) {
  await ensureBgRemovalAssets();
  const { removeBackground } = await loadBgRemoval();
  const blob = await removeBackground(src, getBgRemovalConfig());
  return optimizeFlowerBlob(blob);
}

export async function generateFlowerImage({ name, color, message }) {
  const res = await fetch("/api/generate-flower", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, color, message }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || res.statusText);
  }

  const rawSrc = `data:${data.mimeType};base64,${data.image}`;
  const transparentSrc = await applyTransparency(rawSrc);

  return {
    image: transparentSrc,
    name,
    message,
    color,
    model: data.model,
    createdAt: Date.now(),
  };
}
