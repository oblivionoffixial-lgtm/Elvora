import type { Metadata } from "next";
import PageHero from "@/components/layout/PageHero";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ELVORA Technologies collects, uses and protects your personal information.",
};

const SECTIONS = [
  {
    title: "1. Information we collect",
    body: [
      "When you submit a project inquiry or book a consultation, we collect the details you provide: your name, email address, phone number, company name (optional), the service you are interested in and the description of your project.",
      "We also store basic technical information such as the time of your submission, used for rate limiting and spam protection.",
    ],
  },
  {
    title: "2. How we use your information",
    body: [
      "We use your information only to respond to your inquiry, schedule and manage consultations, and communicate with you about your project.",
      "We do not sell, rent or trade your personal information with third parties.",
    ],
  },
  {
    title: "3. Data storage and security",
    body: [
      "Your submissions are stored securely in our Supabase database with row-level security enabled. Access is restricted to authorised administrators.",
      "We use reasonable technical and organisational measures to protect your data, but no method of transmission over the internet is completely secure.",
    ],
  },
  {
    title: "4. Data retention",
    body: [
      "We retain your inquiry and booking records for as long as needed to respond to your request and maintain our business records. You may ask us to delete your data at any time by contacting us.",
    ],
  },
  {
    title: "5. Cookies",
    body: [
      "The public website does not use advertising or tracking cookies. The admin dashboard uses authentication cookies to keep administrators signed in.",
    ],
  },
  {
    title: "6. Your rights",
    body: [
      "You can request access to, correction of, or deletion of the personal information you have submitted. To do so, email us using the address shown in the footer.",
    ],
  },
  {
    title: "7. Changes to this policy",
    body: [
      "We may update this policy from time to time. Changes will be posted on this page with an updated effective date.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        description="This policy explains what information ELVORA Technologies collects through this website and how it is used."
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
