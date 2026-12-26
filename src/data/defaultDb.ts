import { blogs as initialBlogs, type BlogPost } from './blogs'
import { projects as initialProjects } from './projects'

export interface ProjectItem {
  id: string
  title: string
  tagline: string
  category: string
  year: string
  description: string
  longDescription: string
  tech: string[]
  image: string
  gallery: string[]
  github: string
  live: string
  featured: boolean
  gradient?: string
  stats: { label: string; value: string }[]
  highlights: string[]
}

export interface ExperienceItem {
  id: number
  period: string
  role: string
  company: string
  type: string
  location?: string
  impactMetric?: string
  focusAreas?: string[]
  description: string
  highlights: string[]
  stack: string[]
  /** One of the paints in src/lib/career.ts. Without one, the site takes a free one. */
  color?: string
  companyUrl?: string
}

export interface EducationItem {
  period: string
  degree: string
  field: string
  institution: string
  location?: string
  level?: string
  highlight?: string
  coursework?: string[]
  desc: string
  tone: string
}

export interface CertificationItem {
  name: string
  issuer: string
  year: string
  summary?: string
}

export interface SkillProficiency {
  name: string
  level: number
  delay: number
}

export interface SkillCategory {
  title: string
  tone: string
  skills: string[]
}

export interface ProfileData {
  name: string
  firstName: string
  lastName: string
  brandName: string
  brandHighlight: string
  navTaglines: string[]
  heroBadge: string
  heroGreeting: string
  heroSubtitle: string
  heroBio: string
  roles: string[]
  stats: { value: string; label: string }[]
  aboutTitle: string
  aboutHighlight: string
  aboutBio1: string
  aboutBio2: string
  aboutQuote: string
  avatarImage?: string
  aboutImage: string
  aboutImageQuote: string
  currentRole: string
  currentCompany: string
  currentCompanyUrl: string
  yearsExperience: string
  email: string
  phonePrimary: string
  phoneSecondary: string
  location: string
  address: string
  companyBadge: string
  website: string
  linkedin: string
  github: string
  twitter: string
  facebook: string
}

export interface PortfolioDatabase {
  profile: ProfileData
  projects: ProjectItem[]
  blogs: BlogPost[]
  experiences: ExperienceItem[]
  education: EducationItem[]
  certifications: CertificationItem[]
  educationStats: { value: string; label: string }[]
  proficiencies: SkillProficiency[]
  skillCategories: SkillCategory[]
  specializations: { title: string; desc: string }[]
}

