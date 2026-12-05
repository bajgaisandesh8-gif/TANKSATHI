import { createUserSupabaseClient, supabasePublic } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';

function extractBearerToken(authHeader) {
  if (!authHeader || typeof authHeader !== 'string') {
    return null;
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return null;
  }

  return token.trim();
}

/**
 * Verifies the Supabase access token via Supabase Auth, attaches an RLS-scoped
 * Supabase client, and loads the user's authoritative profile and role from DB.
 */
export async function authenticateUser(req, _res, next) {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      throw new AppError('Missing or invalid Authorization header', 401, 'UNAUTHORIZED');
    }

    const { data: authData, error: authError } = await supabasePublic.auth.getUser(token);
    if (authError || !authData?.user) {
      throw new AppError('Invalid or expired authentication token', 401, 'INVALID_TOKEN');
    }

    const userClient = createUserSupabaseClient(token);

    const { data: profile, error: profileError } = await userClient
      .from('profiles')
      .select('id, full_name, email, phone, role, account_status, provider_verification_status')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      throw new AppError('Authenticated user profile not found', 403, 'PROFILE_NOT_FOUND');
    }

    if (profile.account_status !== 'active') {
      throw new AppError('Account is suspended or inactive', 403, 'ACCOUNT_INACTIVE');
    }

    req.accessToken = token;
    req.supabase = userClient;
    req.authUser = authData.user;
    req.user = {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      role: profile.role,
      accountStatus: profile.account_status,
      providerVerificationStatus: profile.provider_verification_status,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Enforces server-side role authorization based on the verified DB profile role.
 */
export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403, 'FORBIDDEN')
      );
    }

    return next();
  };
}
