import { ShieldCheck } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { WHY_CHOOSE } from "@/lib/constants";

export default function WhyChoose() {
  return (
    <section className="border-y border-white/5 bg-navy-900/30">
      <div className="container-page py-20">
        <SectionHeading
          eyebrow="Why ELVORA"
          title="Why choose ELVORA?"
          description="What working with us actually looks like, from the first call to the months after launch."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE.map((item, i) => (
            <Reveal key={item.title} delay={(i % 3) * 0.06}>
              <div className="glass glass-hover h-full p-6">
                <ShieldCheck className="h-5 w-5 text-accent-light" />
                <h3 className="mt-4 font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
