import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  createGoogleNoncePair,
  ensureGoogleIdentityLoaded,
  getGoogleClientId,
  isGoogleAuthConfigured,
  signInWithGooglePopup,
} from '../lib/googleAuth';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  extractBasicUserFromSession,
  hydrateUserWorkspaceFromSupabase,
  signInWithSupabaseGoogle,
  signInWithSupabaseGoogleToken,
} from '../lib/supabaseSync';
import { useMarketplaceStore } from '../store/useMarketplaceStore';
import type { DemoRole } from '../types';

interface GoogleSignInButtonProps {
  redirectPath?: string;
  selectedRole?: DemoRole;
  buttonText?: 'signin_with' | 'continue_with';
  tone?: 'light' | 'sky';
  onError?: (message: string | null) => void;
  onSuccess?: (role: DemoRole, fallbackProfile?: { name: string }) => void;
  showRedirectFallback?: boolean;
}

export function GoogleSignInButton({
  redirectPath = '/study',
  selectedRole = 'student',
  buttonText = 'continue_with',
  tone = 'light',
  onError,
  onSuccess,
  showRedirectFallback = true,
}: GoogleSignInButtonProps) {
  const applySupabaseSession = useMarketplaceStore((s) => s.applySupabaseSession);
  const applySupabaseWorkspace = useMarketplaceStore((s) => s.applySupabaseWorkspace);
  const signInWithGoogle = useMarketplaceStore((s) => s.signInWithGoogle);
  const setAuthError = useMarketplaceStore((s) => s.setAuthError);

  const containerRef = useRef<HTMLDivElement>(null);
  const nonceRef = useRef<{ rawNonce: string; hashedNonce: string } | null>(null);
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [gsiReady, setGsiReady] = useState(false);
  const [gsiError, setGsiError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [redirectLoading, setRedirectLoading] = useState(false);

  const useDirectGsi = isSupabaseConfigured() && isGoogleAuthConfigured();
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const onErrorRef = useRef(onError);
  const onSuccessRef = useRef(onSuccess);
  const selectedRoleRef = useRef(selectedRole);

  useEffect(() => {
    onErrorRef.current = onError;
    onSuccessRef.current = onSuccess;
    selectedRoleRef.current = selectedRole;
  }, [onError, onSuccess, selectedRole]);

  useEffect(() => {
    if (!useDirectGsi) return;
    const clientId = getGoogleClientId();
    const container = containerRef.current;
    if (!clientId || !container) return;

    let cancelled = false;

    void (async () => {
      try {
        const [noncePair] = await Promise.all([
          createGoogleNoncePair(),
          ensureGoogleIdentityLoaded(),
        ]);
        if (cancelled || !containerRef.current) return;

        nonceRef.current = noncePair;

        const googleId = window.google?.accounts?.id;
        if (!googleId) return;

        googleId.initialize({
          client_id: clientId,
          nonce: noncePair.hashedNonce,
          auto_select: false,
          use_fedcm_for_button: true,
          callback: async (response) => {
            if (!response.credential) {
              const msg = 'Google did not return an ID token. Please try again.';
              setAuthError(msg);
              onErrorRef.current?.(msg);
              return;
            }
            const rawNonce = nonceRef.current?.rawNonce;
            if (!rawNonce) {
              const msg = 'Google sign-in session expired. Please try again.';
              setAuthError(msg);
              onErrorRef.current?.(msg);
              return;
            }

            setVerifying(true);
            setAuthError(null);
            onErrorRef.current?.(null);

            try {
              const session = await signInWithSupabaseGoogleToken(response.credential, rawNonce);
              applySupabaseSession(extractBasicUserFromSession(session));
              void hydrateUserWorkspaceFromSupabase(session).then((ws) => {
                if (ws) applySupabaseWorkspace(ws);
              });
              onSuccessRef.current?.(selectedRoleRef.current);
            } catch (err) {
              const msg =
                err instanceof Error ? err.message : 'Unable to verify Google sign-in. Please try again.';
              setAuthError(msg);
              onErrorRef.current?.(msg);
              setRenderAttempt((n) => n + 1);
            } finally {
              setVerifying(false);
            }
          },
        });

        containerRef.current.innerHTML = '';
        const width = Math.min(
          Math.max(Math.round(containerRef.current.getBoundingClientRect().width || 320), 220),
          380
        );
        googleId.renderButton(containerRef.current, {
          theme: 'filled_black',
          size: 'large',
          text: buttonText,
          shape: 'pill',
          width,
          logo_alignment: 'left',
        });
        setGsiReady(true);
        setGsiError(null);
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : 'Could not initialize Google Sign-In script.';
          setGsiError(msg);
          onErrorRef.current?.(msg);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applySupabaseSession, applySupabaseWorkspace, buttonText, renderAttempt, setAuthError, useDirectGsi]);

  const handleFallbackClick = async () => {
    if (redirectLoading || verifying) return;
    setAuthError(null);
    onError?.(null);
    setRedirectLoading(true);
    try {
      if (isSupabaseConfigured()) {
        await signInWithSupabaseGoogle(redirectPath);
        return;
      }

      const profile = await signInWithGooglePopup();
      signInWithGoogle({
        sub: profile.sub,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.picture,
        role: selectedRole,
      });
      setRedirectLoading(false);
      onSuccess?.(selectedRole, { name: profile.name });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in with Google. Please try again.';
      onError?.(msg);
      setAuthError(msg);
      setRedirectLoading(false);
    }
  };

  if (!useDirectGsi || gsiError) {
    return (
      <div className="space-y-2 w-full max-w-[380px]">
        {gsiError && (
          <p className="type-caption text-[#000000] bg-[#f0f2f9] border border-[#929496] rounded-[4px] p-2.5">
            {gsiError}
          </p>
        )}
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={redirectLoading}
          className="button-primary w-full inline-flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
        {redirectLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.02 14.03A7.18 7.18 0 0 1 4.64 12c0-.7.13-1.39.38-2.03V6.83H1.01A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.01 5.17l4.01-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
            />
          </svg>
        )}
        <span>{redirectLoading ? 'Connecting to Google…' : 'Continue with Google'}</span>
      </button>
      </div>
    );
  }

  const noteTextColor = tone === 'sky' ? 'text-[#000000]/80' : 'text-[#545d68]';

  return (
    <div className="space-y-2.5 w-full max-w-[380px]">
      <div className="relative min-h-[44px] w-full flex items-center">
        <div
          ref={containerRef}
          className={`w-full flex items-center justify-start ${
            !gsiReady || verifying ? 'opacity-40 pointer-events-none' : ''
          }`}
        />
        {(!gsiReady || verifying) && (
          <div className="absolute inset-0 flex items-center gap-2 type-ui-md text-[#000000]">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            <span>{verifying ? 'Signing you in…' : 'Loading Google Sign-In…'}</span>
          </div>
        )}
      </div>

      {isLocalhost && (
        <p className={`type-caption ${noteTextColor}`}>
          If localhost shows an origin warning, add{' '}
          <code className="font-mono text-[#000000]">http://localhost:5176</code> under Authorised JavaScript origins in Google Cloud (live on yukti-ias.vercel.app).
        </p>
      )}

      {showRedirectFallback && (
        <button
          type="button"
          onClick={handleFallbackClick}
          disabled={redirectLoading || verifying}
          className={`type-caption ${noteTextColor} hover:text-[#000000] underline cursor-pointer disabled:opacity-50`}
        >
          {redirectLoading ? 'Redirecting to Google…' : 'Use Google redirect instead'}
        </button>
      )}
    </div>
  );
}
