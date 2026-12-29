import Link from "next/link";
import { ArrowRight, Code2, MessagesSquare, Rocket } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const POINTS = [
  {
    icon: MessagesSquare,
    title: "We listen first",
    description: "Every project starts with understanding your goals, users and constraints before we suggest a solution.",
  },
  {
    icon: Code2,
    title: "We build properly",
    description: "Modern frameworks, clean architecture and testing — software that stays easy to change after launch.",
  },
  {
    icon: Rocket,
    title: "We ship and support",
    description: "From deployment to the next feature, we stay with you through the life of the product.",
  },
];

export default function CompanyIntro() {
  return (
    <section className="container-page py-20">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <span className="eyebrow">Who we are</span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            A software studio focused on products that work.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-400">
            ELVORA Technologies is a software development and digital solutions company. We work
            with individuals, startups, businesses and organisations to turn ideas into reliable
            digital products.
          </p>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            We keep things simple: a clear scope, honest timelines and a single point of contact
            from the first conversation to the final deployment.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent-light hover:text-white"
          >
            More about us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <div className="space-y-4">
          {POINTS.map((point, i) => (
            <Reveal key={point.title} delay={i * 0.08}>
              <div className="glass glass-hover flex gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-light">
                  <point.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-medium text-white">{point.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{point.description}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
