const CONSENT_KEY = "sns_cookie_consent";
const GA4_ID = "G-GMEGSNSTH6";
const GTM_ID = "GTM-KPQBD4L4";
const CLARITY_ID = "zsv67ktgr0";
const TRACKING_COOKIE = /^(_ga|_gid|_gat|_gcl|_clck|_clsk)/;

let trackingStarted = false;

/** @returns {"accepted" | "declined" | null} null until the visitor has chosen */
export function getCookieConsent() {
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    return saved === "accepted" || saved === "declined" ? saved : null;
  } catch {
    return null;
  }
}

function loadScript(src) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** Loads GA4, Google Tag Manager and Microsoft Clarity. Only call once the visitor has accepted. */
function startTracking() {
  if (trackingStarted) return;
  trackingStarted = true;

  window.dataLayer = window.dataLayer || [];
  // Google's tag reads the `arguments` object itself, so this can't take rest parameters
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA4_ID);
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);

  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);

  window.clarity =
    window.clarity ||
    function clarity() {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
  loadScript(`https://www.clarity.ms/tag/${CLARITY_ID}`);
}

/** The tags set their cookies on the parent domain, so each level has to be tried. */
function clearTrackingCookies() {
  const names = document.cookie
    .split(";")
    .map(cookie => cookie.split("=")[0].trim())
    .filter(name => TRACKING_COOKIE.test(name));
  const labels = window.location.hostname.split(".");
  const domains = ["", ...labels.map((_, i) => `; domain=${labels.slice(i).join(".")}`)];

  names.forEach(name => {
    domains.forEach(domain => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    });
  });
}

/** Applies the saved choice when the site loads. */
export function applyCookieConsent() {
  if (getCookieConsent() === "accepted") startTracking();
  else clearTrackingCookies();
}

/** @param {"accepted" | "declined"} choice */
export function saveCookieConsent(choice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // The choice then lasts for this page load only
  }

  if (choice === "accepted") {
    startTracking();
  } else if (trackingStarted) {
    // Scripts that are already running can only be stopped by a reload, which also clears cookies
    window.location.reload();
  }
}
