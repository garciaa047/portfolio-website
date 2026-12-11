/* All site content lives here. Every fact tracks the resume at
   public/resume.pdf: standing, project results, experience, skills,
   achievements. Update the resume and this file together. */

export const profile = {
  name: "Anthony Garcia",
  role: "Software developer · RL research",
  /* Stands in for an about section: who I am, in two lines. */
  tagline:
    "Computer science student at TMU, currently a software developer at RBC. I work in machine learning, mostly reinforcement learning, and want to do research.",
  university: "Toronto Metropolitan University",
  standing: "B.Sc. expected 2028",
  gpa: "4.19 / 4.33",
  location: "Toronto, ON",
  /* The address lives in lib/email.ts, assembled at runtime so it never
     appears in the markup. */
  github: "https://github.com/garciaa047",
  links: [
    { label: "GitHub", href: "https://github.com/garciaa047" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/anthonygarcia47/",
    },
  ],
};

export const nav = [
  { label: "Projects", href: "#/projects" },
  { label: "Experience", href: "#/experience" },
  { label: "Record", href: "#/record" },
];

/** A headline number on a project card: the figure, then what it counts. */
export interface ProjectMetric {
  value: string;
  label: string;
}

/** One short note on how a project works. */
export interface ProjectNote {
  title: string;
  text: string;
}

export interface Project {
  index: string;
  /** The card's anchor on the Projects page: #/projects/<slug>. */
  slug: string;
  title: string;
  summary: string;
  /** The summary cut to two sentences, for the front page's exhibits. */
  brief?: string;
  /** A phrase to underline in red pen. Must appear word for word in
      the brief (or in the summary, if there is no brief). */
  penMark?: string;
  /** One sentence under the title on the Projects page. The numbers
      sit in `metrics`, so this says only what the project is. */
  pitch: string;
  /** What the live figure is, beside the number: "real footage". */
  kind: string;
  /** The results worth reading first, three at most. */
  metrics: ProjectMetric[];
  /** How it works, three notes at most. */
  notes: ProjectNote[];
  tags: string[];
  github?: string;
  live?: string;
  status?: string;
  /** A still of the real thing, shown when the live figure can't run. */
  still?: string;
  /** Alt text for the still. */
  stillAlt?: string;
  /** A still baked at the light theme's colours needs a dark
      counterpart; the figure shows whichever matches the theme. */
  stillDark?: string;
}

