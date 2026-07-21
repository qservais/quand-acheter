import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ReelSection from "@/components/ReelSection";
import Statement from "@/components/Statement";
import FeelGallery from "@/components/FeelGallery";
import GlobalStatement from "@/components/GlobalStatement";
import OurServices from "@/components/OurServices";
import WorkShowcase from "@/components/WorkShowcase";
import IndependentBanner from "@/components/IndependentBanner";
import LogosSection from "@/components/LogosSection";
import AboutSection from "@/components/AboutSection";
import ApproachCTA from "@/components/ApproachCTA";
import PartnershipsGrid from "@/components/PartnershipsGrid";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ReelSection />
        <Statement />
        <FeelGallery />
        <GlobalStatement />
        <OurServices />
        <WorkShowcase />
        <IndependentBanner />
        <LogosSection />
        <AboutSection />
        <ApproachCTA />
        <PartnershipsGrid />
      </main>
      <Footer />
    </>
  );
}
