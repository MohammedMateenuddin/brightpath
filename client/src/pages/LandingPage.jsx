import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  LineChart,
  Mail,
  MessageCircle,
  Sparkles,
  UserCheck,
  ClipboardCheck,
  LogIn,
  AlertCircle,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { siteConfig, getWhatsAppUrl } from '../config/siteConfig';

const stepIcons = [CalendarCheck, UserCheck, BookOpen, LineChart];

function HeroPreviewCard() {
  return (
    <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-lg shadow-stone-200/60 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            What parents see
          </p>
          <p className="text-sm font-bold text-stone-900">Read-Only Progress View</p>
        </div>
        <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800">
          Sample Layout
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
        <div className="rounded-xl bg-stone-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <CalendarCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
            Attendance
          </div>
          <p className="mt-1.5 text-sm font-semibold text-stone-800">
            Present / Absent / Late
          </p>
        </div>

        <div className="rounded-xl bg-stone-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <LineChart className="h-4 w-4 text-teal-700" aria-hidden="true" />
            Test Scores
          </div>
          <p className="mt-1.5 text-sm font-semibold text-stone-800">
            Simple progress chart
          </p>
        </div>

        <div className="rounded-xl bg-stone-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <ClipboardCheck className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Homework
          </div>
          <p className="mt-1.5 text-sm font-semibold text-stone-800">
            Pending &amp; completed list
          </p>
        </div>

        <div className="rounded-xl bg-stone-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Tutor Remarks
          </div>
          <p className="mt-1.5 text-sm font-semibold text-stone-800">
            Short weekly notes
          </p>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-stone-500">
        Private login per family — parents can only see their own child’s record.
      </p>
    </div>
  );
}

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-20 text-stone-900 md:pb-0">
      <Navbar />

      <main>
        {/* 1. HERO */}
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Online Tuition · Classes 1–10
              </span>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-5xl sm:leading-[1.12]">
                {siteConfig.heroHeadline}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
                {siteConfig.heroSubtext}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/demo"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                >
                  Book a Free Demo Class
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href="#how-it-works"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-semibold text-stone-700 transition-colors hover:border-teal-700 hover:text-teal-700"
                >
                  See how it works
                </a>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-stone-600 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  Maths, Science, English, Hindi &amp; Kannada
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  Mobile-friendly parent dashboard
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroPreviewCard />
            </div>
          </div>
        </section>

        {/* 2. PROBLEM & SOLUTION */}
        <section
          id="problem-solution"
          className="border-y border-stone-200/80 bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Why parents choose this
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                Common problems with regular tuition — and how we solve them
              </h2>
              <p className="mt-2 text-sm text-stone-600 sm:text-base">
                Teaching should not be a black box after the class ends. Here is what changes when
                personal tutoring is paired with simple tracking.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {siteConfig.problemsAndSolutions.map((item) => (
                <div
                  key={item.problem}
                  className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700">
                        The problem
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-stone-800 sm:text-base">
                        {item.problem}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-stone-200/80" />

                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700">
                        Our solution
                      </p>
                      <p className="mt-0.5 text-sm text-stone-600 sm:text-[15px]">
                        {item.solution}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. HOW IT WORKS */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              How it works
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              Free demo → Enrol → Weekly classes → Track progress
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.howItWorks.map((item, idx) => {
              const Icon = stepIcons[idx] || CalendarCheck;
              return (
                <div
                  key={item.step}
                  className="relative flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-extrabold tracking-widest text-stone-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-stone-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. CLASSES, SUBJECTS & ABOUT THE TUTOR */}
        <section
          id="classes-subjects"
          className="border-y border-stone-200/80 bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            {/* Classes */}
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Classes &amp; subjects
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                Structured support for Classes 1 to 10
              </h2>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {siteConfig.classGroups.map((group) => (
                <div
                  key={group.range}
                  className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-5"
                >
                  <span className="inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
                    {group.range}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-stone-900">{group.level}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{group.focus}</p>
                </div>
              ))}
            </div>

            {/* Subjects */}
            <h3 className="mt-10 text-lg font-bold text-stone-900">Subjects taught</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {siteConfig.subjects.map((subject) => (
                <div
                  key={subject.name}
                  className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white p-4"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-stone-900">{subject.name}</p>
                    <p className="mt-0.5 text-xs text-stone-600">{subject.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* About the tutor (hidden until siteConfig.showAboutTutor is set to true) */}
            {siteConfig.showAboutTutor && (
              <div className="mt-12 rounded-2xl border border-teal-200/80 bg-teal-50/60 p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-xl font-extrabold text-white shadow-sm"
                    aria-hidden="true"
                  >
                    {siteConfig.tutor.initials}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      About the tutor
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-stone-900">
                      {siteConfig.tutor.name}
                    </h3>
                    <p className="text-sm font-medium text-stone-600">{siteConfig.tutor.role}</p>
                    <p className="mt-3 text-sm leading-relaxed text-stone-700 sm:text-base">
                      {siteConfig.tutor.bio}
                    </p>

                    <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {siteConfig.tutor.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-sm font-medium text-stone-800"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 5. FAQ, CONTACT (WITH WHATSAPP) & LOGIN */}
        <section id="faq" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* FAQ */}
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700">FAQ</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                Questions parents often ask
              </h2>

              <div className="mt-6 space-y-3">
                {siteConfig.faqs.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={faq.question}
                      className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : index)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-stone-900 hover:bg-stone-50 sm:text-base"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${
                            isOpen ? 'rotate-180 text-teal-700' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-stone-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-stone-600">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Contact & Login */}
            <div id="contact" className="lg:col-span-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Contact &amp; Login
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900">
                  Have a question? Let’s talk.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Reach out on WhatsApp for quick questions about timings or syllabus, or book your
                  free demo class right away.
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    to="/demo"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800"
                  >
                    Book a Free Demo Class
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Chat on WhatsApp
                  </a>

                  <Link
                    to="/login"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-800 transition-colors hover:border-teal-700 hover:bg-white hover:text-teal-700"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Parent / Tutor Login
                  </Link>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-stone-100 pt-5 text-sm text-stone-600">
                  <p className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>WhatsApp: {siteConfig.contact.whatsappDisplay}</span>
                  </p>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="flex min-w-0 items-center gap-2 hover:text-teal-700"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span className="break-all">{siteConfig.contact.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Mobile sticky bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-[#FAF9F6]/95 px-3 py-2.5 backdrop-blur-sm md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2">
          <Link
            to="/demo"
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm active:bg-teal-800"
          >
            Book Free Demo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm active:bg-emerald-700"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
