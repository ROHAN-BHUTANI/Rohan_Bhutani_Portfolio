// Every fact here comes from the master resume. Nothing is invented.
export const PROFILE = {
  name: "Rohan Bhutani",
  role: "Backend engineering intern | B.Tech CSE 2027",
  focus: "Backend Systems, Data & Applied ML",
  location: "Dehradun, India",
  email: "bhutanirohan13@gmail.com",
  github: "https://github.com/ROHAN-BHUTANI",
  linkedin: "https://www.linkedin.com/in/rohan-bhutani-149030319",
  // Public path of the general resume PDF in /public. null hides the button.
  resume: "/Rohan_Bhutani_Resume.pdf" as string | null,
  resumeNote: "PDF, 76 KB, 1 page",
  summary:
    "Computer Science undergraduate (2027 graduate) and current backend SDE intern at Interview Kickstart. I ship tested, observable back-end and data systems in Go and Python: a Raft-replicated key-value store with fault-injection tests, a policy-gated AI-agent backend, and a multilingual clinical-triage pipeline.",
};

export const NAV = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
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
      "Optimizing the API behind the learner coding-problem page (baseline response time about 11.7 s). The pull request is raised and in QA; production release is pending.",
      "Working with other developers on a new React learner portal (LMS) that replaces the Django-based LMS.",
    ],
  },
  {
    org: "JPMorganChase, Code for Good",
    role: "Backend Developer, cross-campus team",
    when: "June 2025, Mumbai",
    badge: "Finalist",
    points: [
      "Built and integrated 11+ REST APIs and a tracker data model on Flask and MongoDB Atlas, connecting a nonprofit tracker end to end with a Telegram bot.",
    ],
    note: "Code is private (event project), so there is no public link.",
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
    id: "raft",
    access: "Public repo, Raft branch",
    problem: "Keep a key-value store from losing an acknowledged write when a node fails.",
    approach: "3-node Raft cluster on hashicorp/raft and BoltDB, with snapshots, leader redirect and linearizable reads.",
    result: "3-node quorum writes 840 to 1168 ops/s vs 2.0k to 2.4k for 1 node (laptop, local, fsync per commit). Fault-injection tests green under the race detector on 3 consecutive runs.",
    poster: "3-node Raft",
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
    evidence: "On the feat/raft-replication branch run `go test -race ./internal/cluster/`. Fault-injection tests: internal/cluster/cluster_test.go (for example TestKillLeaderNoAckedWriteLost). Benchmark: internal/cluster/bench_test.go. The numbers are from one laptop, local, fsync per commit: relative, not production figures.",
    links: [
      { label: "Raft code (feat/raft-replication branch)", href: "https://github.com/ROHAN-BHUTANI/ttl-kv-service/tree/feat/raft-replication" },
      { label: "Repository (main)", href: "https://github.com/ROHAN-BHUTANI/ttl-kv-service" },
    ],
  },
  {
    id: "recoup",
    access: "Public repo",
    problem: "Stop an AI agent from taking unsafe actions in payment recovery.",
    approach: "The agent proposes; a deterministic policy engine alone approves. Malformed AI output is escalated, never executed.",
    result: "Verified with 32 pytest tests (synthetic data).",
    poster: "32 pytest tests",
    title: "Recoup: Payment-Recovery AI Agent",
    tag: "Razorpay AI Buildathon",
    stack: ["Python", "FastAPI", "SQLAlchemy", "pytest", "Next.js"],
    points: [
      "An AI agent proposes actions and a deterministic policy engine alone approves them. Malformed AI output is escalated, never executed (synthetic data).",
      "A state machine blocks illegal case transitions; typed tools and an audit-event logger keep every action traceable. Verified with 32 pytest tests.",
    ],
    note: "Public code only; no live demo is published yet.",
    evidence: "Run `pytest` in the repository. The tests/ folder has unit, integration and guardrail_adversarial suites.",
    links: [{ label: "Repository", href: "https://github.com/ROHAN-BHUTANI/recoup" }],
  },
  {
    id: "meditriage",
    access: "Public repo, no demo",
    problem: "Many medical datasets with no shared schema and a risk of leaked evaluation data.",
    approach: "Unified 13+ datasets under one routing and severity schema, with deduplication and leakage-aware preprocessing, for a dual-head model.",
    result: "English, Hindi and Hinglish triage served through a Dockerized FastAPI endpoint with a rule-based safety layer (ongoing research).",
    poster: "13+ datasets",
    title: "MediTriageAI Data Engine",
    tag: "Research, ongoing",
    stack: ["Python", "PyTorch", "XLM-RoBERTa", "FastAPI", "Docker"],
    points: [
      "Unified 13+ medical datasets under one routing and severity schema for a dual-head model (13-class routing, 5-tier severity) across English, Hindi and Hinglish.",
      "Protected evaluation integrity with deduplication, leakage-aware preprocessing and audits of problem labels such as circular severity labels. Served via a Dockerized FastAPI endpoint with a rule-based safety layer.",
    ],
    note: "Research prototype: public code, no live demo.",
    evidence: "The deduplication stage is meditriage/builder/stages/deduplicate.py, and the leakage and data-validity review is reports/final_research_audit/03_FEATURE_LEAKAGE_AND_DATA_VALIDITY.md in the repository.",
    links: [{ label: "Repository", href: "https://github.com/ROHAN-BHUTANI/MediTriageAI" }],
  },
  {
    id: "aidroute",
    access: "Live demo, public repo",
    problem: "Pick a sensible emergency route when roads are blocked by a disaster.",
    approach: "Flask and NetworkX score routes on distance, traffic and disaster impact; a disaster simulation triggers re-routing; Gemini explains, with a deterministic fallback.",
    result: "Chooses a hospital with an ETA and risk level, shown on a Next.js and Leaflet map (prototype).",
    poster: "Risk-aware routing",
    title: "AIDRoute: Emergency Routing",
    tag: "Prototype",
    stack: ["Flask", "NetworkX", "Gemini", "Next.js", "React", "TypeScript", "Leaflet"],
    points: [
      "Emergency-routing prototype: a Flask and NetworkX engine scores routes by combining distance, traffic and disaster impact, then picks a hospital and gives an ETA and risk level.",
      "A disaster simulation (flood, fire, accident) blocks roads and triggers re-routing. Gemini writes the explanation for each decision, with a deterministic fallback so it also runs without an API key.",
      "Next.js and Leaflet dashboard showing the routes on a map.",
    ],
    evidence: "Open the live dashboard and use the disaster simulation. The repository has scripts/smoke_test.py.",
    links: [
      { label: "Live dashboard (prototype)", href: "https://aidroute-dashboard.vercel.app" },
      { label: "Repository", href: "https://github.com/ROHAN-BHUTANI/AIDROUTE-emergency-routing" },
    ],
  },
  {
    id: "neural",
    access: "Team repo, teammate's account",
    problem: "Brain-MRI decision support.",
    approach: "A team prototype. The team repo README describes a DenseNet121 classifier, an Isolation Forest input check, symptom fusion, Grad-CAM heatmaps, similar-scan retrieval and longitudinal tracking in a Streamlit app.",
    result: "The team took 1st place.",
    poster: "1st place",
    title: "Neural Nexus 2.0",
    tag: "1st place, team",
    stack: ["Brain MRI", "DenseNet121", "Grad-CAM", "Streamlit"],
    points: ["Brain-MRI decision-support prototype built with a team that took 1st place."],
    evidence: "The team repository's README lists the features above. I have no separate private code to show here.",
    note: "Team project, 1st place. The code lives in a teammate's repository, not mine. I was a team member.",
    links: [{ label: "Team repo (teammate's account)", href: "https://github.com/ANNI160/Neural_Nexus" }],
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
  "PwC GenAI",
];

