export const SITE = {
  name: "ELVORA Technologies",
  shortName: "ELVORA",
  tagline: "Technology that moves ideas forward.",
  description:
    "ELVORA Technologies builds intelligent digital experiences, powerful software and innovative solutions that help businesses move forward.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  version: "1.0.0",
  buildDate: "2026-12-29",
};

export const COMPANY_TIMEZONE =
  process.env.NEXT_PUBLIC_COMPANY_TIMEZONE || "Asia/Kolkata";

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Contact", href: "/contact" },
];

export const SERVICE_OPTIONS = [
  "Website Development",
  "Mobile Application",
  "Custom Software",
  "AI Solution",
  "Business Automation",
  "E-commerce",
  "Other",
] as const;

export const BUDGET_OPTIONS = [
  "Not decided",
  "Under ₹5,000",
  "₹5,000–₹15,000",
  "₹15,000–₹50,000",
  "₹50,000–₹1,00,000",
  "Above ₹1,00,000",
] as const;

export const TIMELINE_OPTIONS = [
  "Not decided",
  "Within 2 weeks",
  "2–4 weeks",
  "1–2 months",
  "2–3 months",
  "3+ months",
  "Flexible",
] as const;

export const INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "Discussion",
  "Proposal Sent",
  "Confirmed",
  "Rejected",
] as const;

export const APPOINTMENT_STATUSES = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
  "Rejected",
] as const;

export const MEETING_METHODS = ["Google Meet", "Phone Call", "WhatsApp"] as const;

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const WHY_CHOOSE = [
  {
    title: "Product-minded engineering",
    description:
      "We start from your business goal, not from a template. Every technical decision is tied to the outcome you need.",
  },
  {
    title: "Clear, direct communication",
    description:
      "One point of contact, regular progress updates and no jargon. You always know what is being built and why.",
  },
  {
    title: "Modern, maintainable code",
    description:
      "TypeScript, Next.js and clean architecture. Your codebase stays readable and easy to extend after handover.",
  },
  {
    title: "Built to scale",
    description:
      "Solutions are designed for real users and real growth, with performance, security and accessibility built in.",
  },
  {
    title: "Transparent process",
    description:
      "Scope, timeline and milestones are agreed in writing before development begins. No surprises.",
  },
  {
    title: "Support after launch",
    description:
      "We stay available after go-live for fixes, improvements and the next phase of your product.",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    description:
      "A free consultation to understand your idea, goals, users and constraints.",
  },
  {
    step: "02",
    title: "Plan",
    description:
      "We define scope, features, milestones and a clear timeline in a written proposal.",
  },
  {
    step: "03",
    title: "Design",
    description:
      "Wireframes and UI direction that keep the product simple, usable and on-brand.",
  },
  {
    step: "04",
    title: "Build",
    description:
      "Regular development sprints with previews you can review at every milestone.",
  },
  {
    step: "05",
    title: "Launch & support",
    description:
      "Testing, deployment and handover, followed by ongoing improvements when you need them.",
  },
];

export const TECH_STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "Supabase",
  "PostgreSQL",
  "Flutter",
  "React Native",
  "REST APIs",
  "Vercel",
];

export const SITE_SETTING_KEYS = [
  "company_email",
  "company_phone",
  "whatsapp_number",
  "company_address",
  "linkedin_url",
  "instagram_url",
  "twitter_url",
  "github_url",
] as const;

export const SETTING_LABELS: Record<string, string> = {
  company_email: "Company email",
  company_phone: "Company phone",
  whatsapp_number: "WhatsApp number",
  company_address: "Company address",
  linkedin_url: "LinkedIn URL",
  instagram_url: "Instagram URL",
  twitter_url: "X / Twitter URL",
  github_url: "GitHub URL",
};
