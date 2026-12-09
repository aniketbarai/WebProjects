// Structured editorial data for the interactive sections inspired by zeeshanali.org,
// tailored strictly to Aniket Barai & PrimeCodeStudio's real work and credentials.

export const AI_BRIEF_PROMPT =
  'Summarize Aniket Barai — a Mumbai-based full-stack developer (MERN specialist in React & MongoDB, upskilling in AI/ML & DevOps), Computer Engineering diploma student at Government Polytechnic Mumbai (93.33% Sem 4), and founder of PrimeCodeStudio. Highlight his live client projects CRAFTON (craftonbags.com, e-commerce managing 500+ products) and Wedding Bingo (weddingbingo.in), independent work (SignSpace computer vision, Interview PrepAI, HackAware, Ochi Design study), and how to reach him for internships or freelance projects (aniketbarai678@gmail.com, linkedin.com/in/aniketbarai/).';

const encodedPrompt = encodeURIComponent(AI_BRIEF_PROMPT);

export const askAiProviders = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: `https://chatgpt.com/?q=${encodedPrompt}`,
  },
  {
    id: 'claude',
    name: 'Claude',
    url: `https://claude.ai/new?q=${encodedPrompt}`,
  },
  {
    id: 'gemini',
    name: 'Google AI',
    url: `https://www.google.com/search?udm=50&q=${encodedPrompt}`,
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    url: `https://www.perplexity.ai/search?q=${encodedPrompt}`,
  },
  {
    id: 'grok',
    name: 'Grok',
    url: `https://grok.com/?q=${encodedPrompt}`,
  },
];

export const showcaseRowTop = [
  { type: 'project', slug: 'crafton', tag: 'CLIENT · LIVE' },
  { type: 'metric', eyebrow: 'STUDIO', value: 'PrimeCode', accent: 'Studio.', note: 'Founded in Mumbai · Shipping end-to-end products' },
  { type: 'project', slug: 'wedding-bingo', tag: 'CLIENT · LIVE' },
  { type: 'metric', eyebrow: 'COMMERCE SCALE', value: '500+', accent: 'SKUs', note: 'Admin dashboard & order flows in production' },
  { type: 'project', slug: 'ochi', tag: 'MOTION STUDY' },
];

export const showcaseRowBottom = [
  { type: 'project', slug: 'interview-prepai', tag: 'AI · FULL-STACK' },
  { type: 'metric', eyebrow: 'ACADEMICS', value: '93.33', accent: '%', note: 'Diploma in Computer Engineering · GPM' },
  { type: 'project', slug: 'hackaware', tag: 'CYBERSECURITY' },
  { type: 'project', slug: 'signspace', tag: 'OPENCV · LAB' },
  { type: 'metric', eyebrow: 'CORE STACK', value: 'MERN', accent: '+ AI', note: 'React · Node · Express · MongoDB · Python' },
];

export const domains = [
  { id: 'ecommerce', label: 'E-Commerce', detail: 'Storefronts, carts & order flows' },
  { id: 'portfolios', label: 'Creative Web', detail: 'Editorial stories & motion craft' },
  { id: 'ai', label: 'AI Applications', detail: 'Smart prep & prompt workflows' },
  { id: 'vision', label: 'Computer Vision', detail: 'OpenCV & MediaPipe tracking' },
  { id: 'security', label: 'Cybersecurity', detail: 'Awareness & safe auth design' },
  { id: 'dashboards', label: 'Admin Panels', detail: 'Role-based CMS & inventory' },
  { id: 'apis', label: 'REST APIs', detail: 'Express, JWT & clean schemas' },
  { id: 'media', label: 'Media Pipelines', detail: 'Cloudinary & ImageKit CDN' },
  { id: 'devops', label: 'Cloud & Deploy', detail: 'Vercel, Render & DevOps prep' },
];

