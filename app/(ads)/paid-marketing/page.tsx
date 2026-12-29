import { SiteNav } from "@/legacy/ads/components/landing/SiteNav";
import { Hero } from "@/legacy/ads/components/landing/Hero";
import  LogoMarquee  from "@/legacy/ads/components/landing/LogoMarquee";
import { Services } from "@/legacy/ads/components/landing/Services";
import Problems from "@/legacy/ads/components/landing/Problems";
import Creativeproblem from "@/legacy/ads/components/landing/Creativeproblem";
import { CaseStudies } from "@/legacy/ads/components/landing/CaseStudies";
import { WhyUs } from "@/legacy/ads/components/landing/WhyUs";
import { Process } from "@/legacy/ads/components/landing/Process";
import { Testimonials } from "@/legacy/ads/components/landing/Testimonials";
import { FAQ } from "@/legacy/ads/components/landing/FAQ";
import { FinalCTA , Footer} from "@/legacy/ads/components/landing/FinalCTA";
import Mobilecta from "@/legacy/ads/components/landing/Mobilecta";
import SectionPopup from "@/legacy/ads/components/landing/SectionPopup";
import ShopifyNotification from "@/legacy/ads/components/landing/ShopifyNotification";

import "@/legacy/ads/compiled.css";

export default function PaidMarketingPage() {
  return (
    <main className="lovable-page">
      <SiteNav />
      <Hero />
      <LogoMarquee />
      <WhyUs />
      <CaseStudies />
      <Problems />
      <Creativeproblem/>
      <Services />
      <Process />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <Footer />
      <Mobilecta/>
      <SectionPopup />
      <ShopifyNotification />
    </main>
  );
}
