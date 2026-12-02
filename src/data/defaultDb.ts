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
  description: string
  highlights: string[]
  stack: string[]
  tone: string
  companyUrl?: string
}

export interface EducationItem {
  period: string
  degree: string
  field: string
  institution: string
  desc: string
  tone: string
}

export interface CertificationItem {
  name: string
  issuer: string
  year: string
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
      'SYSTEM DESIGN · AGENTIC AI',
      'LLM ARCHITECT · HYBRID RAG',
      'DISTRIBUTED AI BACKENDS',
    ],
    heroBadge: 'Principal AI & System Design Architect · Dhaka, BD',
    heroGreeting: "Hello, I'm",
    heroSubtitle: 'Architecting multi-agent workflows, hybrid RAG engines & resilient AI infrastructure',
    heroBio:
      'Senior AI/LLM Engineer with 5+ years building production AI systems and high-throughput Python backends. Specialized in multi-agent orchestration, hybrid RAG retrieval, automated evaluation gates, and fault-tolerant distributed architecture.',
    roles: [
      'AI Systems & System Design Architect',
      'Senior LLM & Agentic AI Engineer',
      'Hybrid RAG & Retrieval Specialist',
      'Distributed Python & FastAPI Architect',
      'AI Evals & Guardrails Engineer',
    ],
    stats: [
      { value: '5+', label: 'Years Exp' },
      { value: '40+', label: 'Systems Shipped' },
      { value: '99%', label: 'Client Satisfaction' },
    ],
    aboutTitle: 'Senior AI/LLM Engineer &',
    aboutHighlight: 'Systems Architect',
    aboutBio1:
      'Based in Dhaka, Bangladesh, I engineer production AI platforms and scalable Python backends backed by 5+ years of hands-on experience.',
    aboutBio2:
      'My core focus spans LangGraph multi-agent orchestration, hybrid dense-and-lexical RAG, and provider-agnostic LLM gateways. From sandboxed tool execution and NeMo Guardrails to Ragas evaluation CI and OpenTelemetry tracing, I turn probabilistic AI models into dependable enterprise systems.',
    aboutQuote:
      'Turning probabilistic AI behavior into deterministic, high-throughput production systems.',
    avatarImage: '/images/professional-mehedi.png',
    aboutImage: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=85&auto=format',
    aboutImageQuote: 'Transforming ideas into intelligent systems.',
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
      description:
        'Working at the forefront of Human-AI teammate engineering — building intelligent agents that augment workforce capabilities across industries. Contributing to next-generation search systems that improve authentication clarity and surface unfiltered insights for business strategy and public policy.',
      highlights: [
        'Engineering LLM-powered agents that operate as Human-AI teammates across enterprise workflows',
        'Building intelligent search applications for authentication clarity and strategic decision-making',
        'Designing multi-agent workflows that amplify workforce productivity and automate complex analysis',
        'Contributing to AI infrastructure powering real-time data intelligence and public policy insights',
      ],
      stack: ['LLMs', 'LangChain', 'LangGraph', 'RAG', 'FastAPI', 'Python', 'Vector DB', 'OpenAI'],
      tone: 'var(--c-1)',
      companyUrl: 'https://www.facebook.com/MYai-Robotics-1058509204012017/',
    },
    {
      id: 5,
      period: '2023 – Present',
      role: 'CEO & Full-Stack Developer',
      company: 'StyleBuzzBD',
      type: 'Founder',
      description:
        'Founded and lead StyleBuzzBD as CEO while hands-on architecting the full-stack commerce platform. Directing product vision, team operations, and technical execution to scale a modern fashion-tech brand in Bangladesh.',
      highlights: [
        'Founded and scaled StyleBuzzBD from initial concept to a live fashion-tech platform',
        'Architected the end-to-end platform with a React frontend and Django backend',
        'Leading product strategy, brand direction, and commercial growth as CEO',
        'Managing a cross-functional team across engineering, design, and digital marketing',
      ],
      stack: ['React', 'Next.js', 'Django', 'PostgreSQL', 'Tailwind CSS', 'Python', 'Stripe'],
      tone: 'var(--c-5)',
    },
    {
      id: 1,
      period: '2024 – Present',
      role: 'Python Backend & AI Developer',
      company: 'SoftwareBari',
      type: 'Full-time',
      description:
        'Architecting intelligent Python/Django backend services and integrating production AI/ML pipelines. Leading technical design decisions and deploying scalable, low-latency applications for enterprise clients.',
      highlights: [
        'Designed AI-powered REST APIs serving 10K+ daily requests with sub-100ms response times',
        'Integrated frontier LLMs (GPT-4, Claude) into live web applications with real-time token streaming',
        'Built end-to-end ML pipelines with TensorFlow and PyTorch, deployed via Docker and CI/CD',
        'Led backend architecture across 5+ client engagements from technical scoping to production launch',
      ],
      stack: ['Python', 'Django', 'FastAPI', 'TensorFlow', 'Docker', 'PostgreSQL', 'Redis'],
      tone: 'var(--c-3)',
    },
    {
      id: 2,
      period: 'Nov 2021 – May 2023',
      role: 'Python Backend Developer',
      company: 'Automation Solutionz',
      type: 'Full-time',
      description:
        'Developed and maintained production Python/Django applications, REST APIs, and workflow automation engines. Partnered closely with frontend engineers to ship reliable, end-to-end client platforms.',
      highlights: [
        'Built and maintained 15+ Django REST API platforms across multiple industry verticals',
        'Automated core business workflows, cutting manual operational overhead by 60%',
        'Integrated Stripe and SSLCommerz payment gateways alongside 10+ third-party APIs',
        'Optimized complex PostgreSQL queries, reducing average API latency by 40%',
      ],
      stack: ['Python', 'Django', 'REST API', 'Celery', 'Redis', 'MySQL', 'Nginx'],
      tone: 'var(--c-6)',
    },
    {
      id: 3,
      period: 'May 2021 – Oct 2021',
      role: 'Full-Stack Developer',
      company: 'DevHub Tech',
      type: 'Full-time',
      description:
        'Delivered full-stack web applications from UI architecture to server deployment using React and Python/Django, shipping responsive products inside a fast-moving agile team.',
      highlights: [
        'Delivered 8+ full-stack web applications end-to-end on aggressive release schedules',
        'Implemented responsive, accessible interfaces using React.js and Tailwind CSS',
        'Built RESTful backend endpoints and integrated them seamlessly with React clients',
        'Contributed to daily agile standups, sprint planning, and engineering code reviews',
      ],
      stack: ['React', 'Python', 'Django', 'HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
      tone: 'var(--c-2)',
    },
    {
      id: 4,
      period: '2021 – Present',
      role: 'Freelance AI/ML Consultant',
      company: 'Freelancer.com',
      type: 'Freelance',
      description:
        'Delivering specialized AI/ML engineering and technical consulting to international clients across 10+ countries — building custom NLP pipelines, computer vision tools, and RAG-powered web applications.',
      highlights: [
        'Completed 30+ international client engagements with consistent 5-star ratings',
        'Built custom NLP pipelines for sentiment analysis, document classification, and summarization',
        'Developed OpenCV computer vision workflows for automated defect detection and recognition',
        'Engineered LLM chatbots and RAG knowledge assistants for enterprise teams',
      ],
      stack: ['Python', 'TensorFlow', 'PyTorch', 'LangChain', 'NLP', 'OpenCV', 'Scikit-learn'],
      tone: 'var(--c-4)',
    },
  ],
  education: [
    {
      period: '2021–2024',
      degree: "Master's Degree",
      field: 'Computer Science & Engineering',
      institution: 'Southwest Petroleum University',
      desc: 'Focused on Machine Learning, Deep Learning, and Advanced Algorithms, completing a graduate thesis on applied NLP.',
      tone: 'var(--c-1)',
    },
    {
      period: '2017–2021',
      degree: "Bachelor's Degree",
      field: 'Computer Science & Engineering',
      institution: 'Southwest Petroleum University',
      desc: 'Core foundation in computer science fundamentals, data structures, algorithms, software engineering, and distributed web systems.',
      tone: 'var(--c-2)',
    },
    {
      period: '2013–2015',
      degree: 'Higher Secondary (HSC)',
      field: 'Science',
      institution: 'Jahangirnagar University School & College',
      desc: 'Higher secondary studies concentrated in Science, Mathematics, and Physics.',
      tone: 'var(--c-3)',
    },
    {
      period: '2003–2013',
      degree: 'Secondary School (SSC)',
      field: 'Science',
      institution: 'Radio Colony Model School & College',
      desc: 'Completed secondary education with distinction, building a strong foundation in Science, Mathematics, and Bengali literature.',
      tone: 'var(--c-5)',
    },
  ],
  certifications: [
    { name: 'Machine Learning Specialization', issuer: 'Coursera / Stanford', year: '2023' },
    { name: 'Deep Learning Specialization', issuer: 'deeplearning.ai', year: '2023' },
    { name: 'Python for Data Science', issuer: 'IBM / Coursera', year: '2022' },
    { name: 'AWS Cloud Fundamentals', issuer: 'Amazon Web Services', year: '2022' },
  ],
  educationStats: [
    { value: '7+', label: 'Years Study' },
    { value: '4', label: 'Institutions' },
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
    { title: 'Distributed System Design', desc: '100K+ RPS Gateways, Queues & Caching' },
    { title: 'Agentic AI Orchestration', desc: 'Supervisor DAGs, Cyclic State Graphs' },
    { title: 'Hybrid RAG Architecture', desc: 'BM25 + Dense Vector + Cross-Encoder' },
    { title: 'Resilient LLM Gateways', desc: 'Multi-Provider Failover & Semantic Cache' },
    { title: 'AI Evals & CI/CD Gates', desc: 'Ragas, LLM-as-a-Judge, Regression' },
    { title: 'Guardrails & Zero-Trust', desc: 'Injection Defense, RBAC, PII Shield' },
  ],
}