export const projects: Project[] = [
  {
    index: "01",
    slug: "pandaplace",
    title: "PandaPlaceRL: robotic pick-and-place",
    summary:
      "A Franka Panda arm in MuJoCo learns pick-and-place from a sparse reward. SAC with hindsight experience replay and a six-stage curriculum. 96 to 100% success over 150 randomized evaluation episodes, converging in about 1.5 hours on a CPU.",
    brief:
      "A Franka Panda arm in MuJoCo learns pick-and-place from a sparse reward, with SAC, hindsight replay and a six-stage curriculum. 96 to 100% success on three randomized suites.",
    penMark: "96 to 100% success",
    pitch:
      "A Franka Panda arm in MuJoCo learns to pick up a cube and place it at a goal, from a sparse reward alone. No demonstrations, no reward shaping.",
    kind: "real footage",
    metrics: [
      { value: "96–100%", label: "success over 150 randomized episodes" },
      { value: "4×", label: "faster than the step limit" },
      { value: "~1.5 h", label: "to converge on a CPU" },
    ],
    notes: [
      {
        title: "The learner",
        text: "SAC with hindsight experience replay: a failed episode is relabeled as if wherever the cube landed had been the goal.",
      },
      {
        title: "The curriculum",
        text: "Six stages, from reaching to fully random pick-and-place, so the arm learns to lift. Random exploration almost never grasps on its own.",
      },
      {
        title: "The engineering",
        text: "40 pytest tests in GitHub Actions CI, and training runs that resume and reproduce exactly.",
      },
    ],
    tags: [
      "Python",
      "PyTorch",
      "MuJoCo",
      "Gymnasium",
      "Stable-Baselines3",
      "pytest",
    ],
    github: "https://github.com/garciaa047/PandaPlaceRL",
    status: "Solved",
    still: "projects/pandaplace-still.webp",
    stillAlt:
      "The Panda arm in MuJoCo holding the cube at a goal above the table.",
  },
  {
    index: "02",
    slug: "doodle-classifier",
    title: "Doodle classifier, built from scratch",
    summary:
      "A feedforward network in raw NumPy, manual backpropagation included. 96% test accuracy on 3,000 held-out drawings, with a train/validation gap under 2 points. No frameworks.",
    brief:
      "A neural network in raw NumPy, backpropagation written by hand. 96% test accuracy, no frameworks.",
    penMark: "96% test accuracy",
    pitch:
      "A feedforward network written in raw NumPy, backpropagation by hand, that recognizes five classes of doodle. The trained weights run here, in your browser.",
    kind: "live demo",
    metrics: [
      { value: "96%", label: "test accuracy on 3,000 held-out drawings" },
      { value: "<2 pts", label: "gap between train and validation" },
      { value: "~75 ms", label: "per live classification" },
    ],
    notes: [
      {
        title: "The network",
        text: "900, 128, 64, 5, in pure NumPy. Backpropagation by hand and mini-batch gradient descent with momentum. Rotation, shift and noise triple the training data.",
      },
      {
        title: "What it sees",
        text: "Your sketch is cropped, scaled into a 24-pixel box and centered on a 30×30 grid, the same pipeline the training data went through.",
      },
      {
        title: "The red ink",
        text: "Each input pixel times the gradient of the winning class, from a backward pass run in the browser. It marks the strokes that decided the call.",
      },
    ],
    tags: ["Python", "NumPy", "Pillow", "Tkinter"],
    github:
      "https://github.com/garciaa047/Neural-Network-Doodle-Recognition-System",
    still: "projects/doodle-still.webp",
    stillDark: "projects/doodle-still-dark.webp",
    stillAlt:
      "The network classifying a drawn clock at 100%, with the pixels that decided it marked in red.",
  },
  {
    index: "03",
    slug: "avion-rewards",
    title: "Avion Rewards multi-agent recommender",
    summary:
      "An LLM assistant that redeems Avion points from plain English. A multi-agent pipeline routes each request to travel, merchandise, or tech subagents. 2nd of 22 teams at the TechPowHer Hackathon.",
    pitch:
      "An LLM assistant that redeems Avion points from plain English, built in a weekend at the TechPowHer Hackathon.",
    kind: "hackathon",
    metrics: [
      { value: "2nd", label: "of 22 teams, 178 participants" },
      { value: "3", label: "subagents: travel, merchandise, tech" },
    ],
    notes: [
      {
        title: "The pipeline",
        text: "A multi-agent LLM pipeline that routes each request to a travel, merchandise, or tech subagent.",
      },
      {
        title: "The pitch",
        text: "Presented to VPs, SVPs, and chief architects to evaluate a path to production.",
      },
    ],
    tags: ["React", "Node.js", "GPT-4o mini"],
  },
];

// Taken from the resume (public/resume.pdf).
export const achievements: string[] = [
  "2nd place overall at the TechPowHer Hackathon, July 2026, out of 22 teams and 178 participants.",
  "Academic Excellence Renewable Scholarship ($9,000 total), renewed annually for maintaining a 4.15+ GPA.",
  "cGPA 4.19 / 4.33 in the B.Sc. Computer Science at Toronto Metropolitan University.",
  "96 to 100% success over 150 randomized episodes on pick-and-place with SAC, HER, and a six-stage curriculum.",
  "96% test accuracy from a neural network built from scratch in NumPy.",
  "Software Developer at RBC on a client-facing mortgage pre-approval platform.",
];

export interface SkillCategory {
  title: string;
  /** Shelf mark, in the style of a library catalog. */
  callNo: string;
  skills: string[];
}

