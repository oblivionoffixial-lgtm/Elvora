import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";
import StartProjectForm from "@/components/forms/StartProjectForm";

export const metadata: Metadata = {
  title: "Start a Project",
  description:
    "Tell ELVORA Technologies about your project. Share your requirements, budget and timeline and we will get back to you with next steps.",
};

export default function StartProjectPage() {
  return (
    <>
      <PageHero
        eyebrow="Start a Project"
        title="Tell us about your project."
        description="Fill in the form below and we will review your requirements. The more detail you share, the more useful our first reply will be."
      />

      <section className="container-page max-w-4xl py-14">
        <StartProjectForm />
      </section>
    </>
  );
}
