import Hero from "@/components/sections/Hero";
import CompanyIntro from "@/components/sections/CompanyIntro";
import ServicesOverview from "@/components/sections/ServicesOverview";
import WhyChoose from "@/components/sections/WhyChoose";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import Process from "@/components/sections/Process";
import TechStack from "@/components/sections/TechStack";
import ConsultationCTA from "@/components/sections/ConsultationCTA";
import { getPortfolio, getServices } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, portfolio] = await Promise.all([getServices(), getPortfolio(true)]);

  return (
    <>
      <Hero />
      <CompanyIntro />
      <ServicesOverview services={services} />
      <WhyChoose />
      <FeaturedProjects projects={portfolio} />
      <Process />
      <TechStack />
      <ConsultationCTA />
    </>
  );
}
