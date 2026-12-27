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