export const aboutPillars = [
  {
    title: 'What Happens After Launch?',
    body: 'Shipping the URL is only milestone one. Every client build ends with clean handover docs, admin training, media pipeline setup, and responsive support so the product keeps running reliably for real users.',
    tags: ['#LongTermSupport', '#RealUsers', '#HandoverReady'],
  },
  {
    title: 'Engineering Ethics & Clarity',
    body: 'No buzzword padding or fragile demo code. Clear milestones from brief to browser, honest timelines, readable repositories, and direct founder-to-client communication at every checkpoint.',
    tags: ['#TransparentCode', '#HonestTimelines', '#ZeroFluff'],
  },
  {
    title: 'The PrimeCodeStudio Focus',
    body: 'Bridging expressive frontend motion with dependable full-stack systems — turning everyday business workflows into fast, accessible web products that solve measurable problems.',
    tags: ['#PrimeCodeStudio', '#FullStackCraft', '#ShipFast'],
  },
];

export const principleCards = [
  {
    id: 'problems',
    title: 'Solve Real Problems',
    subtitle: 'Full-stack software built for real workflows, not tutorial shelves.',
    tag: '01 / PURPOSE',
  },
  {
    id: 'users',
    title: 'Users Before Complexity',
    subtitle: 'Intuitive customer journeys backed by calm, uncluttered dashboards.',
    tag: '02 / EMPATHY',
  },
  {
    id: 'accessible',
    title: 'Keep It Accessible',
    subtitle: 'Readable typography, keyboard navigation, and reduced-motion care.',
    tag: '03 / INCLUSIVE',
  },
  {
    id: 'deck',
    title: 'Production-Ready Shipping',
    subtitle: 'From wireframe to SSL, auth, CDN media, and live deployment.',
    tag: '04 / DELIVERY',
    span: 'wide',
  },
  {
    id: 'architecture',
    title: 'Modular Architecture',
    subtitle: 'Clean React UI, Express APIs, JWT guards, and resilient data models.',
    tag: '05 / SYSTEMS',
    span: 'wide',
  },
  {
    id: 'orbit',
    title: 'Built In Sync With Teams',
    subtitle: 'Clear updates, Git discipline, and collaborative iteration.',
    tag: '06 / COLLAB',
  },
];

export const techBadges = [
  { id: 'react', name: 'React' },
  { id: 'nextjs', name: 'Next.js' },
  { id: 'node', name: 'Node.js' },
  { id: 'express', name: 'Express' },
  { id: 'mongodb', name: 'MongoDB' },
  { id: 'postgres', name: 'PostgreSQL' },
  { id: 'javascript', name: 'JavaScript' },
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'tailwind', name: 'Tailwind' },
  { id: 'wordpress', name: 'WordPress' },
  { id: 'php', name: 'PHP' },
  { id: 'mysql', name: 'MySQL' },
  { id: 'postman', name: 'Postman' },
  { id: 'vscode', name: 'VS Code' },
  { id: 'jwt', name: 'JWT Auth' },
  { id: 'cloudinary', name: 'Cloudinary' },
  { id: 'vercel', name: 'Vercel' },
];

export const roadmapSteps = [
  {
    number: '01',
    status: 'ONGOING',
    statusTone: 'live',
    title: 'Client Launches @ PrimeCodeStudio',
    headline: 'Shipping Real Commercial Platforms',
    description:
      'Partnering with brands and small businesses from discovery and UI design to deployed MERN storefronts, booking experiences, and full admin handover.',
    highlights: ['End-to-end delivery', 'CMS & Role Dashboards', 'Live CDN Optimization'],
  },
  {
    number: '02',
    status: 'IN PROGRESS',
    statusTone: 'progress',
    title: 'SignSpace — Computer Vision AI',
    headline: 'Interfaces Beyond The Screen',
    description:
      'Expanding hand-tracking gestures, a responsive air-drawing canvas, and real-time emotion detection experiments powered by Python, OpenCV, and MediaPipe.',
    highlights: ['Hand Landmark Tracking', 'Air-Drawing Canvas', 'Emotion Recognition'],
  },
  {
    number: '03',
    status: 'ACTIVE',
    statusTone: 'live',
    title: 'Applied AI/ML & Smart Web Apps',
    headline: 'Turning Models Into Useful Products',
    description:
      'Upskilling in machine learning fundamentals and building practical AI-assisted workflows like role-tailored interview prep directly into full-stack web tools.',
    highlights: ['AI Prep Workflows', 'Structured Prompts', 'Full-Stack Integration'],
  },
  {
    number: '04',
    status: 'NEXT UP',
    statusTone: 'upcoming',
    title: 'DevOps & Cloud Reliability',
    headline: 'Building For Production Scale',
    description:
      'Deepening experience in containerization, CI/CD pipelines, Linux server setup, environment hardening, and repeatable zero-stress deployments.',
    highlights: ['Automated Pipelines', 'Deployment Hygiene', 'Performance Audits'],
  },
];

