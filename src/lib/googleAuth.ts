export interface GoogleUserProfile {
  sub: string;
  name: string;
  email: string;
  emailVerified: boolean;
  picture?: string;
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClientError {
  type: 'popup_closed' | 'popup_failed_to_open' | 'unknown' | string;
  message?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string; hint?: string }) => void;
}

interface GoogleAccountsNamespace {
  oauth2: {
    initTokenClient: (config: {
      client_id: string;
      scope: string;
      callback: (response: GoogleTokenResponse) => void;
      error_callback?: (error: GoogleTokenClientError) => void;
    }) => GoogleTokenClient;
    revoke: (token: string, done?: () => void) => void;
  };
  id?: {
    initialize: (config: {
      client_id: string;
      callback: (response: { credential?: string; select_by?: string }) => void;
      nonce?: string;
      auto_select?: boolean;
      use_fedcm_for_prompt?: boolean;
      use_fedcm_for_button?: boolean;
    }) => void;
    renderButton: (
      parent: HTMLElement,
      options: {
        theme?: 'outline' | 'filled_blue' | 'filled_black';
        size?: 'large' | 'medium' | 'small';
        text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
        shape?: 'rectangular' | 'pill' | 'circle' | 'square';
        width?: number;
        logo_alignment?: 'left' | 'center';
      }
    ) => void;
    disableAutoSelect: () => void;
  };
}

declare global {
  interface Window {
    google?: {
      accounts?: GoogleAccountsNamespace;
    };
  }
}

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

let gsiLoadPromise: Promise<void> | null = null;
let activeAccessToken: string | null = null;

export function getGoogleClientId(): string {
  const raw = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';
  if (!raw || raw.startsWith('your-') || raw === 'YOUR_GOOGLE_CLIENT_ID') {
    return '';
  }
  return raw;
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(getGoogleClientId());
}

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in the browser.'));
  }

  if (window.google?.accounts?.id && window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }

  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GSI_SCRIPT_SRC}"]`
    );

    const timeoutId = window.setTimeout(() => {
      gsiLoadPromise = null;
      reject(new Error('Timed out while loading Google Sign-In. Please try again.'));
    }, 12000);

    const finishSuccess = () => {
      window.clearTimeout(timeoutId);
      if (window.google?.accounts?.id || window.google?.accounts?.oauth2) {
        resolve();
      } else {
        gsiLoadPromise = null;
        reject(new Error('Google Identity Services loaded, but OAuth2 client is unavailable.'));
      }
    };

    const finishError = (scriptEl?: HTMLScriptElement) => {
      window.clearTimeout(timeoutId);
      scriptEl?.remove();
      gsiLoadPromise = null;
      reject(
        new Error(
          'Could not load Google Sign-In script. Check your internet connection or ad/script blocker.'
        )
      );
    };

    if (existing) {
      if (existing.dataset.loaded === '1') {
        finishSuccess();
        return;
      }
      existing.addEventListener('load', finishSuccess, { once: true });
      existing.addEventListener('error', () => finishError(existing), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = '1';
      finishSuccess();
    };
    script.onerror = () => finishError(script);
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

export async function ensureGoogleIdentityLoaded(): Promise<void> {
  await loadGoogleIdentityScript();
  if (!window.google?.accounts?.id) {
    throw new Error('Google Identity Services loaded, but Sign-In client is unavailable.');
  }
}

export async function createGoogleNoncePair(): Promise<{
  rawNonce: string;
  hashedNonce: string;
}> {
  if (typeof window === 'undefined' || !window.crypto?.getRandomValues || !window.crypto?.subtle) {
    throw new Error(
      'Web Crypto API is unavailable in this context. Open the site over HTTPS or http://localhost.'
    );
  }
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  const rawNonce = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const encoded = new TextEncoder().encode(rawNonce);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  const hashedNonce = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return { rawNonce, hashedNonce };
}

export async function signInWithGooglePopup(): Promise<GoogleUserProfile> {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error(
      `Google Client ID is not configured. Add VITE_GOOGLE_CLIENT_ID to YUKTI/.env and add ${window.location.origin} to Authorized JavaScript origins.`
    );
  }

  await loadGoogleIdentityScript();

  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google OAuth2 client failed to initialize.');
  }

  return new Promise<GoogleUserProfile>((resolve, reject) => {
    let settled = false;

    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: async (response) => {
        if (settled) return;
        if (response.error || !response.access_token) {
          settled = true;
          if (response.error === 'access_denied') {
            reject(new Error('Google sign-in permission was declined.'));
            return;
          }
          reject(
            new Error(
              response.error_description ||
                response.error ||
                'Google sign-in did not return an access token.'
            )
          );
          return;
        }

        activeAccessToken = response.access_token;

        try {
          const userInfoRes = await fetch(GOOGLE_USERINFO_URL, {
            headers: {
              Authorization: `Bearer ${response.access_token}`,
            },
          });

          if (!userInfoRes.ok) {
            throw new Error(`Failed to load Google profile (${userInfoRes.status}).`);
          }

          const info = (await userInfoRes.json()) as {
            sub?: string;
            name?: string;
            email?: string;
            email_verified?: boolean;
            picture?: string;
          };

          if (!info.sub || !info.email) {
            throw new Error('Google account response is missing email or user ID.');
          }

          settled = true;
          resolve({
            sub: info.sub,
            name: info.name?.trim() || info.email.split('@')[0],
            email: info.email,
            emailVerified: Boolean(info.email_verified),
            picture: info.picture,
          });
        } catch (err) {
          settled = true;
          reject(err instanceof Error ? err : new Error('Failed to fetch Google user profile.'));
        }
      },
      error_callback: (err) => {
        if (settled) return;
        settled = true;
        if (err.type === 'popup_closed') {
          reject(new Error('Google sign-in popup was closed before completing.'));
          return;
        }
        if (err.type === 'popup_failed_to_open') {
          reject(
            new Error('Google sign-in popup was blocked by your browser. Please allow popups.')
          );
          return;
        }
        reject(
          new Error(
            err.message ||
              `Google sign-in failed (${err.type}). Ensure ${window.location.origin} is added to Authorized JavaScript origins.`
          )
        );
      },
    });

    tokenClient.requestAccessToken({ prompt: 'select_account' });
  });
}

export function revokeGoogleSession(): void {
  try {
    if (activeAccessToken && window.google?.accounts?.oauth2?.revoke) {
      const tokenToRevoke = activeAccessToken;
      activeAccessToken = null;
      window.google.accounts.oauth2.revoke(tokenToRevoke);
    } else {
      activeAccessToken = null;
    }
    window.google?.accounts?.id?.disableAutoSelect();
  } catch {
    activeAccessToken = null;
  }
}
