import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Approach } from "@/components/approach";
import { ProcessDial } from "@/components/process-dial";
import { WorkOrbit } from "@/components/work-orbit";
import { Faq } from "@/components/faq";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { DotFields } from "@/components/dot-field";
import { SiteEffects } from "@/components/site-effects";

export default function Home() {
  return (
    <>
      <Header />
      <SiteEffects />
      <DotFields />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Approach />
        <ProcessDial />
        <WorkOrbit />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
