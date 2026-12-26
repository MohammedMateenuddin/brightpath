import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { supabase } from '../config/supabase.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { loginSchema } from '../validators/schemas.js';

const router = Router();

// Public: tutor and parent login (no public signup)
router.post('/login', loginLimiter, validateBody(loginSchema), async (req, res, next) => {
  const { email, password } = req.validatedBody;

  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, phone, role, is_active, password_hash')
    .eq('email', email)
    .maybeSingle();

  if (error) {
    return next(error);
  }

  // Always return a generic message so callers cannot discover which emails exist
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  if (!user.is_active) {
    return res.status(403).json({ message: 'This account is inactive. Please contact the tutor.' });
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

// Authenticated: return current logged-in user
router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

export default router;
