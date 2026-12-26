import { Router } from 'express';
import bcrypt from 'bcrypt';
import { supabase } from '../config/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  DEMO_STATUSES,
  updateDemoSchema,
  createParentSchema,
  createStudentSchema,
  recordAttendanceSchema,
  createScoreSchema,
  createHomeworkSchema,
  updateHomeworkStatusSchema,
  createRemarkSchema,
} from '../validators/schemas.js';

const router = Router();

// Enforce tutor role on EVERY route in this router
router.use(requireAuth, requireRole('tutor'));

function mapDemo(row) {
  return {
    id: row.id,
    parentName: row.parent_name,
    studentName: row.student_name,
    studentClass: row.student_class,
    subject: row.subject,
    phone: row.phone,
    preferredDate: row.preferred_date,
    preferredTime: row.preferred_time,
    status: row.status,
    tutorNotes: row.tutor_notes,
    createdAt: row.created_at,
  };
}

function mapStudent(row) {
  return {
    id: row.id,
    name: row.name,
    studentClass: row.student_class,
    subjects: row.subjects || [],
    parentId: row.parent_id,
    parent: row.parent
      ? {
          id: row.parent.id,
          name: row.parent.name,
          email: row.parent.email,
          phone: row.parent.phone,
        }
      : null,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

// ---------------------------------------------------------------------------
// 1. Demo requests
// ---------------------------------------------------------------------------
router.get('/demos', async (req, res, next) => {
  const { status } = req.query;

  let query = supabase
    .from('demo_requests')
    .select(
      'id, parent_name, student_name, student_class, subject, phone, preferred_date, preferred_time, status, tutor_notes, created_at'
    )
    .order('created_at', { ascending: false });

  if (status && status !== 'All') {
    if (!DEMO_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid demo status filter.' });
    }
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) return next(error);

  return res.json({ demos: (data || []).map(mapDemo) });
});

router.patch('/demos/:id', validateBody(updateDemoSchema), async (req, res, next) => {
  const { id } = req.params;
  const updates = {};
  if (req.validatedBody.status !== undefined) {
    updates.status = req.validatedBody.status;
  }
  if (req.validatedBody.tutorNotes !== undefined) {
    updates.tutor_notes = req.validatedBody.tutorNotes;
  }

  const { data, error } = await supabase
    .from('demo_requests')
    .update(updates)
    .eq('id', id)
    .select(
      'id, parent_name, student_name, student_class, subject, phone, preferred_date, preferred_time, status, tutor_notes, created_at'
    )
    .maybeSingle();

  if (error) return next(error);
  if (!data) return res.status(404).json({ message: 'Demo request not found.' });

  return res.json({ message: 'Demo request updated.', demo: mapDemo(data) });
});

// ---------------------------------------------------------------------------
// 2. Parent accounts (tutor creates them; no public signup)
// ---------------------------------------------------------------------------
router.get('/parents', async (_req, res, next) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, phone, is_active, created_at')
    .eq('role', 'parent')
    .order('created_at', { ascending: false });

  if (error) return next(error);

  return res.json({
    parents: (data || []).map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      phone: p.phone,
      isActive: p.is_active,
      createdAt: p.created_at,
    })),
  });
});

router.post('/parents', validateBody(createParentSchema), async (req, res, next) => {
  const { name, email, phone, password } = req.validatedBody;
  const passwordHash = await bcrypt.hash(password, 12);

  // Hardcode role to 'parent' regardless of request body
  const { data, error } = await supabase
    .from('users')
    .insert({
      name,
      email,
      phone: phone || '',
      password_hash: passwordHash,
      role: 'parent',
      is_active: true,
    })
    .select('id, name, email, phone, role, is_active, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'An account with this email already exists.',
        fieldErrors: { email: 'This email is already registered.' },
      });
    }
    return next(error);
  }

  return res.status(201).json({
    message: 'Parent account created.',
    parent: {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      isActive: data.is_active,
      createdAt: data.created_at,
    },
  });
});

