import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { apiRequest } from '../api/client';
import { getWhatsAppUrl, siteConfig } from '../config/siteConfig';

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SUBJECTS = ['Maths', 'Science', 'English', 'Hindi', 'Kannada', 'Other'];
const TIME_SLOTS = [
  '09:00 AM - 10:00 AM',
  '11:00 AM - 12:00 PM',
  '03:30 PM - 04:30 PM',
  '05:00 PM - 06:00 PM',
  '06:30 PM - 07:30 PM',
  '08:00 PM - 09:00 PM',
];

function getTodayLocalIso() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60 * 1000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

const initialForm = {
  parentName: '',
  studentName: '',
  studentClass: '',
  subject: '',
  phone: '',
  preferredDate: '',
  preferredTime: '',
  consent: false,
};

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

export default function DemoBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const today = getTodayLocalIso();

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  }

  function validateClient() {
    const errors = {};
    if (form.parentName.trim().length < 2) {
      errors.parentName = 'Enter the parent name (at least 2 characters).';
    }
    if (form.studentName.trim().length < 2) {
      errors.studentName = 'Enter the student name (at least 2 characters).';
    }
    const cls = Number(form.studentClass);
    if (!cls || cls < 1 || cls > 10) {
      errors.studentClass = 'Select a class between 1 and 10.';
    }
    if (!SUBJECTS.includes(form.subject)) {
      errors.subject = 'Please choose a subject.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      errors.phone = 'Enter a valid phone number (10 to 15 digits).';
    }
    if (!form.preferredDate || form.preferredDate < today) {
      errors.preferredDate = 'Choose today or a future date.';
    }
    if (!form.preferredTime) {
      errors.preferredTime = 'Choose a preferred time slot.';
    }
    if (!form.consent) {
      errors.consent = 'Please agree to be contacted about the free demo class.';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const localErrors = validateClient();
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setIsSubmitting(true);
    const result = await apiRequest('/api/demos', {
      method: 'POST',
      body: {
        parentName: form.parentName.trim(),
        studentName: form.studentName.trim(),
        studentClass: Number(form.studentClass),
        subject: form.subject,
        phone: form.phone.trim(),
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
        consent: form.consent,
      },
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors || {});
      setSubmitError(result.message);
      return;
    }

    setConfirmation(result.data.demo);
    setForm(initialForm);
    setFieldErrors({});
  }

  const inputBase =
    'mt-1.5 block min-h-[48px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-stone-900 shadow-xs transition-colors placeholder:text-stone-400 focus:outline-none focus:ring-2 sm:text-sm';
  const inputClasses = (hasError) =>
    `${inputBase} ${
      hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-stone-300 focus:border-teal-700 focus:ring-teal-100'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-stone-900">
      <Navbar />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>

        {confirmation ? (
          <section
            aria-live="polite"
            className="mt-5 rounded-2xl border border-teal-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-stone-900">
              Free demo request received!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
              Thank you, <span className="font-semibold text-stone-900">{confirmation.parentName}</span>.
              We will contact you soon on WhatsApp or phone to confirm the demo class link.
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-stone-500">Student</dt>
                <dd className="mt-0.5 font-semibold text-stone-900">
                  {confirmation.studentName} (Class {confirmation.studentClass})
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-stone-500">Subject</dt>
                <dd className="mt-0.5 font-semibold text-stone-900">{confirmation.subject}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-stone-500">Preferred Date</dt>
                <dd className="mt-0.5 font-semibold text-stone-900">
                  {confirmation.preferredDate}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-stone-500">Preferred Time</dt>
                <dd className="mt-0.5 font-semibold text-stone-900">
                  {confirmation.preferredTime}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-stone-500">Request Status</dt>
                <dd className="mt-1 inline-flex rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                  {confirmation.status}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={getWhatsAppUrl(
                  `Hello ${siteConfig.brandName}! I just booked a free demo for ${confirmation.studentName} (Class ${confirmation.studentClass}, ${confirmation.subject}) on ${confirmation.preferredDate} at ${confirmation.preferredTime}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Confirm on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Book another demo
              </button>
            </div>
          </section>
        ) : (
          <section className="mt-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <CalendarCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
                  Book a Free Demo Class
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                  Takes less than a minute. No payment or account needed.
                </p>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="parentName" className="block text-sm font-semibold text-stone-800">
                    Parent name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="parentName"
                    name="parentName"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Kavitha Rao"
                    value={form.parentName}
                    onChange={(e) => updateField('parentName', e.target.value)}
                    className={inputClasses(Boolean(fieldErrors.parentName))}
                  />
                  <FieldError message={fieldErrors.parentName} />
                </div>

                <div>
                  <label htmlFor="studentName" className="block text-sm font-semibold text-stone-800">
                    Student name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="studentName"
                    name="studentName"
                    type="text"
                    placeholder="e.g. Aarav Rao"
                    value={form.studentName}
                    onChange={(e) => updateField('studentName', e.target.value)}
                    className={inputClasses(Boolean(fieldErrors.studentName))}
                  />
                  <FieldError message={fieldErrors.studentName} />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="studentClass" className="block text-sm font-semibold text-stone-800">
                    Class <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="studentClass"
                    name="studentClass"
                    value={form.studentClass}
                    onChange={(e) => updateField('studentClass', e.target.value)}
                    className={inputClasses(Boolean(fieldErrors.studentClass))}
                  >
                    <option value="">Select class (1–10)</option>
                    {CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        Class {cls}
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.studentClass} />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-stone-800">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={form.subject}
                    onChange={(e) => updateField('subject', e.target.value)}
                    className={inputClasses(Boolean(fieldErrors.subject))}
                  >
                    <option value="">Select subject</option>
                    {SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.subject} />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-stone-800">
                  Phone / WhatsApp number <span className="text-red-500">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="e.g. +91 98765 43210"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={inputClasses(Boolean(fieldErrors.phone))}
                />
                <FieldError message={fieldErrors.phone} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="preferredDate" className="block text-sm font-semibold text-stone-800">
                    Preferred date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="preferredDate"
                    name="preferredDate"
                    type="date"
                    min={today}
                    value={form.preferredDate}
                    onChange={(e) => updateField('preferredDate', e.target.value)}
                    className={inputClasses(Boolean(fieldErrors.preferredDate))}
                  />
                  <FieldError message={fieldErrors.preferredDate} />
                </div>

                <div>
                  <label htmlFor="preferredTime" className="block text-sm font-semibold text-stone-800">
                    Preferred time slot <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="preferredTime"
                    name="preferredTime"
                    value={form.preferredTime}
                    onChange={(e) => updateField('preferredTime', e.target.value)}
                    className={inputClasses(Boolean(fieldErrors.preferredTime))}
                  >
                    <option value="">Select time slot (IST)</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  <FieldError message={fieldErrors.preferredTime} />
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    id="consent"
                    name="consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => updateField('consent', e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-stone-300 text-teal-700 accent-teal-700 focus:ring-teal-500"
                  />
                  <span className="text-sm leading-snug text-stone-700">
                    I am the parent/guardian and agree to be contacted on phone or WhatsApp about
                    this free demo class.
                  </span>
                </label>
                <FieldError message={fieldErrors.consent} />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Submitting request...
                  </>
                ) : (
                  'Request Free Demo Class'
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-stone-500">
                <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Your details are kept private and used only to schedule the demo.
              </p>
            </form>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
