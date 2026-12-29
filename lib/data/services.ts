export type ServiceIconKey = "globe" | "smartphone" | "layers" | "sparkles" | "workflow" | "cart";

export interface ServiceStep {
  title: string;
  description: string;
}

export interface ServiceBenefit {
  title: string;
  description: string;
}

export interface ServiceDefinition {
  slug: string;
  number: string;
  title: string;
  short: string;
  tagline: string;
  icon: ServiceIconKey;
  overview: string[];
  offerings: string[];
  benefits: ServiceBenefit[];
  process: ServiceStep[];
  tech: string[];
}

export const SERVICES: ServiceDefinition[] = [
  {
    slug: "website-development",
    number: "01",
    title: "Website Development",
    short: "Business websites, landing pages, portfolios and web applications.",
    tagline: "Fast, credible websites that turn visitors into enquiries.",
    icon: "globe",
    overview: [
      "Your website is often the first place a customer meets your business. We design and build fast, accessible and search-friendly websites that present your work clearly and make the next step obvious.",
      "From a single landing page to a multi-page company site or a full web application, every build is responsive, tested on real devices and handed over with clean, documented code that you or any developer can maintain.",
    ],
    offerings: [
      "Company and business websites",
      "High-converting landing pages",
      "Portfolio and personal brand sites",
      "Web applications and dashboards",
      "Content-managed pages you can edit yourself",
      "Performance, SEO and accessibility optimisation",
    ],
    benefits: [
      {
        title: "Fast by default",
        description:
          "Server-rendered pages, optimised images and Core Web Vitals treated as a requirement, not an afterthought.",
      },
      {
        title: "Built to convert",
        description:
          "Clear structure, obvious next steps and enquiry forms that actually reach your inbox.",
      },
      {
        title: "You own the website",
        description:
          "Clean, documented code in your own repository — no lock-in to a proprietary builder.",
      },
      {
        title: "Works on every screen",
        description:
          "Tested on phones, tablets and desktop so the site looks right wherever your customer opens it.",
      },
    ],
    process: [
      { title: "Discover", description: "We understand your business, audience and the action you want visitors to take." },
      { title: "Plan", description: "Sitemap, content outline and page structure agreed before design starts." },
      { title: "Design", description: "Clean, modern layouts that match your brand and prioritise readability." },
      { title: "Build", description: "Next.js development with responsive layouts, working forms and SEO metadata." },
      { title: "Launch", description: "Testing, deployment and a walkthrough so you can manage the site confidently." },
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"],
  },
  {
    slug: "mobile-applications",
    number: "02",
    title: "Mobile Applications",
    short: "Android applications and cross-platform mobile solutions.",
    tagline: "Apps your users will actually keep on their home screen.",
    icon: "smartphone",
    overview: [
      "We build Android and cross-platform applications that are quick, reliable and pleasant to use — from first-screen onboarding to the settings screen nobody notices because it just works.",
      "Whether you are validating an MVP for a startup or digitising a workflow for a business, we help you choose the right approach, ship a working build early and iterate based on real feedback.",
    ],
    offerings: [
      "Native Android applications",
      "Cross-platform iOS and Android apps",
      "MVP builds for startups",
      "Business and utility applications",
      "Feature additions and app updates",
      "Play Store release support",
    ],
    benefits: [
      {
        title: "Smooth performance",
        description: "Lightweight screens, sensible state management and no unnecessary bloat.",
      },
      {
        title: "One codebase, two platforms",
        description: "Cross-platform builds cut cost and time while keeping a native feel.",
      },
      {
        title: "Offline-ready",
        description: "Local storage and sync so the app stays useful when the network does not.",
      },
      {
        title: "Store-ready",
        description: "Icons, signing, privacy details and release checklist handled before submission.",
      },
    ],
    process: [
      { title: "Discover", description: "Define the core user journey and the single problem the app solves." },
      { title: "Prototype", description: "Clickable screens to validate flows before writing app code." },
      { title: "Build", description: "Sprint-based development with installable builds for testing." },
      { title: "Test", description: "Testing across devices and Android versions, fixing edge cases." },
      { title: "Release", description: "Store listing, release build and post-launch monitoring." },
    ],
    tech: ["Flutter", "React Native", "Kotlin", "TypeScript", "Supabase", "Firebase"],
  },
  {
    slug: "custom-software",
    number: "03",
    title: "Custom Software",
    short: "Tailored software products and digital business systems.",
    tagline: "Software shaped around how your business actually works.",
    icon: "layers",
    overview: [
      "Off-the-shelf tools rarely fit a growing business. We design and build custom software — internal tools, client portals, dashboards and business systems — around the exact workflow you need.",
      "You get a system that removes repetitive manual work, keeps data in one place and gives your team a clear view of what is happening.",
    ],
    offerings: [
      "Internal business tools and admin panels",
      "Client portals and dashboards",
      "API development and third-party integrations",
      "Reporting and data management systems",
      "Workflow-specific software",
      "Modernisation of outdated systems",
    ],
    benefits: [
      {
        title: "Fits your workflow",
        description: "Built around your process instead of forcing your team to adapt to a generic tool.",
      },
      {
        title: "Single source of truth",
        description: "Centralised data with roles and permissions so everyone sees the right information.",
      },
      {
        title: "Integrates with what you use",
        description: "Connects to your existing tools, payment providers and messaging channels.",
      },
      {
        title: "Grows with you",
        description: "A clean data model and modular code that can take on new features later.",
      },
    ],
    process: [
      { title: "Discover", description: "Map the current process, bottlenecks and the people who use the system." },
      { title: "Specify", description: "Write down roles, data flows and milestones in a clear scope document." },
      { title: "Build", description: "Iterative development with demo builds at each milestone." },
      { title: "Integrate", description: "Connect existing tools, import data and run user acceptance testing." },
      { title: "Support", description: "Training, documentation and ongoing maintenance." },
    ],
    tech: ["Next.js", "Node.js", "Python", "PostgreSQL", "Supabase", "REST APIs"],
  },
  {
    slug: "ai-solutions",
    number: "04",
    title: "AI-Powered Solutions",
    short: "AI integration, intelligent applications and AI-based tools.",
    tagline: "Practical AI that saves time, not just demos.",
    icon: "sparkles",
    overview: [
      "We integrate AI where it genuinely helps: answering customer questions, summarising documents, automating repetitive decisions and surfacing information that would otherwise stay buried.",
      "Every solution is built around a real workflow, with clear guardrails, evaluation and a fallback for when the model is unsure.",
    ],
    offerings: [
      "AI assistants and customer support chatbots",
      "Document processing and summarisation",
      "Smart search and recommendation features",
      "AI-powered workflow automation",
      "Custom LLM integrations and fine-tuned prompts",
      "Model evaluation and prompt engineering",
    ],
    benefits: [
      {
        title: "Focused on real use cases",
        description: "We start from the task you want to automate, then pick the simplest model that does it well.",
      },
      {
        title: "Guardrails included",
        description: "Clear boundaries, human review steps and error handling so AI never makes things up unchecked.",
      },
      {
        title: "Your data stays yours",
        description: "Careful handling of sensitive information and a design that keeps control in your hands.",
      },
      {
        title: "Measured results",
        description: "We track accuracy and time saved so you can see whether the solution is working.",
      },
    ],
    process: [
      { title: "Discover", description: "Identify the task where AI saves the most time or money." },
      { title: "Prototype", description: "A small proof of concept tested on your real examples." },
      { title: "Evaluate", description: "Measure accuracy, cost and failure modes before committing." },
      { title: "Build", description: "Integrate the model into your product with guardrails and monitoring." },
      { title: "Improve", description: "Collect feedback and refine prompts and data over time." },
    ],
    tech: ["Python", "OpenAI API", "LangChain", "Supabase", "Next.js", "Vector databases"],
  },
  {
    slug: "business-automation",
    number: "05",
    title: "Business Automation",
    short: "Workflow automation and operational efficiency solutions.",
    tagline: "Let the repetitive work run itself.",
    icon: "workflow",
    overview: [
      "Most growing businesses lose hours every week to copy-paste work, manual follow-ups and spreadsheets that nobody trusts. We automate those workflows so your team can focus on customers.",
      "From lead capture and follow-up sequences to invoice generation and internal notifications, we connect the tools you already use and build the glue between them.",
    ],
    offerings: [
      "Automated lead capture and follow-up",
      "Invoice and document generation",
      "CRM and spreadsheet automation",
      "Notification and reporting pipelines",
      "Approval and onboarding workflows",
      "Custom internal bots and scheduled tasks",
    ],
    benefits: [
      {
        title: "Hours saved every week",
        description: "Repetitive manual steps are handled automatically, with fewer errors.",
      },
      {
        title: "Faster response times",
        description: "Leads and customers hear back immediately, even outside working hours.",
      },
      {
        title: "Connected tools",
        description: "Your forms, email, sheets, CRM and messaging apps finally talk to each other.",
      },
      {
        title: "Visible operations",
        description: "Dashboards and alerts show what happened, when and why.",
      },
    ],
    process: [
      { title: "Audit", description: "Walk through your current workflow and find the repetitive steps." },
      { title: "Design", description: "Map the automated flow, tools and fallbacks before building." },
      { title: "Automate", description: "Build and connect the pieces, with retries and error alerts." },
      { title: "Test", description: "Run the workflow on real data and check edge cases." },
      { title: "Hand over", description: "Documentation and a simple dashboard to monitor the automation." },
    ],
    tech: ["n8n", "Python", "Supabase", "Google Workspace API", "WhatsApp Business API", "Zapier"],
  },
  {
    slug: "ecommerce-platforms",
    number: "06",
    title: "E-commerce Platforms",
    short: "Online stores, product management and payment integrations.",
    tagline: "A store that is quick to shop and simple to run.",
    icon: "cart",
    overview: [
      "We build online stores that load fast, look great on a phone and make paying simple. Product management, inventory, orders and payments are set up so you can run the store yourself.",
      "Whether you sell a handful of products or a large catalogue, the store is designed for conversion, search visibility and reliable payments.",
    ],
    offerings: [
      "Custom online stores",
      "Payment gateway integration (Razorpay, Stripe)",
      "Product catalogue and inventory management",
      "Order management dashboards",
      "Cart and checkout optimisation",
      "Marketplace and shipping integrations",
    ],
    benefits: [
      {
        title: "Frictionless checkout",
        description: "A short, clear checkout with UPI, cards and wallets supported.",
      },
      {
        title: "Easy product management",
        description: "Add, edit and organise products without touching code.",
      },
      {
        title: "Secure payments",
        description: "PCI-compliant gateway integration with order confirmations and receipts.",
      },
      {
        title: "Built for discovery",
        description: "Structured product pages and metadata so customers find you on search.",
      },
    ],
    process: [
      { title: "Discover", description: "Understand your products, pricing and order flow." },
      { title: "Plan", description: "Catalogue structure, payment methods and shipping rules." },
      { title: "Build", description: "Storefront, cart, checkout and admin dashboard." },
      { title: "Test", description: "Test payments, orders, refunds and mobile shopping." },
      { title: "Launch", description: "Go live, connect the domain and monitor the first orders." },
    ],
    tech: ["Next.js", "Supabase", "Razorpay", "Stripe", "PostgreSQL", "Tailwind CSS"],
  },
];

export function getStaticService(slug: string) {
  return SERVICES.find((s) => s.slug === slug);
}
