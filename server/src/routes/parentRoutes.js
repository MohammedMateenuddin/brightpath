import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Strictly parent-only and read-only (no POST/PATCH/DELETE routes in this router)
router.use(requireAuth, requireRole('parent'));

// List ONLY children linked to the logged-in parent
router.get('/children', async (req, res, next) => {
  const { data, error } = await supabase
    .from('students')
    .select('id, name, student_class, subjects, created_at')
    .eq('parent_id', req.user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) return next(error);

  return res.json({
    children: (data || []).map((st) => ({
      id: st.id,
      name: st.name,
      studentClass: st.student_class,
      subjects: st.subjects || [],
    })),
  });
});

// Fetch read-only overview for ONE child owned by the logged-in parent
router.get('/children/:studentId/overview', async (req, res, next) => {
  const { studentId } = req.params;

  if (!uuidRegex.test(studentId)) {
    return res.status(404).json({ message: 'Student not found.' });
  }

  // Ownership check: MUST match BOTH student ID and logged-in parent_id.
  // Returns 404 (not 403) so callers cannot probe whether other IDs exist.
  const { data: student, error: studentError } = await supabase
    .from('students')
    .select('id, name, student_class, subjects')
    .eq('id', studentId)
    .eq('parent_id', req.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (studentError) return next(studentError);
  if (!student) {
    return res.status(404).json({ message: 'Student not found.' });
  }

  const [attRes, scoreRes, hwRes, remRes] = await Promise.all([
    supabase
      .from('attendance')
      .select('id, date, subject, status')
      .eq('student_id', student.id)
      .order('date', { ascending: false })
      .limit(60),
    supabase
      .from('test_scores')
      .select('id, subject, title, score, max_score, date')
      .eq('student_id', student.id)
      .order('date', { ascending: true })
      .limit(50),
    supabase
      .from('homework')
      .select('id, subject, title, due_date, status')
      .eq('student_id', student.id)
      .order('due_date', { ascending: true })
      .limit(50),
    supabase
      .from('remarks')
      .select('id, subject, text, date, created_at')
      .eq('student_id', student.id)
      .order('created_at', { ascending: false })
      .limit(15),
  ]);

  if (attRes.error) return next(attRes.error);
  if (scoreRes.error) return next(scoreRes.error);
  if (hwRes.error) return next(hwRes.error);
  if (remRes.error) return next(remRes.error);

  const attendance = attRes.data || [];
  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const lateCount = attendance.filter((a) => a.status === 'Late').length;
  const absentCount = attendance.filter((a) => a.status === 'Absent').length;
  const totalSessions = attendance.length;
  const attendancePercent =
    totalSessions > 0 ? Math.round(((presentCount + lateCount) / totalSessions) * 100) : null;

  const scores = (scoreRes.data || []).map((s) => {
    const score = Number(s.score);
    const maxScore = Number(s.max_score);
    return {
      id: s.id,
      subject: s.subject,
      title: s.title,
      score,
      maxScore,
      percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
      date: s.date,
    };
  });

  const homework = (hwRes.data || []).map((h) => ({
    id: h.id,
    subject: h.subject,
    title: h.title,
    dueDate: h.due_date,
    status: h.status,
  }));

  const pendingHomework = homework.filter((h) => h.status === 'Pending');
  const otherHomework = homework.filter((h) => h.status !== 'Pending').reverse();

  return res.json({
    student: {
      id: student.id,
      name: student.name,
      studentClass: student.student_class,
      subjects: student.subjects || [],
    },
    attendance: {
      summary: {
        total: totalSessions,
        present: presentCount,
        late: lateCount,
        absent: absentCount,
        percentage: attendancePercent,
      },
      recent: attendance.slice(0, 15),
    },
    scores,
    homework: {
      pending: pendingHomework,
      recent: otherHomework.slice(0, 15),
    },
    remarks: (remRes.data || []).map((r) => ({
      id: r.id,
      subject: r.subject,
      text: r.text,
      date: r.date,
    })),
  });
});

export default router;
