import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck,
  ClipboardCheck,
  Inbox,
  LineChart,
  Loader2,
  MessageCircle,
  MessageSquareText,
  RefreshCw,
  UserPlus,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const DEMO_STATUSES = ['New', 'Scheduled', 'Done', 'Enrolled'];
const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Late'];
const HOMEWORK_STATUSES = ['Pending', 'Submitted', 'Completed', 'Missed'];
const SUBJECTS = ['Maths', 'Science', 'English', 'Hindi', 'Kannada', 'Other'];
const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function todayIso() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function buildParentWhatsAppUrl(phone, text) {
  const digits = String(phone || '').replace(/\D/g, '');
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(text)}`;
}

const inputClass =
  'mt-1 block min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-100 sm:text-sm';

function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div
      role="status"
      className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
        isError
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      <span className="min-w-0 break-words">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 text-xs font-bold underline opacity-80 hover:opacity-100"
      >
        Dismiss
      </button>
    </div>
  );
}

function DemoCard({ demo, token, onUpdated, notify }) {
  const [status, setStatus] = useState(demo.status);
  const [notes, setNotes] = useState(demo.tutorNotes || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(demo.status);
    setNotes(demo.tutorNotes || '');
  }, [demo.status, demo.tutorNotes]);

  async function handleSave() {
    setSaving(true);
    const res = await apiRequest(`/api/tutor/demos/${demo.id}`, {
      method: 'PATCH',
      token,
      body: { status, tutorNotes: notes },
    });
    setSaving(false);

    if (!res.ok) {
      notify('error', res.message);
      return;
    }
    onUpdated(res.data.demo);
    notify('success', `Updated ${demo.studentName}'s demo to ${res.data.demo.status}.`);
  }

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-base font-bold text-stone-900">{demo.studentName}</h3>
            <StatusBadge status={demo.status} />
          </div>
          <p className="mt-1 break-words text-sm text-stone-600">
            Parent: <span className="font-semibold text-stone-800">{demo.parentName}</span> · Class{' '}
            {demo.studentClass} · {demo.subject}
          </p>
          <p className="mt-0.5 break-words text-xs text-stone-500">
            Preferred: {demo.preferredDate} ({demo.preferredTime}) · Phone: {demo.phone}
          </p>
        </div>

        <a
          href={buildParentWhatsAppUrl(
            demo.phone,
            `Hello ${demo.parentName}! This is BrightPath regarding the free ${demo.subject} demo class for ${demo.studentName} (Class ${demo.studentClass}).`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 sm:w-auto"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
      </div>

      <div className="mt-4 grid gap-3 border-t border-stone-100 pt-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-3">
          <label className="block text-xs font-semibold text-stone-600">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={inputClass}
          >
            {DEMO_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-stone-600">Tutor notes</label>
          <input
            type="text"
            placeholder="e.g. Demo scheduled for 5 PM, share link on WhatsApp"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Save
          </button>
        </div>
      </div>
    </article>
  );
}

export default function TutorDashboard() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('demos');
  const [toast, setToast] = useState(null);

  const [demos, setDemos] = useState([]);
  const [demoFilter, setDemoFilter] = useState('All');
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [loadingBase, setLoadingBase] = useState(true);

  // Families tab forms
  const [parentForm, setParentForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [creatingParent, setCreatingParent] = useState(false);

  const [studentForm, setStudentForm] = useState({
    name: '',
    studentClass: '',
    subjects: ['Maths'],
    parentId: '',
  });
  const [creatingStudent, setCreatingStudent] = useState(false);

  // Records tab state
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [summary, setSummary] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  const [attendanceForm, setAttendanceForm] = useState({
    date: todayIso(),
    subject: 'Maths',
    status: 'Present',
  });
  const [scoreForm, setScoreForm] = useState({
    subject: 'Maths',
    title: '',
    score: '',
    maxScore: '20',
    date: todayIso(),
  });
  const [hwForm, setHwForm] = useState({
    subject: 'Maths',
    title: '',
    dueDate: todayIso(),
  });
  const [remarkForm, setRemarkForm] = useState({
    subject: '',
    date: todayIso(),
    text: '',
  });
  const [savingRecord, setSavingRecord] = useState('');

  const notify = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  const loadBaseData = useCallback(async () => {
    setLoadingBase(true);
    const [demosRes, parentsRes, studentsRes] = await Promise.all([
      apiRequest('/api/tutor/demos', { token }),
      apiRequest('/api/tutor/parents', { token }),
      apiRequest('/api/tutor/students', { token }),
    ]);
    setLoadingBase(false);

    if (demosRes.ok) setDemos(demosRes.data.demos);
    if (parentsRes.ok) setParents(parentsRes.data.parents);
    if (studentsRes.ok) {
      setStudents(studentsRes.data.students);
      setSelectedStudentId((prev) =>
        prev && studentsRes.data.students.some((s) => s.id === prev)
          ? prev
          : studentsRes.data.students[0]?.id || ''
      );
    }

    if (!demosRes.ok || !parentsRes.ok || !studentsRes.ok) {
      notify('error', 'Some dashboard data could not be loaded. Try refreshing.');
    }
  }, [token, notify]);

  useEffect(() => {
    loadBaseData();
  }, [loadBaseData]);

  const loadStudentSummary = useCallback(
    async (studentId) => {
      if (!studentId) {
        setSummary(null);
        return;
      }
      setLoadingSummary(true);
      const res = await apiRequest(`/api/tutor/students/${studentId}/summary`, { token });
      setLoadingSummary(false);
      if (res.ok) {
        setSummary(res.data);
      } else {
        notify('error', res.message);
      }
    },
    [token, notify]
  );

  useEffect(() => {
    if (activeTab === 'records' && selectedStudentId) {
      loadStudentSummary(selectedStudentId);
    }
  }, [activeTab, selectedStudentId, loadStudentSummary]);

  async function handleCreateParent(e) {
    e.preventDefault();
    setCreatingParent(true);
    const res = await apiRequest('/api/tutor/parents', {
      method: 'POST',
      token,
      body: parentForm,
    });
    setCreatingParent(false);

    if (!res.ok) {
      notify('error', res.message);
      return;
    }

    setParents((prev) => [res.data.parent, ...prev]);
    setStudentForm((prev) => ({ ...prev, parentId: prev.parentId || res.data.parent.id }));
    setParentForm({ name: '', email: '', phone: '', password: '' });
    notify('success', `Parent account created for ${res.data.parent.name}.`);
  }

  function toggleStudentSubject(subject) {
    setStudentForm((prev) => {
      const exists = prev.subjects.includes(subject);
      return {
        ...prev,
        subjects: exists
          ? prev.subjects.filter((s) => s !== subject)
          : [...prev.subjects, subject],
      };
    });
  }

  async function handleCreateStudent(e) {
    e.preventDefault();
    setCreatingStudent(true);
    const res = await apiRequest('/api/tutor/students', {
      method: 'POST',
      token,
      body: {
        name: studentForm.name,
        studentClass: Number(studentForm.studentClass),
        subjects: studentForm.subjects,
        parentId: studentForm.parentId,
      },
    });
    setCreatingStudent(false);

    if (!res.ok) {
      notify('error', res.message);
      return;
    }

    setStudents((prev) => [res.data.student, ...prev]);
    setSelectedStudentId(res.data.student.id);
    setStudentForm({ name: '', studentClass: '', subjects: ['Maths'], parentId: '' });
    notify('success', `${res.data.student.name} added and linked to parent.`);
  }

  async function handleSaveAttendance(e) {
    e.preventDefault();
    setSavingRecord('attendance');
    const res = await apiRequest('/api/tutor/attendance', {
      method: 'POST',
      token,
      body: { studentId: selectedStudentId, ...attendanceForm },
    });
    setSavingRecord('');

    if (!res.ok) {
      notify('error', res.message);
      return;
    }
    notify('success', 'Attendance saved.');
    loadStudentSummary(selectedStudentId);
  }

  async function handleSaveScore(e) {
    e.preventDefault();
    setSavingRecord('score');
    const res = await apiRequest('/api/tutor/scores', {
      method: 'POST',
      token,
      body: {
        studentId: selectedStudentId,
        ...scoreForm,
        score: Number(scoreForm.score),
        maxScore: Number(scoreForm.maxScore),
      },
    });
    setSavingRecord('');

    if (!res.ok) {
      notify('error', res.message);
      return;
    }
    setScoreForm((prev) => ({ ...prev, title: '', score: '' }));
    notify('success', 'Test score recorded.');
    loadStudentSummary(selectedStudentId);
  }

  async function handleAddHomework(e) {
    e.preventDefault();
    setSavingRecord('homework');
    const res = await apiRequest('/api/tutor/homework', {
      method: 'POST',
      token,
      body: { studentId: selectedStudentId, ...hwForm },
    });
    setSavingRecord('');

    if (!res.ok) {
      notify('error', res.message);
      return;
    }
    setHwForm((prev) => ({ ...prev, title: '' }));
    notify('success', 'Homework assigned.');
    loadStudentSummary(selectedStudentId);
  }

  async function handleHomeworkStatusChange(homeworkId, newStatus) {
    const res = await apiRequest(`/api/tutor/homework/${homeworkId}`, {
      method: 'PATCH',
      token,
      body: { status: newStatus },
    });
    if (!res.ok) {
      notify('error', res.message);
      return;
    }
    notify('success', `Homework marked as ${newStatus}.`);
    setSummary((prev) =>
      prev
        ? {
            ...prev,
            homework: prev.homework.map((h) =>
              h.id === homeworkId ? { ...h, status: newStatus } : h
            ),
          }
        : prev
    );
  }

  async function handleAddRemark(e) {
    e.preventDefault();
    setSavingRecord('remark');
    const res = await apiRequest('/api/tutor/remarks', {
      method: 'POST',
      token,
      body: { studentId: selectedStudentId, ...remarkForm },
    });
    setSavingRecord('');

    if (!res.ok) {
      notify('error', res.message);
      return;
    }
    setRemarkForm((prev) => ({ ...prev, text: '' }));
    notify('success', 'Remark saved.');
    loadStudentSummary(selectedStudentId);
  }

  const newDemosCount = demos.filter((d) => d.status === 'New').length;
  const visibleDemos =
    demoFilter === 'All' ? demos : demos.filter((d) => d.status === demoFilter);

  const tabs = [
    { id: 'demos', label: 'Demos', icon: Inbox, badge: newDemosCount || null },
    { id: 'families', label: 'Families', icon: Users, badge: null },
    { id: 'records', label: 'Records', icon: ClipboardCheck, badge: null },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-stone-900">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Tutor Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900">
              Welcome, {user?.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={loadBaseData}
            disabled={loadingBase}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loadingBase ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>

        {/* Summary strip */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-3 sm:p-4">
            <p className="text-[11px] font-medium leading-tight text-stone-500 sm:text-xs">
              New Demos
            </p>
            <p className="mt-1 text-xl font-extrabold text-amber-700 sm:text-2xl">
              {newDemosCount}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-3 sm:p-4">
            <p className="text-[11px] font-medium leading-tight text-stone-500 sm:text-xs">
              Parents
            </p>
            <p className="mt-1 text-xl font-extrabold text-teal-700 sm:text-2xl">
              {parents.length}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-3 sm:p-4">
            <p className="text-[11px] font-medium leading-tight text-stone-500 sm:text-xs">
              Students
            </p>
            <p className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">
              {students.length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:flex">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white shadow-xs'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-teal-700 hover:text-teal-700'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.badge !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:px-2 sm:text-[11px] ${
                      active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5">
          <Toast toast={toast} onDismiss={() => setToast(null)} />

          {loadingBase ? (
            <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-16 text-sm text-stone-600">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-700" aria-hidden="true" />
              Loading dashboard...
            </div>
          ) : null}

          {/* TAB 1: DEMOS */}
          {!loadingBase && activeTab === 'demos' && (
            <section>
              <div className="mb-4 flex flex-wrap gap-2">
                {['All', ...DEMO_STATUSES].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setDemoFilter(s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      demoFilter === s
                        ? 'border-teal-700 bg-teal-50 text-teal-800'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {visibleDemos.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                  No demo requests in <strong>{demoFilter}</strong> yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleDemos.map((demo) => (
                    <DemoCard
                      key={demo.id}
                      demo={demo}
                      token={token}
                      notify={notify}
                      onUpdated={(updated) =>
                        setDemos((prev) =>
                          prev.map((d) => (d.id === updated.id ? updated : d))
                        )
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: FAMILIES */}
          {!loadingBase && activeTab === 'families' && (
            <section className="grid gap-6 lg:grid-cols-2">
              {/* Create parent */}
              <div className="space-y-5">
                <form
                  onSubmit={handleCreateParent}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <UserPlus className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-stone-900">Create Parent Account</h2>
                      <p className="text-xs text-stone-500">
                        Share the email and temporary password with the parent.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700">
                        Parent name *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        placeholder="e.g. Kavitha Rao"
                        value={parentForm.name}
                        onChange={(e) => setParentForm((p) => ({ ...p, name: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700">
                        Login email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="parent@example.com"
                        value={parentForm.email}
                        onChange={(e) => setParentForm((p) => ({ ...p, email: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={parentForm.phone}
                        onChange={(e) => setParentForm((p) => ({ ...p, phone: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700">
                        Temporary password * (min 8 characters)
                      </label>
                      <input
                        type="text"
                        required
                        minLength={8}
                        placeholder="e.g. BrightPath@2026"
                        value={parentForm.password}
                        onChange={(e) =>
                          setParentForm((p) => ({ ...p, password: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={creatingParent}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                    >
                      {creatingParent && <Loader2 className="h-4 w-4 animate-spin" />}
                      Create Parent Account
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-stone-900">
                    Parent Accounts ({parents.length})
                  </h3>
                  {parents.length === 0 ? (
                    <p className="mt-2 text-xs text-stone-500">No parent accounts created yet.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-stone-100">
                      {parents.map((p) => (
                        <li key={p.id} className="min-w-0 py-2.5 text-sm">
                          <p className="break-words font-semibold text-stone-900">{p.name}</p>
                          <p className="break-all text-xs text-stone-500">
                            {p.email}
                            {p.phone ? ` · ${p.phone}` : ''}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Add student */}
              <div className="space-y-5">
                <form
                  onSubmit={handleCreateStudent}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <Users className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-stone-900">Add Student</h2>
                      <p className="text-xs text-stone-500">
                        Link each student to their parent’s login account.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700">
                        Student name *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        placeholder="e.g. Aarav Rao"
                        value={studentForm.name}
                        onChange={(e) => setStudentForm((s) => ({ ...s, name: e.target.value }))}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Class *
                        </label>
                        <select
                          required
                          value={studentForm.studentClass}
                          onChange={(e) =>
                            setStudentForm((s) => ({ ...s, studentClass: e.target.value }))
                          }
                          className={inputClass}
                        >
                          <option value="">Select class</option>
                          {CLASSES.map((c) => (
                            <option key={c} value={c}>
                              Class {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">
                          Parent account *
                        </label>
                        <select
                          required
                          value={studentForm.parentId}
                          onChange={(e) =>
                            setStudentForm((s) => ({ ...s, parentId: e.target.value }))
                          }
                          className={inputClass}
                        >
                          <option value="">Select parent</option>
                          {parents.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-stone-700">Subjects</span>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {SUBJECTS.map((subj) => {
                          const selected = studentForm.subjects.includes(subj);
                          return (
                            <button
                              key={subj}
                              type="button"
                              onClick={() => toggleStudentSubject(subj)}
                              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                selected
                                  ? 'border-teal-700 bg-teal-50 text-teal-800'
                                  : 'border-stone-200 bg-white text-stone-600'
                              }`}
                            >
                              {subj}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={creatingStudent || parents.length === 0}
                      className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                    >
                      {creatingStudent && <Loader2 className="h-4 w-4 animate-spin" />}
                      {parents.length === 0 ? 'Create a parent account first' : 'Add Student'}
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-stone-900">
                    Students ({students.length})
                  </h3>
                  {students.length === 0 ? (
                    <p className="mt-2 text-xs text-stone-500">No students added yet.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-stone-100">
                      {students.map((st) => (
                        <li
                          key={st.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-sm"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-words font-semibold text-stone-900">
                              {st.name}{' '}
                              <span className="font-normal text-stone-500">
                                · Class {st.studentClass}
                              </span>
                            </p>
                            <p className="break-words text-xs text-stone-500">
                              Parent: {st.parent?.name || '—'}
                              {st.subjects?.length ? ` · ${st.subjects.join(', ')}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudentId(st.id);
                              setActiveTab('records');
                            }}
                            className="inline-flex min-h-[38px] shrink-0 items-center rounded-lg border border-stone-200 px-3 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                          >
                            Records
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* TAB 3: RECORDS */}
          {!loadingBase && activeTab === 'records' && (
            <section className="space-y-6">
              {students.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-600">
                  Add a parent and student in the <strong>Families</strong> tab first to record
                  attendance, scores, homework, and remarks.
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
                    <label
                      htmlFor="studentPicker"
                      className="block text-sm font-bold text-stone-800"
                    >
                      Select student
                    </label>
                    <select
                      id="studentPicker"
                      value={selectedStudentId}
                      onChange={(e) => setSelectedStudentId(e.target.value)}
                      className={`${inputClass} sm:mt-0 sm:max-w-sm`}
                    >
                      {students.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} (Class {st.studentClass}) — {st.parent?.name || 'Parent'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 4 Quick Record Forms */}
                  <div className="grid gap-5 md:grid-cols-2">
                    {/* Attendance */}
                    <form
                      onSubmit={handleSaveAttendance}
                      className="rounded-2xl border border-stone-200 bg-white p-5"
                    >
                      <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                        <CalendarCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                        Record Attendance
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">Date</label>
                          <input
                            type="date"
                            required
                            value={attendanceForm.date}
                            onChange={(e) =>
                              setAttendanceForm((f) => ({ ...f, date: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Subject
                          </label>
                          <select
                            value={attendanceForm.subject}
                            onChange={(e) =>
                              setAttendanceForm((f) => ({ ...f, subject: e.target.value }))
                            }
                            className={inputClass}
                          >
                            {SUBJECTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        {ATTENDANCE_STATUSES.map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setAttendanceForm((f) => ({ ...f, status: st }))}
                            className={`flex-1 rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                              attendanceForm.status === st
                                ? 'border-teal-700 bg-teal-50 text-teal-800'
                                : 'border-stone-200 bg-white text-stone-600'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                      <button
                        type="submit"
                        disabled={savingRecord === 'attendance'}
                        className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                      >
                        {savingRecord === 'attendance' ? 'Saving...' : 'Save Attendance'}
                      </button>
                    </form>

                    {/* Test Score */}
                    <form
                      onSubmit={handleSaveScore}
                      className="rounded-2xl border border-stone-200 bg-white p-5"
                    >
                      <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                        <LineChart className="h-4 w-4 text-teal-700" aria-hidden="true" />
                        Add Test Score
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Subject
                          </label>
                          <select
                            value={scoreForm.subject}
                            onChange={(e) =>
                              setScoreForm((f) => ({ ...f, subject: e.target.value }))
                            }
                            className={inputClass}
                          >
                            {SUBJECTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">Date</label>
                          <input
                            type="date"
                            required
                            value={scoreForm.date}
                            onChange={(e) => setScoreForm((f) => ({ ...f, date: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="block text-xs font-semibold text-stone-600">
                          Test title *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Fractions Unit Test"
                          value={scoreForm.title}
                          onChange={(e) => setScoreForm((f) => ({ ...f, title: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Score *
                          </label>
                          <input
                            type="number"
                            required
                            min="0"
                            step="0.5"
                            value={scoreForm.score}
                            onChange={(e) => setScoreForm((f) => ({ ...f, score: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Out of *
                          </label>
                          <input
                            type="number"
                            required
                            min="1"
                            step="0.5"
                            value={scoreForm.maxScore}
                            onChange={(e) =>
                              setScoreForm((f) => ({ ...f, maxScore: e.target.value }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={savingRecord === 'score'}
                        className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                      >
                        {savingRecord === 'score' ? 'Saving...' : 'Save Score'}
                      </button>
                    </form>

                    {/* Homework */}
                    <form
                      onSubmit={handleAddHomework}
                      className="rounded-2xl border border-stone-200 bg-white p-5"
                    >
                      <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                        <ClipboardCheck className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        Assign Homework
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Subject
                          </label>
                          <select
                            value={hwForm.subject}
                            onChange={(e) => setHwForm((f) => ({ ...f, subject: e.target.value }))}
                            className={inputClass}
                          >
                            {SUBJECTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Due date
                          </label>
                          <input
                            type="date"
                            required
                            value={hwForm.dueDate}
                            onChange={(e) => setHwForm((f) => ({ ...f, dueDate: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="block text-xs font-semibold text-stone-600">
                          Homework title *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Exercise 4.2 questions 1 to 8"
                          value={hwForm.title}
                          onChange={(e) => setHwForm((f) => ({ ...f, title: e.target.value }))}
                          className={inputClass}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingRecord === 'homework'}
                        className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                      >
                        {savingRecord === 'homework' ? 'Adding...' : 'Add Homework'}
                      </button>
                    </form>

                    {/* Remark */}
                    <form
                      onSubmit={handleAddRemark}
                      className="rounded-2xl border border-stone-200 bg-white p-5"
                    >
                      <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                        <MessageSquareText className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        Add Short Remark
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">
                            Subject (optional)
                          </label>
                          <select
                            value={remarkForm.subject}
                            onChange={(e) =>
                              setRemarkForm((f) => ({ ...f, subject: e.target.value }))
                            }
                            className={inputClass}
                          >
                            <option value="">General</option>
                            {SUBJECTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-stone-600">Date</label>
                          <input
                            type="date"
                            required
                            value={remarkForm.date}
                            onChange={(e) => setRemarkForm((f) => ({ ...f, date: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div className="mt-3">
                        <label className="block text-xs font-semibold text-stone-600">
                          Remark * (max 400 chars)
                        </label>
                        <textarea
                          rows={2}
                          required
                          maxLength={400}
                          placeholder="e.g. Good focus today. Revise tables of 7 and 8 before next class."
                          value={remarkForm.text}
                          onChange={(e) => setRemarkForm((f) => ({ ...f, text: e.target.value }))}
                          className={`${inputClass} min-h-[76px] resize-none`}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingRecord === 'remark'}
                        className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                      >
                        {savingRecord === 'remark' ? 'Saving...' : 'Save Remark'}
                      </button>
                    </form>
                  </div>

                  {/* Live Student History */}
                  <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-stone-900">
                        Recent Records{' '}
                        {summary?.student?.name ? `— ${summary.student.name}` : ''}
                      </h3>
                      {loadingSummary && (
                        <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
                      )}
                    </div>

                    {!summary ? (
                      <p className="mt-3 text-xs text-stone-500">Select a student to view history.</p>
                    ) : (
                      <div className="mt-4 grid gap-6 md:grid-cols-2">
                        {/* Homework list with instant status updates */}
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                            Homework ({summary.homework.length})
                          </h4>
                          {summary.homework.length === 0 ? (
                            <p className="mt-2 text-xs text-stone-400">No homework recorded yet.</p>
                          ) : (
                            <ul className="mt-2 space-y-2">
                              {summary.homework.map((hw) => (
                                <li
                                  key={hw.id}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="break-words font-semibold text-stone-900">
                                      {hw.title}
                                    </p>
                                    <p className="text-stone-500">
                                      {hw.subject} · Due {hw.dueDate}
                                    </p>
                                  </div>
                                  <select
                                    value={hw.status}
                                    onChange={(e) =>
                                      handleHomeworkStatusChange(hw.id, e.target.value)
                                    }
                                    aria-label={`Status for ${hw.title}`}
                                    className="min-h-[40px] shrink-0 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-base font-semibold text-stone-800 sm:min-h-[32px] sm:text-xs"
                                  >
                                    {HOMEWORK_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {/* Attendance */}
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                            Attendance ({summary.attendance.length})
                          </h4>
                          {summary.attendance.length === 0 ? (
                            <p className="mt-2 text-xs text-stone-400">No attendance yet.</p>
                          ) : (
                            <ul className="mt-2 space-y-2">
                              {summary.attendance.slice(0, 8).map((att) => (
                                <li
                                  key={att.id}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50 px-3 py-2 text-xs"
                                >
                                  <span className="min-w-0 truncate font-medium text-stone-700">
                                    {att.date} · {att.subject}
                                  </span>
                                  <span className="shrink-0">
                                    <StatusBadge status={att.status} />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {/* Scores */}
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                            Test Scores ({summary.scores.length})
                          </h4>
                          {summary.scores.length === 0 ? (
                            <p className="mt-2 text-xs text-stone-400">No test scores yet.</p>
                          ) : (
                            <ul className="mt-2 space-y-2">
                              {summary.scores.slice(0, 8).map((sc) => (
                                <li
                                  key={sc.id}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50 px-3 py-2 text-xs"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="break-words font-semibold text-stone-900">
                                      {sc.title}
                                    </p>
                                    <p className="text-stone-500">
                                      {sc.subject} · {sc.date}
                                    </p>
                                  </div>
                                  <span className="shrink-0 rounded-lg bg-teal-50 px-2.5 py-1 font-bold text-teal-800">
                                    {sc.score}/{sc.maxScore}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {/* Remarks */}
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                            Remarks ({summary.remarks.length})
                          </h4>
                          {summary.remarks.length === 0 ? (
                            <p className="mt-2 text-xs text-stone-400">No remarks yet.</p>
                          ) : (
                            <ul className="mt-2 space-y-2">
                              {summary.remarks.slice(0, 6).map((rm) => (
                                <li
                                  key={rm.id}
                                  className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                                >
                                  <p className="text-stone-800">{rm.text}</p>
                                  <p className="mt-1 text-stone-500">
                                    {rm.date}
                                    {rm.subject ? ` · ${rm.subject}` : ' · General'}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