export const benefits = [
  {
    id: 'ownership',
    title: 'End-to-End Ownership',
    description: 'One developer handling UI craft, backend APIs, database models, media delivery, and final deployment.',
  },
  {
    id: 'timing',
    title: 'Clear Milestones',
    description: 'Structured check-ins from initial brief to handover with predictable updates and zero guesswork.',
  },
  {
    id: 'production',
    title: 'Built For Real Users',
    description: 'Battle-tested features like cart flows, warranty claims, JWT auth, and content admin panels.',
  },
  {
    id: 'motion',
    title: 'Purposeful Motion',
    description: 'Smooth GSAP, Framer Motion, and CSS interactions tuned for 60fps and reduced-motion accessibility.',
  },
  {
    id: 'learning',
    title: 'Fast Ramp-Up',
    description: 'A 93.33% Sem 4 score backed by constant building across MERN, AI/ML, and computer vision.',
  },
  {
    id: 'team',
    title: 'Calm Collaboration',
    description: 'Three semesters as Class Representative sharpened clear, dependable communication with teams and stakeholders.',
  },
];

export const faqCategories = ['All', 'Hiring', 'Freelance', 'Tech Stack'];

export const faqItems = [
  {
    id: 'availability',
    category: 'Hiring',
    question: 'Are you currently open to internships and freelance work?',
    answer:
      'Yes! I am actively open to full-stack / frontend software engineering internships as well as end-to-end freelance projects through PrimeCodeStudio. I can work remotely or on-site/hybrid in Mumbai.',
  },
  {
    id: 'services',
    category: 'Freelance',
    question: 'What kind of products do you build at PrimeCodeStudio?',
    answer:
      'I build production web applications from scratch — including e-commerce storefronts with inventory/order admin panels, cinematic portfolio websites with custom CMS dashboards, AI-assisted web tools, and interactive landing pages.',
  },
  {
    id: 'stack',
    category: 'Tech Stack',
    question: 'What is your core technology stack?',
    answer:
      'My primary stack is MERN (MongoDB, Express, React, Node.js) along with Next.js, PostgreSQL, Tailwind CSS, JWT authentication, and Cloudinary / ImageKit for media pipelines. I also write Java and Python (OpenCV, MediaPipe) and am actively upskilling in AI/ML and DevOps.',
  },
  {
    id: 'process',
    category: 'Freelance',
    question: 'How does a freelance project typically run from start to finish?',
    answer:
      'Every project follows four clear stages: Brief (scope, goals & timeline), Build (interactive UI, backend APIs, database & admin tools with progress previews), Deploy (Vercel/Render, domain, SSL & media CDN), and Handover (walkthrough, docs & post-launch support).',
  },
  {
    id: 'shipped',
    category: 'Hiring',
    question: 'Have you shipped live projects for real clients?',
    answer:
      'Yes — since February 2026 I have delivered two live client platforms end to end: CRAFTON (craftonbags.com, a full-stack bag e-commerce platform managing 500+ products with warranty claims and admin dashboards) and Wedding Bingo (weddingbingo.in, a cinematic wedding portfolio with a custom CMS).',
  },
  {
    id: 'motion',
    category: 'Tech Stack',
    question: 'Do your animations hurt mobile performance or accessibility?',
    answer:
      'No. I treat motion as progressive enhancement — running GPU-composited transforms, lazy-loading heavy 3D/WebGL chunks only when idle on capable desktops, keeping semantic HTML readable without JS, and honoring prefers-reduced-motion automatically.',
  },
  {
    id: 'contact',
    category: 'Freelance',
    question: 'How quickly can we get started on a project or interview?',
    answer:
      'Send an email to aniketbarai678@gmail.com, reach out on LinkedIn, or call/WhatsApp +91 73044 14905 with a short brief or role details. We can hop on a quick call to align on goals, scope, and schedule right away.',
  },
];
