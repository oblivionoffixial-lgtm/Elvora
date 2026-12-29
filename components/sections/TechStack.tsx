import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { TECH_STACK } from "@/lib/constants";

export default function TechStack() {
  return (
    <section className="container-page py-20">
      <SectionHeading
        eyebrow="Technology"
        title="The stack we build on"
        description="Proven, modern tools chosen for reliability, speed and long-term maintainability."
        align="center"
      />
      <div className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-3">
        {TECH_STACK.map((tech, i) => (
          <Reveal key={tech} delay={i * 0.03}>
            <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-200">
              {tech}
            </span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
