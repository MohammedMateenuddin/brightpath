import { z } from 'zod';

export const ALLOWED_SUBJECTS = [
  'Maths',
  'Science',
  'English',
  'Hindi',
  'Kannada',
  'Other',
];

export const DEMO_STATUSES = ['New', 'Scheduled', 'Done', 'Enrolled'];
export const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Late'];
export const HOMEWORK_STATUSES = ['Pending', 'Submitted', 'Completed', 'Missed'];

const phoneRegex = /^[+]?[\d\s-]{8,16}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidCalendarDate(dateStr) {
  if (!dateRegex.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const input = new Date(Date.UTC(year, month - 1, day));
  return (
    input.getUTCFullYear() === year &&
    input.getUTCMonth() === month - 1 &&
    input.getUTCDate() === day
  );
}

function isValidTodayOrFuture(dateStr) {
  if (!isValidCalendarDate(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const input = new Date(Date.UTC(year, month - 1, day));
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  return input >= todayUtc;
}

export const createDemoSchema = z
  .object({
    parentName: z
      .string({ required_error: 'Parent name is required.' })
      .trim()
      .min(2, 'Enter the parent name (at least 2 characters).')
      .max(100, 'Parent name is too long.'),
    studentName: z
      .string({ required_error: 'Student name is required.' })
      .trim()
      .min(2, 'Enter the student name (at least 2 characters).')
      .max(100, 'Student name is too long.'),
    studentClass: z.coerce
      .number({ invalid_type_error: 'Select a class between 1 and 10.' })
      .int('Class must be a whole number.')
      .min(1, 'Class must be between 1 and 10.')
      .max(10, 'Class must be between 1 and 10.'),
    subject: z
      .string({ required_error: 'Please choose a subject.' })
      .trim()
      .refine((val) => ALLOWED_SUBJECTS.includes(val), {
        message: 'Please select a valid subject from the list.',
      }),
    phone: z
      .string({ required_error: 'Phone number is required.' })
      .trim()
      .regex(phoneRegex, 'Enter a valid phone number.')
      .refine((val) => {
        const digits = val.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      }, 'Phone number must have 10 to 15 digits.'),
    preferredDate: z
      .string({ required_error: 'Preferred date is required.' })
      .trim()
      .refine(isValidTodayOrFuture, 'Choose today or a future date.'),
    preferredTime: z
      .string({ required_error: 'Preferred time slot is required.' })
      .trim()
      .min(2, 'Choose a preferred time slot.')
      .max(40, 'Time slot value is too long.'),
    consent: z.literal(true, {
      errorMap: () => ({
        message: 'Please agree to be contacted about the free demo class.',
      }),
    }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'Email is required.' })
      .trim()
      .toLowerCase()
      .email('Enter a valid email address.'),
    password: z
      .string({ required_error: 'Password is required.' })
      .min(1, 'Enter your password.')
      .max(128, 'Password is too long.'),
  })
  .strict();

export const updateDemoSchema = z
  .object({
    status: z.enum(DEMO_STATUSES).optional(),
    tutorNotes: z.string().trim().max(500, 'Notes must be 500 characters or less.').optional(),
  })
  .strict()
  .refine((data) => data.status !== undefined || data.tutorNotes !== undefined, {
    message: 'Provide a status or notes update.',
  });

export const createParentSchema = z
  .object({
    name: z
      .string({ required_error: 'Parent name is required.' })
      .trim()
      .min(2, 'Enter the parent name (at least 2 characters).')
      .max(100, 'Parent name is too long.'),
    email: z
      .string({ required_error: 'Email is required.' })
      .trim()
      .toLowerCase()
      .email('Enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .max(20, 'Phone number is too long.')
      .optional()
      .default(''),
    password: z
      .string({ required_error: 'Temporary password is required.' })
      .min(8, 'Password must be at least 8 characters.')
      .max(128, 'Password is too long.'),
  })
  .strict();

export const createStudentSchema = z
  .object({
    name: z
      .string({ required_error: 'Student name is required.' })
      .trim()
      .min(2, 'Enter the student name (at least 2 characters).')
      .max(100, 'Student name is too long.'),
    studentClass: z.coerce
      .number({ invalid_type_error: 'Select a class between 1 and 10.' })
      .int('Class must be a whole number.')
      .min(1, 'Class must be between 1 and 10.')
      .max(10, 'Class must be between 1 and 10.'),
    subjects: z
      .array(z.string().trim().min(1).max(40))
      .max(10)
      .optional()
      .default([]),
    parentId: z
      .string({ required_error: 'Select a parent account.' })
      .trim()
      .regex(uuidRegex, 'Select a valid parent account.'),
  })
  .strict();

export const recordAttendanceSchema = z
  .object({
    studentId: z.string().trim().regex(uuidRegex, 'Select a valid student.'),
    date: z.string().trim().refine(isValidCalendarDate, 'Enter a valid date (YYYY-MM-DD).'),
    subject: z
      .string({ required_error: 'Subject is required.' })
      .trim()
      .min(1, 'Choose a subject.')
      .max(50),
    status: z.enum(ATTENDANCE_STATUSES),
  })
  .strict();

export const createScoreSchema = z
  .object({
    studentId: z.string().trim().regex(uuidRegex, 'Select a valid student.'),
    subject: z
      .string({ required_error: 'Subject is required.' })
      .trim()
      .min(1, 'Choose a subject.')
      .max(50),
    title: z
      .string({ required_error: 'Test title is required.' })
      .trim()
      .min(2, 'Enter a test title.')
      .max(120, 'Test title is too long.'),
    score: z.coerce
      .number({ invalid_type_error: 'Enter a valid score.' })
      .min(0, 'Score cannot be negative.'),
    maxScore: z.coerce
      .number({ invalid_type_error: 'Enter a valid max score.' })
      .min(1, 'Max score must be at least 1.'),
    date: z.string().trim().refine(isValidCalendarDate, 'Enter a valid date (YYYY-MM-DD).'),
  })
  .strict()
  .refine((data) => data.score <= data.maxScore, {
    message: 'Score cannot be higher than max score.',
    path: ['score'],
  });

export const createHomeworkSchema = z
  .object({
    studentId: z.string().trim().regex(uuidRegex, 'Select a valid student.'),
    subject: z
      .string({ required_error: 'Subject is required.' })
      .trim()
      .min(1, 'Choose a subject.')
      .max(50),
    title: z
      .string({ required_error: 'Homework title is required.' })
      .trim()
      .min(2, 'Enter homework details.')
      .max(160, 'Homework title is too long.'),
    dueDate: z.string().trim().refine(isValidCalendarDate, 'Enter a valid due date.'),
  })
  .strict();

export const updateHomeworkStatusSchema = z
  .object({
    status: z.enum(HOMEWORK_STATUSES),
  })
  .strict();

export const createRemarkSchema = z
  .object({
    studentId: z.string().trim().regex(uuidRegex, 'Select a valid student.'),
    subject: z.string().trim().max(50).optional().default(''),
    text: z
      .string({ required_error: 'Remark text is required.' })
      .trim()
      .min(2, 'Enter a short remark.')
      .max(400, 'Remark must be 400 characters or less.'),
    date: z.string().trim().refine(isValidCalendarDate, 'Enter a valid date.'),
  })
  .strict();
