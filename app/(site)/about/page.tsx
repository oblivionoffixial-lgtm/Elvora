import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { PROCESS_STEPS, WHY_CHOOSE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "ELVORA Technologies is a software development and digital solutions company helping individuals, startups and businesses turn ideas into working digital products.",
};

const VALUES = [
  {
    title: "Clarity over complexity",
    description: "We explain things in plain language and write down what we agreed, so there are no surprises later.",
  },
  {
    title: "Craft in the details",
    description: "Good software is more than features. We care about speed, accessibility and the small interactions that make a product pleasant to use.",
  },
  {
    title: "Accountability",
    description: "We commit to what we can deliver and tell you early if something needs to change.",
  },
  {
    title: "Long-term thinking",
    description: "We build so the product can grow — documented code, sensible architecture and room for the next feature.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About ELVORA"
        title="Technology that moves ideas forward."
        description="ELVORA Technologies is a software development and digital solutions company. We partner with individuals, startups, businesses and organisations to design and build digital products that are useful, reliable and built to last."
      >
        <Link href="/book-call" className="btn-primary">
          Book a Call
        </Link>
        <Link href="/start-project" className="btn-secondary">
          Start a Project
        </Link>
      </PageHero>

      <section className="container-page py-20">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow="Our mission" title="Software that solves real problems." />
            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-400">
              <p>
                We started ELVORA because we believe great software should not be limited to large
                companies. A small business, a student with an idea or a growing team should be able
                to get a professional website, a dependable app or a custom tool without an
                enterprise price tag or a six-month wait.
              </p>
              <p>
                Our work spans website development, mobile applications, custom software, AI-powered
                solutions, business automation and e-commerce platforms. Across all of them, the
                approach is the same: understand the problem, plan carefully, build cleanly and
                support what we deliver.
              </p>
              <p>
                We are a young company, and we are honest about it. We do not list invented clients
                or made-up numbers. What we do offer is focused engineering, direct communication
                and work we are proud to put our name on.
              </p>
            </div>
          </Reveal>

          <div className="space-y-4">
            {VALUES.map((value, i) => (
              <Reveal key={value.title} delay={i * 0.07}>
                <div className="glass glass-hover p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" />
                    <div>
                      <h3 className="font-medium text-white">{value.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">{value.description}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/5 bg-navy-900/30">
        <div className="container-page py-20">
          <SectionHeading
            eyebrow="What sets us apart"
            title="How we work with you"
            align="center"
            description="A partnership that stays clear, honest and focused on your outcome."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE.map((item, i) => (
              <Reveal key={item.title} delay={(i % 3) * 0.06}>
                <div className="glass h-full p-6">
                  <h3 className="font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <SectionHeading eyebrow="Process" title="From idea to launch" align="center" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((step, i) => (
            <Reveal key={step.step} delay={i * 0.05}>
              <div className="glass h-full p-5">
                <span className="font-mono text-sm text-accent-light">{step.step}</span>
                <h3 className="mt-3 font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/services" className="btn-primary">
            Explore our services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
