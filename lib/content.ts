// Every fact here comes from the master resume. Nothing is invented.
export const PROFILE = {
  name: "Rohan Bhutani",
  role: "Software Engineer",
  focus: "Backend Systems, Data & Applied ML",
  location: "Dehradun, India",
  email: "bhutanirohan13@gmail.com",
  github: "https://github.com/ROHAN-BHUTANI",
  linkedin: "https://www.linkedin.com/in/rohan-bhutani-149030319",
  summary:
    "Computer Science undergraduate (2027 graduate) and current backend SDE intern at Interview Kickstart. I ship tested, observable back-end and data systems in Go and Python: a Raft-replicated key-value store with fault-injection tests, a policy-gated AI-agent backend, and a multilingual clinical-triage pipeline.",
};

export const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "writing", label: "Writing" },
  { id: "contact", label: "Contact" },
];

export const STATS = [
  { value: 9.18, decimals: 2, suffix: "/10", label: "CGPA, B.Tech CSE" },
  { value: 32, decimals: 0, suffix: "", label: "pytest tests in Recoup" },
  { value: 13, decimals: 0, suffix: "+", label: "datasets unified in MediTriageAI" },
  { value: 11, decimals: 0, suffix: "+", label: "REST APIs at Code for Good" },
];

export const EXPERIENCE = [
  {
    org: "Interview Kickstart",
    role: "Software Development Engineer Intern (Backend)",
    when: "15 Dec 2026 to Present",
    current: true,
    points: [
      "Optimizing the API behind the learner coding-problem page (baseline response time about 11.7 s). The pull request is raised and has passed QA review; production release is pending.",
      "Working with other developers on a new React learner portal (LMS) that replaces the Django-based LMS.",
    ],
  },
  {
    org: "JPMorganChase, Code for Good",
    role: "Backend Developer, cross-campus team",
    when: "June 2025, Mumbai",
    badge: "Finalist: one of about 180 from 60,000+ applicants",
    points: [
      "Built and integrated 11+ REST APIs and a tracker data model on Flask and MongoDB Atlas, connecting a nonprofit tracker end to end with a Telegram bot.",
    ],
  },
  {
    org: "AICTE / Shell India Markets / Edunet Skills4Future",
    role: "AI & Data Analytics Internship",
    when: "25 Aug to 25 Sep 2025, remote",
    points: [],
  },
  {
    org: "PwC Advisory Launchpad",
    role: "Selected participant, Cloud Engineering track",
    when: "2026",
    points: [],
  },
];

