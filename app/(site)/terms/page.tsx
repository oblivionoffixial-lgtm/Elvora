import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the ELVORA Technologies website and services.",
};

const SECTIONS = [
  {
    title: "1. About these terms",
    body: [
      "These terms govern your use of the ELVORA Technologies website. By using this website you agree to them. If you do not agree, please do not use the site.",
    ],
  },
  {
    title: "2. Use of the website",
    body: [
      "You may use this website to learn about our services, submit project inquiries and book consultations. You agree not to misuse the website, attempt to gain unauthorised access, or submit false or spam information.",
    ],
  },
  {
    title: "3. Project inquiries and consultations",
    body: [
      "Submitting an inquiry or booking a consultation does not create a binding contract. Any engagement begins only after both parties agree to a written proposal that describes scope, timeline, deliverables and payment terms.",
      "Consultation slots are subject to availability and confirmation. We may reschedule or decline a booking at our discretion.",
    ],
  },
  {
    title: "4. Intellectual property",
    body: [
      "The content on this website, including text, graphics and code, belongs to ELVORA Technologies unless otherwise stated. Ownership of project deliverables is defined in the individual project agreement.",
    ],
  },
  {
    title: "5. Third-party services",
    body: [
      "This website uses third-party services such as Supabase for data storage and hosting providers for deployment. Their own terms and privacy policies apply to those services.",
    ],
  },
  {
    title: "6. Limitation of liability",
    body: [
      "This website is provided on an “as is” basis. We aim to keep information accurate and the site available, but we do not guarantee that it will be error-free or uninterrupted.",
    ],
  },
  {
    title: "7. Contact",
    body: [
      "Questions about these terms can be sent to the email address listed in the footer of this website.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Terms & Conditions"
        description="Please read these terms carefully before using the ELVORA Technologies website."
      />
      <section className="container-page max-w-3xl py-16">
        <p className="text-sm text-slate-500">Last updated: 29 December 2026</p>
        <div className="mt-8 space-y-8">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-semibold text-white">{section.title}</h2>
              {section.body.map((para) => (
                <p key={para.slice(0, 30)} className="mt-3 text-sm leading-relaxed text-slate-400">
                  {para}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
