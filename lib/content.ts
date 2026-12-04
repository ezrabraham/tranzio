export const brand = {
  name: "Tranzio",
  word: "TRANZIO",
  status: "Available for new work",
  place: "Remote",
  blurb: "Design, build and look after the work. A small product studio.",
};

export const hero = {
  line: "Clear from the first step.",
  sheen: "A product studio that designs, builds and stays with the work.",
  primary: "Start a project",
  primaryCaption: "Free intro call · No obligation",
  secondary: "See the work",
};

export const approach = {
  statement:
    "We start with the person using it, then design the system and build it in the open.",
  accent: "One team from first sketch to launch,",
  rest: " so the work stays in one pair of hands.",
  leadTitle: "One team.",
  leadSoft: "From first sketch to launch.",
  leadBody:
    "You talk to the people who design and build the product, from the first call through handover.",
  cards: [
    {
      n: "01",
      title: "System first.",
      soft: "Planned before it’s coded.",
      body: "Structure, data and boundaries are decided before the first screen is built, so the product can grow without a rewrite.",
      icon: "nodes",
    },
    {
      n: "02",
      title: "Secure by default.",
      soft: "Built in, not bolted on.",
      body: "Inputs are checked, secrets stay out of the client, and dependencies are kept current.",
      icon: "shield",
    },
    {
      n: "03",
      title: "UX with a person.",
      soft: "Fewer steps, clearer screens.",
      body: "Every flow starts with who is using it, on a phone, a tablet and a desk.",
      icon: "screens",
    },
    {
      n: "04",
      title: "A fixed price.",
      soft: "Agreed before work starts.",
      body: "Scope, timing and one number up front. No hourly surprises along the way.",
      icon: "quote",
    },
  ],
  tools: [
    "Next.js",
    "TypeScript",
    "React",
    "Three.js",
    "Node.js",
    "Figma",
    "PostgreSQL",
    "CSS",
  ],
};

export const process = {
  eyebrow: "How it works",
  heading: "From first call to launch.",
  steps: [
    {
      label: "Intro call",
      body: "A free call about what you need, who it is for, and the budget and timeline.",
      pills: ["Free call", "Goals", "Budget"],
      icon: "M4.5 5.5h15v10h-8l-4 3.5v-3.5h-3z",
    },
    {
      label: "Scope & quote",
      body: "We write down what gets built, when, and for how much. You get a fixed quote before any work starts.",
      pills: ["Scope", "Planning", "Fixed quote"],
      icon: "M5 3.5H19V20.5H5Z M8.5 10l1.4 1.4L13 8.5 M8 15h8 M8 17.5h5",
    },
    {
      label: "Design",
      body: "Flows first, then the full design. You get two rounds of feedback before anything is built.",
      pills: ["Flows", "Design", "Feedback"],
      icon: "M3.5 4.5H10.5V11.5H3.5Z M3.5 14H10.5V19.5H3.5Z M13.5 4.5H20.5V19.5H13.5Z",
    },
    {
      label: "Build",
      body: "The design is built to match, then tested on phone, tablet and desktop.",
      pills: ["Frontend", "Backend", "Testing"],
      icon: "M9 8l-4 4 4 4M15 8l4 4-4 4",
    },
    {
      label: "Launch & support",
      body: "The product goes live, you get the keys, and we stay close for the first week.",
      pills: ["Launch", "Handover", "Support"],
      icon: "M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.4 7.5 16.8l.9-5L4.8 8.3l5-.7z",
    },
  ],
};

export type Project = {
  title: string;
  tag: string;
  color: string;
  lines: [string, string];
  shot?: string;
  slot?: boolean;
};

export const projects: Project[] = [
  { title: "Northline", tag: "Client site · 2026", color: "#123a8a", lines: ["Northline", "A clearer way in."], shot: "/work/northline.jpg" },
  { title: "Fieldnote", tag: "Product · 2026", color: "#0e6b4f", lines: ["Fieldnote", "Notes that stay put."], shot: "/work/fieldnote.jpg" },
  { title: "Harbor", tag: "Dashboard · 2026", color: "#1a1a1a", lines: ["Harbor", "The day, in one view."], shot: "/work/harbor-day.jpg" },
  { title: "Kindred", tag: "Sales site · 2026", color: "#5b2fd4", lines: ["Kindred", "Made for the team."], shot: "/work/kindred.jpg" },
  { title: "Atlas Desk", tag: "Web app · 2026", color: "#9a3412", lines: ["Atlas Desk", "Work, mapped."], shot: "/work/atlas.jpg" },
  { title: "Lumen", tag: "Brand site · 2026", color: "#0f3d4c", lines: ["Lumen", "Light on the work."], shot: "/work/lumen.jpg" },
  { title: "Your project", tag: "Free intro call", color: "#f5f5f5", lines: ["Your project.", "Could be next."], slot: true },
];

export const faq = {
  eyebrow: "FAQ",
  title: "Your questions.",
  soft: "Our answers.",
  aside: "Not in the list? Ask it in the form below. We reply the same day.",
  groups: [
    {
      title: "How it works",
      items: [
        {
          q: "How does a project start?",
          a: "With a free, no-obligation intro call. We talk about what you need, who it is for, and your budget and timeline. After that we write down the scope and send a fixed quote.",
        },
        {
          q: "Who will I be working with?",
          a: "The same small team that designs and builds the work. The people you brief are the people who make it.",
        },
        {
          q: "How much say do I have in the design?",
          a: "A lot. Flows come first, then the full design. You get two rounds of feedback before anything is built.",
        },
      ],
    },
    {
      title: "Pricing",
      items: [
        {
          q: "What does a website cost?",
          a: "A small project starts at $2,400 and a larger one at $8,000. If it doesn’t fit either, we work out the scope together and you get a price on request.",
        },
        {
          q: "Is the price fixed?",
          a: "Yes. We write down what gets built, when, and for how much. You get a fixed quote before any work starts.",
        },
      ],
    },
    {
      title: "Launch & after",
      items: [
        {
          q: "Can I edit the site myself?",
          a: "Larger projects can come with a CMS, so you can change text and images yourself. At handover we include a short walkthrough if you need it.",
        },
        {
          q: "What happens after launch?",
          a: "The site goes live and you get the keys. We stay available for one week after launch to fix anything that comes up.",
        },
        {
          q: "Will it work on phones?",
          a: "Every build is tested on phone, tablet and desktop, with accessibility checked along the way.",
        },
      ],
    },
  ],
};

export const contact = {
  eyebrow: "Contact",
  title: "Another question?",
  soft: "Let’s talk.",
  aside: "Got a project, or just a question about one? Send it over and we’ll get back to you the same day.",
  facts: ["Available for new work", "Reply the same day", "Remote, across time zones"],
  services: [
    { value: "design", name: "Product design", desc: "Flows, interfaces and a design system." },
    { value: "build", name: "Engineering", desc: "Fast, resilient sites and web apps." },
    { value: "not-sure", name: "Not sure yet", desc: "Help me figure out what I need." },
  ],
};

export const footer = {
  line: "This is where the page ends.",
  soft: "Your project starts here.",
  explore: [
    { href: "#process", n: "01", label: "How it works" },
    { href: "#work", n: "02", label: "Work" },
    { href: "#faq", n: "03", label: "FAQ" },
    { href: "#contact", n: "04", label: "Contact" },
  ],
  services: [
    { href: "#approach", label: "Approach" },
    { href: "#process", label: "How we build" },
  ],
};

export const menu = [
  { href: "#top", label: "Studio" },
  { href: "#process", label: "How it works" },
  { href: "#work", label: "Work" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];
