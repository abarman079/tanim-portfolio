export type Status = 'reported' | 'proposed' | 'verified';
export type Artwork = 'signal' | 'perception' | 'identity' | 'connection';
type Link = { label: string; url: `https://${string}`; status: Status };
type Profile = {
  name: string;
  brand: string;
  ambition: string;
  alternateRole: string;
  education: { course: string; institution: string; dates?: string; status: Status };
  experience: { title: string; employer?: string; dates?: string; summary: string; status: Status };
  positioning: string;
  values: string;
  interests: string[];
  email?: { address: string; status: Status };
  links: Link[];
  achievements: { title: string; date: string; status: Status }[];
  samples: { title: string; url: string; status: Status }[];
};

export const profile: Profile = {
  name: 'Ibrahim Kibriya Shikder Tanim',
  brand: 'Tanim',
  ambition: 'Digital Marketing Executive',
  alternateRole: 'Marketing Executive',
  education: {
    course: 'BA (Hons) Marketing with Advertising and Digital Communications',
    institution: 'London South Bank University',
    status: 'reported',
  },
  experience: {
    title: 'Retail customer service',
    status: 'reported',
    summary:
      'Working directly with customers in a retail team has helped me communicate clearly, adapt to different needs and solve practical problems.',
  },
  positioning:
    'I bring customer-facing retail experience to my marketing studies. I’m interested in how an understanding of what people need can shape the words and images a brand uses online.',
  values:
    'I value curiosity, clear communication and an honest account of the work I do. I want to combine creative thinking with a closer look at how people make decisions.',
  interests: [
    'Social media marketing',
    'Content marketing',
    'Digital advertising',
    'Consumer behaviour',
    'Brand communication',
  ],
  email: {
  address: 'shikdartanim3@gmail.com',
  status: 'verified',
},
links: [],
  achievements: [],
  samples: [],
};
export const contacts = [
  ...(profile.email?.status === 'verified'
    ? [{ label: profile.email.address, url: 'mailto:' + profile.email.address }]
    : []),
  ...profile.links.filter((link) => link.status === 'verified'),
];
export const achievements = profile.achievements.filter((item) => item.status === 'verified');
export const samples = profile.samples.filter((item) => item.status === 'verified');
export const skills = [
  {
    name: 'Communication',
    icon: 'message',
    text: 'Listening to customers and responding to their questions.',
  },
  {
    name: 'Teamwork',
    icon: 'people',
    text: 'Working with colleagues to look after customers in store.',
  },
  {
    name: 'Problem-solving',
    icon: 'solution',
    text: 'Finding practical ways to help with customer queries.',
  },
  {
    name: 'Adaptability',
    icon: 'adapt',
    text: 'Adjusting how I communicate to suit different customer needs.',
  },
] as const;
export const learning = ['Social content planning', 'Short-form video editing', 'Digital advertising'];
export const milestones: { when: string; text: string; status: Status }[] = [
  {
    when: 'Months 1–2',
    text: 'Refine my LinkedIn profile and prepare three examples of my university work.',
    status: 'proposed',
  },
  {
    when: 'Month 3',
    text: 'Develop six original content samples and start more conversations with people working in marketing.',
    status: 'proposed',
  },
  {
    when: 'Months 4–6',
    text: 'Complete two courses in areas such as social media and digital advertising, then review what I’ve learnt.',
    status: 'proposed',
  },
];

type Evidence = {
  status: 'verified';
  context: string;
  purpose: string;
  role: string;
  approach: string;
  outcome: string;
  skills: string[];
  reflection: string;
  visuals: { src: string; alt: string; credit: string }[];
};
export type Project = {
  slug: string;
  title: string;
  short: string;
  art: Artwork;
  discipline: string;
  question: string;
  summary: string;
  concepts: string[];
  note?: string;
  evidence?: Evidence;
};
export const projects: Project[] = [
  {
    slug: 'consumer-behaviour',
    title: 'Consumer Behaviour',
    short: 'Consumer Behaviour',
    art: 'perception',
    discipline: 'Consumer insight',
    question: 'What shapes a buying decision?',
    summary:
      'A look at how psychology, social influences and the shopping environment affect consumer choices online and in store.',
    concepts: ['Consumer decision-making', 'Social influence', 'Online and offline behaviour'],
  },
  {
    slug: 'professional-identity',
    short: 'Professional Identity',
    art: 'identity',
    title:
      'Developing Employability and Professional Identity: A Personal Development Plan for a Marketing Career',
    discipline: 'Career development',
    question: 'What does a first step into marketing involve?',
    summary:
      'A personal development plan that connects self-assessment, areas for learning and the practical steps towards a marketing career.',
    concepts: ['Self-assessment', 'Professional identity', 'Career planning'],
  },
  {
    slug: 'nike-marketing',
    short: 'Mindfulness in Marketing',
    art: 'connection',
    title:
      'Mindfulness in Marketing: Analysing Nike’s Integrated Communications in Promoting Well-being',
    discipline: 'Brand communication',
    question: 'How does a brand communicate well-being?',
    summary:
      'An academic study of the way Nike communicates mindfulness and well-being across advertising and other brand communications.',
    concepts: ['Integrated marketing communications', 'Advertising', 'Well-being'],
    note: 'Nike is the subject of this academic analysis. No commercial relationship or endorsement is implied.',
  },
];
export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work/' },
  { label: 'About', href: '/about/' },
  { label: 'CV', href: '/cv/' },
  { label: 'Contact', href: '/contact/' },
];
export const forms: { label: string; art: Artwork; description: string }[] = [
  { label: 'Attention', art: 'signal', description: 'A fluted coral loop twisting in the light' },
  {
    label: 'Perception',
    art: 'perception',
    description: 'Translucent mint discs forming a single sphere',
  },
  { label: 'Connection', art: 'connection', description: 'A continuous red strand woven into a knot' },
];
export const routes = [
  ...navigation.map((n) => n.href),
  '/development/',
  ...projects.map((p) => '/work/' + p.slug + '/'),
];
