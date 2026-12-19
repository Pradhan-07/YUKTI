import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export interface ProfileRecord {
  id: string;
  role: 'student' | 'educator' | 'admin';
  name: string;
  email: string | null;
  phone: string | null;
  status: 'Active' | 'Blocked';
}

export function createAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function createUserClient(req: Request): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!url || !anonKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY');
  }
  const authHeader = req.headers.get('Authorization') ?? '';
  return createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireAuthenticatedUser(req: Request): Promise<{
  user: User;
  profile: ProfileRecord;
  supabaseAdmin: SupabaseClient;
}> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new HttpError('Missing bearer token', 401);
  }

  const userClient = createUserClient(req);
  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser();

  if (authError || !user) {
    throw new HttpError('Invalid or expired session', 401);
  }

  const supabaseAdmin = createAdminClient();
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, role, name, email, phone, status')
    .eq('id', user.id)
    .single<ProfileRecord>();

  if (profileError || !profile) {
    throw new HttpError('User profile not found', 404);
  }

  if (profile.status !== 'Active') {
    throw new HttpError('Account is blocked', 403);
  }

  return { user, profile, supabaseAdmin };
}

export async function requireAdminUser(req: Request) {
  const ctx = await requireAuthenticatedUser(req);
  if (ctx.profile.role !== 'admin') {
    throw new HttpError('Admin access required', 403);
  }
  return ctx;
}

export class HttpError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}