// ---------------------------------------------------------------------------
// 3. Students
// ---------------------------------------------------------------------------
router.get('/students', async (_req, res, next) => {
  const { data, error } = await supabase
    .from('students')
    .select(
      'id, name, student_class, subjects, parent_id, is_active, created_at, parent:users!students_parent_id_fkey(id, name, email, phone)'
    )
    .order('created_at', { ascending: false });

  if (error) return next(error);

  return res.json({ students: (data || []).map(mapStudent) });
});

router.post('/students', validateBody(createStudentSchema), async (req, res, next) => {
  const { name, studentClass, subjects, parentId } = req.validatedBody;

  // Verify the linked user exists and is actually a parent
  const { data: parentUser, error: parentError } = await supabase
    .from('users')
    .select('id, role')
    .eq('id', parentId)
    .maybeSingle();

  if (parentError) return next(parentError);
  if (!parentUser || parentUser.role !== 'parent') {
    return res.status(400).json({
      message: 'Selected parent account was not found.',
      fieldErrors: { parentId: 'Choose a valid parent account.' },
    });
  }

  const { data, error } = await supabase
    .from('students')
    .insert({
      name,
      student_class: studentClass,
      subjects,
      parent_id: parentId,
      is_active: true,
    })
    .select(
      'id, name, student_class, subjects, parent_id, is_active, created_at, parent:users!students_parent_id_fkey(id, name, email, phone)'
    )
    .single();

  if (error) return next(error);

  return res.status(201).json({
    message: 'Student added and linked to parent.',
    student: mapStudent(data),
  });
});

// Helper to verify a student exists before inserting child records
async function ensureStudentExists(studentId, res, next) {
  const { data, error } = await supabase
    .from('students')
    .select('id')
    .eq('id', studentId)
    .maybeSingle();

  if (error) {
    next(error);
    return false;
  }
  if (!data) {
    res.status(404).json({ message: 'Student not found.' });
    return false;
  }
  return true;
}

