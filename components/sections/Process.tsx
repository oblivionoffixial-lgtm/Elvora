import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { PROCESS_STEPS } from "@/lib/constants";

export default function Process() {
  return (
    <section className="border-y border-white/5 bg-navy-900/30">
      <div className="container-page py-20">
        <SectionHeading
          eyebrow="How we work"
          title="Our working process"
          description="A clear five-step path from your first message to a launched product."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((step, i) => (
            <Reveal key={step.step} delay={i * 0.06}>
              <div className="glass h-full p-5">
                <span className="font-mono text-sm text-accent-light">{step.step}</span>
                <h3 className="mt-3 font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
