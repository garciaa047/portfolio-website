/* All site content lives here. Every fact tracks the resume at
   public/resume.pdf: standing, project results, experience, education,
   skills. Update the resume and this file together. */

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
  /** The title cut to a name, for the Projects page's side rail. */
  short: string;
  /** The field, in a word or two, for the card's label. */
  kind?: string;
  /** When it was built. */
  year?: string;
  summary: string;
  /** The summary cut to two sentences, for the front page's exhibits. */
  brief?: string;
  /** A phrase to underline in red pen. Must appear word for word in
      the brief (or in the summary, if there is no brief). */
  penMark?: string;
  /** One sentence under the title on the Projects page. The numbers
      sit in `metrics`, so this says only what the project is. */
  pitch: string;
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
  /** A figure for a project with no live demo: a looping clip (an
      animated image) with a still for reduced motion. Kept apart from
      `still`, which puts a project on the front page. */
  clip?: { src: string; still: string; alt: string; caption?: string };
}

export const projects: Project[] = [
  {
    index: "01",
    slug: "pandaplace",
    title: "PandaPlaceRL: robotic pick-and-place",
    short: "PandaPlaceRL",
    kind: "Robotics · RL",
    year: "2026",
    summary:
      "A Franka Panda arm in MuJoCo learns pick-and-place from a sparse reward. SAC with hindsight experience replay and a six-stage curriculum. 96 to 100% success over 150 randomized evaluation episodes, converging in about 1.5 hours on a CPU.",
    brief:
      "A Franka Panda arm in MuJoCo learns pick-and-place from a sparse reward, with SAC, hindsight replay and a six-stage curriculum. 96 to 100% success on three randomized suites.",
    penMark: "96 to 100% success",
    pitch:
      "A Franka Panda arm in MuJoCo learns to pick up a cube and place it at a goal, from a sparse reward alone. No demonstrations, no reward shaping.",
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
    still: "projects/pandaplace-still.webp",
    stillAlt:
      "The Panda arm in MuJoCo holding the cube at a goal above the table.",
  },
  {
    index: "02",
    slug: "doodle-classifier",
    title: "Doodle classifier, built from scratch",
    short: "Doodle classifier",
    kind: "Deep learning",
    year: "2026",
    summary:
      "A feedforward network in raw NumPy, manual backpropagation included. 96% test accuracy on 3,000 held-out drawings, with a train/validation gap under 2 points. No frameworks.",
    brief:
      "A neural network in raw NumPy, backpropagation written by hand. 96% test accuracy, no frameworks.",
    penMark: "96% test accuracy",
    pitch:
      "A feedforward network written in raw NumPy, backpropagation by hand, that recognizes five classes of doodle. The trained weights run here, in your browser.",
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
    short: "Avion Rewards",
    kind: "LLM agents · Hackathon",
    summary:
      "An LLM assistant that redeems Avion points from plain English. A multi-agent pipeline routes each request to travel, merchandise, or tech subagents. 2nd of 22 teams at the TechPowHer Hackathon.",
    pitch:
      "An LLM assistant, built at the TechPowHer Hackathon, that redeems Avion points from plain English.",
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
  {
    index: "04",
    slug: "flappy-bc-ppo",
    title: "Flappy Bird: human demos vs. pure RL",
    short: "Flappy Bird RL",
    kind: "Imitation learning · RL",
    year: "2026",
    summary:
      "Flappy Bird built from scratch in Pygame and wrapped as a Gymnasium environment, to test whether pretraining PPO on human play helps. Behavioral cloning reached a score of 20 in about half the timesteps, then collapsed near 800k steps; PPO alone stayed stable.",
    pitch:
      "Flappy Bird, built from scratch as a Gymnasium environment, to test whether pretraining PPO on my own gameplay makes it learn faster.",
    metrics: [
      { value: "~2×", label: "fewer steps to reach a score of 20" },
      { value: "20", label: "human episodes of demonstration" },
      { value: "~800k", label: "steps before the cloned start collapsed" },
    ],
    notes: [
      {
        title: "The setup",
        text: "A Pygame clone with normalized observations and fixed timesteps. I played it and logged every transition, keeping only runs past 15 pipes.",
      },
      {
        title: "The pipeline",
        text: "Behavioral cloning trains the actor on those runs; PPO then takes over at a lower learning rate with a fresh critic. Both agents ran 1M steps in the same environment.",
      },
      {
        title: "The result",
        text: "The cloned start got there twice as fast, then fell apart late in training while PPO alone kept climbing. More and better demonstrations are the next test.",
      },
    ],
    tags: ["Python", "Pygame", "Gymnasium", "Stable-Baselines3", "imitation"],
    github: "https://github.com/garciaa047/flappy-bc-ppo",
    clip: {
      src: "projects/flappy.webp",
      still: "projects/flappy-still.webp",
      alt: "The trained agent playing Flappy Bird, past 60 pipes.",
      caption: "The trained PPO agent.",
    },
  },
  {
    index: "05",
    slug: "inference-gateway",
    title: "Inference gateway",
    short: "Inference gateway",
    kind: "Systems · Go",
    year: "2026",
    status: "In progress",
    summary:
      "A Go gateway that load-balances inference requests across a pool of model workers, with fake workers, a load generator, and Prometheus and Grafana to watch it under load.",
    pitch:
      "A Go gateway that spreads inference requests across a pool of model workers, with the tools to load-test it and watch it under stress.",
    metrics: [],
    notes: [
      {
        title: "The balancer",
        text: "Round-robin or least-connections, picked by flag. Least-connections scans from a rotating offset so ties spread evenly. Timeouts return 504, unreachable workers 502.",
      },
      {
        title: "Under load",
        text: "Fake workers with lognormal latency and a slow mode stand in for models. A load generator sends fixed, Poisson or ramping traffic and reports latency percentiles.",
      },
      {
        title: "Watching it",
        text: "Prometheus metrics per backend, a Grafana dashboard, all of it in Docker Compose. CI runs gofmt, vet and the tests under the race detector.",
      },
    ],
    tags: ["Go", "Prometheus", "Grafana", "Docker", "GitHub Actions"],
    github: "https://github.com/garciaa047/inference-gateway",
  },
];

/** An organization's banner logo, served from public/experience. */
export interface Logo {
  src: string;
  /** The banner's own background colour. Set, the banner fills its
      tile edge to edge on that colour instead of sitting padded on
      paper. */
  ground?: string;
}

/* The résumé's education entry. Coursework sits here, as it does there. */
export const education = {
  school: "Toronto Metropolitan University",
  degree: "B.Sc. Computer Science",
  period: "Sep 2023 to Apr 2028",
  gpa: "4.19 / 4.33",
  logo: { src: "experience/tmu.svg" } as Logo,
  /** The figures worth reading first, set like a project's metrics. */
  metrics: [
    { value: "4.19", label: "cGPA, out of 4.33" },
    { value: "$9,000", label: "Academic Excellence Scholarship" },
    { value: "2028", label: "expected graduation" },
  ],
  notes: [
    "Academic Excellence Renewable Scholarship ($9,000 total), renewed annually for maintaining a 4.15+ GPA.",
    "Relevant coursework: Data Structures, Algorithms, Databases, Operating Systems, Computer Security.",
  ],
};

export interface SkillCategory {
  title: string;
  skills: string[];
}

export const skills: SkillCategory[] = [
  {
    title: "Languages",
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
    skills: ["Claude Code", "Devin", "GitHub Copilot"],
  },
];

/** One résumé bullet. `bold` is the phrase, or phrases, the résumé
    sets in bold; each must appear word for word in `text`. */
export interface ExperienceBullet {
  text: string;
  bold?: string | string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  org: string;
  /** The org cut to a name, for the Experience page's side rail. */
  short: string;
  bullets: ExperienceBullet[];
  /** The tools the role used, as tags on the Experience page. Taken
      from the bullets, so they name nothing the résumé doesn't. */
  stack?: string[];
  logo?: Logo;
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
    short: "RBC Borealis",
    bullets: [
      {
        text: "Selected for the RAG platform team to build LLM Q&A on internal policies (FastAPI, React, PGVector, MCP).",
      },
    ],
    stack: ["FastAPI", "React", "PGVector", "MCP"],
    logo: { src: "experience/rbc-borealis.webp", ground: "#121318" },
  },
  {
    period: "May 2026 to Dec 2026",
    role: "Software Developer Intern",
    org: "Royal Bank of Canada (RBC)",
    short: "RBC",
    bullets: [
      {
        text: "Built the landing page plus frontend pages and Spring Boot REST APIs across a mortgage switch pre-approval flow (Angular, OpenAPI, Camunda) serving 4M+ visitors/month and ~10,000 pre-approvals/month ($50M+).",
        bold: "4M+ visitors/month",
      },
      {
        text: "Co-built an LLM pre-PR review tool that enforces repo-specific conventions before code is pushed, adopted by 30+ developers; on 20+ past PRs, it caught 95%+ of human reviewer comments plus issues they missed.",
        bold: ["adopted by 30+ developers", "95%+ of human reviewer comments"],
      },
      {
        text: "Automated visual regression tests in Playwright for ~20 UAT pages, replacing 2–3 hours of manual review.",
        bold: "2–3 hours of manual review",
      },
      {
        text: "Fixed 15+ P1/P2 vulnerabilities (secrets, unsafe input, old dependencies) in 10+ repos, unblocking 5 releases.",
        bold: ["15+ P1/P2 vulnerabilities", "5 releases"],
      },
      {
        text: "Built a Splunk error dashboard that caught 50+ failed leads from a downstream bug in minutes, not days.",
        bold: "50+ failed leads",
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
    logo: { src: "experience/rbc.webp", ground: "#006ac3" },
    current: true,
  },
  {
    period: "May 2025 to Aug 2025",
    role: "Software Engineer Intern",
    org: "Bimen Business Consultants",
    short: "Bimen",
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
    logo: { src: "experience/bimen.webp", ground: "#ffffff" },
  },
  {
    // Cut from the résumé for space; this is its last wording there.
    period: "Oct 2022 to Apr 2023",
    role: "Web Developer (Volunteer)",
    org: "Wireless Freedom",
    short: "Wireless Freedom",
    bullets: [
      {
        text: "Built a full stack website with Laravel (PHP) and implemented a K Nearest Neighbours model to predict clients' next purchases from purchase history.",
      },
    ],
    stack: ["Laravel", "PHP", "KNN"],
    logo: { src: "experience/wireless-freedom.webp", ground: "#22ab4b" },
  },
];
