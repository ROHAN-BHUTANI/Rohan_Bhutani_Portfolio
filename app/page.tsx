import dynamic from "next/dynamic";
import Section from "@/components/Section";
import Card from "@/components/Card";
import IntroVoice from "@/components/IntroVoice";

// The 3D canvas is client-only; load it without SSR.
const AvatarModel = dynamic(() => import("@/components/AvatarModel"), {
  ssr: false,
});

const NAV = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#writing", label: "Writing" },
  { href: "#contact", label: "Contact" },
];

export default function Home() {
  return (
    <main className="relative">
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50">
        <nav className="glass mx-auto mt-4 flex max-w-4xl items-center justify-between rounded-full px-6 py-3">
          <span className="text-sm font-semibold tracking-tight">
            Rohan Bhutani
          </span>
          <ul className="hidden gap-6 text-sm text-white/70 sm:flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="transition-colors hover:text-white">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-24 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(124,156,255,0.18),transparent_60%)]" />
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.3em] text-accent-soft">
          Software Engineering &middot; Cloud &middot; Applied AI/ML
        </p>
        <h1 className="max-w-3xl text-balance text-5xl font-semibold tracking-tight sm:text-6xl">
          Rohan Bhutani
        </h1>
        <p className="mt-6 max-w-xl text-balance text-lg text-white/60">
          Computer Science Engineering undergraduate building across the full
          development lifecycle — design, code, test, debug — with cloud and
          applied AI/ML.
        </p>

        <div className="mt-10 w-full max-w-md">
          <AvatarModel />
        </div>

        <div className="mt-4">
          <IntroVoice />
        </div>

        <a
          href="#about"
          className="mt-16 animate-bounce text-2xl text-white/30"
          aria-label="Scroll to content"
        >
          ↓
        </a>
      </section>

      {/* About */}
      <Section id="about" eyebrow="Summary" title="A little about my work">
        <p className="max-w-2xl text-[17px] leading-relaxed text-white/75">
          Computer Science Engineering undergraduate (9.18/10 CGPA) at
          Graphic Era (Deemed to be University), Dehradun — expected 2027.
          I build across the full software development lifecycle:
          requirements analysis, design, coding, automated testing, and
          debugging, alongside cloud infrastructure and applied AI/ML.
          I'm comfortable collaborating in team-based environments under
          time pressure — I was a JPMorganChase Code for Good finalist,
          selected from 60,000+ applicants down to roughly 180 finalists,
          and I placed 1st at Neural Nexus 2.0 for a multimodal, explainable
          clinical decision-support system.
        </p>
      </Section>

      {/* Experience */}
      <Section id="experience" eyebrow="Experience" title="Where I've worked">
        <Card
          title="JPMorganChase — Code for Good"
          meta="Finalist 2025 (Mumbai) · Participant 2026 (Bengaluru)"
        >
          Selected as one of ~180 finalists from 60,000+ applicants (2025);
          designed, built, tested, and debugged a Telegram bot and
          milestone-tracking platform (Flask, MongoDB Atlas) for SpacECE
          India Foundation with a 7-member team under a compressed
          hackathon timeline. Rejoined the program in 2026 in Bengaluru,
          driving ideation, implementation, integration, and troubleshooting
          under time pressure with a new team.
        </Card>
        <Card
          title="PwC Advisory Launchpad Learning Program"
          meta="Selected Participant · 2026"
        >
          Cleared a competitive resume screening and technical evaluation
          covering OS, DBMS, Computer Networks, and Cybersecurity. Completed
          the Launchpad CEDA cloud-engineering track: AWS/Azure/GCP, DevOps,
          GenAI prompt engineering, and AI agents.
        </Card>
        <Card
          title="GirlScript Summer of Code 2025"
          meta="Open Source Contributor"
        >
          Contributed to open-source repositories via Git/GitHub under
          mentor guidance and peer review.
        </Card>
        <Card title="AICTE Internship" meta="Sustainable Energy Project · Since Aug 2025">
          Ongoing internship on a sustainable-energy-focused engineering
          project.
        </Card>
      </Section>

      {/* Projects */}
      <Section id="projects" eyebrow="Projects" title="What I've built">
        <Card
          title="Neural Nexus 2.0 — Brain Tumor Diagnostic Decision-Support System"
          meta="1st Place, Graphic Era AI Competition"
        >
          Combined DenseNet121 MRI classification (glioma, meningioma,
          pituitary tumor, no tumor) with Isolation Forest input validation
          and symptom fusion for multimodal, clinician-facing diagnosis.
          Added Grad-CAM explainability, CBIR-based retrieval of similar
          historical scans, and longitudinal comparison to visualize tumor
          progression.
        </Card>
        <Card title="MediTriageAI" meta="Multilingual Clinical Triage NLP System · Ongoing">
          Driving architecture, dataset acquisition, and validation/testing
          work for an evidence-grounded, reproducible clinical triage
          pipeline.
        </Card>
        <Card title="AIDRoute" meta="AI-Powered Disaster Relief Routing Platform">
          Built a Streamlit dashboard applying Bayesian risk analysis and
          dynamic routing logic over real-world datasets.
        </Card>
        <Card title="Pega — Vehicle Service Management" meta="Urban Fleet Operations">
          Built a fleet-servicing case-management app — case types, data
          models, and user actions — in Pega App Studio and Dev Studio.
        </Card>
      </Section>

      {/* Skills */}
      <Section id="skills" eyebrow="Toolbox" title="Skills">
        <div className="grid gap-6 sm:grid-cols-2">
          <SkillGroup
            label="Languages & Algorithms"
            items={[
              "Python",
              "C++",
              "Segment trees",
              "Dijkstra",
              "BFS",
              "Dynamic programming",
              "Binary search optimization",
            ]}
          />
          <SkillGroup
            label="SDLC & Practices"
            items={[
              "Requirements analysis",
              "Design",
              "Automated testing (PyTest, Selenium)",
              "Debugging",
              "Secure coding fundamentals",
              "Git/GitHub peer review",
            ]}
          />
          <SkillGroup
            label="Backend & Cloud"
            items={["Flask", "MongoDB Atlas", "AWS (EC2, S3, IAM, VPC, Comprehend)", "Azure", "GCP"]}
          />
          <SkillGroup
            label="AI/ML"
            items={[
              "DenseNet121",
              "Isolation Forest",
              "Grad-CAM",
              "CBIR",
              "Bayesian risk modeling",
              "Prompt engineering",
            ]}
          />
        </div>
        <p className="mt-8 text-sm text-white/50">
          Certified: AWS Cloud Quest — Cloud Practitioner, Amazon Web
          Services (March 2025).
        </p>
      </Section>

      {/* Writing */}
      <Section id="writing" eyebrow="Beyond code" title="Writing">
        <Card title="UNSAID" meta="Poetry collection · Amazon Kindle">
          A published poetry collection, written across English and
          Hinglish.
        </Card>
        <Card
          title="Ink & Silence: Because Silence Speaks Too"
          meta="Co-authored with Shruti Sharma · in final print preparation via Pothi.com"
        >
          A co-authored book currently in the final stages of print
          preparation.
        </Card>
      </Section>

      {/* Contact */}
      <Section id="contact" eyebrow="Get in touch" title="Let's talk">
        <div className="flex flex-wrap gap-4">
          <a
            href="mailto:bhutanirohan13@gmail.com"
            className="glass rounded-full px-6 py-3 text-sm font-medium transition-colors hover:border-accent/40"
          >
            bhutanirohan13@gmail.com
          </a>
          <a
            href="https://github.com/ROHAN-BHUTANI"
            target="_blank"
            rel="noreferrer"
            className="glass rounded-full px-6 py-3 text-sm font-medium transition-colors hover:border-accent/40"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/rohan-bhutani-149030319"
            target="_blank"
            rel="noreferrer"
            className="glass rounded-full px-6 py-3 text-sm font-medium transition-colors hover:border-accent/40"
          >
            LinkedIn
          </a>
        </div>
        <p className="mt-16 text-xs text-white/30">
          © {new Date().getFullYear()} Rohan Bhutani.
        </p>
      </Section>
    </main>
  );
}

function SkillGroup({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="glass rounded-2xl p-6">
      <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent-soft">
        {label}
      </h4>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
