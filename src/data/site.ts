// Single source of truth for all site content.
// The page, the JSON-LD, robots.txt, sitemap.xml and llms.txt are all generated from this file.
// To change wording, edit it here. Use **double asterisks** to bold part of a bullet.

export const profile = {
  name: 'Aryan Jagadale',
  alternateName: 'Aaryan Jagadale',
  initials: 'AJ',
  title: 'Software Engineer (Full-stack, AWS)',
  jobTitle: 'Software Engineer (SDE-I)',
  role: 'Software Engineer (SDE-I) · Full\u2011stack, AWS',
  summary:
    'I build lead-qualification, payments, messaging and verification systems that run at scale.',
  location: 'India',
  country: 'IN',
  email: 'aryansjagadale@gmail.com',
  description:
    'Aryan Jagadale is a full-stack software engineer at SolarSquare Energy. Node.js, React and AWS: lead qualification, payments, messaging and OCR.',
  ogImageAlt:
    'Aryan Jagadale, software engineer, with a black hole animation on a dark background',
  current: {
    company: 'SolarSquare Energy',
    place: 'Mumbai',
    text: 'building lead qualification, referral payments and customer chat.',
  },
} as const;

export const links = {
  resume: 'https://flowcv.com/resume/nejwn24j9c',
  linkedin: 'https://www.linkedin.com/in/aryan-jagadale-0a0a69203/',
  github: 'https://github.com/Aryan-Jagadale',
  blog: 'https://aaryansj.hashnode.dev/',
} as const;

export interface Job {
  role: string;
  company: string;
  place: string;
  start: { label: string; iso: string };
  end: { label: string; iso?: string } | 'present';
  bullets: string[];
  tech: string;
}

export const experience: Job[] = [
  {
    role: 'SDE-I',
    company: 'SolarSquare Energy',
    place: 'Mumbai, India',
    start: { label: 'Aug 2024', iso: '2024-08' },
    end: 'present',
    bullets: [
      'Built a lead-qualification pipeline that saved **₹20.9 lakh** (Oct 2025 – Apr 2026) by cutting spend on unqualified leads sent to sales systems.',
      'Led the referral proof upload system in a 3-person team: resumable chunked S3 uploads with content-hash dedup, plus Razorpay. Handles up to **₹50 lakh+ in referrals a month**; cut redundant operations cost by 40–50%.',
      'Designed an event-driven pipeline on MongoDB Change Streams and AWS SQS that triggers real-time WhatsApp messages and syncs events to Moengage, with a dead-letter queue so no message is lost.',
      "Integrated CreditFair's credit-eligibility API into onboarding (**~50K checks a day**) with webhooks, retries and 3-month result reuse, so customers see loan offers instantly.",
      'Built a WebSocket chat system with Freshchat for Sales Consultants and customers: **~50K chats a month**, using DOM virtualization for smooth scrolling.',
      'Built an OCR pipeline for PAN-card verification (Tesseract, OpenAI, Flask, S3-triggered Lambda), automating KYC data entry for **60K+ customer records**.',
    ],
    tech: 'React, AWS (S3, EC2, ElastiCache, CloudFront, Lambda, DynamoDB, SQS), MongoDB, MySQL, Flask',
  },
  {
    role: 'SDE Intern',
    company: 'Codewits',
    place: 'Pune, India',
    start: { label: 'Aug 2023', iso: '2023-08' },
    end: { label: '2024', iso: '2024' },
    bullets: [
      'Contributed to a Go API security gateway on EKS (CloudFormation) handling **10K+ requests a minute**.',
      'Cut redundant API calls by about **60%** with TanStack Query caching across the onboarding dashboard.',
      'Built an automated API vulnerability detector based on OWASP principles, integrated into the onboarding dashboard.',
    ],
    tech: 'MERN, AWS (AppSync, EC2, EKS, DynamoDB, CloudFormation, Lambda)',
  },
];

// Projects are added later. Leave empty to show the "coming soon" placeholder.
export interface Project {
  title: string;
  description: string;
  stack: string;
  github?: string;
  live?: string;
}
export const projects: Project[] = [];

export const skills: { group: string; items: string }[] = [
  { group: 'Languages', items: 'TypeScript, JavaScript, Python, Go, PHP' },
  { group: 'Frontend', items: 'React, Next.js, Gatsby, Tailwind CSS, Material UI, shadcn/ui, React Flow' },
  { group: 'Backend', items: 'Node.js, Express.js, Nest.js, GraphQL, REST, WebSockets, Server-Sent Events' },
  { group: 'Cloud & data', items: 'AWS (S3, EC2, Lambda, DynamoDB, SQS), MongoDB, MySQL, Kubernetes (EKS)' },
  { group: 'Observability', items: 'Prometheus, Grafana, Kibana, OpenTelemetry' },
  { group: 'Testing', items: 'Jest, Playwright' },
];

export const education = {
  degree: 'B.Tech in Computer Science',
  school: 'Vishwakarma Institute of Technology, Pune',
  years: '2020 – 2024',
  grade: 'CGPA 8.5 / 10',
};

export const knowsAbout = ['Node.js', 'React', 'TypeScript', 'Go', 'AWS', 'MongoDB', 'Next.js'];

// Order matters: it is the order of the nav links and of the sections on the page.
export const nav = [
  { href: '#experience', label: 'Experience', short: 'Work' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
] as const;
