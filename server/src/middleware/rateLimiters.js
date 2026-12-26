import rateLimit from 'express-rate-limit';

export const demoLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message:
      'Too many demo requests from this device. Please wait 15 minutes or reach us directly on WhatsApp.',
  },
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  },
});
