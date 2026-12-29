"use client";

import { SiteNav } from "@/legacy/ads/components/social-media/site-nav";
import { Hero } from "@/legacy/ads/components/social-media/hero";
import  LogoMarquee  from "@/legacy/ads/components/landing/LogoMarquee";
import { Services } from "@/legacy/ads/components/social-media/services";
import { CreativeWall } from "@/legacy/ads/components/social-media/creative-wall";
import { CaseStudies } from "@/legacy/ads/components/social-media/case-studies";
import { WhyUs } from "@/legacy/ads/components/social-media/why-us";
import { Process } from "@/legacy/ads/components/social-media/process";
import { Testimonials } from "@/legacy/ads/components/social-media/testimonials";
import { Faq } from "@/legacy/ads/components/social-media/faq";
import { FinalCta, Footer } from "@/legacy/ads/components/social-media/final-cta";
import Mobilecta from "@/legacy/ads/components/landing/Mobilecta";
import SectionPopup from "@/legacy/ads/components/landing/SectionPopup";

import "@/legacy/ads/compiled.css";

const Index = () => {
  return (
    <main className="lovable-page">
      <SiteNav />
      <Hero />
      <LogoMarquee />
      <Services />
      <CreativeWall/>
      <CaseStudies />
      <WhyUs />
      <Process />
      <Testimonials />
      <Faq />
      <FinalCta />
      <Footer />
       <Mobilecta/>
      <SectionPopup />
    </main>
  );
}

export default Index