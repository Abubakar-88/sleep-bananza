// Screenshot mode: open any page with ?capture=1 to get a clean full-page screenshot.
// - no loading screen / page curtain
// - scroll-story sections show every step at once
// It is remembered for the browser tab until you open a page with ?capture=0.
export function isCaptureMode() {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(window.location.search).get("capture");
  try {
    if (q === "0") sessionStorage.removeItem("sb-capture");
    else if (q !== null) sessionStorage.setItem("sb-capture", "1");
    return sessionStorage.getItem("sb-capture") === "1";
  } catch {
    return q !== null && q !== "0";
  }
}

// very tall windows (full-page screenshot tools resize the window to the whole page)
export const isVeryTallWindow = () => typeof window !== "undefined" && window.innerHeight > 3000; // only screenshot tools — even 4K screens are below this