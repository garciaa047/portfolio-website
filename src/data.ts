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
  links: [{ label: "GitHub", href: "https://github.com/garciaa047" }],
};

export const nav = [
  { label: "Projects", href: "#/projects" },
  { label: "Experience", href: "#/experience" },
  { label: "Record", href: "#/record" },
  /* Local-only page, kept out of the repo (see App.tsx). This entry is
     filtered out of the nav wherever the page is absent. */
  { label: "Studies", href: "#/marks" },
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
      "A Franka Panda arm in MuJoCo learns pick-and-place from a sparse reward. SAC with hindsight experience replay and a six-stage curriculum. 96 to 100% success on three randomized suites, converging in about 400k steps.",
    brief:
      "A Franka Panda arm in MuJoCo learns pick-and-place from a sparse reward, with SAC, hindsight replay and a six-stage curriculum. 96 to 100% success on three randomized suites.",
    penMark: "96 to 100% success",
    pitch:
      "A Franka Panda arm in MuJoCo learns to pick up a cube and place it at a goal, from a sparse reward alone. No demonstrations, no reward shaping.",
    kind: "real footage",
    metrics: [
      { value: "96–100%", label: "success on three held-out suites" },
      { value: "~400k", label: "steps to converge, 1.5 h on CPU" },
      { value: "6", label: "curriculum stages, gated on success" },
    ],
    notes: [
      {
        title: "The learner",
        text: "SAC with hindsight experience replay: a failed episode is relabeled as if wherever the cube landed had been the goal.",
      },
      {
        title: "The hard part",
        text: "Random exploration almost never grasps. Overlapping goal ranges between stages, and some episodes started with the cube in the gripper, break that wall.",
      },
      {
        title: "The result",
        text: "Object and goal fully randomized, every training aid off. 85% of goals need a real grasp and lift.",
      },
    ],
    tags: [
      "Python",
      "MuJoCo",
      "Gymnasium",
      "Stable-Baselines3",
      "PyTorch",
      "SAC",
      "HER",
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
      "A feedforward network in raw NumPy, manual backpropagation included. 96% test accuracy on five-class doodle recognition, 94.5 to 97.7% on every held-out class. No frameworks.",
    brief:
      "A neural network in raw NumPy, backpropagation written by hand. 96% test accuracy, no frameworks.",
    penMark: "96% test accuracy",
    pitch:
      "A feedforward network written in raw NumPy, backpropagation by hand, that recognizes five classes of doodle. The trained weights run here, in your browser.",
    kind: "live demo",
    metrics: [
      { value: "96%", label: "test accuracy, five classes" },
      { value: "94.5–97.7%", label: "on every held-out class" },
      { value: "123,909", label: "parameters, no frameworks" },
    ],
    notes: [
      {
        title: "The network",
        text: "900, 128, 64, 5. He initialization, leaky ReLU, softmax cross-entropy with L2, and mini-batch gradient descent with momentum.",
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
];

// Taken from the resume (public/resume.pdf).
export const achievements: string[] = [
  "2nd place overall at the TechPowHer Hackathon, July 2026, out of 22 teams and 178 participants.",
  "Academic Excellence Renewable Scholarship: $3,000 a year for three years, renewed on a 4.15+ GPA.",
  "cGPA 4.19 / 4.33 in the B.Sc. Computer Science at Toronto Metropolitan University.",
  "96 to 100% success on sparse-reward pick-and-place with SAC, HER, and a six-stage curriculum.",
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
    skills: ["Java", "Python", "TypeScript", "JavaScript", "SQL"],
  },
  {
    title: "Frameworks",
    callNo: "QA 76.76",
    skills: [
      "Spring Boot",
      "Angular",
      "MuJoCo",
      "Gymnasium",
      "Stable-Baselines3",
      "PyTorch",
      "NumPy",
      "Pandas",
      "Pillow",
      "Tkinter",
    ],
  },
  {
    title: "Tools & Concepts",
    callNo: "Q 325.6",
    skills: [
      "Reinforcement Learning",
      "Machine Learning",
      "Imitation Learning (behavior cloning)",
      "Neural Networks",
      "Research",
      "Git",
      "REST APIs",
      "Agile/Scrum",
      "Data Structures & Algorithms",
      "OOP",
    ],
  },
  {
    title: "Coursework",
    callNo: "QA 76",
    skills: [
      "Data Structures",
      "Algorithms",
      "Databases",
      "Operating Systems",
      "Computer Security",
    ],
  },
];

/** One résumé bullet: the bold lead, then the rest of the line. */
export interface ExperienceBullet {
  lead?: string;
  text: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  /** The résumé's unbulleted italic line above the bullets, if any. */
  intro?: string;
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
        lead: "Will build a RAG platform",
        text: "for LLM Q&A on policies (FastAPI, React, PGVector) via web UI and MCP server.",
      },
    ],
    stack: ["FastAPI", "React", "PGVector", "RAG", "MCP"],
  },
  {
    period: "May 2026 to Dec 2026",
    role: "Software Developer Intern",
    org: "Royal Bank of Canada (RBC)",
    intro:
      "Mortgage pre-approval platform (Angular, Spring Boot, SQL): ~10,000 pre-approvals/month, $50M+ generated.",
    bullets: [
      {
        lead: "Co-developed a mortgage switch pre-approval flow reaching 4M+ visitors,",
        text: "from build to production support.",
      },
      {
        lead: "Replaced 2-3 hours of manual design review per pass",
        text: "with a Playwright PoC that diffs ~20 UAT pages pixel by pixel against designs; wrote its documentation, adopted by designers.",
      },
      {
        lead: "Enabled real-time production error monitoring",
        text: "with a Splunk dashboard showing errors by name and count.",
      },
      {
        lead: "Shipped 50+ full stack tickets",
        text: "(Angular, Spring Boot, SQL) with Jest unit tests and GitHub Actions CI/CD.",
      },
      {
        lead: "Resolved 15+ critical P1/P2 security vulnerabilities",
        text: "across 10+ repos flagged by Snyk, SonarQube, DAST, and LLM scans, fixing dependencies, auth, and input validation within SLA to keep releases unblocked.",
      },
      {
        lead: "Performed code reviews on teammates' and AI-generated code",
        text: "for correctness and design, using GitHub Copilot, Claude Code, Devin, and an AI PR analyzer workflow.",
      },
    ],
    stack: [
      "Angular",
      "Spring Boot",
      "SQL",
      "Jest",
      "Playwright",
      "Splunk",
      "GitHub Actions",
    ],
    current: true,
  },
  {
    period: "May 2025 to Aug 2025",
    role: "Software Engineer Intern",
    org: "Bimen Business Consultants",
    bullets: [
      {
        lead: "Cut a client's staff hours ~75% and eliminated manual entry errors",
        text: "by co-building a React/Node.js warehouse tool that replaced their Excel inventory and legacy order system.",
      },
      {
        lead: "Saved ~10 hours/week",
        text: "by automating the filing of 500+ legal documents daily with PowerShell and error alerts.",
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
