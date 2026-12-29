/* عنوان مرسل التنبيهات. فاضي = ما انشغل للحين. إذا انحط هني، لازم ينحط نفسه بـ connect-src داخل index.html */
export const PUSH_URL = 'https://waqti-alerts.noor-ap.workers.dev';
export const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const APPS = {masarif: '../masarif/', noor: '../noor/', dama: '../damma-game/'};
