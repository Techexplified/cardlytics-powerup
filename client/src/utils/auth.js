export const TRELLO_API_KEY = import.meta.env.VITE_TRELLO_API_KEY;

// ✅ Hardcoded — window.location.origin is unreliable inside Trello iframes
export const AUTH_CALLBACK_URL =
  "https://cardlytics-powerup-eight.vercel.app/";

export const TRELLO_AUTH_URL = () =>
  `https://trello.com/1/authorize?` +
  `expiration=never` +
  `&name=Cardlytics` +
  `&scope=read,write` +
  `&response_type=token` +
  `&key=${TRELLO_API_KEY}` +
  `&return_url=${encodeURIComponent(AUTH_CALLBACK_URL)}` +
  `&callback_method=fragment`;

const TOKEN_KEY = "cardlytics_trello_token";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const storeToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export function authorizeWithTrello() {
  return new Promise((resolve, reject) => {
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const popup = window.open(
      TRELLO_AUTH_URL(),
      "TrelloAuth",
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no`
    );

    if (!popup) {
      reject(new Error("Popup blocked. Please allow popups."));
      return;
    }

    const cleanup = () => {
      window.removeEventListener("message", handler);
      window.removeEventListener("storage", storageHandler);
      clearInterval(pollTimer);
      clearInterval(checkUrlForToken);
    };

    // ✅ Listen for token via postMessage (from auth.html)
    const handler = (event) => {
      if (event.source !== popup || event.origin !== new URL(AUTH_CALLBACK_URL).origin) return;
      if (!event.data) return;
      try {
        const data =
          typeof event.data === "string"
            ? JSON.parse(event.data)
            : event.data;

        if (data && data.token) {
          cleanup();
          storeToken(data.token);
          try {
            popup.close();
          } catch {
            // Ignore window close errors
          }
          resolve(data.token);
        }
      } catch {
        // Ignore malformed postMessage payloads
      }
    };

    const storageHandler = (event) => {
      if (event.key === TOKEN_KEY && event.newValue) {
        cleanup();
        try {
          popup.close();
        } catch {
          // Ignore window close errors
        }
        resolve(event.newValue);
      }
    };

    window.addEventListener("message", handler);
    window.addEventListener("storage", storageHandler);

    // ✅ Fallback: read token directly from popup URL
    const checkUrlForToken = setInterval(() => {
      try {
        if (popup.location.href.includes("#token=")) {
          const hash = popup.location.hash;
          const token = new URLSearchParams(hash.replace("#", "")).get("token");

          if (token) {
            cleanup();
            storeToken(token);
            popup.close();
            resolve(token);
          }
        }
      } catch {
        // Ignore cross-origin errors
      }
    }, 500);

    // ✅ Check if popup closed
    const pollTimer = setInterval(() => {
      if (popup.closed) {
        cleanup();
        const stored = localStorage.getItem(TOKEN_KEY);
        if (stored) {
          resolve(stored);
        } else {
          reject(new Error("Authorization cancelled."));
        }
      }
    }, 500);
  });
}
