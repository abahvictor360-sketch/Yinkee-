import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Hero } from "@/components/home/hero";
import { About } from "@/components/home/about";
import { Occasions } from "@/components/home/occasions";
import { Gallery } from "@/components/home/gallery";
import { Upcoming } from "@/components/home/upcoming";
import { Services } from "@/components/home/services";
import { Book } from "@/components/home/book";
import { CtaBand } from "@/components/home/cta-band";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Occasions />
        <Gallery />
        <Upcoming />
        <Services />
        <Book />
        <CtaBand />
      </main>
      <SiteFooter />
    </>
  );
}
