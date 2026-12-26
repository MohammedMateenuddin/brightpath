import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { demoLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { createDemoSchema } from '../validators/schemas.js';

const router = Router();

// Public: submit a free demo class booking
router.post('/', demoLimiter, validateBody(createDemoSchema), async (req, res, next) => {
  const data = req.validatedBody;

  // Explicitly pick allowed fields and force initial status to 'New'
  const { data: demo, error } = await supabase
    .from('demo_requests')
    .insert({
      parent_name: data.parentName,
      student_name: data.studentName,
      student_class: data.studentClass,
      subject: data.subject,
      phone: data.phone,
      preferred_date: data.preferredDate,
      preferred_time: data.preferredTime,
      consent: true,
      status: 'New',
    })
    .select(
      'id, parent_name, student_name, student_class, subject, preferred_date, preferred_time, status, created_at'
    )
    .single();

  if (error) {
    return next(error);
  }

  return res.status(201).json({
    message: 'Your free demo request has been received!',
    demo: {
      id: demo.id,
      parentName: demo.parent_name,
      studentName: demo.student_name,
      studentClass: demo.student_class,
      subject: demo.subject,
      preferredDate: demo.preferred_date,
      preferredTime: demo.preferred_time,
      status: demo.status,
      createdAt: demo.created_at,
    },
  });
});

export default router;
