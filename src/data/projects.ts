export const projects = [
  {
    id: 'insafe-ai',
    title: 'Insafe AI',
    tagline: 'Answers a shop\'s customers day and night, and writes down their orders',
    category: 'Agentic AI',
    year: '2026',
    description: 'A sales assistant for small shops in Bangladesh. It answers on Messenger, Instagram and WhatsApp in Bangla and English, checks every price against the shop\'s own list, and turns the conversation into an order.',
    longDescription: `Many small shops in Bangladesh sell through chat. People see a photo, ask about price, size and delivery, and order by sending their name, phone number and address. The owner types the same answers all day, and a question that comes at midnight waits until the morning. By then the customer may have bought somewhere else.

Insafe AI takes over that conversation. The owner writes down prices and rules once. From then on, the assistant answers in the chats that the shop already has, in Bangla, English or Banglish (Bangla in Latin letters), sends the photo of the product, and writes down the order.

## From a question to a parcel

\`\`\`mermaid
---
title: The customer only sees a chat. Everything else happens in between.
---
flowchart TB
  Q([A customer writes]) --> U[Text, photo or<br>voice message]
  U --> L[The shop's own<br>prices and rules]
  L --> P{{Is every price<br>in the answer right?}}
  P -->|no| X[That answer<br>is not used]
  P -->|yes| A[Answer with photo]
  A --> N[Name, phone<br>and address]
  N --> O[Order]
  O --> C([Courier])
\`\`\`

## Why a shop can rely on it

**The model doesn't decide about money.** A language model writes a wrong price just as fluently as a right one. So every price in an answer is compared with the shop's list before it is sent. If one doesn't match, that answer isn't used. A discount is only given when somebody asks for it, and never more than the owner allows.

**Many answers don't need a model at all.** If the price list already has the answer, it is sent without asking one, which is faster and costs less. On the [front page](https://insafe.cloud/) you can watch a whole order being taken this way, and see how long it took.

**Some conversations need a person.** An angry customer gets a calm answer, and then the conversation waits for the owner under "Needs you", with a notification on their phone. The owner can also step in at any time, or switch the assistant off for a single customer.

## After the order

Taking the order is only the beginning of a shop's work, so the app does the rest as well. Order Guard looks at the phone number first, and an order that looks fake waits for the owner. The others are booked with Steadfast or Pathao with one press. The stock goes down by itself, and every order shows what it really earned after cost and discount.

## Try it

The [demo shop](https://insafe.cloud/demo) needs no account. It is a made-up shop with a month of chats, orders and parcels, and nobody else sees what you change in it. Write to it as a customer, and watch your order arrive on the other side.`,
    tech: ['Next.js', 'React', 'Tailwind CSS', 'Supabase', 'Groq', 'Messenger', 'Instagram', 'WhatsApp'],
    image: '',
    gallery: [],
    github: '',
    live: 'https://insafe.cloud/',
    featured: true,
    stats: [
      { label: 'Answers in', value: 'Bangla, English, Banglish' },
      { label: 'Couriers', value: 'Steadfast, Pathao' },
    ],
    highlights: [
      'Answers on Messenger, Instagram and WhatsApp from a single price list',
      'Understands photos, voice messages and "what do you have for 1,000 taka?"',
      'Comes with six sales agents, from friendly to formal, and lets a shop make its own',
      'Shows who is about to buy, and follows up when somebody stops halfway',
      'Imports products from Excel, WooCommerce, Shopify, a Google Sheet or the phone\'s camera',
      'Gives every shop a page of its own, for people who would rather not chat',
      'Works in Bangla and English, by day and at night',
    ],
  },
  {
    id: 'mh-shop',
    title: 'MH SHOP',
    tagline: 'An online shop for phones, laptops and gadgets in Bangladesh',
    category: 'Full-Stack',
    year: '2026',
    description: 'New and pre-owned devices, from the first search to the parcel at the door. Every colour, storage size and version has its own price, and customers pay in cash on delivery or online.',
    longDescription: `Buying a phone takes more thought than buying a T-shirt. One model comes in several colours, storage sizes and regional versions, each with a price of its own. People compare for days before they spend that much, and many want to pay only when the parcel is in their hands.

MH SHOP is built for that way of buying: new and pre-owned phones, laptops and gadgets, delivered anywhere in Bangladesh or collected from the showroom in Dhaka.

## How an order is made

\`\`\`mermaid
---
title: The choice comes first. An account is only needed at the checkout.
---
flowchart TB
  S([Search, category<br>or offer]) --> P[Product page]
  P --> V[Colour, storage<br>and version]
  V --> E[The price of<br>exactly this one]
  E --> H{{How to pay?}}
  H -->|at the door| N[Order number]
  H -->|online| O[SSLCommerz]
  O --> N
  N --> T([Follow the parcel])
\`\`\`

## Made for a careful decision

**One page for all versions.** Colour, storage and version are chosen on the product page. The price changes with each choice, and every option says what it adds or takes off, so nobody has to open five pages to compare five prices.

**Side by side.** Up to three products can be put next to each other to see where they differ.

**Not in the shop? Ask for it.** A name, a link or a photo is enough. The shop asks its suppliers and calls back with a price, and the customer decides.

**Where is my order?** Customers find it in their account, with an invoice to print. Without signing in, the order number and phone number are enough.

## How it is built

The shop is a Next.js app with a Django API behind it. Pages are prepared in advance and refreshed in the background, so they open quickly even while the catalogue changes. Each product also has structured data, which lets search engines show its price and stock. Pictures are kept in Supabase Storage.

On a phone, the main pages move into a bar at the bottom, within reach of the thumb.`,
    tech: ['Next.js', 'React', 'Tailwind CSS', 'Django', 'Supabase Storage', 'SSLCommerz'],
    image: '',
    gallery: [],
    github: '',
    live: 'https://eco.insafe.cloud/',
    featured: true,
    stats: [
      { label: 'Payment', value: 'On delivery or online' },
      { label: 'Delivery', value: 'All of Bangladesh' },
    ],
    highlights: [
      'Colour, storage and version with their own prices on a single page',
      'Search, categories, brands and offers',
      'Up to three products side by side',
      'Cash on delivery, or online payment with SSLCommerz',
      'Requests for products that are not in the shop, also with a photo',
      'Orders that can be followed with their number',
      'Saved products, customer accounts and questions on WhatsApp',
      'A bar at the bottom on phones, and a night mode',
    ],
  },
  {
    id: 'multi-agent-orchestrator',
    title: 'Enterprise Multi-Agent Orchestrator',
    tagline: 'A supervisor plans, specialists do the work, and every result is checked',
    category: 'Agentic AI',
    year: '2026',
    description: 'One AI agent with every tool soon loses track. Here a supervisor splits a request among specialists for documents, databases and APIs, and checks what comes back. Whatever changes data waits for a person.',
    longDescription: `Some questions need more than one source. "Which customers does the new contract affect, and what do they still owe us?" needs the contracts and a database, and perhaps an email at the end. Give all of this to a single agent, and every document, table and tool description ends up in one long context. The longer it gets, the more often the agent picks the wrong tool.

This system works the way a team does. A supervisor makes the plan, each specialist sees only its own part of the work, and only the results travel back.

## How a request moves through it

\`\`\`mermaid
---
title: Two questions stand between the work and the answer
---
flowchart TB
  Q([Request]) --> S[Supervisor<br>makes a plan]
  S --> D[Documents]
  S --> B[SQL]
  S --> P[APIs]
  D --> V{{Is the result<br>complete and valid?}}
  B --> V
  P --> V
  V -->|no| S
  V -->|yes| C{{Does it change<br>something?}}
  C -->|yes| H[A person approves]
  C -->|no| A([Answer])
  H --> A
\`\`\`

## What makes it dependable

**Every step has a fixed shape.** Tool calls and results are Pydantic models. When the model leaves out a field or invents one, the call isn't carried out. The agent gets the exact error and corrects itself.

**It can stop and go on.** LangGraph saves the state after each step. A run survives a restart of the server, and it can wait for an approval without keeping anything busy.

**Doing it twice does no harm.** A step that is repeated after a timeout could send the same email again. So each action has its own key, and a second attempt is recognised.

**Every step can be followed.** Langfuse shows each one with its time and tokens, and the browser shows the progress live.

I explain these decisions in [Multi-agent systems in production](/blog/production-multi-agent-orchestration), [Reliable tool calling](/blog/reliable-tool-calling-agents) and [Observability for AI agents](/blog/observability-and-distributed-tracing-for-agents).`,
    tech: ['Python', 'LangGraph', 'Pydantic', 'FastAPI', 'Redis Streams', 'Celery', 'Langfuse', 'Docker'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: true,
    stats: [],
    highlights: [
      'Supervisor and specialists as a LangGraph graph, saved after each step',
      'Document search, SQL in a sandbox, and API calls as separate agents',
      'Tool calls that are checked with Pydantic and corrected by the agent itself',
      'Approval by a person before anything privileged',
      'Background work with Redis Streams and Celery',
      'A limit on the tokens of each task',
      'Live progress in the browser, and every step in Langfuse',
    ],
  },
  {
    id: 'hybrid-rag-knowledge-mesh',
    title: 'Distributed Hybrid RAG & Rerank Mesh',
    tagline: 'Searches by meaning and by exact words, and shows where each answer comes from',
    category: 'RAG & LLM',
    year: '2026',
    description: 'Company documents as a source for a language model. Two searches run at the same time, a second model picks the best passages, and the answer names its source next to each statement.',
    longDescription: `Search by meaning finds the refund rules when somebody asks "how do I get my money back?". It fails on \`E-4012\` or a part number, because there is no meaning to compare. Search by words has the opposite problem. People at work ask both kinds of questions, and they need to know which document an answer comes from.

So this system runs both searches, lets a second model judge what they found, and puts the source next to each statement.

## From a question to an answer

\`\`\`mermaid
---
title: Wide at the beginning, strict at the end
---
flowchart TB
  Q([Question]) --> W[Asked in<br>several ways]
  W --> F[Only documents this<br>person may see]
  F --> V[By meaning]
  F --> K[By exact words]
  V --> M{{One list,<br>merged by rank}}
  K --> M
  M --> R[Reranker picks<br>the best]
  R --> P[Their whole<br>sections]
  P --> A([Answer with sources])
\`\`\`

## The decisions behind it

**Two searches, one list.** Qdrant compares meaning, BM25 compares words. Their scores have nothing to do with each other, so Reciprocal Rank Fusion looks only at the ranks: what is near the top of both lists wins.

**A slower and better judge at the end.** The first searches have to be fast, so they are rough. A cross-encoder then reads the question together with each of the best passages, and moves those that really answer it to the top.

**Small pieces to find, whole sections to read.** Short passages are easier to find, but a model needs the text around them. So each match brings its whole section with it.

**Permissions come first.** Documents that a person may not open are left out before the search, not hidden afterwards.

**Every change has to prove itself.** A fixed set of questions with known answers runs through Ragas. If the answers stray from their sources, the change doesn't go online.

The long version is in [Two searches beat one](/blog/hybrid-rag-runs-both-and-combines-the-results), [Hybrid retrieval for production RAG](/blog/advanced-hybrid-rag-retrieval) and [How to evaluate an LLM application](/blog/ai-evaluation-frameworks-and-ragas). For code that you can run yourself, see [Multiple RAG Architectures](/projects/multiple-rag-architectures).`,
    tech: ['Python', 'Qdrant', 'BM25', 'Cohere Rerank', 'FastAPI', 'OpenAI', 'Ragas', 'PostgreSQL'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: true,
    stats: [],
    highlights: [
      'Search by meaning with Qdrant and by words with BM25, at the same time',
      'Results merged with Reciprocal Rank Fusion, then sorted by Cohere Rerank',
      'Several wordings of each question, so that one bad phrase does not spoil the search',
      'Whole sections for the model instead of single sentences',
      'Filters for permissions and for details of a document',
      'New and changed documents one by one, without duplicates',
      'Answers tested with Ragas before a change goes online',
    ],
  },
  {
    id: 'resilient-llm-gateway',
    title: 'Distributed LLM Gateway & System Design',
    tagline: 'One address for every language model, with limits, a cache and a plan for outages',
    category: 'System Design',
    year: '2026',
    description: 'Stands between a company\'s services and OpenAI, Claude or its own models. It holds each team to its limit, answers repeated questions from a cache, moves on when a provider fails, and keeps private data inside.',
    longDescription: `When every service talks to a language model on its own, each of them needs keys, retries, limits and a way to count what it spends. And when the provider has a bad day, all of them have one. A gateway solves this once and in one place. The services know a single address, and what is behind it can change.

## What happens to a request

\`\`\`mermaid
---
title: The expensive part, the model, comes last
---
flowchart TB
  Q([Request]) --> L{{Within the<br>team's limit?}}
  L -->|no| W([Try again later])
  L -->|yes| G[Stop attacks,<br>mask private data]
  G --> C{{Asked before?}}
  C -->|yes| S([Stored answer])
  C -->|no| H{{Is the provider<br>healthy?}}
  H -->|yes| M[Model answers]
  H -->|no| N[Next provider]
  N --> M
  M --> A([Checked and counted])
\`\`\`

## The decisions behind it

**Limits that hold across servers.** Each team's counter is kept in Redis, and a small script checks and changes it in a single step. Two servers can't both give away the last slot.

**A provider that fails is left alone.** After several errors in a row, a circuit breaker sends the requests to the next provider. Now and then, a single request tests whether the first one works again.

**The same question is paid for once.** The cache compares meaning, not letters. "When are you open?" and "What are your opening hours?" get the same stored answer.

**Nothing private leaves.** Names, numbers and addresses are masked before a request reaches a provider, and attempts to hijack the model are stopped here. The answer is checked again on its way back.

I wrote more about this in [One gateway for every LLM provider](/blog/provider-agnostic-llm-gateways) and [Guardrails for LLM applications](/blog/enterprise-guardrails-and-jailbreak-defense).`,
    tech: ['Python', 'FastAPI', 'LiteLLM', 'vLLM', 'Redis', 'NeMo Guardrails', 'Nginx', 'OpenTelemetry'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: true,
    stats: [],
    highlights: [
      'One API for OpenAI, Claude, AWS Bedrock and models on vLLM',
      'Limits for each team in Redis, shared by all servers',
      'A cache that recognises a question in other words',
      'An automatic switch to another provider when one fails',
      'Protection against prompt injection, and masked personal data, with NeMo Guardrails',
      'Response times and costs of each team in Prometheus and Grafana',
    ],
  },
  {
    id: 'multiple-rag-architectures',
    title: 'Multiple RAG Architectures',
    tagline: 'Nine retrieval-augmented generation architectures behind one Django API',
    category: 'RAG & LLM',
    year: '2026',
    description: 'Nine retrieval-augmented generation architectures behind one Django API. Naive, Advanced, Modular, Agentic, Graph, Corrective, Self, Adaptive and Multimodal RAG, each built as its own LangGraph graph and all sharing the same documents, tools and tests.',
    longDescription: '',
    tech: ['Python', 'Django', 'django-bolt', 'LangGraph', 'LangChain', 'Chroma'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552/Multiple-RAG-architecture',
    live: '',
    featured: true,
    stats: [
      { label: 'Architectures', value: '9' },
      { label: 'Tested use cases', value: '31' },
      { label: 'Tests', value: '299' },
    ],
    highlights: [],
  },
  {
    id: 'brain-tumor-detection',
    title: 'Brain Tumor Detection System',
    tagline: 'A U-Net that outlines lower-grade glioma in MRI, pixel by pixel',
    category: 'AI/ML',
    year: '2024',
    description: 'Outlining a brain tumor on an MRI scan is slow, careful work that has to be repeated slice after slice. This master\'s thesis project trains a U-Net, a convolutional neural network designed for medical images, to draw that outline automatically.',
    longDescription: '',
    tech: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'pandas', 'scikit-learn', 'Matplotlib'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552/BrainTumorDetectionSystem_Machine_Learning_Deep_Learning',
    live: '',
    featured: true,
    stats: [
      { label: 'MRI slices', value: '3,929' },
      { label: 'Patients', value: '110' },
      { label: 'Parameters', value: '14.9M' },
    ],
    highlights: [],
  },
  {
    id: 'book-recommendation-system',
    title: 'Book Recommendation System',
    tagline: 'Pick a book you like, and get four more that readers rated in a similar way',
    category: 'AI/ML',
    year: '2023',
    description: 'Pick a book you like, and this project suggests four more that readers rated in a similar way. It learns only from reader ratings, and never looks at genre, author or description.',
    longDescription: '',
    tech: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'Jupyter'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552/Book_Recommendations_System_Machine_Learning',
    live: '',
    featured: true,
    stats: [
      { label: 'Ratings', value: '1,149,780' },
      { label: 'Books compared', value: '706' },
      { label: 'Active readers', value: '810' },
    ],
    highlights: [],
  },
  {
    id: 'studybuddy',
    title: 'StudyBuddy',
    tagline: 'Study rooms by topic, where people learn together',
    category: 'Full-Stack',
    year: '2021',
    description: 'A Django web app where people open study rooms by topic, work through problems together, and find others who are learning the same thing.',
    longDescription: '',
    tech: ['Python', 'Django', 'SQLite', 'HTML', 'CSS', 'JavaScript'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552/studdybuddy',
    live: '',
    featured: true,
    stats: [
      { label: 'Layout', value: 'Computer and phone' },
      { label: 'Database', value: 'SQLite' },
    ],
    highlights: [],
  },
  {
    id: 'seller-admin-panel',
    title: 'Seller Website Admin Panel System',
    tagline: 'Orders, customers and products in one Django dashboard',
    category: 'Full-Stack',
    year: '2020',
    description: 'A Django web app for running a small shop\'s orders. Admins track orders, customers and products in one place. Customers get their own login, where they can follow their orders and keep their profile up to date.',
    longDescription: '',
    tech: ['Python', 'Django', 'Bootstrap', 'JavaScript', 'SQLite'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552/Seller-Website-Admin-Panel-System',
    live: '',
    featured: true,
    stats: [
      { label: 'Roles', value: 'Admin and customer' },
      { label: 'Database', value: 'SQLite' },
    ],
    highlights: [],
  },
  {
    id: 'ecommerce-platform',
    title: 'AI-Powered E-Commerce Platform',
    tagline: 'An online shop that suggests what a customer may like next',
    category: 'Full-Stack',
    year: '2024',
    description: 'A complete shop with suggestions for each customer. The stock on every open page is live, payments go through Stripe or SSLCommerz, and the owner sees sales and a forecast.',
    longDescription: `A large catalogue has a simple problem: most of it is never seen. A search only helps people who know what they want. This shop looks at what somebody views and buys, and shows a small selection that fits.

## How it finds suggestions

\`\`\`mermaid
---
title: Two ways to guess what fits, because each of them has a gap
---
flowchart TB
  A([Views and orders]) --> S[What similar<br>customers bought]
  A --> L[What resembles<br>these products]
  S --> M{{One list for<br>this customer}}
  L --> M
  M --> P([Suggestions<br>in the shop])
\`\`\`

Comparing customers leads to surprises, but it knows nothing about a product that nobody has bought yet. Comparing the products themselves works from the first day, but it only finds more of the same. Together they make up for each other.

## Behind the shop window

**The stock is live.** A sale or a delivery reaches every open page through a WebSocket, so nobody fills the cart with something that has just gone.

**Slow work happens in the background.** Celery takes care of it, and Redis keeps frequent answers ready. The pages stay quick when many people come at once.

**The owner sees more than a list.** The dashboard shows sales over time, groups of customers, and a forecast of what will be needed next.

**The same setup everywhere.** Docker Compose starts the shop on a laptop just as it does on the server, with Nginx in front.

For suggestions with public code and data, see my [Book Recommendation System](/projects/book-recommendation-system). A newer shop is online: [MH SHOP](/projects/mh-shop).`,
    tech: ['Django', 'React', 'PostgreSQL', 'Redis', 'Celery', 'Stripe', 'Docker', 'Nginx'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: true,
    stats: [
      { label: 'Payment', value: 'Stripe, SSLCommerz' },
    ],
    highlights: [
      'Suggestions from behaviour and from the products themselves',
      'Live stock through WebSockets',
      'Payment with Stripe and SSLCommerz',
      'A dashboard with sales, customer groups and a forecast',
      'Background jobs with Celery and Redis',
      'Docker Compose and Nginx on the server',
    ],
  },
  {
    id: 'library-management',
    title: 'Smart Library Management System',
    tagline: 'Lending, returns and late fees for a library, with a scanner instead of a register',
    category: 'Full-Stack',
    year: '2023',
    description: 'The front desk of a library. Books go out and come back with a scan, late fees are worked out by themselves, and members see online what they have borrowed.',
    longDescription: `With a paper register, every question in a library means a search. Who has this book? When is it due? What does the member owe? Here a scan answers all three, and the system does the arithmetic that nobody likes.

## A book goes out and comes back

\`\`\`mermaid
---
title: The librarian scans twice. The dates and the fee are worked out.
---
flowchart TB
  A([Scan the book]) --> B[Lent to a member,<br>with a due date]
  B --> C[Scan it again when<br>it comes back]
  C --> D{{In time?}}
  D -->|yes| F([Free for the<br>next reader])
  D -->|no| E[The fee is worked<br>out and sent by email]
  E --> F
\`\`\`

## Made for three places

**At the desk.** The pages work on a tablet next to the scanner. A new book is added by its ISBN, and its details come from a catalogue.

**At home.** Members sign in and see what they have borrowed, now and before.

**In the office.** Charts show which titles are asked for and how lending changes over time. Reports come as PDF, ready to print.`,
    tech: ['Python', 'Django', 'PostgreSQL', 'Bootstrap', 'JavaScript', 'Chart.js', 'jQuery'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: true,
    stats: [
      { label: 'Used on', value: 'Computer and tablet' },
    ],
    highlights: [
      'Lending and returning with a barcode scanner',
      'Late fees and emails that are worked out and sent by themselves',
      'New books by their ISBN',
      'A page for each member, with everything they have borrowed',
      'Charts of lending, popular titles and members',
      'Reports as PDF',
    ],
  },
  {
    id: 'nlp-sentiment-api',
    title: 'Multilingual Sentiment Analysis API',
    tagline: 'Tells how a text is meant, in twelve languages',
    category: 'AI/ML',
    year: '2024',
    description: 'Is this review happy or angry? The API reads a text in its own language, without translating it first, and also finds its topic, the names in it and its keywords.',
    longDescription: `Reviews, comments and support tickets come in whatever language people speak. The usual way is to translate everything into English first, and that is where the tone gets lost. A multilingual model reads the original, so one service covers all of them.

## What happens to a text

\`\`\`mermaid
---
title: No text is read twice
---
flowchart TB
  T([Text]) --> C{{Seen before?}}
  C -->|yes| S[Stored result]
  C -->|no| B[Collected with<br>other texts]
  B --> M[XLM-RoBERTa reads<br>them together]
  M --> R([Result])
  S --> R
\`\`\`

## The decisions behind it

**Together is faster.** A few texts take a model hardly longer than one. So texts that arrive at the same moment are collected and read in one go.

**Take only what you need.** Mood, topic, names and keywords are separate endpoints, so nobody waits for results they don't need.

**Ready for other developers.** Each of them gets a key with its own limit. The documentation is generated from the code, so it stays up to date, and every call can be tried in the browser.`,
    tech: ['Python', 'FastAPI', 'Hugging Face', 'PyTorch', 'Docker', 'Redis', 'PostgreSQL'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: false,
    stats: [
      { label: 'Languages', value: '12' },
    ],
    highlights: [
      'The mood of a text in twelve languages, with a fine-tuned XLM-RoBERTa',
      'Topic, names and keywords as separate endpoints',
      'Many texts in one request',
      'Stored results in Redis for texts that come again',
      'A key with its own limit for each developer',
      'Documentation in which every call can be tried',
    ],
  },
  {
    id: 'llm-chatbot-rag',
    title: 'LLM Chatbot with RAG Pipeline',
    tagline: 'Ask your own documents, and see where the answer comes from',
    category: 'AI/ML',
    year: '2024',
    description: 'A chat assistant that knows your contracts, manuals and notes. It looks up the passages that matter, answers while you watch, and names its sources.',
    longDescription: `A language model knows a lot about the world, and nothing about your contracts, manuals or notes. Pasting everything into the prompt doesn't help for long: it gets expensive, and the important line gets lost. This assistant looks up the few passages that matter, and lets the model answer with them.

## Two halves

\`\`\`mermaid
---
title: The left half runs when documents are added, the right half with each question
---
flowchart TB
  subgraph before [Documents]
    D[PDF, CSV<br>or web page] --> P[Short passages]
  end
  subgraph ask [Questions]
    Q([Question]) --> C[Read together with<br>the conversation]
  end
  P --> S[(Pinecone)]
  C --> S
  S --> M[The model answers<br>with what was found]
  M --> A([Answer with sources])
\`\`\`

**Before anybody asks,** documents are cut into short passages, and Pinecone stores what each of them means.

**When somebody asks,** the question is read together with the conversation, so that "and how much is it?" still makes sense. The passages closest to it go to the model. The answer appears word by word, with its sources and how well each of them fits.

**Private or shared.** A collection of documents belongs to one person, or to a whole team.

How to get from a first version to one that people can rely on is in [Building a RAG application with LangChain](/blog/building-rag-applications-with-langchain-production-guide). How an assistant remembers is in [Memory for AI agents](/blog/hierarchical-agent-memory-architectures).`,
    tech: ['Python', 'LangChain', 'OpenAI', 'Pinecone', 'FastAPI', 'React', 'TypeScript'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: false,
    stats: [
      { label: 'Models', value: 'GPT-4, Claude' },
    ],
    highlights: [
      'Reads PDF, CSV and web pages',
      'Remembers the conversation',
      'Answers word by word, without a long wait',
      'Names each source, and how well it fits',
      'Private and shared collections of documents',
    ],
  },
  {
    id: 'task-automation',
    title: 'Visual Workflow Automation Platform',
    tagline: 'Automatic workflows that are drawn instead of programmed',
    category: 'Backend',
    year: '2023',
    description: 'A webhook, a schedule or an API call starts a workflow, each step passes its result on, and a live log shows what happened. Building one takes a canvas and no code.',
    longDescription: `Most automations begin small: copy this order into that table, then send a message. As code, each of them needs somebody who can program, a place to run, and a way to find out why it stopped last night. Here they are drawn on a canvas, and the platform takes care of the rest.

## How a workflow runs

\`\`\`mermaid
---
title: Each step goes back through the queue, so none of them gets lost
---
flowchart TB
  T([Webhook, schedule<br>or API call]) --> Q[Queue]
  Q --> W[A worker does<br>one step]
  W --> L[Written to the log]
  L --> N{{Another step?}}
  N -->|yes| Q
  N -->|no| D([Done])
\`\`\`

## The decisions behind it

**Each step stands alone.** It gets the result of the one before and passes its own on. That way a workflow can branch, repeat something for each entry of a list, or change the data in between.

**The queue keeps the work.** Steps wait in Redis until a Celery worker takes them. When there is a lot to do, more workers can be added without changing a single workflow.

**You see what happened.** Every run is logged step by step, and the page shows it live. To find a mistake, you look at the step where it stopped.`,
    tech: ['Django', 'Celery', 'Redis', 'WebSockets', 'React', 'Docker', 'PostgreSQL'],
    image: '',
    gallery: [],
    github: 'https://github.com/mehedihasan555552',
    live: '',
    featured: false,
    stats: [
      { label: 'Starts with', value: 'Webhook, schedule, API' },
    ],
    highlights: [
      'A canvas with branches and loops',
      'Starts on a webhook, a schedule or an API call',
      'Changes data between two steps',
      'A dependable queue with Celery and Redis',
      'A live log of each run',
    ],
  },
]