export const DEFAULT_DB: PortfolioDatabase = {
  profile: {
    name: 'Md Mehedi Hasan',
    firstName: 'Mehedi',
    lastName: 'Hasan',
    brandName: 'mehedi',
    brandHighlight: '.ai',
    navTaglines: [
      'SENIOR AI/LLM ENGINEER',
      'MULTI-AGENT & HYBRID RAG',
      'DISTRIBUTED PYTHON SYSTEMS',
    ],
    heroBadge: 'Senior AI/LLM Engineer · Dhaka, BD',
    heroGreeting: "Hello, I'm",
    heroSubtitle: 'Architecting multi-agent workflows, hybrid RAG pipelines & resilient AI infrastructure',
    heroBio:
      'Senior AI/LLM Engineer with 5+ years building production AI platforms and high-throughput Python backends. Specialized in LangGraph multi-agent orchestration, hybrid RAG retrieval, automated Ragas evaluations, and fault-tolerant distributed architecture.',
    roles: [
      'Senior AI/LLM & Systems Engineer',
      'Multi-Agent & LangGraph Architect',
      'Hybrid RAG & Retrieval Specialist',
      'Distributed Python & FastAPI Engineer',
      'AI Evals & Guardrails Specialist',
    ],
    stats: [
      { value: '5+', label: 'Years Shipping' },
      { value: '40+', label: 'Systems Shipped' },
      { value: '99%', label: 'Client Satisfaction' },
    ],
    aboutTitle: 'Senior AI/LLM Engineer &',
    aboutHighlight: 'Systems Architect',
    aboutBio1:
      'Based in Savar, Dhaka, Bangladesh, I hold both an M.Sc. and a B.Sc. in Computer Science & Engineering from Southwest Petroleum University and bring 5+ years of hands-on production AI and backend engineering experience.',
    aboutBio2:
      'My daily engineering focuses on LangGraph multi-agent orchestration, hybrid dense-and-lexical RAG retrieval, and provider-agnostic LLM gateways. Combining Pydantic V2 tool validation, NeMo Guardrails, Ragas CI evaluation gates, and OpenTelemetry tracing, I turn probabilistic language models into dependable enterprise systems.',
    aboutQuote:
      'Turning probabilistic language models into deterministic, observable, and high-throughput production systems.',
    avatarImage: '/images/professional-mehedi.png',
    aboutImage: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=85&auto=format',
    aboutImageQuote: 'Engineering intelligent systems built for real-world scale.',
    currentRole: 'Senior LLM Engineer',
    currentCompany: 'MYai Robotics',
    currentCompanyUrl: 'https://www.facebook.com/MYai-Robotics-1058509204012017/',
    yearsExperience: '5+',
    email: 'mehediswpu@gmail.com',
    phonePrimary: '+8801339-388329',
    phoneSecondary: '+8801521-333362',
    location: 'Savar, Dhaka, BD',
    address: '99/1, Noyabari, Radio Colony, BPATC, Savar, Dhaka',
    companyBadge: 'CEO, StyleBuzzBD',
    website: 'mehediswpu.vercel.app',
    linkedin: 'https://www.linkedin.com/in/mehedihasan555552/',
    github: 'https://github.com/mehedihasan555552',
    twitter: 'https://x.com/ridoy123439',
    facebook: 'https://www.facebook.com/mehedihasan555552/',
  },
  projects: initialProjects,
  blogs: initialBlogs,
  experiences: [
    {
      id: 0,
      period: 'Mar 2026 – Present',
      role: 'Senior LLM Engineer',
      company: 'MYai Robotics',
      type: 'Full-time',
      location: 'Remote · AI & Robotics',
      impactMetric: 'Human-AI Teammates',
      focusAreas: ['Multi-Agent DAGs', 'Enterprise Search', 'LLM Infrastructure'],
      description:
        'Leading LLM and agentic systems engineering for Human-AI teammates that augment enterprise workforce operations. Architecting grounded search and multi-agent reasoning pipelines that deliver verifiable, real-time insights for executive strategy and policy analysis.',
      highlights: [
        'Human-AI Teammate Architecture: Designing stateful LangGraph agents that collaborate with domain teams to automate multi-step research and operational workflows.',
        'Grounded Enterprise Search: Engineering hybrid vector and lexical search pipelines that surface authenticated, citation-backed insights with minimal hallucination.',
        'Production Inference Reliability: Implementing structured Pydantic outputs, latency-aware model routing, and real-time FastAPI streaming endpoints.',
        'Real-Time Intelligence Infrastructure: Contributing to scalable AI data pipelines supporting strategic analytics and public policy intelligence.',
      ],
      stack: ['LLMs', 'LangGraph', 'LangChain', 'Hybrid RAG', 'FastAPI', 'Python', 'Vector DB', 'OpenAI'],
      color: 'clay',
      companyUrl: 'https://www.facebook.com/MYai-Robotics-1058509204012017/',
    },
    {
      id: 1,
      period: '2024 – Present',
      role: 'Python Backend & AI Developer',
      company: 'SoftwareBari',
      type: 'Full-time',
      location: 'Dhaka, BD · Hybrid',
      impactMetric: '10K+ Daily Req · <100ms',
      focusAreas: ['High-Throughput APIs', 'LLM Integration', 'MLOps & Docker'],
      description:
        'Architecting resilient Python/Django and FastAPI backend services integrated with production AI/ML pipelines. Owning backend system design, performance tuning, and containerized cloud deployments across enterprise client engagements.',
      highlights: [
        'Low-Latency API Engineering: Built AI-powered REST services handling 10K+ daily requests while maintaining sub-100ms average response times.',
        'Frontier LLM Streaming: Integrated OpenAI GPT-4 and Anthropic Claude into live production web platforms with token-level SSE streaming and fallback controls.',
        'Containerized ML Pipelines: Shipped reproducible TensorFlow and PyTorch inference pipelines automated via Docker and CI/CD workflows.',
        'Technical Delivery Leadership: Guided backend architecture and schema design across 5+ client engagements from scoping through production launch.',
      ],
      stack: ['Python', 'Django', 'FastAPI', 'PyTorch', 'TensorFlow', 'Docker', 'PostgreSQL', 'Redis'],
      color: 'sky',
    },
    {
      id: 5,
      period: '2023 – Present',
      role: 'CEO & Full-Stack Developer',
      company: 'StyleBuzzBD',
      type: 'Founder',
      location: 'Dhaka, Bangladesh',
      impactMetric: 'Founder · 0 → 1 Scale',
      focusAreas: ['Product Strategy', 'Commerce Architecture', 'Team Leadership'],
      description:
        'Founded and lead StyleBuzzBD as CEO while directly architecting its end-to-end digital commerce stack. Steering product vision, engineering delivery, brand growth, and day-to-day operations for a modern fashion-tech brand in Bangladesh.',
      highlights: [
        'Zero-to-One Venture Launch: Built StyleBuzzBD from concept to a live direct-to-consumer fashion-tech platform with full order and inventory workflows.',
        'Full-Stack Platform Engineering: Architected a fast React & Next.js storefront backed by a Django REST API, PostgreSQL data layer, and Stripe/local payment integrations.',
        'Executive & Commercial Ownership: Directing product roadmap, vendor operations, customer retention strategy, and unit economics as founder.',
        'Cross-Functional Leadership: Managing a multidisciplinary team spanning software development, visual design, and performance marketing.',
      ],
      stack: ['Next.js', 'React', 'Django', 'PostgreSQL', 'Tailwind CSS', 'Python', 'Stripe'],
      color: 'rose',
    },
    {
      id: 4,
      period: '2021 – Present',
      role: 'Freelance AI/ML Consultant',
      company: 'Freelancer.com',
      type: 'Freelance',
      location: 'Global Remote · 10+ Countries',
      impactMetric: '30+ Projects · 5★ Rated',
      focusAreas: ['Custom NLP', 'Computer Vision', 'RAG Assistants'],
      description:
        'Partnering directly with founders and technical teams across 10+ countries to scope, build, and deploy bespoke AI/ML solutions—spanning custom NLP engines, computer vision pipelines, and domain-specific RAG assistants.',
      highlights: [
        'Proven Global Track Record: Completed 30+ international consulting projects across North America, Europe, and APAC with consistent 5-star client feedback.',
        'Custom NLP Systems: Engineered sentiment classifiers, document extraction pipelines, and abstractive summarization APIs tailored to domain corpora.',
        'Applied Computer Vision: Built OpenCV and deep learning inspection tools for automated visual recognition and defect detection.',
        'Enterprise RAG Chatbots: Delivered private knowledge assistants with vector search, citation grounding, and clean web interfaces.',
      ],
      stack: ['Python', 'PyTorch', 'TensorFlow', 'LangChain', 'NLP', 'OpenCV', 'Scikit-learn'],
      color: 'leaf',
    },
    {
      id: 2,
      period: 'Nov 2021 – May 2023',
      role: 'Python Backend Developer',
      company: 'Automation Solutionz',
      type: 'Full-time',
      location: 'Dhaka, Bangladesh',
      impactMetric: '-60% Ops · -40% Latency',
      focusAreas: ['Django REST APIs', 'Workflow Automation', 'Query Optimization'],
      description:
        'Engineered and maintained production Python/Django platforms, third-party payment integrations, and asynchronous workflow automation engines. Collaborated closely with frontend teams to deliver dependable B2B and consumer software.',
      highlights: [
        'Multi-Industry Backend Delivery: Built and maintained 15+ production Django REST API systems across commerce, logistics, and SaaS verticals.',
        'Workflow Automation Impact: Designed Celery and Redis automation pipelines that eliminated repetitive manual operations, cutting operational overhead by 60%.',
        'Payments & Ecosystem Integrations: Integrated Stripe, SSLCommerz, and 10+ external REST and webhook APIs with idempotent transaction handling.',
        'Database Performance Tuning: Indexed and refactored complex PostgreSQL queries, reducing average API response latency by 40%.',
      ],
      stack: ['Python', 'Django', 'REST API', 'Celery', 'Redis', 'PostgreSQL', 'MySQL', 'Nginx'],
      color: 'iris',
    },
    {
      id: 3,
      period: 'May 2021 – Oct 2021',
      role: 'Full-Stack Developer',
      company: 'DevHub Tech',
      type: 'Full-time',
      location: 'Dhaka, Bangladesh',
      impactMetric: '8+ Web Apps Shipped',
      focusAreas: ['React UI Engineering', 'Django Backends', 'Agile Delivery'],
      description:
        'Delivered responsive full-stack web applications end-to-end—from component architecture and API design to production deployment—using React and Python/Django inside a fast-paced agile engineering team.',
      highlights: [
        'Rapid End-to-End Delivery: Shipped 8+ production web applications across tight sprint timelines from wireframes to live deployment.',
        'Modern Frontend Craft: Built accessible, responsive user interfaces with React.js, modular CSS, and Tailwind CSS.',
        'Clean API Contracts: Developed RESTful Django endpoints and integrated real-time client state cleanly across React frontends.',
        'Engineering Rigor: Participated actively in daily standups, sprint estimation, peer code reviews, and QA bug triage.',
      ],
      stack: ['React', 'Python', 'Django', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'],
      color: 'lime',
    },
  ],
  education: [
    {
      period: '2021 – 2024',
      degree: 'Master of Science (M.Sc.)',
      field: 'Computer Science & Engineering',
      institution: 'Southwest Petroleum University',
      location: 'Chengdu, Sichuan, China',
      level: 'Graduate Degree',
      highlight: 'Graduate Research Thesis in Applied NLP & Deep Learning',
      coursework: ['Applied NLP', 'Deep Learning', 'Advanced Algorithms', 'Machine Learning', 'Distributed Systems'],
      desc: 'Completed a 3-year graduate program concentrating on Machine Learning, Deep Learning, and Advanced Algorithms. Conducted independent thesis research in Applied Natural Language Processing—exploring neural text representation and sequence modeling that directly underpin my production LLM and RAG engineering today.',
      tone: 'var(--c-1)',
    },
    {
      period: '2017 – 2021',
      degree: 'Bachelor of Science (B.Sc.)',
      field: 'Computer Science & Engineering',
      institution: 'Southwest Petroleum University',
      location: 'Chengdu, Sichuan, China',
      level: 'Undergraduate Degree',
      highlight: '4-Year International Engineering Program',
      coursework: ['Data Structures & Algorithms', 'Operating Systems', 'Database Systems', 'Software Engineering', 'Computer Networks'],
      desc: 'Built rigorous computer science fundamentals across algorithms, operating systems, relational database internals, and software architecture. Applied theory through hands-on team projects in Python, backend web engineering, and early machine learning prototypes.',
      tone: 'var(--c-2)',
    },
    {
      period: '2013 – 2015',
      degree: 'Higher Secondary Certificate (HSC)',
      field: 'Science Division',
      institution: 'Jahangirnagar University School & College',
      location: 'Savar, Dhaka, Bangladesh',
      level: 'Higher Secondary',
      highlight: 'Quantitative STEM Preparation',
      coursework: ['Higher Mathematics', 'Physics', 'Chemistry', 'ICT'],
      desc: 'Completed higher secondary education in the Science track with an emphasis on calculus, linear algebra foundations, mechanics, and analytical problem-solving—building the quantitative discipline needed for international CSE studies.',
      tone: 'var(--c-3)',
    },
    {
      period: '2003 – 2013',
      degree: 'Secondary School Certificate (SSC)',
      field: 'Science Division',
      institution: 'Radio Colony Model School & College',
      location: 'Savar, Dhaka, Bangladesh',
      level: 'Secondary Education',
      highlight: 'Graduated with Distinction',
      coursework: ['General Science', 'Mathematics', 'Physics & Chemistry', 'English & Literature'],
      desc: 'Graduated with academic distinction in Science, establishing strong core fluency in Mathematics, scientific reasoning, and written communication.',
      tone: 'var(--c-5)',
    },
  ],
  certifications: [
    {
      name: 'Machine Learning Specialization',
      issuer: 'Stanford University / Coursera',
      year: '2023',
      summary: 'Supervised learning, gradient optimization, decision trees, regularization, and recommender systems.',
    },
    {
      name: 'Deep Learning Specialization',
      issuer: 'DeepLearning.AI',
      year: '2023',
      summary: 'Neural network optimization, CNNs, sequence models, attention mechanisms, and Transformer foundations.',
    },
    {
      name: 'Python for Data Science',
      issuer: 'IBM / Coursera',
      year: '2022',
      summary: 'Data ingestion, NumPy & Pandas analytics pipelines, visualization, and reproducible scientific Python.',
    },
    {
      name: 'AWS Cloud Fundamentals',
      issuer: 'Amazon Web Services',
      year: '2022',
      summary: 'Cloud-native architecture, IAM security principles, elastic compute, storage, and resilient deployments.',
    },
  ],
  educationStats: [
    { value: '7 Yrs', label: 'University CSE' },
    { value: 'M.Sc.', label: 'Highest Degree' },
    { value: '4', label: 'Certifications' },
  ],
  proficiencies: [
    { name: 'System Design & Distributed AI', level: 96, delay: 0 },
    { name: 'LLM Engineering & Gateways', level: 95, delay: 90 },
    { name: 'Agentic AI & Multi-Agent DAGs', level: 94, delay: 180 },
    { name: 'Advanced Hybrid RAG & Search', level: 94, delay: 270 },
    { name: 'Python, FastAPI & AsyncIO', level: 96, delay: 360 },
    { name: 'AI Evals, Guardrails & MLOps', level: 91, delay: 450 },
  ],
  skillCategories: [
    { title: 'System Design', tone: 'var(--c-1)', skills: ['Distributed Architecture', 'Event-Driven Queues', 'Rate Limiting & Caching', 'Circuit Breakers', 'Read/Write Sharding', 'Multi-Region Failover', 'Observability & SLAs'] },
    { title: 'Agentic AI', tone: 'var(--c-2)', skills: ['LangGraph', 'Multi-Agent DAG', 'Supervisor Pattern', 'Tool Calling', 'Pydantic V2', 'Self-Healing Loops', 'HITL Checkpoints'] },
    { title: 'LLM & Inference', tone: 'var(--c-3)', skills: ['LiteLLM Gateway', 'OpenAI / Claude', 'vLLM Serving', 'Semantic Caching', 'SSE Token Streaming', 'Structured Outputs', 'Prompt Engineering'] },
    { title: 'RAG & Retrieval', tone: 'var(--c-4)', skills: ['Hybrid Retrieval', 'BM25 + Dense RRF', 'Cohere Rerank', 'Qdrant HNSW', 'Pinecone', 'Parent-Child RAG', 'Query Rewriting'] },
    { title: 'Evals & Security', tone: 'var(--c-5)', skills: ['Ragas CI/CD', 'LLM-as-a-Judge', 'NeMo Guardrails', 'PII Redaction', 'Prompt Injection Defense', 'Langfuse', 'OpenTelemetry'] },
    { title: 'Backend & Infra', tone: 'var(--c-6)', skills: ['Python 3.12', 'FastAPI', 'Django / DRF', 'PostgreSQL', 'Redis Streams', 'Celery', 'Docker & Nginx'] },
  ],
  specializations: [
    { title: 'Distributed System Design', desc: 'High-Throughput Gateways, Queues & Caching' },
    { title: 'Agentic AI Orchestration', desc: 'Supervisor DAGs & Cyclic State Graphs' },
    { title: 'Hybrid RAG Architecture', desc: 'BM25 + Dense Vector + Cross-Encoder' },
    { title: 'Resilient LLM Gateways', desc: 'Multi-Provider Failover & Semantic Cache' },
    { title: 'AI Evals & CI/CD Gates', desc: 'Ragas, LLM-as-a-Judge & Regression Tests' },
    { title: 'Guardrails & Zero-Trust', desc: 'Injection Defense, RBAC & PII Shield' },
  ],
}
