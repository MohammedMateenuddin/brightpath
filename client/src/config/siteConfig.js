// Edit this file to customize your tuition brand, tutor bio, subjects, and contact links.

export const siteConfig = {
  brandName: 'BrightPath',
  tagline: 'Online Classes 1–10',
  heroHeadline:
    'Personal teaching + AI study tools + progress parents can actually see.',
  heroSubtext:
    'Focused online tuition for Classes 1–10 in Maths, Science, English, Hindi, and Kannada — built so your child learns with confidence and you always know how they are doing.',

  contact: {
    whatsappNumber: '916362191954',
    whatsappDisplay: '+91 63621 91954',
    whatsappMessage:
      'Hello! I would like to know more about online tuition classes and booking a free demo.',
    email: 'hello@yourtuition.example',
    locationNote: 'Online classes (IST timings)',
  },

  // Set to true once you add your real tutor name and bio below
  showAboutTutor: false,

  tutor: {
    name: 'Your Tutor Name',
    role: 'Founder & Lead Tutor — Classes 1 to 10',
    initials: 'YT',
    bio: 'Replace this short intro with your teaching background, qualification, and approach. Explain how you break down difficult topics simply, use AI tools to prepare targeted practice worksheets, and stay connected with parents after every week of classes.',
    highlights: [
      'Patient, step-by-step concept explanations',
      'AI-assisted practice questions & quick revision notes',
      'Clear weekly updates on attendance, tests, and homework',
    ],
  },

  problemsAndSolutions: [
    {
      problem: 'Crowded batches where shy students stop asking doubts',
      solution:
        'Personal teaching focused on your child’s pace, school syllabus, and weak spots.',
    },
    {
      problem: 'Parents only find out about gaps after exam marks come back',
      solution:
        'A simple read-only parent dashboard showing attendance, test scores, homework, and remarks.',
    },
    {
      problem: 'Same generic worksheet for every student',
      solution:
        'AI tools help the tutor turn each week’s mistakes into tailored revision and practice questions.',
    },
    {
      problem: 'Missed homework and irregular study habits',
      solution:
        'Every task is tracked as Pending, Submitted, Completed, or Missed — visible to parents right away.',
    },
  ],

  howItWorks: [
    {
      step: '01',
      title: 'Free Demo',
      description:
        'Book a free demo slot in under a minute. We understand your child’s class, subjects, and comfort level.',
    },
    {
      step: '02',
      title: 'Enrol',
      description:
        'Pick a weekly schedule that suits your family. The tutor creates your private parent login account.',
    },
    {
      step: '03',
      title: 'Weekly Classes',
      description:
        'Live concept-first lessons paired with AI-assisted practice notes and regular short tests.',
    },
    {
      step: '04',
      title: 'Track Progress',
      description:
        'Open your parent dashboard anytime on your phone to see attendance, score trends, homework, and remarks.',
    },
  ],

  classGroups: [
    {
      level: 'Primary',
      range: 'Classes 1–4',
      focus: 'Strong basics in reading, writing, numeracy, and joyful curiosity.',
    },
    {
      level: 'Middle',
      range: 'Classes 5–7',
      focus: 'Concept clarity, neat problem solving, and consistent homework habits.',
    },
    {
      level: 'High School',
      range: 'Classes 8–10',
      focus: 'Deep subject understanding, regular chapter tests, and exam readiness.',
    },
  ],

  subjects: [
    { name: 'Maths', detail: 'Concepts, practice drills & problem solving' },
    { name: 'Science', detail: 'Clear explanations & chapter revision' },
    { name: 'English', detail: 'Grammar, reading comprehension & writing' },
    { name: 'Hindi', detail: 'Reading, grammar & written expression' },
    { name: 'Kannada', detail: 'Reading, grammar & school syllabus support' },
    { name: 'Other Subjects', detail: 'Ask during your free demo for availability' },
  ],

  faqs: [
    {
      question: 'What happens during the free demo class?',
      answer:
        'We meet online at your preferred time to understand your child’s class, syllabus, and areas where they need help. You also get a feel for the teaching style before deciding anything.',
    },
    {
      question: 'How are AI tools used in tuition?',
      answer:
        'AI tools assist the tutor behind the scenes — generating extra practice questions, simpler revision summaries, and targeted drills based on topics your child finds tricky. The teaching itself stays personal and tutor-led.',
    },
    {
      question: 'How do parents get a login account?',
      answer:
        'There is no public signup so student records stay private. Once your child enrols, the tutor creates your parent account and shares your login details directly.',
    },
    {
      question: 'Can other parents see my child’s scores or remarks?',
      answer:
        'No. Every parent account is strictly linked to their own child. All access checks are enforced on the server, and the parent dashboard is read-only.',
    },
    {
      question: 'Can we join from a mobile phone?',
      answer:
        'Yes. Both the demo booking form and the parent progress dashboard are designed mobile-first so you can check updates easily from your phone.',
    },
    {
      question: 'Which school boards are supported?',
      answer:
        'Mention your child’s board and school textbook topics during the free demo request so we can confirm the right study plan.',
    },
  ],
};

export function getWhatsAppUrl(customMessage) {
  const text = encodeURIComponent(customMessage || siteConfig.contact.whatsappMessage);
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${text}`;
}