export const EDUCATION = {
  school: "Graphic Era (Deemed to be University), Dehradun",
  degree: "B.Tech, Computer Science & Engineering",
  when: "2023 to 2027 (expected)",
  cgpa: "CGPA 9.18/10",
};

export const BOOK = {
  title: "Ink & Silence",
  tagline: "Because Silence Speaks Too..",
  kind: "Print poetry collection",
  authors: "Rohan Bhutani and Shruti Sharma",
  blurb:
    "A collection of things left unsaid: a dialogic journey between two distinct voices about love, loss, platonic heartbreak and self-reclamation.",
  meta: "English · Poetry · Print book · Rs 189 + shipping, ships within India",
  href: "https://store.pothi.com/book/rohan-bhutani-ink-silence/",
  amazon: "https://www.amazon.in/dp/B0GYXS5YQZ",
};

export const VOICE_SCRIPT = [
  "Hi. I'm Rohan Bhutani, a computer science undergraduate at Graphic Era, graduating in twenty twenty-seven.",
  "I'm currently a backend software development intern at Interview Kickstart.",
  "I build back-end and data systems in Go and Python, and I like to prove that they work.",
  "I built a Raft-replicated key-value store, and wrote fault-injection tests to check that no acknowledged write is lost.",
  "I built a payment-recovery AI agent where a deterministic policy engine approves every action, and I'm working on a multilingual clinical-triage pipeline across English, Hindi and Hinglish.",
  "I was a JPMorganChase Code for Good finalist, my team won first place at Neural Nexus two point zero, and I co-wrote a poetry collection with my friend Shruti Sharma.",
  "Scroll down, and watch the sun set.",
];