export const skills: SkillCategory[] = [
  {
    title: "Languages",
    callNo: "QA 76.7",
    skills: [
      "Java",
      "Python",
      "TypeScript",
      "JavaScript",
      "SQL (PostgreSQL, PGVector)",
      "C++",
    ],
  },
  {
    title: "Frameworks & Libraries",
    callNo: "QA 76.76",
    skills: [
      "PyTorch",
      "JAX/Flax",
      "NumPy",
      "Pandas",
      "FastAPI",
      "Spring Boot",
      "Angular",
      "React",
      "Node.js",
    ],
  },
  {
    title: "Tools",
    callNo: "QA 76.9",
    skills: [
      "Git",
      "GitHub Actions",
      "Docker",
      "AWS",
      "Splunk",
      "Playwright",
      "Jest",
      "Snyk",
      "SonarQube",
    ],
  },
  {
    title: "AI-Assisted Development",
    callNo: "Q 325.6",
    skills: ["Claude Code", "Devin", "GitHub Copilot"],
  },
];

/** One résumé bullet. `bold` is the phrase the résumé sets in bold;
    it must appear word for word in `text`. */
export interface ExperienceBullet {
  text: string;
  bold?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  bullets: ExperienceBullet[];
  /** The tools the role used, as tags on the Experience page. Taken
      from the bullets, so they name nothing the résumé doesn't. */
  stack?: string[];
  current?: boolean;
}

/** A role's anchor on the Experience page, from its org and start:
    #/experience/<id>, e.g. "rbc-borealis-2027". */
export function experienceId(item: ExperienceItem): string {
  const org = item.org.toLowerCase().replace(/\(.*?\)/g, "").trim();
  const year = item.period.match(/\d{4}/)?.[0] ?? "";
  return `${org.replace(/[^a-z0-9]+/g, "-")}-${year}`.replace(/-+/g, "-");
}

/* Worded exactly as the résumé. Keep the two in step: edit the résumé
   first, then copy the lines across. */
export const experience: ExperienceItem[] = [
  {
    period: "Jan 2027 to Apr 2027",
    role: "Machine Learning Software Engineer Intern",
    org: "RBC Borealis",
    bullets: [
      {
        text: "Joining the RAG platform team, building LLM Q&A on internal policies (FastAPI, React, PGVector, MCP).",
      },
    ],
    stack: ["FastAPI", "React", "PGVector", "MCP"],
  },
  {
    period: "May 2026 to Dec 2026",
    role: "Software Developer Intern",
    org: "Royal Bank of Canada (RBC)",
    bullets: [
      {
        text: "Built a full-stack mortgage switch pre-approval flow (Angular, Spring Boot REST APIs, OpenAPI, Camunda) reaching 4M+ visitors, on a platform processing ~10,000 pre-approvals/month ($50M+).",
        bold: "4M+ visitors",
      },
      {
        text: "Co-built an LLM PR review workflow enforcing repo-specific conventions, adopted by 30+ developers.",
        bold: "adopted by 30+ developers",
      },
      {
        text: "Automated visual regression tests in Playwright for ~20 UAT pages, replacing 2–3 hours of manual review.",
        bold: "2–3 hours of manual review",
      },
      {
        text: "Remediated 15+ P1/P2 vulnerabilities across 10+ repos within SLA, unblocking releases, and built a Splunk dashboard tracking real-time production errors by name and count.",
        bold: "15+ P1/P2 vulnerabilities",
      },
    ],
    stack: [
      "Angular",
      "Spring Boot",
      "OpenAPI",
      "Camunda",
      "Playwright",
      "Splunk",
    ],
    current: true,
  },
  {
    period: "May 2025 to Aug 2025",
    role: "Software Engineer Intern",
    org: "Bimen Business Consultants",
    bullets: [
      {
        text: "Migrated a client's Excel inventory and legacy order system to a full stack React/Node.js warehouse tool, cutting inventory work ~75% and eliminating manual entry errors.",
        bold: "cutting inventory work ~75%",
      },
      {
        text: "Saved ~10 hours/week by automating the filing of 500+ legal documents daily with PowerShell.",
        bold: "Saved ~10 hours/week",
      },
    ],
    stack: ["React", "Node.js", "PowerShell"],
  },
  {
    // Cut from the résumé for space; this is its last wording there.
    period: "Oct 2022 to Apr 2023",
    role: "Web Developer (Volunteer)",
    org: "Wireless Freedom",
    bullets: [
      {
        text: "Built a full stack website with Laravel (PHP) and implemented a K Nearest Neighbours model to predict clients' next purchases from purchase history.",
      },
    ],
    stack: ["Laravel", "PHP", "KNN"],
  },
];
