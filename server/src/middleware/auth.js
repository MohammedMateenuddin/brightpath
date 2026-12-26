import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabase } from '../config/supabase.js';

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please log in.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }

  // Always verify user still exists & is active in DB (never trust stale token role alone)
  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, phone, role, is_active')
    .eq('id', payload.sub)
    .maybeSingle();

  if (error) {
    return next(error);
  }

  if (!user || !user.is_active) {
    return res.status(401).json({ message: 'Account not found or inactive. Please log in again.' });
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };

  return next();
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to access this resource.' });
    }
    return next();
  };
}