export const PROJECTS = [
  {
    title: "Replicated TTL Key-Value Store",
    tag: "Go · Raft",
    featured: true,
    stack: ["Go", "hashicorp/raft", "BoltDB", "net/http", "Docker Compose", "GitHub Actions"],
    points: [
      "Concurrency-safe key-value REST service (19 tests under the race detector), extended into a 3-node Raft cluster with snapshots, leader redirect and linearizable reads. A design note records what it does and does not guarantee.",
      "Fault-injection tests (leader kill, follower partition, isolated leader, full and rolling restarts, snapshot catch-up) assert that no acknowledged write is lost and all replicas converge; green under the race detector on 3 consecutive runs.",
      "Laptop benchmark (local, fsync per commit): 3-node quorum writes ran at 840 to 1168 ops/s (p50 10.6 to 14.1 ms, 16 clients) against 2.0k to 2.4k ops/s for 1 node, which quantifies the cost of replication. One earlier, much slower pass is reported in the README.",
      "CI runs gofmt, vet, race tests and a Docker build. Documented limits: no auth or TLS, static membership, no power-loss testing.",
    ],
    note: "The Raft replication work lives on the feat/raft-replication branch.",
    links: [
      { label: "Repository", href: "https://github.com/ROHAN-BHUTANI/ttl-kv-service" },
      { label: "Raft branch", href: "https://github.com/ROHAN-BHUTANI/ttl-kv-service/tree/feat/raft-replication" },
    ],
  },
  {
    title: "Recoup: Payment-Recovery AI Agent",
    tag: "Razorpay AI Buildathon",
    stack: ["Python", "FastAPI", "SQLAlchemy", "pytest", "Next.js"],
    points: [
      "An AI agent proposes actions and a deterministic policy engine alone approves them. Malformed AI output is escalated, never executed (synthetic data).",
      "A state machine blocks illegal case transitions; typed tools and an audit-event logger keep every action traceable. Verified with 32 pytest tests.",
    ],
    links: [{ label: "Repository", href: "https://github.com/ROHAN-BHUTANI/recoup" }],
  },
  {
    title: "MediTriageAI Data Engine",
    tag: "Research, ongoing",
    stack: ["Python", "PyTorch", "XLM-RoBERTa", "FastAPI", "Docker"],
    points: [
      "Unified 13+ medical datasets under one routing and severity schema for a dual-head model (13-class routing, 5-tier severity) across English, Hindi and Hinglish.",
      "Protected evaluation integrity with deduplication, leakage-aware preprocessing and audits of problem labels such as circular severity labels. Served via a Dockerized FastAPI endpoint with a rule-based safety layer.",
    ],
  },
  {
    title: "AIDRoute: Emergency Routing",
    tag: "Prototype",
    stack: ["Flask", "NetworkX", "Gemini", "Next.js", "React", "TypeScript", "Leaflet"],
    points: [
      "Emergency-routing prototype: a Flask and NetworkX engine scores routes by combining distance, traffic and disaster impact, then picks a hospital and gives an ETA and risk level.",
      "A disaster simulation (flood, fire, accident) blocks roads and triggers re-routing. Gemini writes the explanation for each decision, with a deterministic fallback so it also runs without an API key.",
      "Next.js and Leaflet dashboard showing the routes on a map.",
    ],
    links: [{ label: "Repository", href: "https://github.com/ROHAN-BHUTANI/AIDROUTE-emergency-routing" }],
  },
  {
    title: "Neural Nexus 2.0",
    tag: "1st place, team",
    stack: ["Brain MRI", "Decision support"],
    points: ["Brain-MRI decision-support prototype built with a team that took 1st place."],
  },
];

export const SKILLS = [
  { label: "Languages", items: ["Python", "Go", "C++", "Java", "JavaScript", "TypeScript", "SQL"] },
  {
    label: "Back end and data",
    items: ["REST APIs", "FastAPI", "Flask", "SQLAlchemy", "MongoDB", "Concurrency", "Raft replication", "Data modelling", "Deduplication and leakage auditing"],
  },
  { label: "AI / ML", items: ["PyTorch", "XLM-RoBERTa fine-tuning and serving", "Agent tool-use with policy guardrails"] },
  {
    label: "Testing and delivery",
    items: ["Go race detector and benchmarks", "Fault injection", "pytest", "GitHub Actions CI", "Docker", "Git"],
  },
  { label: "Fundamentals", items: ["Data structures and algorithms (C++)", "Operating systems", "DBMS", "Computer networks"] },
];

export const CERTS = [
  "AWS Cloud Quest: Cloud Practitioner (2025)",
  "SAP Certified Associate, Business Data Cloud (2026)",
  "PwC GenAI (97/100)",
];

export const EDUCATION = {
  school: "Graphic Era (Deemed to be University), Dehradun",
  degree: "B.Tech, Computer Science & Engineering",
  when: "2023 to 2027 (expected)",
  cgpa: "CGPA 9.18/10",
};

export const BOOK = {
  title: "Ink and Silence",
  kind: "Poetry collection",
  blurb: "A poetry collection by Rohan Bhutani, co-written with Shruti Sharma, published on Amazon Kindle.",
};

export const VOICE_SCRIPT =
  "Hi, I'm Rohan Bhutani, a computer science undergraduate graduating in 2027, and currently a backend software development intern at Interview Kickstart. I build back-end and data systems in Go and Python. My projects include a Raft-replicated key-value store with fault-injection tests, a payment-recovery AI agent where a deterministic policy engine approves every action, and a multilingual clinical-triage pipeline built on more than thirteen datasets. I was a JPMorganChase Code for Good finalist, and my team won first place at Neural Nexus 2.0. Thanks for stopping by. You can reach me by email, GitHub or LinkedIn.";
