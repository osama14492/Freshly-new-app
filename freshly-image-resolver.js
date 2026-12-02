/**
 * FRESHLY · PREMIER BEVERIDGE CO
 * Unified Image Resolver & Auto-Fallback (.webp -> .jpg -> .png -> fallback.svg)
 */
const FRESHLY_IMAGE_BASE = './images/';

function freshlyCleanImageName(rawName) {
  if (!rawName) return '';
  return String(rawName)
    .trim()
    .replace(/^https?:\/\/[^/]+\//i, '')
    .replace(/^(\.\/|\/)?(public\/|src\/assets\/|assets\/)?images\//i, '')
    .replace(/\.(webp|jpg|jpeg|png|svg)(\?.*)?$/i, '');
}

function freshlyResolveImageUrl(rawName, ext = 'webp') {
  const clean = freshlyCleanImageName(rawName);
  if (!clean) return `${FRESHLY_IMAGE_BASE}fallback.svg`;
  return `${FRESHLY_IMAGE_BASE}${clean}.${ext}`;
}

function freshlyHandleImageError(imgEl, rawName) {
  if (!imgEl) return;
  const clean = freshlyCleanImageName(rawName || imgEl.dataset.imgBase || imgEl.getAttribute('src') || '');
  const step = Number(imgEl.dataset.fallbackStep || '0');

  if (!clean) {
    imgEl.onerror = null;
    imgEl.src = `${FRESHLY_IMAGE_BASE}fallback.svg`;
    return;
  }

  if (step === 0) {
    imgEl.dataset.fallbackStep = '1';
    imgEl.src = `${FRESHLY_IMAGE_BASE}${clean}.jpg`;
  } else if (step === 1) {
    imgEl.dataset.fallbackStep = '2';
    imgEl.src = `${FRESHLY_IMAGE_BASE}${clean}.png`;
  } else if (step === 2) {
    imgEl.dataset.fallbackStep = '3';
    imgEl.src = `${FRESHLY_IMAGE_BASE}fallback.svg`;
  } else {
    imgEl.onerror = null;
    imgEl.style.objectFit = 'contain';
  }
}

const FRESHLY_CATEGORY_IMAGES = Object.freeze({
  hot_drinks: 'hd_cappuccino',
  coffee: 'hd_cappuccino',
  iced_coffee: 'ic_caramel',
  fresh_juice: 'fj_orange',
  fresh_juices: 'fj_orange',
  smoothie: 'sm_strawberry',
  smoothies: 'sm_strawberry',
  milkshake: 'ms_mango',
  milkshakes: 'ms_mango',
  frappe: 'fr_caramel',
  blended_drinks: 'fr_caramel',
  mojito: 'mj_red_sea',
  iced_tea: 'it_peach',
  matcha: 'mc_classic',
  energy_refresh: 'en_mix_classic',
  fruit_platters: 'fp_large',
  soft_drinks: 'sd_redbull_can',
  asian_drinks: 'ad_milk_tea',
  add_ons: 'ad_brown_sugar',
});

if (typeof window !== 'undefined') {
  window.freshlyCleanImageName = freshlyCleanImageName;
  window.freshlyResolveImageUrl = freshlyResolveImageUrl;
  window.freshlyHandleImageError = freshlyHandleImageError;
  window.FRESHLY_CATEGORY_IMAGES = FRESHLY_CATEGORY_IMAGES;
}