// Architecture flows (drawn from the resume bullets only).
export const FLOWS: Record<string, { steps: { name: string; sub: string }[]; caption: string }> = {
  raft: {
    caption: "Three nodes replicate through hashicorp/raft; followers redirect clients to the leader.",
    steps: [
      { name: "Client", sub: "REST over net/http" },
      { name: "Leader", sub: "leader redirect, linearizable reads" },
      { name: "Raft log", sub: "hashicorp/raft + BoltDB, snapshots" },
      { name: "2 followers", sub: "replicas converge" },
    ],
  },
  recoup: {
    caption: "The agent proposes; only the deterministic policy engine approves.",
    steps: [
      { name: "AI agent", sub: "proposes an action" },
      { name: "Policy engine", sub: "alone approves" },
      { name: "Typed tools", sub: "state machine blocks illegal transitions" },
      { name: "Audit log", sub: "every action traceable" },
    ],
  },
  meditriage: {
    caption: "One schema over many datasets, one model with two heads, one safety layer in front of users.",
    steps: [
      { name: "13+ datasets", sub: "deduplicated, leakage-aware" },
      { name: "Unified schema", sub: "routing + severity" },
      { name: "XLM-RoBERTa", sub: "13-class routing, 5-tier severity" },
      { name: "FastAPI", sub: "Docker, rule-based safety layer" },
    ],
  },
  aidroute: {
    caption: "Routing is scored in Python; Gemini only explains the decision.",
    steps: [
      { name: "Dashboard", sub: "Next.js + Leaflet" },
      { name: "Flask API", sub: "optimize route, simulate disaster" },
      { name: "NetworkX", sub: "distance, traffic, disaster risk" },
      { name: "Gemini", sub: "explanations, deterministic fallback" },
    ],
  },
};

// Benchmark: only the ranges recorded in the resume. Laptop-local, fsync per commit, 16 clients.
export const BENCH = [
  { label: "1 node", lo: 2000, hi: 2400 },
  { label: "3-node Raft quorum", lo: 840, hi: 1168 },
];

// Constellation: skills from the resume, and which project used them.
export const GRAPH_GROUPS = ["Languages", "Back end", "AI / ML", "Delivery"] as const;
export const GRAPH_SKILLS: { name: string; group: number; projects: string[] }[] = [
  { name: "Go", group: 0, projects: ["raft"] },
  { name: "Python", group: 0, projects: ["recoup", "meditriage", "aidroute", "codeforgood"] },
  { name: "TypeScript", group: 0, projects: [] },
  { name: "C++", group: 0, projects: [] },
  { name: "SQL", group: 0, projects: [] },
  { name: "REST APIs", group: 1, projects: ["raft", "recoup", "codeforgood", "aidroute"] },
  { name: "FastAPI", group: 1, projects: ["recoup", "meditriage"] },
  { name: "Flask", group: 1, projects: ["codeforgood", "aidroute"] },
  { name: "MongoDB", group: 1, projects: ["codeforgood"] },
  { name: "SQLAlchemy", group: 1, projects: ["recoup"] },
  { name: "Concurrency", group: 1, projects: ["raft"] },
  { name: "Raft replication", group: 1, projects: ["raft"] },
  { name: "PyTorch", group: 2, projects: ["meditriage"] },
  { name: "XLM-RoBERTa", group: 2, projects: ["meditriage"] },
  { name: "Agent guardrails", group: 2, projects: ["recoup"] },
  { name: "Leakage auditing", group: 2, projects: ["meditriage"] },
  { name: "Fault injection", group: 3, projects: ["raft"] },
  { name: "Race detector", group: 3, projects: ["raft"] },
  { name: "pytest", group: 3, projects: ["recoup"] },
  { name: "Docker", group: 3, projects: ["raft", "meditriage"] },
  { name: "GitHub Actions", group: 3, projects: ["raft"] },
];
export const GRAPH_PROJECTS = [
  { id: "raft", label: "Raft KV store" },
  { id: "recoup", label: "Recoup" },
  { id: "meditriage", label: "MediTriageAI" },
  { id: "aidroute", label: "AIDRoute" },
  { id: "codeforgood", label: "Code for Good" },
];
