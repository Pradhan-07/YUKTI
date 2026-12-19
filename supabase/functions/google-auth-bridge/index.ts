import { errorResponse, handleCors, jsonResponse } from '../_shared/cors.ts';
import { createAdminClient } from '../_shared/supabase.ts';

interface GoogleTokenInfo {
  aud?: string;
  azp?: string;
  sub?: string;
  email?: string;
  email_verified?: string | boolean;
  expires_in?: string;
}

interface GoogleUserInfo {
  sub?: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  picture?: string;
}

Deno.serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  try {
    const { accessToken } = (await req.json()) as { accessToken?: string };
    if (!accessToken || typeof accessToken !== 'string') {
      return errorResponse('Google accessToken is required', 400);
    }

    const expectedClientId = Deno.env.get('GOOGLE_CLIENT_ID')?.trim();

    const tokenInfoRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!tokenInfoRes.ok) {
      return errorResponse('Invalid or expired Google access token', 401);
    }

    const tokenInfo = (await tokenInfoRes.json()) as GoogleTokenInfo;
    if (expectedClientId && tokenInfo.aud !== expectedClientId && tokenInfo.azp !== expectedClientId) {
      return errorResponse('Google token client ID mismatch', 401);
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userInfoRes.ok) {
      return errorResponse('Failed to retrieve Google user profile', 401);
    }

    const userInfo = (await userInfoRes.json()) as GoogleUserInfo;
    if (!userInfo.email || !userInfo.sub || !userInfo.email_verified) {
      return errorResponse('Verified Google email is required', 401);
    }

    const supabaseAdmin = createAdminClient();
    const displayName = userInfo.name?.trim() || userInfo.email.split('@')[0];

    // Generate a one-time magiclink token for the verified Google email;
    // Supabase automatically provisions the auth.users row (and our trigger
    // creates public.profiles) if the user does not exist yet.
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: userInfo.email,
      options: {
        data: {
          full_name: displayName,
          name: displayName,
          avatar_url: userInfo.picture ?? null,
          picture: userInfo.picture ?? null,
          google_sub: userInfo.sub,
          auth_provider: 'google',
        },
      },
    });

    if (linkError || !linkData?.properties?.hashed_token) {
      return errorResponse(linkError?.message ?? 'Could not mint Supabase session', 500);
    }

    if (linkData.user?.id) {
      await supabaseAdmin
        .from('profiles')
        .update({
          name: displayName,
          email: userInfo.email,
          avatar_url: userInfo.picture ?? null,
          auth_provider: 'google',
        })
        .eq('id', linkData.user.id);
    }

    return jsonResponse({
      email: userInfo.email,
      tokenHash: linkData.properties.hashed_token,
      userId: linkData.user?.id ?? null,
      profile: {
        name: displayName,
        email: userInfo.email,
        avatarUrl: userInfo.picture ?? null,
      },
    });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : 'Google auth bridge error', 500);
  }
});