// View a student's complete progress summary (tutor view)
router.get('/students/:studentId/summary', async (req, res, next) => {
  const { studentId } = req.params;

  const { data: student, error: studentError } = await supabase
    .from('students')
    .select(
      'id, name, student_class, subjects, parent_id, is_active, created_at, parent:users!students_parent_id_fkey(id, name, email, phone)'
    )
    .eq('id', studentId)
    .maybeSingle();

  if (studentError) return next(studentError);
  if (!student) return res.status(404).json({ message: 'Student not found.' });

  const [attRes, scoreRes, hwRes, remRes] = await Promise.all([
    supabase
      .from('attendance')
      .select('id, date, subject, status, created_at')
      .eq('student_id', studentId)
      .order('date', { ascending: false })
      .limit(30),
    supabase
      .from('test_scores')
      .select('id, subject, title, score, max_score, date, created_at')
      .eq('student_id', studentId)
      .order('date', { ascending: false })
      .limit(30),
    supabase
      .from('homework')
      .select('id, subject, title, due_date, status, created_at')
      .eq('student_id', studentId)
      .order('due_date', { ascending: false })
      .limit(30),
    supabase
      .from('remarks')
      .select('id, subject, text, date, created_at')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  if (attRes.error) return next(attRes.error);
  if (scoreRes.error) return next(scoreRes.error);
  if (hwRes.error) return next(hwRes.error);
  if (remRes.error) return next(remRes.error);

  return res.json({
    student: mapStudent(student),
    attendance: attRes.data || [],
    scores: (scoreRes.data || []).map((s) => ({
      id: s.id,
      subject: s.subject,
      title: s.title,
      score: Number(s.score),
      maxScore: Number(s.max_score),
      date: s.date,
    })),
    homework: (hwRes.data || []).map((h) => ({
      id: h.id,
      subject: h.subject,
      title: h.title,
      dueDate: h.due_date,
      status: h.status,
    })),
    remarks: remRes.data || [],
  });
});

// ---------------------------------------------------------------------------
// 4. Attendance, test scores, homework & remarks
// ---------------------------------------------------------------------------
router.post('/attendance', validateBody(recordAttendanceSchema), async (req, res, next) => {
  const { studentId, date, subject, status } = req.validatedBody;
  if (!(await ensureStudentExists(studentId, res, next))) return;

  const { data, error } = await supabase
    .from('attendance')
    .upsert(
      {
        student_id: studentId,
        date,
        subject,
        status,
        recorded_by: req.user.id,
      },
      { onConflict: 'student_id,date,subject' }
    )
    .select('id, student_id, date, subject, status')
    .single();

  if (error) return next(error);

  return res.status(201).json({
    message: 'Attendance saved.',
    attendance: {
      id: data.id,
      studentId: data.student_id,
      date: data.date,
      subject: data.subject,
      status: data.status,
    },
  });
});

router.post('/scores', validateBody(createScoreSchema), async (req, res, next) => {
  const { studentId, subject, title, score, maxScore, date } = req.validatedBody;
  if (!(await ensureStudentExists(studentId, res, next))) return;

  const { data, error } = await supabase
    .from('test_scores')
    .insert({
      student_id: studentId,
      subject,
      title,
      score,
      max_score: maxScore,
      date,
      recorded_by: req.user.id,
    })
    .select('id, student_id, subject, title, score, max_score, date')
    .single();

  if (error) return next(error);

  return res.status(201).json({
    message: 'Test score recorded.',
    score: {
      id: data.id,
      studentId: data.student_id,
      subject: data.subject,
      title: data.title,
      score: Number(data.score),
      maxScore: Number(data.max_score),
      date: data.date,
    },
  });
});

router.post('/homework', validateBody(createHomeworkSchema), async (req, res, next) => {
  const { studentId, subject, title, dueDate } = req.validatedBody;
  if (!(await ensureStudentExists(studentId, res, next))) return;

  const { data, error } = await supabase
    .from('homework')
    .insert({
      student_id: studentId,
      subject,
      title,
      due_date: dueDate,
      status: 'Pending',
      recorded_by: req.user.id,
    })
    .select('id, student_id, subject, title, due_date, status')
    .single();

  if (error) return next(error);

  return res.status(201).json({
    message: 'Homework added.',
    homework: {
      id: data.id,
      studentId: data.student_id,
      subject: data.subject,
      title: data.title,
      dueDate: data.due_date,
      status: data.status,
    },
  });
});

router.patch('/homework/:id', validateBody(updateHomeworkStatusSchema), async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.validatedBody;

  const { data, error } = await supabase
    .from('homework')
    .update({ status })
    .eq('id', id)
    .select('id, student_id, subject, title, due_date, status')
    .maybeSingle();

  if (error) return next(error);
  if (!data) return res.status(404).json({ message: 'Homework item not found.' });

  return res.json({
    message: 'Homework status updated.',
    homework: {
      id: data.id,
      studentId: data.student_id,
      subject: data.subject,
      title: data.title,
      dueDate: data.due_date,
      status: data.status,
    },
  });
});

router.post('/remarks', validateBody(createRemarkSchema), async (req, res, next) => {
  const { studentId, subject, text, date } = req.validatedBody;
  if (!(await ensureStudentExists(studentId, res, next))) return;

  const { data, error } = await supabase
    .from('remarks')
    .insert({
      student_id: studentId,
      subject: subject || '',
      text,
      date,
      recorded_by: req.user.id,
    })
    .select('id, student_id, subject, text, date, created_at')
    .single();

  if (error) return next(error);

  return res.status(201).json({
    message: 'Remark added.',
    remark: data,
  });
});

export default router;
