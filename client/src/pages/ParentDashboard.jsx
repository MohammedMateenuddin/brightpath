import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck,
  ClipboardCheck,
  LineChart,
  Loader2,
  Lock,
  MessageCircle,
  MessageSquareText,
  RefreshCw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import ScoreChart from '../components/ScoreChart';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { getWhatsAppUrl, siteConfig } from '../config/siteConfig';

export default function ParentDashboard() {
  const { user, token } = useAuth();

  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [overview, setOverview] = useState(null);
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [error, setError] = useState('');

  const loadChildren = useCallback(async () => {
    setLoadingChildren(true);
    setError('');
    const res = await apiRequest('/api/parent/children', { token });
    setLoadingChildren(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    const list = res.data.children || [];
    setChildren(list);
    setSelectedChildId((prev) =>
      prev && list.some((c) => c.id === prev) ? prev : list[0]?.id || ''
    );
  }, [token]);

  useEffect(() => {
    loadChildren();
  }, [loadChildren]);

  const loadOverview = useCallback(
    async (childId) => {
      if (!childId) {
        setOverview(null);
        return;
      }
      setLoadingOverview(true);
      setError('');
      const res = await apiRequest(`/api/parent/children/${childId}/overview`, { token });
      setLoadingOverview(false);

      if (!res.ok) {
        setError(res.message);
        setOverview(null);
        return;
      }

      setOverview(res.data);
    },
    [token]
  );

  useEffect(() => {
    if (selectedChildId) {
      loadOverview(selectedChildId);
    }
  }, [selectedChildId, loadOverview]);

  const attSummary = overview?.attendance?.summary;
  const scores = overview?.scores || [];
  const pendingHw = overview?.homework?.pending || [];
  const recentHw = overview?.homework?.recent || [];
  const remarks = overview?.remarks || [];

  const latestScore = scores.length > 0 ? scores[scores.length - 1] : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-stone-900">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Read-Only Parent View
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-stone-900">
              Hello, {user?.name}
            </h1>
            <p className="mt-0.5 text-sm text-stone-600">
              Track your child’s attendance, test scores, homework, and tutor remarks.
            </p>
          </div>

          <button
            type="button"
            onClick={() => (selectedChildId ? loadOverview(selectedChildId) : loadChildren())}
            disabled={loadingChildren || loadingOverview}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loadingChildren || loadingOverview ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>

        {/* Child switcher (if family has multiple children enrolled) */}
        {children.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {children.map((child) => {
              const active = child.id === selectedChildId;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setSelectedChildId(child.id)}
                  className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-stone-200 bg-white text-stone-700 hover:border-teal-700'
                  }`}
                >
                  {child.name} (Class {child.studentClass})
                </button>
              );
            })}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        {loadingChildren ? (
          <div className="mt-6 flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-16 text-sm text-stone-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-700" aria-hidden="true" />
            Loading your child’s profile...
          </div>
        ) : children.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 text-center">
            <h2 className="text-lg font-bold text-stone-900">No student linked yet</h2>
            <p className="mt-2 text-sm text-stone-600">
              Please contact the tutor on WhatsApp so your child’s profile can be linked to your
              account.
            </p>
            <a
              href={getWhatsAppUrl(
                `Hello ${siteConfig.brandName}! I logged into my parent account (${user?.email}) and my child is not linked yet.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message Tutor on WhatsApp
            </a>
          </div>
        ) : loadingOverview && !overview ? (
          <div className="mt-6 flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-16 text-sm text-stone-600">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-700" aria-hidden="true" />
            Loading progress...
          </div>
        ) : overview ? (
          <div className="mt-6 space-y-6">
            {/* Student banner */}
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className="break-words text-xl font-extrabold text-stone-900">
                    {overview.student.name}
                  </h2>
                  <p className="break-words text-sm text-stone-700">
                    Class {overview.student.studentClass}
                    {overview.student.subjects?.length
                      ? ` · ${overview.student.subjects.join(', ')}`
                      : ''}
                  </p>
                </div>
                <a
                  href={getWhatsAppUrl(
                    `Hello ${siteConfig.brandName}! I have a quick question about ${overview.student.name}'s progress.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Ask Tutor
                </a>
              </div>
            </div>

            {/* Key stats strip (computed strictly from real DB records) */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              <div className="rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-4">
                <p className="text-xs font-medium text-stone-500">Attendance</p>
                <p className="mt-1 text-xl font-extrabold text-teal-700 sm:text-2xl">
                  {attSummary?.percentage !== null && attSummary?.percentage !== undefined
                    ? `${attSummary.percentage}%`
                    : '—'}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {attSummary?.total || 0} class{attSummary?.total === 1 ? '' : 'es'} recorded
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-4">
                <p className="text-xs font-medium text-stone-500">Latest Score</p>
                <p className="mt-1 text-xl font-extrabold text-stone-900 sm:text-2xl">
                  {latestScore ? `${latestScore.score}/${latestScore.maxScore}` : '—'}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {latestScore ? `${latestScore.percentage}% · ${latestScore.subject}` : 'No tests yet'}
                </p>
              </div>

              <div className="col-span-2 rounded-2xl border border-stone-200 bg-white p-3.5 sm:col-span-1 sm:p-4">
                <p className="text-xs font-medium text-stone-500">Pending Homework</p>
                <p className="mt-1 text-xl font-extrabold text-amber-700 sm:text-2xl">
                  {pendingHw.length}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {pendingHw.length === 0 ? 'All caught up' : 'Needs attention'}
                </p>
              </div>
            </div>

            {/* Score Chart */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <LineChart className="h-5 w-5 text-teal-700" aria-hidden="true" />
                  Test Score Trend (%)
                </h3>
                <span className="text-xs font-medium text-stone-500">
                  {scores.length} test{scores.length === 1 ? '' : 's'}
                </span>
              </div>
              <ScoreChart scores={scores} />
            </section>

            {/* Homework + Remarks */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <ClipboardCheck className="h-5 w-5 text-amber-600" aria-hidden="true" />
                  Homework
                </h3>

                <h4 className="mt-4 text-xs font-bold uppercase tracking-wide text-amber-700">
                  Pending ({pendingHw.length})
                </h4>
                {pendingHw.length === 0 ? (
                  <p className="mt-1.5 text-sm text-stone-500">No pending homework right now.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {pendingHw.map((hw) => (
                      <li
                        key={hw.id}
                        className="flex items-start justify-between gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 text-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-semibold text-stone-900">{hw.title}</p>
                          <p className="text-xs text-stone-600">
                            {hw.subject} · Due {hw.dueDate}
                          </p>
                        </div>
                        <span className="shrink-0">
                          <StatusBadge status={hw.status} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {recentHw.length > 0 && (
                  <>
                    <h4 className="mt-5 text-xs font-bold uppercase tracking-wide text-stone-500">
                      Recent Homework
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {recentHw.slice(0, 6).map((hw) => (
                        <li
                          key={hw.id}
                          className="flex items-start justify-between gap-2.5 rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-words font-semibold text-stone-800">{hw.title}</p>
                            <p className="text-stone-500">
                              {hw.subject} · Due {hw.dueDate}
                            </p>
                          </div>
                          <span className="shrink-0">
                            <StatusBadge status={hw.status} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>

              <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <MessageSquareText className="h-5 w-5 text-teal-700" aria-hidden="true" />
                  Latest Remarks
                </h3>
                {remarks.length === 0 ? (
                  <p className="mt-3 text-sm text-stone-500">
                    The tutor has not added any remarks yet.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {remarks.map((rm) => (
                      <li
                        key={rm.id}
                        className="rounded-xl border border-stone-100 bg-stone-50 p-3.5 text-sm"
                      >
                        <p className="leading-relaxed text-stone-800">{rm.text}</p>
                        <p className="mt-1.5 text-xs font-medium text-stone-500">
                          {rm.date}
                          {rm.subject ? ` · ${rm.subject}` : ' · General'}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Attendance History */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-bold text-stone-900">
                  <CalendarCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
                  Attendance History
                </h3>
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="text-emerald-700">Present: {attSummary?.present || 0}</span>
                  <span className="text-amber-700">Late: {attSummary?.late || 0}</span>
                  <span className="text-red-700">Absent: {attSummary?.absent || 0}</span>
                </div>
              </div>

              {overview.attendance.recent.length === 0 ? (
                <p className="mt-3 text-sm text-stone-500">No attendance entries recorded yet.</p>
              ) : (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {overview.attendance.recent.map((att) => (
                    <li
                      key={att.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50 px-3.5 py-2.5 text-xs"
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
            </section>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
